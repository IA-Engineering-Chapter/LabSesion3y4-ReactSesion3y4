import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/ApiError'
import { CustomerForm } from '@/components/customers/CustomerForm'
import type { CustomerFormValues } from '@/schemas/customer.schema'

const PHONE_ERROR = 'El teléfono debe tener entre 7 y 15 dígitos, con + opcional al inicio y sin espacios ni guiones'

type Submit = (values: CustomerFormValues) => Promise<unknown>

// El botón de guardar vive fuera del formulario (pie del modal), enlazado con form={formId}
function renderForm(onSubmit: Submit, defaultValues?: CustomerFormValues) {
  render(
    <>
      <CustomerForm formId="customer-form" defaultValues={defaultValues} onSubmit={onSubmit} />
      <button type="submit" form="customer-form">
        Guardar
      </button>
    </>,
  )
  return userEvent.setup()
}

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nombre'), 'Ana')
  await user.type(screen.getByLabelText('Apellido'), 'Pérez')
  await user.type(screen.getByLabelText('Email'), 'ana@ejemplo.com')
}

const phoneInput = () => screen.getByLabelText('Teléfono (opcional)')

describe('CustomerForm: teléfono', () => {
  it('muestra el campo con type tel, inputMode numeric y autocomplete tel', () => {
    renderForm(vi.fn<Submit>())
    expect(phoneInput()).toHaveAttribute('type', 'tel')
    expect(phoneInput()).toHaveAttribute('inputmode', 'numeric')
    expect(phoneInput()).toHaveAttribute('autocomplete', 'tel')
    expect(phoneInput()).toHaveAccessibleDescription(/De 7 a 15 dígitos/)
  })

  it('envía el teléfono al crear', async () => {
    const onSubmit = vi.fn<Submit>().mockResolvedValue(undefined)
    const user = renderForm(onSubmit)
    await fillRequired(user)
    await user.type(phoneInput(), '+573001234567')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(onSubmit).toHaveBeenCalledWith({ ...required, phone: '+573001234567' })
  })

  it('permite guardar sin teléfono', async () => {
    const onSubmit = vi.fn<Submit>().mockResolvedValue(undefined)
    const user = renderForm(onSubmit)
    await fillRequired(user)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(onSubmit).toHaveBeenCalledWith({ ...required, phone: '' })
  })

  it('con formato inválido muestra el error en el campo y no envía', async () => {
    const onSubmit = vi.fn<Submit>()
    const user = renderForm(onSubmit)
    await fillRequired(user)
    await user.type(phoneInput(), '300-123')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText(PHONE_ERROR)).toBeInTheDocument()
    expect(phoneInput()).toHaveAttribute('aria-invalid', 'true')
    expect(phoneInput()).toHaveAccessibleDescription(PHONE_ERROR)
    expect(phoneInput()).toHaveFocus()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('coloca en el campo el 400 de la API con errors.phone', async () => {
    const apiError = new ApiError(400, 'Algunos datos no son válidos. Revisa los campos e inténtalo de nuevo.', {
      phone: [PHONE_ERROR],
    })
    const onSubmit = vi.fn<Submit>().mockRejectedValue(apiError)
    const user = renderForm(onSubmit)
    await fillRequired(user)
    await user.type(phoneInput(), '3001234')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText(PHONE_ERROR)).toBeInTheDocument()
    expect(phoneInput()).toHaveFocus()
  })

  it('al editar carga el teléfono y permite cambiarlo', async () => {
    const onSubmit = vi.fn<Submit>().mockResolvedValue(undefined)
    const user = renderForm(onSubmit, { ...required, phone: '3001234' })
    expect(phoneInput()).toHaveValue('3001234')
    await user.clear(phoneInput())
    await user.type(phoneInput(), '+5491112345678')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(onSubmit).toHaveBeenCalledWith({ ...required, phone: '+5491112345678' })
  })

  it('al editar permite borrar el teléfono', async () => {
    const onSubmit = vi.fn<Submit>().mockResolvedValue(undefined)
    const user = renderForm(onSubmit, { ...required, phone: '3001234' })
    await user.clear(phoneInput())
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(onSubmit).toHaveBeenCalledWith({ ...required, phone: '' })
  })
})

const required = { name: 'Ana', lastName: 'Pérez', email: 'ana@ejemplo.com' }
