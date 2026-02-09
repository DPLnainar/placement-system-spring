import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Pagination,
  Stack,
  Grid,
  Card,
  CardContent,
  Typography,
  Alert,
} from '@mui/material';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Edit as EditIcon, Delete as DeleteIcon, Close as CloseIcon } from '@mui/icons-material';
import ApiService from '../../services/ApiService';

function JobManagementPanel() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [formData, setFormData] = useState({
    companyName: '',
    role: '',
    location: '',
    ctc: '',
    minCgpa: '',
    maxBacklogs: '',
    jobDescription: '',
    jobCategory: '',
  });
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch jobs
  const { data: jobsData, isLoading, refetch } = useQuery({
    queryKey: ['admin-jobs', page, pageSize],
    queryFn: () => ApiService.get(`/jobs?page=${page}&size=${pageSize}`),
  });

  // Create job mutation
  const createMutation = useMutation({
    mutationFn: (data) => ApiService.post('/jobs', data),
    onSuccess: () => {
      setSuccessMessage('Job created successfully!');
      setOpenCreate(false);
      resetForm();
      refetch();
    },
  });

  // Update job mutation
  const updateMutation = useMutation({
    mutationFn: (data) => ApiService.put(`/jobs/${selectedJob.id}`, data),
    onSuccess: () => {
      setSuccessMessage('Job updated successfully!');
      setOpenEdit(false);
      resetForm();
      refetch();
    },
  });

  // Delete job mutation
  const deleteMutation = useMutation({
    mutationFn: (jobId) => ApiService.delete(`/jobs/${jobId}`),
    onSuccess: () => {
      setSuccessMessage('Job deleted successfully!');
      refetch();
    },
  });

  // Publish job mutation
  const publishMutation = useMutation({
    mutationFn: (jobId) => {
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + 30);
      return ApiService.patch(`/jobs/${jobId}/publish?deadline=${deadline.toISOString()}`);
    },
    onSuccess: () => {
      setSuccessMessage('Job published successfully!');
      refetch();
    },
  });

  // Close job mutation
  const closeMutation = useMutation({
    mutationFn: (jobId) => ApiService.patch(`/jobs/${jobId}/close`),
    onSuccess: () => {
      setSuccessMessage('Job closed successfully!');
      refetch();
    },
  });

  const resetForm = () => {
    setFormData({
      companyName: '',
      role: '',
      location: '',
      ctc: '',
      minCgpa: '',
      maxBacklogs: '',
      jobDescription: '',
      jobCategory: '',
    });
  };

  const handleCreateClick = () => {
    resetForm();
    setOpenCreate(true);
  };

  const handleEditClick = (job) => {
    setSelectedJob(job);
    setFormData({
      companyName: job.companyName,
      role: job.role,
      location: job.location,
      ctc: job.ctc,
      minCgpa: job.minCgpa,
      maxBacklogs: job.maxBacklogs,
      jobDescription: job.jobDescription,
      jobCategory: job.jobCategory,
    });
    setOpenEdit(true);
  };

  const handleSave = () => {
    if (!formData.companyName || !formData.role) {
      alert('Please fill in company and role');
      return;
    }

    if (openCreate) {
      createMutation.mutate(formData);
    } else {
      updateMutation.mutate(formData);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const jobs = jobsData?.content || [];
  const totalPages = jobsData?.totalPages || 0;

  return (
    <Box>
      {successMessage && (
        <Alert severity="success" onClose={() => setSuccessMessage('')} sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          💼 Job Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleCreateClick}
        >
          + Create New Job
        </Button>
      </Box>

      {isLoading ? (
        <Typography>Loading jobs...</Typography>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Company</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Location</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>CTC</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow key={job.id} hover>
                    <TableCell>{job.companyName}</TableCell>
                    <TableCell>{job.role}</TableCell>
                    <TableCell>{job.location}</TableCell>
                    <TableCell>₹{job.ctc}</TableCell>
                    <TableCell>
                      <Chip
                        label={job.status}
                        color={job.status === 'ACTIVE' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleEditClick(job)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <Button
                        size="small"
                        variant="outlined"
                        color="warning"
                        onClick={() => publishMutation.mutate(job.id)}
                        disabled={job.status === 'ACTIVE'}
                      >
                        Publish
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => closeMutation.mutate(job.id)}
                        disabled={job.status === 'CLOSED'}
                      >
                        Close
                      </Button>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteMutation.mutate(job.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Pagination
              count={totalPages}
              page={page + 1}
              onChange={(e, newPage) => setPage(newPage - 1)}
            />
          </Box>
        </>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={openCreate || openEdit} onClose={() => {
        setOpenCreate(false);
        setOpenEdit(false);
      }} maxWidth="sm" fullWidth>
        <DialogTitle>
          {openCreate ? 'Create New Job' : 'Edit Job'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Company Name"
              name="companyName"
              value={formData.companyName}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Location"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="CTC (LPA)"
              name="ctc"
              type="number"
              value={formData.ctc}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Min CGPA"
              name="minCgpa"
              type="number"
              step="0.1"
              value={formData.minCgpa}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Max Backlogs"
              name="maxBacklogs"
              type="number"
              value={formData.maxBacklogs}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Job Category"
              name="jobCategory"
              value={formData.jobCategory}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Job Description"
              name="jobDescription"
              value={formData.jobDescription}
              onChange={handleInputChange}
              fullWidth
              multiline
              rows={4}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setOpenCreate(false);
            setOpenEdit(false);
          }}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            color="primary"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default JobManagementPanel;
