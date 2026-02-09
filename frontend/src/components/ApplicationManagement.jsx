import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import apiService from '../services/ApiService';
import './ApplicationManagement.css';

const ApplicationManagement = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 1,
    pageSize: 10
  });

  // Fetch applications
  const fetchApplications = async (page = 0) => {
    try {
      setLoading(true);
      const endpoint = user?.role === 'STUDENT'
        ? `/applications/student?page=${page}&size=10`
        : `/applications?page=${page}&size=10`;
      const response = await apiService.get(endpoint);
      setApplications(response.content || []);
      setPagination({
        currentPage: response.number || 0,
        totalPages: response.totalPages || 1,
        pageSize: response.size || 10
      });
      setError(null);
    } catch (err) {
      setError('Failed to fetch applications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [user?.role]);

  // Filter applications
  useEffect(() => {
    let filtered = applications;

    if (searchTerm) {
      filtered = filtered.filter(a =>
        a.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(a => a.status === filterStatus);
    }

    setFilteredApplications(filtered);
  }, [applications, searchTerm, filterStatus]);

  // Handle status update
  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await apiService.patch(`/applications/${applicationId}/status`, { status: newStatus });
      setApplications(applications.map(a =>
        a.id === applicationId ? { ...a, status: newStatus } : a
      ));
      setError(null);
    } catch (err) {
      setError('Failed to update application status');
      console.error(err);
    }
  };

  // Handle withdraw application
  const handleWithdraw = async (applicationId) => {
    if (window.confirm('Are you sure you want to withdraw this application?')) {
      try {
        await apiService.patch(`/applications/${applicationId}/withdraw`, {});
        setApplications(applications.map(a =>
          a.id === applicationId ? { ...a, status: 'WITHDRAWN' } : a
        ));
        setError(null);
      } catch (err) {
        setError('Failed to withdraw application');
        console.error(err);
      }
    }
  };

  if (loading && applications.length === 0) {
    return <div className="loading">Loading applications...</div>;
  }

  return (
    <div className="application-management">
      <div className="app-header">
        <h1>{user?.role === 'STUDENT' ? 'My Applications' : 'Application Management'}</h1>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="app-filters">
        <input
          type="text"
          placeholder="Search by student, job title, or company..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="filter-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="APPLIED">Applied</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="REJECTED">Rejected</option>
          <option value="OFFERED">Offered</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      <div className="applications-list">
        {filteredApplications.length === 0 ? (
          <div className="empty-state">
            <p>No applications found</p>
          </div>
        ) : (
          filteredApplications.map(application => (
            <ApplicationCard
              key={application.id}
              application={application}
              onViewDetails={() => {
                setSelectedApplication(application);
                setShowDetails(true);
              }}
              onStatusUpdate={handleStatusUpdate}
              onWithdraw={handleWithdraw}
              userRole={user?.role}
            />
          ))
        )}
      </div>

      <div className="pagination">
        <button
          disabled={pagination.currentPage === 0}
          onClick={() => fetchApplications(pagination.currentPage - 1)}
        >
          Previous
        </button>
        <span>Page {pagination.currentPage + 1} of {pagination.totalPages}</span>
        <button
          disabled={pagination.currentPage >= pagination.totalPages - 1}
          onClick={() => fetchApplications(pagination.currentPage + 1)}
        >
          Next
        </button>
      </div>

      {showDetails && selectedApplication && (
        <ApplicationDetailsModal
          application={selectedApplication}
          onClose={() => {
            setShowDetails(false);
            setSelectedApplication(null);
          }}
          onStatusUpdate={handleStatusUpdate}
          userRole={user?.role}
        />
      )}
    </div>
  );
};

// Application Card Component
const ApplicationCard = ({ application, onViewDetails, onStatusUpdate, onWithdraw, userRole }) => {
  return (
    <div className="application-card">
      <div className="card-header">
        <div>
          <h3>{application.jobTitle}</h3>
          <p className="company-name">{application.companyName}</p>
          <p className="student-name">{application.studentName}</p>
        </div>
        <span className={`badge badge-${application.status?.toLowerCase()}`}>
          {application.status}
        </span>
      </div>

      <div className="card-body">
        <div className="application-meta">
          <div className="meta-item">
            <strong>Applied On:</strong>
            <span>{new Date(application.appliedAt).toLocaleDateString()}</span>
          </div>
          <div className="meta-item">
            <strong>CGPA:</strong>
            <span>{application.studentCgpa || 'N/A'}</span>
          </div>
          <div className="meta-item">
            <strong>Backlogs:</strong>
            <span>{application.studentBacklogs || '0'}</span>
          </div>
        </div>

        {application.resumeUrl && (
          <div className="resume-section">
            <a href={application.resumeUrl} target="_blank" rel="noopener noreferrer">
              📄 View Resume
            </a>
          </div>
        )}
      </div>

      <div className="card-actions">
        <button className="btn-info btn-sm" onClick={onViewDetails}>
          View Details
        </button>
        {userRole === 'STUDENT' && application.status !== 'WITHDRAWN' && (
          <button className="btn-danger btn-sm" onClick={() => onWithdraw(application.id)}>
            Withdraw
          </button>
        )}
        {(userRole === 'ADMIN' || userRole === 'COMPANY_RECRUITER') && application.status === 'APPLIED' && (
          <>
            <button className="btn-success btn-sm" onClick={() => onStatusUpdate(application.id, 'SHORTLISTED')}>
              Shortlist
            </button>
            <button className="btn-danger btn-sm" onClick={() => onStatusUpdate(application.id, 'REJECTED')}>
              Reject
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// Application Details Modal
const ApplicationDetailsModal = ({ application, onClose, onStatusUpdate, userRole }) => {
  const [selectedStatus, setSelectedStatus] = useState(application.status);

  const statusOptions = {
    'APPLIED': ['UNDER_REVIEW', 'SHORTLISTED', 'REJECTED'],
    'UNDER_REVIEW': ['SHORTLISTED', 'REJECTED'],
    'SHORTLISTED': ['OFFERED', 'REJECTED'],
    'OFFERED': ['ACCEPTED', 'REJECTED'],
    'REJECTED': [],
    'ACCEPTED': [],
    'WITHDRAWN': []
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{application.jobTitle} - {application.companyName}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="details-section">
            <h4>Applicant Information</h4>
            <div className="detail-row">
              <span><strong>Name:</strong></span>
              <span>{application.studentName}</span>
            </div>
            <div className="detail-row">
              <span><strong>Email:</strong></span>
              <span>{application.studentEmail}</span>
            </div>
            <div className="detail-row">
              <span><strong>Phone:</strong></span>
              <span>{application.studentPhone || 'N/A'}</span>
            </div>
            <div className="detail-row">
              <span><strong>CGPA:</strong></span>
              <span>{application.studentCgpa || 'N/A'}</span>
            </div>
            <div className="detail-row">
              <span><strong>Backlogs:</strong></span>
              <span>{application.studentBacklogs || '0'}</span>
            </div>
          </div>

          <div className="details-section">
            <h4>Application Details</h4>
            <div className="detail-row">
              <span><strong>Applied On:</strong></span>
              <span>{new Date(application.appliedAt).toLocaleDateString()}</span>
            </div>
            <div className="detail-row">
              <span><strong>Current Status:</strong></span>
              <span className={`badge badge-${application.status?.toLowerCase()}`}>
                {application.status}
              </span>
            </div>
            {application.resumeUrl && (
              <div className="detail-row">
                <span><strong>Resume:</strong></span>
                <a href={application.resumeUrl} target="_blank" rel="noopener noreferrer">
                  📄 Download
                </a>
              </div>
            )}
          </div>

          {userRole !== 'STUDENT' && application.status !== 'WITHDRAWN' && (
            <div className="details-section">
              <h4>Update Status</h4>
              <div className="status-update">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="status-select"
                >
                  <option value={application.status}>{application.status}</option>
                  {statusOptions[application.status]?.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
                {selectedStatus !== application.status && (
                  <button
                    className="btn-primary btn-sm"
                    onClick={() => {
                      onStatusUpdate(application.id, selectedStatus);
                      onClose();
                    }}
                  >
                    Update Status
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationManagement;
