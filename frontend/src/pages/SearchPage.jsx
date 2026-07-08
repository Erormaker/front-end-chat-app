import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoSearchOutline, IoChatbubbleEllipsesOutline, IoPlayOutline,
  IoPauseOutline, IoHeart, IoHeartOutline, IoChatbubbleOutline,
  IoEyeOutline, IoCloseCircle, IoVolumeMuteOutline,
  IoVolumeHighOutline, IoChevronBackOutline, IoChevronForwardOutline,
  IoSendOutline, IoPeopleOutline, IoVideocamOutline,
  IoChatbubblesOutline, IoPersonOutline
} from 'react-icons/io5';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const SearchPage = () => {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Users');
  const tabs = [
    { name: 'Users', icon: IoPersonOutline },
    { name: 'Chats', icon: IoChatbubblesOutline },
    { name: 'Videos', icon: IoVideocamOutline },
  ];
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Chat state
  const [chats, setChats] = useState([]);
  const [chatsLoaded, setChatsLoaded] = useState(false);

  // Video state
  const [videos, setVideos] = useState([]);
  const [videosLoaded, setVideosLoaded] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(-1);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef(null);

  // Scroll/Wheel handling for vertical navigation
  const wheelTimeout = useRef(null);
  const handleWheel = (e) => {
    if (wheelTimeout.current) return;
    if (e.deltaY > 40) {
      navigateVideo(1);
      wheelTimeout.current = setTimeout(() => { wheelTimeout.current = null; }, 800);
    } else if (e.deltaY < -40) {
      navigateVideo(-1);
      wheelTimeout.current = setTimeout(() => { wheelTimeout.current = null; }, 800);
    }
  };

  const touchStartY = useRef(0);
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e) => {
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStartY.current - touchEndY;
    if (deltaY > 50) {
      navigateVideo(1);
    } else if (deltaY < -50) {
      navigateVideo(-1);
    }
  };

  // === Users Search ===
  useEffect(() => {
    const delay = setTimeout(() => {
      if (activeTab === 'Users' && query.trim().length > 0) {
        searchUsers(query);
      } else if (activeTab === 'Users') {
        setResults([]);
      }
    }, 500);
    return () => clearTimeout(delay);
  }, [query, activeTab]);

  const searchUsers = async (q) => {
    setIsLoading(true);
    try {
      const res = await api.get(`/users/search?query=${encodeURIComponent(q)}`);
      setResults((res.data.data || []).filter(u => u.id !== currentUser?.id));
    } catch (error) {
      toast.error('Failed to search users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMessageUser = async (targetUser) => {
    try {
      const res = await api.post(`/chats/private/${targetUser.id}`);
      navigate(`/chats?activeChatId=${res.data.data.id}`);
    } catch (error) {
      toast.error('Failed to start chat session');
    }
  };

  // === Chats ===
  useEffect(() => {
    if (activeTab === 'Chats' && !chatsLoaded) {
      fetchChats();
    }
  }, [activeTab]);

  const fetchChats = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/chats');
      setChats(res.data.data || []);
      setChatsLoaded(true);
    } catch (error) {
      toast.error('Failed to load chats');
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredChats = () => {
    if (!query.trim()) return chats;
    const q = query.toLowerCase();
    return chats.filter(chat => {
      const chatName = chat.type === 'GROUP'
        ? chat.name
        : chat.members?.find(m => m.id !== currentUser?.id)?.name || '';
      return chatName?.toLowerCase().includes(q);
    });
  };

  const getChatName = (chat) => {
    if (chat.type === 'GROUP') return chat.name;
    const other = chat.members?.find(m => m.id !== currentUser?.id);
    return other?.name || 'Unknown';
  };

  const getChatAvatar = (chat) => {
    if (chat.type === 'GROUP') return chat.groupImage || `https://ui-avatars.com/api/?name=${chat.name || 'G'}&background=6366f1&color=fff`;
    const other = chat.members?.find(m => m.id !== currentUser?.id);
    return other?.profilePicture || `https://ui-avatars.com/api/?name=${other?.name || 'U'}&background=random`;
  };

  // === Videos ===
  useEffect(() => {
    if (activeTab === 'Videos' && !videosLoaded) {
      fetchVideos();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'Videos') {
      const delay = setTimeout(() => {
        if (query.trim()) {
          searchVideosFn(query);
        } else {
          fetchVideos();
        }
      }, 500);
      return () => clearTimeout(delay);
    }
  }, [query, activeTab]);

  const fetchVideos = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/videos/feed?page=0&size=50');
      setVideos(res.data.data?.content || []);
      setVideosLoaded(true);
    } catch (error) {
      console.error('Failed to fetch videos', error);
    } finally {
      setIsLoading(false);
    }
  };

  const searchVideosFn = async (q) => {
    setIsLoading(true);
    try {
      const res = await api.get(`/videos/search?query=${encodeURIComponent(q)}&page=0&size=50`);
      setVideos(res.data.data?.content || []);
    } catch (error) {
      console.error('Failed to search videos', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openVideo = async (video, index) => {
    setActiveVideo(video);
    setActiveVideoIndex(index);
    setComments([]);
    setIsPlaying(true);
    try {
      const res = await api.get(`/videos/${video.id}/comments?page=0&size=50`);
      setComments(res.data.data?.content || []);
    } catch (e) { /* ignore */ }
  };

  const closeVideo = () => {
    setActiveVideo(null);
    setActiveVideoIndex(-1);
  };

  const navigateVideo = async (dir) => {
    const idx = activeVideoIndex + dir;
    if (idx >= 0 && idx < videos.length) await openVideo(videos[idx], idx);
  };

  const handleLike = async (videoId) => {
    try {
      const res = await api.post(`/videos/${videoId}/like`);
      const liked = res.data.data;
      const update = v => v.id === videoId
        ? { ...v, likedByCurrentUser: liked, likeCount: liked ? v.likeCount + 1 : v.likeCount - 1 }
        : v;
      setVideos(prev => prev.map(update));
      if (activeVideo?.id === videoId) {
        setActiveVideo(prev => ({
          ...prev, likedByCurrentUser: liked,
          likeCount: liked ? prev.likeCount + 1 : prev.likeCount - 1,
        }));
      }
    } catch (error) {
      toast.error('Failed to like video');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !activeVideo) return;
    try {
      const res = await api.post(`/videos/${activeVideo.id}/comment`, { content: newComment });
      setComments(prev => [res.data.data, ...prev]);
      setNewComment('');
      setActiveVideo(prev => ({ ...prev, commentCount: prev.commentCount + 1 }));
      setVideos(prev => prev.map(v => v.id === activeVideo.id ? { ...v, commentCount: v.commentCount + 1 } : v));
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) { videoRef.current.play(); setIsPlaying(true); }
      else { videoRef.current.pause(); setIsPlaying(false); }
    }
  };

  const fmt = (n) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n?.toString() || '0';
  };

  // === Render Helpers ===
  const getPlaceholder = () => {
    if (activeTab === 'Users') return 'Search by username or name...';
    if (activeTab === 'Chats') return 'Filter chats by name...';
    if (activeTab === 'Videos') return 'Search videos...';
    return 'Search...';
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      {/* Search Bar */}
      <div className="relative">
        <IoSearchOutline className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 text-xl" />
        <input
          type="text"
          placeholder={getPlaceholder()}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input input-bordered w-full pl-12 rounded-xl text-lg bg-base-200 focus:bg-base-100 transition-colors shadow-sm"
          autoFocus
        />
        {isLoading && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 loading loading-spinner loading-sm text-primary"></span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-base-200 rounded-xl p-1 overflow-x-auto">
        {tabs.map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => setActiveTab(name)}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              activeTab === name ? 'bg-primary text-white shadow-md' : 'text-base-content/60 hover:text-base-content hover:bg-base-300/50'
            }`}
          >
            <Icon className="text-base" />
            {name}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[300px]">
        {/* === USERS TAB === */}
        {activeTab === 'Users' && (
          <>
            {query.trim() === '' ? (
              <EmptyState icon={IoSearchOutline} title="Start searching for users" subtitle="Find anyone by their name or @username to start messaging" />
            ) : results.length > 0 ? (
              <motion.div className="space-y-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                {results.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 md:p-4 bg-base-100 border border-base-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className="avatar">
                        <div className="w-12 h-12 rounded-full ring-2 ring-base-200 ring-offset-base-100 ring-offset-2 overflow-hidden">
                          <img src={user.profilePicture || `https://ui-avatars.com/api/?name=${user.name}&background=random`} alt={user.name} />
                        </div>
                      </div>
                      <div className="text-left">
                        <h3 className="font-bold text-[15px]">{user.name}</h3>
                        <p className="text-sm text-base-content/60">@{user.username}</p>
                        {user.bio && <p className="text-xs text-base-content/50 mt-0.5 line-clamp-1 max-w-[200px] md:max-w-xs">{user.bio}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleMessageUser(user)}
                      className="btn btn-sm md:btn-md rounded-xl md:px-5 btn-primary text-white flex items-center gap-1.5"
                    >
                      <IoChatbubbleEllipsesOutline className="text-lg" />
                      <span>Message</span>
                    </button>
                  </div>
                ))}
              </motion.div>
            ) : !isLoading ? (
              <EmptyState icon={IoSearchOutline} title="No users found" subtitle={`We couldn't find anyone matching "${query}"`} />
            ) : null}
          </>
        )}

        {/* === CHATS TAB === */}
        {activeTab === 'Chats' && (
          <>
            {isLoading ? null : getFilteredChats().length > 0 ? (
              <motion.div className="space-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {getFilteredChats().map((chat) => (
                  <motion.div
                    key={chat.id}
                    className="flex items-center gap-3 p-3 bg-base-100 border border-base-200 rounded-2xl shadow-sm hover:shadow-md hover:border-primary/20 transition-all cursor-pointer"
                    onClick={() => navigate(`/chats?activeChatId=${chat.id}`)}
                    whileHover={{ x: 4 }}
                  >
                    <div className="avatar">
                      <div className="w-12 h-12 rounded-full">
                        <img src={getChatAvatar(chat)} alt={getChatName(chat)} />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-[15px] truncate">{getChatName(chat)}</h3>
                        {chat.unreadCount > 0 && (
                          <span className="badge badge-primary badge-sm">{chat.unreadCount}</span>
                        )}
                      </div>
                      <p className="text-sm text-base-content/50 truncate">
                        {chat.lastMessage?.content || (chat.type === 'GROUP' ? `${chat.members?.length || 0} members` : 'No messages yet')}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <EmptyState icon={IoChatbubblesOutline} title={query ? 'No chats found' : 'No chats yet'} subtitle={query ? `No chats match "${query}"` : 'Search for users to start chatting'} />
            )}
          </>
        )}

        {/* === VIDEOS TAB === */}
        {activeTab === 'Videos' && (
          <>
            {isLoading ? null : videos.length > 0 ? (
              <motion.div className="grid grid-cols-2 sm:grid-cols-3 gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {videos.map((video, index) => (
                  <motion.div
                    key={video.id}
                    className="relative group cursor-pointer rounded-2xl overflow-hidden bg-base-300 aspect-[9/16] shadow-md hover:shadow-xl transition-all"
                    onClick={() => openVideo(video, index)}
                    whileHover={{ scale: 1.02 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    {video.thumbnailUrl ? (
                      <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                    ) : (
                      <video src={video.videoUrl} className="w-full h-full object-cover" muted preload="metadata" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                      <p className="text-white text-sm font-semibold line-clamp-2">{video.title}</p>
                      <div className="flex items-center gap-3 text-white/70 text-xs mt-1">
                        <span className="flex items-center gap-1"><IoHeart /> {fmt(video.likeCount)}</span>
                        <span className="flex items-center gap-1"><IoEyeOutline /> {fmt(video.viewCount)}</span>
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <IoPlayOutline className="text-white text-2xl ml-0.5" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <EmptyState icon={IoVideocamOutline} title={query ? 'No videos found' : 'No videos yet'} subtitle={query ? `Nothing matches "${query}"` : 'Be the first to upload a video!'} />
            )}
          </>
        )}
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeVideo}
          >
            <motion.div
              className="relative flex flex-col md:flex-row w-full h-full md:h-[90vh] md:max-w-5xl md:rounded-2xl overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div 
                className="relative flex-1 bg-black flex items-center justify-center min-h-0"
                onWheel={handleWheel}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <video
                  ref={videoRef}
                  src={activeVideo.videoUrl}
                  className="w-full h-full object-contain max-h-[60vh] md:max-h-full"
                  autoPlay loop muted={isMuted} playsInline
                  onClick={togglePlayPause}
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <div className="flex items-center gap-3">
                    <button onClick={togglePlayPause} className="text-white hover:text-primary transition-colors">
                      {isPlaying ? <IoPauseOutline size={24} /> : <IoPlayOutline size={24} />}
                    </button>
                    <button onClick={() => setIsMuted(!isMuted)} className="text-white hover:text-primary transition-colors">
                      {isMuted ? <IoVolumeMuteOutline size={24} /> : <IoVolumeHighOutline size={24} />}
                    </button>
                  </div>
                </div>
                <button onClick={closeVideo} className="absolute top-3 right-3 text-white/70 hover:text-white text-3xl z-10">
                  <IoCloseCircle />
                </button>
                {activeVideoIndex > 0 && (
                  <button onClick={() => navigateVideo(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 hidden md:flex">
                    <IoChevronBackOutline size={20} />
                  </button>
                )}
                {activeVideoIndex < videos.length - 1 && (
                  <button onClick={() => navigateVideo(1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 hidden md:flex">
                    <IoChevronForwardOutline size={20} />
                  </button>
                )}
                <div className="absolute top-4 left-0 right-0 flex justify-center pointer-events-none md:hidden">
                    <span className="text-white/40 text-xs bg-black/20 px-3 py-1 rounded-full backdrop-blur-md">Swipe up/down for next/prev</span>
                </div>
              </div>

              <div className="w-full md:w-80 bg-base-100 flex flex-col max-h-[40vh] md:max-h-full">
                <div className="p-4 border-b border-base-200">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="avatar">
                      <div className="w-10 h-10 rounded-full">
                        <img src={activeVideo.user?.profilePicture || `https://ui-avatars.com/api/?name=${activeVideo.user?.name || 'U'}&background=random`} alt={activeVideo.user?.name} />
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{activeVideo.user?.name}</p>
                      <p className="text-xs text-base-content/50">@{activeVideo.user?.username}</p>
                    </div>
                  </div>
                  <h3 className="font-bold text-base">{activeVideo.title}</h3>
                  {activeVideo.description && <p className="text-sm text-base-content/60 mt-1 line-clamp-2">{activeVideo.description}</p>}
                  <div className="flex items-center gap-4 mt-3">
                    <button onClick={() => handleLike(activeVideo.id)}
                      className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${activeVideo.likedByCurrentUser ? 'text-red-500' : 'text-base-content/60 hover:text-red-500'}`}
                    >
                      {activeVideo.likedByCurrentUser ? <IoHeart size={20} /> : <IoHeartOutline size={20} />}
                      {fmt(activeVideo.likeCount)}
                    </button>
                    <span className="flex items-center gap-1.5 text-sm text-base-content/60">
                      <IoChatbubbleOutline size={20} /> {fmt(activeVideo.commentCount)}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-base-content/40">
                      <IoEyeOutline size={18} /> {fmt(activeVideo.viewCount)}
                    </span>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {comments.length > 0 ? comments.map((c) => (
                    <div key={c.id} className="flex gap-2">
                      <div className="avatar"><div className="w-7 h-7 rounded-full">
                        <img src={c.user?.profilePicture || `https://ui-avatars.com/api/?name=${c.user?.name || 'U'}&size=28&background=random`} alt={c.user?.name} />
                      </div></div>
                      <div>
                        <p className="text-xs"><span className="font-semibold">{c.user?.name}</span> <span className="text-base-content/70">{c.content}</span></p>
                        <p className="text-[10px] text-base-content/40 mt-0.5">{new Date(c.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  )) : <p className="text-center text-sm text-base-content/40 py-4">No comments yet</p>}
                </div>
                <form onSubmit={handleComment} className="p-3 border-t border-base-200 flex gap-2">
                  <input type="text" placeholder="Add a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)}
                    className="input input-bordered input-sm flex-1 rounded-xl" />
                  <button type="submit" disabled={!newComment.trim()} className="btn btn-sm btn-primary btn-circle"><IoSendOutline /></button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EmptyState = ({ icon: Icon, title, subtitle }) => (
  <motion.div className="flex flex-col items-center justify-center py-16 text-base-content/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mb-4">
      <Icon className="text-3xl opacity-50" />
    </div>
    <p className="font-medium text-lg text-base-content/60">{title}</p>
    <p className="text-sm mt-1">{subtitle}</p>
  </motion.div>
);

export default SearchPage;
