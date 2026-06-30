/**
 * Tests for the Axios client: interceptors + API function URLs.
 *
 * Strategy: mock axios.create() before the module loads using vi.hoisted(),
 * then capture the registered interceptor functions to test them directly.
 */
import { vi, describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest'

const mockGet    = vi.hoisted(() => vi.fn())
const mockPost   = vi.hoisted(() => vi.fn())
const mockDelete = vi.hoisted(() => vi.fn())
const mockRequestUse  = vi.hoisted(() => vi.fn())
const mockResponseUse = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get:    mockGet,
      post:   mockPost,
      delete: mockDelete,
      interceptors: {
        request:  { use: mockRequestUse },
        response: { use: mockResponseUse },
      },
    })),
  },
}))

import { centersApi, specialtiesApi, doctorsApi, appointmentsApi, authApi } from '@/services/api'

// ── Capture interceptors once, before any clearAllMocks() can erase the calls ─

let requestInterceptorFn: (c: { headers: Record<string, string> }) => { headers: Record<string, string> }
let responseErrorHandlerFn: (e: unknown) => Promise<never>

beforeAll(() => {
  requestInterceptorFn  = mockRequestUse.mock.calls[0][0]
  responseErrorHandlerFn = mockResponseUse.mock.calls[0][1]
})

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Axios interceptors', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('request interceptor — JWT injection', () => {
    it('adds Authorization header when token is in localStorage', () => {
      localStorage.setItem('access_token', 'my-jwt-token')
      const config = { headers: {} as Record<string, string> }
      const result = requestInterceptorFn(config)
      expect(result.headers['Authorization']).toBe('Bearer my-jwt-token')
    })

    it('does not add Authorization header when no token in localStorage', () => {
      const config = { headers: {} as Record<string, string> }
      const result = requestInterceptorFn(config)
      expect(result.headers['Authorization']).toBeUndefined()
    })

    it('returns the config object', () => {
      const config = { headers: {} as Record<string, string> }
      const result = requestInterceptorFn(config)
      expect(result).toBe(config)
    })
  })

  describe('response interceptor — 401 handling', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('removes access_token from localStorage on 401', async () => {
      localStorage.setItem('access_token', 'expired-token')
      vi.stubGlobal('location', { href: '' })

      const error = { response: { status: 401 } }
      await expect(responseErrorHandlerFn(error)).rejects.toEqual(error)

      expect(localStorage.getItem('access_token')).toBeNull()
    })

    it('redirects to /login on 401', async () => {
      const locationMock = { href: '' }
      vi.stubGlobal('location', locationMock)

      const error = { response: { status: 401 } }
      await expect(responseErrorHandlerFn(error)).rejects.toEqual(error)

      expect(locationMock.href).toBe('/login')
    })

    it('re-throws non-401 errors without clearing localStorage', async () => {
      localStorage.setItem('access_token', 'valid-token')

      const error = { response: { status: 500 } }
      await expect(responseErrorHandlerFn(error)).rejects.toEqual(error)

      expect(localStorage.getItem('access_token')).toBe('valid-token')
    })
  })
})

describe('centersApi', () => {
  beforeEach(() => { mockGet.mockReset(); mockPost.mockReset(); mockDelete.mockReset() })

  it('list() calls GET /api/centers/', async () => {
    const centers = [{ id: '1', name: 'Centre A' }]
    mockGet.mockResolvedValue({ data: centers })

    const result = await centersApi.list()

    expect(mockGet).toHaveBeenCalledWith('/api/centers/')
    expect(result).toEqual(centers)
  })

  it('get(id) calls GET /api/centers/{id}', async () => {
    mockGet.mockResolvedValue({ data: { id: 'abc' } })

    await centersApi.get('abc')

    expect(mockGet).toHaveBeenCalledWith('/api/centers/abc')
  })
})

describe('specialtiesApi', () => {
  beforeEach(() => { mockGet.mockReset(); mockPost.mockReset(); mockDelete.mockReset() })

  it('list() calls GET /api/specialties/', async () => {
    mockGet.mockResolvedValue({ data: [] })

    await specialtiesApi.list()

    expect(mockGet).toHaveBeenCalledWith('/api/specialties/')
  })
})

