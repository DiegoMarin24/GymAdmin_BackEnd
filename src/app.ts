import express, { Application, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import apiRoutes from "./routes";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware";


export function createApp(): Application {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "*",
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ success: true, message: "Gym App API funcionando correctamente" });
  });

  app.use("/api", apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
