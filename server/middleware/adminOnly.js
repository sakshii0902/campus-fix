// Lightweight admin protection: the request must carry the secret in the
// x-admin-key header. If ADMIN_KEY is not configured, nobody gets in.
module.exports = (req, res, next) => {
  const expected = process.env.ADMIN_KEY;
  const provided = req.header('x-admin-key');

  if (!expected || provided !== expected) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};
