import type { AppState, LayoutSettings, ResumeDocument, SectionTitles, TailoringBank } from '../types/resume';

export const DEFAULT_SECTION_TITLES: SectionTitles = {
  education: 'Education',
  skills: 'Technical Skills',
  experience: 'Experience',
  projects: 'Projects',
};

export const DEFAULT_LAYOUT: LayoutSettings = {
  font_size_pt: 10.2,
  margin_x_in: 0.55,
  margin_y_in: 0.45,
};

export const SAMPLE_ENGINEERING_DOC: ResumeDocument = {
  basics: {
    name: 'Jordan Rivera',
    location: 'Austin, TX',
    phone: '(555) 234-5678',
    email: 'jordan.rivera@example.com',
    linkedin_label: 'linkedin.com/in/jordan-rivera-demo',
    linkedin_url: 'https://www.linkedin.com/in/jordan-rivera-demo/',
    github_label: 'github.com/jordan-rivera-demo',
    github_url: 'https://github.com/jordan-rivera-demo',
    website_label: '',
    website_url: '',
  },
  section_titles: {
    education: 'Education',
    skills: 'Technical Skills',
    experience: 'Engineering Experience',
    projects: 'Projects',
  },
  layout: {
    font_size_pt: 10.2,
    margin_x_in: 0.55,
    margin_y_in: 0.45,
  },
  education: [
    {
      school: 'State University',
      degree: 'Bachelor of Science, Mechanical Engineering',
      date: 'May 2027',
      location: 'Austin, TX',
      gpa: '3.74/4.0',
      bullets: [
        "Honors: Dean's List (4 semesters), Engineering Merit Scholar",
        'Relevant Coursework: Thermodynamics, Fluid Mechanics, Mechanics of Solids, CAD Modeling, Dynamics, Control Systems, Heat Transfer, Circuits',
      ],
    },
  ],
  skills: [
    {
      category: 'CAD & Design',
      items: [
        'SolidWorks',
        'Autodesk Fusion 360',
        'AutoCAD',
        'Geometric Dimensioning & Tolerancing (GD&T)',
        'Design for Manufacturing (DFM)',
      ],
    },
    {
      category: 'Analysis & Testing',
      items: [
        'Finite Element Analysis (FEA)',
        'Computational Fluid Dynamics (CFD)',
        'Root Cause Analysis',
        'Oscilloscope',
        'Multimeter',
      ],
    },
    {
      category: 'Programming & Tools',
      items: ['Python', 'MATLAB', 'C++', 'Git / GitHub', 'Microsoft Excel'],
    },
    {
      category: 'Manufacturing',
      items: ['FDM 3D Printing', 'CNC Mill (Basics)', 'Rapid Prototyping', 'Calipers & Micrometers'],
    },
  ],
  experience: [
    {
      org: 'Clean Energy Systems Lab',
      role: 'Undergraduate Research Assistant',
      date: 'Jan 2025 – Present',
      location: 'Austin, TX',
      subprojects: [
        {
          name: 'Solar Thermal Collector Test Rig',
          bullets: [
            'Modeled a modular aluminum mounting frame and manifold assembly in SolidWorks using Design for Manufacturing (DFM) practices.',
            'Executed Finite Element Analysis (FEA) thermal-structural checks to validate bracket stiffness under wind and thermal loads.',
            'Instrumented thermocouple and flow-sensor arrays, logging test data in Python to compare experimental and theoretical efficiency.',
          ],
        },
        {
          name: 'Automated Louver Actuator',
          bullets: [
            'Prototyped lightweight gears and weather-resistant housings via FDM 3D printing (PETG, ABS) to cut assembly time during bench testing.',
            'Wrote Arduino C++ control loops driving stepper motors based on real-time irradiance sensor feedback.',
          ],
        },
      ],
      bullets: [
        'Mentored two incoming undergraduate assistants on SolidWorks best practices, shop safety, and lab data documentation.',
      ],
    },
    {
      org: 'Campus Bike Co-op',
      role: 'Shop Technician',
      date: 'Jun 2024 – Dec 2024',
      location: 'Austin, TX',
      subprojects: [],
      bullets: [
        'Diagnosed and repaired 15+ bicycles per week, performing torque checks, bearing rebuilds, and drivetrain calibration.',
        'Tracked spare-parts inventory in Excel and introduced standardized intake checklists to reduce repeat service issues.',
      ],
    },
  ],
  projects: [
    {
      name: 'Compact Wind Tunnel Smoke Rake',
      tech: 'SolidWorks, CFD, 3D Printing',
      date: 'Fall 2025',
      bullets: [
        'Designed a laminar-flow airfoil fairing and smoke-delivery manifold to visualize boundary-layer separation during lab demos.',
        'Verified pressure drop with Computational Fluid Dynamics (CFD) before fabricating modular nozzle tips in PLA.',
      ],
    },
  ],
};

