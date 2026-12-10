import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ path: "../../.env" });

const schema = z.object({
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().default("postgresql://lingualayer:lingualayer_dev@localhost:5432/lingualayer"),
  GOOGLE_CLOUD_TRANSLATE_API_KEY: z.string().optional(),
  CORS_ORIGIN: z.string().default("http://localhost:3000")
});

export const env = schema.parse(process.env);
