import { useState, useEffect } from 'react';
import { useNavigate, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoSearchOutline,
  IoSunnyOutline,
  IoMoonOutline,
  IoMenuOutline,
  IoCloseOutline,
  IoLogOutOutline,
  IoChatbubblesOutline,
  IoHomeOutline,
  IoPeopleOutline,
  IoVideocamOutline,
  IoNotificationsOutline,
  IoPersonOutline,
  IoSettingsOutline,
  IoCloudUploadOutline,
} from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../api/axios';

const mobileNavItems = [
  { path: '/chats', label: 'Chats', icon: IoChatbubblesOutline },
  { path: '/search', label: 'Search', icon: IoSearchOutline },
  { path: '/videos', label: 'Videos', icon: IoVideocamOutline },
  { path: '/upload-video', label: 'Upload Video', icon: IoCloudUploadOutline },
  { path: '/notifications', label: 'Alerts', icon: IoNotificationsOutline },
  { path: '/profile', label: 'Profile', icon: IoPersonOutline },
  { path: '/settings', label: 'Settings', icon: IoSettingsOutline },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/chats')) return 'Chats';
    if (path.startsWith('/friends')) return 'Friends';
    if (path.startsWith('/videos')) return 'Videos';
    if (path.startsWith('/profile')) return 'Profile';
    if (path.startsWith('/settings')) return 'Settings';
    if (path.startsWith('/notifications')) return 'Notifications';
    if (path.startsWith('/search')) return 'Search';
    if (path.startsWith('/upload-video')) return 'Upload Video';
    if (path.startsWith('/admin')) return 'Admin Dashboard';
    return 'Home';
  };

  return (
    <>
      <header className="flex items-center justify-between px-4 md:px-6 py-3 bg-base-200 border-b border-base-300">
        {/* Mobile menu button */}
        <button
          className="md:hidden btn btn-ghost btn-sm btn-circle"
          onClick={() => setMobileMenuOpen(true)}
        >
          <IoMenuOutline className="text-xl" />
        </button>

        {/* Page Title */}
        <h1 className="text-lg font-semibold">{getPageTitle()}</h1>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button
            className="btn btn-ghost btn-sm btn-circle"
            onClick={() => navigate('/search')}
          >
            <IoSearchOutline className="text-lg" />
          </button>

          {/* Theme toggle */}
          <button
            className="btn btn-ghost btn-sm btn-circle"
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <IoSunnyOutline className="text-lg text-yellow-400" />
            ) : (
              <IoMoonOutline className="text-lg" />
            )}
          </button>

          {/* User avatar */}
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
              <div className="w-8 rounded-full ring ring-primary ring-offset-base-100 ring-offset-1">
                <img
                  src={user?.profilePicture || `https://ui-avatars.com/api/?name=${user?.name || 'U'}&background=00a884&color=fff`}
                  alt={user?.name}
                />
              </div>
            </div>
            <ul tabIndex={0} className="dropdown-content menu menu-sm z-50 mt-3 w-52 bg-base-200 rounded-xl shadow-lg border border-base-300 p-2">
              <li className="px-3 py-2 border-b border-base-300 mb-1">
                <div className="flex flex-col">
                  <span className="font-semibold text-sm">{user?.name}</span>
                  <span className="text-xs text-base-content/50">@{user?.username}</span>
                </div>
              </li>
              <li><a onClick={() => navigate('/profile')}>Profile</a></li>
              <li><a onClick={() => navigate('/settings')}>Settings</a></li>
              <li>
                <a onClick={logout} className="text-error">
                  <IoLogOutOutline className="text-lg" /> Logout
                </a>
              </li>
            </ul>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-base-200 z-50 md:hidden flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-base-300">
                <span className="text-lg font-bold text-gradient">ChatApp</span>
                <button
                  className="btn btn-ghost btn-sm btn-circle"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <IoCloseOutline className="text-xl" />
                </button>
              </div>

              <nav className="flex-1 flex flex-col p-3 gap-1">
                {mobileNavItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all
                      ${location.pathname.startsWith(item.path)
                        ? 'bg-primary/10 text-primary'
                        : 'text-base-content/70 hover:bg-base-300/50'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <item.icon className="text-xl" />
                        {item.path === '/notifications' && unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-error rounded-full ring-2 ring-base-200" />
                        )}
                      </div>
                      <span className="font-medium">{item.label}</span>
                    </div>
                    {item.path === '/notifications' && unreadCount > 0 && (
                      <span className="badge badge-error badge-sm text-[10px] text-white">
                        {unreadCount}
                      </span>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="p-3 border-t border-base-300">
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-error hover:bg-error/10 w-full transition-all"
                >
                  <IoLogOutOutline className="text-xl" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
