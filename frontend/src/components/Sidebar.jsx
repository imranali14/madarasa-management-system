import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import {
    LayoutDashboard,
    Users,
    CalendarCheck,
    BookOpen,
    GraduationCap,
    LogOut,
    Home,
    Clock,
    Calendar,
    Megaphone,
    MessageSquare,
    Video
} from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
    const { user, logout } = useContext(AuthContext);

    if (!user) return null;

    const role = user.role;

    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['admin', 'teacher', 'student', 'parent'] },
        { name: 'Users', path: '/users', icon: Users, roles: ['admin'] },
        { name: 'Attendance', path: '/attendance', icon: Calendar, roles: ['admin', 'teacher', 'student', 'parent'] },
        { name: 'My Students', path: '/my-students', icon: Users, roles: ['teacher'] },
        { name: 'Add Result', path: '/teacher/add-result', icon: GraduationCap, roles: ['teacher'] },
        { name: 'Leaves', path: '/leaves', icon: Clock, roles: ['student', 'teacher', 'admin'] },
        { name: 'Results', path: '/results', icon: GraduationCap, roles: ['admin', 'teacher', 'student', 'parent'] },
        { name: 'Homework', path: '/homework', icon: BookOpen, roles: ['admin', 'teacher', 'student'] },
        { name: 'Announcements', path: '/announcements', icon: Megaphone, roles: ['admin', 'teacher', 'student', 'parent'] },
        { name: 'Chat', path: '/chat', icon: MessageSquare, roles: ['admin', 'teacher', 'student', 'parent'] },
        { name: 'Online Classes', path: '/online-classes', icon: Video, roles: ['student', 'teacher'] },
        { name: 'Manage Schedules', path: '/schedules', icon: Video, roles: ['admin'] },
    ];

    const filteredItems = navItems.filter(item => item.roles.includes(role));

    return (
        <div className="h-screen w-64 bg-slate-900 text-white flex flex-col fixed left-0 top-0 overflow-y-auto">
            <div className="p-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                    Madrasa OS
                </h1>
                <p className="text-sm text-slate-400 mt-2 capitalize">{role} Panel</p>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {filteredItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            clsx(
                                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                                isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            )
                        }
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-slate-300 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors"
                >
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
