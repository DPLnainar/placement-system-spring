import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import apiService from '../services/ApiService';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    applicationsThisMonth: 0,
    totalStudents: 0,
    totalCompanies: 0,
    selectedStudents: 0,
    placementRate: 0,
    averageCTC: 0,
    departmentStats: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await apiService.get('/dashboard/stats');
        setStats(response);
        setError(null);
      } catch (err) {
        setError('Failed to load dashboard statistics');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.name}!</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Key Metrics */}
      <div className="metrics-grid">
        <MetricCard
          title="Active Jobs"
          value={stats.activeJobs}
          icon="📋"
          color="blue"
        />
        <MetricCard
          title="Total Applications"
          value={stats.totalApplications}
          icon="📝"
          color="purple"
        />
        <MetricCard
          title="This Month"
          value={stats.applicationsThisMonth}
          icon="📅"
          color="green"
        />
        <MetricCard
          title="Placement Rate"
          value={`${stats.placementRate}%`}
          icon="📈"
          color="orange"
        />
        <MetricCard
          title="Total Students"
          value={stats.totalStudents}
          icon="👨‍🎓"
          color="pink"
        />
        <MetricCard
          title="Companies"
          value={stats.totalCompanies}
          icon="🏢"
          color="teal"
        />
        <MetricCard
          title="Average CTC"
          value={`₹${stats.averageCTC}L`}
          icon="💰"
          color="indigo"
        />
        <MetricCard
          title="Selected Students"
          value={stats.selectedStudents}
          icon="✅"
          color="success"
        />
      </div>

      {/* Department-wise Performance */}
      {stats.departmentStats && stats.departmentStats.length > 0 && (
        <div className="analytics-section">
          <h2>Department-wise Placement Statistics</h2>
          <div className="department-stats">
            {stats.departmentStats.map((dept, idx) => (
              <DepartmentCard key={idx} department={dept} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="analytics-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          <ActionCard
            title="Post New Job"
            description="Create a new job opening"
            icon="➕"
            color="blue"
            action="/jobs"
          />
          <ActionCard
            title="View Applications"
            description="Review pending applications"
            icon="📬"
            color="purple"
            action="/applications"
          />
          <ActionCard
            title="Manage Companies"
            description="View and manage companies"
            icon="🏢"
            color="green"
            action="/companies"
          />
          <ActionCard
            title="Student Management"
            description="View student profiles"
            icon="👥"
            color="orange"
            action="/students"
          />
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
const MetricCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: '#3498db',
    purple: '#9b59b6',
    green: '#27ae60',
    orange: '#e67e22',
    pink: '#e91e63',
    teal: '#1abc9c',
    indigo: '#667eea',
    success: '#16a085'
  };

  return (
    <div className="metric-card" style={{ borderTopColor: colorClasses[color] }}>
      <div className="metric-icon">{icon}</div>
      <div className="metric-content">
        <p className="metric-title">{title}</p>
        <h3 className="metric-value">{value}</h3>
      </div>
    </div>
  );
};

// Department Card Component
const DepartmentCard = ({ department }) => {
  const placementRate = department.totalStudents > 0
    ? Math.round((department.placedStudents / department.totalStudents) * 100)
    : 0;

  return (
    <div className="department-card">
      <div className="dept-header">
        <h4>{department.name}</h4>
        <span className={`placement-badge ${placementRate >= 80 ? 'high' : placementRate >= 50 ? 'medium' : 'low'}`}>
          {placementRate}%
        </span>
      </div>
      <div className="dept-stats">
        <div className="stat">
          <span className="stat-label">Total Students</span>
          <span className="stat-value">{department.totalStudents}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Placed</span>
          <span className="stat-value">{department.placedStudents}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Avg CTC</span>
          <span className="stat-value">₹{department.averageCTC}L</span>
        </div>
        <div className="stat">
          <span className="stat-label">Highest CTC</span>
          <span className="stat-value">₹{department.highestCTC}L</span>
        </div>
      </div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${placementRate}%` }}
        ></div>
      </div>
    </div>
  );
};

// Action Card Component
const ActionCard = ({ title, description, icon, color, action }) => {
  const colorClasses = {
    blue: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    purple: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    green: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    orange: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  };

  return (
    <div className="action-card" style={{ background: colorClasses[color] }}>
      <div className="action-icon">{icon}</div>
      <div className="action-content">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
      <button className="action-btn">→</button>
    </div>
  );
};

export default Dashboard;
