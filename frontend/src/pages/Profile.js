import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/api';
import '../styles/profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [salaryEditMode, setSalaryEditMode] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
  });

  const [salaryData, setSalaryData] = useState({
    dayRate: 0,
    nightRate: 0,
    halfDayRate: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [navigate]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await userService.getProfile();
      setUser(response.data.user);
      setFormData({ fullName: response.data.user.fullName });
      setSalaryData({
        dayRate: response.data.user.dayRate,
        nightRate: response.data.user.nightRate,
        halfDayRate: response.data.user.halfDayRate,
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessageType('error');
      setMessage('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSalaryChange = (e) => {
    setSalaryData({
      ...salaryData,
      [e.target.name]: parseFloat(e.target.value) || 0,
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await userService.updateProfile(formData.fullName);
      setUser({ ...user, fullName: formData.fullName });
      setEditMode(false);
      setMessageType('success');
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessageType('error');
      setMessage('Failed to update profile');
    }
  };

  const handleUpdateSalary = async (e) => {
    e.preventDefault();
    try {
      await userService.updateSalary(
        salaryData.dayRate,
        salaryData.nightRate,
        salaryData.halfDayRate
      );
      setUser({
        ...user,
        dayRate: salaryData.dayRate,
        nightRate: salaryData.nightRate,
        halfDayRate: salaryData.halfDayRate,
      });
      setSalaryEditMode(false);
      setMessageType('success');
      setMessage('Salary rates updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessageType('error');
      setMessage('Failed to update salary rates');
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">
          <div className="loader"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-container">
        <div className="profile-error">User not found</div>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">{getInitials(user.fullName)}</div>
        <h1>{user.fullName}</h1>
      </div>

      {message && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '4px',
            marginBottom: '16px',
            color: messageType === 'success' ? '#4CAF50' : '#F44336',
            backgroundColor:
              messageType === 'success' ? '#e8f5e9' : '#ffebee',
          }}
        >
          {message}
        </div>
      )}

      <div className="profile-section">
        <h3>Personal Information</h3>

        {editMode ? (
          <form onSubmit={handleUpdateProfile} className="profile-edit-form">
            <div className="input-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
              />
            </div>

            <div className="profile-form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditMode(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-field">
              <div className="profile-field-label">Full Name</div>
              <div className="profile-field-value">{user.fullName}</div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Email</div>
              <div className="profile-field-value">{user.email}</div>
              <span style={{ fontSize: '11px', color: '#999' }}>
                (Cannot change)
              </span>
            </div>

            <button
              className="btn btn-primary"
              onClick={() => setEditMode(true)}
              style={{ marginTop: '16px' }}
            >
              Edit Profile
            </button>
          </>
        )}
      </div>

      <div className="profile-section">
        <h3>Salary Settings</h3>

        {salaryEditMode ? (
          <form onSubmit={handleUpdateSalary} className="profile-edit-form">
            <div className="input-group">
              <label htmlFor="dayRate">Day Rate (Salary per Full Day)</label>
              <input
                type="number"
                id="dayRate"
                name="dayRate"
                value={salaryData.dayRate}
                onChange={handleSalaryChange}
                min="0"
                step="10"
              />
            </div>

            <div className="input-group">
              <label htmlFor="nightRate">Night Rate (Salary per Night Shift)</label>
              <input
                type="number"
                id="nightRate"
                name="nightRate"
                value={salaryData.nightRate}
                onChange={handleSalaryChange}
                min="0"
                step="10"
              />
            </div>

            <div className="input-group">
              <label htmlFor="halfDayRate">Half Day Rate (Salary per Half Day)</label>
              <input
                type="number"
                id="halfDayRate"
                name="halfDayRate"
                value={salaryData.halfDayRate}
                onChange={handleSalaryChange}
                min="0"
                step="10"
              />
            </div>

            <div className="profile-form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSalaryEditMode(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-field">
              <div className="profile-field-label">Day Rate</div>
              <div className="profile-field-value">
                ₹ {user.dayRate.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Night Rate</div>
              <div className="profile-field-value">
                ₹ {user.nightRate.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Half Day Rate</div>
              <div className="profile-field-value">
                ₹ {user.halfDayRate.toLocaleString('en-IN')}
              </div>
            </div>

            <button
              className="btn btn-primary"
              onClick={() => setSalaryEditMode(true)}
              style={{ marginTop: '16px' }}
            >
              Edit Salary Settings
            </button>
          </>
        )}
      </div>

      <div className="profile-section">
        <h3>Account Information</h3>
        <div className="profile-field">
          <div className="profile-field-label">Member Since</div>
          <div className="profile-field-value">
            {new Date(user.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
