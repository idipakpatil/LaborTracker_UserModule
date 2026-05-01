import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { attendanceService, userService } from '../services/api';
import { getMonthName, formatCurrency, calculatePercentage } from '../utils/helpers';
import '../styles/dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [selectedMonth, selectedYear, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch user profile
      try {
        const userRes = await userService.getProfile();
        setUser(userRes.data.user);
      } catch (userErr) {
        console.error('Error fetching user profile:', userErr);
        setError('Failed to load user profile. Please login again.');
        localStorage.removeItem('token');
        navigate('/login');
        return;
      }

      // Fetch attendance summary
      try {
        const summaryRes = await attendanceService.getSummary(
          selectedYear,
          selectedMonth + 1
        );
        setSummary(summaryRes.data.summary || {
          totalFullDays: 0,
          totalHalfDays: 0,
          totalNightShifts: 0,
          totalDayNight: 0,
          totalAbsent: 0,
          totalSalary: 0,
        });
      } catch (summaryErr) {
        console.error('Error fetching summary:', summaryErr);
        // Set default summary if fetch fails (no attendance records yet)
        setSummary({
          totalFullDays: 0,
          totalHalfDays: 0,
          totalNightShifts: 0,
          totalDayNight: 0,
          totalAbsent: 0,
          totalSalary: 0,
        });
      }
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const handleMarkAttendance = () => {
    navigate('/calendar');
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loader"></div>
          <p style={{ marginTop: '16px' }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: 'red' }}>{error}</p>
          <button className="btn btn-primary" onClick={fetchData}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const totalDays = summary?.totalFullDays + summary?.totalHalfDays || 0;
  const progressPercentage = calculatePercentage(
    totalDays,
    new Date(selectedYear, selectedMonth + 1, 0).getDate()
  );

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <span>👋</span>
          <div>
            <div className="dashboard-greeting">Welcome back!</div>
            <h1>{user?.fullName}</h1>
          </div>
        </div>

        <div className="month-selector">
          <button onClick={handlePrevMonth}>◀</button>
          <span className="calendar-month-year">
            {getMonthName(selectedMonth)} {selectedYear}
          </span>
          <button onClick={handleNextMonth}>▶</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card large">
          <div style={{ fontSize: '13px', marginBottom: '4px' }}>
            💰 Monthly Earnings
          </div>
          <div className="stat-amount">
            {formatCurrency(summary?.totalSalary || 0)}
          </div>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>
            for {getMonthName(selectedMonth)}
          </div>
        </div>

        <div className="stat-card large">
          <div style={{ fontSize: '13px', marginBottom: '4px' }}>
            📈 Monthly Progress
          </div>
          <div className="stat-amount">{progressPercentage}%</div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">☀️</div>
          <div className="stat-label">Days Worked</div>
          <div className="stat-amount">{summary?.totalFullDays || 0}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🌙</div>
          <div className="stat-label">Night Shifts</div>
          <div className="stat-amount">{summary?.totalNightShifts || 0}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏰</div>
          <div className="stat-label">Half Days</div>
          <div className="stat-amount">{summary?.totalHalfDays || 0}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-label">Absent</div>
          <div className="stat-amount">{summary?.totalAbsent || 0}</div>
        </div>
      </div>

      <div className="action-buttons">
        <button className="btn btn-primary" onClick={handleMarkAttendance}>
          ✓ Mark Attendance
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/calendar')}
        >
          📅 View Calendar
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/profile')}>
          👤 View Profile
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
