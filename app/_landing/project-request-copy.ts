import type { ServiceKey } from "@/lib/services";
export type RequestService = ServiceKey;
export type RequestFlow = RequestService | "combined";
export type Choice = { id: string; label: string; description?: string };
export type FlowCopy = {
  questionID: string;
  situationID: string;
  title: string;
  question: string;
  choices: Choice[];
  situation: string;
  situationQuestion: string;
  situations: Choice[];
};
export type RequestCopy = {
  title: string;
  question: string;
  multiple: string;
  next: string;
  back: string;
  close: string;
  progress: string;
  contact: string;
  contactQuestion: string;
  name: string;
  phone: string;
  email: string;
  optional: string;
  submit: string;
  description: string;
  placeholder: string;
  registered: string;
  thanks: string;
  tagline: string;
  invalidName: string;
  invalidPhone: string;
  services: { id: RequestService; label: string; description: string }[];
  flows: Record<RequestFlow, FlowCopy>;
};

// Display-only first step from the bilingual v2 catalog. The resumed session
// supplies the authoritative service list, limit, flows and all later copy.
type Intro = Pick<
  RequestCopy,
  "title" | "question" | "multiple" | "next" | "close" | "progress"
> & {
  services: { id: RequestService; label: string }[];
};
export const requestIntro: Record<"fa" | "en", Intro> = {
  fa: {
    title: "انتخاب سرویس",
    question: "کدام سرویس مدنظرتان است؟",
    multiple: "انتخاب تا ۳ مورد",
    next: "مرحله بعد",
    close: "بستن",
    progress: "مراحل درخواست",
    services: [
      { id: "web", label: "طراحی وب‌سایت و اپلیکیشن" },
      { id: "brand", label: "هویت بصری و برندینگ" },
      { id: "ai", label: "خدمات هوش مصنوعی" },
      { id: "content", label: "تولید محتوای شبکه‌های اجتماعی" },
    ],
  },
  en: {
    title: "Choose your services",
    question: "Which service do you have in mind?",
    multiple: "Choose up to 3 services",
    next: "Next step",
    close: "Close",
    progress: "Request steps",
    services: [
      { id: "web", label: "Website & app design" },
      { id: "brand", label: "Brand identity & branding" },
      { id: "ai", label: "AI services" },
      { id: "content", label: "Social media content" },
    ],
  },
};
