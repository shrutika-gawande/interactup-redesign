import jwt from 'jsonwebtoken';

const getSecret = () => process.env.JWT_SECRET || 'interactup_dev_secret_change_in_production';

export function signToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: '7d' });
}

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = header.slice(7);
  try {
    req.auth = jwt.verify(token, getSecret());
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try {
      req.auth = jwt.verify(header.slice(7), getSecret());
    } catch {
      req.auth = null;
    }
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.auth?.isAdmin) {
    return res.status(403).json({ error: 'Master admin access required.' });
  }
  return next();
}

export function requireMember(req, res, next) {
  if (!req.auth?.id) {
    return res.status(403).json({ error: 'Member session required.' });
  }
  return next();
}
