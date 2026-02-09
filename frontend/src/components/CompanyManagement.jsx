import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import apiService from '../services/ApiService';
import './CompanyManagement.css';

const CompanyManagement = () => {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 1,
    pageSize: 10
  });

  // Fetch companies
  const fetchCompanies = async (page = 0) => {
    try {
      setLoading(true);
      const response = await apiService.get(`/companies/paginated?page=${page}&size=10`);
      setCompanies(response.content || []);
      setPagination({
        currentPage: response.number || 0,
        totalPages: response.totalPages || 1,
        pageSize: response.size || 10
      });
      setError(null);
    } catch (err) {
      setError('Failed to fetch companies');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Filter companies
  useEffect(() => {
    let filtered = companies;

    if (searchTerm) {
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.contactEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(c => c.status === filterStatus);
    }

    setFilteredCompanies(filtered);
  }, [companies, searchTerm, filterStatus]);

  // Handle delete company
  const handleDeleteCompany = async (companyId) => {
    if (window.confirm('Are you sure you want to delete this company?')) {
      try {
        await apiService.delete(`/companies/${companyId}`);
        setCompanies(companies.filter(c => c.id !== companyId));
        setError(null);
      } catch (err) {
        setError('Failed to delete company');
        console.error(err);
      }
    }
  };

  // Handle verify company
  const handleVerifyCompany = async (companyId) => {
    try {
      const response = await apiService.patch(`/companies/${companyId}/verify`);
      setCompanies(companies.map(c => c.id === companyId ? response : c));
      setError(null);
    } catch (err) {
      setError('Failed to verify company');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="loading">Loading companies...</div>;
  }

  return (
    <div className="company-management">
      <div className="company-header">
        <h1>Company Management</h1>
        {user?.role === 'ADMIN' && (
          <button className="btn-primary" onClick={() => {
            setSelectedCompany(null);
            setShowForm(!showForm);
          }}>
            {showForm ? 'Close' : '+ Add New Company'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && (
        <CompanyForm
          company={selectedCompany}
          onSubmit={(formData) => {
            if (selectedCompany) {
              // Update
              apiService.put(`/companies/${selectedCompany.id}`, formData)
                .then(response => {
                  setCompanies(companies.map(c => c.id === selectedCompany.id ? response : c));
                  setShowForm(false);
                  setSelectedCompany(null);
                });
            } else {
              // Create
              apiService.post('/companies', formData)
                .then(response => {
                  setCompanies([response, ...companies]);
                  setShowForm(false);
                });
            }
          }}
          onCancel={() => {
            setShowForm(false);
            setSelectedCompany(null);
          }}
        />
      )}

      <div className="company-filters">
        <input
          type="text"
          placeholder="Search by name, code, or email..."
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
          <option value="INACTIVE">Inactive</option>
          <option value="PENDING_VERIFICATION">Pending Verification</option>
          <option value="BLACKLISTED">Blacklisted</option>
        </select>
      </div>

      <div className="companies-list">
        {filteredCompanies.length === 0 ? (
          <div className="empty-state">
            <p>No companies found</p>
          </div>
        ) : (
          filteredCompanies.map(company => (
            <CompanyCard
              key={company.id}
              company={company}
              onEdit={() => {
                setSelectedCompany(company);
                setShowForm(true);
              }}
              onDelete={() => handleDeleteCompany(company.id)}
              onVerify={() => handleVerifyCompany(company.id)}
              canVerify={user?.role === 'ADMIN' && !company.isVerified}
              canEdit={user?.role === 'ADMIN'}
              canDelete={user?.role === 'ADMIN'}
            />
          ))
        )}
      </div>

      <div className="pagination">
        <button
          disabled={pagination.currentPage === 0}
          onClick={() => fetchCompanies(pagination.currentPage - 1)}
        >
          Previous
        </button>
        <span>Page {pagination.currentPage + 1} of {pagination.totalPages}</span>
        <button
          disabled={pagination.currentPage >= pagination.totalPages - 1}
          onClick={() => fetchCompanies(pagination.currentPage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Company Card Component
const CompanyCard = ({ company, onEdit, onDelete, onVerify, canVerify, canEdit, canDelete }) => {
  return (
    <div className="company-card">
      <div className="card-header">
        <h3>{company.name}</h3>
        <span className={`badge badge-${company.status.toLowerCase()}`}>
          {company.status}
        </span>
      </div>

      <div className="card-body">
        <p><strong>Code:</strong> {company.code}</p>
        <p><strong>Industry:</strong> {company.industry || 'N/A'}</p>
        <p><strong>Location:</strong> {company.location || 'N/A'}</p>
        <p><strong>Email:</strong> <a href={`mailto:${company.contactEmail}`}>{company.contactEmail}</a></p>
        <p><strong>Phone:</strong> {company.contactPhone || 'N/A'}</p>
        {company.website && <p><strong>Website:</strong> <a href={company.website} target="_blank" rel="noopener noreferrer">{company.website}</a></p>}
        {company.description && <p><strong>Description:</strong> {company.description}</p>}
        <div className="verification-status">
          {company.isVerified ? (
            <span className="verified">✓ Verified</span>
          ) : (
            <span className="unverified">Unverified</span>
          )}
        </div>
      </div>

      <div className="card-footer">
        {canVerify && (
          <button className="btn-success btn-sm" onClick={onVerify}>Verify</button>
        )}
        {canEdit && (
          <button className="btn-primary btn-sm" onClick={onEdit}>Edit</button>
        )}
        {canDelete && (
          <button className="btn-danger btn-sm" onClick={onDelete}>Delete</button>
        )}
      </div>
    </div>
  );
};

// Company Form Component
const CompanyForm = ({ company, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(company || {
    name: '',
    code: '',
    contactEmail: '',
    website: '',
    description: '',
    industry: '',
    location: '',
    contactPhone: '',
    totalEmployees: '',
    foundedYear: '',
    companySize: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form className="company-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Company Name *</label>
        <input
          type="text"
          name="name"
          required
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter company name"
        />
      </div>

      <div className="form-group">
        <label>Company Code *</label>
        <input
          type="text"
          name="code"
          required
          value={formData.code}
          onChange={handleChange}
          placeholder="Enter unique code"
        />
      </div>

      <div className="form-group">
        <label>Contact Email *</label>
        <input
          type="email"
          name="contactEmail"
          required
          value={formData.contactEmail}
          onChange={handleChange}
          placeholder="Enter contact email"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Website</label>
          <input
            type="url"
            name="website"
            value={formData.website || ''}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>

        <div className="form-group">
          <label>Contact Phone</label>
          <input
            type="tel"
            name="contactPhone"
            value={formData.contactPhone || ''}
            onChange={handleChange}
            placeholder="Enter phone number"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Industry</label>
          <select name="industry" value={formData.industry || ''} onChange={handleChange}>
            <option value="">Select Industry</option>
            <option value="IT">IT</option>
            <option value="Finance">Finance</option>
            <option value="Consulting">Consulting</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Retail">Retail</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label>Location</label>
          <input
            type="text"
            name="location"
            value={formData.location || ''}
            onChange={handleChange}
            placeholder="Enter location"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Total Employees</label>
          <input
            type="number"
            name="totalEmployees"
            value={formData.totalEmployees || ''}
            onChange={handleChange}
            placeholder="Enter number"
          />
        </div>

        <div className="form-group">
          <label>Founded Year</label>
          <input
            type="number"
            name="foundedYear"
            value={formData.foundedYear || ''}
            onChange={handleChange}
            placeholder="YYYY"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          name="description"
          value={formData.description || ''}
          onChange={handleChange}
          placeholder="Enter company description"
          rows="4"
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary">
          {company ? 'Update Company' : 'Create Company'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default CompanyManagement;
