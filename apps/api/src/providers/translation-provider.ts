export type TranslationRequest = {
  text: string;
  targetLanguage: string;
  sourceLanguage?: string;
};

export type TranslationResult = {
  translatedText: string;
  detectedSourceLanguage: string;
  targetLanguage: string;
  provider: string;
};

export interface TranslationProvider {
  translate(input: TranslationRequest): Promise<TranslationResult>;
}
