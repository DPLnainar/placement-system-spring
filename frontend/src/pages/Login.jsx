import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { useAuthStore } from '../store/useStore'
import ForgotPasswordModal from '../components/auth/ForgotPasswordModal'

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showForgotModal, setShowForgotModal] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setToken, setUser } = useAuthStore()

  // Load saved credentials on mount
  React.useEffect(() => {
    const savedEmail = localStorage.getItem('remember_email')
    const savedPassword = localStorage.getItem('remember_password')
    if (savedEmail && savedPassword) {
      setEmail(savedEmail)
      setPassword(savedPassword)
      setRememberMe(true)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authService.login(email, password)

      // Handle "Remember Me"
      if (rememberMe) {
        localStorage.setItem('remember_email', email)
        localStorage.setItem('remember_password', password) // Note: In production, consider encryption or tokens
      } else {
        localStorage.removeItem('remember_email')
        localStorage.removeItem('remember_password')
      }

      const token = response?.accessToken
      const user = response?.user

      if (!token) {
        throw new Error('No access token in response')
      }

      if (!user) {
        throw new Error('No user data in response')
      }

      setToken(token, response?.refreshToken)
      setUser(user)
      const role = user?.role || 'STUDENT'

      let path = '/dashboard'
      if (role === 'SUPER_ADMIN') {
        path = '/dashboard' // App.jsx handles the split
      } else if (role === 'ADMIN' || role === 'COLLEGE_ADMIN') {
        path = '/admin-dashboard'
      } else if (role === 'MODERATOR') {
        path = '/moderator-dashboard'
      } else if (role === 'STUDENT') {
        path = '/student-dashboard'
      }

      navigate(path, { replace: true })

    } catch (err) {
      console.error('Login error:', err)
      const errorMessage = err.response?.data?.message || err.message || 'Login failed. Please check your credentials.'
      setError(errorMessage)
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0f172a',
      backgroundImage: `
        radial-gradient(at 0% 0%, rgba(37, 99, 235, 0.15) 0, transparent 50%),
        radial-gradient(at 50% 0%, rgba(29, 78, 216, 0.1) 0, transparent 50%),
        radial-gradient(at 100% 0%, rgba(30, 64, 175, 0.15) 0, transparent 50%)
      `,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      padding: '24px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: '300px',
        height: '300px',
        backgroundColor: '#2563eb',
        borderRadius: '50%',
        filter: 'blur(120px)',
        opacity: '0.1',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        bottom: '10%',
        right: '10%',
        width: '400px',
        height: '400px',
        backgroundColor: '#1d4ed8',
        borderRadius: '50%',
        filter: 'blur(150px)',
        opacity: '0.1',
        zIndex: 0
      }} />

      <div style={{
        width: '100%',
        maxWidth: '480px',
        zIndex: 1,
        animation: 'fadeIn 0.6s ease-out'
      }}>
        {/* Login Card */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          padding: '48px',
          color: 'white'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              backgroundColor: '#2563eb',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              fontSize: '32px',
              boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)'
            }}>
              🚀
            </div>
            <h1 style={{
              fontSize: '32px',
              fontWeight: '800',
              marginBottom: '12px',
              letterSpacing: '-0.025em',
              background: 'linear-gradient(to right, #fff, #94a3b8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Placement OS
            </h1>
            <p style={{ fontSize: '16px', color: '#94a3b8', fontWeight: '500' }}>
              Next-Gen Campus Recruitment
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '24px' }}>
              <label htmlFor="email" style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '8px',
                color: '#e2e8f0',
                marginLeft: '4px'
              }}>
                Institutional Email
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    backgroundColor: 'rgba(15, 23, 42, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    fontSize: '15px',
                    color: 'white',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s',
                    outline: 'none',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#2563eb'
                    e.target.style.boxShadow = '0 0 0 4px rgba(37, 99, 235, 0.15)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                    e.target.style.boxShadow = 'none'
                  }}
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label htmlFor="password" style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '8px',
                color: '#e2e8f0',
                marginLeft: '4px'
              }}>
                Security Key
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    backgroundColor: 'rgba(15, 23, 42, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    fontSize: '15px',
                    color: 'white',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s',
                    outline: 'none',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#2563eb'
                    e.target.style.boxShadow = '0 0 0 4px rgba(37, 99, 235, 0.15)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                    e.target.style.boxShadow = 'none'
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    color: '#94a3b8',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '700',
                    padding: '8px',
                    transition: 'color 0.2s',
                  }}
                  onMouseOver={(e) => e.target.style.color = '#fff'}
                  onMouseOut={(e) => e.target.style.color = '#94a3b8'}
                >
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '32px'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '14px',
                color: '#94a3b8',
                cursor: 'pointer',
                userSelect: 'none'
              }}>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer',
                      accentColor: '#2563eb'
                    }}
                  />
                </div>
                Trust this device
              </label>

              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'color 0.2s'
                }}
                onMouseOver={(e) => e.target.style.color = '#3b82f6'}
                onMouseOut={(e) => e.target.style.color = '#2563eb'}
              >
                Access Recovery
              </button>
            </div>

            {error && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '12px',
                padding: '14px',
                marginBottom: '24px',
                color: '#fca5a5',
                fontSize: '14px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                backgroundColor: loading ? '#334155' : '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 10px 15px -3px rgba(37, 99, 235, 0.25)',
                transition: 'all 0.2s transform active',
              }}
              onMouseOver={(e) => {
                if (!loading) {
                  e.target.style.backgroundColor = '#1d4ed8'
                  e.target.style.transform = 'translateY(-1px)'
                }
              }}
              onMouseOut={(e) => {
                if (!loading) {
                  e.target.style.backgroundColor = '#2563eb'
                  e.target.style.transform = 'translateY(0)'
                }
              }}
              onMouseDown={(e) => {
                if (!loading) e.target.style.transform = 'translateY(0) scale(0.98)'
              }}
              onMouseUp={(e) => {
                if (!loading) e.target.style.transform = 'translateY(-1px) scale(1)'
              }}
            >
              {loading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                  }} />
                  Authenticating...
                </div>
              ) : 'System Sign In'}
            </button>
          </form>

          {/* Development Info */}
          <div style={{
            marginTop: '40px',
            paddingTop: '24px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            textAlign: 'center',
            fontSize: '13px',
            color: '#64748b'
          }}>
            <p style={{ marginBottom: '8px', color: '#94a3b8' }}>Authorized Personnel Only</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
              <span>ID: superadmin@placement-os.com</span>
              <span>KEY: InitialSecurePass123!</span>
            </div>
          </div>
        </div>

        {/* CSS for animations */}
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>

      {showForgotModal && (
        <ForgotPasswordModal onClose={() => setShowForgotModal(false)} />
      )}
    </div>
  )
}

export default Login

