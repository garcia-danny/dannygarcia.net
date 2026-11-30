// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

interface SocialLink {
  href: string;
  label: string;
}

interface Site {
  website: string;
  author: string;
  profile: string;
  desc: string;
  title: string;
  ogImage: string;
  lightAndDarkMode: boolean;
  postPerIndex: number;
  postPerPage: number;
  scheduledPostMargin: number;
  showArchives: boolean;
  showBackButton: boolean;
  editPost: {
    enabled: boolean;
    text: string;
    url: string;
  };
  dynamicOgImage: boolean;
  comments: {
    repo: string;
    repoId: string;
    category: string;
    categoryId: string;
  };
  relatedPosts: number;
  lang: string;
  timezone: string;
}

// Site configuration
export const SITE: Site = {
  website: "https://dannygarcia.net/",
  author: "Danny Garcia",
  profile: "https://dannygarcia.net/about",
  desc: "21-year-old Cyber Security Enthusiast",
  title: "Danny Garcia",
  ogImage: "",
  lightAndDarkMode: true,
  postPerIndex: 3,
  postPerPage: 3,
  scheduledPostMargin: 15 * 60 * 1000,
  showArchives: false,
  showBackButton: true,
  editPost: {
    enabled: true,
    text: "Edit on GitHub",
    url: "https://github.com/garcia-danny/dannygarcia.net/edit/main/",
  },
  dynamicOgImage: true,
  // Giscus comments (https://giscus.app), stored in this repo's GitHub Discussions.
  // Comments appear on posts once repoId and categoryId are filled in.
  comments: {
    repo: "garcia-danny/dannygarcia.net",
    repoId: "R_kgDOQo3LHw",
    category: "Announcements",
    categoryId: "DIC_kwDOQo3LH84DMVXX",
  },
  // How many related posts to show at the bottom of each post (0 to hide)
  relatedPosts: 3,
  lang: "en",
  timezone: "America/Los_Angeles",
};

export const SITE_TITLE = SITE.title;
export const SITE_DESCRIPTION = SITE.desc;

// Navigation links
export const NAV_LINKS: SocialLink[] = [
  {
    href: "/",
    label: "Blog",
  },
  {
    href: "/about",
    label: "About",
  },
];

// Social media links
export const SOCIAL_LINKS: SocialLink[] = [
  {
    href: "https://github.com/garcia-danny",
    label: "GitHub",
  },
  {
    href: "/rss.xml",
    label: "RSS",
  },
];

// Icon map for social media
export const ICON_MAP: Record<string, string> = {
  GitHub: "github",
  Twitter: "twitter",
  Instagram: "instagram",
  RSS: "rss",
  Email: "mail",
};
