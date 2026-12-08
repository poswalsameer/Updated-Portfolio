export const blurFadeDelay = 0.04

export const experiences = [
  {
    title: 'Founding Engineer',
    company: 'Referrush',
    dateRange: 'Jan 2025 - Present',
    link: "https://www.referrush.com",
    technologies: ['Next.js', 'TypeScript', 'Tailwind', 'GCP', 'Firebase', 'ClickHouse', 'GCP Pub/Sub', 'Cloud Tasks', 'Cloud Functions'],
    points: [
      'Owned the backend and serverless infrastructure powering a referral SaaS serving 150+ merchants.',
      'Architected a GCP Pub/Sub order webhook pipeline processing 1.5M Shopify orders/day, designing for scalable, reliable, asynchronous ingestion.',
      'Built the transactional email infra end-to-end using Resend and GCP Cloud Functions, delivering thousands of emails daily across product workflows.',
      'Integrated Clickhouse as the primary analytical datastore, restructuring analytical infrastructure to support large-scale reporting and complex analytical workloads.',
      'Designed GCP Cloud Task workflows for daily payouts covering hundreds of cashback, gift-card, and discount-code transactions, and migrated recurring commission processing to asynchronous execution for greater reliability.',
      'Upgraded Shopify recurring billing infrastructure and automated monthly email-based billing reports for merchants.',
      'Engineered the Shopify extension powering 2M requests/day, while also contributing to the architecture and frontend engineering of the merchant dashboard.',
      'Led the migration of the frontend codebase from JavaScript to TypeScript, improving type safety and long-term maintainability.',
      'Owned serverless GCP deployments and infrastructure decisions across background jobs, scheduled workloads, webhooks, and long-running operations.',
      'Worked directly with merchants to translate product requirements into shipped engineering solutions.',
    ],
  },
  {
    title: 'Frontend Engineer',
    company: 'Keyshade',
    dateRange: 'Oct 2024 - Jan 2025',
    link: "https://www.keyshade.io",
    technologies: ['React', 'Next.js', 'Typescript', 'Tailwind'],
    points: [
      'Built and shipped the members management system, including member listing, role management, invitations, member removal, ownership transfer, workspace navigation, and supporting application state.',
      'Developed end-to-end API key management workflows, including creation, editing, deletion, permissions, expiry configuration, validation, confirmation flows, and API integration.',
      'Built reusable frontend infrastructure and shipped multiple production PRs across core platform workflows, spanning UIs, state management, API integration, and developer tooling.',
    ],
  },
]

