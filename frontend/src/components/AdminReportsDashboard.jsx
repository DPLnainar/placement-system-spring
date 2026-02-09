import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Container,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Typography,
  CircularProgress,
  Alert,
  Button,
  TextField,
  Stack,
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import DownloadIcon from '@mui/icons-material/Download';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AssignmentIcon from '@mui/icons-material/Assignment';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

/**
 * Admin Reports Dashboard
 * Displays comprehensive eligibility analytics and reports
 */
const AdminReportsDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [startDate, setStartDate] = useState(
    new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [trendDays, setTrendDays] = useState(30);

  // Fetch statistics
  const { data: statistics, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['statistics', startDate, endDate],
    queryFn: async () => {
      const response = await fetch(
        `/api/v1/admin/reports/statistics?startDate=${startDate}&endDate=${endDate}`
      );
      if (!response.ok) throw new Error('Failed to fetch statistics');
      return response.json();
    },
  });

  // Fetch job analytics
  const { data: jobAnalytics, isLoading: jobsLoading } = useQuery({
    queryKey: ['jobAnalytics'],
    queryFn: async () => {
      const response = await fetch('/api/v1/admin/reports/jobs?page=0&size=10');
      if (!response.ok) throw new Error('Failed to fetch job analytics');
      return response.json();
    },
  });

  // Fetch branch distribution
  const { data: branchDistribution, isLoading: branchLoading } = useQuery({
    queryKey: ['branchDistribution'],
    queryFn: async () => {
      const response = await fetch('/api/v1/admin/reports/branches');
      if (!response.ok) throw new Error('Failed to fetch branch distribution');
      return response.json();
    },
  });

  // Fetch GPA distribution
  const { data: gpaDistribution, isLoading: gpaLoading } = useQuery({
    queryKey: ['gpaDistribution'],
    queryFn: async () => {
      const response = await fetch('/api/v1/admin/reports/gpa-distribution');
      if (!response.ok) throw new Error('Failed to fetch GPA distribution');
      return response.json();
    },
  });

  // Fetch appeal statistics
  const { data: appealStats, isLoading: appealsLoading } = useQuery({
    queryKey: ['appealStats'],
    queryFn: async () => {
      const response = await fetch('/api/v1/admin/reports/appeals');
      if (!response.ok) throw new Error('Failed to fetch appeal statistics');
      return response.json();
    },
  });

  // Fetch trends
  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['trends', trendDays],
    queryFn: async () => {
      const response = await fetch(`/api/v1/admin/reports/trends?days=${trendDays}`);
      if (!response.ok) throw new Error('Failed to fetch trends');
      return response.json();
    },
  });

  // Export handlers
  const handleExportStatisticsCSV = async () => {
    try {
      const response = await fetch(
        `/api/v1/admin/reports/export/statistics/csv?startDate=${startDate}&endDate=${endDate}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'eligibility_statistics.csv');
      document.body.appendChild(link);
      link.click();
      link.parentElement.removeChild(link);
    } catch (error) {
      console.error('Error exporting statistics:', error);
    }
  };

  const handleExportJobsCSV = async () => {
    try {
      const response = await fetch('/api/v1/admin/reports/export/jobs/csv');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'job_analytics.csv');
      document.body.appendChild(link);
      link.click();
      link.parentElement.removeChild(link);
    } catch (error) {
      console.error('Error exporting jobs:', error);
    }
  };

  // Color palette
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#FF6B6B'];

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index} style={{ width: '100%' }}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <TrendingUpIcon /> Eligibility Reports & Analytics
      </Typography>

      {/* Statistics Cards */}
      {statsLoading ? (
        <CircularProgress />
      ) : statsError ? (
        <Alert severity="error">{statsError.message}</Alert>
      ) : statistics ? (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Students
                </Typography>
                <Typography variant="h5">{statistics.totalStudents}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Eligibility Rate
                </Typography>
                <Typography variant="h5">
                  {statistics.eligibilityRate.toFixed(1)}%
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Appeals
                </Typography>
                <Typography variant="h5">{statistics.totalAppeals}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Approval Rate
                </Typography>
                <Typography variant="h5">
                  {statistics.approvalRate.toFixed(1)}%
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : null}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="Overview" />
          <Tab label="Job Analytics" />
          <Tab label="Branch Distribution" />
          <Tab label="GPA Analysis" />
          <Tab label="Trends" />
        </Tabs>
      </Box>

      {/* Overview Tab */}
      <TabPanel value={activeTab} index={0}>
        <Stack spacing={3}>
          {/* Date Range Selector */}
          <Stack direction="row" spacing={2}>
            <TextField
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <Button variant="contained" onClick={handleExportStatisticsCSV}>
              <DownloadIcon sx={{ mr: 1 }} /> Export CSV
            </Button>
          </Stack>

          {/* Key Metrics */}
          {statistics && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardHeader title="Eligibility Metrics" avatar={<FingerprintIcon />} />
                  <CardContent>
                    <Table size="small">
                      <TableBody>
                        <TableRow>
                          <TableCell>Total Eligible</TableCell>
                          <TableCell align="right">{statistics.totalEligible}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Total Ineligible</TableCell>
                          <TableCell align="right">{statistics.totalIneligible}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Avg Score</TableCell>
                          <TableCell align="right">
                            {statistics.avgEligibilityScore.toFixed(2)}/100
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardHeader title="Appeal Metrics" avatar={<AssignmentIcon />} />
                  <CardContent>
                    <Table size="small">
                      <TableBody>
                        <TableRow>
                          <TableCell>Pending</TableCell>
                          <TableCell align="right">{statistics.pendingAppeals}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Approved</TableCell>
                          <TableCell align="right">{statistics.approvedAppeals}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Avg Review Time</TableCell>
                          <TableCell align="right">
                            {statistics.avgApprovalTimeInDays.toFixed(1)} days
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>SLA Compliance</TableCell>
                          <TableCell align="right">{statistics.appealsWithinSLA}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Eligibility Distribution Pie Chart */}
          {statistics && (
            <Card>
              <CardHeader title="Eligibility Distribution" />
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Eligible', value: statistics.totalEligible },
                        { name: 'Ineligible', value: statistics.totalIneligible },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value, percent }) =>
                        `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Appeal Status Distribution */}
          {appealStats && (
            <Card>
              <CardHeader title="Appeal Status Distribution" />
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      {
                        name: 'Appeals',
                        pending: appealStats.pendingAppeals,
                        approved: appealStats.approvedAppeals,
                        rejected: appealStats.rejectedAppeals,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="pending" fill="#FFA726" />
                    <Bar dataKey="approved" fill="#66BB6A" />
                    <Bar dataKey="rejected" fill="#EF5350" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </Stack>
      </TabPanel>

      {/* Job Analytics Tab */}
      <TabPanel value={activeTab} index={1}>
        <Stack spacing={2}>
          <Button variant="contained" onClick={handleExportJobsCSV}>
            <DownloadIcon sx={{ mr: 1 }} /> Export Job Analytics CSV
          </Button>

          {jobsLoading ? (
            <CircularProgress />
          ) : jobAnalytics ? (
            <TableContainer component={Paper}>
              <Table>
                <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell>Company</TableCell>
                    <TableCell>Position</TableCell>
                    <TableCell align="right">Total Students</TableCell>
                    <TableCell align="right">Eligible</TableCell>
                    <TableCell align="right">Eligibility %</TableCell>
                    <TableCell align="right">Avg Score</TableCell>
                    <TableCell align="right">Appeals</TableCell>
                    <TableCell align="right">Approved</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {jobAnalytics.content?.map((job) => (
                    <TableRow key={job.jobId} hover>
                      <TableCell>{job.companyName}</TableCell>
                      <TableCell>{job.position}</TableCell>
                      <TableCell align="right">{job.totalStudents}</TableCell>
                      <TableCell align="right">{job.eligibleCount}</TableCell>
                      <TableCell align="right">
                        {job.eligibilityRate.toFixed(1)}%
                      </TableCell>
                      <TableCell align="right">
                        {parseFloat(job.avgEligibilityScore).toFixed(1)}
                      </TableCell>
                      <TableCell align="right">{job.appealCount}</TableCell>
                      <TableCell align="right">{job.appealApprovedCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : null}
        </Stack>
      </TabPanel>

      {/* Branch Distribution Tab */}
      <TabPanel value={activeTab} index={2}>
        {branchLoading ? (
          <CircularProgress />
        ) : branchDistribution ? (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Card>
                <CardHeader title="Branch-wise Eligibility Distribution" />
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={branchDistribution}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="branch" />
                      <YAxis yAxisId="left" label={{ value: 'Students', angle: -90, position: 'insideLeft' }} />
                      <YAxis yAxisId="right" orientation="right" label={{ value: 'Percentage', angle: 90, position: 'insideRight' }} />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="totalStudents" fill="#8884d8" name="Total Students" />
                      <Bar yAxisId="left" dataKey="eligibleCount" fill="#82ca9d" name="Eligible" />
                      <Bar yAxisId="right" dataKey="eligibilityPercentage" fill="#ffc658" name="Eligibility %" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell>Branch</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell align="right">Eligible</TableCell>
                      <TableCell align="right">Ineligible</TableCell>
                      <TableCell align="right">Eligibility %</TableCell>
                      <TableCell align="right">Avg Score</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {branchDistribution.map((branch) => (
                      <TableRow key={branch.branch}>
                        <TableCell>{branch.branch}</TableCell>
                        <TableCell align="right">{branch.totalStudents}</TableCell>
                        <TableCell align="right">{branch.eligibleCount}</TableCell>
                        <TableCell align="right">{branch.ineligibleCount}</TableCell>
                        <TableCell align="right">
                          {branch.eligibilityPercentage.toFixed(1)}%
                        </TableCell>
                        <TableCell align="right">
                          {branch.avgEligibilityScore.toFixed(1)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        ) : null}
      </TabPanel>

      {/* GPA Distribution Tab */}
      <TabPanel value={activeTab} index={3}>
        {gpaLoading ? (
          <CircularProgress />
        ) : gpaDistribution ? (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Card>
                <CardHeader title="GPA Distribution with Eligibility" />
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={gpaDistribution}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="gpaRange" />
                      <YAxis yAxisId="left" label={{ value: 'Count', angle: -90, position: 'insideLeft' }} />
                      <YAxis yAxisId="right" orientation="right" label={{ value: 'Avg Score', angle: 90, position: 'insideRight' }} />
                      <Tooltip />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="studentCount" stroke="#8884d8" name="Total Students" />
                      <Line yAxisId="left" type="monotone" dataKey="eligibleCount" stroke="#82ca9d" name="Eligible" />
                      <Line yAxisId="right" type="monotone" dataKey="avgEligibilityScore" stroke="#ffc658" name="Avg Score" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell>GPA Range</TableCell>
                      <TableCell align="right">Students</TableCell>
                      <TableCell align="right">Eligible</TableCell>
                      <TableCell align="right">Ineligible</TableCell>
                      <TableCell align="right">Eligibility %</TableCell>
                      <TableCell align="right">Avg Score</TableCell>
                      <TableCell align="right">Avg GPA</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {gpaDistribution.map((gpa) => (
                      <TableRow key={gpa.gpaRange}>
                        <TableCell>{gpa.gpaRange}</TableCell>
                        <TableCell align="right">{gpa.studentCount}</TableCell>
                        <TableCell align="right">{gpa.eligibleCount}</TableCell>
                        <TableCell align="right">{gpa.ineligibleCount}</TableCell>
                        <TableCell align="right">
                          {gpa.eligibilityPercentage.toFixed(1)}%
                        </TableCell>
                        <TableCell align="right">
                          {gpa.avgEligibilityScore.toFixed(1)}
                        </TableCell>
                        <TableCell align="right">
                          {gpa.avgStudentGpa.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        ) : null}
      </TabPanel>

      {/* Trends Tab */}
      <TabPanel value={activeTab} index={4}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              label="Days to Display"
              type="number"
              value={trendDays}
              onChange={(e) => setTrendDays(parseInt(e.target.value))}
              inputProps={{ min: 1, max: 365 }}
              sx={{ width: 150 }}
            />
            <Typography variant="body2" color="textSecondary">
              (1-365 days)
            </Typography>
          </Stack>

          {trendsLoading ? (
            <CircularProgress />
          ) : trends ? (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Card>
                  <CardHeader title={`Eligibility Trends (Last ${trendDays} Days)`} />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={trends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 12 }}
                          interval={Math.max(0, Math.floor(trends.length / 10))}
                        />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="eligibleStudents" stroke="#82ca9d" name="Eligible Students" />
                        <Line type="monotone" dataKey="ineligibleStudents" stroke="#ef5350" name="Ineligible Students" />
                        <Line type="monotone" dataKey="eligibilityRate" stroke="#ffc658" name="Eligibility Rate %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardHeader title="Daily Summary" />
                  <CardContent>
                    <TableContainer>
                      <Table size="small">
                        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                          <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell align="right">Total</TableCell>
                            <TableCell align="right">Eligible</TableCell>
                            <TableCell align="right">Ineligible</TableCell>
                            <TableCell align="right">Eligibility %</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {trends.slice(-10).reverse().map((trend) => (
                            <TableRow key={trend.date}>
                              <TableCell>{trend.date}</TableCell>
                              <TableCell align="right">{trend.totalStudents}</TableCell>
                              <TableCell align="right">{trend.eligibleStudents}</TableCell>
                              <TableCell align="right">{trend.ineligibleStudents}</TableCell>
                              <TableCell align="right">
                                {trend.eligibilityRate.toFixed(1)}%
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          ) : null}
        </Stack>
      </TabPanel>
    </Container>
  );
};

export default AdminReportsDashboard;
