import React, { useState } from 'react';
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
  Alert,
  Typography,
} from '@mui/material';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Check as CheckIcon, Close as CloseIcon } from '@mui/icons-material';
import ApiService from '../../services/ApiService';

function ApplicationsReviewPanel() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [openReject, setOpenReject] = useState(false);
  const [openOffer, setOpenOffer] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [offerData, setOfferData] = useState({
    ctc: '',
    baseSalary: '',
    bonus: '',
  });
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch applications
  const { data: appsData, isLoading, refetch } = useQuery({
    queryKey: ['admin-applications', page, pageSize],
    queryFn: () => ApiService.get(`/applications?page=${page}&size=${pageSize}`),
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: () => ApiService.post(
      `/applications/${selectedApp.id}/reject?reason=${encodeURIComponent(rejectReason)}`
    ),
    onSuccess: () => {
      setSuccessMessage('Application rejected successfully!');
      setOpenReject(false);
      setRejectReason('');
      refetch();
    },
  });

  // Create offer mutation
  const offerMutation = useMutation({
    mutationFn: () => {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 30);
      return ApiService.post(
        `/applications/${selectedApp.id}/offer?ctc=${offerData.ctc}&baseSalary=${offerData.baseSalary}&bonus=${offerData.bonus || 0}&expiryDate=${expiryDate.toISOString()}`
      );
    },
    onSuccess: () => {
      setSuccessMessage('Offer created successfully!');
      setOpenOffer(false);
      setOfferData({ ctc: '', baseSalary: '', bonus: '' });
      refetch();
    },
  });

  const handleRejectClick = (app) => {
    setSelectedApp(app);
    setOpenReject(true);
  };

  const handleOfferClick = (app) => {
    setSelectedApp(app);
    setOpenOffer(true);
  };

  const handleReject = () => {
    if (!rejectReason) {
      alert('Please enter rejection reason');
      return;
    }
    rejectMutation.mutate();
  };

  const handleCreateOffer = () => {
    if (!offerData.ctc || !offerData.baseSalary) {
      alert('Please enter CTC and Base Salary');
      return;
    }
    offerMutation.mutate();
  };

  const getStatusColor = (status) => {
    const colors = {
      'APPLIED': 'info',
      'SHORTLISTED': 'warning',
      'ACCEPTED': 'success',
      'REJECTED': 'error',
    };
    return colors[status] || 'default';
  };

  const applications = appsData?.content || [];
  const totalPages = appsData?.totalPages || 0;

  return (
    <Box>
      {successMessage && (
        <Alert severity="success" onClose={() => setSuccessMessage('')} sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>
        📋 Application Management
      </Typography>

      {isLoading ? (
        <Typography>Loading applications...</Typography>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Student</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Job</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Company</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Applied On</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id} hover>
                    <TableCell>{app.student?.fullName}</TableCell>
                    <TableCell>{app.job?.role}</TableCell>
                    <TableCell>{app.job?.companyName}</TableCell>
                    <TableCell>
                      <Chip
                        label={app.status}
                        color={getStatusColor(app.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{new Date(app.appliedAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {app.status === 'APPLIED' && (
                        <>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() => handleOfferClick(app)}
                            sx={{ mr: 1 }}
                          >
                            ✓ Offer
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            onClick={() => handleRejectClick(app)}
                          >
                            ✕ Reject
                          </Button>
                        </>
                      )}
                      {app.status !== 'APPLIED' && (
                        <Chip label={app.status} size="small" />
                      )}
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

      {/* Reject Dialog */}
      <Dialog open={openReject} onClose={() => setOpenReject(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Reject Application</DialogTitle>
        <DialogContent>
          <TextField
            label="Rejection Reason"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            fullWidth
            multiline
            rows={4}
            placeholder="Enter reason for rejection..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReject(false)}>Cancel</Button>
          <Button
            onClick={handleReject}
            variant="contained"
            color="error"
            disabled={rejectMutation.isPending}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>

      {/* Offer Dialog */}
      <Dialog open={openOffer} onClose={() => setOpenOffer(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Job Offer</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="CTC (LPA)"
              type="number"
              value={offerData.ctc}
              onChange={(e) => setOfferData({ ...offerData, ctc: e.target.value })}
              fullWidth
            />
            <TextField
              label="Base Salary (LPA)"
              type="number"
              value={offerData.baseSalary}
              onChange={(e) => setOfferData({ ...offerData, baseSalary: e.target.value })}
              fullWidth
            />
            <TextField
              label="Bonus (LPA)"
              type="number"
              value={offerData.bonus}
              onChange={(e) => setOfferData({ ...offerData, bonus: e.target.value })}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenOffer(false)}>Cancel</Button>
          <Button
            onClick={handleCreateOffer}
            variant="contained"
            color="success"
            disabled={offerMutation.isPending}
          >
            Create Offer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ApplicationsReviewPanel;
