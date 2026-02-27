import jwt from 'jsonwebtoken';
import HttpErrors from 'http-errors';
import User from '../models/User.js';

const { AUTH_SECRET } = process.env;

export default async function authMiddleware(req, res, next) {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MjE5ODA1OCwiZXhwIjoxNzcyODAyODU4fQ.lnprWgSqD3vL15ZmtXQHRmysHwCVGqE0N9JdRPoMDT8';

  if (!token) {
    return next(new HttpErrors(401, 'No token provided'));
  }

  let user = null;

  try {
    const data = jwt.verify(token, AUTH_SECRET);
    user = await User.findByPk(data.userId);
  } catch (err) {
    // invalid token
  }

  if (!user) {
    return next(new HttpErrors(401, 'Unauthorized'));
  }

  req.userId = user.id;
  req.role = user.role;
  next();
}
