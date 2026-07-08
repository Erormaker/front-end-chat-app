import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoPlayCircleOutline, IoHeartOutline, IoHeart,
  IoChatbubbleOutline, IoEyeOutline, IoCloseCircle,
  IoSearchOutline, IoPlayOutline, IoPauseOutline,
  IoVolumeHighOutline, IoVolumeMuteOutline,
  IoChevronBackOutline, IoChevronForwardOutline,
  IoSendOutline
} from 'react-icons/io5';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const VideoFeedPage = () => {
  const { user: currentUser } = useAuth();
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);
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

  useEffect(() => {
    fetchVideos();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim()) {
        searchVideos(searchQuery);
      } else {
        fetchVideos();
      }
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const fetchVideos = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/videos/feed?page=0&size=50');
      setVideos(res.data.data?.content || []);
    } catch (error) {
      console.error('Failed to fetch videos', error);
    } finally {
      setIsLoading(false);
    }
  };

  const searchVideos = async (query) => {
    setIsLoading(true);
    try {
      const res = await api.get(`/videos/search?query=${encodeURIComponent(query)}&page=0&size=50`);
      setVideos(res.data.data?.content || []);
    } catch (error) {
      console.error('Failed to search videos', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openVideo = async (video, index) => {
    setActiveVideo(video);
    setActiveIndex(index);
    setShowComments(false);
    setComments([]);
    setIsPlaying(true);
    // Fetch comments
    try {
      const res = await api.get(`/videos/${video.id}/comments?page=0&size=50`);
      setComments(res.data.data?.content || []);
    } catch (e) { /* ignore */ }
  };

  const closeVideo = () => {
    setActiveVideo(null);
    setActiveIndex(-1);
    setShowComments(false);
  };

  const navigateVideo = async (direction) => {
    const newIndex = activeIndex + direction;
    if (newIndex >= 0 && newIndex < videos.length) {
      await openVideo(videos[newIndex], newIndex);
    }
  };

  const handleLike = async (videoId) => {
    try {
      const res = await api.post(`/videos/${videoId}/like`);
      const liked = res.data.data;
      setVideos(prev => prev.map(v =>
        v.id === videoId
          ? { ...v, likedByCurrentUser: liked, likeCount: liked ? v.likeCount + 1 : v.likeCount - 1 }
          : v
      ));
      if (activeVideo?.id === videoId) {
        setActiveVideo(prev => ({
          ...prev,
          likedByCurrentUser: liked,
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
      setVideos(prev => prev.map(v =>
        v.id === activeVideo.id ? { ...v, commentCount: v.commentCount + 1 } : v
      ));
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const formatCount = (count) => {
    if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
    if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
    return count?.toString() || '0';
  };

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-6xl mx-auto">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <IoPlayCircleOutline className="text-primary" /> Videos
        </h1>
        <div className="relative w-full sm:w-80">
          <IoSearchOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            type="text"
            placeholder="Search videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input input-bordered input-sm w-full pl-9 rounded-xl bg-base-200 focus:bg-base-100"
          />
        </div>
      </div>

      {/* Video Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : videos.length > 0 ? (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {videos.map((video, index) => (
            <motion.div
              key={video.id}
              className="relative group cursor-pointer rounded-2xl overflow-hidden bg-base-300 aspect-[9/16] shadow-md hover:shadow-xl transition-all"
              onClick={() => openVideo(video, index)}
              whileHover={{ scale: 1.02 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              {video.thumbnailUrl ? (
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <video
                  src={video.videoUrl}
                  className="w-full h-full object-cover"
                  muted
                  preload="metadata"
                />
              )}

              {/* Overlay on Hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                <p className="text-white text-sm font-semibold line-clamp-2">{video.title}</p>
                <div className="flex items-center gap-3 text-white/70 text-xs mt-1">
                  <span className="flex items-center gap-1"><IoHeart /> {formatCount(video.likeCount)}</span>
                  <span className="flex items-center gap-1"><IoEyeOutline /> {formatCount(video.viewCount)}</span>
                </div>
              </div>

              {/* Play Icon */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <IoPlayOutline className="text-white text-3xl ml-1" />
                </div>
              </div>

              {/* User Avatar */}
              <div className="absolute top-2 left-2">
                <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-white/30">
                  <img
                    src={video.user?.profilePicture || `https://ui-avatars.com/api/?name=${video.user?.name || 'U'}&size=32&background=random`}
                    alt={video.user?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          className="flex flex-col items-center justify-center py-20 text-base-content/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <IoPlayCircleOutline className="text-5xl mb-3" />
          <p className="font-medium text-lg text-base-content/60">
            {searchQuery ? 'No videos found' : 'No videos yet'}
          </p>
          <p className="text-sm mt-1">
            {searchQuery ? `Nothing matches "${searchQuery}"` : 'Be the first to upload a video!'}
          </p>
        </motion.div>
      )}

      {/* Video Player Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeVideo}
          >
            <motion.div
              className="relative flex flex-col md:flex-row w-full h-full md:h-[90vh] md:max-w-5xl md:rounded-2xl overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Video Section */}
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
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  onClick={togglePlayPause}
                />

                {/* Video Controls Overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button onClick={togglePlayPause} className="text-white hover:text-primary transition-colors">
                        {isPlaying ? <IoPauseOutline size={24} /> : <IoPlayOutline size={24} />}
                      </button>
                      <button onClick={() => setIsMuted(!isMuted)} className="text-white hover:text-primary transition-colors">
                        {isMuted ? <IoVolumeMuteOutline size={24} /> : <IoVolumeHighOutline size={24} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={closeVideo}
                  className="absolute top-3 right-3 text-white/70 hover:text-white text-3xl z-10"
                >
                  <IoCloseCircle />
                </button>

                {/* Nav Arrows */}
                {activeIndex > 0 && (
                  <button
                    onClick={() => navigateVideo(-1)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors"
                  >
                    <IoChevronBackOutline size={20} />
                  </button>
                )}
                {activeIndex < videos.length - 1 && (
                  <button
                    onClick={() => navigateVideo(1)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors hidden md:flex"
                  >
                    <IoChevronForwardOutline size={20} />
                  </button>
                )}
                <div className="absolute top-4 left-0 right-0 flex justify-center pointer-events-none md:hidden">
                    <span className="text-white/40 text-xs bg-black/20 px-3 py-1 rounded-full backdrop-blur-md">Swipe up/down for next/prev</span>
                </div>
              </div>

              {/* Side Panel - Info & Comments */}
              <div className="w-full md:w-80 bg-base-100 flex flex-col max-h-[40vh] md:max-h-full">
                {/* Video Info */}
                <div className="p-4 border-b border-base-200">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="avatar">
                      <div className="w-10 h-10 rounded-full">
                        <img
                          src={activeVideo.user?.profilePicture || `https://ui-avatars.com/api/?name=${activeVideo.user?.name || 'U'}&background=random`}
                          alt={activeVideo.user?.name}
                        />
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{activeVideo.user?.name}</p>
                      <p className="text-xs text-base-content/50">@{activeVideo.user?.username}</p>
                    </div>
                  </div>
                  <h3 className="font-bold text-base">{activeVideo.title}</h3>
                  {activeVideo.description && (
                    <p className="text-sm text-base-content/60 mt-1 line-clamp-2">{activeVideo.description}</p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-4 mt-3">
                    <button
                      onClick={() => handleLike(activeVideo.id)}
                      className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                        activeVideo.likedByCurrentUser ? 'text-red-500' : 'text-base-content/60 hover:text-red-500'
                      }`}
                    >
                      {activeVideo.likedByCurrentUser ? <IoHeart size={20} /> : <IoHeartOutline size={20} />}
                      {formatCount(activeVideo.likeCount)}
                    </button>
                    <button
                      onClick={() => setShowComments(!showComments)}
                      className="flex items-center gap-1.5 text-sm font-medium text-base-content/60 hover:text-primary transition-colors"
                    >
                      <IoChatbubbleOutline size={20} />
                      {formatCount(activeVideo.commentCount)}
                    </button>
                    <span className="flex items-center gap-1.5 text-sm text-base-content/40">
                      <IoEyeOutline size={18} />
                      {formatCount(activeVideo.viewCount)}
                    </span>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {comments.length > 0 ? comments.map((comment) => (
                    <div key={comment.id} className="flex gap-2">
                      <div className="avatar">
                        <div className="w-7 h-7 rounded-full">
                          <img
                            src={comment.user?.profilePicture || `https://ui-avatars.com/api/?name=${comment.user?.name || 'U'}&size=28&background=random`}
                            alt={comment.user?.name}
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs">
                          <span className="font-semibold">{comment.user?.name}</span>{' '}
                          <span className="text-base-content/70">{comment.content}</span>
                        </p>
                        <p className="text-[10px] text-base-content/40 mt-0.5">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-center text-sm text-base-content/40 py-4">No comments yet</p>
                  )}
                </div>

                {/* Comment Input */}
                <form onSubmit={handleComment} className="p-3 border-t border-base-200 flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="input input-bordered input-sm flex-1 rounded-xl"
                  />
                  <button
                    type="submit"
                    disabled={!newComment.trim()}
                    className="btn btn-sm btn-primary btn-circle"
                  >
                    <IoSendOutline />
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VideoFeedPage;
