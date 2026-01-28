import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setUser } from '@/store/slices/auth/userSlice';
import { HiUser, HiMail, HiPhone, HiBriefcase, HiClock, HiShoppingCart, HiUsers, HiTrendingUp, HiCog, HiLogout, HiPencil, HiChevronLeft, HiChevronRight } from 'react-icons/hi';

const Calendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const events = [
        { date: 15, title: 'Team Meeting', time: '10:00 AM', color: 'blue' },
        { date: 18, title: 'Product Launch', time: '2:00 PM', color: 'green' },
        { date: 22, title: 'Client Call', time: '11:30 AM', color: 'purple' },
        { date: 25, title: 'Review Session', time: '3:00 PM', color: 'orange' },
    ];

    const daysInMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0
    ).getDate();

    const firstDayOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
    ).getDay();

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    };

    const hasEvent = (day) => {
        return events.find(event => event.date === day);
    };

    const isToday = (day) => {
        const today = new Date();
        return day === today.getDate() &&
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getFullYear() === today.getFullYear();
    };

    const getEventColor = (color) => {
        const colors = {
            blue: 'bg-blue-500',
            green: 'bg-green-500',
            purple: 'bg-purple-500',
            orange: 'bg-orange-500'
        };
        return colors[color] || 'bg-gray-500';
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h4 className="text-base sm:text-lg font-bold text-gray-900">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h4>
                <div className="flex gap-2">
                    <button
                        onClick={previousMonth}
                        className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <HiChevronLeft className="text-gray-600 text-lg sm:text-xl" />
                    </button>
                    <button
                        onClick={nextMonth}
                        className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <HiChevronRight className="text-gray-600 text-lg sm:text-xl" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
                {dayNames.map(day => (
                    <div key={day} className="text-center text-xs sm:text-sm font-semibold text-gray-600 py-1 sm:py-2">
                        <span className="hidden sm:inline">{day}</span>
                        <span className="sm:hidden">{day.substring(0, 1)}</span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {Array.from({ length: firstDayOfMonth }).map((_, index) => (
                    <div key={`empty-${index}`} className="aspect-square" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, index) => {
                    const day = index + 1;
                    const event = hasEvent(day);
                    const today = isToday(day);
                    return (
                        <button
                            key={day}
                            onClick={() => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                            className={`aspect-square flex flex-col items-center justify-center rounded-lg text-xs sm:text-sm transition-all relative
                                ${today ? 'bg-blue-500 text-white font-bold' : 'hover:bg-gray-100'}
                                ${event ? 'font-semibold' : ''}
                            `}
                        >
                            <span>{day}</span>
                            {event && (
                                <div className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${getEventColor(event.color)} absolute bottom-1`} />
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
                <h5 className="font-semibold text-sm sm:text-base text-gray-900">Upcoming Events</h5>
                {events.slice(0, 3).map((event, idx) => (
                    <div key={idx} className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${getEventColor(event.color)} mt-1 sm:mt-1.5 flex-shrink-0`} />
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs sm:text-sm text-gray-900 break-words">{event.title}</p>
                            <p className="text-xs text-gray-600">
                                {monthNames[currentDate.getMonth()]} {event.date}, {event.time}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AdminProfileDashboard = () => {
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user);
    
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        userName: user?.userName || '',
        email: user?.email || '',
        phone: '+216 98 765 432',
        avatar: user?.avatar || ''
    });

    const stats = [
        { icon: HiShoppingCart, label: 'Total Products', value: '1,234', change: '+12%', color: 'blue' },
        { icon: HiUsers, label: 'Total Users', value: '856', change: '+8%', color: 'green' },
        { icon: HiTrendingUp, label: 'Revenue', value: '$45.2K', change: '+23%', color: 'purple' },
        { icon: HiClock, label: 'Pending Orders', value: '23', change: '-5%', color: 'orange' }
    ];

    const recentActivities = [
        { action: 'Added new product', item: 'iPhone 15 Pro', time: '2 hours ago', type: 'success' },
        { action: 'Updated user role', item: 'John Doe', time: '5 hours ago', type: 'info' },
        { action: 'Deleted product', item: 'Old Model XYZ', time: '1 day ago', type: 'danger' },
        { action: 'Created new category', item: 'Smart Watches', time: '2 days ago', type: 'success' },
        { action: 'Modified pricing', item: 'Summer Sale Items', time: '3 days ago', type: 'warning' }
    ];

    const quickActions = [
        { icon: HiShoppingCart, label: 'Add Product', color: 'bg-blue-500' },
        { icon: HiUsers, label: 'Manage Users', color: 'bg-green-500' },
        { icon: HiCog, label: 'Settings', color: 'bg-purple-500' },
        { icon: HiTrendingUp, label: 'Reports', color: 'bg-orange-500' }
    ];

    const handleEdit = () => {
        if (isEditing) {
            setFormData({
                userName: user?.userName || '',
                email: user?.email || '',
                phone: formData.phone,
                avatar: user?.avatar || ''
            });
        }
        setIsEditing(!isEditing);
    };

    const handleSave = () => {
        dispatch(setUser({
            userName: formData.userName,
            email: formData.email,
            avatar: formData.avatar,
            authority: user?.authority || []
        }));
        setIsEditing(false);
        alert('Profile updated successfully! ✅');
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const getRoleName = (authority) => {
        if (!authority || authority.length === 0) return 'User';
        const role = authority[0];
        if (role === 'admin') return 'System Administrator';
        if (role === 'user') return 'User';
        return role.charAt(0).toUpperCase() + role.slice(1);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Profile</h1>
                        <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your account and view dashboard statistics</p>
                    </div>
                    <button className="flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-red-600 hover:bg-red-700 text-white text-sm sm:text-base font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg w-full sm:w-auto justify-center">
                        <HiLogout className="text-lg sm:text-xl" />
                        Logout
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                    <div className="lg:col-span-1 space-y-4 md:space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                            <div className="text-center mb-4 md:mb-6">
                                {user?.avatar ? (
                                    <img 
                                        src={user.avatar} 
                                        alt="Profile" 
                                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto mb-3 md:mb-4 object-cover border-4 border-blue-100"
                                    />
                                ) : (
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-3 md:mb-4 flex items-center justify-center text-white text-2xl sm:text-3xl font-bold">
                                        {getInitials(user?.userName)}
                                    </div>
                                )}
                                <button 
                                    onClick={handleEdit}
                                    className="text-blue-600 hover:text-blue-700 text-xs sm:text-sm font-semibold flex items-center gap-1 mx-auto"
                                >
                                    <HiPencil />
                                    {isEditing ? 'Cancel' : 'Edit Profile'}
                                </button>
                            </div>

                            <div className="space-y-3 md:space-y-4">
                                <div>
                                    <label className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mb-1">
                                        <HiUser className="text-gray-400" />
                                        Full Name
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="userName"
                                            value={formData.userName}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    ) : (
                                        <p className="font-semibold text-sm sm:text-base text-gray-900 break-words">{user?.userName || 'Not set'}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mb-1">
                                        <HiMail className="text-gray-400" />
                                        Email
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    ) : (
                                        <p className="font-semibold text-sm sm:text-base text-gray-900 break-all">{user?.email || 'Not set'}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mb-1">
                                        <HiPhone className="text-gray-400" />
                                        Phone
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    ) : (
                                        <p className="font-semibold text-sm sm:text-base text-gray-900">{formData.phone}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mb-1">
                                        <HiBriefcase className="text-gray-400" />
                                        Role
                                    </label>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-semibold text-sm sm:text-base text-gray-900">{getRoleName(user?.authority)}</p>
                                        {user?.authority?.includes('admin') && (
                                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded">
                                                Admin
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mb-1">
                                        <HiClock className="text-gray-400" />
                                        Member Since
                                    </label>
                                    <p className="font-semibold text-sm sm:text-base text-gray-900">January 2023</p>
                                </div>
                            </div>

                            {isEditing && (
                                <button
                                    onClick={handleSave}
                                    className="w-full mt-4 md:mt-6 bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base font-semibold py-2.5 md:py-3 rounded-lg transition-colors"
                                >
                                    Save Changes
                                </button>
                            )}
                        </div>

                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                            <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-3 md:mb-4">Quick Actions</h3>
                            <div className="grid grid-cols-2 gap-2 md:gap-3">
                                {quickActions.map((action, idx) => (
                                    <button
                                        key={idx}
                                        className="flex flex-col items-center gap-1.5 md:gap-2 p-3 md:p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all"
                                    >
                                        <div className={`${action.color} w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-white`}>
                                            <action.icon className="text-lg md:text-xl" />
                                        </div>
                                        <span className="text-xs font-semibold text-gray-700 text-center">{action.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-2 space-y-4 md:space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                            {stats.map((stat, idx) => (
                                <div key={idx} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                                    <div className="flex items-center justify-between mb-3 md:mb-4">
                                        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg bg-${stat.color}-100 flex items-center justify-center`}>
                                            <stat.icon className={`text-xl md:text-2xl text-${stat.color}-600`} />
                                        </div>
                                        <span className={`text-xs sm:text-sm font-semibold ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                                            {stat.change}
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-gray-600 mb-1">{stat.label}</p>
                                    <p className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                            <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-3 md:mb-4">Recent Activity</h3>
                            <div className="space-y-3 md:space-y-4">
                                {recentActivities.map((activity, idx) => (
                                    <div key={idx} className="flex items-start gap-3 md:gap-4 pb-3 md:pb-4 border-b border-gray-100 last:border-0">
                                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                                            activity.type === 'success' ? 'bg-green-500' :
                                            activity.type === 'danger' ? 'bg-red-500' :
                                            activity.type === 'warning' ? 'bg-yellow-500' :
                                            'bg-blue-500'
                                        }`} />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm sm:text-base text-gray-900 break-words">{activity.action}</p>
                                            <p className="text-xs sm:text-sm text-gray-600 break-words">{activity.item}</p>
                                            <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
                            <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-3 md:mb-4">Calendar & Events</h3>
                            <Calendar />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProfileDashboard;