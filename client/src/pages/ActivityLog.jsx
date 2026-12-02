import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  RefreshCw,
  UserMinus,
  Eye,
} from 'lucide-react';
import { api } from '../api';
import { Card, StatCard } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const getTodayIST = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

const formatDateDDMMYYYY = (dateInput) => {
  if (!dateInput) return '—';
  // If YYYY-MM-DD string, parse safely without timezone shift
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split('-');
    return `${d}/${m}/${y}`;
  }
  return new Date(dateInput).toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
  });
};

const formatWeekdayAndDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const weekday = dt.toLocaleDateString('en-GB', {
    weekday: 'long',
    timeZone: 'Asia/Kolkata',
  });
  return `${weekday}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
};

const formatTimeIST = (dateInput) => {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const formatMonthTitle = (monthStr) => {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return dt.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

const shiftMonth = (monthStr, delta) => {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  const nextYear = dt.getUTCFullYear();
  const nextMonth = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${nextYear}-${nextMonth}`;
};

export default function ActivityLog() {
  const initialToday = useMemo(() => getTodayIST(), []);
  const [todayKey, setTodayKey] = useState(initialToday);
  const [currentMonth, setCurrentMonth] = useState(initialToday.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(initialToday);
  const [daysData, setDaysData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const detailsRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getActivityLog(currentMonth)
      .then((res) => {
        if (!active) return;
        setDaysData(res.days || {});
        if (res.today) setTodayKey(res.today);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error(err);
        setError(err.message || 'Failed to load activity log');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentMonth]);

  // Build calendar cells for currentMonth
  const calendarCells = useMemo(() => {
    const [year, month] = currentMonth.split('-').map(Number);
    const firstDayOfWeek = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ empty: true, key: `empty-start-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${currentMonth}-${String(day).padStart(2, '0')}`;
      const dayActivity = daysData[dateKey] || { joined: [], renewed: [], left: [] };
      cells.push({
        empty: false,
        key: dateKey,
        day,
        dateKey,
        joinedCount: dayActivity.joined.length,
        renewedCount: dayActivity.renewed.length,
        leftCount: dayActivity.left.length,
      });
    }

    return cells;
  }, [currentMonth, daysData]);

  const handleSelectDate = (dateKey) => {
    setSelectedDate(dateKey);
    if (window.innerWidth <= 768 && detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleMonthChange = (delta) => {
    const nextMonth = shiftMonth(currentMonth, delta);
    setCurrentMonth(nextMonth);
    if (nextMonth === todayKey.slice(0, 7)) {
      setSelectedDate(todayKey);
    } else {
      setSelectedDate(`${nextMonth}-01`);
    }
  };

  const handleJumpToDate = (e) => {
    const val = e.target.value;
    if (!val) return;
    setSelectedDate(val);
    const valMonth = val.slice(0, 7);
    if (valMonth !== currentMonth) {
      setCurrentMonth(valMonth);
    }
  };

  const handleGoToday = () => {
    const todayMonth = todayKey.slice(0, 7);
    setCurrentMonth(todayMonth);
    setSelectedDate(todayKey);
  };

  const selectedActivities = daysData[selectedDate] || {
    joined: [],
    renewed: [],
    left: [],
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Activity Log Manager</h1>
          <p className="page-subtitle">
            Select any date on the calendar to view newly joined, renewed, and departed students.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-sm">
          <input
            type="date"
            className="form-control activity-date-input"
            value={selectedDate}
            onChange={handleJumpToDate}
            aria-label="Jump to date"
          />
          <Button variant="secondary" icon={CalendarDays} onClick={handleGoToday}>
            Today
          </Button>
        </div>
      </div>

      {/* Calendar View */}
      <Card className="mb-lg">
        <div className="calendar-header">
          <Button
            variant="secondary"
            icon={ChevronLeft}
            onClick={() => handleMonthChange(-1)}
            aria-label="Previous Month"
          >
            Prev
          </Button>

          <h2 style={{ marginBottom: 0 }}>{formatMonthTitle(currentMonth)}</h2>

          <Button
            variant="secondary"
            onClick={() => handleMonthChange(1)}
            aria-label="Next Month"
          >
            Next
            <ChevronRight size={20} />
          </Button>
        </div>

        <div className="calendar-legend">
          <span className="legend-item">
            <span className="legend-dot legend-joined" /> Newly Joined
          </span>
          <span className="legend-item">
            <span className="legend-dot legend-renewed" /> Renewed
          </span>
          <span className="legend-item">
            <span className="legend-dot legend-left" /> Left Library
          </span>
        </div>

        {loading ? (
          <div className="loading">Loading Calendar...</div>
        ) : error ? (
          <div className="text-danger text-center" style={{ padding: '24px' }}>
            {error}
          </div>
        ) : (
          <div className="calendar-grid">
            {WEEKDAYS.map((dayName) => (
              <div key={dayName} className="calendar-weekday">
                {dayName}
              </div>
            ))}

            {calendarCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} className="calendar-day calendar-day-empty" />;
              }

              const isSelected = cell.dateKey === selectedDate;
              const isToday = cell.dateKey === todayKey;
              const hasAny =
                cell.joinedCount > 0 || cell.renewedCount > 0 || cell.leftCount > 0;

              return (
                <button
                  type="button"
                  key={cell.key}
                  onClick={() => handleSelectDate(cell.dateKey)}
                  className={`calendar-day ${isSelected ? 'selected' : ''} ${
                    isToday ? 'today' : ''
                  } ${hasAny ? 'has-activity' : ''}`}
                  aria-label={`${formatDateDDMMYYYY(cell.dateKey)}: ${cell.joinedCount} joined, ${cell.renewedCount} renewed, ${cell.leftCount} left`}
                >
                  <div className="calendar-day-top">
                    <span className="calendar-day-number">{cell.day}</span>
                    {isToday && <span className="calendar-today-tag">Today</span>}
                  </div>

                  {hasAny && (
                    <div className="calendar-pills">
                      {cell.joinedCount > 0 && (
                        <span className="cal-pill cal-pill-joined" title="Newly Joined">
                          +{cell.joinedCount}
                        </span>
                      )}
                      {cell.renewedCount > 0 && (
                        <span className="cal-pill cal-pill-renewed" title="Renewed">
                          ↻{cell.renewedCount}
                        </span>
                      )}
                      {cell.leftCount > 0 && (
                        <span className="cal-pill cal-pill-left" title="Left Library">
                          -{cell.leftCount}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Selected Day Header & Summary */}
      <div ref={detailsRef}>
        <div className="flex justify-between items-center flex-wrap gap-sm mb-md">
          <h2>Activities for {formatWeekdayAndDate(selectedDate)}</h2>
        </div>

        <div className="grid grid-cols-3 mb-lg">
          <StatCard
            label="Newly Joined"
            value={selectedActivities.joined.length}
            icon={UserPlus}
            color="var(--success-color)"
            bgColor="var(--success-soft)"
          />
          <StatCard
            label="Renewed Subscription"
            value={selectedActivities.renewed.length}
            icon={RefreshCw}
            color="var(--info-color)"
            bgColor="var(--info-soft)"
          />
          <StatCard
            label="Left the Library"
            value={selectedActivities.left.length}
            icon={UserMinus}
            color="var(--danger-color)"
            bgColor="var(--danger-soft)"
          />
        </div>

        {/* Section 1: Newly Joined */}
        <Card className="mb-lg">
          <div className="flex items-center gap-md mb-md">
            <UserPlus color="var(--success-color)" size={28} />
            <h2 style={{ marginBottom: 0 }}>
              Newly Joined ({selectedActivities.joined.length})
            </h2>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Seat</th>
                  <th>Initial Fee</th>
                  <th>End Date</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {selectedActivities.joined.map((student) => (
                  <tr key={`joined-${student._id}`}>
                    <td>
                      <div className="flex items-center gap-sm">
                        <Link to={`/students/${student._id}`} className="student-link">
                          {student.name}
                        </Link>
                        {!student.isActive && <Badge variant="danger">Left</Badge>}
                      </div>
                    </td>
                    <td>{student.mobile}</td>
                    <td>{student.plan}</td>
                    <td>{student.seatNumber || (student.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting')}</td>
                    <td>₹{student.amount}</td>
                    <td>{formatDateDDMMYYYY(student.expiryDate)}</td>
                    <td>
                      <Link to={`/students/${student._id}`}>
                        <Button variant="secondary" icon={Eye}>
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
                {selectedActivities.joined.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      No new students joined on {formatDateDDMMYYYY(selectedDate)}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Section 2: Renewed Subscription */}
        <Card className="mb-lg">
          <div className="flex items-center gap-md mb-md">
            <RefreshCw color="var(--info-color)" size={28} />
            <h2 style={{ marginBottom: 0 }}>
              Renewed Subscription ({selectedActivities.renewed.length})
            </h2>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Seat</th>
                  <th>Amount Paid</th>
                  <th>Payment Time</th>
                  <th>New End Date</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {selectedActivities.renewed.map((entry, idx) => (
                  <tr key={`renewed-${entry._id}-${idx}`}>
                    <td>
                      <div className="flex items-center gap-sm">
                        <Link to={`/students/${entry._id}`} className="student-link">
                          {entry.name}
                        </Link>
                        {!entry.isActive && <Badge variant="danger">Left</Badge>}
                      </div>
                    </td>
                    <td>{entry.mobile}</td>
                    <td>{entry.plan}</td>
                    <td>{entry.seatNumber || (entry.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting')}</td>
                    <td>₹{entry.amount}</td>
                    <td>{formatTimeIST(entry.paidAt)}</td>
                    <td>{formatDateDDMMYYYY(entry.expiryDate)}</td>
                    <td>
                      <Link to={`/students/${entry._id}`}>
                        <Button variant="secondary" icon={Eye}>
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
                {selectedActivities.renewed.length === 0 && (
                  <tr>
                    <td colSpan="8" className="text-center text-muted">
                      No subscriptions renewed on {formatDateDDMMYYYY(selectedDate)}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Section 3: Left the Library */}
        <Card>
          <div className="flex items-center gap-md mb-md">
            <UserMinus color="var(--danger-color)" size={28} />
            <h2 style={{ marginBottom: 0 }}>
              Left the Library ({selectedActivities.left.length})
            </h2>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Previous Seat</th>
                  <th>Joined On</th>
                  <th>Left Time</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {selectedActivities.left.map((student) => (
                  <tr key={`left-${student._id}`}>
                    <td>
                      <Link to={`/students/${student._id}`} className="student-link">
                        {student.name}
                      </Link>
                    </td>
                    <td>{student.mobile}</td>
                    <td>{student.plan}</td>
                    <td>{student.seatNumber || (student.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting')}</td>
                    <td>{formatDateDDMMYYYY(student.joiningDate)}</td>
                    <td>{formatTimeIST(student.deletedAt)}</td>
                    <td>
                      <Link to={`/students/${student._id}`}>
                        <Button variant="secondary" icon={Eye}>
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
                {selectedActivities.left.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      No students left the library on {formatDateDDMMYYYY(selectedDate)}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
