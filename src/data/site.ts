/**
 * All copy for the single page, section by section; content comes from
 * portfolio.ts where a real equivalent exists. Anything marked DUMMY / PLACEHOLDER must be replaced
 * before the site is published.
 */
import { personalInfo } from "./portfolio";

export const site = {
  name: { first: "MITRA", last: "PARTOGI" },
  email: personalInfo.email,
  location: personalInfo.location,
  cta: "Get in Touch",
  cv: { label: "Download CV", href: personalInfo.resumeUrl },

  hero: {
    // Small line above the name; the name itself comes from `name` above.
    greeting: "Hi there! I'm",
    // One line under the name: who I am and what I build. Facts from the projects below.
    intro:
      "Informatics Engineering student at ITS. I build web platforms used by hundreds of thousands of students, AI tools for hospital claims, and I win competitive programming contests.",
    // Availability, shown next to the CV button.
    status: "Open to software engineering roles, plus AI and data work.",
    // Side roles next to the title: one block per role, one string per line.
    side: [
      ["Software", "Engineer"],
      ["Competitive", "Programmer"],
      ["Data & AI", "Builder"],
    ],
    // Cut-out portrait (transparent background); lights are added in CSS.
    // High-res lossless master (3764×6688): next/image encodes it once, so
    // it stays sharp on retina screens. hero-mask.png must match its alpha.
    image: "/formal-enhanced.png",
  },

  // Hero background wall: shots from public/work/, spread over two columns.
  work: {
    images: [
      "/work/projects-km-its.webp",
      "/work/projects-spmb-jatim.webp",
      "/work/award-brainchallenges5.webp",
      "/work/projects-senopati-ai.webp",
      "/work/award-oracle.webp",
      "/work/2026-schematics-expert.webp",
      "/work/award-senopati-showcase.webp",
    ],
  },

  experience: {
    title: ["Experience"],
    // From the CV (work + organisations), grouped by start year, newest first.
    // period: month range, shown when known. summary: one sentence of impact, only from facts
    // already stated in this file or in portfolio.ts.
    // accent: each year's own colour (glow, rail, dots, year numerals).
    years: [
      {
        year: "2026",
        accent: "#5b5bd6",
        items: [
          {
            name: "Frontend Developer",
            tags: ["BEM ITS", "Next.js", "TypeScript"],
            // TODO(Mitra): month range
            summary: "Front end of the KM ITS Knowledge, News and Timeline platforms for the ITS student community.",
            image: "/images/experience/2026-exp-km-its.webp",
          },
          {
            name: "Laboratory Administrator",
            tags: ["Algorithms & Programming Lab, ITS"],
            // TODO(Mitra): month range
            image: "/images/experience/2026-exp-lab-admin.webp",
          },
          {
            name: "Junior Frontend Developer",
            tags: ["Dinas Pendidikan Jatim", "Next.js", "React"],
            // TODO(Mitra): month range
            summary: "Front end of three SPMB Jawa Timur platforms, East Java's school admission system used by hundreds of thousands of students.",
            image: "/images/experience/2026-exp-spmb-jatim.webp",
          },
          {
            name: "Expert Staff, Schematics NPC",
            tags: ["Schematics ITS 2026", "Problem Setting"],
            // TODO(Mitra): month range
            image: "/images/experience/2026-schematics-expert.webp",
          },
        ],
      },
      {
        year: "2025",
        accent: "#e0602b",
        items: [
          {
            // One ongoing role (teachingExperiences in portfolio.ts): three courses.
            name: "Teaching Assistant",
            tags: ["Informatics, ITS", "C / C++", "Linux"],
            period: "Sep 2025 – now",
            summary: "Programming Fundamentals since Sep 2025; Data Structures and Operating Systems since Feb 2026.",
            image: "/images/experience/2026-ta-data-structures.webp",
          },
          {
            name: "NPC Staff",
            tags: ["Schematics ITS 2025", "Problem Setting"],
            // TODO(Mitra): month range
            summary: "Wrote problems, golden solutions and validated test cases for a national competitive programming contest.",
            image: "/images/experience/2025-schematics-npc.webp",
          },
        ],
      },
      {
        year: "2024",
        accent: "#0e8f8a",
        items: [
          {
            name: "Programming Intern",
            tags: ["Barunastra ITS", "ROS 2", "OpenCV"],
            // TODO(Mitra): month range
            summary: "Vision and navigation control software for Barunastra ITS's autonomous roboboat, in C++ and Python.",
            image: "/images/experience/2024-barunastra.webp",
          },
        ],
      },
    ],
  },

  why: {
    title: ["Why Work With Me?"],
    subtitle: "Strong algorithms, shipped to real users",
    // Short About, built only from facts elsewhere in this file and in portfolio.ts.
    about:
      "I study Informatics Engineering at ITS and build front ends that people rely on: the KM ITS student platforms and SPMB Jawa Timur, East Java's school admission system used by hundreds of thousands of students. On the AI side, I built most of the web interface of SENOPATI, a tool that checks BPJS hospital claims. I also take first places in competitive programming contests and work as a teaching assistant for three courses.",
    // Big numbers under the paragraph; they count up once when scrolled into view.
    stats: [
      // academicTimeline in portfolio.ts
      { value: 3.82, decimals: 2, label: "GPA out of 4.00" },
      // KM ITS (3) + SPMB Jawa Timur (3), see projects below
      { value: 6, decimals: 0, label: "Web platforms worked on" },
      // Data Structures, Operating Systems, Programming Fundamentals
      { value: 3, decimals: 0, label: "Courses as teaching assistant" },
    ],
    cards: [
      {
        icon: "trophy",
        title: "Contest-Tested",
        text: "I compete in programming contests and set problems for Schematics NPC at ITS, so I reach for the right data structure first.",
      },
      {
        icon: "graduation",
        title: "Taught, Not Just Learned",
        text: "Explaining code to students as a teaching assistant made me write code that others can follow.",
      },
      {
        icon: "cpu",
        title: "From Code to Hardware",
        text: "Vision and navigation software for Barunastra ITS's autonomous roboboat, in C++ and Python.",
      },
    ],
  },

  stack: {
    title: ["Tech Stack", "I've Worked With"],
    text: "Three keyboards, one for each side of my work: the web platforms I ship, the AI and data work behind SENOPATI and my vision projects, and the algorithms and systems I compete in and teach.",
    // One 3D keyboard per board: 5 keys per row, up to 3 rows (Q–T, A–G, Z–B on a real keyboard).
    // icon: a key of TechIcon. Without a logo, `legend` is printed on the key instead.
    // color: keycap colour (the print turns dark on light keys). note: shown while the key is down.
    boards: [
      {
        title: "Web Development",
        tab: "Web",
        keys: [
          { name: "Next.js", icon: "nextjs", color: "#333537", note: "Main framework for KM ITS, SPMB Jatim and this site" },
          { name: "React", icon: "react", color: "#00b8d9", note: "The UI layer of the platforms I work on" },
          { name: "TypeScript", icon: "typescript", color: "#2f74c0", note: "My default language for front-end work" },
          { name: "JavaScript", icon: "javascript", color: "#ff9408", note: "The SENOPATI claim web app" },
          { name: "Tailwind CSS", icon: "tailwind", color: "#06a5c4", note: "Styling for KM ITS, SPMB Jatim and this site" },
          { name: "HTML", icon: "html", color: "#e34f26", note: "Semantic, accessible markup" },
          { name: "CSS", icon: "css", color: "#663399", note: "Responsive layouts and animation" },
          { name: "Node.js", icon: "nodejs", color: "#4c9a3c", note: "Tooling and server routes" },
          { name: "React Query", icon: "reactquery", color: "#ff4154", note: "Server data in the SPMB Jatim apps" },
          { name: "Flutter", icon: "flutter", color: "#0b63a8", note: "WANIGO, a waste management mobile app" },
          { name: "Turborepo", icon: "turborepo", color: "#ff1e56", note: "The SPMB Jatim monorepo" },
          { name: "pnpm", icon: "pnpm", color: "#f69220", note: "Workspaces for multi-app repositories" },
          { name: "FastAPI", icon: "fastapi", color: "#009688", note: "The API behind SENOPATI" },
          { name: "Docker", icon: "docker", color: "#2496ed", note: "Containers for SENOPATI" },
          { name: "GitHub", icon: "github", color: "#24292f", note: "Branches, reviews and team work" },
        ],
      },
      {
        title: "AI & Machine Learning",
        tab: "AI & ML",
        keys: [
          { name: "Python", icon: "python", color: "#3776ab", note: "My main language for AI, vision and data" },
          { name: "PyTorch", icon: "pytorch", color: "#ee4c2c", note: "Training deep learning models on images" },
          { name: "NumPy", icon: "numpy", color: "#4d77cf", note: "Arrays and maths under everything else" },
          { name: "Pandas", icon: "pandas", color: "#3a1d8a", note: "Cleaning and exploring datasets" },
          { name: "scikit-learn", icon: "sklearn", color: "#f7931e", note: "Classic models, features and evaluation" },
          { name: "OpenCV", icon: "opencv", color: "#5c3ee8", note: "Robot vision at Barunastra, image processing" },
          { name: "SciPy", icon: "scipy", color: "#0054a6", note: "Scientific computing and signal work" },
          { name: "Matplotlib", legend: "plt", color: "#11557c", note: "Plots for analysis and reports" },
          { name: "Seaborn", legend: "sns", color: "#4c8c9b", note: "Statistical charts" },
          { name: "Jupyter", icon: "jupyter", color: "#f37626", note: "Notebooks for experiments" },
          { name: "LightGBM", legend: "GBM", color: "#6b9e1f", note: "Gradient boosting for data competitions" },
          { name: "ONNX", icon: "onnx", color: "#005ced", note: "Running trained models outside PyTorch" },
          { name: "ROS 2", icon: "ros", color: "#22314e", note: "Software for Barunastra's autonomous boat" },
          { name: "OCR", legend: "OCR", color: "#16a085", note: "Reading scanned claim documents in SENOPATI" },
          { name: "LLM", legend: "LLM", color: "#d6336c", note: "Checking claims against clinical rules in SENOPATI" },
        ],
      },
      {
        title: "Algorithms & Systems",
        tab: "Algorithms",
        keys: [
          { name: "C", icon: "c", color: "#5c6bc0", note: "Programming Fundamentals and Operating Systems labs" },
          { name: "C++", icon: "cpp", color: "#00599c", note: "Contests, problem setting and robot control" },
          { name: "Bash", icon: "bash", color: "#3f9b2f", note: "Scripts and everyday automation" },
          { name: "Linux", icon: "linux", color: "#f5b700", note: "My everyday environment" },
          { name: "Ubuntu", icon: "ubuntu", color: "#e95420", note: "The system I work and teach on" },
          { name: "Data Structures", icon: "ds", color: "#0e8f8a", note: "Teaching assistant at ITS" },
          { name: "Algorithms", legend: "O(n)", color: "#7048e8", note: "Design and complexity analysis" },
          { name: "Graphs", icon: "graph", color: "#1c7ed6", note: "Traversal, paths and trees" },
          { name: "Competitive Programming", icon: "cp", color: "#f08c00", note: "First place at PINGFEST UNS" },
          { name: "Problem Setting", icon: "problem", color: "#c0367a", note: "Schematics NPC, ITS" },
          { name: "Processes", icon: "process", color: "#37475a", note: "Operating Systems assistant at ITS" },
          { name: "Threads", icon: "threads", color: "#2b8a3e", note: "Concurrency and synchronisation" },
          { name: "IPC", icon: "ipc", color: "#1098ad", note: "Pipes, shared memory and message queues" },
          { name: "FUSE", icon: "fs", color: "#e0602b", note: "File systems in user space" },
          { name: "Git", icon: "git", color: "#f03c2e", note: "Version control for every project" },
        ],
      },
    ],
  },

  projects: {
    title: ["Selected", "Projects"],
    intro: "Platforms I have built and maintained: web systems for the ITS student community and for East Java's school admissions, and an AI project on BPJS claims.",
    // From the CV. href "#" means no public page: the card is shown without a link.
    items: [
      {
        name: "KM ITS Platforms",
        summary: "Front end of three web platforms for the ITS student community: KM ITS Knowledge, News and Timeline. Content browsing and search, plus admin flows to publish news, manage knowledge sources and review event agendas.",
        category: "Web",
        tags: ["Next.js", "TypeScript"],
        year: "2026",
        image: "/images/projects/projects-km-its.webp",
        href: "#",
      },
      {
        name: "SPMB Jawa Timur",
        summary: "Three platforms of East Java's school admission system (PPDB/SPMB): internal admin for offices and report cards, and the school portal, in a Next.js monorepo. Kept public and reliable through registration periods that serve hundreds of thousands of students.",
        category: "Web",
        tags: ["Next.js", "React", "TypeScript", "Monorepo"],
        year: "2026",
        image: "/images/projects/projects-spmb-jatim.webp",
        href: "https://spmb.jatimprov.go.id/",
      },
      {
        name: "SENOPATI AI Klaim BPJS",
        summary: "An AI web app that helps hospitals check BPJS claims before submitting them. It reads claim PDFs, checks diagnosis and procedure codes against clinical rules with an LLM, and suggests what to fix. I built most of the web interface and the service that fills in the claim form from the PDF.",
        category: "AI",
        tags: ["JavaScript", "FastAPI", "OCR", "LLM"],
        year: "2026",
        image: "/images/projects/projects-senopati-ai.webp",
        href: "#",
      },
    ],
  },

  awards: {
    title: ["Awards and Contest", "Recognition"],
    // From the CV, newest first.
    // TODO(Mitra): PINGFEST UNS is listed for both 2026 and 2025 with the same certificate image.
    // Confirm both wins, and add the 2025 certificate if it is a separate one.
    items: [
      { title: "1st Place, Competitive Programming", meta: "2026 - PINGFEST UNS", image: "/images/awards/awards-certif-pingfest.webp" },
      { title: "1st Place, Competitive Programming", meta: "2025 - PINGFEST UNS", image: "/images/awards/awards-certif-pingfest.webp" },
      { title: "1st Place, International Brain Challenge", meta: "2024 - TELKOM UNIVERSITY", image: "/images/awards/award-brainchallenges5.webp" },
    ],
  },

  trusted: {
    title: ["Organizations", "I've Worked With"],
    // Transparent logos in public/images/logos/, shown in one calm row at equal height.
    // width / height: the file's own pixel size (keeps the aspect ratio, no layout shift).
    logos: [
      { name: "ITS", image: "/images/logos/its.webp", width: 640, height: 395 },
      { name: "Schematics ITS", image: "/images/logos/schematics.webp", width: 544, height: 480 },
      { name: "Lab Algoritma dan Pemrograman ITS", image: "/images/logos/lab-alpro.webp", width: 254, height: 387 },
      { name: "BEM ITS", image: "/images/logos/bem-its.webp", width: 110, height: 140 },
      { name: "WANIGO", image: "/images/logos/wanigo.webp", width: 594, height: 105 },
    ],
  },

  testimonials: {
    title: ["Don't Take It from Me,", "Take It from Them"],
    // PLACEHOLDER: replace with real quotes (lecturers, teammates, students).
    items: [
      { name: "Nama Dosen", role: "Placeholder · Dosen Pengampu, ITS", quote: "Placeholder testimonial. Ask a lecturer you assisted to describe how you ran lab sessions and supported students." },
      { name: "Rekan Tim", role: "Placeholder · Barunastra ITS", quote: "Placeholder testimonial. A teammate from the roboboat team describing your work on vision and control." },
      { name: "Panitia NPC", role: "Placeholder · Schematics ITS", quote: "Placeholder testimonial. A fellow problem setter on how you designed problems and test data." },
      { name: "Mahasiswa", role: "Placeholder · Praktikan Struktur Data", quote: "Placeholder testimonial. A student you mentored on how your explanations helped them." },
      { name: "Pembina", role: "Placeholder · DHELIBELS", quote: "Placeholder testimonial. A supervisor from the energy initiative on your leadership." },
    ],
  },

  faq: {
    title: ["Frequently Asked Questions"],
    items: [
      {
        q: "Who is Mitra Partogi and what does he work on?",
        a: "I study Informatics Engineering at ITS, focused on competitive programming and data science. I work as a teaching assistant for programming fundamentals, data structures and operating systems, set problems for national contests, and have built control software for an autonomous robot boat.",
      },
      {
        q: "What is your strongest technical area?",
        a: "Algorithms and data structures. I compete in competitive programming, set problems for national contests, and teach Data Structures as a TA.",
      },
      {
        q: "Which languages and tools do you use day to day?",
        a: "C and C++ for algorithms and systems work, Python for computer vision and data analysis, and Linux as my everyday environment.",
      },
      {
        q: "Are you open to internships or research collaboration?",
        a: "Yes. I am especially interested in software engineering, machine learning and systems work. Email is the fastest way to reach me.",
      },
      {
        q: "Where are you based?",
        a: `${personalInfo.location}. I study Informatics Engineering at Institut Teknologi Sepuluh Nopember (ITS).`,
      },
    ],
  },

  footer: {
    title: ["Ready to Solve Your", "Next Hard Problem?"],
    // The footer pill opens a new email, so it says so (the header's "Get in Touch" scrolls here).
    cta: "Email Me",
    socials: [
      { label: "GitHub", href: personalInfo.socials.github, icon: "github" },
      { label: "LinkedIn", href: personalInfo.socials.linkedin, icon: "linkedin" },
      { label: "Instagram", href: personalInfo.socials.instagram, icon: "instagram" },
    ],
  },
} as const;
