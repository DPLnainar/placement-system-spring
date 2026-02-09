import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import SplitViewModal from './SplitViewModal';
import { Users, FileText, Search, Filter, Shield, Activity, Calendar, GraduationCap } from 'lucide-react';
import ApiService from '../../services/ApiService';

const VerificationQueue = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [queueCount, setQueueCount] = useState(0);

  useEffect(() => {
    fetchQueue();
    fetchQueueCount();
  }, []);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const data = await ApiService.get('/verification/queue?limit=50');
      setQueue(data.data || []);
      setQueueCount(data.count || 0);
    } catch (error) {
      console.error('Error fetching verification queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQueueCount = async () => {
    try {
      const data = await ApiService.get('/verification/queue/count');
      setQueueCount(data.count || 0);
    } catch (error) {
      console.error('Error fetching queue count:', error);
    }
  };

  const handleReviewClick = async (student) => {
    try {
      const data = await ApiService.get(`/verification/${student.studentId || student.userId}/details`);
      setSelectedStudent(data);
      setShowModal(true);
    } catch (error) {
      console.error('Error fetching student details:', error);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedStudent(null);
  };

  const handleVerificationSuccess = () => {
    setShowModal(false);
    setSelectedStudent(null);
    fetchQueue(); // Refresh the queue
    fetchQueueCount();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm min-h-[400px]">
        <div className="w-12 h-12 border-4 border-sage-200 border-t-sage-600 rounded-full animate-spin mb-4" />
        <p className="text-sm font-bold text-sage-700 animate-pulse uppercase tracking-[0.2em]">Accessing Queue...</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-softgray-50 flex-1 h-full overflow-y-auto font-inter">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-sage-600 p-3 rounded-2xl shadow-lg shadow-sage-200">
              <Shield className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-softgray-900 tracking-tight">Verification Protocol</h2>
              <p className="text-[10px] font-bold text-softgray-400 uppercase tracking-[0.2em] mt-1 italic">Moderator Operational Queue</p>
            </div>
          </div>
        </div>

        <Card className="border-softgray-100 overflow-visible">
          <CardHeader className="flex flex-row items-center justify-between border-b-0 pb-2">
            <div>
              <CardTitle>Pending Verifications</CardTitle>
              <CardDescription>Review and approve student profile synchronizations</CardDescription>
            </div>
            <Badge variant="warning" className="text-xs px-4 py-1.5 shadow-sm">
              {queueCount} Action Items
            </Badge>
          </CardHeader>
          <CardContent className="pt-6">
            {queue.length === 0 ? (
              <div className="text-center py-24 bg-softgray-50/50 rounded-3xl border-2 border-dashed border-softgray-200 group">
                <div className="bg-white w-20 h-20 rounded-[32px] flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:scale-110 transition-transform">
                  <Activity className="w-8 h-8 text-sage-500" />
                </div>
                <h3 className="text-xl font-black text-softgray-800 tracking-tight">Queue Synchronized</h3>
                <p className="text-sm font-bold text-softgray-400 mt-2 uppercase tracking-widest italic">All department students are currently verified</p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[32px] border border-softgray-100 shadow-sm bg-white">
                <table className="w-full">
                  <thead className="bg-softgray-50/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] italic border-b border-softgray-100">
                        Student Name
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] italic border-b border-softgray-100">
                        Roll/Reg ID
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] italic border-b border-softgray-100">
                        Academic Index
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] italic border-b border-softgray-100">
                        Request Date
                      </th>
                      <th className="px-6 py-4 text-right text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] italic border-b border-softgray-100">
                        Protocol
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-softgray-50">
                    {queue.map((student) => (
                      <tr key={student.studentId} className="group hover:bg-sage-50/20 transition-all cursor-default">
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-sage-100 rounded-xl flex items-center justify-center text-sage-600 font-black text-sm group-hover:bg-sage-600 group-hover:text-white transition-all">
                              {student.fullName?.charAt(0) || 'S'}
                            </div>
                            <div>
                              <div className="text-sm font-black text-softgray-900 group-hover:text-sage-700 transition-colors">
                                {student.fullName}
                              </div>
                              <div className="text-[10px] font-bold text-softgray-400 tracking-wider truncate max-w-[150px]">
                                {student.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="text-xs font-black text-softgray-600 bg-softgray-50 px-3 py-1 rounded-lg border border-softgray-100 w-fit">
                            {student.registrationNumber || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Badge variant="primary" className="bg-sage-50 text-sage-700 border-sage-100">CGPA: {student.cgpa || 'N/A'}</Badge>
                            <Badge variant="secondary">{student.semester || 'N/A'}</Badge>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-[10px] font-bold text-softgray-500 italic">
                            <Calendar className="w-3.5 h-3.5 opacity-40" />
                            {formatDate(student.lastVerificationRequest)}
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-right">
                          <Button
                            onClick={() => handleReviewClick(student)}
                            size="sm"
                            className="px-6 py-2 rounded-xl text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-sage-200 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all"
                          >
                            Review Sync
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showModal && selectedStudent && (
        <SplitViewModal
          student={selectedStudent}
          onClose={handleModalClose}
          onSuccess={handleVerificationSuccess}
        />
      )}
    </div>
  );
};

export default VerificationQueue;
