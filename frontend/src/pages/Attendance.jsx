import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Calendar, CheckCircle, XCircle } from 'lucide-react';

const Attendance = () => {
    const { user } = useContext(AuthContext);
    const [attendance, setAttendance] = useState([]);
    const [students, setStudents] = useState([]);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('view'); // 'view' or 'mark'

    useEffect(() => {
        if (viewMode === 'view') {
            fetchAttendance();
        } else {
            if (user.role === 'teacher') {
                fetchStudentsForMarking();
            } else {
                fetchStudents(); // Fallback for admin
            }
        }
    }, [viewMode, date]);

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/attendance', { params: { startDate: date, endDate: date } });
            setAttendance(data);
        } catch (error) {
            console.error('Error fetching attendance');
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const { data } = await api.get('/users');
            setStudents(data.filter(u => u.role === 'student'));
        } catch (error) {
            console.error('Error fetching students');
        }
    };

    const fetchStudentsForMarking = async () => {
        setLoading(true);
        try {
            const [studentsRes, leavesRes] = await Promise.all([
                api.get('/users/assigned'),
                api.get('/leaves', { params: { status: 'approved' } })
            ]);

            const allStudents = studentsRes.data;
            const approvedLeaves = leavesRes.data || [];

            const today = date;
            const studentsWithStatus = allStudents.map(student => {
                const isOnLeave = approvedLeaves.find(leave =>
                    leave.studentId === student.id &&
                    leave.status === 'approved' &&
                    leave.startDate <= today && leave.endDate >= today
                );
                return {
                    ...student,
                    initialStatus: isOnLeave ? 'leave' : 'present',
                    isOnLeave: !!isOnLeave
                };
            });

            setStudents(studentsWithStatus);
        } catch (error) {
            console.error('Error fetching data');
        } finally {
            setLoading(false);
        }
    };

    const handleMark = async (studentId, status) => {
        try {
            await api.post('/attendance', {
                studentId,
                date,
                status
            });
            // Update local state UI
            setStudents(prev => prev.map(s => s.id === studentId ? { ...s, initialStatus: status } : s));
        } catch (error) {
            alert('Failed to mark attendance');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Attendance</h2>
                {(user.role === 'teacher' || user.role === 'admin') && (
                    <div className="flex bg-gray-200 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('view')}
                            className={`px-4 py-2 rounded-md text-sm font-medium ${viewMode === 'view' ? 'bg-white shadow text-blue-600' : 'text-gray-600'}`}
                        >
                            View History
                        </button>
                        <button
                            onClick={() => setViewMode('mark')}
                            className={`px-4 py-2 rounded-md text-sm font-medium ${viewMode === 'mark' ? 'bg-white shadow text-blue-600' : 'text-gray-600'}`}
                        >
                            Mark Attendance
                        </button>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
                <label className="font-medium text-gray-700">Select Date:</label>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="border rounded-md px-3 py-2"
                />
            </div>

            {viewMode === 'mark' && (
                <div className="bg-white rounded-lg shadow border overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-4">Student Name</th>
                                <th className="p-4">Class</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {students.map(student => (
                                <tr key={student.id} className={student.isOnLeave ? "bg-yellow-50" : ""}>
                                    <td className="p-4 font-medium">
                                        {student.name}
                                        {student.isOnLeave && <span className="ml-2 text-xs bg-yellow-200 text-yellow-800 px-2 py-0.5 rounded-full">On Leave</span>}
                                    </td>
                                    <td className="p-4 text-gray-500">{student.className} ({student.section})</td>
                                    <td className="p-4 flex justify-center gap-2">
                                        <button onClick={() => handleMark(student.id, 'present')} className={`px-3 py-1 rounded hover:bg-green-200 ${student.initialStatus === 'present' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700'}`}>Present</button>
                                        <button onClick={() => handleMark(student.id, 'absent')} className={`px-3 py-1 rounded hover:bg-red-200 ${student.initialStatus === 'absent' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700'}`}>Absent</button>
                                        <button onClick={() => handleMark(student.id, 'leave')} className={`px-3 py-1 rounded hover:bg-yellow-200 ${student.initialStatus === 'leave' ? 'bg-yellow-600 text-white' : 'bg-yellow-100 text-yellow-700'}`}>Leave</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {viewMode === 'view' && (
                <div className="bg-white rounded-lg shadow border overflow-hidden">
                    <div className="p-4 border-b bg-gray-50">
                        <h3 className="font-semibold">Records for {date}</h3>
                    </div>
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Student</th>
                                <th className="p-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {attendance.length === 0 ? (
                                <tr><td colSpan="3" className="p-4 text-center text-gray-500">No records found</td></tr>
                            ) : (
                                attendance.map(record => (
                                    <tr key={record.id}>
                                        <td className="p-4">{record.date}</td>
                                        <td className="p-4">{record.student?.name}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${record.status === 'present' ? 'bg-green-100 text-green-700' :
                                                    record.status === 'absent' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Attendance;
