const jwt = require('jsonwebtoken');
const { SECRET } = require('../config');
const ExpressError = require('../helpers/expressError');

function readToken(req) {
  const header = req.get('Authorization');
  if (header) {
    const match = /^Bearer ([^\s]+)$/i.exec(header);
    if (!match) throw new Error('Invalid authorization header');
    return match[1];
  }
  // Older clients sent the token in the body. Never accept it in the URL.
  return req.body && req.body._token;
}

function isAuthenticated(req, res, next) {
  try {
    const payload = jwt.verify(readToken(req), SECRET, { algorithms: ['HS256'] });
    if (!Number.isInteger(payload.id) || payload.id <= 0) throw new Error('Invalid subject');
    req.id = payload.id;
    req.username = payload.username;
    return next();
  } catch {
    return next(new ExpressError('You must authenticate first.', 401));
  }
}

function ensureLoggedIn(req, res, next) {
  return isAuthenticated(req, res, err => {
    if (err || req.id !== Number(req.params.user_id)) {
      return next(new ExpressError('Unauthorized, Please login first!', 401));
    }
    return next();
  });
}

module.exports = { isAuthenticated, ensureLoggedIn };
