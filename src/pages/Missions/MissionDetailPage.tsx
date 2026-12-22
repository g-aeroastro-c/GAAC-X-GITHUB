import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ButtonLink, Container, PageHeader } from '@/components/ui'
import { getPoint } from '@/data/lagrange-points'
import { getMission, missions } from '@/data/missions'
import { PointBadges, StatusBadge } from '@/features/missions/MissionBadges'
import { MissionCard } from '@/features/missions/MissionCard'
import { MissionImage } from '@/features/missions/MissionImage'
import { missionStatusLabels, missionTypeLabels, relatedMissions } from '@/features/missions/missionFilters'
import type { LagrangePointId } from '@/types/content'

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const pointName = (id: LagrangePointId) => getPoint(id)?.name ?? `Sun–Earth ${id}`

export default function MissionDetailPage() {
  const { missionId = '' } = useParams()
  const location = useLocation()
  const fromSearch = (location.state as { fromSearch?: string } | null)?.fromSearch ?? ''
  const backTo = `/missions${fromSearch}`
  const mission = getMission(missionId)

  if (!mission) {
    return (
      <>
        <PageHeader eyebrow="Mission not found" title="We couldn’t find that mission">
          There is no mission with the id “{missionId}”. It may have been renamed, or the link may be mistyped.
        </PageHeader>
        <Container className="py-10">
          <ButtonLink to={backTo} variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all missions
          </ButtonLink>
        </Container>
      </>
    )
  }

  const related = relatedMissions(missions, mission)
  const facts: [string, string][] = [
    ['Lagrange point', mission.pointIds.map(pointName).join(', ')],
    ['Orbit', mission.orbit],
    ['Launch date', mission.launchDate ? formatDate(mission.launchDate) : 'Not yet launched or not confirmed'],
    ['Status', mission.status ? missionStatusLabels[mission.status] : 'Unclear'],
    ['Mission type', missionTypeLabels[mission.type]],
    ['Agencies', mission.agencies.join(', ')],
  ]

  return (
    <article>
      <Container className="pt-8">
        <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All missions
        </Link>
      </Container>

      <Container className="grid gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:py-12">
        <div>
          <div className="flex flex-wrap gap-2">
            <PointBadges mission={mission} />
            <StatusBadge mission={mission} />
          </div>
          <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{mission.name}</h1>
          <p className="mt-4 text-xl leading-relaxed text-muted">{mission.summary}</p>
          {mission.statusNote && (
            <p className="mt-6 border-l-2 border-accent pl-4 text-base leading-relaxed">{mission.statusNote}</p>
          )}
        </div>
        <figure>
          <MissionImage mission={mission} eager className="aspect-[16/10] w-full rounded-card border border-line" />
          {mission.image && (
            <figcaption className="mt-2 text-sm text-muted">
              Credit: {mission.image.credit}
              {mission.image.license && !mission.image.credit.includes(mission.image.license) && ` · ${mission.image.license}`}
              {mission.image.sourceUrl && (
                <>
                  {' · '}
                  <a href={mission.image.sourceUrl} className="underline underline-offset-2 hover:text-ink" target="_blank" rel="noreferrer">
                    Source{' '}<span className="sr-only">(opens in a new tab)</span>
                  </a>
                </>
              )}
            </figcaption>
          )}
        </figure>
      </Container>

      <Container className="grid gap-12 border-t border-line py-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="max-w-prose space-y-5 text-lg leading-relaxed">
          <h2 className="text-2xl font-semibold">About the mission</h2>
          {mission.description.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {mission.highlights.length > 0 && (
            <>
              <h2 className="pt-4 text-2xl font-semibold">Highlights</h2>
              <ul className="list-disc space-y-2 pl-6 marker:text-accent">
                {mission.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="space-y-8">
          <section aria-labelledby="facts-heading" className="rounded-card border border-line bg-card p-6">
            <h2 id="facts-heading" className="text-xl font-semibold">Key facts</h2>
            <dl className="mt-4 divide-y divide-line">
              {facts.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]">
                  <dt className="text-sm font-medium text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-col gap-3">
              <a href={mission.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-accent-strong underline underline-offset-2">
                Official mission website <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {mission.pointIds.map((id) => (
                <Link key={id} to={`/explore/${id}`} className="font-medium text-accent-strong underline underline-offset-2">
                  Explore {pointName(id)}
                </Link>
              ))}
            </div>
          </section>

          <section aria-labelledby="refs-heading">
            <h2 id="refs-heading" className="text-xl font-semibold">References</h2>
            <ul className="mt-3 space-y-2">
              {mission.references.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-accent-strong">
                    {r.title}{' '}<span className="sr-only">(opens in a new tab)</span>
                  </a>{' '}
                  <span className="text-sm text-muted">— {r.publisher}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-line bg-paper">
          <Container className="py-12">
            <h2 id="related-heading" className="text-3xl font-semibold">
              Also at {mission.pointIds.join(' / ')}
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {related.map((m) => (
                <li key={m.id}>
                  <MissionCard mission={m} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </article>
  )
}
