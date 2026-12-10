import { Router } from "express";
import { z } from "zod";
import { translateText } from "../services/translation.service";

export const translationRouter = Router();

const requestSchema = z.object({
  text: z.string().trim().min(1).max(5000),
  targetLanguage: z.string().min(2).max(10),
  sourceLanguage: z.string().min(2).max(10).optional().default("auto")
});

translationRouter.post("/", async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "INVALID_REQUEST", details: parsed.error.flatten() });
  }

  try {
    const result = await translateText(parsed.data);
    return res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Translation failed";
    return res.status(502).json({ error: "TRANSLATION_FAILED", message });
  }
});
