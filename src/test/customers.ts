import type { Customer } from '@/schemas/customer.schema'

// Cliente de prueba con datos ficticios; cada prueba cambia solo lo que necesita
export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    id: 1,
    name: 'Ana',
    lastName: 'Pérez',
    email: 'ana@ejemplo.com',
    phone: '+573001234567',
    createdAt: '2026-12-21T10:15:30.123456',
    updatedAt: null,
    ...overrides,
  }
}
