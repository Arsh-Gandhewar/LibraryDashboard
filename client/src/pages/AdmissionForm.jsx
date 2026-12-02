import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, X, ArrowLeft } from 'lucide-react';
import { api } from '../api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import SeatMap from '../components/SeatMap';

const PLAN_PRICING = {
  VIP: { fee: 1000, admission: 0 },
  Confirm: { fee: 650, admission: 100 },
  Waiting: { fee: 550, admission: 100 },
};

export default function AdmissionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    plan: 'VIP',
    seatNumber: '',
    joiningDate: new Date().toISOString().split('T')[0],
  });

  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    api.getSeats().then(setSeats).catch(console.error);

    if (isEdit) {
      api
        .getStudent(id)
        .then((data) => {
          setFormData({
            name: data.name || '',
            mobile: data.mobile || '',
            plan: data.plan || 'VIP',
            seatNumber: data.seatNumber || '',
            joiningDate: new Date(data.joiningDate || new Date())
              .toISOString()
              .split('T')[0],
          });
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === 'plan' && value !== prev.plan) {
        return { ...prev, plan: value, seatNumber: '' };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (payload.plan === 'Waiting') {
        payload.seatNumber = null;
      }

      if (isEdit) {
        await api.updateStudent(id, payload);
      } else {
        await api.createStudent(payload);
      }
      navigate('/students');
    } catch (error) {
      alert(error.message || 'An error occurred while saving.');
    }
  };

  if (loading) return <div className="loading">Loading form...</div>;

  const pricing = PLAN_PRICING[formData.plan] || PLAN_PRICING.VIP;
  const totalFee = pricing.fee + pricing.admission;

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center flex-wrap gap-md">
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Back
          </Button>
          <div>
            <h1>{isEdit ? 'Edit Student' : 'New Admission'}</h1>
            <p className="page-subtitle">
              {isEdit
                ? 'Update student details, plan, seat, or joining date.'
                : 'Register a new library member and assign their seat.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 grid-stack-mobile">
        <Card>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="Enter student full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number (10 digits)</label>
              <input
                type="tel"
                name="mobile"
                className="form-control"
                placeholder="e.g. 9876543210"
                value={formData.mobile}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Subscription Plan</label>
              <select
                name="plan"
                className="form-control"
                value={formData.plan}
                onChange={handleChange}
              >
                <option value="VIP">VIP — ₹1,000/month (No Admission Fee)</option>
                <option value="Confirm">Confirm — ₹650/month (+ ₹100 Admission)</option>
                <option value="Waiting">Waiting — ₹550/month (+ ₹100 Admission)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Join Date</label>
              <input
                type="date"
                name="joiningDate"
                className="form-control"
                value={formData.joiningDate}
                onChange={handleChange}
                required
              />
            </div>

            {formData.plan !== 'Waiting' && (
              <div className="form-group">
                <label className="form-label">Selected Seat</label>
                <input
                  type="text"
                  className="form-control"
                  value={
                    formData.seatNumber || 'Tap a green seat from the seat map'
                  }
                  readOnly
                />
              </div>
            )}

            {!isEdit && (
              <div className="fee-summary-box">
                <div>
                  <div style={{ fontWeight: 700 }}>First Month Total</div>
                  <div className="text-sm text-muted">
                    Plan ₹{pricing.fee}
                    {pricing.admission > 0
                      ? ` + Admission ₹${pricing.admission}`
                      : ' (Admission fee waived for VIP)'}
                  </div>
                </div>
                <div className="fee-summary-amount">₹{totalFee}</div>
              </div>
            )}

            <div className="flex items-center justify-end flex-wrap gap-md mt-lg">
              <Button
                type="button"
                variant="secondary"
                icon={X}
                onClick={() => navigate('/students')}
              >
                Cancel
              </Button>
              <Button type="submit" variant="success" icon={Save}>
                {isEdit ? 'Update Student' : 'Admit Student'}
              </Button>
            </div>
          </form>
        </Card>

        {formData.plan !== 'Waiting' && (
          <Card>
            <h2 className="mb-xs">Select a Seat</h2>
            <p className="text-muted mb-md">
              Click on an available green seat ({formData.plan === 'VIP' ? 'V1–V10' : 'C1–C68'}) to assign it.
            </p>
            <SeatMap
              seats={seats}
              selectedSeat={formData.seatNumber}
              onSeatSelect={(seatId) =>
                setFormData((prev) => ({
                  ...prev,
                  seatNumber: seatId === prev.seatNumber ? '' : seatId,
                }))
              }
            />
          </Card>
        )}
      </div>
    </div>
  );
}
