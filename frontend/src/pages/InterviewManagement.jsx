import React, { useState } from 'react';
import InterviewCalendar from '../components/interview/InterviewCalendar';
import ScheduleInterviewModal from '../components/interview/ScheduleInterviewModal';
import { Plus } from 'lucide-react';

const InterviewManagement = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Interview Management</h1>
                    <p className="text-gray-600">Schedule and manage interviews with students</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    Schedule Interview
                </button>
            </div>

            <InterviewCalendar />

            <ScheduleInterviewModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => window.location.reload()} // Simple reload to refresh calendar for now
            />
        </div>
    );
};

export default InterviewManagement;
