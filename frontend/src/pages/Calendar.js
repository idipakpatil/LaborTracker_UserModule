import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { attendanceService, userService } from '../services/api';
import { formatDateISO, getMonthName } from '../utils/helpers';
import { ATTENDANCE_STATUS, STATUS_COLORS, STATUS_LABELS } from '../utils/constants';
import '../styles/calendar.css';

const Calendar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [allDates, setAllDates] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    status: ATTENDANCE_STATUS.FULL_DAY,
    note: '',
  });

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

      const userRes = await userService.getProfile();
      setUser(userRes.data.user);

      const attendanceRes = await attendanceService.getMonthAttendance(
        selectedYear,
        selectedMonth + 1
      );

      setAttendance(attendanceRes.data.attendance || []);
      generateCalendarDates();
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCalendarDates = () => {
    const firstDay = new Date(selectedYear, selectedMonth, 1);
    const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
    const days = [];

    // Add empty days for previous month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    // Add days of current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(selectedYear, selectedMonth, i));
    }

    // Add empty days for next month to complete the final week
    while (days.length % 7 !== 0) {
      days.push(null);
    }

    setAllDates(days);
  };

  const getAttendanceForDate = (date) => {
    if (!date) return null;
    const dateStr = formatDateISO(date);
    return attendance.find((att) => formatDateISO(att.date) === dateStr);
  };

  const handleDateClick = (date) => {
    if (!date) return;
    const attendanceRecord = getAttendanceForDate(date);

    setSelectedDate(date);
    if (attendanceRecord) {
      setFormData({
        status: attendanceRecord.status,
        note: attendanceRecord.note || '',
      });
    } else {
      setFormData({
        status: ATTENDANCE_STATUS.FULL_DAY,
        note: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleMarkAttendance = async (e) => {
    e.preventDefault();

    try {
      const attendanceRecord = getAttendanceForDate(selectedDate);

      if (attendanceRecord) {
        await attendanceService.updateAttendance(
          attendanceRecord._id,
          formData.status,
          formData.note
        );
      } else {
        await attendanceService.markAttendance(
          selectedDate.toISOString(),
          formData.status,
          formData.note
        );
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert(error.response?.data?.message || 'Error marking attendance');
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

  const getStatusColor = (status) => STATUS_COLORS[status] || STATUS_COLORS.Default;
  const getStatusLabel = (status) => STATUS_LABELS[status] || status;

  if (loading) {
    return (
      <div className="calendar-container">
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loader"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <h1>Attendance Calendar</h1>
      </div>

      <div className="calendar-wrapper">
        <div className="calendar-summary-card">
          <div className="calendar-summary-top">
            <div>
              <span className="calendar-summary-label">Selected month</span>
              <h2>{getMonthName(selectedMonth)} {selectedYear}</h2>
            </div>
            <div className="calendar-summary-tag">Tap any date to mark attendance</div>
          </div>
        </div>

        <div className="calendar-navigation">
          <button className="calendar-nav-button" onClick={handlePrevMonth}>
            ◀ Previous
          </button>
          <span className="calendar-month-year">
            {getMonthName(selectedMonth)} {selectedYear}
          </span>
          <button className="calendar-nav-button" onClick={handleNextMonth}>
            Next ▶
          </button>
        </div>

        <table className="calendar-table">
          <thead>
            <tr>
              <th className="calendar-weekday">Sun</th>
              <th className="calendar-weekday">Mon</th>
              <th className="calendar-weekday">Tue</th>
              <th className="calendar-weekday">Wed</th>
              <th className="calendar-weekday">Thu</th>
              <th className="calendar-weekday">Fri</th>
              <th className="calendar-weekday">Sat</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: allDates.length / 7 }, (_, weekIndex) => (
              <tr key={weekIndex}>
                {allDates.slice(weekIndex * 7, weekIndex * 7 + 7).map((date, index) => {
                  const attendanceRecord = getAttendanceForDate(date);
                  return (
                    <td
                      key={`${weekIndex}-${index}`}
                      className={`calendar-day ${!date ? 'empty' : ''}`}
                      onClick={() => handleDateClick(date)}
                      style={{
                        backgroundColor: attendanceRecord
                          ? getStatusColor(attendanceRecord.status)
                          : 'white',
                        cursor: date ? 'pointer' : 'default',
                      }}
                    >
                      {date && (
                        <>
                          <span className="calendar-day-number">{date.getDate()}</span>
                          {attendanceRecord && (
                            <span
                              className="calendar-day-status"
                              style={{
                                color: 'white',
                                fontSize: '10px',
                              }}
                            >
                              {getStatusLabel(attendanceRecord.status)}
                            </span>
                          )}
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="calendar-legend">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: STATUS_COLORS['Full Day'] }}></div>
            <span>Day</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: STATUS_COLORS['Night Shift'] }}></div>
            <span>Night</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: STATUS_COLORS['Day-Night'] }}></div>
            <span>Day-Night</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: STATUS_COLORS['Half Day'] }}></div>
            <span>Half</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: STATUS_COLORS['Absent'] }}></div>
            <span>Absent</span>
          </div>
        </div>
      </div>

      {isModalOpen && selectedDate && (
        <div className="modal show">
          <div className="modal-content">
            <div className="modal-header">
              <h2>
                Mark Attendance - {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleMarkAttendance}>
              <div className="input-group">
                <label htmlFor="status">Attendance Status</label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  {Object.values(ATTENDANCE_STATUS).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="note">Note (Optional)</label>
                <textarea
                  id="note"
                  value={formData.note}
                  onChange={(e) =>
                    setFormData({ ...formData, note: e.target.value })
                  }
                  placeholder="Add any notes or remarks..."
                />
              </div>

              <div className="profile-form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
