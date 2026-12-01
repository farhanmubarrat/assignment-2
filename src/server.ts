import app from "./app";
import config from "./config";
import { initDB } from "./db";

const startServer = async () => {
   initDB();
   app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
};

startServer()
