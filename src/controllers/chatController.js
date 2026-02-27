import { Op } from "sequelize";
import Messages from "../models/Messages.js";
import Users from "../models/User.js";
import Socket from "../socket/Socket.js";
import Events from "../models/Event.js";

export const renderChat = async (req, res, next) => {
    try {
        const { eventId } = req.params;

        const event = await Events.findByPk(eventId);

        if (!event) {
            return res.status(404).send("Event not found");
        }

        res.render("chat/event-chat", {
            event,
            userId: req.userId
        });

    } catch (e) {
        next(e);
    }
};

export const getUsers = async (req, res, next) => {
    try {
        const users = await Users.findAll({
            where: { id: { [Op.ne]: +req.userId } }
        });

        res.json({ users });
    } catch (e) {
        next(e);
    }
};

export const getMessages = async (req, res, next) => {
    try {
        const { to } = req.query;

        const messages = await Messages.findAll({
            where: {
                [Op.or]: [
                    { from: +req.userId, to: +to },
                    { from: +to, to: +req.userId }
                ]
            }
        });

        res.json({ messages });
    } catch (e) {
        next(e);
    }
};

export const sendMessage = async (req, res, next) => {
    try {
        const { message, to } = req.body;

        const newMessage = await Messages.create({
            from: +req.userId,
            to: +to,
            message
        });

        Socket.io
            .to(`user_${to}`)
            .emit("new_message", newMessage);

        res.json({ status: "ok" });
    } catch (e) {
        next(e);
    }
};