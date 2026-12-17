import type { SanityImageSource } from '@sanity/image-url'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import { FILMS_STATIC, HOME_FRAMES_STATIC, NETWORK_STATIC, PRODUCTION_STATIC, TEAM_STATIC } from './data'
import { isSanityConfigured, sanityClient } from './sanity.client'
import { croppedUrl, fullUrl } from './sanity.image'
import {
  RELATIONSHIPS,
  stillAlt,
  type Film,
  type HomeFrame,
  type NetworkSector,
  type Partner,
  type PerRow, ProductionCategory,
  type ProductionProject,
  type Relationship,
  type SiteImage,
  type TeamGroup,
  type TeamMember,
} from './types'

// Each getX() follows the same contract: Sanity's content, normalised to the shapes of
// lib/types.ts; the static content of lib/data.ts when Sanity is not configured or returns
// nothing. Pages re-render at most once a minute (ISR), so a publish in the Studio shows on
// the site within about 60 s, with no rebuild. A failing fetch: see fetchOr().
const REVALIDATE = { next: { revalidate: 60 } }

// Source sizes asked of Sanity, with the crop and hotspot applied. next/image then serves
// each visitor a smaller copy, so these only need to cover the largest display at 2x.
const STILL = { width: 1920, height: 1080 } // 16:9 frames: feature stills, production thumbs
// 4:5 team portraits. The width is the largest in PORTRAIT_WIDTHS (components/TeamGroup.tsx):
// a phone's full-width frame at 3x.
const PORTRAIT = { width: 1200, height: 1500 }
const LOGO_WIDTH = 1200 // logos are never cropped

// The fields urlFor() needs to honour the editor's crop and hotspot.
const IMAGE_PROJ = '{ asset, crop, hotspot, alt }'
const ORDER = 'order(ordre asc, _createdAt asc)'

async function fetchOr<T>(label: string, query: string, normalise: (raw: unknown) => T[], fallback: T[]): Promise<T[]> {
  if (!isSanityConfigured) return fallback
  try {
    const items = normalise(await sanityClient.fetch<unknown>(query, {}, REVALIDATE))
    // An empty dataset (before the first seed) keeps the site whole rather than blank.
    return items.length ? items : fallback
  } catch (err) {
    // On the live site, let the regeneration fail: ISR then keeps serving the last good page
    // and tries again a minute later. Falling back here would put lib/data.ts back online,
    // with whatever the editors have since corrected or removed. There is no previous page
    // during a build (or in dev): fall back so the deploy goes through, the next regeneration
    // replaces it.
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) {
      console.error(`[sanity] ${label}: fetch failed, keeping the last good page`, err)
      throw err
    }
    console.error(`[sanity] ${label}: falling back to static content`, err)
    return fallback
  }
}

// ─── Normalisation ──────────────────────────────────────────────────────────
// The schema requires only a few fields; anything else can arrive null through GROQ and
// would crash a component (.map, .length…). These functions honour the non-nullable types
// the components rely on, and drop whatever cannot be rendered.

type RawImage = (SanityImageSource & { asset?: unknown; alt?: string | null }) | null | undefined

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

// A web link, or nothing. The Studio only accepts http(s), but a write through the API skips
// its validation, and the network mosaic sets its links by script, out of React's reach: a
// `javascript:` URL there would run on this origin, where the Studio keeps its login.
function url(v: unknown): string | undefined {
  const s = str(v)
  if (!s) return undefined
  try {
    const { protocol } = new URL(s)
    return protocol === 'http:' || protocol === 'https:' ? s : undefined
  } catch {
    return undefined
  }
}

// Asset IDs end in the file's format (image-<hash>-<w>x<h>-<ext>). Sanity serves SVGs as they
// were uploaded, scripts included, whatever the transform asked: they are never rendered.
const hasAsset = (img: RawImage): img is NonNullable<RawImage> => {
  const ref = (img?.asset as { _ref?: unknown } | undefined)?._ref
  return typeof ref === 'string' && !ref.endsWith('-svg')
}

