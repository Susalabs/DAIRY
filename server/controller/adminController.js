// controllers/adminController.js
const Admin = require('../models/Admin');
const asyncHandler = require('../middleware/asyncHandler');
const { signAccessToken, signRefreshToken, verifyToken } = require('../utils/jwt');
const { setRefreshCookie, clearRefreshCookie } = require('../utils/cookies');

// POST /api/admin/register
exports.registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'name, email, password required' });
  }

  const existing = await Admin.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already in use' });

  const admin = await Admin.create({ name, email, password });
  const accessToken = signAccessToken({ id: admin._id });
  const refreshToken = signRefreshToken({ id: admin._id });

  admin.refreshToken = refreshToken; // NOTE: for best security, store a hash
  await admin.save();

  setRefreshCookie(res, refreshToken);

  return res.status(201).json({
    message: 'Registered successfully',
    accessToken,
    admin: { id: admin._id, name: admin.name, email: admin.email }
  });
});

// POST /api/admin/login
exports.loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'email and password required' });

  const admin = await Admin.findOne({ email }).select('+password +refreshToken');
  if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await admin.comparePassword(password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const accessToken = signAccessToken({ id: admin._id });
  const refreshToken = signRefreshToken({ id: admin._id });

  admin.refreshToken = refreshToken;
  await admin.save();

  setRefreshCookie(res, refreshToken);

  return res.json({
    message: 'Logged in',
    accessToken,
    admin: { id: admin._id, name: admin.name, email: admin.email }
  });
});

// POST /api/admin/refresh
exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.jid;
  if (!token) return res.status(401).json({ message: 'Missing refresh token' });

  let payload;
  try {
    payload = verifyToken(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    return res.status(401).json({ message: 'Invalid refresh token' });
  }

  const admin = await Admin.findById(payload.id).select('+refreshToken');
  if (!admin || admin.refreshToken !== token) {
    return res.status(401).json({ message: 'Refresh token not recognized' });
  }

  const newAccess = signAccessToken({ id: admin._id });
  const newRefresh = signRefreshToken({ id: admin._id });

  admin.refreshToken = newRefresh;
  await admin.save();

  setRefreshCookie(res, newRefresh);
  return res.json({ accessToken: newAccess });
});

// POST /api/admin/logout
exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.jid;
  if (token) {
    try {
      const payload = verifyToken(token, process.env.JWT_REFRESH_SECRET);
      const admin = await Admin.findById(payload.id).select('+refreshToken');
      if (admin) {
        admin.refreshToken = null;
        await admin.save();
      }
    } catch (_) {}
  }
  clearRefreshCookie(res);
  return res.json({ message: 'Logged out' });
});

// GET /api/admin/me
exports.me = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.user.id);
  if (!admin) return res.status(404).json({ message: 'Admin not found' });
  return res.json({ id: admin._id, name: admin.name, email: admin.email });
});
