const { randomBytes } = require('node:crypto');

const fields = [
  ['name', 'Full name', 100],
  ['email', 'Email', 254],
  ['phone', 'Mobile', 10],
  ['dob', 'Date of birth', 10],
  ['course', 'Course', 100],
  ['gender', 'Gender', 20],
  ['address', 'Address', 500]
];

const allowedGenders = new Set(['Female', 'Male', 'Other']);
const allowedCourses = new Set([
  'Computer Science',
  'Information Science',
  'Electronics'
]);

function validDateOfBirth(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    date <= today;
}

module.exports = function handler(request, response) {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Invalid request method.' });
  }

  const body = request.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Invalid form submission.' });
  }

  const data = {};
  for (const [key, label, maxLength] of fields) {
    const value = body[key];
    if (typeof value !== 'string' || !value.trim()) {
      return response.status(422).json({ error: `${label} is required.` });
    }

    const trimmedValue = value.trim();
    if ([...trimmedValue].length > maxLength) {
      return response.status(422).json({ error: `${label} is too long.` });
    }
    data[label] = trimmedValue;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.Email)) {
    return response.status(422).json({ error: 'Enter a valid email.' });
  }
  if (!/^[6-9]\d{9}$/.test(data.Mobile)) {
    return response.status(422).json({
      error: 'Enter a valid 10-digit Indian mobile number.'
    });
  }
  if (!validDateOfBirth(data['Date of birth'])) {
    return response.status(422).json({ error: 'Enter a valid date of birth.' });
  }
  if (!allowedGenders.has(data.Gender)) {
    return response.status(422).json({ error: 'Select a valid gender.' });
  }
  if (!allowedCourses.has(data.Course)) {
    return response.status(422).json({ error: 'Select a valid course.' });
  }

  return response.status(200).json({
    id: `APP-${randomBytes(3).toString('hex').toUpperCase()}`,
    data
  });
};
