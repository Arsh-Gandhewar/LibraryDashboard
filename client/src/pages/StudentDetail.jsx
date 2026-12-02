import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, CalendarPlus, Trash2 } from 'lucide-react';
import { api } from '../api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';

const getDayStatus = (expiryDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDate);
  exp.setHours(0, 0, 0, 0);

  if (exp.getTime() < today.getTime()) return 'Expired';
  if (exp.getTime() === today.getTime()) return 'Due Today';
  return 'Active';
};

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getStudent(id)
      .then((data) => {
        setStudent(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    if (
      window.confirm(
        'Are you sure you want to remove this student? Their profile and payment history will be safely kept in Activity Log.'
      )
    ) {
      try {
        await api.deleteStudent(id);
        navigate('/students');
      } catch {
        alert('Failed to remove student');
      }
    }
  };

  const handleRenew = async () => {
    if (window.confirm('Are you sure you want to renew this subscription for 1 month?')) {
      try {
        const updatedStudent = await api.renewStudent(id, {});
        setStudent(updatedStudent);
        alert(
          `Successfully renewed! New End Date: ${new Date(
            updatedStudent.expiryDate
          ).toLocaleDateString('en-GB')}`
        );
      } catch (error) {
        alert(error.message || 'Failed to renew subscription');
      }
    }
  };

  if (loading) return <div className="loading">Loading details...</div>;
  if (!student) return <div>Student not found.</div>;

  const isArchived = student.isActive === false;
  const status = getDayStatus(student.expiryDate);
  const displaySeat =
    student.seatNumber ||
    student.deletedSeatNumber ||
    (student.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting');

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-md">
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Back
          </Button>
          <div>
            <h1>{student.name}</h1>
            <p className="page-subtitle">Student Profile &amp; Payment History</p>
          </div>
        </div>
        {!isArchived && (
          <div className="flex gap-sm flex-wrap">
            <Link to={`/students/${id}/edit`}>
              <Button variant="secondary" icon={Edit}>
                Edit
              </Button>
            </Link>
            <Button variant="danger" icon={Trash2} onClick={handleDelete}>
              Remove
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 grid-stack-mobile">
        <Card>
          <div className="flex justify-between items-center mb-md">
            <h2 style={{ marginBottom: 0 }}>Profile Information</h2>
            {isArchived ? (
              <Badge variant="danger">Left Library</Badge>
            ) : (
              <Badge
                variant={
                  status === 'Expired'
                    ? 'danger'
                    : status === 'Due Today'
                    ? 'warning'
                    : 'success'
                }
              >
                {status}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-sm mt-md">
            <div className="info-tile">
              <div className="info-tile-label">Full Name</div>
              <div className="info-tile-value">{student.name}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Phone Number</div>
              <div className="info-tile-value">{student.mobile}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Plan</div>
              <div className="info-tile-value">{student.plan}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">
                {isArchived ? 'Previous Seat' : 'Seat Number'}
              </div>
              <div className="info-tile-value">{displaySeat}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Join Date</div>
              <div className="info-tile-value">
                {new Date(student.joiningDate).toLocaleDateString('en-GB')}
              </div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">
                {isArchived && student.deletedAt ? 'Left Date' : 'End Date'}
              </div>
              <div
                className="info-tile-value"
                style={{
                  color:
                    status === 'Expired' || isArchived
                      ? 'var(--danger-color)'
                      : status === 'Due Today'
                      ? 'var(--warning-color)'
                      : 'inherit',
                }}
              >
                {isArchived && student.deletedAt
                  ? new Date(student.deletedAt).toLocaleDateString('en-GB')
                  : new Date(student.expiryDate).toLocaleDateString('en-GB')}
              </div>
            </div>
            <div className="info-tile" style={{ gridColumn: '1 / -1' }}>
              <div className="info-tile-label">Total Paid (Lifetime)</div>
              <div className="info-tile-value" style={{ color: 'var(--primary-color)' }}>
                ₹{(student.totalPaid || 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {!isArchived && (
            <div className="mt-lg">
              <Button
                variant="primary"
                icon={CalendarPlus}
                style={{ width: '100%' }}
                onClick={handleRenew}
              >
                Renew Subscription (1 Month)
              </Button>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-md">Renewal History</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Payment Date</th>
                  <th>Amount Paid</th>
                  <th>New End Date</th>
                </tr>
              </thead>
              <tbody>
                {student.renewalHistory && student.renewalHistory.length > 0 ? (
                  [...student.renewalHistory].reverse().map((history, idx) => (
                    <tr key={idx}>
                      <td>
                        {new Date(history.paidAt || history.renewalDate).toLocaleString(
                          'en-GB',
                          {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          }
                        )}
                      </td>
                      <td>₹{history.amount}</td>
                      <td>{new Date(history.expiryDate).toLocaleDateString('en-GB')}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center text-muted" style={{ padding: '28px' }}>
                      No renewal history yet.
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
