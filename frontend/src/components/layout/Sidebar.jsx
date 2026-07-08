import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  IoChatbubblesOutline,
  IoChatbubbles,
  IoPeopleOutline,
  IoPeople,
  IoHomeOutline,
  IoHome,
  IoVideocamOutline,
  IoVideocam,
  IoNotificationsOutline,
  IoNotifications,
  IoSettingsOutline,
  IoSettings,
  IoPersonOutline,
  IoPerson,
  IoCloudUploadOutline,
  IoSearchOutline,
  IoShieldOutline,
  IoLogOutOutline
} from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const navItems = [
  { path: '/chats', label: 'Chats', icon: IoChatbubblesOutline, activeIcon: IoChatbubbles },
  { path: '/search', label: 'Search', icon: IoSearchOutline, activeIcon: IoSearchOutline },
  { path: '/videos', label: 'Videos', icon: IoVideocamOutline, activeIcon: IoVideocam },
  { path: '/upload-video', label: 'Upload Video', icon: IoCloudUploadOutline, activeIcon: IoCloudUploadOutline },
  { path: '/notifications', label: 'Alerts', icon: IoNotificationsOutline, activeIcon: IoNotifications },
  { path: '/profile', label: 'Profile', icon: IoPersonOutline, activeIcon: IoPerson },
  { path: '/settings', label: 'Settings', icon: IoSettingsOutline, activeIcon: IoSettings },
];

const bottomItems = [];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadCount();

    const handleNewNotification = () => {
      setUnreadCount((prev) => prev + 1);
    };

    window.addEventListener('new-notification', handleNewNotification);
    return () => {
      window.removeEventListener('new-notification', handleNewNotification);
    };
  }, []);

  useEffect(() => {
    if (location.pathname === '/notifications') {
      setUnreadCount(0);
    }
  }, [location.pathname]);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/notifications/unread-count');
      setUnreadCount(res.data.data || 0);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <aside className="hidden md:flex flex-col w-[72px] lg:w-[240px] bg-base-200 border-r border-base-300 h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-base-300">
        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
          <IoChatbubbles className="text-white text-xl" />
        </div>
        <span className="hidden lg:block text-lg font-bold text-gradient">ChatApp</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col py-4 px-2 gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          const Icon = isActive ? item.activeIcon : item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                ${isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-base-content/60 hover:text-base-content hover:bg-base-300/50'
                }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <div className="relative">
                <Icon className="text-xl min-w-[20px]" />
                {item.path === '/notifications' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-error rounded-full ring-2 ring-base-200" />
                )}
              </div>
              <span className="hidden lg:block text-sm font-medium flex-1">{item.label}</span>
              {item.path === '/notifications' && unreadCount > 0 && (
                <span className="hidden lg:inline-flex badge badge-error badge-sm text-[10px] text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}

        {/* Admin Link */}
        {user?.role === 'ADMIN' && (
          <NavLink
            to="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
              ${location.pathname === '/admin'
                ? 'bg-warning/10 text-warning'
                : 'text-base-content/60 hover:text-base-content hover:bg-base-300/50'
              }`}
          >
            <IoShieldOutline className="text-xl min-w-[20px]" />
            <span className="hidden lg:block text-sm font-medium">Admin</span>
          </NavLink>
        )}
      </nav>

      {/* Bottom Items */}
      <div className="flex flex-col py-4 px-2 gap-1 border-t border-base-300">
        {bottomItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = isActive ? item.activeIcon : item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
                ${isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-base-content/60 hover:text-base-content hover:bg-base-300/50'
                }`}
            >
              <Icon className="text-xl min-w-[20px]" />
              <span className="hidden lg:block text-sm font-medium">{item.label}</span>
            </NavLink>
          );
        })}
        
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-error hover:bg-error/10 w-full mt-2"
        >
          <IoLogOutOutline className="text-xl min-w-[20px]" />
          <span className="hidden lg:block text-sm font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
