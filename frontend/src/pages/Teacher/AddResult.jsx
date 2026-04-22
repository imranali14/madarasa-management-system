import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';

const AddResult = () => {
    const { user } = useContext(AuthContext);
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState('');
    const [examSession, setExamSession] = useState('');
    const [subjects, setSubjects] = useState([
        { name: 'Fiqh', totalMarks: '', obtainedMarks: '' },
        { name: 'Oral', totalMarks: '', obtainedMarks: '' }
    ]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/users/assigned', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(response.data);
        } catch (error) {
            console.error('Error fetching students:', error);
            setMessage({ type: 'error', text: 'Failed to fetch students' });
        }
    };

    const handleSubjectChange = (index, field, value) => {
        const newSubjects = [...subjects];
        newSubjects[index][field] = value;
        setSubjects(newSubjects);
    };

    const addSubject = () => {
        setSubjects([...subjects, { name: '', totalMarks: '', obtainedMarks: '' }]);
    };

    const removeSubject = (index) => {
        const newSubjects = subjects.filter((_, i) => i !== index);
        setSubjects(newSubjects);
    };

    const calculatePercentage = () => {
        let total = 0;
        let obtained = 0;
        subjects.forEach(sub => {
            total += Number(sub.totalMarks) || 0;
            obtained += Number(sub.obtainedMarks) || 0;
        });
        if (total === 0) return 0;
        return ((obtained / total) * 100).toFixed(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const token = localStorage.getItem('token');
            const resultData = {
                studentId: selectedStudent,
                examSession: examSession,
                subjects: subjects.map(sub => ({
                    name: sub.name,
                    totalMarks: Number(sub.totalMarks),
                    obtainedMarks: Number(sub.obtainedMarks)
                }))
            };

            await axios.post('http://localhost:5000/api/results', resultData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessage({ type: 'success', text: 'Result created successfully!' });
            // Reset form partly
            setSelectedStudent('');
            setSubjects([
                { name: 'Fiqh', totalMarks: '', obtainedMarks: '' },
                { name: 'Oral', totalMarks: '', obtainedMarks: '' }
            ]);
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Error creating result' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-slate-800">Create Student Result</h2>

            {message.text && (
                <div className={`p-4 mb-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Select Student</label>
                        <select
                            value={selectedStudent}
                            onChange={(e) => setSelectedStudent(e.target.value)}
                            required
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- Select Student --</option>
                            {students.map(student => (
                                <option key={student.id} value={student.id}>
                                    {student.name} ({student.className}-{student.section})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Exam Session</label>
                        <input
                            type="text"
                            value={examSession}
                            onChange={(e) => setExamSession(e.target.value)}
                            placeholder="e.g. Mid Term 2024"
                            required
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-lg font-semibold text-slate-800">Subjects & Marks</label>
                        <button
                            type="button"
                            onClick={addSubject}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            + Add Subject
                        </button>
                    </div>

                    {subjects.map((subject, index) => (
                        <div key={index} className="flex flex-wrap md:flex-nowrap gap-4 mb-4 items-end bg-slate-50 p-4 rounded-lg">
                            <div className="flex-1 min-w-[150px]">
                                <label className="block text-xs text-slate-500 mb-1">Subject Name</label>
                                <input
                                    type="text"
                                    value={subject.name}
                                    onChange={(e) => handleSubjectChange(index, 'name', e.target.value)}
                                    placeholder="e.g. Fiqh"
                                    required
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                                />
                            </div>
                            <div className="w-24">
                                <label className="block text-xs text-slate-500 mb-1">Total</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={subject.totalMarks}
                                    onChange={(e) => handleSubjectChange(index, 'totalMarks', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                                />
                            </div>
                            <div className="w-24">
                                <label className="block text-xs text-slate-500 mb-1">Obtained</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={subject.obtainedMarks}
                                    onChange={(e) => handleSubjectChange(index, 'obtainedMarks', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                                />
                            </div>
                            <div className="w-8">
                                {subjects.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeSubject(index)}
                                        className="text-red-500 hover:text-red-700 p-2"
                                        title="Remove Subject"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                    <div className="text-lg font-semibold text-slate-800">
                        Total Percentage: <span className="text-blue-600">{calculatePercentage()}%</span>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Result'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddResult;
