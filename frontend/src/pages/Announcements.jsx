import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Megaphone, Plus, Trash2, User } from 'lucide-react';

const Announcements = () => {
    const { user } = useContext(AuthContext);
    const [announcements, setAnnouncements] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ title: '', content: '', audience: 'all' });

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const { data } = await api.get('/announcements');
            setAnnouncements(data);
        } catch (error) {
            console.error('Error fetching announcements');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/announcements', formData);
            setIsModalOpen(false);
            setFormData({ title: '', content: '', audience: 'all' });
            fetchAnnouncements();
        } catch (error) {
            alert('Failed to post announcement');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this announcement?')) {
            try {
                await api.delete(`/announcements/${id}`);
                fetchAnnouncements();
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Announcements Board</h2>
                {(user.role === 'admin' || user.role === 'teacher') && (
                    <button onClick={() => setIsModalOpen(true)} className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md hover:bg-purple-700 transition">
                        <Plus size={18} /> New Announcement
                    </button>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-md">
                        <h3 className="text-lg font-bold mb-4">Post Announcement</h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input required placeholder="Title" className="w-full border rounded p-2" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            <textarea required placeholder="Content" rows="4" className="w-full border rounded p-2" value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} />

                            {user.role === 'admin' && (
                                <div>
                                    <label className="block text-sm text-gray-600 mb-1">Audience</label>
                                    <select className="w-full border rounded p-2" value={formData.audience} onChange={e => setFormData({ ...formData, audience: e.target.value })}>
                                        <option value="all">Everyone</option>
                                        <option value="teachers">Teachers Only</option>
                                        <option value="students">Students Only</option>
                                        <option value="parents">Parents Only</option>
                                        <option value="students_teachers">Students & Teachers</option>
                                    </select>
                                </div>
                            )}

                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded">Post</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid gap-6">
                {announcements.length === 0 ? <p className="text-gray-500 text-center py-10">No announcements yet.</p> : (
                    announcements.map(ann => (
                        <div key={ann.id} className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-purple-500">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <Megaphone size={20} className="text-purple-500" />
                                        {ann.title}
                                    </h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <User size={14} />
                                        <span>{ann.author?.name} ({ann.author?.role})</span>
                                        <span>•</span>
                                        <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                {user.role === 'admin' && (
                                    <button onClick={() => handleDelete(ann.id)} className="text-gray-400 hover:text-red-500 transition">
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>
                            <div className="mt-4 text-gray-700 whitespace-pre-line">
                                {ann.content}
                            </div>
                            <div className="mt-4 pt-3 border-t flex justify-end">
                                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded capitalize">Audience: {ann.audience}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Announcements;