function cropped(img: RawImage, size: { width: number; height: number }, defaultAlt: string): SiteImage | undefined {
  if (!hasAsset(img)) return undefined
  return { src: croppedUrl(img, size.width, size.height), alt: str(img.alt) ?? defaultAlt }
}

// Where the editor's focal point lands across a 16:9 frame cut from the image, in percent: the
// home carousel shows the frame upright, cut down to that point, until it comes in front. Sanity
// cuts the frame from the editor's crop, centred on the focal point as far as the edges allow.
// The image's size is in its asset ID (image-<hash>-<w>x<h>-<ext>).
function focusAcross(img: NonNullable<RawImage>, frame: { width: number; height: number }): number | undefined {
  const fields = img as { asset?: { _ref?: string }; hotspot?: { x?: unknown }; crop?: Record<string, number | undefined> }
  const ref = fields.asset?._ref ?? ''
  const dims = /-(\d+)x(\d+)-[a-z0-9]+$/.exec(ref)
  const spot = fields.hotspot
  if (!dims || typeof spot?.x !== 'number') return undefined
  const crop = fields.crop ?? {}
  const l = crop.left ?? 0, r = crop.right ?? 0
  const w = +dims[1] * (1 - l - r), h = +dims[2] * (1 - (crop.top ?? 0) - (crop.bottom ?? 0))
  if (!(w > 0 && h > 0)) return undefined
  const x = ((spot.x - l) / (1 - l - r)) * w
  const fw = Math.min(w, (h * frame.width) / frame.height)
  const left = Math.min(Math.max(x - fw / 2, 0), w - fw)
  return Math.round(Math.min(100, Math.max(0, ((x - left) / fw) * 100)))
}

function normaliseHomeFrames(raw: unknown): HomeFrame[] {
  return list(raw).flatMap((r) => {
    const f = r as Record<string, unknown>
    const caption = str(f.caption) ?? 'JSL Studios — frame'
    const img = f.image as RawImage
    const image = cropped(img, STILL, caption)
    if (!image || !hasAsset(img)) return []
    return [{ image, focusX: focusAcross(img, STILL) }]
  })
}

function normaliseFilms(raw: unknown): Film[] {
  return list(raw).flatMap((r) => {
    const f = r as Record<string, unknown>
    const id = str(f.id)
    const title = str(f.title)
    if (!id || !title) return []
    // At most five (the Studio's limit): each one is a step of scroll on /studios.
    const stills = list(f.stills).flatMap((s) => cropped(s as RawImage, STILL, stillAlt(title)) ?? []).slice(0, 5)
    // A film is told through its stills: one without any cannot be laid out.
    if (!stills.length) return []
    return [
      {
        id,
        title,
        stills,
        genres: list(f.genres).flatMap((g) => str(g) ?? []),
        rating: str(f.rating),
        year: num(f.year),
        status: str(f.status),
        directedBy: str(f.directedBy),
        cinematographer: str(f.cinematographer),
        starring: str(f.starring),
        imdbUrl: url(f.imdbUrl),
        trailerUrl: url(f.trailerUrl),
        watchUrl: url(f.watchUrl),
        watchSoon: f.watchSoon === true || undefined,
      },
    ]
  })
}

function normaliseProject(r: unknown): ProductionProject[] {
  const p = r as Record<string, unknown>
  const id = str(p.id)
  const client = str(p.client)
  const title = str(p.title)
  if (!id || !client || !title) return []
  const thumbnail = cropped(p.thumbnail as RawImage, STILL, `${client} — ${title}`)
  if (!thumbnail) return []
  return [{ id, client, title, thumbnail, season: str(p.season), videoUrl: url(p.videoUrl) }]
}

function normaliseProduction(raw: unknown): ProductionCategory[] {
  return list(raw).flatMap((r) => {
    const c = r as Record<string, unknown>
    const id = str(c.id)
    const title = str(c.title)
    if (!id || !title) return []
    const projects = list(c.projects).flatMap(normaliseProject)
    // An empty category would leave a heading over nothing.
    if (!projects.length) return []
    const perRow: PerRow = c.perRow === 2 || c.perRow === 4 ? c.perRow : 3
    return [{ id, perRow, title, label: str(c.label) ?? title, projects }]
  })
}

