import { motion } from 'framer-motion';
import { IoChatbubblesOutline, IoPeopleOutline, IoVideocamOutline, IoTrendingUpOutline } from 'react-icons/io5';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const stats = [
  { label: 'Messages', value: '—', icon: IoChatbubblesOutline, color: 'text-primary' },
  { label: 'Friends', value: '—', icon: IoPeopleOutline, color: 'text-info' },
  { label: 'Videos', value: '—', icon: IoVideocamOutline, color: 'text-warning' },
  { label: 'Online', value: '—', icon: IoTrendingUpOutline, color: 'text-success' },
];

const HomePage = () => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Welcome */}
      <motion.div
        className="rounded-2xl gradient-primary p-6 md:p-8 relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋
          </h1>
          <p className="text-white/70 text-sm md:text-base">
            {onlineUsers.length > 0 ? `${onlineUsers.length} friend(s) online` : 'Start a conversation or explore videos'}
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="bg-base-200 rounded-xl p-4 border border-base-300/50"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg bg-base-300/50 ${stat.color}`}>
                <stat.icon className="text-xl" />
              </div>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-base-content/50">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-base-200 rounded-xl p-6 border border-base-300/50">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'New Chat', href: '/chats', icon: '💬' },
            { label: 'Find Friends', href: '/friends', icon: '👥' },
            { label: 'Watch Videos', href: '/videos', icon: '🎬' },
            { label: 'Upload Video', href: '/upload-video', icon: '📤' },
          ].map((action) => (
            <a
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-base-300/30 hover:bg-base-300/60 transition-colors cursor-pointer"
            >
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium">{action.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
