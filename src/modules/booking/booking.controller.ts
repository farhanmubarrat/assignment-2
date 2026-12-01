import type { NextFunction, Request, Response } from "express";
import { cancelBookingFromDB, createBookingIntoDB, getBookingsFromDB } from './booking.service';

export const createBooking = async (req: Request, res: Response,next:NextFunction) => {
  try {
    const { event_id, tickets_booked } = req.body;
    const attendee_id = Number(req.user?.id);
    console.log("Booking User ID:", attendee_id);

    const booking = await createBookingIntoDB(
      Number(event_id),
      attendee_id,
      Number(tickets_booked),
    );

    res.status(201).json({
      success: true,
      message: "booking created successfully",
      data: booking,
    });
  } catch (error) {
    next(error)
  }
};

export const getMyBookings = async (req: Request, res: Response,next:NextFunction) => {
  try {
    const attendee_id = Number(req.user?.id);
    const bookings = await getBookingsFromDB(attendee_id);
    res.status(201).json({
      success: true,
      message: "bookings retrived successfully",
      data: bookings,
    });
  } catch (error) {
    next(error)
  }
};
export const cancelBooking = async (req: Request, res: Response,next:NextFunction) => {
  try {
    const booking_id = Number(req.params.id);
    const attendee_id = Number(req.user?.id);
    console.log("Booking User ID:", attendee_id);

    const booking = await cancelBookingFromDB(booking_id,attendee_id)
    res.status(201).json({
      success: true,
      message: "bookings cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error)
  }
};


