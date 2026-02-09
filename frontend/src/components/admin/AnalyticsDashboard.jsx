import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../services/ApiService';

function AnalyticsDashboard() {
  // Fetch analytics data
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => ApiService.get('/analytics/placements'),
  });

  // Fetch salary stats
  const { data: salaryData } = useQuery({
    queryKey: ['admin-salary-stats'],
    queryFn: () => ApiService.get('/analytics/salary'),
  });

  // Fetch placement percentage
  const { data: percentageData } = useQuery({
    queryKey: ['admin-placement-percentage'],
    queryFn: () => ApiService.get('/analytics/placement-percentage'),
  });

  const analytics = analyticsData || {};
  const salary = salaryData || {};
  const percentage = percentageData || 0;

  const StatCard = ({ title, value, unit = '', icon, color = '#1976d2' }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color }}>
              {value}
              {unit && <span style={{ fontSize: '0.8em' }}> {unit}</span>}
            </Typography>
          </Box>
          <Box sx={{ fontSize: '2.5rem' }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return <CircularProgress />;
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>
        📊 Placement Analytics
      </Typography>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Students"
            value={analytics.totalStudents || 0}
            icon="👥"
            color="#ff6b6b"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Placed Students"
            value={analytics.placedStudents || 0}
            icon="✅"
            color="#51cf66"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Placement %"
            value={percentage.toFixed(1)}
            unit="%"
            icon="📈"
            color="#4c6ef5"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Avg CTC"
            value={salary.average ? salary.average.toFixed(2) : 0}
            unit="LPA"
            icon="💰"
            color="#ffd43b"
          />
        </Grid>
      </Grid>

      {/* Secondary Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Total Applications"
            value={analytics.totalApplications || 0}
            icon="📋"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Pending Applications"
            value={analytics.pendingApplications || 0}
            icon="⏳"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Active Jobs"
            value={analytics.activeJobs || 0}
            icon="💼"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Total Jobs"
            value={analytics.totalJobs || 0}
            icon="🎯"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Companies"
            value={analytics.companiesParticipated || 0}
            icon="🏢"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Highest CTC"
            value={salary.highest ? salary.highest.toFixed(2) : 0}
            unit="LPA"
            icon="🏆"
            color="#ff922b"
          />
        </Grid>
      </Grid>

      {/* Placement Progress */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
            Placement Progress
          </Typography>
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">
                {analytics.placedStudents} / {analytics.totalStudents} students placed
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                {percentage.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={percentage}
              sx={{ height: 8, borderRadius: 1 }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Summary Section */}
      <Grid container spacing={3} sx={{ mt: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                💡 Quick Stats
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2">
                  • Highest Package: <strong>₹{salary.highest?.toFixed(2)} LPA</strong>
                </Typography>
                <Typography variant="body2">
                  • Average Package: <strong>₹{salary.average?.toFixed(2)} LPA</strong>
                </Typography>
                <Typography variant="body2">
                  • Pending Applications: <strong>{analytics.pendingApplications}</strong>
                </Typography>
                <Typography variant="body2">
                  • Active Job Openings: <strong>{analytics.activeJobs}</strong>
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                🎯 Goals
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    90% Placement Target
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(percentage, 100)}
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Job Openings
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min((analytics.activeJobs / 50) * 100, 100)}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default AnalyticsDashboard;
