import { createContext, useContext, useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [stompClient, setStompClient] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const token = sessionStorage.getItem('accessToken');
      const wsUrl = import.meta.env.VITE_WS_URL || (import.meta.env.PROD ? 'wss://mgc1iipp.up.railway.app/ws' : 'ws://localhost:7474/ws');
      
      // Convert HTTP url to WS url
      const brokerURL = wsUrl.replace(/^http/, 'ws');

      const client = new Client({
        brokerURL: brokerURL,
        connectHeaders: {
          Authorization: `Bearer ${token}`,
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        debug: (str) => {
          console.log('WS Debug: ', str);
        }
      });

      client.onConnect = (frame) => {
        console.log('WebSocket STOMP connected!');
        
        // Subscribe to real-time user-specific notifications
        client.subscribe('/user/queue/notifications', (message) => {
          try {
            const notification = JSON.parse(message.body);
            if (notification.type === 'VIDEO_UPLOAD') {
              toast.success(notification.message, {
                duration: 5000,
                icon: '🔔',
              });
              // Dispatch a window event to notify other components (like NotificationsPage)
              window.dispatchEvent(new CustomEvent('new-notification', { detail: notification }));
            }
          } catch (error) {
            console.error('Failed to parse WebSocket message', error);
          }
        });
      };

      client.onStompError = (frame) => {
        console.error('STOMP error:', frame);
      };

      client.activate();
      setStompClient(client);

      return () => {
        client.deactivate();
      };
    } else {
      if (stompClient) {
        stompClient.deactivate();
        setStompClient(null);
      }
    }
  }, [user]);

  // Keep compatibility with frontend using 'socket'
  return (
    <SocketContext.Provider value={{ socket: stompClient, onlineUsers: [] }}>
      {children}
    </SocketContext.Provider>
  );
};
