"use client";

import { useLocale } from "@/app/_components/locale-provider";
import { getCopy } from "@/lib/i18n/messages";

export function useCopy() {
  return getCopy(useLocale());
}
