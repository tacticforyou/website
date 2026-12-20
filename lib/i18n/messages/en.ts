import type * as fa from "./fa";

// Preserve link/asset identities and check every translated field against Persian.
type Translation<T> = {
  readonly [K in keyof T]: K extends "art" | "href" | "image"
    ? T[K]
    : T[K] extends string
      ? string
      : Translation<T[K]>;
};

export const navigation = [
  { label: "Home", href: "#top" },
  { label: "Services", href: "#services" },
  { label: "Our work", href: "#work" },
  { label: "About us", href: "#approach" },
  { label: "Contact", href: "#contact" },
] as const satisfies Translation<typeof fa.navigation>;

export const blog = {
  title: "Journal",
  heading: "Notes on design and digital products",
  description:
    "Practical perspectives on positioning, product decisions, and responsible AI workflows.",
  allArticles: "All articles",
  readingTime: "min read",
  editorial: "Tactic editorial",
  published: "Published",
  updated: "Updated",
  empty: "No articles have been published yet.",
  feed: "Subscribe via RSS",
  contact: "Discuss your project",
  next: "Other articles",
  outro: "Put the idea to work",
  outroDescription:
    "Working through a similar question? We can help you decide what to build and where to start.",
} as const satisfies Translation<typeof fa.blog>;

export const contact = {
  email: "Tacticforyou@gmail.com",
  phone: "+98 912 332 0019",
  phoneNumber: "+989123320019",
  inquiryMessage:
    "Hello, I found Tactic through your website and would like to discuss a project.\n\nName:\nProject type:\nBrief description:",
} as const satisfies Translation<typeof fa.contact>;

export const approaches = [
  {
    number: "01",
    title: "Research & strategy",
    description: "Understanding your needs and finding a clear direction.",
    art: "strategy",
  },
  {
    number: "02",
    title: "Creativity & design",
    description: "Creating distinctive ideas and experiences.",
    art: "design",
  },
  {
    number: "03",
    title: "Build & deliver",
    description: "Bringing the plan to life with care and precision.",
    art: "development",
  },
] as const satisfies Translation<typeof fa.approaches>;

export const services = {
  web: {
    title: "Web & app design",
    description: "Fast, easy-to-use company websites, online stores and apps.",
  },
  brand: {
    title: "Brand identity",
    description: "A logo and visual identity that keep your brand consistent.",
  },
  ai: {
    title: "AI services",
    description: "Custom images, video and automation tools for your brand.",
  },
  content: {
    title: "Creative content",
    description: "From editorial planning to social posts, stories and copy.",
  },
} as const satisfies Translation<typeof fa.services>;

const sharedQuote =
  "“Tactic turned our idea into a digital experience that is simple, practical, and exactly what our product needed.”";
export const testimonials = [
  {
    name: "Magny",
    role: "Product Manager · Magny",
    quote: sharedQuote,
    image: "customer-magny.svg",
  },
  {
    name: "Feronex",
    role: "Industrial Group CEO · Feronex",
    quote: sharedQuote,
    image: "customer-feronex.svg",
  },
  {
    name: "Aura",
    role: "Platform CEO · Aura",
    quote: sharedQuote,
    image: "customer-aura.svg",
  },
  {
    name: "Radian Robots",
    role: "Founder & CEO · Radian Trader",
    quote:
      "“The visual identity created for our brand reflects the character and credibility we wanted, consistently across every touchpoint.”",
    image: "customer-radian.svg",
  },
] as const satisfies Translation<typeof fa.testimonials>;

export const faq = [
  {
    question: "Who is Tactic for?",
    answer:
      "We work with startups, growing businesses, and established brands. Our services suit businesses looking to build a distinctive brand, improve their digital presence, or connect more effectively with their audience.",
  },
  {
    question: "Which services do we need?",
    answer:
      "Start with your goal. Brand identity can help your business stand out, while a website or app can improve your digital customer experience. We can discuss what you need in a consultation.",
  },
  {
    question: "How long does\na project take?",
    answer:
      "Timing depends on the scope, content readiness, and feedback. Share your project details and preferred launch date so we can estimate a schedule.",
  },
  {
    question: "How is a project priced?",
    answer:
      "Pricing depends on the service, scope, and deliverables. Tell us about your goals and project details so we can prepare an estimate.",
  },
] as const satisfies Translation<typeof fa.faq>;

