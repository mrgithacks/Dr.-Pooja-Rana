import { getStore } from '@netlify/blobs'

const PASSCODE = process.env.GIFT_PASSCODE || '33445'
const MAX_USES = 3
const STORE_NAME = 'pooja-farewell-gift'
const STATE_KEY = 'gate-state-v1'

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}

async function readState(store) {
  try {
    const raw = await store.get(STATE_KEY)
    if (!raw) return { uses: 0, retired: false }
    const parsed = JSON.parse(raw)
    const uses = typeof parsed.uses === 'number' ? parsed.uses : 0
    return {
      uses,
      retired: Boolean(parsed.retired) || uses >= MAX_USES,
    }
  } catch {
    return { uses: 0, retired: false }
  }
}

export default async function handler(req) {
  let store
  let state
  try {
    store = getStore({ name: STORE_NAME, consistency: 'strong' })
    state = await readState(store)
  } catch {
    return jsonResponse({ fallback: true, error: 'Blobs storage unavailable' }, 503)
  }

  if (req.method === 'GET') {
    return jsonResponse({
      retired: state.retired,
      uses: state.uses,
      remaining: Math.max(0, MAX_USES - state.uses),
      maxUses: MAX_USES,
    })
  }

  if (req.method === 'POST') {
    if (state.retired) {
      return jsonResponse(
        {
          ok: false,
          retired: true,
          uses: state.uses,
          remaining: 0,
          error: 'Farewell gift showcase has already completed all 3 openings.',
        },
        410,
      )
    }

    let payload = {}
    try {
      payload = await req.json()
    } catch {
      payload = {}
    }

    const code = typeof payload.code === 'string' ? payload.code.trim() : ''
    if (code !== PASSCODE) {
      return jsonResponse(
        {
          ok: false,
          retired: false,
          uses: state.uses,
          remaining: Math.max(0, MAX_USES - state.uses),
          error: 'Invalid farewell gift key. Please enter the 5-digit code.',
        },
        401,
      )
    }

    const nextUses = Math.min(MAX_USES, state.uses + 1)
    const nextState = {
      uses: nextUses,
      retired: nextUses >= MAX_USES,
      lastUnlockedAt: new Date().toISOString(),
    }

    await store.set(STATE_KEY, JSON.stringify(nextState))

    return jsonResponse({
      ok: true,
      uses: nextState.uses,
      remaining: Math.max(0, MAX_USES - nextState.uses),
      retired: nextState.retired,
    })
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
}
