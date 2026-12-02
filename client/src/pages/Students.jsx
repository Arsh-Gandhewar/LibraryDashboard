import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Edit, Eye, UserPlus } from 'lucide-react';
import { api } from '../api';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';

const getDayStatus = (expiryDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDate);
  exp.setHours(0, 0, 0, 0);

  if (exp.getTime() < today.getTime()) return 'Expired';
  if (exp.getTime() === today.getTime()) return 'Due Today';
  return 'Active';
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    setLoading(true);
    api
      .getStudents()
      .then((data) => {
        setStudents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !query ||
        s.name.toLowerCase().includes(query) ||
        (s.mobile && s.mobile.includes(query)) ||
        (s.seatNumber && s.seatNumber.toLowerCase().includes(query));

      const matchesPlan = planFilter === 'All' || s.plan === planFilter;
      const status = getDayStatus(s.expiryDate);
      const matchesStatus = statusFilter === 'All' || status === statusFilter;

      return matchesSearch && matchesPlan && matchesStatus;
    });
  }, [students, searchTerm, planFilter, statusFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Students ({filteredStudents.length})</h1>
          <p className="page-subtitle">
            Search, filter, and manage all active library members.
          </p>
        </div>
        <Link to="/students/new">
          <Button icon={UserPlus}>New Admission</Button>
        </Link>
      </div>

      <Card className="mb-lg">
        <div className="form-group mb-md flex items-center gap-sm">
          <Search size={22} className="text-muted" style={{ flexShrink: 0 }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, phone number, or seat (e.g. V1, C12)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex justify-between items-center flex-wrap gap-md">
          <div className="filter-chips">
            {['All', 'VIP', 'VIP Waiting', 'Confirm', 'Waiting'].map((plan) => (
              <button
                key={plan}
                type="button"
                className={`filter-chip ${planFilter === plan ? 'active' : ''}`}
                onClick={() => setPlanFilter(plan)}
              >
                {plan === 'All' ? 'All Plans' : plan}
              </button>
            ))}
          </div>

          <div className="filter-chips">
            {['All', 'Active', 'Due Today', 'Expired'].map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-chip ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'All' ? 'All Status' : status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        {loading ? (
          <div className="loading">Loading Students...</div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Seat</th>
                  <th>Join Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const status = getDayStatus(student.expiryDate);
                  const badgeVariant =
                    status === 'Expired'
                      ? 'danger'
                      : status === 'Due Today'
                      ? 'warning'
                      : 'success';

                  return (
                    <tr key={student._id}>
                      <td>
                        <Link to={`/students/${student._id}`} className="student-link">
                          {student.name}
                        </Link>
                      </td>
                      <td>{student.mobile}</td>
                      <td>{student.plan}</td>
                      <td>{student.seatNumber || (student.plan === 'VIP Waiting' ? 'VIP Waiting' : 'Waiting')}</td>
                      <td>{new Date(student.joiningDate).toLocaleDateString('en-GB')}</td>
                      <td>{new Date(student.expiryDate).toLocaleDateString('en-GB')}</td>
                      <td>
                        <Badge variant={badgeVariant}>{status}</Badge>
                      </td>
                      <td>
                        <div className="flex gap-sm">
                          <Link to={`/students/${student._id}`}>
                            <Button variant="secondary" icon={Eye}>
                              View
                            </Button>
                          </Link>
                          <Link to={`/students/${student._id}/edit`}>
                            <Button variant="secondary" icon={Edit}>
                              Edit
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan="8" className="text-center text-muted" style={{ padding: '32px' }}>
                      No students match your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
