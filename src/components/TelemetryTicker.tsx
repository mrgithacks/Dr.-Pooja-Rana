const TELEMETRY_ITEMS = [
  'ICP-MS',
  'LC-MS & HPLC',
  'HEADSPACE GC-MS',
  'FTIR & UV-VIS',
  'MICROWAVE DIGESTION',
  'CHEMOMETRICS',
  'FOOD FORENSICS',
  'DIATOM TAXONOMY',
  'PEDOLOGICAL PROFILING',
  'VIDEO SPECTRAL COMPARATOR',
]

export function TelemetryTicker() {
  const renderGroup = (prefix: string) => (
    <div className="flex items-center shrink-0">
      {TELEMETRY_ITEMS.map((item, idx) => (
        <div key={`${prefix}-${idx}`} className="flex items-center">
          <span className="font-mono text-[0.68rem] sm:text-xs tracking-[0.24em] uppercase text-white/55 px-6 sm:px-8 whitespace-nowrap">
            {item}
          </span>
          <span aria-hidden="true" className="text-white/25 text-[0.65rem]">
            ·
          </span>
        </div>
      ))}
    </div>
  )

  return (
    <div
      aria-label="Analytical forensic methodologies"
      className="relative w-full overflow-hidden border-y border-white/10 bg-[#040404] py-4 select-none"
    >
      <div className="telemetry-marquee flex w-max will-change-transform">
        {renderGroup('a')}
        {renderGroup('b')}
      </div>
    </div>
  )
}
