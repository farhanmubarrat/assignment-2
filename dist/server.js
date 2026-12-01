
    import { createRequire } from "node:module";
    const require = createRequire(import.meta.url);
  

// src/app.ts
import express from "express";
import cors from "cors";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/modules/auth/auth.service.ts
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// src/config/index.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d"
};
var config_default = config;

// src/db/index.ts
import { Pool } from "pg";
var pool = new Pool({
  connectionString: config_default.connection_string
});
var initDB = async () => {
  try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(255),
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'attendee' CHECK (role IN('attendee','organizer')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );
            `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events(
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(100) NOT NULL,
      date TIMESTAMP NOT NULL,
      location TEXT NOT NULL,
      total_seats INT NOT NULL CHECK (total_seats > 0),
      available_seats INT NOT NULL,
      price NUMERIC(10,2) NOT NULL CHECK (price >=0),
      organizer_id INT NOT NULL REFERENCES users(id),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW(),
      CHECK (available_seats >=0),
      CHECK (available_seats <=total_seats)
      )
      `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings(
      id SERIAL PRIMARY KEY,
      event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      attendee_id INT NOT NULL CHECK (ticket_booked >0),
      total_price NUMERIC(10,2) NOT NULL,
      status VARCHAR(20 DEFAULT 'confirmed) CHECK (status IN('confirmed','cancelled'))
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
      )
      `);
    console.log("database connected");
  } catch (error) {
  }
};

// src/modules/auth/auth.respository.ts
var authRepository = {
  findUserByEmail: async (email) => {
    const result = await pool.query(`SELECT * FROM users WHERE email = $1`, [
      email
    ]);
    return result.rows[0];
  },
  createUser: async (name, email, password, role) => {
    const result = await pool.query(
      `INSERT INTO users (name,email,password,role)
            VALUES($1,$2,$3,$4)
            RETURNING id,name,email,role,created_at`,
      [name, email, password, role]
    );
    return result.rows[0];
  }
};

// src/errors/AppError.ts
var AppError = class extends Error {
  statusCode;
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
};
var AppError_default = AppError;

// src/modules/auth/auth.service.ts
var signupUserIntoDB = async (name, email, password, role) => {
  const existingUser = await authRepository.findUserByEmail(email);
  if (existingUser) {
    throw new AppError_default(409, "user already exist");
  }
  const hashPassword = await bcrypt.hash(password, 10);
  const user = await authRepository.createUser(name, email, hashPassword, role);
  return user;
};
var loginUserIntoDB = async (email, password) => {
  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw new AppError_default(404, "user not found");
  }
  const matchPassword = await bcrypt.compare(password, user.password);
  if (!matchPassword) {
    throw new AppError_default(401, "invalid Password");
  }
  const jwtPayload = {
    id: user.id,
    role: user.role
  };
  const accessToken = jwt.sign(jwtPayload, config_default.jwt_secret);
  return {
    accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};
var authService = {
  signupUserIntoDB,
  loginUserIntoDB
};

// src/modules/auth/auth.controller.ts
var signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await authService.signupUserIntoDB(
      name,
      email,
      password,
      role || "attendee"
    );
    res.status(201).json({
      success: true,
      message: "User crested successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};
var login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUserIntoDB(email, password);
    res.status(201).json({
      success: true,
      message: "User crested successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// src/modules/auth/auth.route.ts
var authRouter = Router();
authRouter.post("/signup", signup);
authRouter.post("/login", login);
var auth_route_default = authRouter;

// src/middleware/auth.middleware.ts
import jwt2 from "jsonwebtoken";
var authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer")) {
      return res.status(401).json({
        success: false,
        message: "unauthorized"
      });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "token missing"
      });
    }
    const decoded = jwt2.verify(token, config_default.jwt_secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "invalid"
    });
  }
};
var authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(401).json({
        success: false,
        message: "nor authorized"
      });
    }
    next();
  };
};

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.repository.ts
var eventRepository = {
  findAll: async () => {
    return await pool.query(`SELECT * FROM events ORDER BY CREATED DESC`);
  },
  findById: async (id) => {
    return await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  },
  hasConfirmedBookings: async (id) => {
    return await pool.query(
      `SELECT id FROM bookings
        WHERE event_id =$1 AND status = 'confirmed`,
      [id]
    );
  },
  delete: async (id) => {
    return await pool.query(
      `DELETE FROM events WHERE id = $1 RETURNING
        WHERE event_id =$1 AND status = 'confirmed`,
      [id]
    );
  },
  update: async (id, eventData) => {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price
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
    `,
      [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
      ]
    );
  },
  create: async (eventData) => {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id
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
        organizer_id
      ]
    );
  }
};

// src/modules/event/event.service.ts
var createEventIntoDB = async (eventData) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id
  } = eventData;
  const result = await eventRepository.create({
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id
  });
  return result.rows[0];
};
var getAllEventsFromDB = async () => {
  const result = await eventRepository.findAll();
  return result.rows;
};
var getSingleEventFromDB = async (id) => {
  const result = await eventRepository.findById(id);
  return result.rows[0];
};
var updateEventIntoDB = async (id, eventData) => {
  const result = await eventRepository.update(id, eventData);
  return result.rows[0];
};
var deleteEventFromDB = async (id, organizer_id) => {
  const result = await eventRepository.findById(id);
  if (result.rows.length === 0) {
    throw new AppError_default(404, "not found");
  }
  if (result.rows[0].organizer_id !== organizer_id) {
    throw new AppError_default(403, "You are not the owner of this event");
  }
  const bookingresult = await eventRepository.hasConfirmedBookings(id);
  if (bookingresult.rows.length > 0) {
    throw new AppError_default(400, "Event has confirmed bookings");
  }
  await eventRepository.delete(id);
  return null;
};
var eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB
};

// src/modules/event/event.controller.ts
var cerateEvent = async (req, res, next) => {
  try {
    const eventData = {
      ...req.body,
      organizer_id: req.user?.id
    };
    const user = await eventService.createEventIntoDB(eventData);
    res.status(201).json({
      success: true,
      message: "event created successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};
var getAllEvents = async (req, res, next) => {
  try {
    res.status(201).json({
      success: true,
      message: "event retrived successfully",
      data: await eventService.getAllEventsFromDB()
    });
  } catch (error) {
    next(error);
  }
};
var getSingleEvent = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const event = await eventService.getSingleEventFromDB(id);
    if (!event) {
      return res.status(404).json({
        success: true,
        message: "event not founf",
        data: event
      });
    }
    return res.status(200).json({
      success: true,
      message: "event retrived successfully",
      data: event
    });
  } catch (error) {
    next(error);
  }
};
var getUpdateEvent = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const event = await eventService.updateEventIntoDB(id, req.body);
    if (!event) {
      return res.status(404).json({
        success: true,
        message: "event not found",
        data: event
      });
    }
    return res.status(201).json({
      success: true,
      message: "event updated successfully"
    });
  } catch (error) {
    next(error);
  }
};
var deleteEvent = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const organizer_id = Number(req.user?.id);
    await eventService.deleteEventFromDB(id, organizer_id);
    res.status(201).json({
      success: true,
      message: "event deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// src/modules/event/event.route.ts
var eventRouter = Router2();
eventRouter.post(
  "/",
  authMiddleware,
  authorizeRole("organizer"),
  cerateEvent
);
eventRouter.get("/", getAllEvents);
eventRouter.get("/:id", getSingleEvent);
eventRouter.patch(
  "/:id",
  authMiddleware,
  authorizeRole("organizer"),
  getUpdateEvent
);
eventRouter.delete(
  "/:id",
  authMiddleware,
  authorizeRole("organizer"),
  deleteEvent
);
var event_route_default = eventRouter;

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.repository.ts
import "pg";
var bookingRepository = {
  findEventById: async (client, id) => {
    return await client.query(`SELECT * FROM events WHERE id = $1 FOR UPDATE`, [
      id
    ]);
  },
  create: async (client, event_id, attendee_id, ticket_booked, total_price) => {
    return await client.query(
      `
         INSERT INTO bookings 
            (event_id,attendee_id,tickets_booked,total_price,status)
            VALUES ($1,$2,$3,$4,'confirmed') 
            RETURNING *
        `,
      [event_id, attendee_id, ticket_booked, total_price]
    );
  },
  findMyBookings: async (attendee_id) => {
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
      [attendee_id]
    );
  },
  findById: async (client, id) => {
    return client.query(
      `
            SELECT b.*, e.date AS event_date
            FROM bookings b
               JOIN events e ON b.event_id=e.id
         WHERE b.id = $1
         FOR UPDATE OF b
            `,
      [id]
    );
  },
  cancel: async (client, id) => {
    return await client.query(
      `
            UPDATE bookings
            SET status = 'cancelled',
            updated_at = CURRENT_TIMESTAMP
            WHERE ID=$1
       RETURNING *
            `,
      [id]
    );
  },
  restoreSeats: async (client, event_id, ticket_booked) => {
    return await client.query(
      `  UPDATE events
            SET available_seats = available_seats +$1,
            updated_at = CURRENT_TIMESTAMP
            WHERE ID=$2
       RETURNING *`,
      [ticket_booked, event_id]
    );
  },
  decreasesSeats: async (client, event_id, ticket_booked) => {
    return await client.query(
      `UPDATE events
            SET available_seats = available_seats -$1,
            updated_at = CURRENT_TIMESTAMP
            WHERE ID=$2
       RETURNING *`,
      [ticket_booked, event_id]
    );
  }
};

// src/modules/booking/booking.service.ts
var createBookingIntoDB = async (event_id, attendee_id, ticket_booked) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await bookingRepository.findEventById(client, event_id);
    if (result.rows.length === 0) {
      throw new AppError_default(404, "not found");
    }
    const event = result.rows[0];
    if (Number(event.organizer_id) === attendee_id) {
      throw new AppError_default(403, "You cant book owns event");
    }
    console.log("Organizer ID:", event.organizer_id);
    console.log("Attendee ID:", attendee_id);
    if (new Date(event.date) < /* @__PURE__ */ new Date()) {
      throw new AppError_default(400, "passed");
    }
    if (ticket_booked <= 0 || !Number.isInteger(ticket_booked)) {
      throw new AppError_default(400, "Tickets booked must be a positive integer");
    }
    if (Number(event.available_seats) < ticket_booked) {
      throw new AppError_default(400, "not available");
    }
    const total_price = ticket_booked * Number(event.price);
    await bookingRepository.decreasesSeats(client, event_id, ticket_booked);
    const bookingResult = await bookingRepository.create(
      client,
      event_id,
      attendee_id,
      ticket_booked,
      total_price
    );
    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var getBookingsFromDB = async (attendee_id) => {
  const result = await bookingRepository.findMyBookings(attendee_id);
  return result.rows;
};
var cancelBookingFromDB = async (booking_id, attendee_id) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await bookingRepository.findById(client, booking_id);
    if (result.rows.length === 0) {
      throw new AppError_default(400, "not found");
    }
    const booking = result.rows[0];
    if (Number(booking.attendee_id) !== attendee_id) {
      throw new Error("You cant book owns event");
    }
    if (booking.status === "cancelled") {
      throw new AppError_default(409, "cancelled");
    }
    if (new Date(booking.event_date) < /* @__PURE__ */ new Date()) {
      throw new AppError_default(400, "date passed");
    }
    const cancelResult = await bookingRepository.cancel(client, booking_id);
    await bookingRepository.restoreSeats(
      client,
      booking.tickets_booked,
      booking.event_id
    );
    await client.query("COMMIT");
    return { ...booking, status: "cancelled" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// src/modules/booking/booking.controller.ts
var createBooking = async (req, res, next) => {
  try {
    const { event_id, tickets_booked } = req.body;
    const attendee_id = Number(req.user?.id);
    console.log("Booking User ID:", attendee_id);
    const booking = await createBookingIntoDB(
      Number(event_id),
      attendee_id,
      Number(tickets_booked)
    );
    res.status(201).json({
      success: true,
      message: "booking created successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};
var getMyBookings = async (req, res, next) => {
  try {
    const attendee_id = Number(req.user?.id);
    const bookings = await getBookingsFromDB(attendee_id);
    res.status(201).json({
      success: true,
      message: "bookings retrived successfully",
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};
var cancelBooking = async (req, res, next) => {
  try {
    const booking_id = Number(req.params.id);
    const attendee_id = Number(req.user?.id);
    console.log("Booking User ID:", attendee_id);
    const booking = await cancelBookingFromDB(booking_id, attendee_id);
    res.status(201).json({
      success: true,
      message: "bookings cancelled successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// src/modules/booking/booking.route.ts
var bookingRoute = Router3();
bookingRoute.post("/", authMiddleware, createBooking);
bookingRoute.get("/", authMiddleware, getMyBookings);
bookingRoute.patch("/:id/cancel", authMiddleware, cancelBooking);
var booking_route_default = bookingRoute;

// src/middleware/error.middleware.ts
var errorMiddleware = (err, req, res, next) => {
  let statusCode = 500;
  let message = "internal server error";
  if (err instanceof AppError_default) {
    statusCode = err.statusCode;
    message = err.message;
  }
  res.status(statusCode).json({
    success: false,
    message
  });
};
var error_middleware_default = errorMiddleware;

// src/app.ts
var app = express();
app.use(cors());
app.use(express.json());
app.use(express.text());
app.use("/api/v1/auth", auth_route_default);
app.use("/api/v1/events", event_route_default);
app.use("/api/v1/bookings", booking_route_default);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "FM"
  });
});
app.get("/protected", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "authorized",
    user: req.user
  });
});
app.use(error_middleware_default);
var app_default = app;

// src/server.ts
var startServer = async () => {
  initDB();
  app_default.listen(config_default.port, () => {
    console.log(`Server running on port ${config_default.port}`);
  });
};
startServer();
//# sourceMappingURL=server.js.map