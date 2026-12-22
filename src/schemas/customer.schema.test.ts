import { describe, expect, it } from 'vitest'
import { customerFormSchema, customerSchema, toCustomerFormValues } from '@/schemas/customer.schema'
import { buildCustomer } from '@/test/customers'

const PHONE_ERROR = 'El teléfono debe tener entre 7 y 15 dígitos, con + opcional al inicio y sin espacios ni guiones'
const base = { name: 'Ana', lastName: 'Pérez', email: 'ana@ejemplo.com' }

describe('customerFormSchema.phone', () => {
  it.each(['+573001234567', '3001234', '123456789012345', '+123456789012345'])('acepta %s', (phone) => {
    expect(customerFormSchema.parse({ ...base, phone }).phone).toBe(phone)
  })

  it.each(['', '   '])('deja vacío %j para que la API guarde null', (phone) => {
    expect(customerFormSchema.parse({ ...base, phone }).phone).toBe('')
  })

  it('recorta los espacios de los extremos antes de enviar', () => {
    expect(customerFormSchema.parse({ ...base, phone: ' 3001234 ' }).phone).toBe('3001234')
  })

  it.each(['300-123', '123456', '1234567890123456', '++1234567', '300 123 4567', 'abcdefg'])(
    'rechaza %s con el mensaje del contrato',
    (phone) => {
      const result = customerFormSchema.safeParse({ ...base, phone })
      expect(result.success).toBe(false)
      expect(result.error?.issues).toEqual([expect.objectContaining({ path: ['phone'], message: PHONE_ERROR })])
    },
  )
})

describe('customerSchema.phone', () => {
  it('acepta la respuesta con teléfono o con null (clientes antiguos)', () => {
    expect(customerSchema.parse(buildCustomer()).phone).toBe('+573001234567')
    expect(customerSchema.parse(buildCustomer({ phone: null })).phone).toBeNull()
  })

  it('rechaza una respuesta sin el campo phone', () => {
    const { phone: _omitted, ...withoutPhone } = buildCustomer()
    expect(customerSchema.safeParse(withoutPhone).success).toBe(false)
  })
})

describe('toCustomerFormValues', () => {
  it('carga el teléfono al editar', () => {
    expect(toCustomerFormValues(buildCustomer()).phone).toBe('+573001234567')
  })

  it('convierte null en vacío para el input', () => {
    expect(toCustomerFormValues(buildCustomer({ phone: null })).phone).toBe('')
  })
})
