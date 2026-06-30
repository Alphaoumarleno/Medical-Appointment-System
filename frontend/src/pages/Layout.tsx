import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import clsx from 'clsx'

export default function Layout() {
  const { token, logout } = useAuthStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    clsx('block px-3 py-2 rounded-md text-sm font-medium transition-colors', {
      'bg-primary-600 text-white':       isActive,
      'text-gray-600 hover:bg-gray-100': !isActive,
    })

  const handleLogout = () => {
    logout()
    close()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <span className="font-semibold text-primary-600 text-lg tracking-tight select-none">
            MediRDV
          </span>

          {/* Desktop links */}
          <div className="hidden sm:flex items-center gap-1">
            <NavLink to="/booking"         className={linkClass}>Prendre RDV</NavLink>
            <NavLink to="/my-appointments" className={linkClass}>Mes RDV</NavLink>
            {token && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            {token
              ? <button onClick={handleLogout} className="ml-2 px-3 py-2 text-sm text-gray-500 hover:text-red-600 transition-colors">
                  Déconnexion
                </button>
              : <NavLink to="/login" className={linkClass}>Connexion</NavLink>
            }
          </div>

          {/* Hamburger — mobile only */}
          <button
            onClick={() => setOpen((o) => !o)}
            className="sm:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100 transition-colors"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {open
              ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            }
          </button>
        </div>

        {/* Mobile dropdown */}
        {open && (
          <div className="sm:hidden border-t border-gray-100 px-4 py-3 flex flex-col gap-1 bg-white">
            <NavLink to="/booking"         className={linkClass} onClick={close}>Prendre RDV</NavLink>
            <NavLink to="/my-appointments" className={linkClass} onClick={close}>Mes RDV</NavLink>
            {token && <NavLink to="/admin" className={linkClass} onClick={close}>Admin</NavLink>}
            {token
              ? <button onClick={handleLogout} className="text-left px-3 py-2 text-sm text-gray-500 hover:text-red-600 transition-colors rounded-md">
                  Déconnexion
                </button>
              : <NavLink to="/login" className={linkClass} onClick={close}>Connexion</NavLink>
            }
          </div>
        )}
      </nav>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-100">
        MediRDV — Test Technique Netsen Group
      </footer>
    </div>
  )
}
