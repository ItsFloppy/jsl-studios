// The shapes the pages render. Sanity results are normalised into these in
// lib/sanity.queries.ts, and lib/data.ts holds the same shapes as the static fallback,
// so a page never knows (or cares) where its content came from.

/** An image a page can hand to next/image: a Sanity CDN URL with the editor's crop and
 *  hotspot already applied, or a /public path for the static fallback. */
export type SiteImage = {
  src: string
  alt: string
}

/** One image of the home page carousel: a 16:9 frame, shown upright until it comes in front.
 *  `focusX` is where its focal point sits across the frame, in percent (centred without it). */
export type HomeFrame = {
  image: SiteImage
  focusX?: number
}

export type Film = {
  id: string
  title: string
  /** At least one. With two or more, the card cross-fades through them on its own. */
  stills: SiteImage[]
  genres: string[]
  /** Shown as it is: a classification (PG-13) or a rating. */
  rating?: string
  /** Release year. */
  year?: number
  /** Where a film not yet out stands ("In post-production"); shown only without a year. */
  status?: string
  directedBy?: string
  cinematographer?: string
  starring?: string
  imdbUrl?: string
  trailerUrl?: string
  watchUrl?: string
  /** Shows "Watch the movie" even without a watchUrl, as a button that does not click
   *  through, while JSL decides where the film will stream. */
  watchSoon?: boolean
}

/** A still's alt text when the editors leave it empty; the Studio shows it greyed in the field. */
export const stillAlt = (title: string) => `${title} — still`

export type ProductionProject = {
  id: string
  client: string
  title: string
  thumbnail: SiteImage
  /** The card's last line ("New York FW SS27"); without it, the category's label. */
  season?: string
  videoUrl?: string
}

/** How many cards a row of /productions shows on a desktop: fewer means bigger. */
export type PerRow = 2 | 3 | 4

export type ProductionCategory = {
  id: string
  perRow: PerRow
  /** Section heading, plural: "Campaigns". */
  title: string
  /** Card meta line for projects without a season, singular: "Campaign". */
  label: string
  projects: ProductionProject[]
}

export type TeamMember = {
  name: string
  role: string
  photo?: SiteImage
  bio?: string
}

export type TeamGroup = {
  id: string
  title: string
  /** Names only: the first member with their role, the others as a grid of names, with no
   *  portrait or bio. For a long list such as the board. */
  compact: boolean
  members: TeamMember[]
}

/** How close JSL is to a partner; it weighs on the size of the partner's mosaic tile. */
export type Relationship = 'client' | 'featured' | 'network' | 'relationship' | 'conversation'

export const RELATIONSHIPS: { value: Relationship; title: string }[] = [
  { value: 'client', title: 'Client' },
  { value: 'featured', title: 'Featured' },
  { value: 'network', title: 'Network' },
  { value: 'relationship', title: 'Relationship' },
  { value: 'conversation', title: 'Conversation' },
]

export type Partner = {
  name: string
  relationship: Relationship
  /** Transparent logo. Without one, the tile shows the name in type. */
  logo?: SiteImage
  /** Light logos drawn for dark grounds are inverted to show on the light tiles. */
  invertLogo: boolean
  url?: string
  /** 1 to 5, 3 by default: how widely known the partner is, which also enlarges its tile. */
  visibility: number
}

export type NetworkSector = {
  id: string
  title: string
  /** Shown as a row of its own above the mosaic (the institutional partners), not as a filter. */
  highlight: boolean
  partners: Partner[]
}
