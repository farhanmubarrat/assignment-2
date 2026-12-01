import { Router } from "express";
import { authMiddleware, authorizeRole } from "../../middleware/auth.middleware";
import {
  cerateEvent,
  deleteEvent,
  getAllEvents,
  getSingleEvent,
  getUpdateEvent,
} from "./event.controller";

const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware,
  authorizeRole("organizer"),
  cerateEvent,
);

eventRouter.get("/", getAllEvents);
eventRouter.get("/:id", getSingleEvent);

eventRouter.patch(
  "/:id",
  authMiddleware,
  authorizeRole("organizer"),
  getUpdateEvent,
  
);
eventRouter.delete(
  "/:id",
  authMiddleware,
  authorizeRole("organizer"),
  deleteEvent
);

export default eventRouter;