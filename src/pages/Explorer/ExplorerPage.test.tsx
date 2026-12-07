import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ExplorerPage from './ExplorerPage'

const webgl = vi.hoisted(() => ({ available: false, crash: false }))
vi.mock('@/features/lagrange-explorer/webgl', () => ({ hasWebGL: () => webgl.available }))
vi.mock('@/components/visualization/three/LagrangeScene3D', () => ({
  default: () => {
    if (webgl.crash) throw new Error('context lost')
    return <p>3D scene</p>
  },
}))

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/explore', element: <ExplorerPage /> },
      { path: '/explore/:pointId', element: <ExplorerPage /> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
  return router
}

describe('ExplorerPage', () => {
  it('defaults to L1 on /explore', () => {
    renderAt('/explore')
    expect(screen.getByRole('heading', { level: 2, name: 'Sun–Earth L1' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('selecting a point via buttons updates URL and panel', async () => {
    const router = renderAt('/explore/L1')
    const group = screen.getByRole('group', { name: 'Choose a Lagrange point' })
    await userEvent.click(within(group).getByRole('button', { name: 'L4' }))
    expect(router.state.location.pathname).toBe('/explore/L4')
    expect(screen.getByRole('heading', { level: 2, name: 'Sun–Earth L4' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'L4' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Stable')).toBeInTheDocument()
  })

  it('reads the selection from the URL (case-insensitive)', () => {
    renderAt('/explore/l2')
    expect(screen.getByRole('heading', { level: 2, name: 'Sun–Earth L2' })).toBeInTheDocument()
  })

  it('handles an invalid id gracefully', () => {
    renderAt('/explore/L9')
    expect(screen.getByRole('alert')).toHaveTextContent('no Lagrange point called “L9”')
    expect(screen.getByRole('heading', { level: 2, name: 'Sun–Earth L1' })).toBeInTheDocument()
  })

  it('shows a calm message when mission data is missing or none exist', () => {
    renderAt('/explore/L3')
    expect(screen.getByText(/No spacecraft currently operate/)).toBeInTheDocument()
  })

  it('falls back to the 2D diagram when WebGL is unavailable', async () => {
    webgl.available = false
    renderAt('/explore/L1')
    await userEvent.click(screen.getByRole('button', { name: '3D view' }))
    expect(screen.getByText(/needs WebGL/)).toBeInTheDocument()
    expect(screen.getByRole('group', { name: /Diagram of the Sun/ })).toBeInTheDocument()
    expect(screen.queryByText('3D scene')).not.toBeInTheDocument()
  })

  it('loads the 3D scene lazily when WebGL is available', async () => {
    webgl.available = true
    renderAt('/explore/L1')
    await userEvent.click(screen.getByRole('button', { name: '3D view' }))
    expect(await screen.findByText('3D scene')).toBeInTheDocument()
  })

  it('persists the selected visualization across remounts', async () => {
    webgl.available = true
    renderAt('/explore/L1')
    await userEvent.click(screen.getByRole('button', { name: '3D view' }))
    expect(await screen.findByText('3D scene')).toBeInTheDocument()

    cleanup()
    renderAt('/explore/L1')
    expect(await screen.findByText('3D scene')).toBeInTheDocument()
  })

  it('falls back to 2D for an invalid stored view', () => {
    webgl.available = true
    localStorage.setItem('lpe.explorer.view', JSON.stringify('invalid'))
    renderAt('/explore/L1')

    expect(screen.getByRole('group', { name: /Diagram of the Sun/ })).toBeInTheDocument()
    expect(screen.queryByText('3D scene')).not.toBeInTheDocument()
  })

  it('falls back to 2D if the 3D canvas throws', async () => {
    webgl.available = true
    webgl.crash = true
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderAt('/explore/L1')
    await userEvent.click(screen.getByRole('button', { name: '3D view' }))
    expect(await screen.findByText(/couldn’t start/)).toBeInTheDocument()
    expect(screen.getByRole('group', { name: /Diagram of the Sun/ })).toBeInTheDocument()
    webgl.crash = false
  })
})
