import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Clock,
  IndianRupee,
  AlertCircle,
  PlusCircle,
  CalendarPlus,
} from 'lucide-react';
import { api } from '../api';
import { Card, StatCard } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import SeatMap from '../components/SeatMap';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = () => {
    Promise.all([api.getDashboard(), api.getSeats()])
      .then(([dashboardData, seatsData]) => {
        setData(dashboardData);
        setSeats(seatsData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleQuickRenew = async (id, name) => {
    if (window.confirm(`Renew subscription for ${name} by 1 month?`)) {
      try {
        const updatedStudent = await api.renewStudent(id, {});
        alert(
          `Successfully renewed! New End Date: ${new Date(
            updatedStudent.expiryDate
          ).toLocaleDateString('en-GB')}`
        );
        loadDashboard();
      } catch (error) {
        alert(error.message || 'Failed to renew subscription');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading Dashboard...</div>;
  }

  if (!data) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Overview of active students, seat availability, and monthly revenue.
          </p>
        </div>
        <Link to="/students/new">
          <Button icon={PlusCircle}>New Admission</Button>
        </Link>
      </div>

      <div className="grid grid-cols-3 mb-md">
        <StatCard
          label="Total Students"
          value={data.totalStudents}
          icon={Users}
          color="var(--primary-color)"
          bgColor="var(--primary-soft)"
        />
        <StatCard
          label="Due Today"
          value={data.dueTodayCount}
          icon={Clock}
          color="var(--warning-color)"
          bgColor="var(--warning-soft)"
        />
        <StatCard
          label="Monthly Revenue"
          value={`₹${data.monthlyRevenue.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          color="var(--success-color)"
          bgColor="var(--success-soft)"
        />
      </div>

      <div className="grid grid-cols-4 mb-lg">
        <StatCard
          label="Active VIP"
          value={data.vipStudents}
          icon={UserCheck}
          color="var(--success-color)"
          bgColor="var(--success-soft)"
        />
        <StatCard
          label="VIP Waiting"
          value={data.vipWaitingStudents || 0}
          icon={UserCheck}
          color="var(--primary-color)"
          bgColor="var(--primary-soft)"
        />
        <StatCard
          label="Active Confirm"
          value={data.confirmStudents}
          icon={UserCheck}
          color="var(--info-color)"
          bgColor="var(--info-soft)"
        />
        <StatCard
          label="Active Waiting"
          value={data.waitingStudents}
          icon={UserCheck}
          color="var(--warning-color)"
          bgColor="var(--warning-soft)"
        />
      </div>

      <div className="grid grid-cols-2 grid-stack-mobile mb-lg">
        <Card>
          <div className="flex justify-between items-center gap-sm mb-md">
            <h2 style={{ marginBottom: 0 }}>Due Today</h2>
            <Link to="/reminders">
              <Button variant="secondary" icon={AlertCircle}>
                View All
              </Button>
            </Link>
          </div>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Seat</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(data.dueTodayStudents || []).map((student) => (
                  <tr key={student._id}>
                    <td>
                      <Link to={`/students/${student._id}`} className="student-link">
                        {student.name}
                      </Link>
                    </td>
                    <td>{student.seatNumber || (student.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting')}</td>
                    <td>
                      <Badge variant="warning">Due Today</Badge>
                    </td>
                    <td>
                      <Button
                        variant="primary"
                        icon={CalendarPlus}
                        onClick={() => handleQuickRenew(student._id, student.name)}
                      >
                        Renew
                      </Button>
                    </td>
                  </tr>
                ))}
                {(!data.dueTodayStudents || data.dueTodayStudents.length === 0) && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted">
                      No students due today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-center gap-sm mb-md">
            <h2 style={{ marginBottom: 0 }}>Recent Admissions</h2>
            <Link to="/students">
              <Button variant="secondary" icon={Users}>
                View All
              </Button>
            </Link>
          </div>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Plan</th>
                  <th>Seat</th>
                  <th>Join Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recentAdmissions?.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <Link to={`/students/${student._id}`} className="student-link">
                        {student.name}
                      </Link>
                    </td>
                    <td>{student.plan}</td>
                    <td>{student.seatNumber || (student.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting')}</td>
                    <td>{new Date(student.joiningDate).toLocaleDateString('en-GB')}</td>
                  </tr>
                ))}
                {(!data.recentAdmissions || data.recentAdmissions.length === 0) && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted">
                      No recent admissions.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-md">Seat Overview</h2>
        <SeatMap seats={seats} />
      </Card>
    </div>
  );
}
