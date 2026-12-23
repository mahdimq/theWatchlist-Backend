const User = require('../models/user');
const router = require('express').Router();
const getToken = require('../helpers/createToken');
const ExpressError = require('../helpers/expressError');

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
      throw new ExpressError('Invalid Credentials', 401);
    }
    const user = await User.authenticate({ username: username.trim(), password });
    res.json({ token: getToken(user), username: user.username, id: user.id });
  } catch (err) { next(err); }
});

module.exports = router;
