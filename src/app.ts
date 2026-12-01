import express, { type Request, type Response } from "express";
import cors from "cors"
import authRouter from "./modules/auth/auth.route";
import { authMiddleware } from "./middleware/auth.middleware";
import eventRouter from "./modules/event/event.route";
import bookingRoute from "./modules/booking/booking.route";
import errorMiddleware from "./middleware/error.middleware";
const app = express();
const port = 3000;

app.use(cors())
app.use(express.json());
app.use(express.text())
app.use("/api/v1/auth",authRouter)
app.use("/api/v1/events",eventRouter)
app.use("/api/v1/bookings",bookingRoute)


app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success:true,
    message:"This is root route",
    author:"FM"
  });
});

app.get("/protected",authMiddleware,(req,res)=>{
    res.status(200).json({
    success:true,
    message:"authorized",
    user:req.user
  });
})

app.use(errorMiddleware)




export default app