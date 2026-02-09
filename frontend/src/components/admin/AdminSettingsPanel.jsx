import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Alert,
  Typography,
} from '@mui/material';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import ApiService from '../../services/ApiService';

function AdminSettingsPanel() {
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedSetting, setSelectedSetting] = useState(null);
  const [settingValue, setSettingValue] = useState('');
  const [settingType, setSettingType] = useState('STRING');
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch settings
  const { data: settingsData, isLoading, refetch } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => ApiService.get('/settings'),
  });

  // Update setting mutation
  const updateMutation = useMutation({
    mutationFn: (data) => ApiService.post(
      `/settings?settingKey=${data.settingKey}&settingValue=${data.settingValue}&type=${data.settingType}`
    ),
    onSuccess: () => {
      setSuccessMessage('Setting updated successfully!');
      setOpenEdit(false);
      refetch();
    },
  });

  // Delete setting mutation
  const deleteMutation = useMutation({
    mutationFn: (settingId) => ApiService.delete(`/settings/${settingId}`),
    onSuccess: () => {
      setSuccessMessage('Setting deleted successfully!');
      refetch();
    },
  });

  const handleEditClick = (setting) => {
    setSelectedSetting(setting);
    setSettingValue(setting.settingValue);
    setSettingType(setting.settingType);
    setOpenEdit(true);
  };

  const handleSave = () => {
    updateMutation.mutate({
      settingKey: selectedSetting.settingKey,
      settingValue,
      settingType,
    });
  };

  const settings = settingsData || [];

  return (
    <Box>
      {successMessage && (
        <Alert severity="success" onClose={() => setSuccessMessage('')} sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>
        ⚙️ System Settings
      </Typography>

      {isLoading ? (
        <Typography>Loading settings...</Typography>
      ) : (
        <>
          {/* Email Settings Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                📧 Email Settings
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {settings
                  .filter((s) => s.settingKey.startsWith('email.'))
                  .map((setting) => (
                    <Box
                      key={setting.id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 2,
                        backgroundColor: '#f5f5f5',
                        borderRadius: 1,
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                          {setting.settingKey.replace('email.', '')}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {setting.settingValue}
                        </Typography>
                      </Box>
                      <Box>
                        <IconButton
                          size="small"
                          onClick={() => handleEditClick(setting)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
              </Box>
            </CardContent>
          </Card>

          {/* Notification Settings Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                🔔 Notification Settings
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {settings
                  .filter((s) => s.settingKey.startsWith('notification.'))
                  .map((setting) => (
                    <Box
                      key={setting.id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 2,
                        backgroundColor: '#f5f5f5',
                        borderRadius: 1,
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                          {setting.settingKey.replace('notification.', '')}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {setting.settingValue}
                        </Typography>
                      </Box>
                      <Box>
                        <IconButton
                          size="small"
                          onClick={() => handleEditClick(setting)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
              </Box>
            </CardContent>
          </Card>

          {/* Application Settings Card */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                📝 Application Settings
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {settings
                  .filter((s) => s.settingKey.startsWith('application.'))
                  .map((setting) => (
                    <Box
                      key={setting.id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 2,
                        backgroundColor: '#f5f5f5',
                        borderRadius: 1,
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                          {setting.settingKey.replace('application.', '')}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {setting.settingValue}
                        </Typography>
                      </Box>
                      <Box>
                        <IconButton
                          size="small"
                          onClick={() => handleEditClick(setting)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
              </Box>
            </CardContent>
          </Card>
        </>
      )}

      {/* Edit Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Setting</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Setting Key"
              value={selectedSetting?.settingKey || ''}
              disabled
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={settingType}
                onChange={(e) => setSettingType(e.target.value)}
                label="Type"
              >
                <MenuItem value="STRING">String</MenuItem>
                <MenuItem value="INTEGER">Integer</MenuItem>
                <MenuItem value="BOOLEAN">Boolean</MenuItem>
                <MenuItem value="JSON">JSON</MenuItem>
                <MenuItem value="DECIMAL">Decimal</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Value"
              value={settingValue}
              onChange={(e) => setSettingValue(e.target.value)}
              fullWidth
              multiline={settingType === 'JSON'}
              rows={settingType === 'JSON' ? 4 : 1}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            color="primary"
            disabled={updateMutation.isPending}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminSettingsPanel;
