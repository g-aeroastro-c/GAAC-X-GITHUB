import type { ReactNode } from 'react'
import { Container, GithubIcon, PageHeader } from '@/components/ui'
import { buttonClasses } from '@/components/ui/Button'
import { SITE } from '@/constants/site'
import { ProgressSyncPanel } from '@/features/progress/sync'

const CONTRIBUTING_URL = `${SITE.repoUrl}/blob/main/CONTRIBUTING.md`

const AREAS = [
  ['Frontend', 'React components, routing and state that stay small, typed and easy to read.'],
  ['UI and UX', 'Layouts, typography and flows that make the physics easier to follow on any screen.'],
  ['Accessibility', 'Keyboard support, screen-reader text, contrast and reduced-motion behaviour.'],
  ['Scientific content', 'Clear, correct explanations of orbits, stability and the missions, with sources.'],
  ['Data', 'Mission and point records in typed, validated files that anyone can review.'],
  ['Visualisation', 'Diagrams and 3D scenes that are honest about scale and simple to read.'],
  ['Activities', 'Quizzes and exercises that check understanding, not just recall.'],
  ['Documentation', 'Guides that help a first-time contributor get from clone to pull request.'],
  ['Testing', 'Tests that describe what a learner sees and keep content and features from breaking.'],
  ['Performance', 'Fast first loads on modest hardware and school networks.'],
] as const

const STRUCTURE = [
  ['src/data/', 'All written content: Lagrange points, missions, lessons and quiz questions, validated against schemas in src/types.'],
  ['src/features/', 'Self-contained features such as the explorer, activities, progress tracking and the home page sections.'],
  ['src/pages/', 'One folder per route. Pages compose features and stay thin.'],
  ['src/components/', 'Shared UI building blocks, the site layout and the Lagrange point diagram.'],
  ['supabase/', 'Optional database schema for syncing progress across devices.'],
] as const

const STEPS: [string, ReactNode][] = [
  ['Fork the repository', 'Create your own copy on GitHub, then clone it and run npm install.'],
  ['Create a branch', 'Name it after the change, for example fix-l4-caption. Keep each branch to one focused change.'],
  ['Make and check your change', 'Run npm test and npm run typecheck before you push. Add a test when you change behaviour.'],
  ['Open a pull request', 'Describe what changed and why, and link the sources for any scientific content. A reviewer will respond there.'],
]

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line pt-10">
      <h2 id={id} className="text-2xl font-semibold sm:text-3xl">{title}</h2>
      <div className="mt-4 space-y-4 text-lg leading-relaxed text-ink/85">{children}</div>
    </section>
  )
}

const external = 'font-medium text-accent-strong underline underline-offset-4 hover:text-ink'

export default function AboutPage() {
  return (
    <>
      <title>{`About · ${SITE.name}`}</title>
      <PageHeader eyebrow="About" title="An open guide to the balance points of space">
        {SITE.name} is a free, open-source introduction to the five Lagrange points of the Sun–Earth system and the
        missions that use them.
      </PageHeader>

      <Container className="grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="max-w-3xl space-y-12">
          <Block id="what-heading" title="What this is">
            <p>
              An interactive explainer for students and curious readers. You can explore each point on a diagram, read short
              lessons that start from gravity, see which spacecraft operate where, and test yourself with activities. No
              account is needed for any of it.
            </p>
          </Block>

          <Block id="why-heading" title="Why it exists">
            <p>
              Lagrange points come up whenever a mission like the James Webb Space Telescope is in the news, but good
              explanations tend to be either too simple to be useful or buried in orbital mechanics. This project aims for
              the middle: accurate, visual, and readable in one sitting.
            </p>
            <p>
              It is also a place to learn by building. Every page is a real piece of open-source software that students can
              read, question and improve.
            </p>
          </Block>

          <Block id="openorbit-heading" title={`The ${SITE.initiative} initiative`}>
            <p>
              {SITE.initiative} is a collaborative initiative between GITAM Aero Astro and GitHub. It brings together
              students working in aerospace, astronomy, software development, design, scientific visualisation and open
              source to make things like this explorer together.
            </p>
          </Block>

          <Block id="areas-heading" title="Where you can help">
            <p>Contributions are welcome in any of these areas, whatever your background.</p>
            <dl className="grid gap-x-10 gap-y-6 pt-2 text-base sm:grid-cols-2">
              {AREAS.map(([term, text]) => (
                <div key={term}>
                  <dt className="font-display text-lg font-semibold text-ink">{term}</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </Block>

          <Block id="structure-heading" title="How the repository is organised">
            <dl className="divide-y divide-line border-y border-line text-base">
              {STRUCTURE.map(([path, text]) => (
                <div key={path} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt><code className="rounded bg-sage px-1.5 py-0.5 text-sm text-ink">{path}</code></dt>
                  <dd className="leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </Block>

          <Block id="contribute-heading" title="How to contribute">
            <ol className="space-y-5">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="grid grid-cols-[2.25rem_1fr] gap-x-3">
                  <span className="font-display text-xl font-semibold text-accent-strong">{i + 1}</span>
                  <span>
                    <span className="block font-semibold text-ink">{title}</span>
                    <span className="block text-base leading-relaxed text-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={CONTRIBUTING_URL} target="_blank" rel="noreferrer" className={buttonClasses('primary', 'lg')}>
                Read the contributing guide
                <span className="sr-only">(opens in new tab)</span>
              </a>
              <a href={SITE.repoUrl} target="_blank" rel="noreferrer" className={buttonClasses('secondary', 'lg')}>
                <GithubIcon />
                View the repository
                <span className="sr-only">(opens in new tab)</span>
              </a>
            </div>
          </Block>

          <Block id="accuracy-heading" title="Scientific accuracy">
            <p>
              Every factual claim should be traceable to a primary source, preferably NASA, ESA or the mission team itself.
              Each point, mission and lesson lists its references, and pull requests that change scientific content should
              cite theirs.
            </p>
            <p>
              Diagrams are conceptual. L1 and L2 are drawn far farther from Earth than they really are so they can be seen,
              and orbits are simplified. Where a picture bends the truth, the caption says so. If you spot an error, please
              open an issue or a pull request with a source.
            </p>
          </Block>

          <Block id="licence-heading" title="Licence">
            <p>
              The code is released under the{' '}
              <a href={`${SITE.repoUrl}/blob/main/LICENSE`} target="_blank" rel="noreferrer" className={external}>
                MIT License<span className="sr-only"> (opens in new tab)</span>
              </a>
              . Mission images belong to their credited owners and keep their own licences.
            </p>
          </Block>
        </div>

        <aside aria-label="Your progress" className="lg:sticky lg:top-24 lg:self-start">
          <ProgressSyncPanel />
        </aside>
      </Container>
    </>
  )
}
