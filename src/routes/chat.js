import { Router } from "express";
import auth from "../middlewares/auth.js";
import {
  renderChat,
  getUsers,
  getMessages,
  sendMessage
} from "../controllers/chatController.js";

const router = Router();

router.get("/users", auth, getUsers);
router.get("/messages", auth, getMessages);
router.post("/send", auth, sendMessage);
router.get("/:eventId", auth, renderChat);

export default router;