export const SAMPLE_ENGINEERING_BANK: TailoringBank = {
  extra_skills: {
    cad: [
      'SolidWorks',
      'Autodesk Fusion 360',
      'AutoCAD',
      'Geometric Dimensioning & Tolerancing (GD&T)',
      'Tolerance Stack-Up',
      'Design for Manufacturing (DFM)',
      'Design for Assembly (DFA)',
      'Technical Drawings',
    ],
    analysis: [
      'Finite Element Analysis (FEA)',
      'Computational Fluid Dynamics (CFD)',
      'Thermodynamics',
      'Heat Transfer',
      'Statics & Dynamics',
      'Root Cause Analysis',
      'Design of Experiments (DOE)',
    ],
    electronics: [
      'Arduino',
      'Data Acquisition (DAQ)',
      'Thermocouples',
      'Oscilloscope',
      'Multimeter',
      'Soldering',
      'Basic Schematic Capture',
    ],
    programming: [
      'Python',
      'MATLAB',
      'Simulink',
      'C++',
      'Git / GitHub',
      'NumPy',
      'Matplotlib',
      'Microsoft Excel (Pivot Tables, Macros)',
      'LaTeX',
    ],
    manufacturing: [
      'FDM 3D Printing (PLA, PETG, ABS)',
      'Rapid Prototyping',
      'CNC Mill (Basics)',
      'Lathe & Drill Press',
      'Calipers & Micrometers',
      'Technical Documentation',
      'Cross-Functional Collaboration',
    ],
  },
  bullet_variants: {
    solar_thermal_rig: {
      mechanical_focus: [
        'Engineered a modular aluminum test-rig frame and fluid manifold in SolidWorks, applying Geometric Dimensioning & Tolerancing (GD&T) for bolt-pattern alignment.',
        'Performed Finite Element Analysis (FEA) in SolidWorks Simulation to confirm safety factors across operating thermal gradients.',
      ],
      test_data_focus: [
        'Commissioned multi-channel thermocouple and flow-meter data acquisition (DAQ), automating efficiency curves in Python (NumPy, Matplotlib).',
        'Standardized calibration checklists and lab documentation to improve repeatability across weekly test campaigns.',
      ],
    },
    louver_actuator: {
      mechatronics_focus: [
        'Integrated stepper-motor drivers, limit switches, and irradiance sensors in C++ (Arduino) for closed-loop louver positioning.',
        'Iterated PETG and ABS 3D-printed gear housings to optimize clearance, weather durability, and tool-free servicing.',
      ],
    },
  },
  relevant_coursework: {
    completed: [
      'Thermodynamics',
      'Fluid Mechanics',
      'Mechanics of Solids',
      'CAD Modeling',
      'Dynamics',
      'Statics',
      'Control Systems',
      'Electrical Circuits',
      'Engineering Materials',
      'Differential Equations',
    ],
    in_progress: ['Heat Transfer', 'Mechanical Design', 'Experimental Methods Lab'],
  },
  optional_projects: [
    {
      name: 'Autonomous Line-Following Rover',
      tech: 'C++, Arduino, Python, CAD',
      date: 'Spring 2025',
      bullets: [
        'Designed a laser-cut acrylic chassis and 3D-printed sensor mounts housing infrared reflectance arrays and dual DC motors.',
        'Tuned proportional-derivative (PD) steering control in C++ and logged lap times in Python to cut track completion error.',
      ],
    },
  ],
};

export const SAMPLE_GENERAL_DOC: ResumeDocument = {
  basics: {
    name: 'Alex Chen',
    location: 'Seattle, WA',
    phone: '(555) 890-1234',
    email: 'alex.chen@example.com',
    linkedin_label: 'linkedin.com/in/alex-chen-demo',
    linkedin_url: 'https://www.linkedin.com/in/alex-chen-demo/',
    github_label: 'github.com/alex-chen-demo',
    github_url: 'https://github.com/alex-chen-demo',
    website_label: 'alexchen.example.com',
    website_url: 'https://alexchen.example.com',
  },
  section_titles: {
    education: 'Education',
    skills: 'Skills',
    experience: 'Experience',
    projects: 'Selected Projects',
  },
  layout: {
    font_size_pt: 10.3,
    margin_x_in: 0.55,
    margin_y_in: 0.45,
  },
  education: [
    {
      school: 'Pacific State University',
      degree: 'Bachelor of Science, Computer Science (Minor in Economics)',
      date: 'June 2026',
      location: 'Seattle, WA',
      gpa: '3.82/4.0',
      bullets: [
        'Relevant Coursework: Data Structures & Algorithms, Databases, Software Engineering, Human-Computer Interaction (HCI), Statistics',
      ],
    },
  ],
  skills: [
    {
      category: 'Languages',
      items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'HTML / CSS'],
    },
    {
      category: 'Web & APIs',
      items: ['React', 'Node.js', 'REST Application Programming Interfaces (APIs)', 'PostgreSQL', 'Git / GitHub'],
    },
    {
      category: 'Product & Analytics',
      items: ['Figma', 'A/B Testing', 'Key Performance Indicators (KPIs)', 'User Research', 'Microsoft Excel'],
    },
  ],
  experience: [
    {
      org: 'Northwind Civic Tech',
      role: 'Software Engineering Intern',
      date: 'Jun 2025 – Sep 2025',
      location: 'Seattle, WA',
      bullets: [
        'Built accessible React search filters and REST Application Programming Interface (API) pagination serving 12,000+ monthly residents.',
        'Wrote automated unit and integration tests using Vitest and Playwright, lowering post-release bug reports during summer sprints.',
        'Partnered with product designers and city staff to prioritize onboarding improvements using weekly funnel metrics.',
      ],
    },
    {
      org: 'Student Media Group',
      role: 'Digital Product Lead',
      date: 'Sep 2024 – May 2025',
      location: 'Seattle, WA',
      bullets: [
        'Redesigned the campus newsletter signup flow in Figma and shipped responsive templates that boosted reader retention.',
        'Mentored 4 junior editors on Search Engine Optimization (SEO) fundamentals, analytics reporting, and release checklists.',
      ],
    },
  ],
  projects: [
    {
      name: 'BudgetLens Expense Tracker',
      tech: 'React, TypeScript, Python, SQL',
      date: 'Winter 2025',
      bullets: [
        'Created a privacy-first personal finance dashboard importing CSV bank statements and categorizing recurring subscriptions locally.',
        'Optimized SQL aggregation queries to render 12-month spending trends cleanly on both desktop and mobile browsers.',
      ],
    },
  ],
};

