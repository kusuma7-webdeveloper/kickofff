import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, InputGroup, Dropdown } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import MessageBubble from './MessageBubble';
import axios from 'axios';

const ChatWindow = ({ selectedUser, onBack }) => {
  const { user } = useAuth();
  const { sendMessage, messages, setMessages, typingUsers, sendTyping, onlineUsers } = useSocket();
  const [newMessage, setNewMessage] = useState('');
  const [conversationMessages, setConversationMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (selectedUser) {
      fetchMessages();
    }
  }, [selectedUser]);

  useEffect(() => {
    // Filter messages for current conversation
    const filteredMessages = messages.filter(msg => 
      (msg.sender._id === user._id && msg.receiver._id === selectedUser._id) ||
      (msg.sender._id === selectedUser._id && msg.receiver._id === user._id)
    );
    setConversationMessages(filteredMessages);
  }, [messages, selectedUser, user]);

  useEffect(() => {
    scrollToBottom();
  }, [conversationMessages]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`https://backend-8kxl.onrender.com/api/messages/conversation/${selectedUser._id}`);
      setConversationMessages(response.data.messages);
      
      // Mark messages as read
      await axios.put(`https://backend-8kxl.onrender.com/api/messages/mark-read/${selectedUser._id}`);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && selectedUser) {
      sendMessage(selectedUser._id, newMessage.trim());
      setNewMessage('');
      
      // Stop typing indicator
      if (isTyping) {
        sendTyping(selectedUser._id, false);
        setIsTyping(false);
      }
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!isTyping) {
      setIsTyping(true);
      sendTyping(selectedUser._id, true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTyping(selectedUser._id, false);
    }, 1000);
  };

  const handleFileUpload = async (file) => {
    if (!file || !selectedUser) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('receiverId', selectedUser._id);

    try {
      const response = await axios.post('https://backend-8kxl.onrender.com/api/messages/send-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Message will be added via socket event
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const getOnlineStatus = () => {
    return onlineUsers.has(selectedUser._id) ? 'online' : 'offline';
  };

  const formatLastSeen = (lastSeen) => {
    const date = new Date(lastSeen);
    const now = new Date();
    const diffInMinutes = (now - date) / (1000 * 60);
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${Math.floor(diffInMinutes)}m ago`;
    
    const diffInHours = diffInMinutes / 60;
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div 
        className="p-3 border-bottom d-flex align-items-center"
        style={{ 
          backgroundColor: 'var(--color-card-background)',
          borderColor: 'var(--color-border)'
        }}
      >
        <Button
          variant="link"
          className="p-0 me-3 d-md-none"
          onClick={onBack}
          style={{ color: 'var(--color-text-secondary)' }}
        >
          ←
        </Button>
        
        <div className="d-flex align-items-center flex-grow-1">
          <div className="position-relative me-3">
            <div 
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: '45px',
                height: '45px',
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-text-primary)',
                fontWeight: 'bold'
              }}
            >
              {selectedUser?.username?.charAt(0).toUpperCase()}
            </div>
            <span 
              className={`online-indicator ${getOnlineStatus()}`}
              style={{
                position: 'absolute',
                bottom: '2px',
                right: '2px',
                border: '2px solid white'
              }}
            ></span>
          </div>
          
          <div>
            <h6 className="mb-0" style={{ color: 'var(--color-text-primary)' }}>
              {selectedUser?.username}
            </h6>
            <small style={{ color: 'var(--color-text-muted)' }}>
              {getOnlineStatus() === 'online' 
                ? 'Online' 
                : `Last seen ${formatLastSeen(selectedUser?.lastSeen)}`
              }
            </small>
          </div>
        </div>

        <Dropdown>
          <Dropdown.Toggle 
            variant="link" 
            className="p-0 border-0"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            ⋮
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item>View Profile</Dropdown.Item>
            <Dropdown.Item>Clear Chat</Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item className="text-danger">Block User</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>

      {/* Messages Area */}
      <div 
        className="flex-grow-1 p-3"
        style={{ 
          overflowY: 'auto',
          backgroundColor: 'var(--color-background)',
          maxHeight: 'calc(100vh - 140px)'
        }}
      >
        {loading ? (
          <div className="text-center p-4">
            <div className="spinner-border" style={{ color: 'var(--color-primary)' }} />
          </div>
        ) : conversationMessages.length === 0 ? (
          <div className="text-center p-4">
            <div 
              style={{ 
                fontSize: '3rem', 
                color: 'var(--color-text-muted)',
                marginBottom: 'var(--spacing-md)'
              }}
            >
              👋
            </div>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Start a conversation with {selectedUser?.username}
            </p>
          </div>
        ) : (
          <>
            {conversationMessages.map((message, index) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={message.sender._id === user._id}
                showAvatar={
                  index === 0 || 
                  conversationMessages[index - 1].sender._id !== message.sender._id
                }
              />
            ))}
            
            {/* Typing Indicator */}
            {typingUsers.get(selectedUser._id) && (
              <div className="d-flex align-items-center mb-3">
                <div 
                  className="rounded-circle d-flex align-items-center justify-content-center me-2"
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: 'var(--color-accent)',
                    fontSize: '0.8rem',
                    fontWeight: 'bold'
                  }}
                >
                  {selectedUser?.username?.charAt(0).toUpperCase()}
                </div>
                <div 
                  className="px-3 py-2"
                  style={{
                    backgroundColor: 'var(--color-received-bubble)',
                    borderRadius: 'var(--border-radius-lg)',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <div 
        className="p-3 border-top"
        style={{ 
          backgroundColor: 'var(--color-card-background)',
          borderColor: 'var(--color-border)'
        }}
      >
        <Form onSubmit={handleSendMessage}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={handleTyping}
              style={{
                borderRadius: 'var(--border-radius-lg)',
                border: '1px solid var(--color-border)',
                marginRight: 'var(--spacing-sm)'
              }}
            />
            
            <input
              type="file"
              id="file-upload"
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files[0]) {
                  handleFileUpload(e.target.files[0]);
                  e.target.value = '';
                }
              }}
            />
            
            <Button
              variant="outline-secondary"
              onClick={() => document.getElementById('file-upload').click()}
              style={{
                borderRadius: 'var(--border-radius-lg)',
                marginRight: 'var(--spacing-sm)',
                border: '1px solid var(--color-border)'
              }}
            >
              📎
            </Button>
            
            <Button
              type="submit"
              disabled={!newMessage.trim()}
              style={{
                backgroundColor: 'var(--color-primary)',
                borderColor: 'var(--color-primary)',
                borderRadius: 'var(--border-radius-lg)',
                minWidth: '60px'
              }}
            >
              Send
            </Button>
          </InputGroup>
        </Form>
      </div>
    </div>
  );
};

export default ChatWindow;
