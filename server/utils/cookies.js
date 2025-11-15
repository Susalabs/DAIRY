// utils/cookies.js
exports.setRefreshCookie = (res, token) => {
  const secure = String(process.env.COOKIE_SECURE || 'false') === 'true';
  res.cookie('jid', token, {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7d
  });
};

exports.clearRefreshCookie = (res) => {
  const secure = String(process.env.COOKIE_SECURE || 'false') === 'true';
  res.clearCookie('jid', {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/'
  });
};
