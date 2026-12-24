import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ResultsCard } from '@/components/layout/ResultsCard'

describe('ResultsCard existing states', () => {
  it('keeps an empty result as content', () => {
    render(
      <ResultsCard busy={false} error={null} onRetry={vi.fn()}>
        <p>Aún no hay clientes</p>
      </ResultsCard>,
    )
    expect(screen.getByText('Aún no hay clientes')).toBeInTheDocument()
  })

  it('shows the load error and retries', async () => {
    const user = userEvent.setup()
    const retry = vi.fn()
    render(
      <ResultsCard busy={false} error={new Error('No se pudo cargar')} onRetry={retry}>
        <p>Contenido oculto</p>
      </ResultsCard>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar')
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(retry).toHaveBeenCalledOnce()
  })
})
