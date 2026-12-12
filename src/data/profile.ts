// All portfolio content lives here. Source of truth: Satyam's resume.
// Edit this file to change text; the components only handle presentation.

export const site = {
  name: 'Satyam Kumar',
  brand: 'SATYAM',
  location: 'Delhi, India',
  /**
   * Public address of the deployed site, without a trailing slash, e.g. 'https://satyam.dev'.
   * Once set, the build adds the canonical link and the share-preview image
   * (public/og.png) for LinkedIn, WhatsApp, X and friends. Leave '' until it is live.
   */
  url: 'https://satyam-kumar-dev.vercel.app',
  roles: ['DevOps Engineer at Kimbal', 'DevSecOps & Cybersecurity', 'AI & Cyber Security Student'],
  tagline: 'CREATING. BUILDING. SECURING.',
  altTagline: 'Curious Mind. Creative Soul. Secure Systems.',
  /**
   * Social links. Leave a value empty ('') and it stays hidden in the footer
   * and shows as a placeholder in the Contact section. Only add URLs you have checked.
   */
  links: {
    github: 'https://github.com/Satyam2003-dev',
    linkedin: 'https://www.linkedin.com/in/iamsatyam1/',
    tryhackme: 'https://tryhackme.com/p/cyberhitman',
    medium: 'https://medium.com/@ninjahitman',
    unsplash: 'https://unsplash.com/@mrcoolhitman',
    pexels: 'https://www.pexels.com/@mrcoolhitman/',
  },
  /** Content switches for details you may not want public. */
  show: {
    /** CGPA is intentionally not published. */
    cgpa: false,
    tryhackmeLeague: true,
  },
};

export const nav = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'devmode', label: 'Dev Mode' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const;

export const hero = {
  hello: "HEY THERE! I'M",
  subtitle: 'DevOps Engineer at Kimbal • DevSecOps & Cybersecurity',
  description: 'I love building secure digital experiences, exploring cloud technologies, automating infrastructure, and learning how AI can transform cybersecurity.',
  bubble: "LET'S BUILD SOMETHING AWESOME!",
};

export const about = {
  heading: 'THE PERSON BEHIND THE CODE',
  paragraphs: [
    "Hey! I'm Satyam Kumar, currently a DevOps Engineer at Kimbal with a DevSecOps background, passionate about cloud security, infrastructure automation, Linux systems, and cybersecurity.",
    'I enjoy understanding how technology works behind the scenes, building secure systems, solving technical challenges, and exploring the intersection of artificial intelligence and cybersecurity.',
  ],
  note: 'Always curious. Always learning.',
  stats: [
    {
      value: 1,
      prefix: '',
      suffix: ' yr+',
      label: 'Professional DevSecOps experience',
      color: 'var(--light-blue)',
    },
    {
      value: 1,
      prefix: 'Top ',
      suffix: '%',
      label: 'TryHackMe learners globally',
      color: 'var(--lav)',
    },
  ],
};

export type Role = {
  title: string;
  period: string;
  badge?: string;
  color: string;
  points: string[];
};

export const experience = {
  heading: 'MY JOURNEY SO FAR',
  /** Current job. Add start date, location and highlights here when available. */
  current: {
    company: 'Kimbal',
    title: 'DevOps Engineer',
    period: 'Present',
    location: '',
    points: [] as string[],
  },
  company: 'AndOr Communication Pvt. Ltd.',
  location: 'Noida, India',
  period: 'March 2025 – September 2026',
  roles: [
    {
      title: 'DevSecOps Engineer',
      period: 'September 2025 – September 2026',
      badge: 'Promoted from Intern',
      color: 'var(--lav)',
      points: [
        'Managed AWS IAM users, groups, roles, and policies.',
        'Handled onboarding and offboarding.',
        'Conducted permission reviews and supported least-privilege access.',
        'Managed access across AWS and code repositories.',
        'Monitored AWS environments and Linux systems.',
        'Assisted with incident response.',
        'Supported CI/CD security checks.',
        'Contributed to an internal API-based productivity tool.',
      ],
    },
    {
      title: 'DevSecOps Intern',
      period: 'March 2025 – September 2025',
      color: 'var(--light-blue)',
      points: [
        'Supported GitHub Actions CI/CD infrastructure.',
        'Managed GitHub repository access.',
        'Assisted with AWS EC2, S3, and IAM.',
        'Worked with Linux systems.',
        'Supported development, test, and production environments.',
        'Coordinated release cycles.',
        'Troubleshot infrastructure and application issues.',
      ],
    },
  ] satisfies Role[],
};

