import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { progressStore } from '@/features/progress/progressStore'
import ActivitiesPage from './ActivitiesPage'

function renderAt(path: string) {
  const router = createMemoryRouter([{ path: '/activities', element: <ActivitiesPage /> }], { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

const heading = () => screen.getByRole('heading', { level: 2 })

describe('ActivitiesPage', () => {
  beforeEach(() => progressStore.reset())

  it('defaults to the quiz and switches activity via the ?a= param', async () => {
    const router = renderAt('/activities')
    expect(heading()).toHaveTextContent('Lagrange point quiz')

    await userEvent.click(screen.getByRole('link', { name: /Spot the point/ }))
    expect(router.state.location.search).toBe('?a=identification')
    expect(heading()).toHaveTextContent('Spot the point')
    expect(screen.getByRole('link', { name: /Spot the point/ })).toHaveAttribute('aria-current', 'page')
  })

  it('opens the activity named in the URL', () => {
    renderAt('/activities?a=matching')
    expect(heading()).toHaveTextContent('Mission matching')
  })

  it('sets the browser tab title to the current activity', async () => {
    renderAt('/activities')
    expect(document.title).toBe('Lagrange point quiz · Activities · Lagrange Point Explorer')

    await userEvent.click(screen.getByRole('link', { name: /Spot the point/ }))
    expect(document.title).toBe('Spot the point · Activities · Lagrange Point Explorer')
  })

  it('shows best scores from saved progress', () => {
    progressStore.recordQuizAttempt('point-identification', 6, 8)
    renderAt('/activities')
    expect(screen.getByRole('link', { name: /Spot the point/ })).toHaveTextContent('Best score: 6 / 8')
    expect(screen.getByRole('link', { name: /Lagrange point quiz/ })).toHaveTextContent('Not attempted yet')
  })
})
