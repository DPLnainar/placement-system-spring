import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/ApiService';
import AdminHeader from '../components/AdminHeader';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await ApiService.get('/college/stats');
      setStats({
        collegeName: data?.collegeName || 'Unknown College',
        city: data?.city || '',
        state: data?.state || '',
        website: data?.website || '',
        logoUrl: data?.logoUrl || '',
        totalUsers: data?.adminCount || 0,
        totalJobs: data?.totalJobs || 0,
        totalApplications: data?.totalApplications || 0,
        placedStudents: data?.placedStudents || 0,
        activeJobs: data?.activeJobs || 0,
        pendingApplications: (data?.totalApplications - data?.placedStudents) > 0 ? (data.totalApplications - data.placedStudents) : 0,
      });
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AdminHeader title="Admin Dashboard" />

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ fontSize: '18px', color: '#64748b' }}>Loading dashboard...</p>
          </div>
        ) : error ? (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '20px',
            color: '#dc2626',
          }}>
            {error}
          </div>
        ) : (
          <>
            {/* College Profile Section */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '30px',
              marginBottom: '30px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderLeft: '8px solid #3b82f6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  backgroundColor: '#eff6ff',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '40px'
                }}>
                  🏫
                </div>
                <div>
                  <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: '0 0 5px 0' }}>
                    {stats.collegeName}
                  </h2>
                  <div style={{ display: 'flex', gap: '20px', color: '#64748b' }}>
                    <span>📍 {stats.city}, {stats.state}</span>
                    {stats.website && (
                      <a href={stats.website} target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                        🌐 {stats.website.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => navigate('/admin/settings')}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Edit Profile
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
              marginBottom: '40px',
            }}>
              {[
                { title: 'Total Users', value: stats.totalUsers, icon: '👥', color: '#3b82f6' },
                { title: 'Total Jobs', value: stats.totalJobs, icon: '💼', color: '#10b981' },
                { title: 'Total Applications', value: stats.totalApplications, icon: '📋', color: '#f59e0b' },
                { title: 'Placed Students', value: stats.placedStudents, icon: '✅', color: '#8b5cf6' },
                { title: 'Active Jobs', value: stats.activeJobs, icon: '🔥', color: '#ec4899' },
                { title: 'Pending Applications', value: stats.pendingApplications, icon: '⏳', color: '#06b6d4' },
              ].map((stat, idx) => (
                <div key={idx} style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '24px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
                  border: `4px solid ${stat.color}`,
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  cursor: 'pointer',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 8px 0' }}>
                        {stat.title}
                      </p>
                      <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                        {stat.value}
                      </p>
                    </div>
                    <span style={{ fontSize: '32px' }}>{stat.icon}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px',
            }}>
              {[
                { title: 'User Management', icon: '👥', color: '#3b82f6', path: '/admin/users' },
                { title: 'Job Management', icon: '💼', color: '#10b981', path: '/admin/jobs' },
                { title: 'Application Reviews', icon: '📋', color: '#f59e0b', path: '/admin/applications' },
                { title: 'Analytics & Reports', icon: '📊', color: '#8b5cf6', path: '/admin/analytics' },
                { title: 'Platform Settings', icon: '⚙️', color: '#ec4899', path: '/admin/settings' },
                { title: 'Audit Logs', icon: '📝', color: '#06b6d4', path: '/admin/audit-logs' },
              ].map((section, idx) => (
                <div key={idx} style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'transform 0.3s',
                }}>
                  <div style={{ fontSize: '40px', marginBottom: '12px' }}>{section.icon}</div>
                  <h3 style={{ color: '#1e293b', margin: '0 0 12px 0' }}>{section.title}</h3>
                  <button
                    onClick={() => navigate(section.path)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: section.color,
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '600',
                    }}>
                    Access →
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
