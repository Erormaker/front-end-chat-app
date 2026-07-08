import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoNotificationsOffOutline, IoCheckmarkCircleOutline, IoTrashOutline } from 'react-icons/io5';
import api from '../api/axios';
import toast from 'react-hot-toast';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      // API returns Page<Notification>, we extract content element
      setNotifications(res.data.data.content || []);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
      toast.error('Could not load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Listen to real-time notification events from WebSocket custom event
    const handleNewNotification = (e) => {
      // Prepend the new notification to the active list
      setNotifications((prev) => [e.detail, ...prev]);
    };

    window.addEventListener('new-notification', handleNewNotification);
    return () => {
      window.removeEventListener('new-notification', handleNewNotification);
    };
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleAcceptRequest = async (requestId, notificationId) => {
    try {
      await api.post(`/friends/accept/${requestId}`);
      toast.success('Friend request accepted!');
      // Mark notification as read
      await handleMarkAsRead(notificationId);
      // Remove or update notification status in UI
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    } catch (error) {
      console.error(error);
      toast.error('Failed to accept request');
    }
  };

  const handleRejectRequest = async (requestId, notificationId) => {
    try {
      await api.post(`/friends/reject/${requestId}`);
      toast.success('Friend request rejected');
      // Mark notification as read
      await handleMarkAsRead(notificationId);
      // Remove or update notification status in UI
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    } catch (error) {
      console.error(error);
      toast.error('Failed to reject request');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          Notifications
          {notifications.filter((n) => !n.read).length > 0 && (
            <span className="badge badge-sm badge-primary">
              {notifications.filter((n) => !n.read).length} new
            </span>
          )}
        </h1>
        {notifications.length > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="btn btn-ghost btn-sm text-primary hover:bg-primary/10 rounded-lg"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="min-h-[300px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : notifications.length > 0 ? (
          <div className="space-y-3">
            <AnimatePresence>
              {notifications.filter(n => n.type !== 'FRIEND_REQUEST').map((notification) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border transition-all ${
                    notification.read
                      ? 'bg-base-100/50 border-base-200 opacity-75'
                      : 'bg-base-100 border-primary/20 shadow-sm relative overflow-hidden'
                  }`}
                  onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                >
                  {!notification.read && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                  )}

                  <div className="flex items-start gap-3">
                    <div className="avatar mt-1">
                      <div className="w-10 h-10 rounded-full">
                        <img
                          src={
                            notification.fromUser?.profilePicture ||
                            `https://ui-avatars.com/api/?name=${
                              notification.fromUser?.name || 'System'
                            }&background=random`
                          }
                          alt={notification.fromUser?.name || 'System'}
                        />
                      </div>
                    </div>
                    <div>
                      <p className="text-[15px] font-medium text-base-content leading-snug">
                        {notification.message}
                      </p>
                      <span className="text-xs text-base-content/40 mt-1 block">
                        {formatDate(notification.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Inline Action Buttons for Friend Requests */}
                  {notification.type === 'FRIEND_REQUEST' && (
                    <div className="flex gap-2 mt-3 sm:mt-0 sm:ml-4 self-end sm:self-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAcceptRequest(notification.referenceId, notification.id);
                        }}
                        className="btn btn-sm btn-primary rounded-xl px-4"
                      >
                        Accept
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRejectRequest(notification.referenceId, notification.id);
                        }}
                        className="btn btn-sm btn-ghost text-error hover:bg-error/10 rounded-xl px-4"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            className="flex flex-col items-center justify-center py-20 text-base-content/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <IoNotificationsOffOutline className="text-5xl mb-3 opacity-50" />
            <p className="font-medium text-lg text-base-content/60">No notifications yet</p>
            <p className="text-sm mt-1">You're all caught up!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
