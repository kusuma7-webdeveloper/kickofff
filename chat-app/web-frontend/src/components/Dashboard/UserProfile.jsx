import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const UserProfile = ({ onClose }) => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    gender: user?.gender || 'prefer_not_to_say',
    dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
    address: user?.address || ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.put('https://backend-8kxl.onrender.com/api/users/profile', {
        username: formData.username,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth || null,
        address: formData.address
      });

      updateUser(response.data.user);
      setMessage('Profile updated successfully!');
      setMessageType('success');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to update profile');
      setMessageType('danger');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await axios.post('https://backend-8kxl.onrender.com/api/users/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      updateUser({ avatar: response.data.avatar });
      setMessage('Avatar updated successfully!');
      setMessageType('success');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to upload avatar');
      setMessageType('danger');
    }
  };

  return (
    <div style={{ height: '100vh', backgroundColor: 'var(--color-background)' }}>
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
          className="p-0 me-3"
          onClick={onClose}
          style={{ color: 'var(--color-text-secondary)' }}
        >
          ←
        </Button>
        <h5 className="mb-0" style={{ color: 'var(--color-text-primary)' }}>
          Profile Settings
        </h5>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <Card>
              <Card.Body>
                {message && (
                  <Alert variant={messageType} className="slide-in">
                    {message}
                  </Alert>
                )}

                {/* Avatar Section */}
                <div className="text-center mb-4">
                  <div 
                    className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                    style={{
                      width: '100px',
                      height: '100px',
                      backgroundColor: 'var(--color-primary)',
                      color: 'white',
                      fontSize: '2rem',
                      fontWeight: 'bold'
                    }}
                  >
                    {user?.username?.charAt(0).toUpperCase()}
                  </div>
                  
                  <div>
                    <input
                      type="file"
                      id="avatar-upload"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleAvatarUpload}
                    />
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => document.getElementById('avatar-upload').click()}
                      style={{
                        borderRadius: 'var(--border-radius-lg)'
                      }}
                    >
                      Change Avatar
                    </Button>
                  </div>
                </div>

                {/* Profile Form */}
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Username</Form.Label>
                    <Form.Control
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Enter username"
                      required
                      minLength={3}
                      maxLength={30}
                      style={{ borderRadius: 'var(--border-radius-lg)' }}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      value={formData.email}
                      disabled
                      style={{ 
                        borderRadius: 'var(--border-radius-lg)',
                        backgroundColor: 'var(--color-background)'
                      }}
                    />
                    <Form.Text className="text-muted">
                      Email cannot be changed
                    </Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Gender</Form.Label>
                    <Form.Select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      style={{ borderRadius: 'var(--border-radius-lg)' }}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Date of Birth</Form.Label>
                    <Form.Control
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      style={{ borderRadius: 'var(--border-radius-lg)' }}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter your address"
                      maxLength={200}
                      style={{ borderRadius: 'var(--border-radius-lg)' }}
                    />
                    <Form.Text className="text-muted">
                      {formData.address.length}/200 characters
                    </Form.Text>
                  </Form.Group>

                  <div className="d-grid gap-2">
                    <Button
                      type="submit"
                      disabled={loading}
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        borderColor: 'var(--color-primary)',
                        borderRadius: 'var(--border-radius-lg)',
                        padding: 'var(--spacing-sm) var(--spacing-lg)',
                        fontWeight: '500'
                      }}
                    >
                      {loading ? 'Updating...' : 'Update Profile'}
                    </Button>
                  </div>
                </Form>

                {/* Status Section */}
                <hr className="my-4" />
                
                <div>
                  <h6 className="mb-3" style={{ color: 'var(--color-text-primary)' }}>
                    Online Status
                  </h6>
                  <div className="d-flex align-items-center">
                    <span className="online-indicator online me-2"></span>
                    <span style={{ color: 'var(--color-text-secondary)' }}>
                      Online
                    </span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
