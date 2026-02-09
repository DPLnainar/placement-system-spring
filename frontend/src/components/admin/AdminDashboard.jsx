import React, { useState } from 'react';
import {
  Container,
  Paper,
  Tabs,
  Tab,
  Box,
  Typography,
} from '@mui/material';
import JobManagementPanel from './JobManagementPanel';
import ApplicationsReviewPanel from './ApplicationsReviewPanel';
import AnalyticsDashboard from './AnalyticsDashboard';
import AdminSettingsPanel from './AdminSettingsPanel';
import AdminModeratorManagementPanel from './AdminModeratorManagementPanel';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
          Admin Dashboard
        </Typography>
        <Typography variant="subtitle1" color="textSecondary">
          Manage jobs, review applications, track analytics, manage moderators, and configure system settings
        </Typography>
      </Box>

      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="📊 Analytics" />
          <Tab label="💼 Jobs" />
          <Tab label="📋 Applications" />
          <Tab label="👥 Moderators" />
          <Tab label="⚙️ Settings" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {activeTab === 0 && <AnalyticsDashboard />}
          {activeTab === 1 && <JobManagementPanel />}
          {activeTab === 2 && <ApplicationsReviewPanel />}
          {activeTab === 3 && <AdminModeratorManagementPanel />}
          {activeTab === 4 && <AdminSettingsPanel />}
        </Box>
      </Paper>
    </Container>
  );
}

export default AdminDashboard;
