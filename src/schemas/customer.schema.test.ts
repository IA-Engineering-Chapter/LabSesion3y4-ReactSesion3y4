import { describe, expect, it } from 'vitest'
import { customerFormSchema, customerSchema, toCustomerFormValues } from '@/schemas/customer.schema'

const phoneMessage = 'El teléfono debe tener entre 7 y 15 dígitos, con + opcional al inicio y sin espacios ni guiones'

// These checks cover the approved response contract and phone validation boundaries.
describe('customer phone contract', () => {
  const baseResponse = {
    id: 1,
    name: 'Ana',
    lastName: 'Pérez',
    email: 'ana@ejemplo.com',
    phone: null,
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: null,
  }

  it('accepts a phone string or null and rejects a missing phone', () => {
    expect(customerSchema.parse({ ...baseResponse, phone: '+573001234567' }).phone).toBe('+573001234567')
    expect(customerSchema.parse(baseResponse).phone).toBeNull()
    expect(() => customerSchema.parse({ ...baseResponse, phone: undefined })).toThrow()
  })

  it('maps a nullable response to an always-present form value', () => {
    expect(toCustomerFormValues(customerSchema.parse(baseResponse)).phone).toBe('')
  })

  it.each(['3001234', '+573001234567', '123456789012345', '+123456789012345'])('accepts valid phone %s', (phone) => {
    expect(customerFormSchema.parse({ name: 'Ana', lastName: 'Pérez', email: 'ana@ejemplo.com', phone }).phone).toBe(phone)
  })

  it.each(['', '   '])('normalizes blank phone %j to empty', (phone) => {
    expect(customerFormSchema.parse({ name: 'Ana', lastName: 'Pérez', email: 'ana@ejemplo.com', phone }).phone).toBe('')
  })

  it.each(['123456', '1234567890123456', '300 1234', '300-1234', 'abc1234567', '++573001234567', '+573001234567+'])('rejects invalid phone %s', (phone) => {
    const result = customerFormSchema.safeParse({ name: 'Ana', lastName: 'Pérez', email: 'ana@ejemplo.com', phone })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message === phoneMessage)).toBe(true)
    }
  })
})
