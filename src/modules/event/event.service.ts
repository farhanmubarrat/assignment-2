import AppError from "../../errors/AppError";
import { eventRepository } from "./event.repository";
export const createEventIntoDB = async (eventData: {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
  organizer_id: number;
}) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = eventData;

  const result = await eventRepository.create({
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  });

  return result.rows[0];
};

export const getAllEventsFromDB = async () => {
  const result = await eventRepository.findAll();
  return result.rows;
};
export const getSingleEventFromDB = async (id: number) => {
  const result = await eventRepository.findById(id);
  return result.rows[0];
};

export const updateEventIntoDB = async (
  id: number,
  eventData: {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    price?: number;
  },
) => {
  const result = await eventRepository.update(id, eventData);
  return result.rows[0];
};

export const deleteEventFromDB = async (id: number, organizer_id: number) => {
  const result = await eventRepository.findById(id)

  if (result.rows.length === 0) {
    throw new AppError(404,"not found");
  }
  if (result.rows[0].organizer_id !== organizer_id) {
    throw new AppError(403,"You are not the owner of this event");
  }

  const bookingresult = await eventRepository.hasConfirmedBookings(id)

  if (bookingresult.rows.length > 0) {
    throw new AppError(400,"Event has confirmed bookings");
  }

  await eventRepository.delete(id)
  return null;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
