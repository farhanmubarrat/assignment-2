import { pool } from "../../db";

export const eventRepository = {
  findAll: async () => {
    return await pool.query(`SELECT * FROM events ORDER BY CREATED DESC`);
  },
  findById: async (id: number) => {
    return await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  },
   hasConfirmedBookings:async(id:number)=>{
    return await pool.query(
        `SELECT id FROM bookings
        WHERE event_id =$1 AND status = 'confirmed`,[id]
    )
  },

  delete:async(id:number)=>{
    return await pool.query(
        `DELETE FROM events WHERE id = $1 RETURNING
        WHERE event_id =$1 AND status = 'confirmed`,[id]
    )
  },
  update: async (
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
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      
    } = eventData;

    return await pool.query(
      `
    UPDATE events
     SET title=COALESCE($1,title),
     description=COALESCE($2,description),
     category=COALESCE($3,category),
      date=COALESCE($4,date),
    location=COALESCE($5,location),
    total_seats=COALESCE($6,total_seats),
    price=$7,
    updated_at = CURRENT_TIMESTAMP
    WHERE id=$8
  
  RETURNING *
    `,   [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        
      ]
    );
  },

  create: async (eventData: {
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
    return await pool.query(
      ` INSERT INTO events (title,
  description,
  category,
  date,
  location,
  total_seats,
  available_seats,
  price,
  organizer_id)
  VALUES($1,$2,$3,$4,$5,$6,$6,$7,$8)`,
      [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        organizer_id,
      ],
    );
  },
};
