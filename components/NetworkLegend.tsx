import type { NetworkSector } from '@/lib/types'

/** The sector filter above the mosaic. `data-sector` is the sector's index, which the
 *  mosaic's tiles also carry (lib/behaviors/about.ts). On a phone, Sports goes after Education &
 *  Institutions, so that the pills fill three lines: `data-late` moves it (1), and those that
 *  follow (2), in site.css. */
export function NetworkLegend({ sectors }: { sectors: NetworkSector[] }) {
  const sports = sectors.findIndex((s) => s.title === 'Sports')
  const education = sectors.findIndex((s) => s.title.startsWith('Education'))
  const late = (i: number) => (sports < 0 || education < sports ? undefined : i === sports ? 1 : i > education ? 2 : undefined)
  return (
    <div className="network-legend" role="group" aria-label="Filter by sector">
      <button className="legend-pill" data-sector="all" aria-pressed="true">All</button>
      {sectors.map((s, i) => (
        <button key={s.id} className="legend-pill" data-sector={i} data-late={late(i)} aria-pressed="false">
          {s.title}
        </button>
      ))}
    </div>
  )
}
