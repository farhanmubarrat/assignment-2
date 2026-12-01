import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { cancelBooking, createBooking, getMyBookings } from "./booking.controller";
const bookingRoute = Router();
bookingRoute.post("/", authMiddleware, createBooking);
bookingRoute.get("/", authMiddleware, getMyBookings);
bookingRoute.patch("/:id/cancel", authMiddleware, cancelBooking);
export default bookingRoute;
//# sourceMappingURL=booking.route.js.map