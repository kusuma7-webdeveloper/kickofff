import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import PostCard from './PostCard';
import CreatePost from './CreatePost';
import axios from 'axios';

const PostsFeed = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`https://backend-8kxl.onrender.com/api/posts?page=${pageNum}&limit=10`);
      
      if (pageNum === 1) {
        setPosts(response.data.posts);
      } else {
        setPosts(prev => [...prev, ...response.data.posts]);
      }
      
      setHasMore(response.data.pagination.hasNext);
      setPage(pageNum);
      setError('');
    } catch (error) {
      console.error('Error fetching posts:', error);
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (postData) => {
    try {
      const response = await axios.post('https://backend-8kxl.onrender.com/api/posts', postData);
      setPosts(prev => [response.data.post, ...prev]);
      setShowCreatePost(false);
      return { success: true };
    } catch (error) {
      console.error('Error creating post:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to create post' 
      };
    }
  };

  const handleLikePost = async (postId) => {
    try {
      const response = await axios.post(`https://backend-8kxl.onrender.com/api/posts/${postId}/like`);
      setPosts(prev => prev.map(post => 
        post._id === postId 
          ? { ...post, likes: response.data.likes }
          : post
      ));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleAddComment = async (postId, commentText) => {
    try {
      const response = await axios.post(`https://backend-8kxl.onrender.com/api/posts/${postId}/comment`, {
        text: commentText
      });
      setPosts(prev => prev.map(post => 
        post._id === postId 
          ? { ...post, comments: response.data.comments }
          : post
      ));
      return { success: true };
    } catch (error) {
      console.error('Error adding comment:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to add comment' 
      };
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await axios.delete(`https://backend-8kxl.onrender.com/api/posts/${postId}`);
      setPosts(prev => prev.filter(post => post._id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const loadMorePosts = () => {
    if (hasMore && !loading) {
      fetchPosts(page + 1);
    }
  };

  return (
    <div style={{ 
      backgroundColor: 'var(--color-background)', 
      minHeight: '100vh',
      padding: 'var(--spacing-lg)'
    }}>
      <Container fluid>
        <Row className="justify-content-center">
          <Col lg={8} md={10}>
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 style={{ color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
                  Posts Feed
                </h2>
                <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                  Share your thoughts with the community
                </p>
              </div>
              <Button
                onClick={() => setShowCreatePost(true)}
                style={{
                  backgroundColor: 'var(--color-primary)',
                  borderColor: 'var(--color-primary)',
                  borderRadius: 'var(--border-radius-lg)',
                  padding: 'var(--spacing-sm) var(--spacing-lg)',
                  fontWeight: '500'
                }}
              >
                ✨ Create Post
              </Button>
            </div>

            {/* Error Alert */}
            {error && (
              <Alert variant="danger" className="mb-4">
                {error}
              </Alert>
            )}

            {/* Create Post Modal */}
            {showCreatePost && (
              <CreatePost
                onSubmit={handleCreatePost}
                onClose={() => setShowCreatePost(false)}
              />
            )}

            {/* Posts List */}
            <div className="posts-container">
              {posts.length === 0 && !loading ? (
                <div className="text-center py-5">
                  <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-lg)' }}>
                    📝
                  </div>
                  <h4 style={{ color: 'var(--color-text-secondary)' }}>
                    No posts yet
                  </h4>
                  <p style={{ color: 'var(--color-text-muted)' }}>
                    Be the first to share your thoughts!
                  </p>
                  <Button
                    onClick={() => setShowCreatePost(true)}
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      borderColor: 'var(--color-primary)',
                      borderRadius: 'var(--border-radius-lg)',
                      marginTop: 'var(--spacing-md)'
                    }}
                  >
                    Create First Post
                  </Button>
                </div>
              ) : (
                posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    currentUser={user}
                    onLike={handleLikePost}
                    onComment={handleAddComment}
                    onDelete={handleDeletePost}
                  />
                ))
              )}

              {/* Load More Button */}
              {hasMore && posts.length > 0 && (
                <div className="text-center mt-4">
                  <Button
                    variant="outline-primary"
                    onClick={loadMorePosts}
                    disabled={loading}
                    style={{
                      borderColor: 'var(--color-primary)',
                      color: 'var(--color-primary)',
                      borderRadius: 'var(--border-radius-lg)',
                      padding: 'var(--spacing-sm) var(--spacing-xl)'
                    }}
                  >
                    {loading ? 'Loading...' : 'Load More Posts'}
                  </Button>
                </div>
              )}

              {/* Loading Indicator */}
              {loading && posts.length === 0 && (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default PostsFeed;
