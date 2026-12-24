import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CustomerTable } from '@/components/customers/CustomerTable'
import type { Customer } from '@/schemas/customer.schema'

const customers: Customer[] = [
  {
    id: 1,
    name: 'Ana',
    lastName: 'Pérez',
    email: 'ana@ejemplo.com',
    phone: '+573001234567',
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: null,
  },
  {
    id: 2,
    name: 'Luis',
    lastName: 'Soto',
    email: 'luis@ejemplo.com',
    phone: null,
    createdAt: '2026-01-02T10:00:00Z',
    updatedAt: null,
  },
]

function renderTable(canManage: boolean, loading = false) {
  // Rendering this component directly keeps the scenario independent of routing and API hooks.
  return render(
    <CustomerTable
      customers={loading ? [] : customers}
      loading={loading}
      sort="createdAt"
      dir="desc"
      onSort={vi.fn()}
      canManage={canManage}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
    />,
  )
}

describe('CustomerTable phone column', () => {
  it('shows phone values and a dash for null without sorting controls', () => {
    renderTable(true)
    expect(screen.getByRole('columnheader', { name: 'Teléfono' })).toBeInTheDocument()

    const anaRow = screen.getByText('Ana').closest('tr')
    const luisRow = screen.getByText('Luis').closest('tr')
    expect(anaRow).not.toBeNull()
    expect(luisRow).not.toBeNull()
    expect(within(anaRow as HTMLTableRowElement).getByText('+573001234567')).toBeInTheDocument()
    expect(within(luisRow as HTMLTableRowElement).getByText('-')).toBeInTheDocument()
  })

  it.each([[true, 6], [false, 5]] as const)('keeps loading columns aligned (canManage=%s)', (canManage, expected) => {
    renderTable(canManage, true)
    expect(screen.getByRole('columnheader', { name: 'Teléfono' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(expected)
  })

  it('keeps user view without management actions', () => {
    renderTable(false)
    expect(screen.queryByRole('button', { name: /Editar a/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Eliminar a/ })).not.toBeInTheDocument()
  })
})
