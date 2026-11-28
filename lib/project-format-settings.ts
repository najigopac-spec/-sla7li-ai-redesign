/** Project language and regional settings: one source for every consumer.
 * The values live in project-format-settings.json; this contract stays fixed. */
import settings from "./project-format-settings.json";

export const PROJECT_FORMAT_SETTINGS = settings as {
  country: string | null; currency: string | null; timeZone: string;
  appLocale: string; locale: string; direction: "rtl" | "ltr"; ogLocale: string;
};
