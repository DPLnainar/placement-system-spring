import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import apiService from '../services/ApiService';
import './JobManagement.css';

const JobManagement = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ACTIVE');
  const [filterLocation, setFilterLocation] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 1,
    pageSize: 10
  });

  // Fetch jobs
  const fetchJobs = async (page = 0) => {
    try {
      setLoading(true);
      const response = await apiService.get(`/jobs?page=${page}&size=10`);
      setJobs(response.content || []);
      setPagination({
        currentPage: response.number || 0,
        totalPages: response.totalPages || 1,
        pageSize: response.size || 10
      });
      setError(null);
    } catch (err) {
      setError('Failed to fetch jobs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch companies for dropdown
  const fetchCompanies = async () => {
    try {
      const response = await apiService.get('/companies/list');
      setCompanies(response || []);
    } catch (err) {
      console.error('Failed to fetch companies:', err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchCompanies();
  }, []);

  // Filter jobs
  useEffect(() => {
    let filtered = jobs;

    if (searchTerm) {
      filtered = filtered.filter(j =>
        j.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(j => j.status === filterStatus);
    }

    if (filterLocation) {
      filtered = filtered.filter(j => j.location?.toLowerCase().includes(filterLocation.toLowerCase()));
    }

    setFilteredJobs(filtered);
  }, [jobs, searchTerm, filterStatus, filterLocation]);

  // Handle delete job
  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await apiService.delete(`/jobs/${jobId}`);
        setJobs(jobs.filter(j => j.id !== jobId));
        setError(null);
      } catch (err) {
        setError('Failed to delete job');
        console.error(err);
      }
    }
  };

  if (loading && jobs.length === 0) {
    return <div className="loading">Loading jobs...</div>;
  }

  return (
    <div className="job-management">
      <div className="job-header">
        <h1>Job Opportunities</h1>
        {user?.role === 'ADMIN' && (
          <button className="btn-primary" onClick={() => {
            setSelectedJob(null);
            setShowForm(!showForm);
          }}>
            {showForm ? 'Close' : '+ Post New Job'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && user?.role === 'ADMIN' && (
        <JobForm
          job={selectedJob}
          companies={companies}
          onSubmit={(formData) => {
            if (selectedJob) {
              apiService.put(`/jobs/${selectedJob.id}`, formData)
                .then(response => {
                  setJobs(jobs.map(j => j.id === selectedJob.id ? response : j));
                  setShowForm(false);
                  setSelectedJob(null);
                });
            } else {
              apiService.post('/jobs', formData)
                .then(response => {
                  setJobs([response, ...jobs]);
                  setShowForm(false);
                });
            }
          }}
          onCancel={() => {
            setShowForm(false);
            setSelectedJob(null);
          }}
        />
      )}

      <div className="job-filters">
        <input
          type="text"
          placeholder="Search by job title, company, or skills..."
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
          <option value="ACTIVE">Active</option>
          <option value="DRAFT">Draft</option>
          <option value="CLOSED">Closed</option>
          <option value="ON_HOLD">On Hold</option>
        </select>
        <input
          type="text"
          placeholder="Filter by location..."
          className="search-input"
          value={filterLocation}
          onChange={(e) => setFilterLocation(e.target.value)}
        />
      </div>

      <div className="jobs-list">
        {filteredJobs.length === 0 ? (
          <div className="empty-state">
            <p>No jobs found matching your criteria</p>
          </div>
        ) : (
          filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onEdit={() => {
                setSelectedJob(job);
                setShowForm(true);
              }}
              onDelete={() => handleDeleteJob(job.id)}
              canEdit={user?.role === 'ADMIN'}
              canDelete={user?.role === 'ADMIN'}
            />
          ))
        )}
      </div>

      <div className="pagination">
        <button
          disabled={pagination.currentPage === 0}
          onClick={() => fetchJobs(pagination.currentPage - 1)}
        >
          Previous
        </button>
        <span>Page {pagination.currentPage + 1} of {pagination.totalPages}</span>
        <button
          disabled={pagination.currentPage >= pagination.totalPages - 1}
          onClick={() => fetchJobs(pagination.currentPage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Job Card Component
const JobCard = ({ job, onEdit, onDelete, canEdit, canDelete }) => {
  return (
    <div className="job-card">
      <div className="card-header">
        <div>
          <h3>{job.role}</h3>
          <p className="company-name">{job.companyName}</p>
        </div>
        <span className={`badge badge-${job.status?.toLowerCase()}`}>
          {job.status}
        </span>
      </div>

      <div className="card-body">
        <div className="job-meta">
          <div className="meta-item">
            <strong>📍 Location:</strong> {job.location || 'N/A'}
          </div>
          <div className="meta-item">
            <strong>💰 CTC:</strong> {job.ctc ? `₹${job.ctc}` : 'N/A'}
          </div>
          <div className="meta-item">
            <strong>📚 Min CGPA:</strong> {job.minCgpa || 'N/A'}
          </div>
          <div className="meta-item">
            <strong>❌ Max Backlogs:</strong> {job.maxBacklogs || 'N/A'}
          </div>
        </div>

        {job.jobDescription && (
          <div className="job-description">
            <strong>Description:</strong>
            <p>{job.jobDescription.substring(0, 150)}...</p>
          </div>
        )}

        {job.requiredSkills && job.requiredSkills.length > 0 && (
          <div className="required-skills">
            <strong>Required Skills:</strong>
            <div className="skills-list">
              {job.requiredSkills.slice(0, 3).map((skill, idx) => (
                <span key={idx} className="skill-tag">{skill}</span>
              ))}
              {job.requiredSkills.length > 3 && (
                <span className="skill-tag">+{job.requiredSkills.length - 3} more</span>
              )}
            </div>
          </div>
        )}

        <div className="job-footer">
          <div className="deadline">
            <strong>Deadline:</strong> {new Date(job.applicationDeadlineTime).toLocaleDateString()}
          </div>
        </div>
      </div>

      <div className="card-actions">
        {canEdit && (
          <button className="btn-primary btn-sm" onClick={onEdit}>Edit</button>
        )}
        {canDelete && (
          <button className="btn-danger btn-sm" onClick={onDelete}>Delete</button>
        )}
        <button className="btn-success btn-sm">Apply</button>
      </div>
    </div>
  );
};

// Job Form Component
const JobForm = ({ job, companies, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(job || {
    companyId: '',
    role: '',
    description: '',
    location: '',
    ctc: '',
    minCgpa: '',
    maxBacklogs: '',
    jobDescription: '',
    salaryUnit: 'ANNUAL',
    openings: '',
    requiredSkills: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const skills = formData.requiredSkills?.split(',').map(s => s.trim()).filter(s => s) || [];
    onSubmit({ ...formData, requiredSkills: skills });
  };

  return (
    <form className="job-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Select Company *</label>
          <select
            name="companyId"
            required
            value={formData.companyId}
            onChange={handleChange}
          >
            <option value="">Choose a company</option>
            {companies.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Job Title/Role *</label>
          <input
            type="text"
            name="role"
            required
            value={formData.role}
            onChange={handleChange}
            placeholder="e.g., Software Engineer"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Job Description *</label>
        <textarea
          name="jobDescription"
          required
          value={formData.jobDescription}
          onChange={handleChange}
          placeholder="Enter detailed job description"
          rows="4"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Location *</label>
          <input
            type="text"
            name="location"
            required
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g., Bangalore"
          />
        </div>

        <div className="form-group">
          <label>CTC (in Lakhs)</label>
          <input
            type="number"
            name="ctc"
            value={formData.ctc}
            onChange={handleChange}
            placeholder="e.g., 10"
            step="0.5"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Minimum CGPA</label>
          <input
            type="number"
            name="minCgpa"
            value={formData.minCgpa}
            onChange={handleChange}
            placeholder="e.g., 7.0"
            step="0.1"
            min="0"
            max="10"
          />
        </div>

        <div className="form-group">
          <label>Maximum Backlogs</label>
          <input
            type="number"
            name="maxBacklogs"
            value={formData.maxBacklogs}
            onChange={handleChange}
            placeholder="e.g., 2"
            min="0"
          />
        </div>

        <div className="form-group">
          <label>No. of Openings</label>
          <input
            type="number"
            name="openings"
            value={formData.openings}
            onChange={handleChange}
            placeholder="e.g., 5"
            min="1"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Required Skills (comma-separated)</label>
        <input
          type="text"
          name="requiredSkills"
          value={formData.requiredSkills}
          onChange={handleChange}
          placeholder="e.g., Java, Spring Boot, SQL"
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary">
          {job ? 'Update Job' : 'Post Job'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default JobManagement;