function normaliseTeam(raw: unknown): TeamGroup[] {
  return list(raw).flatMap((r) => {
    const g = r as Record<string, unknown>
    const id = str(g.id)
    const title = str(g.title)
    if (!id || !title) return []
    const members = list(g.members).flatMap((m): TeamMember[] => {
      const row = m as { role?: unknown; person?: Record<string, unknown> | null }
      // A reference to an unpublished or deleted person resolves to null.
      const name = str(row.person?.name)
      const role = str(row.role)
      if (!name || !role) return []
      return [
        {
          name,
          role,
          photo: cropped(row.person?.photo as RawImage, PORTRAIT, `${name} — portrait`),
          bio: str(row.person?.bio),
        },
      ]
    })
    if (!members.length) return []
    return [{ id, title, compact: g.compact === true, members }]
  })
}

const RELATIONSHIP_VALUES = RELATIONSHIPS.map((r) => r.value)

function normaliseNetwork(raw: unknown): NetworkSector[] {
  return list(raw).flatMap((r) => {
    const s = r as Record<string, unknown>
    const id = str(s.id)
    const title = str(s.title)
    if (!id || !title) return []
    const partners = list(s.partners).flatMap((x): Partner[] => {
      const p = x as Record<string, unknown>
      const name = str(p.name)
      if (!name) return []
      const relationship = RELATIONSHIP_VALUES.includes(p.relationship as Relationship)
        ? (p.relationship as Relationship)
        : 'network'
      const logo = p.logo as RawImage
      const visibility = num(p.visibility)
      return [
        {
          name,
          relationship,
          logo: hasAsset(logo) ? { src: fullUrl(logo, LOGO_WIDTH), alt: name } : undefined,
          invertLogo: p.invertLogo === true,
          url: url(p.url),
          visibility: visibility && visibility >= 1 && visibility <= 5 ? visibility : 3,
        },
      ]
    })
    if (!partners.length) return []
    return [{ id, title, highlight: s.highlight === true, partners }]
  })
}

// ─── Queries ────────────────────────────────────────────────────────────────

export function getHomeFrames(): Promise<HomeFrame[]> {
  return fetchOr(
    'home',
    `*[_type == "homeFrame"] | ${ORDER} { caption, "image": image${IMAGE_PROJ} }`,
    normaliseHomeFrames,
    HOME_FRAMES_STATIC,
  )
}

export function getFilms(): Promise<Film[]> {
  return fetchOr(
    'films',
    `*[_type == "film"] | ${ORDER} {
      "id": _id, title, genres, rating, year, status, directedBy, cinematographer, starring,
      imdbUrl, trailerUrl, watchUrl, watchSoon,
      "stills": stills[]${IMAGE_PROJ}
    }`,
    normaliseFilms,
    FILMS_STATIC,
  )
}

export function getProductionCategories(): Promise<ProductionCategory[]> {
  return fetchOr(
    'production',
    `*[_type == "productionCategory"] | ${ORDER} {
      "id": _id, title, label, perRow,
      "projects": *[_type == "productionProject" && category._ref == ^._id] | ${ORDER} {
        "id": _id, client, title, season, videoUrl, "thumbnail": thumbnail${IMAGE_PROJ}
      }
    }`,
    normaliseProduction,
    PRODUCTION_STATIC,
  )
}

export function getTeamGroups(): Promise<TeamGroup[]> {
  return fetchOr(
    'team',
    `*[_type == "teamGroup"] | ${ORDER} {
      "id": _id, title, compact,
      "members": members[]{ role, "person": person->{ name, bio, "photo": photo${IMAGE_PROJ} } }
    }`,
    normaliseTeam,
    TEAM_STATIC,
  )
}

export function getNetwork(): Promise<NetworkSector[]> {
  return fetchOr(
    'network',
    `*[_type == "networkSector"] | ${ORDER} {
      "id": _id, title, highlight,
      "partners": *[_type == "partner" && sector._ref == ^._id] | ${ORDER} {
        name, relationship, invertLogo, url, visibility, "logo": logo${IMAGE_PROJ}
      }
    }`,
    normaliseNetwork,
    NETWORK_STATIC,
  )
}
