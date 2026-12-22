import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { missions } from '@/data/missions'
import MissionDetailPage from './MissionDetailPage'
import MissionsPage from './MissionsPage'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/missions', element: <MissionsPage /> },
      { path: '/missions/:missionId', element: <MissionDetailPage /> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
  return router
}

const cardNames = () => within(screen.getAllByRole('list')[0]).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

describe('MissionsPage', () => {
  it('lists every mission by default', () => {
    renderAt('/missions')
    expect(screen.getByRole('status')).toHaveTextContent(`Showing ${missions.length} of ${missions.length} missions`)
  })

  it('applies filters from the URL', () => {
    renderAt('/missions?point=L5')
    expect(cardNames()).toEqual(['Vigil'])
  })

  it('updates results and the URL when a filter changes', async () => {
    const router = renderAt('/missions')
    await userEvent.selectOptions(screen.getByLabelText('Lagrange point'), 'L1')
    expect(router.state.location.search).toBe('?point=L1')
    const names = cardNames()
    expect(names.length).toBeGreaterThan(0)
    expect(names).toContain('Advanced Composition Explorer')
    expect(names).not.toContain('James Webb Space Telescope')
  })

  it('searches by name and shows an empty state that can be cleared', async () => {
    const router = renderAt('/missions')
    const search = screen.getByLabelText('Search by name')
    fireEvent.change(search, { target: { value: 'webb' } })
    expect(cardNames()).toEqual(['James Webb Space Telescope'])
    expect(router.state.location.search).toBe('?q=webb')

    fireEvent.change(search, { target: { value: 'zzz' } })
    expect(screen.getByText('No missions match these filters')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    expect(router.state.location.search).toBe('')
    expect(screen.getByRole('status')).toHaveTextContent(`Showing ${missions.length} of`)
  })

  it('preserves filters when navigating to a mission and back', async () => {
    const router = renderAt('/missions?point=L2&type=astrometry')
    await userEvent.click(screen.getByRole('link', { name: 'Gaia' }))
    expect(router.state.location.pathname).toBe('/missions/gaia')
    await userEvent.click(screen.getByRole('link', { name: 'All missions' }))
    expect(router.state.location.search).toBe('?point=L2&type=astrometry')
  })
})

describe('MissionDetailPage', () => {
  it('shows facts, credit and links for a mission', () => {
    renderAt('/missions/jwst')
    expect(screen.getByRole('heading', { level: 1, name: 'James Webb Space Telescope' })).toBeInTheDocument()
    expect(screen.getByText('25 December 2021')).toBeInTheDocument()
    expect(screen.getByText(/Credit: NASA/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Explore Sun–Earth L2/ })).toHaveAttribute('href', '/explore/L2')
    expect(screen.getByRole('link', { name: /Official mission website/ })).toHaveAttribute('href', 'https://science.nasa.gov/mission/webb/')
    expect(screen.getByRole('heading', { name: 'Also at L2' })).toBeInTheDocument()
  })

  it('announces that image sources and references open in a new tab', () => {
    renderAt('/missions/jwst')
    expect(screen.getByRole('link', { name: 'Source (opens in a new tab)' })).toHaveAttribute('target', '_blank')
    const references = within(screen.getByRole('region', { name: 'References' })).getAllByRole('link')
    expect(references.length).toBeGreaterThan(0)
    for (const reference of references) {
      expect(reference).toHaveAccessibleName(/opens in a new tab/)
      expect(reference).toHaveAttribute('target', '_blank')
    }
  })

  it('shows a placeholder when the image fails to load', () => {
    renderAt('/missions/jwst')
    fireEvent.error(screen.getByAltText(/James Webb Space Telescope with its gold mirror/))
    expect(screen.getAllByRole('img', { name: /James Webb Space Telescope \(no image available\)/ }).length).toBe(1)
  })

  it('shows a friendly not-found page for unknown ids', () => {
    renderAt('/missions/not-a-mission')
    expect(screen.getByRole('heading', { name: /couldn’t find that mission/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Back to all missions/ })).toHaveAttribute('href', '/missions')
  })
})
