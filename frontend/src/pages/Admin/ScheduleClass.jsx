import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Trash2, Video, Calendar } from 'lucide-react';

const ScheduleClass = () => {
    const [schedules, setSchedules] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        teacherId: '',
        className: '',
        section: '',
        meetingLink: '',
        startTime: ''
    });

    useEffect(() => {
        fetchSchedules();
        fetchTeachers();
    }, []);

    const fetchSchedules = async () => {
        try {
            const { data } = await api.get('/schedules');
            setSchedules(data);
        } catch (error) {
            console.error('Failed to fetch schedules');
        }
    };

    const fetchTeachers = async () => {
        try {
            const { data } = await api.get('/users');
            const teacherList = data.filter(u => u.role === 'teacher');
            setTeachers(teacherList);
        } catch (error) {
            console.error('Failed to fetch teachers');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await api.delete(`/schedules/${id}`);
            fetchSchedules();
        } catch (error) {
            alert('Failed to delete');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/schedules', formData);
            setShowModal(false);
            setFormData({ teacherId: '', className: '', section: '', meetingLink: '', startTime: '' });
            fetchSchedules();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to create schedule');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Class Schedules</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <Plus size={20} /> Schedule Class
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class / Section</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Link</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {schedules.map((schedule) => (
                            <tr key={schedule.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.teacher?.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{schedule.className} - {schedule.section}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{schedule.startTime}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 truncate max-w-xs">{schedule.meetingLink}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => handleDelete(schedule.id)} className="text-red-600 hover:text-red-900">
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {schedules.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No schedules found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-bold mb-4">Schedule New Class</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
                                <select
                                    required
                                    className="w-full border rounded-lg p-2"
                                    value={formData.teacherId}
                                    onChange={e => setFormData({ ...formData, teacherId: e.target.value })}
                                >
                                    <option value="">Select Teacher</option>
                                    {teachers.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Class Name</label>
                                    <input
                                        required
                                        className="w-full border rounded-lg p-2"
                                        value={formData.className}
                                        onChange={e => setFormData({ ...formData, className: e.target.value })}
                                        placeholder="e.g 10th"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                                    <input
                                        required
                                        className="w-full border rounded-lg p-2"
                                        value={formData.section}
                                        onChange={e => setFormData({ ...formData, section: e.target.value })}
                                        placeholder="e.g A"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                <input
                                    required
                                    type="time"
                                    className="w-full border rounded-lg p-2"
                                    value={formData.startTime}
                                    onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Zoom/Meeting Link</label>
                                <input
                                    required
                                    type="url"
                                    className="w-full border rounded-lg p-2"
                                    value={formData.meetingLink}
                                    onChange={e => setFormData({ ...formData, meetingLink: e.target.value })}
                                    placeholder="https://zoom.us/j/..."
                                />
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    Create Schedule
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScheduleClass;
