import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Plus, ChevronDown, ChevronUp, FileText, Paperclip } from 'lucide-react';

const Homework = () => {
    const { user } = useContext(AuthContext);
    const [homeworkList, setHomeworkList] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Create Form State
    const [formData, setFormData] = useState({ title: '', description: '', dueDate: '', targetClass: '' });
    const [file, setFile] = useState(null);

    // Student Submission State
    const [submissionContent, setSubmissionContent] = useState('');
    const [selectedHomeworkId, setSelectedHomeworkId] = useState(null);

    // Teacher Grading State
    const [submissions, setSubmissions] = useState([]);
    const [viewSubmissionsId, setViewSubmissionsId] = useState(null);

    useEffect(() => {
        fetchHomework();
    }, []);

    const fetchHomework = async () => {
        try {
            const { data } = await api.get('/homework');
            setHomeworkList(data);
        } catch (error) {
            console.error('Error fetching homework');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('dueDate', formData.dueDate);
        data.append('targetClass', formData.targetClass);
        if (file) {
            data.append('attachment', file);
        }

        try {
            await api.post('/homework', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setIsModalOpen(false);
            setFormData({ title: '', description: '', dueDate: '', targetClass: '' });
            setFile(null);
            fetchHomework();
        } catch (error) {
            alert('Failed to create homework');
        }
    };

    const handleSubmitHomework = async (homeworkId) => {
        try {
            await api.post(`/homework/${homeworkId}/submit`, { content: submissionContent });
            alert('Submitted successfully');
            setSubmissionContent('');
            setSelectedHomeworkId(null);
        } catch (error) {
            alert('Failed to submit');
        }
    };

    const fetchSubmissions = async (homeworkId) => {
        if (viewSubmissionsId === homeworkId) {
            setViewSubmissionsId(null);
            return;
        }
        try {
            const { data } = await api.get(`/homework/${homeworkId}/submissions`);
            setSubmissions(data);
            setViewSubmissionsId(homeworkId);
        } catch (error) {
            console.error('Error fetching submissions');
        }
    };

    const handleGrade = async (submissionId, grade, remarks) => {
        try {
            await api.put(`/homework/submissions/${submissionId}`, { grade, remarks });
            setSubmissions(submissions.map(sub => sub.id === submissionId ? { ...sub, grade, remarks, status: 'graded' } : sub));
        } catch (error) {
            alert('Failed to grade');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Homework Assignments</h2>
                {(user.role === 'teacher' || user.role === 'admin') && (
                    <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <Plus size={18} /> Assign Homework
                    </button>
                )}
            </div>

            {/* Create Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-md">
                        <h3 className="text-lg font-bold mb-4">Assign New Homework</h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input required placeholder="Title" className="w-full border rounded p-2" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            <textarea placeholder="Description" className="w-full border rounded p-2" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            <input required type="date" className="w-full border rounded p-2" value={formData.dueDate} onChange={e => setFormData({ ...formData, dueDate: e.target.value })} />
                            <input required placeholder="Target Class" className="w-full border rounded p-2" value={formData.targetClass} onChange={e => setFormData({ ...formData, targetClass: e.target.value })} />

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Attachment (PDF/Image)</label>
                                <input type="file" onChange={e => setFile(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                            </div>

                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Assign</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid gap-6">
                {homeworkList.map(hw => (
                    <div key={hw.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">{hw.title}</h3>
                                    <p className="text-sm text-gray-500">Teacher: {hw.teacher?.name} • Due: {hw.dueDate}</p>
                                    <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded mt-2">Class: {hw.targetClass}</span>
                                </div>
                                {(user.role === 'teacher' || user.role === 'admin') && (
                                    <button
                                        onClick={() => fetchSubmissions(hw.id)}
                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                                    >
                                        Submissions {viewSubmissionsId === hw.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </button>
                                )}
                            </div>
                            <p className="text-gray-700 mb-6">{hw.description}</p>

                            {hw.attachmentUrl && (
                                <a href={`http://localhost:5000${hw.attachmentUrl}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg text-blue-600 hover:bg-gray-100 mb-4 transition-colors">
                                    <Paperclip size={16} />
                                    Download Attachment
                                </a>
                            )}

                            {/* Student Submit Area */}
                            {user.role === 'student' && (
                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    {selectedHomeworkId === hw.id ? (
                                        <div className="space-y-3">
                                            <textarea
                                                className="w-full border p-2 rounded"
                                                placeholder="Type your answer or paste link..."
                                                value={submissionContent}
                                                onChange={(e) => setSubmissionContent(e.target.value)}
                                            />
                                            <div className="flex gap-2">
                                                <button onClick={() => handleSubmitHomework(hw.id)} className="bg-green-600 text-white px-4 py-2 rounded text-sm">Submit</button>
                                                <button onClick={() => setSelectedHomeworkId(null)} className="text-gray-500 px-4 py-2 text-sm">Cancel</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button onClick={() => setSelectedHomeworkId(hw.id)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                                            Submit Answer
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Teacher Grade Area */}
                            {viewSubmissionsId === hw.id && (
                                <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                                    <h4 className="font-bold text-gray-700 mb-3">Student Submissions</h4>
                                    {submissions.length === 0 ? <p className="text-gray-500 text-sm">No submissions yet.</p> : (
                                        <div className="space-y-4">
                                            {submissions.map(sub => (
                                                <div key={sub.id} className="bg-white p-4 rounded border">
                                                    <div className="flex justify-between mb-2">
                                                        <span className="font-semibold">{sub.student?.name}</span>
                                                        <span className="text-xs text-gray-500">{new Date(sub.submittedAt).toLocaleDateString()}</span>
                                                    </div>
                                                    <p className="bg-gray-50 p-2 rounded text-sm text-gray-800 mb-2">{sub.content}</p>

                                                    <div className="flex gap-2 items-center mt-3">
                                                        <input
                                                            placeholder="Grade (e.g. A)"
                                                            className="border rounded px-2 py-1 w-24 text-sm"
                                                            defaultValue={sub.grade}
                                                            onBlur={(e) => handleGrade(sub.id, e.target.value, sub.remarks)}
                                                        />
                                                        <input
                                                            placeholder="Remarks"
                                                            className="border rounded px-2 py-1 flex-1 text-sm"
                                                            defaultValue={sub.remarks}
                                                            onBlur={(e) => handleGrade(sub.id, sub.grade, e.target.value)}
                                                        />
                                                        <span className={`text-xs px-2 py-1 rounded ${sub.status === 'graded' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                            {sub.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Homework;
