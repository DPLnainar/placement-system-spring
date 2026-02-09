import React, { useState, useEffect } from 'react'
import ApiService from '../../services/ApiService'

const CollegeManagementView = () => {
    const [colleges, setColleges] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        fetchColleges()
    }, [])

    const fetchColleges = async () => {
        try {
            setLoading(true)
            const response = await ApiService.get('/users/colleges/stats')
            setColleges(response || [])
            setError(null)
        } catch (err) {
            console.error('Failed to fetch college statistics:', err)
            setError('Failed to load college data')
        } finally {
            setLoading(false)
        }
    }

    const styles = {
        container: {
            maxWidth: '1200px',
            margin: '0 auto'
        },
        header: {
            textAlign: 'center',
            marginBottom: '32px',
            color: 'white'
        },
        title: {
            fontSize: '32px',
            fontWeight: 'bold',
            marginBottom: '8px'
        },
        subtitle: {
            fontSize: '16px',
            color: '#d8b4fe'
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '24px'
        },
        card: {
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            padding: '24px',
            color: 'white',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
        },
        collegeHeader: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
            paddingBottom: '16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        },
        collegeName: {
            fontSize: '20px',
            fontWeight: 'bold',
            flex: 1
        },
        statusBadge: (isActive) => ({
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 'bold',
            backgroundColor: isActive ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
            color: isActive ? '#86efac' : '#fca5a5'
        }),
        section: {
            marginBottom: '16px'
        },
        sectionTitle: {
            fontSize: '14px',
            color: '#d8b4fe',
            marginBottom: '8px',
            fontWeight: '600'
        },
        adminInfo: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            fontSize: '14px'
        },
        infoRow: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px'
        },
        statBox: {
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            padding: '12px',
            textAlign: 'center'
        },
        statValue: {
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#a855f7'
        },
        statLabel: {
            fontSize: '12px',
            color: '#d8b4fe',
            marginTop: '4px'
        },
        loading: {
            textAlign: 'center',
            padding: '60px',
            color: 'white',
            fontSize: '18px'
        },
        error: {
            textAlign: 'center',
            padding: '60px',
            color: '#fca5a5',
            fontSize: '18px'
        },
        emptyState: {
            textAlign: 'center',
            padding: '60px',
            color: '#d8b4fe',
            fontSize: '18px'
        }
    }

    if (loading) {
        return <div style={styles.loading}>Loading college data...</div>
    }

    if (error) {
        return <div style={styles.error}>{error}</div>
    }

    if (colleges.length === 0) {
        return <div style={styles.emptyState}>No colleges found</div>
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={styles.title}>🏢 College Management</h2>
                <p style={styles.subtitle}>View and manage all registered colleges</p>
            </div>

            <div style={styles.grid}>
                {colleges.map((college) => (
                    <div
                        key={college.tenantId}
                        style={styles.card}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-4px)'
                            e.currentTarget.style.boxShadow = '0 12px 40px rgba(168, 85, 247, 0.3)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)'
                            e.currentTarget.style.boxShadow = 'none'
                        }}
                    >
                        {/* College Header */}
                        <div style={styles.collegeHeader}>
                            <div style={styles.collegeName}>{college.collegeName}</div>
                            <div style={styles.statusBadge(college.isActive)}>
                                {college.isActive ? 'Active' : 'Inactive'}
                            </div>
                        </div>

                        {/* Domain Info */}
                        <div style={styles.section}>
                            <div style={styles.sectionTitle}>🌐 Domain</div>
                            <div style={{ fontSize: '14px', color: '#e9d5ff' }}>{college.domainUrl}</div>
                        </div>

                        {/* Admin Details */}
                        {college.adminName && (
                            <div style={styles.section}>
                                <div style={styles.sectionTitle}>👤 Admin</div>
                                <div style={styles.adminInfo}>
                                    <div style={styles.infoRow}>
                                        <span>📧</span>
                                        <span>{college.adminEmail}</span>
                                    </div>
                                    <div style={styles.infoRow}>
                                        <span>👤</span>
                                        <span>{college.adminName}</span>
                                    </div>
                                    {college.adminPhone && (
                                        <div style={styles.infoRow}>
                                            <span>📞</span>
                                            <span>{college.adminPhone}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Statistics */}
                        <div style={styles.section}>
                            <div style={styles.sectionTitle}>📊 Statistics</div>
                            <div style={styles.statsGrid}>
                                <div style={styles.statBox}>
                                    <div style={styles.statValue}>{college.studentCount || 0}</div>
                                    <div style={styles.statLabel}>Students</div>
                                </div>
                                <div style={styles.statBox}>
                                    <div style={styles.statValue}>{college.moderatorCount || 0}</div>
                                    <div style={styles.statLabel}>Moderators</div>
                                </div>
                            </div>
                        </div>

                        {/* Subscription Info */}
                        {college.subscriptionType && (
                            <div style={styles.section}>
                                <div style={styles.sectionTitle}>💳 Subscription</div>
                                <div style={{ fontSize: '14px', color: '#e9d5ff' }}>
                                    {college.subscriptionType} - {college.subscriptionStatus}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default CollegeManagementView
