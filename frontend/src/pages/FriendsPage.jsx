import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IoSearchOutline, IoPersonAddOutline, IoCheckmarkOutline, IoCloseOutline, IoTrashOutline } from 'react-icons/io5';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const tabs = ['All Friends', 'Requests', 'Sent', 'Blocked'];

const FriendsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All Friends');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'All Friends') {
        const res = await api.get('/friends');
        setFriends(res.data.data);
      } else if (activeTab === 'Requests') {
        const res = await api.get('/friends/requests');
        setRequests(res.data.data);
      } else if (activeTab === 'Sent') {
        const res = await api.get('/friends/sent');
        setSentRequests(res.data.data);
      } else if (activeTab === 'Blocked') {
        const res = await api.get('/friends/blocked');
        setBlockedUsers(res.data.data);
      }
    } catch (error) {
      console.error(error);
      toast.error(`Failed to load ${activeTab}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      await api.post(`/friends/accept/${requestId}`);
      toast.success('Friend request accepted!');
      setRequests((prev) => prev.filter(r => r.id !== requestId));
    } catch (error) {
      toast.error('Failed to accept request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await api.post(`/friends/reject/${requestId}`);
      toast.success('Friend request rejected');
      setRequests((prev) => prev.filter(r => r.id !== requestId));
    } catch (error) {
      toast.error('Failed to reject request');
    }
  };

  const handleRemoveFriend = async (friendId) => {
    try {
      await api.delete(`/friends/${friendId}`);
      toast.success('Friend removed');
      setFriends((prev) => prev.filter(f => f.id !== friendId));
    } catch (error) {
      toast.error('Failed to remove friend');
    }
  };

  const handleStartChat = async (friendId) => {
    try {
      const res = await api.post(`/chats/private/${friendId}`);
      const chat = res.data.data;
      navigate(`/chats?activeChatId=${chat.id}`);
    } catch (error) {
      toast.error('Failed to start chat');
    }
  };

  const handleCancelRequest = async (requestId) => {
    try {
      await api.delete(`/friends/request/${requestId}`);
      toast.success('Friend request cancelled');
      setSentRequests((prev) => prev.filter(r => r.id !== requestId));
    } catch (error) {
      toast.error('Failed to cancel request');
    }
  };

  const constructAvatarURL = (name) => {
    return `https://ui-avatars.com/api/?name=${name}&background=random`;
  }

  // Filter based on search query
  const displayItems = () => {
    const q = searchQuery.toLowerCase();
    switch (activeTab) {
      case 'All Friends': return friends.filter(f => f.name.toLowerCase().includes(q) || f.username.toLowerCase().includes(q));
      case 'Requests': return requests.filter(r => r.sender.name.toLowerCase().includes(q) || r.sender.username.toLowerCase().includes(q));
      case 'Sent': return sentRequests.filter(r => r.receiver.name.toLowerCase().includes(q) || r.receiver.username.toLowerCase().includes(q));
      case 'Blocked': return blockedUsers.filter(b => b.name.toLowerCase().includes(q) || b.username.toLowerCase().includes(q));
      default: return [];
    }
  };

  const items = displayItems();

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Friends</h1>
        <div className="relative w-full sm:w-72">
          <IoSearchOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            type="text"
            placeholder="Search within tab..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input input-bordered w-full pl-9 input-sm rounded-lg"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-base-200 rounded-xl p-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setSearchQuery(''); }}
            className={`flex-1 min-w-24 py-2 px-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === tab ? 'bg-primary text-white shadow-md' : 'text-base-content/60 hover:text-base-content hover:bg-base-300/50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="min-h-[300px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {items.map((item) => {
                const targetUser = activeTab === 'Requests' ? item.sender : activeTab === 'Sent' ? item.receiver : item;
                
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex items-center justify-between p-4 bg-base-100 border border-base-200 rounded-2xl shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        <div className="w-12 h-12 rounded-full">
                          <img src={targetUser.profilePicture || constructAvatarURL(targetUser.name)} alt={targetUser.name} />
                        </div>
                      </div>
                      <div>
                        <h3 className="font-bold text-[15px] line-clamp-1">{targetUser.name}</h3>
                        <p className="text-xs text-base-content/60 line-clamp-1">@{targetUser.username}</p>
                      </div>
                    </div>
                    
                    {/* Action Buttons based on Tab */}
                    {activeTab === 'Requests' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleAcceptRequest(item.id)} className="btn btn-sm btn-circle btn-primary">
                          <IoCheckmarkOutline className="text-lg" />
                        </button>
                        <button onClick={() => handleRejectRequest(item.id)} className="btn btn-sm btn-circle btn-ghost text-error">
                          <IoCloseOutline className="text-lg" />
                        </button>
                      </div>
                    )}
                    
                    {activeTab === 'All Friends' && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleStartChat(targetUser.id)}
                          className="btn btn-sm btn-primary rounded-xl px-3"
                          title="Message"
                        >
                          Message
                        </button>
                        <button 
                          onClick={() => handleRemoveFriend(targetUser.id)}
                          className="btn btn-sm btn-ghost text-error" 
                          title="Remove Friend"
                        >
                          <IoTrashOutline className="text-lg" />
                        </button>
                      </div>
                    )}

                    {activeTab === 'Sent' && (
                      <button 
                        onClick={() => handleCancelRequest(item.id)}
                        className="btn btn-sm btn-outline btn-error rounded-xl px-3"
                      >
                        Cancel
                      </button>
                    )}

                    {activeTab === 'Blocked' && (
                      <button className="btn btn-sm btn-outline btn-error">Unblock</button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            className="flex flex-col items-center justify-center py-16 text-base-content/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mb-4">
              <IoPersonAddOutline className="text-3xl opacity-50" />
            </div>
            <p className="font-medium text-lg text-base-content/70">No {activeTab.toLowerCase()} found</p>
            <p className="text-sm mt-1">Try searching for new friends via the Search page</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default FriendsPage;
