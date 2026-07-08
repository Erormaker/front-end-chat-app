import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IoSearchOutline, 
  IoSendOutline, 
  IoArrowBackOutline, 
  IoChatbubbleEllipsesOutline,
  IoCloseOutline,
  IoCalendarOutline,
  IoVideocamOutline,
  IoPeopleOutline,
  IoHeartOutline
} from 'react-icons/io5';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const ChatPage = () => {
  const { user: currentUser } = useAuth();
  const { socket } = useSocket();
  const location = useLocation();

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResultUsers, setSearchResultUsers] = useState([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);

  // Typing status state
  const [typingUsers, setTypingUsers] = useState(new Set());
  const typingTimeoutRef = useRef(null);

  const messagesEndRef = useRef(null);

  // Profile modal state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileUser, setProfileUser] = useState(null);
  const [profileVideos, setProfileVideos] = useState([]);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  // Parse direct redirected chats
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const urlChatId = params.get('activeChatId');
    
    const fetchChats = async () => {
      try {
        const res = await api.get('/chats');
        const retrievedChats = res.data.data || [];
        setChats(retrievedChats);

        if (urlChatId) {
          const selected = retrievedChats.find(c => c.id.toString() === urlChatId);
          if (selected) {
            setActiveChat(selected);
          } else {
            // Fetch chat details directly if not in user list
            try {
              const chatDetails = await api.post(`/chats/private/${urlChatId}`); 
              const refreshedChats = await api.get('/chats');
              setChats(refreshedChats.data.data);
              const found = refreshedChats.data.data.find(c => c.id.toString() === urlChatId);
              if (found) setActiveChat(found);
            } catch (err) {
              console.error(err);
            }
          }
        }
      } catch (error) {
        toast.error('Failed to load conversations');
      }
    };

    fetchChats();
  }, [location.search]);

  // Debounced User Search
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim().length > 1) {
        searchUsers(searchQuery);
      } else {
        setSearchResultUsers([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const searchUsers = async (q) => {
    setIsSearchingUsers(true);
    try {
      const res = await api.get(`/users/search?query=${q}`);
      // Filter out self
      setSearchResultUsers((res.data.data || []).filter(u => u.id !== currentUser?.id));
    } catch (e) {
      console.error(e);
    } finally {
      setIsSearchingUsers(false);
    }
  };

  // Select Chat and Load Messages
  useEffect(() => {
    if (!activeChat) return;

    const loadMessages = async () => {
      try {
        const res = await api.get(`/chats/${activeChat.id}/messages`);
        const list = res.data.data?.content || [];
        setMessages([...list].reverse());
      } catch (error) {
        toast.error('Could not load chat history');
      }
    };

    loadMessages();
    setTypingUsers(new Set()); 

    // Stomp Broker Room Subscriptions
    if (!socket || !socket.connected) return;

    // 1. Subscribe to new messages
    const messageSub = socket.subscribe(`/topic/chat/${activeChat.id}`, (frame) => {
      try {
        const incomingMsg = JSON.parse(frame.body);
        setMessages((prev) => {
          if (prev.some(m => m.id === incomingMsg.id)) return prev;
          return [...prev, incomingMsg];
        });
      } catch (err) {
        console.error(err);
      }
    });

    // 2. Subscribe to typing indicators
    const typingSub = socket.subscribe(`/topic/chat/${activeChat.id}/typing`, (frame) => {
      try {
        const data = JSON.parse(frame.body);
        if (data.username === currentUser.username) return; 

        setTypingUsers((prev) => {
          const next = new Set(prev);
          if (data.typing) {
            next.add(data.username);
          } else {
            next.delete(data.username);
          }
          return next;
        });
      } catch (err) {
        console.error(err);
      }
    });

    return () => {
      messageSub.unsubscribe();
      typingSub.unsubscribe();
    };
  }, [activeChat, socket]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleStartConversation = async (user) => {
    try {
      const res = await api.post(`/chats/private/${user.id}`);
      const chat = res.data.data;
      
      setChats(prev => {
        if (prev.some(c => c.id === chat.id)) return prev;
        return [chat, ...prev];
      });
      
      setActiveChat(chat);
      setSearchQuery('');
      setSearchResultUsers([]);
    } catch (e) {
      toast.error('Failed to open convo');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    try {
      await api.post('/chats/messages', {
        chatId: activeChat.id,
        content: newMessage,
        type: 'TEXT'
      });
      setNewMessage('');
      sendTypingEvent(false); 
    } catch (error) {
      toast.error('Message failed to send');
    }
  };

  // Publish Typing Indicator
  const sendTypingEvent = (isTyping) => {
    if (!socket || !socket.connected || !activeChat) return;
    socket.publish({
      destination: '/app/chat.typing',
      body: JSON.stringify({
        chatId: activeChat.id,
        username: currentUser.username,
        typing: isTyping
      })
    });
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    sendTypingEvent(true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      sendTypingEvent(false);
    }, 2000);
  };

  const getRecipient = (chat) => {
    if (!chat) return null;
    return chat.members?.find(m => m.id !== currentUser?.id);
  };

  const getChatName = (chat) => {
    if (!chat) return 'Chat';
    if (chat.type === 'GROUP') return chat.name;
    const recipient = getRecipient(chat);
    return recipient?.name || 'Conversation';
  };

  const getChatAvatar = (chat) => {
    if (!chat) return '';
    if (chat.type === 'GROUP') return chat.groupImage || `https://ui-avatars.com/api/?name=${chat.name}&background=random`;
    const recipient = getRecipient(chat);
    return recipient?.profilePicture || `https://ui-avatars.com/api/?name=${recipient?.name || 'User'}&background=random`;
  };

  const formatMsgTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleOpenRecipientProfile = async () => {
    const recipient = getRecipient(activeChat);
    if (!recipient) return;

    setIsLoadingProfile(true);
    setIsProfileModalOpen(true);
    try {
      const [userRes, videosRes] = await Promise.all([
        api.get(`/users/${recipient.id}`),
        api.get(`/videos/user/${recipient.id}`)
      ]);
      setProfileUser(userRes.data.data);
      // API returns Page<VideoDto>, extract content
      setProfileVideos(videosRes.data.data?.content || []);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load user profile statistics');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  return (
    <div className="flex h-full bg-base-100">
      {/* Side Pane */}
      <div className={`w-full md:w-80 lg:w-96 border-r border-base-300 flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}>
        {/* Search */}
        <div className="p-3 border-b border-base-300">
          <div className="relative">
            <IoSearchOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              type="text"
              placeholder="Search chat or username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input input-sm input-bordered w-full pl-9 rounded-lg bg-base-200"
            />
          </div>
        </div>

        {/* Directory Listings */}
        <div className="flex-1 overflow-y-auto">
          {searchQuery.trim().length > 0 ? (
            // Search Results Pane
            <div className="p-2 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-base-content/40 px-2 block mb-1">
                Global Users
              </span>
              {isSearchingUsers ? (
                <div className="flex justify-center py-4">
                  <span className="loading loading-spinner text-primary loading-sm"></span>
                </div>
              ) : searchResultUsers.length > 0 ? (
                searchResultUsers.map((userVal) => (
                  <button
                    key={userVal.id}
                    onClick={() => handleStartConversation(userVal)}
                    className="w-full flex items-center gap-3 p-2 hover:bg-base-200 rounded-xl transition-all"
                  >
                    <div className="avatar">
                      <div className="w-10 h-10 rounded-full">
                        <img
                          src={userVal.profilePicture || `https://ui-avatars.com/api/?name=${userVal.name}&background=random`}
                          alt={userVal.name}
                        />
                      </div>
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-sm">{userVal.name}</h4>
                      <p className="text-xs text-base-content/50">@{userVal.username}</p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-xs text-base-content/40 px-2">No users user found</p>
              )}
            </div>
          ) : (
            // Active Conversations
            chats.length > 0 ? (
              <div className="p-2 space-y-1">
                {chats.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveChat(c)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                      activeChat?.id === c.id ? 'bg-primary text-white' : 'hover:bg-base-200 text-base-content'
                    }`}
                  >
                    <div className="avatar">
                      <div className="w-11 h-11 rounded-full">
                        <img src={getChatAvatar(c)} alt={getChatName(c)} />
                      </div>
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <h4 className="font-bold text-sm truncate">{getChatName(c)}</h4>
                      <p className={`text-xs truncate ${activeChat?.id === c.id ? 'text-white/80' : 'text-base-content/50'}`}>
                        {c.type === 'GROUP' ? 'Group Convo' : `@${c.members?.find((m) => m.id !== currentUser?.id)?.username}`}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-base-content/40 p-8 text-center">
                <IoChatbubbleEllipsesOutline className="text-5xl mb-3 opacity-30" />
                <p className="font-medium text-base-content/60">No conversations yet</p>
                <p className="text-xs mt-1">Start a new chat by typing friend username inside search above!</p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Main chat window */}
      <div className={`flex-1 flex flex-col bg-base-200/30 ${activeChat ? 'flex' : 'hidden md:flex'}`}>
        {activeChat ? (
          <>
            {/* Header */}
            <div 
              onClick={handleOpenRecipientProfile} 
              className="flex items-center justify-between p-4 border-b border-base-300 bg-base-100 cursor-pointer hover:bg-base-200/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <button 
                  onClick={(e) => { e.stopPropagation(); setActiveChat(null); }} 
                  className="btn btn-ghost btn-sm btn-circle md:hidden"
                >
                  <IoArrowBackOutline className="text-xl" />
                </button>
                <div className="avatar">
                  <div className="w-10 h-10 rounded-full">
                    <img src={getChatAvatar(activeChat)} alt={getChatName(activeChat)} />
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">{getChatName(activeChat)}</h3>
                  <span className="text-xs text-success font-medium">Click to view profile</span>
                </div>
              </div>
            </div>

            {/* Message Pane */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((msg) => {
                const isSelf = msg.sender?.id === currentUser?.id;
                return (
                  <div key={msg.id} className={`chat ${isSelf ? 'chat-end' : 'chat-start'}`}>
                    <div className="chat-image avatar">
                      <div className="w-8 h-8 rounded-full">
                        <img
                          src={
                            msg.sender?.profilePicture ||
                            `https://ui-avatars.com/api/?name=${msg.sender?.name || 'User'}&background=random`
                          }
                          alt={msg.sender?.name}
                        />
                      </div>
                    </div>
                    <div className="chat-header text-[10px] text-base-content/40 mb-0.5">
                      {msg.sender?.name}
                    </div>
                    <div className={`chat-bubble text-[14px] ${isSelf ? 'chat-bubble-primary text-white' : 'bg-base-100 border border-base-200'}`}>
                      {msg.content}
                    </div>
                    <div className="chat-footer opacity-50 text-[10px] mt-0.5">
                      {formatMsgTime(msg.createdAt)}
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {typingUsers.size > 0 && Array.from(typingUsers).map((u) => (
                <div key={u} className="chat chat-start">
                  <div className="chat-bubble bg-base-150 text-[13px] italic flex items-center gap-1.5 py-2">
                    <span className="loading loading-dots loading-xs"></span>
                    <span>{u} is typing...</span>
                  </div>
                </div>
              ))}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Action Panel */}
            <form onSubmit={handleSendMessage} className="p-4 bg-base-100 border-t border-base-300 flex gap-3">
              <input
                type="text"
                placeholder="Type your message..."
                value={newMessage}
                onChange={handleInputChange}
                className="input input-bordered flex-1 rounded-xl focus:border-primary text-sm"
              />
              <button type="submit" className="btn btn-primary rounded-xl px-5">
                <IoSendOutline />
              </button>
            </form>
          </>
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center text-center p-8">
            <div className="text-7xl mb-4">💬</div>
            <h2 className="text-xl font-bold text-base-content/70">Select a chat</h2>
            <p className="text-sm text-base-content/40 mt-1 max-w-sm">
              Choose a conversation from the sidebar or look up a username to start messaging right away!
            </p>
          </div>
        )}
      </div>

      {/* Instagram-like Profile Modal */}
      <AnimatePresence>
        {isProfileModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-base-100 border border-base-300 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
              {/* Header Bar */}
              <div className="p-4 flex items-center justify-between border-b border-base-200">
                <span className="font-bold text-gradient text-lg">User Profile Information</span>
                <button 
                  onClick={() => setIsProfileModalOpen(false)}
                  className="btn btn-ghost btn-sm btn-circle"
                >
                  <IoCloseOutline className="text-2xl" />
                </button>
              </div>

              {/* Profile Body */}
              {isLoadingProfile ? (
                <div className="flex-1 flex flex-col items-center justify-center py-24">
                  <span className="loading loading-spinner loading-lg text-primary"></span>
                  <p className="text-sm text-base-content/50 mt-2 font-medium">Fetching profile...</p>
                </div>
              ) : profileUser ? (
                <div className="flex-1 overflow-y-auto">
                  {/* Cover Photo Header */}
                  <div className="h-44 relative w-full bg-base-300 overflow-hidden">
                    {profileUser.coverImage ? (
                      <img 
                        src={profileUser.coverImage} 
                        alt="Cover border" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full gradient-primary opacity-80" />
                    )}
                  </div>

                  {/* Profile Info Section */}
                  <div className="px-6 pb-6 relative">
                    {/* Avatar overlapping cover boundary */}
                    <div className="absolute -top-16 left-6 ring-4 ring-base-100 rounded-full overflow-hidden w-28 h-28 bg-base-100 shadow-md">
                      <img 
                        src={profileUser.profilePicture || `https://ui-avatars.com/api/?name=${profileUser.name}&background=00a884&color=fff`} 
                        alt={profileUser.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Stats & Actions */}
                    <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      {/* Placeholder space on left to align with avatar */}
                      <div className="sm:w-28" />

                      {/* Stats counters */}
                      <div className="flex gap-6 items-center flex-1 justify-around sm:justify-end">
                        <div className="text-center">
                          <span className="block font-extrabold text-lg text-base-content">{profileVideos.length}</span>
                          <span className="text-xs text-base-content/50 uppercase tracking-widest font-semibold">Videos</span>
                        </div>
                        <div className="text-center">
                          <span className="block font-extrabold text-lg text-base-content">
                            {profileUser.online ? <span className="text-success">Active</span> : <span className="text-base-content/55">Offline</span>}
                          </span>
                          <span className="text-xs text-base-content/50 uppercase tracking-widest font-semibold">Status</span>
                        </div>
                      </div>
                    </div>

                    {/* Meta info */}
                    <div className="mt-6">
                      <h2 className="text-2xl font-black tracking-tight">{profileUser.name}</h2>
                      <p className="text-primary font-medium text-sm">@{profileUser.username}</p>
                      
                      {profileUser.bio ? (
                        <p className="mt-3 text-sm text-base-content/80 leading-relaxed font-normal p-3 bg-base-200/50 rounded-2xl border border-base-200">
                          {profileUser.bio}
                        </p>
                      ) : (
                        <p className="mt-2 text-xs text-base-content/40 italic">No biographical description available.</p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-y-2 gap-x-4 text-xs text-base-content/50">
                        <span className="flex items-center gap-1">
                          <IoCalendarOutline />
                          Joined {new Date(profileUser.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Videos Instagram-like Grid */}
                  <div className="border-t border-base-200 p-6">
                    <h3 className="font-bold text-sm tracking-widest text-base-content/40 uppercase mb-4 flex items-center gap-1.5">
                      <IoVideocamOutline className="text-lg" />
                      Uploaded Content
                    </h3>

                    {profileVideos.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {profileVideos.map((video) => (
                          <div 
                            key={video.id} 
                            className="bg-base-200 border border-base-350 rounded-2xl overflow-hidden group relative aspect-[4/5] shadow-sm hover:shadow-md transition-all cursor-pointer"
                          >
                            {/* Thumbnail */}
                            {video.thumbnailUrl ? (
                              <img 
                                src={video.thumbnailUrl} 
                                alt={video.title} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-secondary/15 flex items-center justify-center">
                                <IoVideocamOutline className="text-4xl text-primary/40" />
                              </div>
                            )}

                            {/* Hover info layer overlay */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 text-white">
                              <h4 className="font-bold text-xs truncate leading-snug">{video.title}</h4>
                              <p className="text-[10px] text-white/70 line-clamp-1">{video.category || 'General'}</p>
                              
                              <div className="flex items-center gap-3 mt-2 text-[10px] text-white/50 border-t border-white/10 pt-1.5">
                                <span className="flex items-center gap-0.5">
                                  <IoHeartOutline className="text-xs text-rose-500" />
                                  {video.likesCount || 0}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 bg-base-200/30 rounded-2xl border border-dashed border-base-300">
                        <IoVideocamOutline className="text-4xl text-base-content/20 mb-2" />
                        <p className="text-xs text-base-content/40 font-medium">No videos uploaded by this user yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatPage;
