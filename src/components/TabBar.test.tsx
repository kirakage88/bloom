import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { TabBar } from './TabBar'

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <TabBar />
    </MemoryRouter>,
  )

describe('TabBar', () => {
  it('links to all habits', () => {
    at('/today')
    expect(screen.getByRole('link', { name: 'habits' })).toHaveAttribute('href', '/habits')
  })

  it.each(['/habits', '/habits/abc', '/habits/abc/edit'])('lights habits on %s', (path) => {
    at(path)
    expect(screen.getByRole('link', { name: 'habits' })).toHaveAttribute('aria-current', 'page')
  })

  it('leaves habits unlit on the add page', () => {
    at('/habits/new')
    expect(screen.getByRole('link', { name: 'habits' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('link', { name: 'Add a habit' })).toHaveAttribute('aria-current', 'page')
  })
})