export type SkillCategory = 'cloud' | 'security' | 'code' | 'data' | 'os';

export const skillCategories: {
  id: SkillCategory | 'all';
  label: string;
  color: string;
}[] = [
  { id: 'all', label: 'All', color: 'var(--surface)' },
  { id: 'cloud', label: 'Cloud & DevOps', color: 'var(--light-blue)' },
  { id: 'security', label: 'Cybersecurity', color: 'var(--lav)' },
  { id: 'code', label: 'Programming', color: 'var(--pink)' },
  { id: 'data', label: 'Databases', color: 'var(--lime)' },
  { id: 'os', label: 'Operating Systems', color: '#FFE7A8' },
];

export type Skill = {
  name: string;
  icon: string;
  category: SkillCategory;
  tip: string;
};

export const skills: Skill[] = [
  {
    name: 'AWS',
    icon: 'aws',
    category: 'cloud',
    tip: 'Cloud platform I monitor and secure',
  },
  {
    name: 'EC2',
    icon: 'ec2',
    category: 'cloud',
    tip: 'Compute instances across dev, test and prod',
  },
  { name: 'S3', icon: 's3', category: 'cloud', tip: 'Object storage' },
  {
    name: 'IAM',
    icon: 'iam',
    category: 'cloud',
    tip: 'Users, groups, roles and policies',
  },
  { name: 'Git', icon: 'git', category: 'cloud', tip: 'Version control' },
  {
    name: 'GitHub Actions',
    icon: 'githubactions',
    category: 'cloud',
    tip: 'CI/CD pipelines with security checks',
  },
  {
    name: 'Access Control',
    icon: 'access',
    category: 'security',
    tip: 'Onboarding, offboarding, permission reviews',
  },
  {
    name: 'Least Privilege',
    icon: 'least',
    category: 'security',
    tip: 'Only the access a job needs',
  },
  {
    name: 'Security Monitoring',
    icon: 'monitor',
    category: 'security',
    tip: 'Watching AWS and Linux for issues',
  },
  {
    name: 'Incident Response Support',
    icon: 'incident',
    category: 'security',
    tip: 'Helping contain and resolve incidents',
  },
  {
    name: 'Python',
    icon: 'python',
    category: 'code',
    tip: 'Scripting and machine learning',
  },
  {
    name: 'JavaScript',
    icon: 'javascript',
    category: 'code',
    tip: 'Web development',
  },
  {
    name: 'C',
    icon: 'c',
    category: 'code',
    tip: 'Systems programming fundamentals',
  },
  {
    name: 'C++',
    icon: 'cplusplus',
    category: 'code',
    tip: 'Data structures and algorithms',
  },
  {
    name: 'SQL',
    icon: 'sql',
    category: 'code',
    tip: 'Querying relational data',
  },
  {
    name: 'MongoDB',
    icon: 'mongodb',
    category: 'data',
    tip: 'Document database',
  },
  {
    name: 'MySQL',
    icon: 'mysql',
    category: 'data',
    tip: 'Relational database',
  },
  {
    name: 'Linux',
    icon: 'linux',
    category: 'os',
    tip: 'Day-to-day systems work',
  },
  {
    name: 'Ubuntu',
    icon: 'ubuntu',
    category: 'os',
    tip: 'My usual Linux distribution',
  },
];

export type Project = {
  id: string;
  number: string;
  title: string;
  short: string;
  description: string;
  tech: string[];
  role: string;
  duration: string;
  achievements: string[];
  imageAlt: string;
  accent: string;
  /** Only set when a real, verified repository URL exists. */
  repo?: string;
};

