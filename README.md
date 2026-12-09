# Dr. Pooja Rana — Forensic Science & Toxicology Portfolio

Personal academic portfolio for **Dr. Pooja Rana** (Professor of Forensic Science, Doctorate & Ph.D. in Toxicology), built with React, Vite, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Radix Dialog, and Lucide icons.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Netlify Deployment

```bash
npm run build
```

Configured with [`netlify.toml`](netlify.toml) (`command = "npm run build"`, `publish = "dist"`, SPA redirect rules, and static image cache headers).

## Where to Edit Content Later

- **Profile, Research Plates, Publications, Advisory Tracks & Endorsements**: `src/data/portfolioData.ts`
- **Social Links & Contact Icons**: `src/components/Footer.tsx` and `src/components/ContactCTASection.tsx`
- **Correspondence Form Handler**: `src/components/InquiryModal.tsx` (ready to connect to Formspree, EmailJS, or Netlify Forms)
- **Media Assets**: `public/images/`
