import { pool } from "../../db/index";
import AppError from "../../errors/AppError";
import { bookingRepository } from "./booking.repository";
export const createBookingIntoDB = async (event_id, attendee_id, ticket_booked) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await bookingRepository.findEventById(client, event_id);
        if (result.rows.length === 0) {
            throw new AppError(404, "not found");
        }
        const event = result.rows[0];
        if (Number(event.organizer_id) === attendee_id) {
            throw new AppError(403, "You cant book owns event");
        }
        console.log("Organizer ID:", event.organizer_id);
        console.log("Attendee ID:", attendee_id);
        if (new Date(event.date) < new Date()) {
            throw new AppError(400, "passed");
        }
        if (ticket_booked <= 0 || !Number.isInteger(ticket_booked)) {
            throw new AppError(400, "Tickets booked must be a positive integer");
        }
        if (Number(event.available_seats) < ticket_booked) {
            throw new AppError(400, "not available");
        }
        const total_price = ticket_booked * Number(event.price);
        await bookingRepository.decreasesSeats(client, event_id, ticket_booked);
        const bookingResult = await bookingRepository.create(client, event_id, attendee_id, ticket_booked, total_price);
        await client.query("COMMIT");
        return bookingResult.rows[0];
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
export const getBookingsFromDB = async (attendee_id) => {
    const result = await bookingRepository.findMyBookings(attendee_id);
    return result.rows;
};
export const cancelBookingFromDB = async (booking_id, attendee_id) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await bookingRepository.findById(client, booking_id);
        if (result.rows.length === 0) {
            throw new AppError(400, "not found");
        }
        const booking = result.rows[0];
        if (Number(booking.attendee_id) !== attendee_id) {
            throw new Error("You cant book owns event");
        }
        if (booking.status === "cancelled") {
            throw new AppError(409, "cancelled");
        }
        if (new Date(booking.event_date) < new Date()) {
            throw new AppError(400, "date passed");
        }
        const cancelResult = await bookingRepository.cancel(client, booking_id);
        await bookingRepository.restoreSeats(client, booking.tickets_booked, booking.event_id);
        await client.query("COMMIT");
        return { ...booking, status: "cancelled" };
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
//# sourceMappingURL=booking.service.js.map