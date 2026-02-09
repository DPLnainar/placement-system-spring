import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download, Share2, Filter, ChevronLeft } from 'lucide-react';
import ReportService from '../../services/ReportService';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const AnalyticsReports = () => {
    const [stats, setStats] = useState(null);
    const [branchData, setBranchData] = useState([]);
    const [gpaData, setGpaData] = useState([]);
    const [trendsData, setTrendsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const [statsRes, branchRes, gpaRes, trendsRes] = await Promise.all([
                ReportService.getStatistics(),
                ReportService.getBranchDistribution(),
                ReportService.getGpaDistribution(),
                ReportService.getTrends(30)
            ]);

            setStats(statsRes);
            setBranchData(branchRes);
            setGpaData(gpaRes);
            setTrendsData(trendsRes);
        } catch (err) {
            console.error('Failed to load reports:', err);
            setError('Failed to load analytics data');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const blob = await ReportService.exportCSV();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `eligibility_report_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            alert('Report downloaded successfully!');
        } catch (err) {
            console.error('Export failed:', err);
            alert('Failed to export report');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-medium">Loading Analytics...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <button onClick={() => navigate('/admin-dashboard')} className="hover:bg-gray-200 p-1 rounded-full transition-colors">
                            <ChevronLeft size={24} />
                        </button>
                        Analytics & Reports
                    </h1>
                    <p className="text-gray-500 mt-1 ml-9">Real-time insights into student eligibility and placements</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={fetchAllData} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2">
                        <Filter size={16} /> Refresh
                    </button>
                    <button onClick={handleExport} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2 shadow-sm">
                        <Download size={16} /> Export CSV
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-200">
                    {error}
                </div>
            )}

            {/* Key Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[
                    { label: 'Total Students', value: stats?.totalStudents || 0, color: 'bg-blue-50 text-blue-700', icon: '👥' },
                    { label: 'Eligible Students', value: stats?.totalEligibleStudents || 0, color: 'bg-green-50 text-green-700', icon: '✅' },
                    { label: 'Avg Eligibility Score', value: `${stats?.averageEligibilityScore?.toFixed(1) || 0}%`, color: 'bg-amber-50 text-amber-700', icon: '⭐' },
                    { label: 'Placed Students', value: stats?.totalPlacedStudents || 0, color: 'bg-purple-50 text-purple-700', icon: '🎓' },
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${stat.color} text-xl`}>
                            {stat.icon}
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                        <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

                {/* Branch Distribution */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Eligibility by Branch</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={branchData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="departmentName" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="eligibleCount" name="Eligible" fill="#10b981" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="totalStudents" name="Total" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* GPA Distribution */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">GPA Distribution</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={gpaData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, value }) => `${name}: ${value}`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="studentCount"
                                >
                                    {gpaData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Eligibility Trends */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm lg:col-span-2">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Eligibility Trends (Last 30 Days)</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="eligible" stroke="#10b981" strokeWidth={2} activeDot={{ r: 8 }} />
                                <Line type="monotone" dataKey="ineligible" stroke="#ef4444" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsReports;
