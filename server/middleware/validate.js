// middleware/validate.js
module.exports = (requiredKeys = []) => (req, res, next) => {
  const missing = requiredKeys.filter(k => !(k in req.body) || req.body[k] === '');
  if (missing.length) {
    return res.status(400).json({ message: `Missing fields: ${missing.join(', ')}` });
  }
  next();
};
