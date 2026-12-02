export default function SeatMap({ seats = {}, onSeatSelect, selectedSeat }) {
  const vipSeatsRaw = seats.vipSeats || [];
  const confirmSeatsRaw = seats.confirmSeats || [];

  const vipSeats = [];
  const confirmSeats = [];

  for (let i = 1; i <= 10; i++) {
    const seatId = `V${i}`;
    const seatInfo = vipSeatsRaw.find((s) => s.seat === seatId);
    vipSeats.push({
      id: seatId,
      status: seatInfo && seatInfo.occupied ? 'occupied' : 'vacant',
      studentName: seatInfo ? seatInfo.studentName : null,
      joiningDate: seatInfo ? seatInfo.joiningDate : null,
    });
  }

  for (let i = 1; i <= 68; i++) {
    const seatId = `C${i}`;
    const seatInfo = confirmSeatsRaw.find((s) => s.seat === seatId);
    confirmSeats.push({
      id: seatId,
      status: seatInfo && seatInfo.occupied ? 'occupied' : 'vacant',
      studentName: seatInfo ? seatInfo.studentName : null,
      joiningDate: seatInfo ? seatInfo.joiningDate : null,
    });
  }

  const vipVacantCount = vipSeats.filter((s) => s.status === 'vacant').length;
  const confirmVacantCount = confirmSeats.filter((s) => s.status === 'vacant').length;

  const renderSeat = (seat) => {
    let className = 'seat ';
    if (selectedSeat === seat.id) {
      className += 'seat-selected';
    } else if (seat.status === 'vacant') {
      className += 'seat-vacant';
    } else {
      className += 'seat-occupied';
    }

    return (
      <div
        key={seat.id}
        className={className}
        onClick={() => {
          if (seat.status === 'vacant' && onSeatSelect) {
            onSeatSelect(seat.id);
          }
        }}
      >
        {seat.id}
        {seat.status === 'occupied' && (
          <div className="seat-tooltip">
            <strong>{seat.studentName}</strong>
            <br />
            Joined: {new Date(seat.joiningDate).toLocaleDateString('en-GB')}
          </div>
        )}
        {seat.status === 'vacant' && (
          <div className="seat-tooltip">Available</div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="seat-legend mb-md">
        <span className="seat-legend-item">
          <span className="seat-swatch vacant" /> Vacant
        </span>
        <span className="seat-legend-item">
          <span className="seat-swatch occupied" /> Occupied
        </span>
        {onSeatSelect && (
          <span className="seat-legend-item">
            <span className="seat-swatch selected" /> Selected
          </span>
        )}
      </div>

      <div className="mb-lg">
        <div className="seat-section-header">
          <h3 style={{ marginBottom: 0 }}>VIP Seats (V1 – V10)</h3>
          <span className="badge badge-success">{vipVacantCount} / 10 Vacant</span>
        </div>
        <div className="seat-map-container">{vipSeats.map(renderSeat)}</div>
      </div>

      <div>
        <div className="seat-section-header">
          <h3 style={{ marginBottom: 0 }}>Confirm Seats (C1 – C68)</h3>
          <span className="badge badge-success">{confirmVacantCount} / 68 Vacant</span>
        </div>
        <div className="seat-map-container">{confirmSeats.map(renderSeat)}</div>
      </div>
    </div>
  );
}
