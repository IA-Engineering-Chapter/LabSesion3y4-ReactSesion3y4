import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/ApiError'
import { CustomerForm } from '@/components/customers/CustomerForm'
import type { CustomerFormValues } from '@/schemas/customer.schema'

const phoneMessage = 'El teléfono debe tener entre 7 y 15 dígitos, con + opcional al inicio y sin espacios ni guiones'

function renderForm(onSubmit = vi.fn<(values: CustomerFormValues) => Promise<unknown>>().mockResolvedValue(undefined), defaultValues?: CustomerFormValues) {
  // Rendering the form with the modal-owned submit relationship verifies validation and submission bodies.
  render(
    <>
      <CustomerForm formId="customer-form" defaultValues={defaultValues} onSubmit={onSubmit} />
      <button type="submit" form="customer-form">Guardar</button>
    </>,
  )
  return onSubmit
}

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nombre'), 'Ana')
  await user.type(screen.getByLabelText('Apellido'), 'Pérez')
  await user.type(screen.getByLabelText('Email'), 'ana@ejemplo.com')
}

describe('CustomerForm phone', () => {
  it.each(['123456', '1234567890123456', '300 1234', '300-1234', 'abc1234567', '++573001234567'])('rejects invalid phone %s', async (phone) => {
    const user = userEvent.setup()
    const onSubmit = renderForm()
    await fillRequired(user)
    await user.type(screen.getByLabelText('Teléfono (opcional)'), phone)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText(phoneMessage)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it.each(['', '  3001234  ', '+573001234567', '123456789012345'])('accepts and submits phone %j', async (phone) => {
    const user = userEvent.setup()
    const onSubmit = renderForm()
    await fillRequired(user)
    if (phone !== '') {
      await user.type(screen.getByLabelText('Teléfono (opcional)'), phone)
    }
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Ana',
      lastName: 'Pérez',
      email: 'ana@ejemplo.com',
      phone: phone.trim(),
    })
  })

  it('preloads and can clear a phone while preserving the PUT field', async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm(undefined, {
      name: 'Ana',
      lastName: 'Pérez',
      email: 'ana@ejemplo.com',
      phone: '+573001234567',
    })

    const phone = screen.getByLabelText('Teléfono (opcional)')
    expect(phone).toHaveValue('+573001234567')
    await user.clear(phone)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ phone: '' }))
  })

  it('shows an API phone error beside the phone field', async () => {
    const user = userEvent.setup()
    renderForm(vi.fn().mockRejectedValue(new ApiError(400, 'Revisa el formulario', { phone: ['Teléfono inválido'] })))
    await fillRequired(user)
    await user.type(screen.getByLabelText('Teléfono (opcional)'), '3001234')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Teléfono inválido')).toBeInTheDocument()
  })
})