export const projects = [
  {
    title: 'ShellCN',
    github: "https://github.com/poswalsameer/shellcn",
    link: "https://shellcn.sameerposwal.in/",
    technologies: ['TypeScript', 'React', 'Ink', 'Node.js'],
    points: [
      'Terminal UI component system for React/Ink providing reusable, customizable components for CLI apps.',
      'CLI based component distribution with init, list, and add commands that inject component source directly.',
      'Reusable suite of terminal components — inputs, selects, tables, progress, alerts, cards, and layout primitives.',
    ],
  },
  {
    title: 'JS Dock',
    github: "https://github.com/poswalsameer/jsdock",
    link: "https://jsdock.sameerposwal.in/",
    technologies: ['Next.js', 'TypeScript', 'Tailwind', 'Jotai', 'Monaco Editor', 'Web Worker'],
    points: [
      'Browser based JS environment with integrated Monaco editor, live code execution and output console.',
      'Engineered the interactive IDE workspace with resizable panels, custom themes, and responsive UI.',
      'Built the code-execution pipeline to run user-submitted Javascript and stream execution results into the IDE.',
    ],
  },
  {
    title: 'Python Dock',
    github: "https://github.com/poswalsameer/pydock",
    link: "https://pydock.sameerposwal.in/",
    technologies: ['Next.js', 'TypeScript', 'Tailwind', 'Jotai', 'Monaco Editor', 'Web Worker', 'Pyodide'],
    points: [
      'Browser based Python playground with an integrated Monaco editor, running Python entirely client-side through Pyodide on WebAssembly.',
      'Engineered the execution pipeline inside a dedicated Web Worker, streaming stdout, stderr and Python tracebacks to the output console with timeout and output limit recovery.',
      'Built the IDE workspace with resizable panels, custom themes, a stdin bridge for `input()` and persisted layout and editor preferences.',
    ],
  },
  {
    title: 'Resumate',
    github: "https://github.com/poswalsameer/resumate",
    link: "https://resumate.sameerposwal.in/",
    technologies: ['Next.js', 'TypeScript', 'Tailwind', 'Jotai', 'Express', 'LLMs', 'GenAI'],
    points: [
      'AI-powered resume analyzer delivering instant feedback on clarity, ATS compatibility, and job readiness.',
      'Built interactive feedback UX with structured insights, scoring, and actionable suggestions across resume sections.',
      'Integrated LLM/GenAI pipeline via Express backend for low-latency analysis and generation.',
    ],
  },
  {
    title: 'Typr',
    github: "https://github.com/poswalsameer/typr",
    link: "https://typr.sameerposwal.in/",
    technologies: ['Next.js', 'Typescript', 'Tailwind', 'ShadCN'],
    points: [
      'Built a minimal, gamified typing trainer to improve developer typing speed and accuracy using 10-finger practice.',
      'Engineered real-time WPM/accuracy tracking with custom lessons and keyboard-focused interactions.',
      'Crafted responsive, accessible UI with ShadCN and Tailwind for focused practice sessions.',
    ],
  },
  {
    title: 'Minerush',
    github: "https://github.com/poswalsameer/MineRush",
    link: "https://minerush.sameerposwal.in/",
    technologies: ['React', 'Next.js', 'Typescript', 'Tailwind'],
    points: [
      'Cloned Stake’s popular Mines game with interactive grid, betting logic, and instant reveal mechanics.',
      'Implemented game state, risk/reward calculations, and responsive animations for engaging gameplay.',
      'Built with React/Next.js and Tailwind for performant, mobile-friendly UX.',
    ],
  },
]

export const openSource = [
  {
    title: 'Keyshade',
    contributions: [
      {
        description: 'Added delete account feature in user settings with confirmation dialog and input validation for safe account deletion.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/819",
      },
      {
        description: 'Implemented edit API key workflow in user settings with sheet UI for updating name, expiry, permissions and validation.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/815",
      },
      {
        description: 'Built members table for the Members tab with member listing and supporting UI for workspace member management.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/846",
      },
      {
        description: 'Created API key management with creation, deletion and grid listing of all available API keys.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/726",
      },
      {
        description: 'Refactored secret table to new design and migrated edit variable dialog to a sheet for improved editing experience.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/690",
      },
      {
        description: 'Added ability to create new variables in a project, enabling dynamic variable management within workspaces.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/593",
      },
      {
        description: 'Implemented variable deletion flow for projects, allowing removal of unwanted variables with proper confirmation.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/600",
      },
      {
        description: 'Added edit secret functionality for projects, supporting in-place secret updates with validation.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/684",
      },
      {
        description: 'Added logic for joining the waitlist one time with one email only.',
        link: "https://github.com/keyshade-xyz/keyshade/pull/492",
      },
    ],
  },
  {
    title: 'Supercli',
    contributions: [
      {
        description: 'Refactored the marketing landing page for consistent typography and design system, fixing mobile content clipping, overflow and touch target sizes across sections.',
        link: "https://github.com/yashdev9274/supercli/pull/301",
      },
    ],
  },
  {
    title: 'px0',
    contributions: [
      {
        description: 'Added a workbench setting to move the file explorer sidebar to either side of the editor, with a header menu and command palette entry.',
        link: "https://github.com/px0-ai/px0/pull/112",
      },
    ],
  },
  {
    title: 'Shelf',
    contributions: [
      {
        description: 'Removed the extra $ sign appearing on the popup in workspaces tab.',
        link: "https://github.com/Shelf-nu/shelf.nu/pull/1348",
      },
    ],
  },
  {
    title: 'Codemod',
    contributions: [
      {
        description: 'Fixed inconsistent text color in the Clerk UI component.',
        link: "https://github.com/codemod-com/codemod/pull/1352",
      },
    ],
  },
  {
    title: 'Tabler',
    contributions: [
      {
        description: 'Repaired the wrong border styling used in the ribbon start class.',
        link: "https://github.com/tabler/tabler/pull/1936",
      },
    ],
  },
  {
    title: '100xDevs',
    contributions: [
      {
        description: 'Conditionally rendered the `p` tag to show `per annum` text only when minSalary && maxSalary is valid.',
        link: "https://github.com/code100x/job-board/pull/377",
      },
    ],
  },
  {
    title: 'BM Samay',
    contributions: [
      {
        description: 'Revamped the privacy policy page to simplify the user experience.',
        link: "https://github.com/Bot-Rakshit/bm_frontend/pull/145",
      },
    ],
  },
]

