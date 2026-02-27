import HttpErrors from 'http-errors';
import EventRegistration from '../models/EventRegistration.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import sendMail from '../services/mailer.js';

export async function registerForEvent(req, res, next) {
  try {
    const event = await Event.findByPk(req.params.eventId);
    if (!event) return next(new HttpErrors(404, 'Event not found'));

    const existing = await EventRegistration.findOne({
      where: { userId: req.userId, eventId: event.id },
    });

    if (existing) {
      return next(new HttpErrors(409, 'Already registered for this event'));
    }

    await EventRegistration.create({ userId: req.userId, eventId: event.id });

    const user = await User.findByPk(req.userId);

    sendMail({
      to: user.email,
      subject: `Registration Confirmed: ${event.title}`,
      template: 'registration_confirm',
      data: { name: user.name, event },
    }).catch((e) => console.error('Mail error:', e.message));

    res.status(201).json({ status: 'success', message: 'Registered for event successfully' });
  } catch (err) {
    next(err);
  }
}

export async function unregisterFromEvent(req, res, next) {
  try {
    const registration = await EventRegistration.findOne({
      where: { userId: req.userId, eventId: req.params.eventId },
    });

    if (!registration) return next(new HttpErrors(404, 'Registration not found'));

    await registration.destroy();

    res.json({ status: 'success', message: 'Unregistered from event' });
  } catch (err) {
    next(err);
  }
}

export async function myRegistrations(req, res, next) {
  try {
    const user = await User.findByPk(req.userId, {
      include: [
        {
          model: Event,
          as: 'registeredEvents',
          through: { attributes: ['createdAt'] },
          include: [{ model: User, as: 'creator', attributes: ['id', 'name'] }],
        },
      ],
    });

    res.json({ status: 'success', events: user.registeredEvents });
  } catch (err) {
    next(err);
  }
}
