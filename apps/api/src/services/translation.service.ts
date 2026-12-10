import { GoogleTranslateProvider } from "../providers/google-translate.provider";
import { TranslationRequest } from "../providers/translation-provider";

const provider = new GoogleTranslateProvider();

export async function translateText(input: TranslationRequest) {
  return provider.translate(input);
}
