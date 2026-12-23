const router = require('express').Router();
const User = require('../models/user');
const getToken = require('../helpers/createToken');
const { validate } = require('jsonschema');
const { userNewSchema, userUpdateSchema } = require('../schemas');
const { ensureLoggedIn } = require('../middleware/auth');
const ExpressError = require('../helpers/expressError');

// User enumeration is not needed by the application; only self-service is allowed.
router.get('/', (req, res, next) => next(new ExpressError('Not found.', 404)));

router.get('/:user_id', ensureLoggedIn, async (req, res, next) => {
  try { res.json({ user: await User.findOne(req.id) }); }
  catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { username, password, firstname, lastname, email } = req.body || {};
    const data = { username, password, firstname, lastname, email };
    const validation = validate(data, userNewSchema);
    if (!validation.valid || Buffer.byteLength(password || '', 'utf8') > 72)
      throw new ExpressError('Enter a valid username, name, email and password (8–72 bytes).', 400);
    data.username = username.trim(); data.email = email.trim().toLowerCase();
    if (!data.username || !firstname.trim() || !lastname.trim()) throw new ExpressError('Name and username are required.', 400);
    const user = await User.register(data);
    res.status(201).json({ token: getToken(user), username: user.username, id: user.id });
  } catch (err) { next(err); }
});

router.patch('/:user_id', ensureLoggedIn, async (req, res, next) => {
  try {
    const { password, _token, ...changes } = req.body || {};
    await User.authenticate({ id: req.id, password });
    if (!Object.keys(changes).length) throw new ExpressError('No profile changes provided.', 400);
    const validation = validate(changes, userUpdateSchema);
    if (!validation.valid) throw new ExpressError('Invalid profile fields.', 400);
    if (changes.email) changes.email = changes.email.trim().toLowerCase();
    res.json({ user: await User.update(req.id, changes) });
  } catch (err) { next(err); }
});

router.delete('/:user_id', ensureLoggedIn, async (req, res, next) => {
  try {
    await User.remove(req.id);
    res.json({ message: `User: ${req.id} has been deleted` });
  } catch (err) { next(err); }
});
module.exports = router;
