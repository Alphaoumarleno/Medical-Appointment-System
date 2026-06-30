import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from '@/pages/LoginPage'
import { useAuthStore } from '@/store/authStore'

vi.mock('@/services/api', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
  },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

import { authApi } from '@/services/api'

// ── Helper ────────────────────────────────────────────────────────────────────

const renderLoginPage = () =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LoginPage />
    </MemoryRouter>
  )

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, token: null, isLoading: false, error: null })
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders the email input', () => {
      renderLoginPage()
      expect(screen.getByPlaceholderText('admin@medical-app.fr')).toBeInTheDocument()
    })

    it('renders the password input', () => {
      renderLoginPage()
      expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    })

    it('renders the submit button', () => {
      renderLoginPage()
      expect(screen.getByRole('button', { name: 'Se connecter' })).toBeInTheDocument()
    })

    it('renders the page title', () => {
      renderLoginPage()
      expect(screen.getByText('Connexion')).toBeInTheDocument()
    })
  })

  describe('error display', () => {
    it('shows error message from store', () => {
      useAuthStore.setState({ error: 'Email ou mot de passe incorrect.' })
      renderLoginPage()
      expect(screen.getByText('Email ou mot de passe incorrect.')).toBeInTheDocument()
    })

    it('does not show error container when error is null', () => {
      renderLoginPage()
      expect(screen.queryByText(/mot de passe incorrect/)).not.toBeInTheDocument()
    })
  })

  describe('form submission', () => {
    it('calls store login() with email and password', async () => {
      const user = userEvent.setup()
      vi.mocked(authApi.login).mockResolvedValue({ access_token: 'token', token_type: 'bearer' })

      renderLoginPage()

      await user.type(screen.getByPlaceholderText('admin@medical-app.fr'), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: 'Se connecter' }))

      await waitFor(() => {
        expect(authApi.login).toHaveBeenCalledWith('admin@example.com', 'password123')
      })
    })

    it('navigates to / after successful login', async () => {
      const user = userEvent.setup()
      vi.mocked(authApi.login).mockResolvedValue({ access_token: 'token', token_type: 'bearer' })

      renderLoginPage()

      await user.type(screen.getByPlaceholderText('admin@medical-app.fr'), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: 'Se connecter' }))

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/')
      })
    })

    it('does not navigate when login fails', async () => {
      const user = userEvent.setup()
      vi.mocked(authApi.login).mockRejectedValue(new Error('Unauthorized'))

      renderLoginPage()

      await user.type(screen.getByPlaceholderText('admin@medical-app.fr'), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: 'Se connecter' }))

      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled()
      })
    })
  })

  describe('loading state', () => {
    it('disables submit button and shows loading text when isLoading is true', () => {
      useAuthStore.setState({ isLoading: true })
      renderLoginPage()
      const btn = screen.getByRole('button')
      expect(btn).toBeDisabled()
      expect(btn).toHaveTextContent('Connexion…')
    })

    it('submit button is enabled when not loading', () => {
      renderLoginPage()
      expect(screen.getByRole('button', { name: 'Se connecter' })).not.toBeDisabled()
    })
  })
})
