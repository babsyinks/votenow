import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express, { Application } from "express";
import helmet from "helmet";
import passport from "passport";
import xss from "xss-clean";

dotenv.config({ quiet: true });
import "./config/passport";
import helmetConfig from "./config/helmet";
import errorHandler from "./middleware/errorHandler";
import { sequelize } from "./models";
import routes from "./routes";
import { keySendingService } from "./services";
import logger from "./utils/logger";

const port = Number(process.env.PORT) || 3001;
const app: Application = express();

// In production one proxy (Caddy) handles HTTPS; OAuth callback URLs need to know
app.set("trust proxy", 1);

// Initialize Passport
app.use(passport.initialize());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

// Helmet security middleware
app.use(
  helmet.contentSecurityPolicy({
    useDefaults: false, // Send only the directives in config/helmet.ts
    ...helmetConfig.contentSecurityPolicy,
  }),
);

// XSS protection
app.use(xss());

// Cookie parser
app.use(cookieParser());

// Main API routes
app.use("/api/v1", routes);

// Error handling middleware
app.use(errorHandler);

// Global process error handlers
process.on("unhandledRejection", (err: unknown) => {
  logger.error("Unhandled Rejection:", err);
  process.exit(1);
});

process.on("uncaughtException", (err: unknown) => {
  logger.error("Uncaught Exception:", err);
  process.exit(1);
});

// Start server
app.listen(port, async () => {
  try {
    await sequelize.authenticate();
    logger.info("Database connection successful");
    logger.info(`Server listening on port ${port}`);
    // Continue with any voters who were still waiting for a key when the server stopped.
    void keySendingService.processQueue();
  } catch (err) {
    logger.error("Failed to connect to database:", err);
    process.exit(1);
  }
});

export default app;
