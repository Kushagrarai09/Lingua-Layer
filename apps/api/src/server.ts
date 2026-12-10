import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { translationRouter } from "./routes/translation.routes";

const app = express();
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(",").map(value => value.trim()) }));
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "lingualayer-api", phase: 1 });
});

app.use("/api/v1/translations", translationRouter);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled API error", error instanceof Error ? error.message : "unknown");
  res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
});

app.listen(env.PORT, () => console.log(`LinguaLayer API listening on http://localhost:${env.PORT}`));
