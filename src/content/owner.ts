export const owner = {
  name: "Mohammad Noorul Hoda",
  identity:
    "Engineer, entrepreneur, independent thinker, problem solver and lifelong learner",
  hometown: "Saharsa, Bihar, India",
  education: {
    degree: "B.Tech in Computer Science and Engineering (Data Science)",
    institution: "ABES Engineering College, Ghaziabad",
    years: "2022–2026",
  },
  company: "Vekrion Technology",
  email: "ayannoorul@gmail.com",
  whatsapp: "+91 9693797503",
  links: {
    LinkedIn: "https://www.linkedin.com/in/mohammad-noorul-hoda-5b5460218",
    GitHub: "https://github.com/noorulhoda7",
    "Vekrion Technology": "https://vekrion-technology.vercel.app/",
  },
  statement: "Small-town roots. Global ambitions. Humanity at heart.",
  philosophy:
    "Think beyond boundaries. Build with purpose. Grow with humanity.",
} as const;

export const emailHref = "mailto:" + owner.email;
export const whatsappHref =
  "https://wa.me/" + owner.whatsapp.replace(/\D/g, "");

export const contactLinks = [
  { label: "Email", detail: owner.email, href: emailHref },
  { label: "WhatsApp", detail: owner.whatsapp, href: whatsappHref },
  { label: "LinkedIn", href: owner.links.LinkedIn },
  { label: "GitHub", href: owner.links.GitHub },
  { label: "Vekrion Technology", href: owner.links["Vekrion Technology"] },
].map((link) => ({ detail: undefined as string | undefined, ...link }));

export const story = [
  "I was born and brought up in Saharsa, Bihar. I chose engineering because I believed in what technological innovation could make possible.",
  "Watching Shark Tank sparked my interest in entrepreneurship. I founded Vekrion Technology to help local businesses grow digitally. Launching products, finding customers, understanding their requirements and delivering the right services are challenges I continue to work through.",
  "My family, Muhammad Ali and Dr. A.P.J. Abdul Kalam inspire me. I believe in humanity, peace, harmony, love and brotherhood. I aspire to help people in need and contribute positively to society.",
] as const;