export const SAMPLE_GENERAL_BANK: TailoringBank = {
  extra_skills: {
    languages: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'HTML / CSS', 'Bash'],
    frameworks_and_tools: [
      'React',
      'Node.js',
      'REST Application Programming Interfaces (APIs)',
      'PostgreSQL',
      'Git / GitHub',
      'Vitest',
      'Playwright',
      'Docker (Basics)',
    ],
    product_and_design: [
      'Figma',
      'Human-Computer Interaction (HCI)',
      'Search Engine Optimization (SEO)',
      'A/B Testing',
      'Key Performance Indicators (KPIs)',
      'User Research',
      'Agile / Scrum',
      'Microsoft Excel',
    ],
  },
  bullet_variants: {
    northwind_intern: {
      product_focus: [
        'Interviewed 8 city coordinators to streamline permit lookup workflows, translating findings into Figma wireframes and React components.',
        'Tracked Key Performance Indicators (KPIs) across release cohorts to validate faster search completion times.',
      ],
      engineering_focus: [
        'Engineered paginated REST Application Programming Interface (API) endpoints and accessible React filters handling 12,000+ monthly users.',
        'Expanded automated end-to-end test coverage in Playwright to catch regressions before weekly production deploys.',
      ],
    },
  },
  relevant_coursework: {
    completed: [
      'Data Structures & Algorithms',
      'Databases',
      'Software Engineering',
      'Human-Computer Interaction (HCI)',
      'Statistics',
      'Web Development',
    ],
    in_progress: ['Distributed Systems', 'Product Management Seminar'],
  },
  optional_projects: [
    {
      name: 'Transit Delay Notifier',
      tech: 'Python, REST APIs, GitHub Actions',
      date: 'Fall 2024',
      bullets: [
        'Scheduled a lightweight Python script polling public GTFS transit feeds to flag morning route delays before class.',
      ],
    },
  ],
};

export const BLANK_DOC: ResumeDocument = {
  basics: {
    name: 'Your Name',
    location: 'City, State',
    phone: '(555) 000-0000',
    email: 'you@example.com',
    linkedin_label: '',
    linkedin_url: '',
    github_label: '',
    github_url: '',
    website_label: '',
    website_url: '',
  },
  section_titles: { ...DEFAULT_SECTION_TITLES },
  layout: { ...DEFAULT_LAYOUT },
  education: [
    {
      school: 'University Name',
      degree: 'Degree & Major',
      date: 'Month Year',
      location: 'City, State',
      gpa: '',
      bullets: [],
    },
  ],
  skills: [{ category: 'Core Skills', items: ['Skill 1', 'Skill 2'] }],
  experience: [
    {
      org: 'Organization Name',
      role: 'Job Title',
      date: 'Start – End',
      location: 'City, State',
      subprojects: [],
      bullets: ['Describe an accomplishment with clear action verbs and tools used.'],
    },
  ],
  projects: [],
};

export const BLANK_BANK: TailoringBank = {
  extra_skills: {
    core: [],
  },
  bullet_variants: {},
  relevant_coursework: {
    completed: [],
    in_progress: [],
  },
  optional_projects: [],
};

export function createInitialAppState(): AppState {
  const now = new Date().toISOString();
  return {
    activeVersionId: 'master',
    versions: [
      {
        id: 'master',
        label: 'Master Resume (Example)',
        updatedAt: now,
        doc: structuredClone(SAMPLE_ENGINEERING_DOC),
      },
    ],
    bank: structuredClone(SAMPLE_ENGINEERING_BANK),
  };
}
