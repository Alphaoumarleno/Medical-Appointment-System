import { vi, describe, it, expect, beforeEach } from 'vitest'

vi.mock('@/services/api', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
  },
}))

import { authApi } from '@/services/api'
import { useAuthStore } from '@/store/authStore'

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, token: null, isLoading: false, error: null })
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('has correct initial state', () => {
    const s = useAuthStore.getState()
    expect(s.user).toBeNull()
    expect(s.token).toBeNull()
    expect(s.isLoading).toBe(false)
    expect(s.error).toBeNull()
  })

  describe('login', () => {
    it('sets token in store and localStorage on success', async () => {
      vi.mocked(authApi.login).mockResolvedValue({
        access_token: 'jwt-token-abc',
        token_type: 'bearer',
      })

      await useAuthStore.getState().login('user@example.com', 'pass123')

      const s = useAuthStore.getState()
      expect(s.token).toBe('jwt-token-abc')
      expect(s.error).toBeNull()
      expect(s.isLoading).toBe(false)
      expect(localStorage.getItem('access_token')).toBe('jwt-token-abc')
    })

    it('calls authApi.login with provided credentials', async () => {
      vi.mocked(authApi.login).mockResolvedValue({ access_token: 'token', token_type: 'bearer' })

      await useAuthStore.getState().login('admin@example.com', 'secret')

      expect(authApi.login).toHaveBeenCalledWith('admin@example.com', 'secret')
    })

    it('sets isLoading to true while request is in flight', async () => {
      let resolve: (v: { access_token: string; token_type: string }) => void
      vi.mocked(authApi.login).mockReturnValue(
        new Promise((res) => { resolve = res })
      )

      const promise = useAuthStore.getState().login('user@example.com', 'pass')
      expect(useAuthStore.getState().isLoading).toBe(true)

      resolve!({ access_token: 'token', token_type: 'bearer' })
      await promise
      expect(useAuthStore.getState().isLoading).toBe(false)
    })

    it('sets error message on failed login', async () => {
      vi.mocked(authApi.login).mockRejectedValue(new Error('Unauthorized'))

      await useAuthStore.getState().login('user@example.com', 'wrongpass')

      const s = useAuthStore.getState()
      expect(s.error).toBe('Email ou mot de passe incorrect.')
      expect(s.token).toBeNull()
      expect(s.isLoading).toBe(false)
    })

    it('does not store token in localStorage on failure', async () => {
      vi.mocked(authApi.login).mockRejectedValue(new Error('Unauthorized'))

      await useAuthStore.getState().login('user@example.com', 'wrongpass')

      expect(localStorage.getItem('access_token')).toBeNull()
    })

    it('clears previous error before new login attempt', async () => {
      useAuthStore.setState({ error: 'previous error' })
      vi.mocked(authApi.login).mockResolvedValue({ access_token: 'token', token_type: 'bearer' })

      await useAuthStore.getState().login('user@example.com', 'pass')

      expect(useAuthStore.getState().error).toBeNull()
    })
  })

  describe('logout', () => {
    it('clears user and token from store', () => {
      useAuthStore.setState({
        user: { email: 'a@b.com', full_name: 'Admin', role: 'admin' },
        token: 'some-token',
      })

      useAuthStore.getState().logout()

      const s = useAuthStore.getState()
      expect(s.user).toBeNull()
      expect(s.token).toBeNull()
    })

    it('removes access_token from localStorage', () => {
      localStorage.setItem('access_token', 'old-token')

      useAuthStore.getState().logout()

      expect(localStorage.getItem('access_token')).toBeNull()
    })
  })

  describe('setError', () => {
    it('sets an error message', () => {
      useAuthStore.getState().setError('custom error')
      expect(useAuthStore.getState().error).toBe('custom error')
    })

    it('accepts null to clear the error', () => {
      useAuthStore.setState({ error: 'existing error' })
      useAuthStore.getState().setError(null)
      expect(useAuthStore.getState().error).toBeNull()
    })
  })
})
