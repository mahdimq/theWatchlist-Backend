const jwt = require('jsonwebtoken');
const { SECRET } = require('../config');

module.exports = user => jwt.sign(
  { id: user.id, username: user.username },
  SECRET,
  { algorithm: 'HS256', expiresIn: '7d' }
);
