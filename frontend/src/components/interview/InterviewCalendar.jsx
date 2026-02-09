import React, { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import InterviewService from '../../services/InterviewService';
import ScheduleInterviewModal from './ScheduleInterviewModal';

const locales = {
    'en-US': enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

const InterviewCalendar = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);

    const fetchInterviews = async () => {
        setLoading(true);
        try {
            // Fetch for a wide range for now, or use the calendar's view range if implementing advanced logic
            const now = new Date();
            const start = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
            const end = new Date(now.getFullYear(), now.getMonth() + 2, 0).toISOString();

            const response = await InterviewService.getCalendarInterviews(start, end);

            // Transform API data to calendar events
            const formattedEvents = response.map(interview => ({
                id: interview.id,
                title: `${interview.roundType} with ${interview.studentName}`,
                start: new Date(interview.scheduledTime),
                end: new Date(new Date(interview.scheduledTime).getTime() + interview.durationMinutes * 60000),
                resource: interview
            }));

            setEvents(formattedEvents);
        } catch (error) {
            console.error("Failed to fetch interviews", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInterviews();
    }, []);

    const handleSelectSlot = ({ start, end }) => {
        // Open modal to schedule
        // setSelectedSlot({ start, end });
        // setIsModalOpen(true);
        // For now, simple view. Implementing create usually requires selecting a student first.
        // So maybe just redirect or show a simplified "Select Student" modal?
        // Let's keep it simple: Read-only for now, button to schedule above.
    };

    const handleSelectEvent = (event) => {
        alert(`Interview Details:\nStudent: ${event.resource.studentName}\nRole: ${event.resource.jobTitle}\nStatus: ${event.resource.status}\nLink: ${event.resource.meetingLink || 'N/A'}`);
    };

    const eventStyleGetter = (event, start, end, isSelected) => {
        let backgroundColor = '#3174ad';
        if (event.resource.status === 'COMPLETED') backgroundColor = '#28a745';
        if (event.resource.status === 'CANCELLED') backgroundColor = '#dc3545';

        return {
            style: {
                backgroundColor,
                borderRadius: '5px',
                opacity: 0.8,
                color: 'white',
                border: '0px',
                display: 'block'
            }
        };
    };

    return (
        <div className="h-[600px] bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Interview Calendar</h2>
                <button
                    onClick={fetchInterviews}
                    className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm"
                >
                    Refresh
                </button>
            </div>

            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: 500 }}
                onSelectEvent={handleSelectEvent}
                onSelectSlot={handleSelectSlot}
                selectable
                eventPropGetter={eventStyleGetter}
            />
        </div>
    );
};

export default InterviewCalendar;
