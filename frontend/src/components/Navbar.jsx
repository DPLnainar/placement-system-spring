import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { useAuthStore } from '../store/useStore'

export const Navbar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname.startsWith(path)

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div
              onClick={() => navigate('/dashboard')}
              className="cursor-pointer flex items-center gap-2"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                P
              </div>
              <span className="text-xl font-bold text-gray-900">Placement OS</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            {user?.role === 'STUDENT' && (
              <>
                <button
                  onClick={() => navigate('/dashboard')}
                  className={`px-3 py-2 rounded-lg transition ${isActive('/dashboard')
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/jobs')}
                  className={`px-3 py-2 rounded-lg transition ${isActive('/jobs')
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  Jobs
                </button>
                <button
                  onClick={() => navigate('/applications')}
                  className={`px-3 py-2 rounded-lg transition ${isActive('/applications')
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  Applications
                </button>

                <button
                  onClick={() => navigate('/interviews')}
                  className={`px-3 py-2 rounded-lg transition ${isActive('/interviews')
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  Interviews
                </button>
              </>
            )}



            {user?.role === 'ADMIN' && (
              <>
                <button
                  onClick={() => navigate('/admin')}
                  className={`px-3 py-2 rounded-lg transition ${isActive('/admin')
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  Admin
                </button>
                <button
                  onClick={() => navigate('/interviews')}
                  className={`px-3 py-2 rounded-lg transition ${isActive('/interviews')
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  Interviews
                </button>
              </>
            )}

            {user?.role === 'MODERATOR' && (
              <>
                <button
                  onClick={() => navigate('/moderator')}
                  className={`px-3 py-2 rounded-lg transition ${isActive('/moderator')
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  Moderator
                </button>
              </>
            )}

            <button
              onClick={() => navigate('/profile')}
              className="text-gray-700 hover:text-blue-600 font-medium"
            >
              {user?.firstName} {user?.lastName}
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden pb-4 border-t pt-4">
            <button
              onClick={() => {
                navigate('/dashboard')
                setIsMenuOpen(false)
              }}
              className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
            >
              Dashboard
            </button>
            {user?.role === 'STUDENT' && (
              <>
                <button
                  onClick={() => {
                    navigate('/jobs')
                    setIsMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  Jobs
                </button>
                <button
                  onClick={() => {
                    navigate('/applications')
                    setIsMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  Applications
                </button>
              </>
            )}
            <button
              onClick={handleLogout}
              className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded font-medium"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
