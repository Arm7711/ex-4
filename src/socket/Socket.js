import _ from 'lodash';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';

import Messages from '../models/Messages.js';

const { AUTH_SECRET } = process.env;

class Socket {
  static init = async (server) => {
    this.io = new SocketServer(server, {
      cors: { origin: '*' },
    });
    this.io.on('connection', this.handleConnect);
  };

  static handleConnect = async (client) => {
    try {
      const authorization =
        _.get(client, 'handshake.headers.authorization', null) ||
        _.get(client, 'handshake.query.authorization', null) ||
        _.get(client, 'handshake.query.token', null);

      if (!authorization) {
        client.emit('error', { message: 'Authorization token is required!' });
        return;
      }

      const { valid, id } = this.tokenChecker(
        `${authorization}`.replace('Bearer', '').trim()
      );

      if (!valid) {
        client.emit('error', { message: 'Invalid Token' });
        return;
      }

      if (id) {
        client.join(`user_${id}`);
        console.log(`USER WITH ID: ${id} connected via socket`);
      }

      const eventId = _.get(client, 'handshake.query.eventId', null);

      if (eventId) {
        client.join(`event_${eventId}`);
      }

      client.on('event_message', async ({ eventId, message }) => {
        try {
          const newMessage = await Messages.create({
            from: id,
            eventId,
            message
          });

          this.emitToEvent(eventId, 'new_event_message', {
            userId: id,
            firstName: "User",
            message
          });

        } catch (e) {
          console.error(e);
        }
      });

      client.on('disconnect', this.handleDisconnect(client, { id }));

    } catch (e) {
      console.error(e);
      client.emit('error', { message: 'Invalid Token' });
    }
  };
  static tokenChecker = (token) => {
    let decoded = null;
    try {
      decoded = jwt.verify(token, AUTH_SECRET);
    } catch (err) {
      console.log('Socket token error:', err.message);
    }

    if (!decoded) return { valid: false, id: null };
    return { valid: true, id: +decoded.userId };
  };

  /**
   * Emit to a specific user room
   * @param {number} userId
   * @param {string} type - event name
   * @param {object} message
   */
  static emitToUser = (userId, type, message) => {
    try {
      this.io.to(`user_${userId}`).emit(type, message);
    } catch (e) {
      console.error('Socket emit error:', e.message);
    }
  };

  /**
   * Emit to all users in an event room
   * @param {number} eventId
   * @param {string} type
   * @param {object} message
   */
  static emitToEvent = (eventId, type, message) => {
    try {
      this.io.to(`event_${eventId}`).emit(type, message);
    } catch (e) {
      console.error('Socket emit error:', e.message);
    }
  };

  static handleDisconnect = (client, data) => async () => {
    try {
      console.log(`USER WITH ID: ${data.id} disconnected`);
      client.disconnect();
    } catch (e) {
      console.error(e);
    }
  };
}

export default Socket;
