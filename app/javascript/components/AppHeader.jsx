import React from 'react'
import { NavLink } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Library, LogOut } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const linkClass = ({ isActive }) =>
  `text-sm transition ${isActive ? 'font-semibold text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`

export default function AppHeader() {
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Signed out')
    } catch {
      toast.error('Sign out failed')
    }
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-slate-800">
            <Library className="h-5 w-5 text-indigo-600" />
            <span className="font-semibold">Domecile Library</span>
          </div>
          <nav className="flex items-center gap-4">
            <NavLink to="/" end className={linkClass}>My Library</NavLink>
            <NavLink to="/library" className={linkClass}>Browse</NavLink>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <NavLink to="/account" className={linkClass}>{user?.email}</NavLink>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}
