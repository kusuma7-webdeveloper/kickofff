import React, { useState } from 'react';
import { Card, Form, ListGroup, Badge, Button, Dropdown } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';

const Sidebar = ({ conversations, users, onUserSelect, onShowProfile, selectedUser }) => {
  const { user, logout } = useAuth();
  const { onlineUsers } = useSocket();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('conversations');

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredConversations = conversations.filter(conv => {
    const otherUser = conv.participants.find(p => p._id !== user._id);
    return otherUser?.username.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const formatLastSeen = (lastSeen) => {
    const date = new Date(lastSeen);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    return date.toLocaleDateString();
  };

  const getOnlineStatus = (userId) => {
    return onlineUsers.has(userId) ? 'online' : 'offline';
  };

  return (
    <div 
      className="glass-effect"
      style={{ 
        height: '100vh', 
        background: 'rgba(255, 255, 255, 0.95)',
        borderRight: '1px solid rgba(229, 231, 235, 0.8)',
        backdropFilter: 'blur(20px)'
      }}
    >
      {/* Header */}
      <div 
        className="p-3 border-bottom" 
        style={{ borderColor: 'rgba(229, 231, 235, 0.8)' }}
      >
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="d-flex align-items-center">
            <div 
              className="rounded-circle me-2 d-flex align-items-center justify-content-center floating-animation"
              style={{
                width: '40px',
                height: '40px',
                background: 'linear-gradient(135deg, #A5B4FC 0%, #9333ea 100%)',
                color: 'white',
                fontWeight: 'bold',
                boxShadow: '0 4px 15px rgba(165, 180, 252, 0.4)'
              }}
            >
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h6 className="mb-0 gradient-text" style={{ fontWeight: '600' }}>
                {user?.username}
              </h6>
              <small style={{ color: '#9CA3AF' }}>
                <span className="online-indicator online"></span>
                Online
              </small>
            </div>
          </div>
          
          <Dropdown>
            <Dropdown.Toggle 
              variant="link" 
              className="p-0 border-0"
              style={{ color: '#6B7280', fontSize: '20px', fontWeight: 'bold' }}
            >
              ⋮
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={onShowProfile}>
                Profile Settings
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={logout} className="text-danger">
                Logout
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>

        {/* Search */}
        <Form.Control
          type="text"
          placeholder="Search conversations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-control"
          style={{
            borderRadius: '12px',
            border: '2px solid rgba(229, 231, 235, 0.8)',
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)'
          }}
        />
      </div>

      {/* Tabs */}
      <div className="p-2 border-bottom" style={{ borderColor: 'rgba(229, 231, 235, 0.8)' }}>
        <div className="btn-group w-100" role="group">
          <Button
            variant={activeTab === 'conversations' ? 'primary' : 'outline-secondary'}
            size="sm"
            onClick={() => setActiveTab('conversations')}
            className="btn-primary"
            style={{
              borderRadius: '8px',
              marginRight: '4px'
            }}
          >
            Chats
          </Button>
          <Button
            variant={activeTab === 'users' ? 'primary' : 'outline-secondary'}
            size="sm"
            onClick={() => setActiveTab('users')}
            className="btn-primary"
            style={{
              borderRadius: '8px'
            }}
          >
            Users
          </Button>
        </div>
      </div>

      {/* Content */}
      <div style={{ height: 'calc(100vh - 200px)', overflowY: 'auto' }}>
        {activeTab === 'conversations' ? (
          <ListGroup variant="flush">
            {filteredConversations.length === 0 ? (
              <div className="text-center p-4">
                <p style={{ color: '#9CA3AF' }}>
                  No conversations yet
                </p>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const otherUser = conversation.participants.find(p => p._id !== user._id);
                const isSelected = selectedUser?._id === otherUser?._id;
                const unreadCount = conversation.unreadCount?.get?.(user._id) || 0;
                
                return (
                  <ListGroup.Item
                    key={conversation._id}
                    action
                    onClick={() => onUserSelect(otherUser)}
                    className={`border-0 ${isSelected ? 'active' : ''}`}
                    style={{
                      backgroundColor: isSelected ? '#A5B4FC' : 'transparent',
                      color: isSelected ? 'white' : '#1F2937',
                      cursor: 'pointer',
                      padding: '16px'
                    }}
                  >
                    <div className="d-flex align-items-center">
                      <div className="position-relative me-3">
                        <div 
                          className="rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            width: '45px',
                            height: '45px',
                            backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : '#FBCFE8',
                            color: isSelected ? 'white' : '#1F2937',
                            fontWeight: 'bold'
                          }}
                        >
                          {otherUser?.username?.charAt(0).toUpperCase()}
                        </div>
                        <span 
                          className={`online-indicator ${getOnlineStatus(otherUser?._id)}`}
                          style={{
                            position: 'absolute',
                            bottom: '2px',
                            right: '2px',
                            border: '2px solid white'
                          }}
                        ></span>
                      </div>
                      
                      <div className="flex-grow-1 min-w-0">
                        <div className="d-flex justify-content-between align-items-start">
                          <h6 className="mb-1 text-truncate">
                            {otherUser?.username}
                          </h6>
                          {conversation.lastMessageAt && (
                            <small style={{ 
                              color: isSelected ? 'rgba(255,255,255,0.8)' : '#9CA3AF' 
                            }}>
                              {formatLastSeen(conversation.lastMessageAt)}
                            </small>
                          )}
                        </div>
                        
                        <div className="d-flex justify-content-between align-items-center">
                          <p 
                            className="mb-0 text-truncate" 
                            style={{ 
                              fontSize: '0.9rem',
                              color: isSelected ? 'rgba(255,255,255,0.8)' : '#9CA3AF'
                            }}
                          >
                            {conversation.lastMessage?.content || 'No messages yet'}
                          </p>
                          {unreadCount > 0 && (
                            <Badge 
                              bg="danger" 
                              pill
                              style={{
                                fontSize: '0.75rem',
                                marginLeft: '4px'
                              }}
                            >
                              {unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </ListGroup.Item>
                );
              })
            )}
          </ListGroup>
        ) : (
          <ListGroup variant="flush">
            {filteredUsers.length === 0 ? (
              <div className="text-center p-4">
                <p style={{ color: '#9CA3AF' }}>
                  No users found
                </p>
              </div>
            ) : (
              filteredUsers.map((userItem) => {
                const isSelected = selectedUser?._id === userItem._id;
                
                return (
                  <ListGroup.Item
                    key={userItem._id}
                    action
                    onClick={() => onUserSelect(userItem)}
                    className={`border-0 ${isSelected ? 'active' : ''}`}
                    style={{
                      backgroundColor: isSelected ? '#A5B4FC' : 'transparent',
                      color: isSelected ? 'white' : '#1F2937',
                      cursor: 'pointer',
                      padding: '16px'
                    }}
                  >
                    <div className="d-flex align-items-center">
                      <div className="position-relative me-3">
                        <div 
                          className="rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            width: '45px',
                            height: '45px',
                            backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : '#FBCFE8',
                            color: isSelected ? 'white' : '#1F2937',
                            fontWeight: 'bold'
                          }}
                        >
                          {userItem.username.charAt(0).toUpperCase()}
                        </div>
                        <span 
                          className={`online-indicator ${getOnlineStatus(userItem._id)}`}
                          style={{
                            position: 'absolute',
                            bottom: '2px',
                            right: '2px',
                            border: '2px solid white'
                          }}
                        ></span>
                      </div>
                      
                      <div className="flex-grow-1">
                        <h6 className="mb-1">{userItem.username}</h6>
                        <p 
                          className="mb-0" 
                          style={{ 
                            fontSize: '0.9rem',
                            color: isSelected ? 'rgba(255,255,255,0.8)' : '#9CA3AF'
                          }}
                        >
                          {getOnlineStatus(userItem._id) === 'online' 
                            ? 'Online' 
                            : `Last seen ${formatLastSeen(userItem.lastSeen)}`
                          }
                        </p>
                      </div>
                    </div>
                  </ListGroup.Item>
                );
              })
            )}
          </ListGroup>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
