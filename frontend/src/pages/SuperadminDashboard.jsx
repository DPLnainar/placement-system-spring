import React, { useState } from 'react'
import { useAuthStore } from '../store/useStore'
import TenantManagement from '../components/superadmin/TenantManagement'
import ApiService from '../services/ApiService'
import CollegeManagementView from '../components/superadmin/CollegeManagementView'

const SuperadminDashboard = () => {
  const { user, logout } = useAuthStore()
  const [activeSection, setActiveSection] = useState('overview')
  const [stats, setStats] = useState({
    activeTenants: 0,
    totalTenants: 0,
    totalUsers: 0,
    totalStudents: 0,
    systemStatus: 'OPERATIONAL'
  })

  React.useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await ApiService.get('/super-admin/stats')
      if (response) {
        setStats(response)
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const handleLogout = () => {
    logout()
  }

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e293b 0%, #581c87 50%, #1e293b 100%)',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden'
    },
    header: {
      textAlign: 'center',
      marginBottom: '40px',
      color: 'white'
    },
    headerTitle: {
      fontSize: '48px',
      fontWeight: 'bold',
      margin: '20px 0 10px 0'
    },
    headerSubtitle: {
      fontSize: '18px',
      color: '#e9d5ff',
      marginBottom: '30px'
    },
    userInfo: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '40px',
      flexWrap: 'wrap'
    },
    userText: {
      textAlign: 'center',
      color: 'white'
    },
    userName: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#e9d5ff'
    },
    logoutBtn: {
      padding: '10px 24px',
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(220, 38, 38, 0.3)'
    },
    navTabs: {
      display: 'flex',
      justifyContent: 'center',
      gap: '12px',
      marginBottom: '40px',
      flexWrap: 'wrap'
    },
    tab: (active) => ({
      padding: '12px 20px',
      fontSize: '16px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      backgroundColor: active ? '#a855f7' : 'rgba(255, 255, 255, 0.1)',
      color: active ? 'white' : '#d8b4fe',
      backdropFilter: 'blur(10px)',
      boxShadow: active ? '0 4px 15px rgba(168, 85, 247, 0.4)' : 'none'
    }),
    content: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '24px',
      marginBottom: '40px',
      justifyItems: 'center'
    },
    statCard: {
      width: '100%',
      maxWidth: '280px',
      padding: '32px 24px',
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderRadius: '16px',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      textAlign: 'center',
      color: 'white',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
    },
    statIcon: {
      fontSize: '48px',
      marginBottom: '16px'
    },
    statLabel: {
      fontSize: '14px',
      color: '#d8b4fe',
      marginBottom: '8px'
    },
    statValue: {
      fontSize: '32px',
      fontWeight: 'bold',
      color: 'white'
    },
    alertsContainer: {
      maxWidth: '600px',
      margin: '0 auto 40px',
      padding: '32px',
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderRadius: '16px',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
    },
    alertsTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
      marginBottom: '20px'
    },
    alert: {
      padding: '16px',
      borderRadius: '12px',
      marginBottom: '12px',
      fontSize: '16px',
      border: '1px solid'
    },
    alertInfo: {
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: 'rgba(96, 165, 250, 0.5)',
      color: '#93c5fd'
    },
    alertSuccess: {
      backgroundColor: 'rgba(34, 197, 94, 0.2)',
      borderColor: 'rgba(86, 180, 127, 0.5)',
      color: '#86efac'
    },
    twoColGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '24px',
      maxWidth: '900px',
      margin: '0 auto'
    },
    card: {
      padding: '32px',
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderRadius: '16px',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease'
    },
    cardTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
      marginBottom: '24px'
    },
    checkbox: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px',
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '8px',
      marginBottom: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      color: 'white',
      fontSize: '16px'
    },
    comingSoon: {
      maxWidth: '600px',
      margin: '0 auto',
      padding: '60px 40px',
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderRadius: '16px',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      textAlign: 'center',
      color: 'white'
    },
    comingSoonIcon: {
      fontSize: '56px',
      marginBottom: '20px'
    },
    comingSoonTitle: {
      fontSize: '32px',
      fontWeight: 'bold',
      marginBottom: '12px'
    },
    comingSoonText: {
      fontSize: '16px',
      color: '#d8b4fe',
      marginBottom: '20px'
    }
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ fontSize: '56px', marginBottom: '12px' }}>🔐</div>
        <h1 style={styles.headerTitle}>Superadmin Dashboard</h1>
        <p style={styles.headerSubtitle}>Full system control and management</p>

        {/* User Info & Logout */}
        <div style={styles.userInfo}>
          <div style={styles.userText}>
            <p style={{ fontSize: '14px', color: '#d8b4fe', margin: '0 0 6px 0' }}>Welcome back</p>
            <p style={styles.userName}>{user?.fullName || user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            style={styles.logoutBtn}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#991b1b'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#dc2626'}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={styles.navTabs}>
        {[
          { id: 'overview', label: '📊 System Overview' },
          { id: 'users', label: '👥 User Management' },
          { id: 'tenants', label: '🏢 Tenant Management' },
          { id: 'system', label: '⚙️ System Settings' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id)}
            style={styles.tab(activeSection === tab.id)}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)'
              e.target.style.boxShadow = '0 6px 20px rgba(168, 85, 247, 0.3)'
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = activeSection === tab.id ? '0 4px 15px rgba(168, 85, 247, 0.4)' : 'none'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div style={styles.content}>
        {/* Overview Section */}
        {activeSection === 'overview' && (
          <div>

            {/* Stats Grid */}
            <div style={styles.statsGrid}>
              {[
                { label: 'Total Tenants', value: stats.totalTenants || 0, icon: '🏢' },
                { label: 'Active Tenants', value: stats.activeTenants || 0, icon: '✅' },
                { label: 'Total Users', value: stats.totalUsers || 0, icon: '👥' },
                { label: 'Total Students', value: stats.totalStudents || 0, icon: '🎓' },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  style={styles.statCard}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)'
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(168, 85, 247, 0.2)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  <div style={styles.statIcon}>{stat.icon}</div>
                  <p style={styles.statLabel}>{stat.label}</p>
                  <p style={styles.statValue}>{stat.value}</p>
                </div>
              ))}
            </div>

            {/* System Alerts */}
            <div style={styles.alertsContainer}>
              <h3 style={styles.alertsTitle}>🔔 System Status</h3>
              <div style={{ ...styles.alert, ...styles.alertInfo }}>
                <strong>ℹ️ Info:</strong> All systems operational and running smoothly
              </div>
              <div style={{ ...styles.alert, ...styles.alertSuccess }}>
                <strong>✅ Success:</strong> All databases connected and synchronized
              </div>
            </div>

            {/* Quick Stats */}
            <div style={styles.twoColGrid}>
              {/* Tenant Overview */}
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>📍 Tenant Overview</h3>
                <div style={{ ...styles.checkbox, cursor: 'default' }}>
                  <span style={{ fontSize: '20px' }}>Default Tenant</span>
                  <span style={{ marginLeft: 'auto', padding: '4px 12px', backgroundColor: 'rgba(34, 197, 94, 0.3)', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>Active</span>
                </div>
              </div>

              {/* Permissions */}
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>🔑 Your Permissions</h3>
                {['Full System Access', 'User Management', 'System Configuration'].map((perm, idx) => (
                  <label key={idx} style={styles.checkbox}>
                    <input type="checkbox" checked readOnly style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                    <span>{perm}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* User Management Section */}
        {activeSection === 'users' && (
          <CollegeManagementView />
        )}

        {/* Tenant Management Section */}
        {activeSection === 'tenants' && (
          <TenantManagement />
        )}

        {/* System Settings Section */}
        {activeSection === 'system' && (
          <div style={{ maxWidth: '900px', margin: '0 auto', display: 'grid', gap: '24px' }}>
            {/* Security Settings */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>🔐 Security Settings</h3>
              <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                {[
                  { label: 'Enable 2FA for all users', checked: true },
                  { label: 'Enforce password complexity', checked: true },
                  { label: 'Enable IP whitelisting', checked: false },
                ].map((item, idx) => (
                  <label key={idx} style={styles.checkbox}>
                    <input type="checkbox" defaultChecked={item.checked} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Email Configuration */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>📧 Email Configuration</h3>
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#d8b4fe', fontSize: '16px' }}>
                Email settings interface coming soon
              </div>
            </div>

            {/* Database Configuration */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>🗄️ Database Configuration</h3>
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#d8b4fe', fontSize: '16px' }}>
                Database settings interface coming soon
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SuperadminDashboard
