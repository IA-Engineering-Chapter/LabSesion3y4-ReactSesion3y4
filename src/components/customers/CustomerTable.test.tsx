import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CustomerTable } from '@/components/customers/CustomerTable'
import type { Customer } from '@/schemas/customer.schema'
import { buildCustomer } from '@/test/customers'

function renderTable(customers: Customer[], canManage: boolean) {
  render(
    <CustomerTable
      customers={customers}
      loading={false}
      sort="createdAt"
      dir="desc"
      onSort={vi.fn()}
      canManage={canManage}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
    />,
  )
}

// Celda de la columna Teléfono en la fila de un cliente
function phoneCell(email: string) {
  const headers = screen.getAllByRole('columnheader')
  const index = headers.findIndex((header) => header.textContent === 'Teléfono')
  const row = screen.getByRole('row', { name: new RegExp(email) })
  return within(row).getAllByRole('cell')[index]
}

describe('CustomerTable: teléfono', () => {
  it('muestra la columna Teléfono con el número del cliente', () => {
    renderTable([buildCustomer()], true)
    expect(screen.getByRole('columnheader', { name: 'Teléfono' })).toBeInTheDocument()
    expect(phoneCell('ana@ejemplo.com')).toHaveTextContent('+573001234567')
  })

  it('muestra un guion si el cliente no tiene teléfono (clientes antiguos)', () => {
    renderTable([buildCustomer({ phone: null })], true)
    const cell = phoneCell('ana@ejemplo.com')
    expect(within(cell).getByText('—')).toHaveAttribute('aria-hidden', 'true')
    expect(within(cell).getByText('Sin teléfono')).toBeInTheDocument()
  })

  it('el rol user ve el teléfono, pero sin acciones de editar ni eliminar', () => {
    renderTable([buildCustomer()], false)
    expect(phoneCell('ana@ejemplo.com')).toHaveTextContent('+573001234567')
    expect(screen.queryByRole('button', { name: /Editar|Eliminar/ })).not.toBeInTheDocument()
  })

  it('el rol admin tiene las acciones de editar y eliminar', () => {
    renderTable([buildCustomer()], true)
    expect(screen.getByRole('button', { name: 'Editar a Ana Pérez' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Eliminar a Ana Pérez' })).toBeInTheDocument()
  })
})