export const projects: Project[] = [
  {
    id: 'mri',
    number: '01',
    title: "Alzheimer's Detection Using Brain MRI",
    short: 'A four-class brain MRI classifier built by a five-member team I led, reaching 91% validation accuracy.',
    description:
      "A deep learning model that classifies brain MRI scans into four classes to support the detection of Alzheimer's disease. I led a five-member team and owned the full pipeline, from preprocessing the images to training and evaluating the model.",
    tech: ['Python', 'TensorFlow', 'Keras'],
    role: 'Team lead · owned preprocessing, training and evaluation',
    duration: 'February 2023 – May 2023',
    achievements: [
      'Led a five-member team.',
      'Developed a four-class brain MRI classification model.',
      'Used 6,400+ images.',
      'Achieved 91% validation accuracy.',
      'Managed preprocessing and training.',
      'Evaluated precision, recall, and F1-score.',
    ],
    imageAlt: 'Project cover: a brain scan, four MRI classes, a neural network, 91% validation accuracy and 6,400+ MRI images, with Satyam’s avatar',
    accent: 'var(--lime)',
    repo: 'https://github.com/Satyam2003-dev/Alzheimer-Detection-using-Brain-Image',
  },
  {
    id: 'linktree',
    number: '02',
    title: 'LinkTree Web Application',
    short: 'A link-sharing web app with Google sign-in, built in a team of four where I handled the backend and AWS.',
    description:
      'A link-sharing application where people sign in with Google and publish a single page of their links. I worked as the backend and AWS engineer in a team of four.',
    tech: ['Google OAuth', 'MongoDB', 'AWS', 'Git'],
    role: 'Backend & AWS engineer · team of four',
    duration: 'November 2023 – December 2023',
    achievements: ['Backend and AWS engineer in a team of four.', 'Built a link-sharing application.', 'Integrated Google OAuth.', 'Used MongoDB and AWS.'],
    imageAlt: 'Project cover: a phone showing a page of link buttons, with Google OAuth, MongoDB and AWS tags and Satyam’s avatar',
    accent: 'var(--pink)',
    repo: 'https://github.com/Satyam2003-dev/linktree',
  },
];

export const interests = [
  {
    id: 'cloud',
    title: 'Cloud Security',
    text: 'Keeping cloud accounts tidy and safe: identities, permissions, and watching for anything unusual.',
    color: 'var(--light-blue)',
  },
  {
    id: 'devsecops',
    title: 'DevSecOps',
    text: 'Building security checks into CI/CD so that safe releases are the default, not an afterthought.',
    color: 'var(--lav)',
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    text: 'From training an MRI classifier to studying how AI can help defenders spot threats sooner.',
    color: 'var(--pink)',
  },
  {
    id: 'learning',
    title: 'Cybersecurity Learning',
    text: 'Hands-on labs on TryHackMe and an MS in AI & Cyber Security: there is always a next room to solve.',
    color: 'var(--lime)',
  },
];

/** Off-the-clock creative work. Articles and numbers are from the public Medium and Pexels profiles (Nov 2026). */
export const creative = {
  writing: {
    title: 'I write on Medium',
    text: 'Posts on DevOps, security news and the science stories everyone is talking about.',
    posts: [
      {
        title: 'Stop Watching DevOps Tutorials. Start Building Real Systems.',
        tag: 'DevOps',
        url: 'https://medium.com/@ninjahitman/stop-watching-devops-tutorials-start-building-real-systems-aa5197d0ab7e',
      },
      {
        title: 'Black October 2026: The Month Everything Broke',
        tag: 'Security news',
        url: 'https://medium.com/@ninjahitman/black-october-2026-the-month-everything-broke-b69b6e7db4cd',
      },
      {
        title: 'CRACK THE CODE: What Every Hacker Color Really Means',
        tag: 'Cybersecurity',
        url: 'https://medium.com/@ninjahitman/crack-the-code-what-every-hacker-color-really-means-cb161c8c1e1e',
      },
    ],
  },
  photography: {
    title: 'I shoot candid photos',
    text: 'Hobbyist street and candid photographer. My camera is my creative outlet: unscripted, real-world moments, free for anyone to use.',
    stats: [
      { value: '1.2M+', label: 'views on Pexels' },
      { value: '670+', label: 'photos & videos' },
    ],
  },
};