export const education = [
  {
    title: 'JC Bose University Of Science And Technology, YMCA',
    dateRange: '2021 - 2025',
    description: 'B.Tech in Electronics And Computer Engineering',
  },
]

export const skills = [
  "React.js",
  "Next.js",
  "JavaScript",
  "Typescript",
  "Node.js",
  "Express.js",
  "Tailwind",
  "ShadCN",
  "Python",
  "Golang",
  "GCP",
  "Serverless Architecture",
  "Postgres",
  "MongoDB",
  "Langchain",
  "Langgraph",
  "Websockets",
  "Docker",
  "Zustand",
  "Jotai",
  "React Native",
  "FastAPI",
  "Firebase",
  "AWS",
  "Vercel",
  "Netlify",
  "Expo",
  "Git",
  "Github",
  "Postman",
  "Bruno",
  "Cursor",
  "OpenCode",
  "Codex",
]

export const description = "Passionate engineer from India. Loves to work with web and games. Enthusiastic about volleyball, emulation, mechanical keyboards, chess and rubik's cubes."

export const galleryImages: { id: number; url: string; alt: string }[] = [
  {
    id: 1,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715067/IMG_20230305_061834602_vsxn6q.jpg",
    alt: "Gallery Image 1",
  },
  {
    id: 2,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715038/IMG_20230213_173831356_1_epdldy.jpg",
    alt: "Gallery Image 2",
  },
  {
    id: 3,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715068/IMG_20230213_170244815_ltfphh.jpg",
    alt: "Gallery Image 3",
  },
  {
    id: 4,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715182/IMG_20240316_090012300_j8qzmr.jpg",
    alt: "Gallery Image 4",
  },
  {
    id: 5,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715065/IMG_20230105_163224781_HDR_2_ebokzn.jpg",
    alt: "Gallery Image 5",
  },
  {
    id: 6,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715049/IMG_20230218_184009193_uvql3x.jpg",
    alt: "Gallery Image 6",
  },
  {
    id: 7,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715069/IMG_20230213_171933001_HDR_j2vbhq.jpg",
    alt: "Gallery Image 7",
  },
  {
    id: 8,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715072/IMG_20230422_132600476_sjphte.jpg",
    alt: "Gallery Image 8",
  },
  {
    id: 9,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715111/IMG_5339_nlqwon.jpg",
    alt: "Gallery Image 9",
  },
  {
    id: 10,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715075/IMG_20231028_135552920.MP_1_to9erh.jpg",
    alt: "Gallery Image 10",
  },
  {
    id: 11,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715077/IMG_20230918_174630005_2_be3doi.jpg",
    alt: "Gallery Image 11",
  },
  {
    id: 12,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715086/IMG_20230617_132651757_2_e2jj4w.jpg",
    alt: "Gallery Image 12",
  },
  {
    id: 13,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715030/20231028_134227_1_qtndja.jpg",
    alt: "Gallery Image 13",
  },
  {
    id: 14,
    url: "https://res.cloudinary.com/sameerposwal/image/upload/v1774715060/IMG_20230218_191338963_ocuqcn.jpg",
    alt: "Gallery Image 14",
  },
]

export const socials = {
  github: "https://github.com/poswalsameer",
  twitter: "https://twitter.com/samposwal",
  linkedin: "https://www.linkedin.com/in/sameerposwal",
  email: "poswalsameer2003@gmail.com",
}

export const chessUsername = "samposwal"

export const resume = {
  url: "https://docs.google.com/document/d/1X5eMOd4Jn4zolTgN-wwA2KxnnPu25FRe/edit",
  embedUrl: "https://docs.google.com/document/d/1X5eMOd4Jn4zolTgN-wwA2KxnnPu25FRe/preview",
}
