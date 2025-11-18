import React from 'react';

const MessageBubble = ({ message, isOwn, showAvatar }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent':
        return <span className="message-status-sent">✓</span>;
      case 'delivered':
        return <span className="message-status-delivered">✓✓</span>;
      case 'read':
        return <span className="message-status-read">✓✓</span>;
      default:
        return '';
    }
  };

  const renderMessageContent = () => {
    if (message.messageType === 'text') {
      return <p className="mb-0">{message.content}</p>;
    }
    
    if (message.messageType === 'image') {
      return (
        <div>
          <img 
            src={`https://backend-8kxl.onrender.com${message.fileUrl}`}
            alt="Shared image"
            style={{
              maxWidth: '200px',
              maxHeight: '200px',
              borderRadius: 'var(--border-radius-md)',
              marginBottom: message.content ? 'var(--spacing-sm)' : 0
            }}
          />
          {message.content && <p className="mb-0 mt-2">{message.content}</p>}
        </div>
      );
    }
    
    if (message.messageType === 'document') {
      return (
        <div className="d-flex align-items-center">
          <div 
            className="me-2"
            style={{
              fontSize: '1.5rem'
            }}
          >
            📄
          </div>
          <div>
            <p className="mb-0 fw-medium">{message.fileName}</p>
            <small style={{ color: 'var(--color-text-muted)' }}>
              {(message.fileSize / 1024 / 1024).toFixed(2)} MB
            </small>
          </div>
        </div>
      );
    }

    return <p className="mb-0">{message.content || 'Unsupported message type'}</p>;
  };

  return (
    <div 
      className={`d-flex mb-3 slide-in ${isOwn ? 'justify-content-end' : 'justify-content-start'}`}
    >
      {!isOwn && showAvatar && (
        <div 
          className="rounded-circle d-flex align-items-center justify-content-center me-2"
          style={{
            width: '32px',
            height: '32px',
            backgroundColor: 'var(--color-accent)',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            flexShrink: 0
          }}
        >
          {message.sender.username.charAt(0).toUpperCase()}
        </div>
      )}
      
      {!isOwn && !showAvatar && (
        <div style={{ width: '40px', flexShrink: 0 }} />
      )}

      <div 
        className="position-relative"
        style={{
          maxWidth: '70%',
          backgroundColor: isOwn ? 'var(--color-sent-bubble)' : 'var(--color-received-bubble)',
          borderRadius: 'var(--border-radius-lg)',
          padding: 'var(--spacing-sm) var(--spacing-md)',
          boxShadow: 'var(--shadow-sm)',
          wordBreak: 'break-word'
        }}
      >
        {renderMessageContent()}
        
        <div 
          className="d-flex align-items-center justify-content-end mt-1"
          style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}
        >
          <span className="me-1">{formatTime(message.createdAt)}</span>
          {isOwn && (
            <span style={{ fontSize: '0.7rem' }}>
              {getStatusIcon(message.status)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
