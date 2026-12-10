import { env } from "../config/env";
import { TranslationProvider, TranslationRequest, TranslationResult } from "./translation-provider";

export class GoogleTranslateProvider implements TranslationProvider {
  async translate(input: TranslationRequest): Promise<TranslationResult> {
    if (!env.GOOGLE_CLOUD_TRANSLATE_API_KEY) {
      throw new Error("Google Translation is not configured. Set GOOGLE_CLOUD_TRANSLATE_API_KEY.");
    }

    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${env.GOOGLE_CLOUD_TRANSLATE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: input.text,
          target: input.targetLanguage,
          ...(input.sourceLanguage && input.sourceLanguage !== "auto" ? { source: input.sourceLanguage } : {})
        }),
        signal: AbortSignal.timeout(12000)
      }
    );

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Translation provider returned ${response.status}: ${detail}`);
    }

    const payload = await response.json() as {
      data?: { translations?: Array<{ translatedText?: string; detectedSourceLanguage?: string }> };
    };
    const item = payload.data?.translations?.[0];
    if (!item?.translatedText) throw new Error("Translation provider returned an empty result.");

    return {
      translatedText: item.translatedText,
      detectedSourceLanguage: item.detectedSourceLanguage ?? input.sourceLanguage ?? "und",
      targetLanguage: input.targetLanguage,
      provider: "google"
    };
  }
}
