import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Nav } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import Sidebar from './Sidebar';
import ChatWindow from './ChatWindow';
import UserProfile from './UserProfile';
import PostsFeed from '../Posts/PostsFeed';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [selectedUser, setSelectedUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');

  useEffect(() => {
    fetchConversations();
    fetchUsers();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('https://backend-8kxl.onrender.com/api/messages/conversations');
      setConversations(response.data.conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('https://backend-8kxl.onrender.com/api/users');
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleUserSelect = (selectedUser) => {
    setSelectedUser(selectedUser);
    setShowProfile(false);
  };

  const handleShowProfile = () => {
    setShowProfile(true);
    setSelectedUser(null);
  };

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh' }}>
      <Container fluid className="h-100">
        <Row className="h-100">
          {/* Sidebar */}
          <Col md={4} lg={3} className="p-0">
            <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
              {/* Navigation Tabs */}
              <Nav 
                variant="pills" 
                className="justify-content-center p-3"
                style={{ backgroundColor: 'var(--color-card-background)' }}
              >
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'chat'}
                    onClick={() => {
                      setActiveTab('chat');
                      setShowProfile(false);
                    }}
                    style={{
                      backgroundColor: activeTab === 'chat' ? 'var(--color-primary)' : 'transparent',
                      color: activeTab === 'chat' ? 'white' : 'var(--color-text-primary)',
                      borderRadius: 'var(--border-radius-lg)',
                      marginRight: 'var(--spacing-sm)'
                    }}
                  >
                    💬 Chat
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'posts'}
                    onClick={() => {
                      setActiveTab('posts');
                      setSelectedUser(null);
                      setShowProfile(false);
                    }}
                    style={{
                      backgroundColor: activeTab === 'posts' ? 'var(--color-primary)' : 'transparent',
                      color: activeTab === 'posts' ? 'white' : 'var(--color-text-primary)',
                      borderRadius: 'var(--border-radius-lg)'
                    }}
                  >
                    📝 Posts
                  </Nav.Link>
                </Nav.Item>
              </Nav>

              {/* Sidebar Content */}
              <div style={{ flex: 1, overflow: 'hidden' }}>
                {activeTab === 'chat' && (
                  <Sidebar
                    conversations={conversations}
                    users={users}
                    onUserSelect={handleUserSelect}
                    onShowProfile={handleShowProfile}
                    selectedUser={selectedUser}
                  />
                )}
                {activeTab === 'posts' && (
                  <div className="p-3">
                    <div className="text-center">
                      <h5 style={{ color: 'var(--color-text-primary)' }}>Posts Feed</h5>
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                        Share your thoughts with everyone
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Col>

          {/* Main Content */}
          <Col md={8} lg={9} className="p-0">
            {showProfile ? (
              <UserProfile onClose={() => setShowProfile(false)} />
            ) : activeTab === 'posts' ? (
              <PostsFeed />
            ) : selectedUser ? (
              <ChatWindow
                selectedUser={selectedUser}
                onBack={() => setSelectedUser(null)}
              />
            ) : (
              <div className="d-flex align-items-center justify-content-center h-100">
                <div className="text-center">
                  <div 
                    style={{ 
                      fontSize: '4rem', 
                      color: 'var(--color-text-muted)',
                      marginBottom: 'var(--spacing-lg)'
                    }}
                  >
                    💬
                  </div>
                  <h3 style={{ color: 'var(--color-text-secondary)' }}>
                    Welcome to Chat App
                  </h3>
                  <p style={{ color: 'var(--color-text-muted)' }}>
                    Select a conversation to start chatting
                  </p>
                </div>
              </div>
            )}
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Dashboard;
