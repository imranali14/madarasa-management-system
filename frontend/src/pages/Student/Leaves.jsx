import React, { useState, useEffect, useContext } from 'react';
import api from '../../api/axios';
import AuthContext from '../../context/AuthContext';
import { Plus, Check, X, Calendar } from 'lucide-react';

const Leaves = () => {
    const { user } = useContext(AuthContext);
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ reason: '', startDate: '', endDate: '' });

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const { data } = await api.get('/leaves');
            setLeaves(data);
        } catch (error) {
            console.error('Error fetching leaves', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        try {
            await api.post('/leaves', formData);
            setIsModalOpen(false);
            setFormData({ reason: '', startDate: '', endDate: '' });
            fetchLeaves();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to apply');
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await api.put(`/leaves/${id}`, { status });
            fetchLeaves();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Leave Applications</h2>
                    <p className="text-sm text-gray-500">Manage and track leave requests</p>
                </div>
                {user.role === 'student' && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-colors"
                    >
                        <Plus size={18} /> Apply for Leave
                    </button>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-800">New Leave Application</h3>
                            <button onClick={() => setIsModalOpen(false)}><X size={20} className="text-gray-400 hover:text-red-500" /></button>
                        </div>
                        <form onSubmit={handleApply} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Leave</label>
                                <textarea required rows="3" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })} placeholder="e.g. Sick leave, Family event..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                    <input required type="date" className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                    <input required type="date" className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} />
                                </div>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-lg">Submit Application</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Student</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Reason</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Duration</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                            {(user.role === 'teacher' || user.role === 'admin') && <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan="5" className="text-center py-8 text-gray-500">Loading...</td></tr>
                        ) : leaves.length === 0 ? (
                            <tr><td colSpan="5" className="text-center py-8 text-gray-500">No leave records found</td></tr>
                        ) : (
                            leaves.map(leave => (
                                <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900">{leave.student?.name || 'Unknown'}</div>
                                        <div className="text-xs text-gray-500">{leave.student?.className} ({leave.student?.section})</div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{leave.reason}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <Calendar size={14} />
                                            <span>{leave.startDate} <span className="text-gray-400">to</span> {leave.endDate}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize inline-flex items-center gap-1
                                            ${leave.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                leave.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {leave.status === 'approved' && <Check size={12} />}
                                            {leave.status === 'rejected' && <X size={12} />}
                                            {leave.status}
                                        </span>
                                    </td>
                                    {(user.role === 'teacher' || user.role === 'admin') && (
                                        <td className="px-6 py-4 text-right space-x-2">
                                            {leave.status === 'pending' && (
                                                <>
                                                    <button onClick={() => handleStatusUpdate(leave.id, 'approved')} className="text-green-600 hover:text-green-700 hover:bg-green-50 p-2 rounded-full transition-colors" title="Approve">
                                                        <Check size={18} />
                                                    </button>
                                                    <button onClick={() => handleStatusUpdate(leave.id, 'rejected')} className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-full transition-colors" title="Reject">
                                                        <X size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Leaves;
