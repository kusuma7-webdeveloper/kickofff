import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(undefined);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Map());

  useEffect(() => {
    if (user && token) {
      const newSocket = io('https://backend-8kxl.onrender.com', {
        auth: {
          token: token
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setSocket(newSocket);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setSocket(null);
      });

      // Handle incoming messages
      newSocket.on('messageReceived', (data) => {
        setMessages(prev => [...prev, data.message]);
        
        // Auto-mark as delivered
        newSocket.emit('messageDelivered', { messageId: data.message._id });
      });

      // Handle message sent confirmation
      newSocket.on('messageSent', (data) => {
        setMessages(prev => [...prev, data.message]);
      });

      // Handle message delivery status
      newSocket.on('messageDelivered', (data) => {
        setMessages(prev => prev.map(msg => 
          msg._id === data.messageId 
            ? { ...msg, status: 'delivered', deliveredAt: data.deliveredAt }
            : msg
        ));
      });

      // Handle message read status
      newSocket.on('messageRead', (data) => {
        setMessages(prev => prev.map(msg => 
          msg._id === data.messageId 
            ? { ...msg, status: 'read', readAt: data.readAt }
            : msg
        ));
      });

      // Handle user online status
      newSocket.on('userOnline', (data) => {
        setOnlineUsers(prev => {
          const newSet = new Set(prev);
          newSet.add(data.userId);
          return newSet;
        });
      });

      newSocket.on('userOffline', (data) => {
        setOnlineUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(data.userId);
          return newSet;
        });
      });

      // Handle typing indicators
      newSocket.on('userTyping', (data) => {
        setTypingUsers(prev => {
          const newMap = new Map(prev);
          if (data.isTyping) {
            newMap.set(data.userId, true);
          } else {
            newMap.delete(data.userId);
          }
          return newMap;
        });
      });

      // Handle errors
      newSocket.on('error', (error) => {
        console.error('Socket error:', error.message);
      });

      return () => {
        newSocket.close();
      };
    }
  }, [user, token]);

  const sendMessage = (receiverId, content, messageType = 'text') => {
    if (socket) {
      socket.emit('sendMessage', {
        receiverId,
        content,
        messageType
      });
    }
  };

  const markMessageAsRead = (messageId) => {
    if (socket) {
      socket.emit('messageRead', { messageId });
    }
  };

  const markMessageAsDelivered = (messageId) => {
    if (socket) {
      socket.emit('messageDelivered', { messageId });
    }
  };

  const sendTyping = (receiverId, isTyping) => {
    if (socket) {
      socket.emit('typing', { receiverId, isTyping });
    }
  };

  const value = {
    socket,
    onlineUsers,
    sendMessage,
    markMessageAsRead,
    markMessageAsDelivered,
    sendTyping,
    messages,
    setMessages,
    typingUsers
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
