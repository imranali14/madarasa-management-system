import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Video, Clock } from 'lucide-react';

const OnlineClasses = () => {
    const { user } = useContext(AuthContext);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClassInfo();
    }, []);

    const fetchClassInfo = async () => {
        try {
            const { data } = await api.get('/attendance/class-info');
            // Backend now returns { schedules: [...] }
            setSchedules(data.schedules || []);
        } catch (error) {
            console.error('Error fetching class info');
        } finally {
            setLoading(false);
        }
    };

    const handleJoin = async (schedule) => {
        if (!schedule.meetingLink) return;

        // Time Validation
        if (schedule.classTime || schedule.startTime) {
            const timeStr = schedule.classTime || schedule.startTime;
            const now = new Date();
            const currentTime = now.getHours() * 60 + now.getMinutes();
            const [webHour, webMinute] = timeStr.split(':').map(Number);
            const classTimeStart = webHour * 60 + webMinute;

            if (currentTime < classTimeStart) {
                alert(`Class has not started yet. Please join at ${timeStr}.`);
                return;
            }
        }

        try {
            if (user.role === 'student') {
                await api.post('/attendance/join', { scheduleId: schedule.id });
                // We have the link in 'schedule' object already, so just open it
                window.open(schedule.meetingLink, '_blank');
            } else {
                window.open(schedule.meetingLink, '_blank');
            }
        } catch (error) {
            // still try to open if logging fails? Maybe not strict?
            // For now strict
            alert(error.response?.data?.message || 'Failed to join/mark attendance');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading schedules...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Online Classes</h2>

            {schedules.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500">No classes scheduled for you at this time.</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-6">
                    {schedules.map((schedule) => (
                        <div key={schedule.id} className="bg-white p-6 rounded-2xl shadow-sm border border-l-4 border-l-blue-600 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                                        {user.role === 'student' ? schedule.teacherName : `${schedule.className} - ${schedule.section}`}
                                    </h3>
                                    <p className="text-gray-500 flex items-center gap-2 text-sm">
                                        <Clock size={16} />
                                        Scheduled: <span className="font-semibold text-blue-600">{schedule.classTime || schedule.startTime}</span>
                                    </p>
                                </div>
                                <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                                    <Video size={24} />
                                </div>
                            </div>

                            <button
                                onClick={() => handleJoin(schedule)}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-transform active:scale-95 flex items-center justify-center gap-2"
                            >
                                <Video size={18} />
                                Join Class
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OnlineClasses;
