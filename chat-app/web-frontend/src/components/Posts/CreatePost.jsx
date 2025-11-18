import React, { useState } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';

const CreatePost = ({ onSubmit, onClose }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim() || !description.trim()) {
      setError('Both title and description are required');
      return;
    }

    if (title.length > 100) {
      setError('Title must be less than 100 characters');
      return;
    }

    if (description.length > 1000) {
      setError('Description must be less than 1000 characters');
      return;
    }

    setLoading(true);
    setError('');

    const result = await onSubmit({
      title: title.trim(),
      description: description.trim()
    });

    setLoading(false);

    if (result.success) {
      setTitle('');
      setDescription('');
      onClose();
    } else {
      setError(result.message || 'Failed to create post');
    }
  };

  return (
    <Modal 
      show={true} 
      onHide={onClose} 
      centered
      size="lg"
    >
      <Modal.Header 
        closeButton
        style={{
          backgroundColor: 'var(--color-card-background)',
          borderBottom: '1px solid var(--color-border)',
          borderRadius: 'var(--border-radius-xl) var(--border-radius-xl) 0 0'
        }}
      >
        <Modal.Title style={{ color: 'var(--color-text-primary)', fontWeight: '600' }}>
          ✨ Create New Post
        </Modal.Title>
      </Modal.Header>

      <Modal.Body 
        style={{
          backgroundColor: 'var(--color-card-background)',
          padding: 'var(--spacing-xl)'
        }}
      >
        {error && (
          <Alert variant="danger" className="mb-3">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          {/* Title Field */}
          <Form.Group className="mb-3">
            <Form.Label 
              style={{ 
                color: 'var(--color-text-primary)', 
                fontWeight: '500',
                marginBottom: 'var(--spacing-sm)'
              }}
            >
              Post Title
            </Form.Label>
            <Form.Control
              type="text"
              placeholder="What's on your mind?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              style={{
                borderRadius: 'var(--border-radius-lg)',
                border: '1px solid var(--color-border)',
                padding: 'var(--spacing-sm) var(--spacing-md)',
                fontSize: '1rem',
                backgroundColor: 'var(--color-background)'
              }}
            />
            <Form.Text style={{ color: 'var(--color-text-muted)' }}>
              {title.length}/100 characters
            </Form.Text>
          </Form.Group>

          {/* Description Field */}
          <Form.Group className="mb-4">
            <Form.Label 
              style={{ 
                color: 'var(--color-text-primary)', 
                fontWeight: '500',
                marginBottom: 'var(--spacing-sm)'
              }}
            >
              Description
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={6}
              placeholder="Share your thoughts in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              style={{
                borderRadius: 'var(--border-radius-lg)',
                border: '1px solid var(--color-border)',
                padding: 'var(--spacing-md)',
                fontSize: '1rem',
                backgroundColor: 'var(--color-background)',
                resize: 'vertical',
                minHeight: '120px'
              }}
            />
            <Form.Text style={{ color: 'var(--color-text-muted)' }}>
              {description.length}/1000 characters
            </Form.Text>
          </Form.Group>

          {/* Action Buttons */}
          <div className="d-flex justify-content-end gap-2">
            <Button
              variant="outline-secondary"
              onClick={onClose}
              disabled={loading}
              style={{
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
                borderRadius: 'var(--border-radius-lg)',
                padding: 'var(--spacing-sm) var(--spacing-lg)'
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !title.trim() || !description.trim()}
              style={{
                backgroundColor: 'var(--color-primary)',
                borderColor: 'var(--color-primary)',
                borderRadius: 'var(--border-radius-lg)',
                padding: 'var(--spacing-sm) var(--spacing-lg)',
                fontWeight: '500'
              }}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Creating...
                </>
              ) : (
                '🚀 Create Post'
              )}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default CreatePost;
