import React, { useState, useEffect, useContext, useRef } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Send, User } from 'lucide-react';

const Chat = () => {
    const { user } = useContext(AuthContext);
    const [contacts, setContacts] = useState([]);
    const [selectedContact, setSelectedContact] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchContacts();
    }, []);

    useEffect(() => {
        if (selectedContact) {
            fetchMessages(selectedContact.id);
            const interval = setInterval(() => fetchMessages(selectedContact.id), 3000); // Poll every 3s
            return () => clearInterval(interval);
        }
    }, [selectedContact]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchContacts = async () => {
        try {
            const { data } = await api.get('/messages/contacts');
            setContacts(data);
        } catch (error) {
            console.error('Error fetching contacts');
        }
    };

    const fetchMessages = async (userId) => {
        try {
            const { data } = await api.get(`/messages/${userId}`);
            setMessages(data);
        } catch (error) {
            console.error('Error fetching messages');
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedContact) return;

        try {
            await api.post(`/messages/${selectedContact.id}`, { content: newMessage });
            setNewMessage('');
            fetchMessages(selectedContact.id);
        } catch (error) {
            console.error('Error sending message');
        }
    };

    return (
        <div className="flex h-[calc(100vh-100px)] gap-4">
            {/* Contacts Sidebar */}
            <div className="w-1/3 bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col">
                <div className="p-4 border-b bg-gray-50">
                    <h3 className="font-bold text-gray-700">Messages</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {contacts.map(contact => (
                        <div
                            key={contact.id}
                            onClick={() => setSelectedContact(contact)}
                            className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${selectedContact?.id === contact.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}
                        >
                            <div className="font-medium text-gray-800">{contact.name}</div>
                            <div className="text-xs text-gray-500 capitalize">{contact.role} {contact.className && `• ${contact.className}`}</div>
                        </div>
                    ))}
                    {contacts.length === 0 && <div className="p-4 text-center text-gray-400">No contacts found</div>}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border flex flex-col overflow-hidden">
                {selectedContact ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b bg-gray-50 flex items-center gap-3">
                            <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                                <User size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">{selectedContact.name}</h3>
                                <p className="text-xs text-gray-500 capitalize">{selectedContact.role}</p>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                            {messages.map(msg => {
                                const isMe = msg.senderId === user.id;
                                return (
                                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[70%] rounded-2xl px-4 py-2 shadow-sm ${isMe ? 'bg-blue-600 text-white' : 'bg-white text-gray-800 border'}`}>
                                            <p className="text-sm">{msg.content}</p>
                                            <span className={`text-[10px] block mt-1 ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-4 border-t bg-white flex gap-2">
                            <input
                                className="flex-1 border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                            />
                            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors">
                                <Send size={20} />
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                        <User size={48} className="mb-2 opacity-50" />
                        <p>Select a contact to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;
