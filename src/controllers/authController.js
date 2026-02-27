import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import HttpErrors from 'http-errors';
import User from '../models/User.js';
import sendMail from '../services/mailer.js';

const { AUTH_SECRET } = process.env;

function generateToken(userId) {
  return jwt.sign({ userId }, AUTH_SECRET, { expiresIn: '7d' });
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return next(new HttpErrors(409, 'Email already in use'));
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password: hashedPassword });

    await sendMail({
      to: email,
      subject: 'Welcome to Event Management!',
      template: 'welcome',
      data: { name },
    }).catch((err) => console.error('Mail error:', err.message));

    const token = generateToken(user.id);

    res.status(201).json({
      status: 'success',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return next(new HttpErrors(401, 'Invalid credentials'));
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return next(new HttpErrors(401, 'Invalid credentials'));
    }

    const token = generateToken(user.id);

    res.json({
      status: 'success',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] },
    });
    res.json({ status: 'success', user });
  } catch (err) {
    next(err);
  }
}
