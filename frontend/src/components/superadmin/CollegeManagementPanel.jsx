import React, { useState, useCallback } from 'react';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  CircularProgress,
  Alert,
  Pagination,
  Stack,
  Card,
  CardContent,
  Grid,
  IconButton,
  Tooltip,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import PeopleIcon from '@mui/icons-material/People';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';

const API_URL = 'http://localhost:4090/api/v1/superadmin/colleges';

/**
 * Component for SuperAdmin to manage colleges
 */
const CollegeManagementPanel = () => {
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [openAdminDialog, setOpenAdminDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSubscription, setFilterSubscription] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    domainUrl: '',
    address: '',
    phone: '',
    website: '',
    city: '',
    state: '',
    country: '',
    subscriptionType: 'STARTER',
    tenantStatus: 'ACTIVE',
  });

  const queryClient = useQueryClient();

  // Fetch colleges based on filters
  const { data: collegesData, isLoading, error } = useQuery({
    queryKey: ['colleges', page, pageSize, searchTerm, filterStatus, filterSubscription],
    queryFn: async () => {
      let url = `${API_URL}?page=${page}&size=${pageSize}`;
      
      if (searchTerm) {
        url = `${API_URL}/search?q=${searchTerm}&page=${page}&size=${pageSize}`;
      } else if (filterStatus) {
        url = `${API_URL}/status?status=${filterStatus}&page=${page}&size=${pageSize}`;
      } else if (filterSubscription) {
        url = `${API_URL}/subscription?type=${filterSubscription}&page=${page}&size=${pageSize}`;
      }
      
      const response = await axios.get(url);
      return response.data;
    },
  });

  // Fetch overview stats
  const { data: statsData } = useQuery({
    queryKey: ['collegeStats'],
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/overview/stats`);
      return response.data;
    },
  });

  // Create/Update college mutation
  const { mutate: saveCollege, isPending: isSaving } = useMutation({
    mutationFn: async (data) => {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, data);
      } else {
        await axios.post(API_URL, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colleges'] });
      queryClient.invalidateQueries({ queryKey: ['collegeStats'] });
      setSuccessMessage(editingId ? 'College updated successfully' : 'College created successfully');
      handleCloseDialog();
      setTimeout(() => setSuccessMessage(''), 3000);
    },
  });

  // Delete college mutation
  const { mutate: deleteCollege, isPending: isDeleting } = useMutation({
    mutationFn: async (collegeId) => {
      await axios.delete(`${API_URL}/${collegeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colleges'] });
      queryClient.invalidateQueries({ queryKey: ['collegeStats'] });
      setSuccessMessage('College deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    },
  });

  const handleOpenDialog = (college = null) => {
    if (college) {
      setEditingId(college.id);
      setFormData({
        name: college.name,
        domainUrl: college.domainUrl,
        address: college.address || '',
        phone: college.phone || '',
        website: college.website || '',
        city: college.city || '',
        state: college.state || '',
        country: college.country || '',
        subscriptionType: college.subscriptionType,
        tenantStatus: college.tenantStatus,
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        domainUrl: '',
        address: '',
        phone: '',
        website: '',
        city: '',
        state: '',
        country: '',
        subscriptionType: 'STARTER',
        tenantStatus: 'ACTIVE',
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
    if (!formData.name || !formData.domainUrl) {
      alert('Please fill in required fields');
      return;
    }
    saveCollege(formData);
  };

  const handleDelete = (collegeId) => {
    if (window.confirm('Are you sure you want to delete this college?')) {
      deleteCollege(collegeId);
    }
  };

  const handleOpenAdminDialog = (college) => {
    setSelectedCollege(college);
    setOpenAdminDialog(true);
  };

  const handleCloseAdminDialog = () => {
    setOpenAdminDialog(false);
    setSelectedCollege(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'INACTIVE': return 'warning';
      case 'SUSPENDED': return 'error';
      default: return 'default';
    }
  };

  const getSubscriptionColor = (subscription) => {
    switch (subscription) {
      case 'STARTER': return 'info';
      case 'PRO': return 'warning';
      case 'ENTERPRISE': return 'success';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ fontSize: '2rem', fontWeight: 'bold', color: '#1976d2' }}>
                  {statsData?.activeTenants || 0}
                </Box>
                <Box sx={{ fontSize: '0.9rem', color: 'gray', mt: 1 }}>
                  Active Colleges
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ fontSize: '2rem', fontWeight: 'bold', color: '#2196f3' }}>
                  {statsData?.starterCount || 0}
                </Box>
                <Box sx={{ fontSize: '0.9rem', color: 'gray', mt: 1 }}>
                  Starter Plan
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff9800' }}>
                  {statsData?.proCount || 0}
                </Box>
                <Box sx={{ fontSize: '0.9rem', color: 'gray', mt: 1 }}>
                  Pro Plan
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ fontSize: '2rem', fontWeight: 'bold', color: '#4caf50' }}>
                  {statsData?.enterpriseCount || 0}
                </Box>
                <Box sx={{ fontSize: '0.9rem', color: 'gray', mt: 1 }}>
                  Enterprise Plan
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filter */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search colleges..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(0);
            }}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'gray' }} /> }}
            size="small"
            sx={{ flex: 1, minWidth: '200px' }}
          />
          <FormControl size="small" sx={{ minWidth: '150px' }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setPage(0);
              }}
              label="Status"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="INACTIVE">Inactive</MenuItem>
              <MenuItem value="SUSPENDED">Suspended</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: '150px' }}>
            <InputLabel>Subscription</InputLabel>
            <Select
              value={filterSubscription}
              onChange={(e) => {
                setFilterSubscription(e.target.value);
                setPage(0);
              }}
              label="Subscription"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="STARTER">Starter</MenuItem>
              <MenuItem value="PRO">Pro</MenuItem>
              <MenuItem value="ENTERPRISE">Enterprise</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            New College
          </Button>
        </Stack>
      </Paper>

      {/* Colleges Table */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">Error loading colleges: {error.message}</Alert>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell><strong>College Name</strong></TableCell>
                  <TableCell><strong>Domain</strong></TableCell>
                  <TableCell><strong>Location</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Subscription</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {collegesData?.content?.map(college => (
                  <TableRow key={college.id} hover>
                    <TableCell>{college.name}</TableCell>
                    <TableCell>{college.domainUrl}</TableCell>
                    <TableCell>{college.city}, {college.state}</TableCell>
                    <TableCell>
                      <Chip
                        label={college.tenantStatus}
                        color={getStatusColor(college.tenantStatus)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={college.subscriptionType}
                        color={getSubscriptionColor(college.subscriptionType)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Manage Admins">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => handleOpenAdminDialog(college)}
                        >
                          <PeopleIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenDialog(college)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(college.id)}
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
              count={collegesData?.totalPages || 0}
              page={page + 1}
              onChange={(e, newPage) => setPage(newPage - 1)}
            />
          </Box>
        </>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingId ? 'Edit College' : 'Create New College'}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <TextField
              label="College Name *"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              fullWidth
              required
            />
            <TextField
              label="Domain URL *"
              name="domainUrl"
              value={formData.domainUrl}
              onChange={handleInputChange}
              fullWidth
              required
            />
            <TextField
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Website"
              name="website"
              value={formData.website}
              onChange={handleInputChange}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="City"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                fullWidth
                size="small"
              />
              <TextField
                label="State"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                fullWidth
                size="small"
              />
            </Stack>
            <TextField
              label="Country"
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel>Subscription Type</InputLabel>
              <Select
                name="subscriptionType"
                value={formData.subscriptionType}
                onChange={handleInputChange}
                label="Subscription Type"
              >
                <MenuItem value="STARTER">Starter</MenuItem>
                <MenuItem value="PRO">Pro</MenuItem>
                <MenuItem value="ENTERPRISE">Enterprise</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                name="tenantStatus"
                value={formData.tenantStatus}
                onChange={handleInputChange}
                label="Status"
              >
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="INACTIVE">Inactive</MenuItem>
                <MenuItem value="SUSPENDED">Suspended</MenuItem>
              </Select>
            </FormControl>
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

      {/* Manage Admins Dialog */}
      {selectedCollege && (
        <AssignAdminModal
          college={selectedCollege}
          open={openAdminDialog}
          onClose={handleCloseAdminDialog}
        />
      )}
    </Box>
  );
};

/**
 * Modal component to manage admins for a college
 */
const AssignAdminModal = ({ college, open, onClose }) => {
  const [adminId, setAdminId] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [admins, setAdmins] = useState([]);
  const [availableAdmins, setAvailableAdmins] = useState([]);
  const queryClient = useQueryClient();

  const { data: adminsList } = useQuery({
    queryKey: ['collegeAdmins', college?.id],
    enabled: open,
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/${college.id}/admin`);
      setAdmins(response.data);
      return response.data;
    },
  });

  // In production, fetch available admins from backend
  // For now, we'll use a mock list
  React.useEffect(() => {
    if (open) {
      setAvailableAdmins([
        { id: '1', name: 'Admin User 1' },
        { id: '2', name: 'Admin User 2' },
        { id: '3', name: 'Admin User 3' },
      ]);
    }
  }, [open]);

  const { mutate: assignAdmin } = useMutation({
    mutationFn: async () => {
      await axios.post(`${API_URL}/${college.id}/admin`, null, {
        params: { adminId, isPrimary }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collegeAdmins', college?.id] });
      setAdminId('');
      setIsPrimary(false);
    },
  });

  const { mutate: removeAdmin } = useMutation({
    mutationFn: async (adminIdToRemove) => {
      await axios.delete(`${API_URL}/${college.id}/admin/${adminIdToRemove}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collegeAdmins', college?.id] });
    },
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Manage Admins for {college?.name}</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Stack spacing={2}>
          <Box>
            <Box sx={{ fontWeight: 'bold', mb: 1 }}>Assign Admin</Box>
            <Stack direction="row" spacing={1}>
              <FormControl size="small" sx={{ flex: 1 }}>
                <InputLabel>Select Admin</InputLabel>
                <Select
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  label="Select Admin"
                >
                  {availableAdmins.map(admin => (
                    <MenuItem key={admin.id} value={admin.id}>
                      {admin.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="contained"
                onClick={() => assignAdmin()}
                disabled={!adminId}
                sx={{ mt: 1 }}
              >
                Assign
              </Button>
            </Stack>
          </Box>

          <Box>
            <Box sx={{ fontWeight: 'bold', mb: 1 }}>Assigned Admins</Box>
            {admins?.length > 0 ? (
              <Stack spacing={1}>
                {admins.map(admin => (
                  <Box
                    key={admin.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      p: 1,
                      backgroundColor: '#f5f5f5',
                      borderRadius: 1
                    }}
                  >
                    <Box>
                      <Box sx={{ fontWeight: '500' }}>Admin ID: {admin.adminId.substring(0, 8)}</Box>
                      {admin.isPrimary && <Chip label="Primary" size="small" color="primary" />}
                    </Box>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeAdmin(admin.adminId)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Box sx={{ color: 'gray', fontStyle: 'italic' }}>No admins assigned yet</Box>
            )}
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default CollegeManagementPanel;
