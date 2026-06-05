import { useContext } from "react";

import { AppContext } from "@/context/AppContext";
import translations from "@/i18n/translations";

/**
 * Returns the translation object for the active language.
 *
 * Falls back to Portuguese when called outside AppProvider.
 */
export function useTranslation() {
  const app = useContext(AppContext);
  const lang = app?.profile?.language ?? "pt";
  return translations[lang];
}
