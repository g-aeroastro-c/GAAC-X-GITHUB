import { useMemo, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Crosshair, ListChecks, Satellite, type LucideIcon } from 'lucide-react'
import { Card, Container, PageHeader } from '@/components/ui'
import { missions } from '@/data/missions'
import { quizQuestions } from '@/data/quizzes'
import { IDENTIFICATION_ID, PointIdentification } from '@/features/activities/identification/PointIdentification'
import { matchItemsFromMissions } from '@/features/activities/matching/matchingLogic'
import { MATCHING_ID, MissionMatching } from '@/features/activities/matching/MissionMatching'
import { Quiz, QUIZ_ID } from '@/features/activities/quiz/Quiz'
import { progressStore } from '@/features/progress/progressStore'
import { useProgress } from '@/features/progress/useProgress'
import { cn } from '@/utils/cn'
import { SITE } from '@/constants/site'

const activities = [
  { key: 'quiz', progressId: QUIZ_ID, title: 'Lagrange point quiz', icon: ListChecks, blurb: `${quizQuestions.length} questions on gravity, the five points and the missions that use them.` },
  { key: 'matching', progressId: MATCHING_ID, title: 'Mission matching', icon: Satellite, blurb: 'Match real spacecraft to the Lagrange point they orbit.' },
  { key: 'identification', progressId: IDENTIFICATION_ID, title: 'Spot the point', icon: Crosshair, blurb: 'A point is marked on an unlabelled diagram. Can you name it?' },
] as const satisfies readonly { key: string; progressId: string; title: string; icon: LucideIcon; blurb: string }[]

type ActivityKey = (typeof activities)[number]['key']

export default function ActivitiesPage() {
  useProgress() // re-render when best scores change
  const [params] = useSearchParams()
  const current = activities.find((a) => a.key === params.get('a')) ?? activities[0]
  const matchItems = useMemo(() => matchItemsFromMissions(missions), [])

  const panels: Record<ActivityKey, ReactNode> = {
    quiz: <Quiz questions={quizQuestions} />,
    matching: <MissionMatching items={matchItems} />,
    identification: <PointIdentification />,
  }

  return (
    <>
      <title>{`${current.title} · Activities · ${SITE.name}`}</title>
      <PageHeader eyebrow="Activities" title="Test what you know">
        Three short activities for the classroom or on your own. Your best scores are saved in this browser.
      </PageHeader>
      <Container className="py-10 sm:py-14">
        <nav aria-label="Activities">
          <ul className="grid gap-4 md:grid-cols-3">
            {activities.map((a) => {
              const best = progressStore.bestScore(a.progressId)
              const active = a.key === current.key
              const Icon = a.icon
              return (
                <li key={a.key}>
                  <Link
                    to={{ search: `?a=${a.key}` }}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-full flex-col rounded-card border bg-card p-5 transition-colors hover:border-ink/40',
                      active ? 'border-ink ring-1 ring-ink' : 'border-line',
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-6 w-6 text-accent-strong" aria-hidden />
                      <span className="font-display text-xl font-semibold">{a.title}</span>
                    </span>
                    <span className="mt-2 flex-1 text-base text-muted">{a.blurb}</span>
                    <span className="mt-4 text-sm font-medium">
                      {best ? `Best score: ${best.score} / ${best.total}` : 'Not attempted yet'}
                      {active && <span className="ml-2 text-accent-strong">· Selected</span>}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <Card className="mt-10 p-5 sm:p-8 lg:p-10">
          <section aria-labelledby="activity-title">
            <h2 id="activity-title" className="mb-6 text-3xl font-semibold">
              {current.title}
            </h2>
            <div key={current.key}>{panels[current.key]}</div>
          </section>
        </Card>
      </Container>
    </>
  )
}
