import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Trash2, Clock, AlertTriangle, MessageCircle } from 'lucide-react';
import { api } from '../api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';

export default function Reminders() {
  const [dueStudents, setDueStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDueStudents = () => {
    setLoading(true);
    api
      .getDueToday()
      .then((data) => {
        setDueStudents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDueStudents();
  }, []);

  const handleRenew = async (id) => {
    if (window.confirm('Are you sure you want to renew this subscription for 1 month?')) {
      try {
        const updatedStudent = await api.renewStudent(id, {});
        alert(
          `Successfully renewed! New End Date: ${new Date(
            updatedStudent.expiryDate
          ).toLocaleDateString('en-GB')}`
        );
        fetchDueStudents();
      } catch (error) {
        alert(error.message || 'Failed to renew subscription');
      }
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        'Are you sure you want to remove this student? Their history will still be safely preserved in Activity Log.'
      )
    ) {
      try {
        await api.deleteStudent(id);
        fetchDueStudents();
      } catch {
        alert('Failed to delete student');
      }
    }
  };

  const handleSendWhatsApp = async () => {
    if (window.confirm('Send automated WhatsApp reminders to all students due today?')) {
      try {
        const result = await api.sendReminders();
        alert(result.message);
      } catch (err) {
        alert(err.message || 'Failed to send WhatsApp reminders');
      }
    }
  };

  if (loading) return <div className="loading">Loading Reminders...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Action Required</h1>
          <p className="page-subtitle">
            Manage students whose subscription is due soon, due today, or expired.
          </p>
        </div>
        <Button
          variant="primary"
          icon={MessageCircle}
          onClick={handleSendWhatsApp}
          disabled={dueStudents.length === 0}
        >
          Send WhatsApp Reminders
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-md mb-md">
          <AlertTriangle color="var(--warning-color)" size={28} />
          <h2 style={{ marginBottom: 0 }}>Needs Attention ({dueStudents.length})</h2>
        </div>

        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Seat</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {dueStudents.map((student) => {
                const badgeVariant =
                  student.status === 'Expired'
                    ? 'danger'
                    : student.status === 'Due Today'
                    ? 'warning'
                    : 'primary';

                return (
                  <tr key={student._id}>
                    <td>
                      <Link to={`/students/${student._id}`} className="student-link">
                        {student.name}
                      </Link>
                    </td>
                    <td>{student.mobile}</td>
                    <td>{student.seatNumber || (student.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting')}</td>
                    <td>{new Date(student.expiryDate).toLocaleDateString('en-GB')}</td>
                    <td>
                      <Badge variant={badgeVariant}>{student.status}</Badge>
                    </td>
                    <td>
                      <div className="flex gap-sm">
                        <Button
                          variant="primary"
                          icon={CalendarPlus}
                          onClick={() => handleRenew(student._id)}
                        >
                          Renew
                        </Button>
                        <Button
                          variant="danger"
                          icon={Trash2}
                          onClick={() => handleDelete(student._id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {dueStudents.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted" style={{ padding: '40px 0' }}>
                    <Clock size={44} className="mb-sm" style={{ opacity: 0.5 }} />
                    <div>All caught up! No students are due or expired.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
