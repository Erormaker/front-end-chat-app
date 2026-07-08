import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoCameraOutline, IoCreateOutline, IoMailOutline, IoCalendarOutline, IoClose,
  IoPlayOutline, IoPauseOutline, IoHeart, IoHeartOutline, IoChatbubbleOutline,
  IoEyeOutline, IoCloseCircle, IoVolumeMuteOutline, IoVolumeHighOutline,
  IoChevronBackOutline, IoChevronForwardOutline, IoSendOutline, IoPlayCircleOutline
} from 'react-icons/io5';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../api/axios';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isUpdating, setIsUpdating] = useState(false);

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

  useEffect(() => {
    if (user?.id) {
      fetchUserVideos();
    }
  }, [user?.id]);

  const fetchUserVideos = async () => {
    try {
      const res = await api.get(`/videos/user/${user.id}?page=0&size=50`);
      setVideos(res.data.data?.content || []);
      setVideosLoaded(true);
    } catch (error) {
      console.error('Failed to fetch user videos', error);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await api.put('/users/profile', { name, bio });
      updateUser(res.data.data);
      toast.success('Profile updated successfully!');
      setIsEditModalOpen(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading('Uploading avatar...');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/users/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const newUrl = res.data.data;
      updateUser({ profilePicture: newUrl });
      toast.success('Avatar updated!', { id: toastId });
    } catch (error) {
      toast.error('Failed to upload avatar', { id: toastId });
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading('Uploading cover image...');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/users/upload-cover', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const newUrl = res.data.data;
      updateUser({ coverImage: newUrl });
      toast.success('Cover image updated!', { id: toastId });
    } catch (error) {
      toast.error('Failed to upload cover image', { id: toastId });
    }
  };

  // === Video Player Functions ===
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
    if (idx >= 0 && idx < videos.length) {
      await openVideo(videos[idx], idx);
    }
  };

  // Scroll/Wheel handling for vertical navigation (Instagram Reels style)
  const wheelTimeout = useRef(null);
  const handleWheel = (e) => {
    if (wheelTimeout.current) return;
    if (e.deltaY > 40) { // Scrolled down -> Next video
      navigateVideo(1);
      wheelTimeout.current = setTimeout(() => { wheelTimeout.current = null; }, 800);
    } else if (e.deltaY < -40) { // Scrolled up -> Prev video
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
      navigateVideo(1); // Swiped up -> next
    } else if (deltaY < -50) {
      navigateVideo(-1); // Swiped down -> prev
    }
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

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      {/* Cover Image */}
      <motion.div
        className="relative rounded-2xl overflow-hidden h-48 md:h-64 bg-gradient-to-r from-primary/20 to-accent-blue/20 bg-cover bg-center"
        style={{ backgroundImage: user?.coverImage ? `url(${user.coverImage})` : 'none' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <label className="absolute top-4 right-4 btn btn-sm btn-ghost glass text-white cursor-pointer hover:bg-black/30 z-20">
          <IoCameraOutline /> Edit Cover
          <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
        </label>
      </motion.div>

      {/* Profile Info */}
      <div className="flex flex-col md:flex-row items-start gap-6 -mt-16 md:-mt-20 relative z-10 px-4">
        <div className="relative">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-full ring-4 ring-base-100 overflow-hidden bg-base-200">
            <img
              src={user?.profilePicture || `https://ui-avatars.com/api/?name=${user?.name || 'U'}&size=144&background=00a884&color=fff`}
              alt={user?.name}
              className="w-full h-full object-cover"
            />
          </div>
          <label className="absolute bottom-1 right-1 btn btn-circle btn-sm btn-primary cursor-pointer hover:scale-110 transition-transform">
            <IoCameraOutline />
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>

        <div className="flex-1 pt-4 md:pt-8 w-full">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">{user?.name || 'User'}</h1>
              <p className="text-base-content/50">@{user?.username || 'username'}</p>
            </div>
            <button onClick={() => setIsEditModalOpen(true)} className="btn btn-sm btn-outline rounded-lg gap-1">
              <IoCreateOutline /> Edit Profile
            </button>
          </div>
          <p className="mt-3 text-base-content/70 whitespace-pre-wrap">{user?.bio || 'No bio yet'}</p>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-base-content/50">
            <span className="flex items-center gap-1"><IoMailOutline /> {user?.email || 'email@example.com'}</span>
            <span className="flex items-center gap-1"><IoCalendarOutline /> Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}</span>
            <span className="flex items-center gap-1"><IoPlayCircleOutline /> {videos.length} Videos</span>
          </div>
        </div>
      </div>

      <div className="divider"></div>

      {/* User Videos Grid */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <IoPlayCircleOutline className="text-primary" /> My Videos
        </h2>
        
        {!videosLoaded ? (
          <div className="flex items-center justify-center py-10">
            <span className="loading loading-spinner loading-md text-primary"></span>
          </div>
        ) : videos.length > 0 ? (
          <motion.div className="grid grid-cols-2 sm:grid-cols-3 gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {videos.map((video, index) => (
              <motion.div
                key={video.id}
                className="relative group cursor-pointer rounded-2xl overflow-hidden bg-base-300 aspect-[9/16] shadow-md hover:shadow-xl transition-all"
                onClick={() => openVideo(video, index)}
                whileHover={{ scale: 1.02 }}
                initial={{ opacity: 0, y: 10 }}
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
          <div className="flex flex-col items-center justify-center py-10 text-base-content/40">
            <IoPlayCircleOutline className="text-5xl mb-3 opacity-50" />
            <p className="font-medium text-lg text-base-content/60">No videos uploaded yet</p>
            <p className="text-sm mt-1">Share your moments with friends!</p>
          </div>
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
                  <button onClick={() => navigateVideo(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 z-10 hidden md:flex">
                    <IoChevronBackOutline size={20} />
                  </button>
                )}
                {activeVideoIndex < videos.length - 1 && (
                  <button onClick={() => navigateVideo(1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 z-10 hidden md:flex">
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

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-base-100 rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative"
            >
              <div className="flex justify-between items-center p-4 border-b border-base-200">
                <h3 className="font-bold text-lg">Edit Profile</h3>
                <button onClick={() => setIsEditModalOpen(false)} className="btn btn-sm btn-circle btn-ghost">
                  <IoClose className="text-xl" />
                </button>
              </div>
              <form onSubmit={handleUpdateProfile} className="p-4 space-y-4">
                <div className="form-control">
                  <label className="label"><span className="label-text">Name</span></label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input input-bordered w-full" required />
                </div>
                <div className="form-control">
                  <label className="label"><span className="label-text">Bio</span></label>
                  <textarea value={bio} onChange={(e) => setBio(e.target.value)} className="textarea textarea-bordered h-24" placeholder="Tell us about yourself..."></textarea>
                </div>
                <button type="submit" className="btn btn-primary w-full" disabled={isUpdating}>
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfilePage;
