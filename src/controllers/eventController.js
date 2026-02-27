import { Op } from 'sequelize';
import XLSX from 'xlsx';
import HttpErrors from 'http-errors';
import Event from '../models/Event.js';
import User from '../models/User.js';
import EventRegistration from '../models/EventRegistration.js';
import Socket from '../socket/Socket.js';
import sendMail from '../services/mailer.js';
import { deleteFile } from '../services/fileHelper.js';

export async function getEvents(req, res, next) {
  try {
    const { title, location, page = 1, limit = 10 } = req.query;
    const where = { date: { [Op.gte]: new Date() } };

    if (title) where.title = { [Op.like]: `%${title}%` };
    if (location) where.location = { [Op.like]: `%${location}%` };

    const offset = (page - 1) * limit;

    const { count, rows } = await Event.findAndCountAll({
      where,
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
      order: [['date', 'ASC']],
      limit: +limit,
      offset,
    });

    res.json({
      status: 'success',
      total: count,
      page: +page,
      pages: Math.ceil(count / limit),
      events: rows,
    });
  } catch (err) {
    next(err);
  }
}

export async function getEvent(req, res, next) {
  try {
    const event = await Event.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'registeredUsers', attributes: ['id', 'name', 'email'] },
      ],
    });

    if (!event) return next(new HttpErrors(404, 'Event not found'));

    res.json({ status: 'success', event });
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const { title, description, date, location } = req.body;
    const image = req.file ? `/uploads/events/${req.file.filename}` : null;

    const event = await Event.create({
      title,
      description,
      date,
      location,
      image,
      creatorId: req.userId,
    });

    res.status(201).json({ status: 'success', event });
  } catch (err) {
    if (req.file) deleteFile(req.file.path);
    next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return next(new HttpErrors(404, 'Event not found'));

    if (event.creatorId !== req.userId && req.role !== 'admin') {
      return next(new HttpErrors(403, 'Forbidden'));
    }

    const updates = {};
    const fields = ['title', 'description', 'date', 'location'];
    fields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    if (req.file) {
      if (event.image) deleteFile(`public${event.image}`);
      updates.image = `/uploads/events/${req.file.filename}`;
    }

    await event.update(updates);

    const registrations = await EventRegistration.findAll({
      where: { eventId: event.id },
      include: [{ model: User }],
    });

    for (const reg of registrations) {
      const user = reg.User;

      // Socket notification
      Socket.emitToUser(user.id, 'event_updated', {
        message: `Event "${event.title}" has been updated.`,
        event: event,
      });

      sendMail({
        to: user.email,
        subject: `Event Updated: ${event.title}`,
        template: 'event_updated',
        data: { name: user.name, event },
      }).catch((e) => console.error('Mail error:', e.message));
    }

    res.json({ status: 'success', event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return next(new HttpErrors(404, 'Event not found'));

    if (event.creatorId !== req.userId && req.role !== 'admin') {
      return next(new HttpErrors(403, 'Forbidden'));
    }

    if (event.image) deleteFile(`public${event.image}`);
    await event.destroy();

    res.json({ status: 'success', message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
}

export async function exportRegistrations(req, res, next) {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id);
    if (!event) throw new HttpErrors(404, 'Event not found');

    const isCreator = event.creatorId === req.userId;
    const isAdmin = req.role === 'admin';

    if (!isCreator && !isAdmin) {
      throw new HttpErrors(403, 'Access denied');
    }

    const registrations = await EventRegistration.findAll({
      where: { eventId: id },
      include: [{ 
        model: User, 
        as: 'user', 
        attributes: ['name', 'email'] 
      }],
    });

    const excelData = registrations.map((reg, index) => ({
      'No.': index + 1,
      'Name': reg.user.name,
      'Email': reg.user.email,
      'Registration Date': reg.createdAt.toLocaleDateString('en-US'),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Participants');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.status(200)
       .attachment(`event_${id}_participants.xlsx`)
       .send(buffer);

  } catch (err) {
    next(err);
  }
}
