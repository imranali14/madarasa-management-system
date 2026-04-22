import React, { useState } from 'react';
import api from '../api/axios';
import { Video } from 'lucide-react';

const JoinClass = () => {
    const [loading, setLoading] = useState(false);

    const handleJoin = async () => {
        setLoading(true);
        try {
            const { data } = await api.post('/attendance/join');
            if (data.meetingLink) {
                // Open Zoom link in new tab
                window.open(data.meetingLink, '_blank');
                // alert('Attendance marked! Joining class...');
            } else {
                alert('No meeting link found for your class teacher.');
            }
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Failed to join class';
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleJoin}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl shadow-lg transition-transform active:scale-95 disabled:opacity-70 font-semibold text-lg"
        >
            <Video size={24} />
            {loading ? 'Joining...' : 'Join Class Now'}
        </button>
    );
};

export default JoinClass;
