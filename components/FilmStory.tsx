import Image from 'next/image'
import type { Film } from '@/lib/types'

// What a still is drawn at once the scroll story runs (lib/behaviors/studios.ts): on a
// phone held upright 78% of the screen, up to 460px; wider or on its side, 60% of the
// carousel's 62% of the page, up to 560px. Without the script, stills sit in a grid of about that size too.
const SIZES = '(min-width: 561px) and (max-height: 600px) 34vw, (max-width: 720px) min(78vw, 460px), min(34vw, 560px)'

function Actions({ film }: { film: Film }) {
  // One yellow button a film: the movie once there is one to watch, the trailer until then.
  const hasMovie = Boolean(film.watchUrl || film.watchSoon)
  const buttons = [
    film.imdbUrl && (
      <a key="imdb" className="btn btn-sm" href={film.imdbUrl} target="_blank" rel="noopener">
        View on IMDb
      </a>
    ),
    film.trailerUrl && (
      <a key="trailer" className={`btn btn-sm${hasMovie ? '' : ' btn-fill'}`} href={film.trailerUrl} target="_blank" rel="noopener">
        Watch the trailer
      </a>
    ),
    film.watchUrl ? (
      <a key="watch" className="btn btn-sm btn-fill" href={film.watchUrl} target="_blank" rel="noopener">
        Watch the movie
      </a>
    ) : (
      // No link yet: the button shows, but is not a link and does not react.
      film.watchSoon && (
        <span key="watch" className="btn btn-sm btn-fill btn-static">
          Watch the movie
        </span>
      )
    ),
  ].filter(Boolean)
  if (!buttons.length) return null
  return <div className="film-acts">{buttons}</div>
}

/**
 * The films of /studios. Rendered in the flow, each film's text then its stills, which is
 * how the page reads without the script. Once the page has hydrated, lib/behaviors/studios.ts
 * adds `is-narrative`: the section pins under the header, the stills of every film run along
 * one arc as the page scrolls, and the texts take turns beside it (site.css).
 */
export function FilmStory({ films }: { films: Film[] }) {
  return (
    <section className="films" data-films="" aria-label="Our features">
      <div className="films-stage">
        <div className="films-inner">
          {films.map((film, i) => {
            const facts = [
              film.rating && ['Rating', film.rating],
              // A film that is out shows its year; one still in the making, where it stands.
              film.year ? ['Released', String(film.year)] : film.status && ['Status', film.status],
              film.directedBy && ['Written and directed by', film.directedBy],
              film.cinematographer && ['Director of photography', film.cinematographer],
              film.starring && ['Starring', film.starring],
            ].filter(Boolean) as [string, string][]
            return (
              <div key={film.id} className="film">
                {/* Texts alternate: the first film's on the left, the carousel on its right. */}
                <article className={`film-info ${i % 2 === 0 ? 'is-left' : 'is-right'}`} data-film-info={film.stills.length}>
                  <h2 className="film-title">{film.title}</h2>
                  {film.genres.length > 0 && (
                    <div className="film-tags">
                      {film.genres.map((g) => (
                        <span key={g} className="tag-pill">{g}</span>
                      ))}
                    </div>
                  )}
                  {/* How far the scroll has gone through this film's stills. */}
                  <div className="film-bar" aria-hidden="true">
                    <span />
                  </div>
                  {facts.length > 0 && (
                    <dl className="film-facts">
                      {facts.map(([dt, dd]) => (
                        <div key={dt} className="film-fact">
                          <dt>{dt}</dt>
                          <dd>{dd}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <Actions film={film} />
                </article>
                <div className="film-stills">
                  {film.stills.map((still, k) => (
                    <figure key={k} className="film-still" data-still="">
                      {/* The very first one already shows at the bottom of a phone's first screen. The
                          others wait for the script (lib/behaviors/studios.ts): in the flow, a phone
                          would fetch nine of them before the page is even up. */}
                      <Image src={still.src} alt={still.alt} width={1920} height={1080} sizes={SIZES} loading={i === 0 && k === 0 ? 'eager' : 'lazy'} className={i === 0 && k === 0 ? undefined : 'is-waiting'} />
                    </figure>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