export const education = {
  heading: 'LEARNING NEVER STOPS',
  items: [
    {
      school: 'Indian Institute of Technology (IIT) Patna',
      degree: 'MS in Artificial Intelligence & Cyber Security',
      period: 'September 2026 – Present',
      mode: 'Distance Mode',
      grade: '',
      color: 'var(--lav)',
      coursework: ['Advanced Cyber Security', 'Cyber Laws & Computer Forensics', 'Artificial Intelligence', 'Algorithms', 'Probability & Statistics'],
    },
    {
      school: 'Chandigarh University',
      degree: 'Bachelor of Engineering in Computer Science',
      period: 'October 2020 – June 2024',
      mode: '',
      grade: '',
      color: 'var(--light-blue)',
      coursework: ['Computer Networks', 'Operating Systems', 'Data Structures & Algorithms', 'Database Systems', 'Information Security & Cryptography'],
    },
  ],
};

export const achievements = {
  heading: "BADGES I'VE UNLOCKED",
  // certificate links are the ones listed on the resume
  tryhackme: [
    {
      name: 'SOC Level 1',
      color: 'var(--lav)',
      icon: 'soc',
      url: 'https://tryhackme.com/certificate/THM-HDZ8YDNYYM',
    },
    {
      name: 'DevSecOps',
      color: 'var(--light-blue)',
      icon: 'devsecops',
      url: 'https://tryhackme.com/certificate/THM-H1QOFIALN0',
    },
    {
      name: 'Security Engineer',
      color: 'var(--pink)',
      icon: 'engineer',
      url: 'https://tryhackme.com/certificate/THM-VMIYTVMZ1K',
    },
    {
      name: 'AI Security',
      color: 'var(--lime)',
      icon: 'ai',
      url: 'https://tryhackme.com/certificate/THM-SJPIVJVBQD',
    },
  ],
  certifications: [
    {
      name: 'Computer Vision',
      issuer: 'MathWorks via Coursera',
      date: 'August 2023',
      url: 'https://www.coursera.org/account/accomplishments/specialization/certificate/F3XHK9R7M4SK',
    },
    {
      name: 'Data Mining',
      issuer: 'NPTEL, IIT Kharagpur',
      date: 'March 2023',
      url: 'https://archive.nptel.ac.in/noc/Ecertificate/?q=NPTEL23CS43S1432157003107685',
    },
    {
      name: 'Software Testing',
      issuer: 'NPTEL, IIIT Bangalore',
      date: 'October 2022',
      url: 'https://archive.nptel.ac.in/noc/Ecertificate/?q=NPTEL22CS61S8467027810055458',
    },
  ],
  highlights: [
    {
      value: 1,
      prefix: 'Top ',
      suffix: '%',
      label: 'of TryHackMe learners globally',
    },
    {
      value: 123,
      prefix: '',
      suffix: '-day',
      label: 'highest TryHackMe streak',
    },
    {
      value: 60,
      prefix: '',
      suffix: '+',
      label: 'students elected me Class Representative',
    },
  ],
  /** League as chosen by Satyam (Ruby, per the resume). Other stats are from the public TryHackMe profile, November 2026. */
  league: 'Ruby',
  profileStats: [
    { label: 'League', value: 'Ruby' },
    { label: 'Ranking', value: 'Top 1%' },
  ],
  classRep: 'Class Representative, Chandigarh University, 2023–2024',
};

/** Contact section copy. Messages are delivered by /api/contact; no address or phone is shown on the page. */
export const contact = {
  heading: "LET'S CREATE SOMETHING AWESOME!",
  subtitle: "Have an interesting idea, project, or collaboration in mind? I'd love to hear about it!",
  location: 'India',
};

export const footer = {
  heading: 'THANKS FOR VISITING MY LITTLE WORLD!',
  subtitle: 'Keep Learning. Keep Building. Keep Creating.',
};
