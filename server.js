const express = require('express');
const path = require('path');
const { calculateOpalubka } = require('./calculateOpalubka');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function validatePayload(payload) {
  const requiredFields = ['length', 'width', 'height', 'thickness', 'buffer'];

  for (const field of requiredFields) {
    if (!(field in payload)) {
      return `Missing required field: ${field}`;
    }
    if (typeof payload[field] !== 'number' || Number.isNaN(payload[field])) {
      return `Field ${field} must be a valid number`;
    }
  }

  if (payload.length <= 0 || payload.width <= 0 || payload.height <= 0) {
    return 'Length, width, and height must be greater than 0';
  }

  if (payload.thickness <= 0) {
    return 'Thickness must be greater than 0';
  }

  if (payload.buffer < 0) {
    return 'Buffer cannot be negative';
  }

  return null;
}

app.post('/calculate', (req, res) => {
  const error = validatePayload(req.body || {});
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const result = calculateOpalubka(req.body);
    return res.json(result);
  } catch (e) {
    return res.status(500).json({ error: 'Failed to calculate opalubka requirements' });
  }
});

app.listen(PORT, () => {
  console.log(`Opalubka app listening at http://localhost:${PORT}`);
});
