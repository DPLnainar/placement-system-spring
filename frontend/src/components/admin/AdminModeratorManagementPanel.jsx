import React, { useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  CircularProgress,
  Alert,
  Pagination,
  Stack,
  IconButton,
  Tooltip,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';

const API_URL = 'http://localhost:4090/api/v1/admin/moderators';

/**
 * Component for admins to manage moderators in their college
 */
const AdminModeratorManagementPanel = () => {
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
  });

  const queryClient = useQueryClient();

  // Fetch moderators
  const { data: moderatorsData, isLoading, error } = useQuery({
    queryKey: ['moderators', page, pageSize, searchTerm],
    queryFn: async () => {
      let url = `${API_URL}?page=${page}&size=${pageSize}`;
      
      if (searchTerm) {
        url = `${API_URL}/search?q=${searchTerm}&page=${page}&size=${pageSize}`;
      }
      
      const response = await axios.get(url);
      return response.data;
    },
  });

  // Fetch moderator stats
  const { data: statsData } = useQuery({
    queryKey: ['moderatorStats'],
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/stats`);
      return response.data;
    },
  });

  // Create/Update moderator mutation
  const { mutate: saveModerator, isPending: isSaving } = useMutation({
    mutationFn: async (data) => {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, data);
      } else {
        await axios.post(API_URL, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderators'] });
      queryClient.invalidateQueries({ queryKey: ['moderatorStats'] });
      setSuccessMessage(editingId ? 'Moderator updated successfully' : 'Moderator created successfully');
      handleCloseDialog();
      setTimeout(() => setSuccessMessage(''), 3000);
    },
  });

  // Delete moderator mutation
  const { mutate: deleteModerator, isPending: isDeleting } = useMutation({
    mutationFn: async (moderatorId) => {
      await axios.delete(`${API_URL}/${moderatorId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderators'] });
      queryClient.invalidateQueries({ queryKey: ['moderatorStats'] });
      setSuccessMessage('Moderator deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    },
  });

  const handleOpenDialog = (moderator = null) => {
    if (moderator) {
      setEditingId(moderator.id);
      setFormData({
        firstName: moderator.firstName || '',
        lastName: moderator.lastName || '',
        email: moderator.email || '',
        phone: moderator.phone || '',
        department: moderator.department || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        department: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingId(null);
    setFormData({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    if (!formData.firstName || !formData.email) {
      alert('Please fill in required fields');
      return;
    }
    saveModerator(formData);
  };

  const handleDelete = (moderatorId) => {
    if (window.confirm('Are you sure you want to delete this moderator?')) {
      deleteModerator(moderatorId);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      {/* Statistics Card */}
      <Paper sx={{ p: 2, mb: 3, backgroundColor: '#f5f5f5' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Box sx={{ fontSize: '0.9rem', color: 'gray' }}>Active Moderators</Box>
            <Box sx={{ fontSize: '2rem', fontWeight: 'bold', color: '#1976d2' }}>
              {statsData?.activeModerators || 0}
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Add Moderator
          </Button>
        </Box>
      </Paper>

      {/* Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          placeholder="Search moderators by name or email..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(0);
          }}
          fullWidth
          size="small"
        />
      </Paper>

      {/* Moderators Table */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">Error loading moderators: {error.message}</Alert>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell><strong>Name</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Phone</strong></TableCell>
                  <TableCell><strong>Department</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {moderatorsData?.content?.map(moderator => (
                  <TableRow key={moderator.id} hover>
                    <TableCell>{moderator.firstName} {moderator.lastName}</TableCell>
                    <TableCell>{moderator.email}</TableCell>
                    <TableCell>{moderator.phone || '-'}</TableCell>
                    <TableCell>{moderator.department || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={moderator.isActive ? 'Active' : 'Inactive'}
                        color={moderator.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenDialog(moderator)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(moderator.id)}
                          disabled={isDeleting}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Pagination
              count={moderatorsData?.totalPages || 0}
              page={page + 1}
              onChange={(e, newPage) => setPage(newPage - 1)}
            />
          </Box>
        </>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingId ? 'Edit Moderator' : 'Add New Moderator'}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <TextField
              label="First Name *"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              fullWidth
              required
            />
            <TextField
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Email *"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              fullWidth
              required
            />
            <TextField
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Department"
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              fullWidth
              helperText="e.g., CSE, ECE, Mechanical"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={isSaving}
          >
            {isSaving ? <CircularProgress size={24} /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminModeratorManagementPanel;
