import { motion } from 'framer-motion';
import { IoPeopleOutline, IoVideocamOutline, IoChatbubblesOutline, IoTrendingUpOutline, IoShieldOutline } from 'react-icons/io5';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const adminStats = [
  { label: 'Total Users', value: '—', icon: IoPeopleOutline, color: 'bg-primary/10 text-primary' },
  { label: 'Videos Uploaded', value: '—', icon: IoVideocamOutline, color: 'bg-warning/10 text-warning' },
  { label: 'Messages Sent', value: '—', icon: IoChatbubblesOutline, color: 'bg-info/10 text-info' },
  { label: 'Active Users', value: '—', icon: IoTrendingUpOutline, color: 'bg-success/10 text-success' },
];

const AdminDashboardPage = () => {
  const { user } = useAuth();

  // Only admin can access
  if (user?.role !== 'ADMIN') {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-warning/10">
          <IoShieldOutline className="text-warning text-2xl" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-base-content/50">Manage users, videos, and platform analytics</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {adminStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="bg-base-200 rounded-xl p-4 border border-base-300/50"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className={`p-2 rounded-lg ${stat.color} inline-flex mb-3`}>
              <stat.icon className="text-xl" />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-base-content/50">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-base-200 rounded-xl p-6 border border-base-300/50">
        <h2 className="text-lg font-semibold mb-4">Recent Reports</h2>
        <p className="text-base-content/40 text-sm">No reports yet</p>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