export const ui = {
  brand: "Tactic",
  menu: "Menu",
  mainNavigation: "Main navigation",
  getStarted: "Get started",
  consultation: "Discuss a project",
  shortConsultation: "Let’s talk",
  work: "Our work",
  viewAll: "View all projects",
  heroHeadline: "Your path to real results",
  heroServices: "Tactic services and experience",
  teamPrefix: "A team creating",
  bigger: "bigger results",
  taglineEmphasis: "bigger",
  taglinePrefix: "We prepare your business for",
  taglineSuffix: "opportunities.",
  yearsPrefix: "Years spent",
  yearsEmphasis: "building",
  yearsSuffix: "and learning.",
  yearsAccessible: "13 years or more",
  smarterBusiness: "Make your business smarter",
  quickAccess: "Quick links",
  openQuickAccess: "Open quick links",
  closeQuickAccess: "Close quick links",
  nextProject: "Next project",
  previousProject: "Previous project",
  showProject: "Show project",
  projectLogos: "Project logos",
  backToTop: "Back to top",
  moveBadge: "Move the Tactic badge",
  backHome: "Back to home",
  allProjects: "All projects",
  notFoundTitle: "Page not found",
  notFoundDescription:
    "This page is not available in the English version of the site.",
  home: "Home",
  about: "About us",
  approach: "Our approach",
  contact: "Contact",
  ourServices: "Our services",
  brandStrategy: "Brand strategy & identity",
  webDesign: "Web design",
  aiServices: "AI services",
  creativeContent: "Creative content",
  productDesign: "Product design",
  followUs: "Follow us",
  getInTouch: "Get in touch",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  dribbble: "Dribbble",
  behance: "Behance",
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  bale: "Bale",
} as const satisfies Translation<typeof fa.ui>;

export const sections = {
  approach: {
    title: "Great results",
    subtitle: "Start with the right decisions.",
    description:
      "Every business has its own path to growth. Through research, strategy, and creative execution, we build solutions around your goals.",
  },
  portfolio: {
    title: "Selected projects",
    subtitle: "Ideas in the real world.",
    description:
      "Each project is a chance to see a challenge differently, find a creative solution, and turn it into a valuable experience.",
  },
  services: {
    title: "What we do",
    subtitle: "From idea to delivery.",
    description:
      "We bring strategy, design, and technology together to help your business build a distinctive identity, offer a better experience, and grow online.",
  },
  testimonials: {
    title: "Client experiences",
    subtitle: "Trust grows through experience.",
    description:
      "The people we work with tell the story best. Our clients’ experiences are part of the Tactic story.",
  },
  faq: {
    title: "Your questions",
    subtitle: "+ Our answers",
    description:
      "You may have questions about our services, pricing, or process. Here are answers to some of the questions we hear most often.",
  },
} as const satisfies Translation<typeof fa.sections>;

export const seo = {
  siteName: "Tactic Studio",
  homeTitle: "Tactic Studio | Brand Strategy, Web Design & Visual Identity",
  homeDescription:
    "Brand strategy, website and app design, visual identity, and AI services to help your business grow.",
  projectsTitle: "Tactic projects",
  projectsDescription:
    "Brand identities, branding, and digital design projects by Tactic Studio.",
  socialAlt: "Tactic Studio’s Persian wordmark beside a robot portrait.",
} as const satisfies Translation<typeof fa.seo>;

export const projectAlts = {
  Prevaisor:
    "Prevaisor brand identity and app design, with a logo, poster, and interface examples",
  Doshi:
    "Doshi brand identity, with a logo, brand card, and handbag and shoulder bag examples",
  "Radian Robots":
    "Radian Robots brand identity, with a logo, robot, and branding on devices",
  Uninect:
    "Uninect brand identity, with a symbol, portrait, signage, and connections between students and universities",
  "Collision Centers":
    "Collision Centers brand identity, with a logo, signage, car, and mobile examples",
  Milan:
    "Milan brand identity, with a logo and branding on a phone, watch, and card",
  Puressis:
    "Puressis pet-care brand identity, with a logo and shampoo packaging examples",
} as const satisfies Translation<typeof fa.projectAlts>;
