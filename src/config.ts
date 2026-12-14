export const site = {
  name: "Berk Akgün",
  shortName: "berk akgün",
  title: "Berk Akgün — Software Engineer",
  description:
    "Notes on software engineering, security, and music theory by Berk Akgün — a full-stack engineer based in Ankara, Türkiye.",
  url: "https://akgun.codes",
  lang: "en",
  locale: "en_US",
  timezone: "Europe/Istanbul",
  role: "Full-stack Engineer",
  company: "VeChain",
  currently: "Full-stack @ VeChain",
  location: "Ankara, Türkiye",
  email: "akgunberk@yahoo.com",
  avatar: "/assets/avatar.webp",
  avatarSmall: "/assets/avatar-360.webp",
  ogImage: "/og-default.jpg",
  repo: "https://github.com/akgunberk/akgunberk.github.io",
  social: {
    github: "https://github.com/akgunberk",
    linkedin: "https://www.linkedin.com/in/akgunberk",
  },
  nav: [
    { label: "writing", href: "/", prefixes: ["/", "/posts/", "/tags/"] },
    { label: "projects", href: "/projects/", prefixes: ["/projects/"] },
    { label: "about", href: "/about/", prefixes: ["/about/"] },
    { label: "archive", href: "/archives/", prefixes: ["/archives/"] },
  ],
} as const;

export type NavItem = (typeof site.nav)[number];
