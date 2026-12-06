import match from "../../config/match.json";
import palette from "../../config/palette.json";
import { t } from "../i18n/i18n.ts";

/** Texts come from the locale tables (keys ui.*), so every read follows the current language. */
const texts = new Proxy({} as Record<string, string>, { get: (_o, k) => t(`ui.${String(k)}`) });

export const config = {
  match,
  palette,
  texts,
};
