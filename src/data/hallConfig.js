const HALL_DIMENSIONS = {
  screen: {
    width: 14.5,
    height: 6.1,
    bottomY: 1.5,
    curveDepth: 0.7,
    z: 0,
  },
  crossAisle: {
    gap: 1.50,
    barrierHeight: 0.85,
  },
};

function generateHallSeats() {
  const seats = [];

  const rows = [
    { row: 1, count: 26, type: 'standard', price: 2500, width: 0.58, pitch: 1.10 },
    { row: 2, count: 26, type: 'standard', price: 2500, width: 0.58, pitch: 1.10 },
    { row: 3, count: 26, type: 'standard', price: 2500, width: 0.58, pitch: 1.10 },
    { row: 4, count: 26, type: 'standard', price: 2500, width: 0.58, pitch: 1.10 },
    { row: 5, count: 16, type: 'vip', price: 4500, width: 0.82, pitch: 1.10 },
    { row: 6, count: 26, type: 'standard', price: 2800, width: 0.58, pitch: 1.10 },
    { row: 7, count: 26, type: 'standard', price: 2800, width: 0.58, pitch: 1.10 },
    { row: 8, count: 26, type: 'standard', price: 2800, width: 0.58, pitch: 1.10 },
    { row: 9, count: 26, type: 'standard', price: 2800, width: 0.58, pitch: 1.10 },
    { row: 10, count: 30, type: 'standard', price: 2500, width: 0.58, pitch: 1.10 },
  ];

  const armrestGap = 0.04;
  const ROW_DEPTH = 1.25;
  const ROW_FRONT_START = 6.2;
  const rowStepY = 0.30;

  for (const r of rows) {
    let count = r.count;
    let width = r.width;
    let stepX = width + armrestGap;

    if (r.type === 'vip') {
      // VIP-kreols are wider, with larger step
      const vipWidth = 0.82;
      const vipStep = vipWidth + 0.12;
      count = 16;
      width = vipWidth;
      stepX = vipStep;
    }

    const totalSpan = count * width + (count - 1) * armrestGap;
    const startX = -totalSpan / 2;
    const y = (r.row - 1) * rowStepY;
    const zStart = ROW_FRONT_START + (r.row - 1) * ROW_DEPTH;
    const zEnd = zStart + ROW_DEPTH;
    const seatZ = zEnd - 0.38;

    for (let seat = 1; seat <= count; seat++) {
      const x = startX + (seat - 1) * stepX;
      const id = `r${r.row}-s${seat}`;
      const occupied = (r.row * 7 + seat * 13) % 4 === 0;
      seats.push({
        id,
        row: r.row,
        seat,
        type: r.type,
        price: r.price,
        position: [x, y, seatZ],
        status: occupied ? 'occupied' : 'available',
      });
    }
  }

  return seats;
}

export { HALL_DIMENSIONS, generateHallSeats };
