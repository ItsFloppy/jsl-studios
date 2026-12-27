/**
 * The tabs of /about and their panels. The page is static, so its markup always opens on the
 * story; the address may name another tab (/about#team). The script below reads it while the
 * page is still being parsed, before anything is painted, and site.css shows that tab from
 * `data-open`. lib/behaviors/about.ts takes over once the page is hydrated: showTab() then sets
 * the real attributes and removes `data-open`.
 *
 * Only `data-open` changes before hydration, which suppressHydrationWarning allows for.
 */
export function AboutTabs({ children }: { children: React.ReactNode }) {
  return (
    <div className="about-body" data-open="story" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: READ_HASH }} />
      {children}
    </div>
  )
}

const READ_HASH =
  "(function(h){if(/^(team|network|contact)$/.test(h))document.currentScript.parentNode.setAttribute('data-open',h)})(location.hash.slice(1))"

/**
 * Has the photos marked `data-first` of a tab fetched at once if that tab is the one open. They
 * are lazy in the markup: an eager image is fetched even inside a hidden panel. Goes right
 * after them, inside the panel.
 */
export function LoadIfOpen({ tab }: { tab: 'story' | 'team' }) {
  const js = `if(document.querySelector('.about-body[data-open="${tab}"]'))document.querySelectorAll('#panel-${tab} img[data-first]').forEach(function(i){i.loading='eager'})`
  return <script dangerouslySetInnerHTML={{ __html: js }} />
}
