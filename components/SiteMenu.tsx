'use client'

import { useEffect, useRef } from 'react'
import type { PageKey } from './PageShell'

const PAGES = [
  { key: 'studios', href: '/studios', label: 'Studios' },
  { key: 'productions', href: '/productions', label: 'Productions' },
  { key: 'about', href: '/about', label: 'About' },
]
const ABOUT = [
  { href: '/about#story', label: 'Our story' },
  { href: '/about#team', label: 'Team' },
  { href: '/about#network', label: 'Network' },
  { href: '/about#contact', label: 'Contact' },
]

/**
 * The phone's menu: a three-bar button in the header (site.css shows it up to 600px, in place of
 * the links) and the white screen it opens. A modal <dialog>: the browser keeps the focus inside
 * and closes it on Escape. A component rather than a page script, as every page has it, those
 * without <Behaviors> included.
 */
export function SiteMenu({ page }: { page: PageKey }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  useEffect(() => {
    // Not left open behind a rotation to landscape, nor when Back restores the page.
    const phone = window.matchMedia('(max-width: 600px)')
    phone.addEventListener('change', close)
    window.addEventListener('pagehide', close)
    return () => {
      phone.removeEventListener('change', close)
      window.removeEventListener('pagehide', close)
    }
  }, [])

  const current = page === 'justin' ? 'about' : page
  return (
    <>
      <button type="button" className="menu-open" aria-label="Open the menu" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <span></span><span></span><span></span>
      </button>
      {/* A link to another tab of the page already open does not reload it: any link closes. */}
      <dialog ref={dialog} className="site-menu" aria-label="Menu" onClick={(e) => { if ((e.target as Element).closest('a')) close() }}>
        <div className="menu-head">
          <a className="brand" href="/" aria-label="JSL Studios, home">
            <img className="brand-logo" src="/assets/jsl-logo-80.webp" width={36} height={36} alt="" />
          </a>
          <button type="button" className="menu-close" aria-label="Close the menu" onClick={close}>
            <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true"><path d="M4 4 20 20M20 4 4 20" /></svg>
          </button>
        </div>
        <nav className="menu-body" aria-label="Menu">
          <div className="menu-pages">
            {PAGES.map((p) => (
              <a key={p.key} data-nav={p.key} href={p.href} aria-current={p.key === current ? 'page' : undefined}>{p.label}</a>
            ))}
          </div>
          <div className="menu-tabs">
            {ABOUT.map((t) => <a key={t.href} href={t.href}>{t.label}</a>)}
          </div>
          <p className="menu-tagline">Let&rsquo;s change the world, one film at a time.</p>
        </nav>
      </dialog>
    </>
  )
}
