import type { Locale } from "../locales";
import * as fa from "./fa";
import * as en from "./en";

const dictionaries = { fa, en } satisfies Record<
  Locale,
  { readonly [K in keyof typeof fa]: unknown }
>;

export function getCopy(locale: Locale) {
  return dictionaries[locale];
}
