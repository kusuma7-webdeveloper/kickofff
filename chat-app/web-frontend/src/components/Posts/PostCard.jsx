import React, { useState } from 'react';
import { Card, Button, Form, Dropdown, Badge } from 'react-bootstrap';
import { formatDistanceToNow } from 'date-fns';

const PostCard = ({ post, currentUser, onLike, onComment, onDelete }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(
    post.likes.some(like => like.user._id === currentUser._id)
  );

  const handleLike = async () => {
    await onLike(post._id);
    setIsLiked(!isLiked);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (commentText.trim()) {
      const result = await onComment(post._id, commentText.trim());
      if (result.success) {
        setCommentText('');
      }
    }
  };

  const getInitials = (username) => {
    return username ? username.charAt(0).toUpperCase() : '?';
  };

  const isAuthor = post.author._id === currentUser._id;

  return (
    <Card 
      className="mb-4 slide-in"
      style={{
        backgroundColor: 'var(--color-card-background)',
        border: 'none',
        borderRadius: 'var(--border-radius-xl)',
        boxShadow: 'var(--shadow-md)',
        overflow: 'hidden'
      }}
    >
      <Card.Body style={{ padding: 'var(--spacing-xl)' }}>
        {/* Post Header */}
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div className="d-flex align-items-center">
            {/* Avatar */}
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '1.2rem',
                fontWeight: '600',
                marginRight: 'var(--spacing-md)'
              }}
            >
              {post.author.avatar ? (
                <img
                  src={post.author.avatar}
                  alt={post.author.username}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
              ) : (
                getInitials(post.author.username)
              )}
            </div>

            {/* Author Info */}
            <div>
              <h6 style={{ 
                color: 'var(--color-text-primary)', 
                margin: 0,
                fontWeight: '600'
              }}>
                {post.author.username}
              </h6>
              <small style={{ color: 'var(--color-text-muted)' }}>
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </small>
            </div>
          </div>

          {/* Actions Dropdown */}
          {isAuthor && (
            <Dropdown>
              <Dropdown.Toggle
                variant="link"
                style={{
                  color: 'var(--color-text-muted)',
                  border: 'none',
                  padding: '0.25rem',
                  fontSize: '1.2rem'
                }}
              >
                ⋯
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item
                  onClick={() => onDelete(post._id)}
                  style={{ color: '#dc3545' }}
                >
                  🗑️ Delete Post
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          )}
        </div>

        {/* Post Content */}
        <div className="mb-3">
          <h5 style={{ 
            color: 'var(--color-text-primary)', 
            marginBottom: 'var(--spacing-sm)',
            fontWeight: '600'
          }}>
            {post.title}
          </h5>
          <p style={{ 
            color: 'var(--color-text-secondary)', 
            lineHeight: '1.6',
            margin: 0
          }}>
            {post.description}
          </p>
        </div>

        {/* Post Actions */}
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="d-flex align-items-center gap-3">
            {/* Like Button */}
            <Button
              variant="link"
              onClick={handleLike}
              className="p-0 d-flex align-items-center"
              style={{
                color: isLiked ? 'var(--color-accent)' : 'var(--color-text-muted)',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: '500'
              }}
            >
              {isLiked ? '❤️' : '🤍'} {post.likes.length}
            </Button>

            {/* Comment Button */}
            <Button
              variant="link"
              onClick={() => setShowComments(!showComments)}
              className="p-0 d-flex align-items-center"
              style={{
                color: 'var(--color-text-muted)',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: '500'
              }}
            >
              💬 {post.comments.length}
            </Button>
          </div>

          {/* Status Badge */}
          <Badge
            style={{
              backgroundColor: 'var(--color-success)',
              color: 'var(--color-text-primary)',
              fontSize: '0.75rem',
              padding: '0.25rem 0.5rem'
            }}
          >
            Active
          </Badge>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div
            style={{
              borderTop: '1px solid var(--color-border)',
              paddingTop: 'var(--spacing-md)',
              marginTop: 'var(--spacing-md)'
            }}
          >
            {/* Add Comment Form */}
            <Form onSubmit={handleComment} className="mb-3">
              <div className="d-flex gap-2">
                <Form.Control
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  style={{
                    borderRadius: 'var(--border-radius-lg)',
                    border: '1px solid var(--color-border)',
                    fontSize: '0.9rem'
                  }}
                />
                <Button
                  type="submit"
                  disabled={!commentText.trim()}
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    borderColor: 'var(--color-primary)',
                    borderRadius: 'var(--border-radius-lg)',
                    padding: '0.5rem 1rem'
                  }}
                >
                  💬
                </Button>
              </div>
            </Form>

            {/* Comments List */}
            {post.comments.length > 0 && (
              <div className="comments-list">
                {post.comments.map((comment) => (
                  <div
                    key={comment._id}
                    className="d-flex mb-3"
                    style={{ fontSize: '0.9rem' }}
                  >
                    {/* Comment Avatar */}
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        marginRight: 'var(--spacing-sm)',
                        flexShrink: 0
                      }}
                    >
                      {comment.user.avatar ? (
                        <img
                          src={comment.user.avatar}
                          alt={comment.user.username}
                          style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            objectFit: 'cover'
                          }}
                        />
                      ) : (
                        getInitials(comment.user.username)
                      )}
                    </div>

                    {/* Comment Content */}
                    <div
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderRadius: 'var(--border-radius-lg)',
                        padding: 'var(--spacing-sm) var(--spacing-md)',
                        flex: 1
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <strong style={{ color: 'var(--color-text-primary)' }}>
                          {comment.user.username}
                        </strong>
                        <small style={{ color: 'var(--color-text-muted)' }}>
                          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                        </small>
                      </div>
                      <p style={{ color: 'var(--color-text-secondary)', margin: 0, marginTop: '0.25rem' }}>
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {post.comments.length === 0 && (
              <p style={{ 
                color: 'var(--color-text-muted)', 
                textAlign: 'center',
                fontStyle: 'italic',
                margin: 0
              }}>
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default PostCard;
