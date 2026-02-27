import User from '../models/User.js';
import { deleteFile } from '../services/fileHelper.js';

export async function updateAvatar(req, res, next) {
  try {
    const user = await User.findByPk(req.userId);

    if (user.avatar) deleteFile(`public${user.avatar}`);

    user.avatar = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    res.json({ status: 'success', avatar: user.avatar });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] },
    });
    res.json({ status: 'success', user });
  } catch (err) {
    next(err);
  }
}
