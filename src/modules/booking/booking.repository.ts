import { pool } from "../../db";
import { type PoolClient, Client } from 'pg';

export const bookingRepository = {
  findEventById: async (client:PoolClient,id: number) => {
    return await client.query(`SELECT * FROM events WHERE id = $1 FOR UPDATE`, [
      id,
    ]);
  },

  create: async (
    client:PoolClient,
    event_id: number,
    attendee_id: number,
    ticket_booked: number,
    total_price: number,
  ) => {
    return await client.query(
      `
         INSERT INTO bookings 
            (event_id,attendee_id,tickets_booked,total_price,status)
            VALUES ($1,$2,$3,$4,'confirmed') 
            RETURNING *
        `,
      [event_id, attendee_id, ticket_booked, total_price],
    );
  },
  findMyBookings: async (attendee_id: number) => {
     return pool.query(
      `
        SELECT
        b.*,
        json_build_object(
        'id',e.id,
        'title',e.title,
        'date',e.date,
        'location',e.location) AS event 
         FROM bookings b
         JOIN events e ON b.event_id=e.id
         WHERE b.attendee_id = $1
         ORDER BY b.created_at DESC
        `,
      [attendee_id],
    );
  },

  findById: async (client:PoolClient,id: number) => {
     return client.query(
      `
            SELECT b.*, e.date AS event_date
            FROM bookings b
               JOIN events e ON b.event_id=e.id
         WHERE b.id = $1
         FOR UPDATE OF b
            `,
      [id],
    );
  },
  cancel: async (client:PoolClient,id: number) => {
    return await client.query(
      `
            UPDATE bookings
            SET status = 'cancelled',
            updated_at = CURRENT_TIMESTAMP
            WHERE ID=$1
       RETURNING *
            `,
      [id],
    );
  },

  restoreSeats: async(client:PoolClient,event_id:number,ticket_booked:number)=>{
    return await client.query(
        `  UPDATE events
            SET available_seats = available_seats +$1,
            updated_at = CURRENT_TIMESTAMP
            WHERE ID=$2
       RETURNING *`,[ticket_booked,event_id]
    )
  },
  decreasesSeats: async(client:PoolClient,event_id:number,ticket_booked:number)=>{
    return await client.query(
        `UPDATE events
            SET available_seats = available_seats -$1,
            updated_at = CURRENT_TIMESTAMP
            WHERE ID=$2
       RETURNING *`,[ticket_booked,event_id]
    )
  }
};