describe('doctorsApi', () => {
  beforeEach(() => { mockGet.mockReset(); mockPost.mockReset(); mockDelete.mockReset() })

  it('list() calls GET /api/doctors/ with optional params', async () => {
    mockGet.mockResolvedValue({ data: [] })

    await doctorsApi.list({ center_id: 'c1', specialty_id: 's1' })

    expect(mockGet).toHaveBeenCalledWith('/api/doctors/', {
      params: { center_id: 'c1', specialty_id: 's1' },
    })
  })

  it('slots() calls GET /api/doctors/{id}/slots with date params', async () => {
    mockGet.mockResolvedValue({ data: [] })

    await doctorsApi.slots('doc-1', '2030-03-04', '2030-03-10')

    expect(mockGet).toHaveBeenCalledWith('/api/doctors/doc-1/slots', {
      params: { start_date: '2030-03-04', end_date: '2030-03-10' },
    })
  })

  it('absences() calls GET /api/doctors/{id}/absences', async () => {
    mockGet.mockResolvedValue({ data: [] })

    await doctorsApi.absences('doc-2')

    expect(mockGet).toHaveBeenCalledWith('/api/doctors/doc-2/absences')
  })

  it('createAbsence() calls POST /api/doctors/{id}/absences', async () => {
    mockPost.mockResolvedValue({ data: {} })
    const body = { start_date: '2030-03-04', end_date: '2030-03-05', reason: 'maladie' as const }

    await doctorsApi.createAbsence('doc-1', body)

    expect(mockPost).toHaveBeenCalledWith('/api/doctors/doc-1/absences', body)
  })
})

describe('appointmentsApi', () => {
  beforeEach(() => { mockGet.mockReset(); mockPost.mockReset(); mockDelete.mockReset() })

  it('create() calls POST /api/appointments/', async () => {
    mockPost.mockResolvedValue({ data: {} })
    const payload = {
      doctor_id: 'doc-1', patient_name: 'Alice', patient_email: 'alice@test.com',
      appointment_datetime: '2030-03-04T09:00:00Z',
    }

    await appointmentsApi.create(payload)

    expect(mockPost).toHaveBeenCalledWith('/api/appointments/', payload)
  })

  it('listByPatient() calls GET with patient_email param', async () => {
    mockGet.mockResolvedValue({ data: [] })

    await appointmentsApi.listByPatient('patient@example.com')

    expect(mockGet).toHaveBeenCalledWith('/api/appointments/', {
      params: { patient_email: 'patient@example.com' },
    })
  })

  it('listByDoctor() calls GET with doctor_id param', async () => {
    mockGet.mockResolvedValue({ data: [] })

    await appointmentsApi.listByDoctor('doc-1')

    expect(mockGet).toHaveBeenCalledWith('/api/appointments/', {
      params: { doctor_id: 'doc-1' },
    })
  })

  it('cancel() calls DELETE /api/appointments/{id}/cancel', async () => {
    mockDelete.mockResolvedValue({ data: {} })

    await appointmentsApi.cancel('appt-1')

    expect(mockDelete).toHaveBeenCalledWith('/api/appointments/appt-1/cancel')
  })
})

describe('authApi', () => {
  beforeEach(() => { mockGet.mockReset(); mockPost.mockReset(); mockDelete.mockReset() })

  it('login() sends URL-encoded form data to /api/auth/token', async () => {
    mockPost.mockResolvedValue({ data: { access_token: 'token', token_type: 'bearer' } })

    await authApi.login('user@example.com', 'password123')

    const [url, body, config] = mockPost.mock.calls[0]
    expect(url).toBe('/api/auth/token')
    expect(body).toBeInstanceOf(URLSearchParams)
    expect((body as URLSearchParams).get('username')).toBe('user@example.com')
    expect((body as URLSearchParams).get('password')).toBe('password123')
    expect(config.headers['Content-Type']).toBe('application/x-www-form-urlencoded')
  })

  it('register() calls POST /api/auth/register', async () => {
    mockPost.mockResolvedValue({ data: { email: 'user@example.com', full_name: null, role: 'patient' } })

    await authApi.register({ email: 'user@example.com', password: 'pass123' })

    expect(mockPost).toHaveBeenCalledWith(
      '/api/auth/register',
      { email: 'user@example.com', password: 'pass123' }
    )
  })
})
