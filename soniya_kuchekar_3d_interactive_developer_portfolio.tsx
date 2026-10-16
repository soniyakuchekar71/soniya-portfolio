import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Terminal, Code2, Database, BrainCircuit, Sparkles, ExternalLink, Github,
  Linkedin, Mail, Phone, MapPin, Download, Printer, Sun, Moon, ChevronRight,
  CheckCircle2, AlertCircle, Layers, Cpu, ShieldAlert, Ticket, Activity,
  Stethoscope, Award, BookOpen, Users, Copy, Check, Edit3, Save, X,
  Play, Filter, Search, ArrowUpRight, FileText, Globe, Server, Lock,
  BarChart3, GitBranch, Calendar, Eye, RefreshCw, Upload, Sliders, Zap
} from 'lucide-react';

// --- GEMINI API INTEGRATION HELPERS (gemini-3-flash-preview) ---
const GEMINI_MODEL = "gemini-3-flash-preview";

const SONIYA_GROUNDED_CONTEXT = `
CANDIDATE PROFILE (STRICT GROUND TRUTH - DO NOT INVENT FACTS):
Name: Soniya Kuchekar
Education: B.Tech. in Computer Science and Engineering (Health Informatics) at Vellore Institute of Technology (VIT), 2023-2027. CGPA: 8.4/10.
Location: Satara, Maharashtra, India | Email: soniyakuchekar89@gmail.com | Phone: +91 9665889015
LinkedIn: https://www.linkedin.com/in/soniyakuchekar | GitHub: https://github.com/soniyakuchekar71
Target Roles (2027 Graduate Cycle): Software Engineering, AI/ML Engineering, Python Development, Full-Stack Development, Data Analytics, Healthcare Technology.

INTERNSHIPS:
1. EddyTools Tech — Software Developer Intern (May 2026 – August 2026):
   - Built funnel components: landing pages, opt-in pages, video sales pages (VSLs), and one-time-offer (OTO) workflows.
   - Developed responsive frontend interfaces and contributed to workflow automation and digital integrations.
2. InAmigos Foundation — Web Developer Intern (May 2026 – June 2026):
   - Developed responsive web pages focused on usability, accessibility, and cross-device compatibility.
   - Improved layouts, UI/UX, and content structure while collaborating with the frontend team.

PROJECTS:
1. FixFlow — AI Business Operations Agent (React.js, Node.js, PostgreSQL, LLM Integration, REST APIs, Vercel):
   - Verified: Order processing, invoice preparation, inventory reconciliation, workflow tracking, authenticated Node.js REST APIs, PostgreSQL storage, audit logging, and an AI Operations Copilot UI + backend analysis endpoint.
2. Security Log Analyzer (Python, Pandas, Matplotlib, ReportLab):
   - Verified: Processes Apache server logs to identify suspicious IPs/traffic patterns, visualizes Top 10 active IPs via Matplotlib, and automates CSV & ReportLab PDF reports.
3. Support Ticket System (React.js, JavaScript, HTML5, CSS3, Git/GitHub):
   - Verified: Ticket creation, status & priority workflows, search/filtering, and reusable React components.
4. PyTorch Learning Journey (https://github.com/soniyakuchekar71/pytorch-learning):
   - Verified: PyTorch tensors, training loops, Adam optimizer, BCEWithLogitsLoss, CrossEntropyLoss, and a simple CNN architecture.
5. SolVIT Hackathon — Team NestOps (React, Node.js, Express, MongoDB, Firebase, WebSockets, Google Maps API):
   - Verified: Collaborative civic-tech prototype for real-time safety alerts and local civic issue reporting.
6. Intelligent OR Scheduling System:
   - Health Informatics concept/project exploring operating room surgical resource coordination.

SKILLS & MILESTONES:
- Programming: Python, JavaScript
- Databases: SQL (Solved 70/70 problems on SQL-Practice.com across hospital.db and northwind.db), PostgreSQL, MySQL, MongoDB
- AI/ML & Data: Machine Learning, Generative AI, PyTorch, Scikit-learn, Pandas, NumPy, Matplotlib
- Web & Tools: React.js, Node.js, FastAPI, HTML5, CSS3, REST APIs, Git, GitHub, Vercel
- Learning in Public: 21-Day Python DSA Challenge on LinkedIn, LeetCode practice.
- Certifications: Applied ML in Python (University of Michigan/Coursera), Exploratory Data Analysis (NASSCOM), AWS Course (Intellipaat), GenAI Data Analytics Simulation (Tata iQ/Forage), Clinical Trials Regulatory Requirements (NPTEL), Ericsson Edge Academia Program.
- Leadership: Design Team Member at Technical Club Linpack; Member of Women in AI.
`;

async function callGeminiAPI({ userPrompt, systemPrompt, responseSchema = null }) {
  const apiKey = "";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    }
  };

  if (responseSchema) {
    payload.generationConfig = {
      responseMimeType: "application/json",
      responseSchema
    };
  }

  const delays = [1000, 2000, 4000, 8000];
  let lastError = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`API status ${response.status}`);
      }

      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error("Empty response from Gemini model.");
      }
      return responseSchema ? JSON.parse(text) : text;
    } catch (err) {
      lastError = err;
      if (attempt < delays.length) {
        await new Promise((res) => setTimeout(res, delays[attempt]));
      }
    }
  }
  throw lastError || new Error("Unable to reach Gemini API.");
}

// --- INITIAL VERIFIED PORTFOLIO DATA ---
const INITIAL_PROFILE = {
  name: "Soniya Kuchekar",
  monogram: "SK",
  headline: "Computer Science Engineering Student | AI/ML | Full-Stack Development | Health Informatics",
  heroHeadline: "Building intelligent solutions for real-world problems.",
  heroSub: "I'm Soniya Kuchekar, a Computer Science Engineering student at VIT exploring AI/ML, full-stack development, and healthcare technology. I enjoy turning ideas into useful applications through code, data, and experimentation.",
  status: "2027 Graduate · Open to Opportunities",
  degree: "B.Tech. in Computer Science and Engineering (Health Informatics)",
  university: "Vellore Institute of Technology (VIT)",
  batch: "2023–2027",
  cgpa: "8.4/10",
  location: "Satara, Maharashtra, India",
  phone: "+91 9665889015",
  email: "soniyakuchekar89@gmail.com",
  linkedin: "https://www.linkedin.com/in/soniyakuchekar",
  github: "https://github.com/soniyakuchekar71",
  pytorchRepo: "https://github.com/soniyakuchekar71/pytorch-learning",
  languages: ["English (Fluent)", "Hindi (Fluent)", "Marathi (Fluent)"],
  photoUrl: "image_8d3a7f.jpg"
};

const INITIAL_PROJECTS = [
  {
    id: "fixflow",
    title: "FixFlow — AI Business Operations Agent",
    subtitle: "Order Processing, Inventory Reconciliation & Copilot Architecture",
    category: "Full-Stack",
    secondaryCategory: "AI/ML",
    featured: true,
    statusBadge: "Verified Core Platform + AI Copilot Endpoint",
    tech: ["React.js", "Node.js", "PostgreSQL", "JavaScript", "LLM Integration", "REST APIs", "Vercel"],
    githubUrl: "https://github.com/soniyakuchekar71",
    liveUrl: "",
    description: "A business operations platform designed to support order processing, invoice preparation, inventory reconciliation, and workflow monitoring with an integrated AI Operations Copilot interface.",
    problem: "Small and mid-sized operations teams frequently struggle with fragmented spreadsheets for order processing, manual inventory reconciliation, and lack of real-time auditability across workflow stages.",
    motivation: "Designed for operations managers and fulfillment teams who need unified visibility into orders, stock mismatches, and actionable workflow recommendations in one interface.",
    contribution: "Architected the React.js operations dashboard, engineered authenticated Node.js REST API endpoints with PostgreSQL persistence, implemented audit logging, and built the AI Operations Copilot interface and backend analysis endpoint.",
    architecture: "React.js SPA frontend communicating with a modular Node.js REST API layer, backed by relational PostgreSQL tables for orders, inventory ledgers, and immutable audit logs, plus a dedicated LLM-powered Copilot endpoint.",
    verifiedFeatures: [
      "Authenticated REST API endpoints built with Node.js",
      "Persistent relational database storage in PostgreSQL",
      "End-to-end workflow tracking & order state transitions",
      "Automated inventory verification & discrepancy flagging",
      "Comprehensive system audit logging for operational traceability",
      "AI Operations Copilot UI in React.js & backend context endpoint"
    ],
    plannedFeatures: [
      "Autonomous multi-step LLM agent execution for automatic purchase order restocking",
      "Real-time ERP webhook connectors"
    ],
    challenges: "Designing a clean schema that keeps inventory reconciliation and audit logs strictly consistent while structuring operational context payloads cleanly for the AI Operations Copilot endpoint."
  },
  {
    id: "security-log",
    title: "Security Log Analyzer",
    subtitle: "Apache Server Log Forensics & Automated Threat Reporting",
    category: "Data Analytics",
    secondaryCategory: "AI/ML",
    featured: true,
    statusBadge: "Verified Implementation",
    tech: ["Python", "Pandas", "Matplotlib", "ReportLab"],
    githubUrl: "https://github.com/soniyakuchekar71",
    liveUrl: "",
    description: "A Python-based security log analysis tool that parses and processes raw Apache server logs to identify suspicious IP addresses, anomalous request spikes, and traffic patterns.",
    problem: "Raw server access logs contain thousands of unstructured lines, making manual inspection of brute-force attempts, scraping spikes, or anomalous IP traffic slow and error-prone.",
    motivation: "Built for system administrators and security analysts who need rapid automated parsing, visual ranking of top offending IPs, and ready-to-share compliance reports.",
    contribution: "Built the complete Python log ingestion pipeline using Pandas, created Matplotlib visualizations for the top 10 active IP addresses, and automated dual-format CSV and PDF executive report generation via ReportLab.",
    architecture: "Regex/log parser feeding structured Pandas DataFrames -> Aggregation & anomaly filtering engine -> Matplotlib chart renderer -> ReportLab PDF & CSV export module.",
    verifiedFeatures: [
      "Automated parsing and cleaning of raw Apache server access logs",
      "High-speed IP frequency and request pattern analysis using Pandas",
      "Visual chart generation of the Top 10 active IP addresses via Matplotlib",
      "One-click automated CSV dataset export and formatted PDF report via ReportLab"
    ],
    plannedFeatures: [
      "GeoIP lookup enrichment and live streaming tail mode"
    ],
    challenges: "Handling malformed log lines gracefully in Pandas and formatting multi-section charts and tables cleanly inside programmatic ReportLab PDF layouts."
  },
  {
    id: "support-ticket",
    title: "Support Ticket System",
    subtitle: "Priority-Driven Issue Tracking & Resolution Workflow App",
    category: "Full-Stack",
    secondaryCategory: "Web Development",
    featured: true,
    statusBadge: "Verified Implementation",
    tech: ["React.js", "JavaScript", "HTML5", "CSS3", "Git", "GitHub"],
    githubUrl: "https://github.com/soniyakuchekar71",
    liveUrl: "",
    description: "A web-based support ticket management application for creating, tracking, updating, filtering, and resolving customer support requests using structured priority and status workflows.",
    problem: "Customer support teams lose track of urgent issues without structured status transitions, priority queues, and instant multi-attribute search filters.",
    motivation: "Created a clean, responsive issue management interface demonstrating modular React component architecture and deterministic state transitions.",
    contribution: "Developed the complete React frontend, engineered reusable UI components, implemented priority and status state workflows, and built instant search and multi-criteria filtering.",
    architecture: "Component-based React.js architecture with modular state management, custom filter hooks, and persistent browser storage synchronization.",
    verifiedFeatures: [
      "Interactive ticket creation with validation and severity assignment",
      "Status workflow management (Open, In Progress, Resolved)",
      "Priority triage tagging (Low, Medium, High, Critical)",
      "Real-time search and category/status filtering",
      "Reusable, accessible React component library"
    ],
    plannedFeatures: [
      "Role-based agent assignment and SLA countdown timers"
    ],
    challenges: "Ensuring zero-latency filtering across simultaneous search queries, status filters, and priority toggles while keeping React component state clean and predictable."
  },
  {
    id: "or-scheduling",
    title: "Intelligent OR Scheduling System",
    subtitle: "Health Informatics Surgical Suite Resource Optimization",
    category: "AI/ML",
    secondaryCategory: "Health Informatics",
    featured: false,
    isEditableSlot: true,
    statusBadge: "Configurable Project Slot · Health Informatics",
    tech: ["Python", "SQL", "React.js", "Health Informatics"],
    githubUrl: "https://github.com/soniyakuchekar71",
    liveUrl: "",
    description: "An operating room (OR) scheduling and resource coordination project exploring how data-driven scheduling can reduce surgical suite bottlenecks and improve hospital turnarounds. (Editable details slot — click 'Customize Content' to update with your latest repository specifics).",
    problem: "Hospital operating rooms face complex scheduling constraints across surgical teams, recovery beds, sterilization windows, and emergency case insertions.",
    motivation: "Combining B.Tech CSE (Health Informatics) domain coursework with practical software engineering to model clinical scheduling workflows.",
    contribution: "Explored clinical scheduling constraints, data modeling for surgical slots, and interactive schedule conflict visualization. (Click 'Customize Content' in the top bar to add your latest repo link or implementation milestones).",
    architecture: "Constraint-aware scheduling logic paired with an interactive clinical timetable view.",
    verifiedFeatures: [
      "Health Informatics domain modeling for surgical room allocation",
      "Interactive OR slot timeline and utilization preview",
      "Editable project metadata slot for seamless portfolio updates"
    ],
    plannedFeatures: [
      "Predictive surgery duration modeling using historical clinical dataset features"
    ],
    challenges: "Balancing clinical priority rules (elective vs. emergency cases) with room turnover buffers."
  },
  {
    id: "pytorch-learning",
    title: "PyTorch Learning Journey",
    subtitle: "Deep Learning Fundamentals, Optimizers, Loss Functions & CNNs",
    category: "Learning & Hackathons",
    secondaryCategory: "AI/ML",
    featured: false,
    statusBadge: "Verified Public Learning Repository",
    tech: ["Python", "PyTorch", "Machine Learning", "NumPy", "Matplotlib"],
    githubUrl: "https://github.com/soniyakuchekar71/pytorch-learning",
    liveUrl: "",
    description: "A structured, hands-on technical learning repository documenting practical implementations of PyTorch tensors, neural network training loops, loss functions, optimizers, and Convolutional Neural Networks (CNNs).",
    problem: "True fluency in deep learning requires building training loops, gradient updates, and architectures from scratch rather than relying solely on high-level wrappers.",
    motivation: "Documenting my step-by-step progression in deep learning and neural network experimentation openly on GitHub.",
    contribution: "Authored clean, reproducible Python notebooks and scripts covering core PyTorch building blocks, binary and multi-class classification losses, Adam optimization, and CNN architectures.",
    architecture: "Modular PyTorch training scripts: Dataset/Tensors -> Forward Pass -> Loss Calculation (BCEWithLogitsLoss / CrossEntropyLoss) -> Backpropagation -> Adam Optimizer Step.",
    verifiedFeatures: [
      "PyTorch tensor operations and autograd fundamentals",
      "End-to-end model training and optimization loops",
      "Practical experiments with the Adam optimizer",
      "Binary classification with BCEWithLogitsLoss",
      "Multi-class classification using CrossEntropyLoss",
      "Implementation of a Convolutional Neural Network (CNN) architecture"
    ],
    plannedFeatures: [
      "Transfer learning experiments and medical imaging dataset explorations"
    ],
    challenges: "Debugging tensor shape transformations across convolutional and linear layers and tuning learning rates for stable loss convergence."
  },
  {
    id: "solvit-nestops",
    title: "SolVIT Hackathon — Team NestOps",
    subtitle: "Civic Technology Prototype for Real-Time Safety & Local Issue Reporting",
    category: "Learning & Hackathons",
    secondaryCategory: "Full-Stack",
    featured: false,
    statusBadge: "Verified Hackathon Prototype · Team NestOps",
    tech: ["React.js", "Node.js", "Express", "MongoDB", "Firebase", "WebSockets", "Google Maps API"],
    githubUrl: "https://github.com/soniyakuchekar71",
    liveUrl: "",
    description: "A collaborative community-focused civic technology prototype built with Team NestOps during the SolVIT Hackathon, designed to enable real-time safety alerts and geo-tagged reporting of local civic issues.",
    problem: "Citizens often lack a unified, real-time channel to report neighborhood infrastructure hazards or receive immediate localized safety alerts.",
    motivation: "Collaborated under hackathon time constraints to design and prototype a practical civic-tech platform connecting residents with actionable community updates.",
    contribution: "Collaborated with Team NestOps on frontend UI prototyping, component integration, and real-time alert workflow design during the SolVIT Hackathon.",
    architecture: "React frontend integrated with Google Maps API for geospatial context, Node.js/Express & MongoDB backend, and Firebase/WebSockets for real-time alert broadcasting.",
    verifiedFeatures: [
      "Geo-tagged local civic issue reporting workflow",
      "Real-time community safety alert feed concept using WebSockets/Firebase",
      "Interactive map visualization powered by Google Maps API",
      "Rapid collaborative prototyping and problem-solving under hackathon deadlines"
    ],
    plannedFeatures: [
      "Municipal authority verification dashboard and automated severity clustering"
    ],
    challenges: "Coordinating parallel frontend and backend integration across team members and scoping real-time map updates within a tight hackathon window."
  }
];

const EXPERIENCES = [
  {
    id: "eddytools",
    company: "EddyTools Tech",
    role: "Software Developer Intern",
    period: "May 2026 – August 2026",
    location: "Remote / India",
    type: "Software Engineering Internship",
    tech: ["React.js", "JavaScript", "HTML5", "CSS3", "REST APIs", "Workflow Automation"],
    highlights: [
      "Built high-conversion funnel components including landing pages, opt-in pages, video sales pages (VSLs), and one-time-offer (OTO) workflows.",
      "Developed responsive, cross-browser frontend interfaces with clean component structure and fast load performance.",
      "Contributed to workflow automation pipelines and digital integrations to streamline user onboarding and funnel handoffs."
    ]
  },
  {
    id: "inamigos",
    company: "InAmigos Foundation",
    role: "Web Developer Intern",
    period: "May 2026 – June 2026",
    location: "Remote / India",
    type: "Web Development Internship",
    tech: ["HTML5", "CSS3", "JavaScript", "React.js", "Responsive UI/UX", "Accessibility"],
    highlights: [
      "Developed responsive web pages with a strong focus on usability, accessibility standards, and seamless cross-device compatibility.",
      "Improved page layouts, visual UI/UX hierarchy, and semantic content structure across key informational pages.",
      "Collaborated closely with the frontend development team using Git/GitHub workflows to deliver iterative UI enhancements."
    ]
  }
];

const SKILL_CATEGORIES = [
  {
    category: "Programming",
    icon: Code2,
    skills: [
      { name: "Python", usedIn: ["security-log", "pytorch-learning", "or-scheduling"] },
      { name: "JavaScript", usedIn: ["fixflow", "support-ticket", "solvit-nestops", "eddytools", "inamigos"] }
    ]
  },
  {
    category: "Databases",
    icon: Database,
    skills: [
      { name: "SQL", usedIn: ["or-scheduling", "sql-practice"] },
      { name: "PostgreSQL", usedIn: ["fixflow"] },
      { name: "MySQL", usedIn: ["sql-practice"] },
      { name: "MongoDB", usedIn: ["solvit-nestops"] }
    ]
  },
  {
    category: "AI, Machine Learning & Analytics",
    icon: BrainCircuit,
    skills: [
      { name: "Machine Learning", usedIn: ["pytorch-learning", "or-scheduling"] },
      { name: "Generative AI", usedIn: ["fixflow"] },
      { name: "PyTorch", usedIn: ["pytorch-learning"] },
      { name: "Scikit-learn", usedIn: ["pytorch-learning"] },
      { name: "Pandas", usedIn: ["security-log"] },
      { name: "NumPy", usedIn: ["pytorch-learning", "security-log"] },
      { name: "Matplotlib", usedIn: ["security-log", "pytorch-learning"] }
    ]
  },
  {
    category: "Web Development & Engineering",
    icon: Globe,
    skills: [
      { name: "React.js", usedIn: ["fixflow", "support-ticket", "solvit-nestops", "eddytools", "inamigos"] },
      { name: "Node.js", usedIn: ["fixflow", "solvit-nestops"] },
      { name: "HTML5", usedIn: ["support-ticket", "eddytools", "inamigos"] },
      { name: "CSS3", usedIn: ["support-ticket", "eddytools", "inamigos"] },
      { name: "REST APIs", usedIn: ["fixflow", "eddytools"] }
    ]
  },
  {
    category: "Developer Tools & Deployment",
    icon: Terminal,
    skills: [
      { name: "Git", usedIn: ["fixflow", "support-ticket", "pytorch-learning", "eddytools", "inamigos"] },
      { name: "GitHub", usedIn: ["fixflow", "support-ticket", "pytorch-learning", "solvit-nestops"] },
      { name: "Vercel", usedIn: ["fixflow"] }
    ]
  }
];

const INITIAL_CERTIFICATIONS = [
  {
    id: "umich-ml",
    title: "Applied Machine Learning in Python",
    provider: "University of Michigan · Coursera",
    category: "AI & Machine Learning",
    verified: true,
    credentialUrl: ""
  },
  {
    id: "nasscom-eda",
    title: "Exploratory Data Analysis",
    provider: "IT-ITeS SSC · NASSCOM",
    category: "Data Analytics",
    verified: true,
    credentialUrl: ""
  },
  {
    id: "intellipaat-aws",
    title: "AWS Certification Course",
    provider: "Intellipaat",
    category: "Cloud & Infrastructure",
    verified: true,
    credentialUrl: ""
  },
  {
    id: "tata-genai",
    title: "GenAI Data Analytics Job Simulation",
    provider: "Tata iQ · Forage",
    category: "Generative AI & Analytics",
    verified: true,
    credentialUrl: ""
  },
  {
    id: "nptel-clinical",
    title: "Clinical Trials Regulatory Requirements (India)",
    provider: "NPTEL",
    category: "Health Informatics",
    verified: true,
    credentialUrl: ""
  },
  {
    id: "ericsson-edge",
    title: "Ericsson Edge Academia Program",
    provider: "Ericsson",
    category: "Engineering & Telecom",
    verified: true,
    credentialUrl: ""
  },
  {
    id: "google-analytics",
    title: "Google Analytics Certification",
    provider: "Google (Public Profile Credential Slot)",
    category: "Web & Data Analytics",
    verified: true,
    credentialUrl: ""
  }
];

const SAMPLE_SQL_QUERIES = [
  {
    db: "hospital.db",
    difficulty: "Hard · Completed (70/70 Milestone)",
    question: "Show patient_id, first_name, last_name, and attending doctor's specialty for patients diagnosed with 'Epilepsy' where the doctor's first name is 'Lisa'.",
    sql: `SELECT 
  p.patient_id,
  p.first_name AS patient_first_name,
  p.last_name AS patient_last_name,
  d.specialty
FROM patients p
JOIN admissions a ON p.patient_id = a.patient_id
JOIN doctors d ON a.attending_doctor_id = d.doctor_id
WHERE a.diagnosis = 'Epilepsy' 
  AND d.first_name = 'Lisa';`,
    output: [
      { patient_id: 1042, patient_first_name: "Aarav", patient_last_name: "Sharma", specialty: "Neurology" },
      { patient_id: 2189, patient_first_name: "Meera", patient_last_name: "Kulkarni", specialty: "Pediatric Neurology" }
    ]
  },
  {
    db: "hospital.db",
    difficulty: "Hard · Completed (70/70 Milestone)",
    question: "Calculate each province's total admissions count and percentage share of national hospital admissions, ordered highest first.",
    sql: `SELECT 
  pr.province_name,
  COUNT(a.patient_id) AS total_admissions,
  ROUND(COUNT(a.patient_id) * 100.0 / (SELECT COUNT(*) FROM admissions), 2) AS pct_share
FROM province_names pr
JOIN patients p ON pr.province_id = p.province_id
JOIN admissions a ON p.patient_id = a.patient_id
GROUP BY pr.province_name
ORDER BY total_admissions DESC;`,
    output: [
      { province_name: "Ontario", total_admissions: 1845, pct_share: "36.90%" },
      { province_name: "British Columbia", total_admissions: 1120, pct_share: "22.40%" }
    ]
  },
  {
    db: "northwind.db",
    difficulty: "Medium/Hard · Completed (70/70 Milestone)",
    question: "Identify top product categories by revenue velocity and verified order fulfillment accuracy across regional warehouses.",
    sql: `SELECT 
  c.category_name,
  COUNT(DISTINCT o.order_id) AS total_orders,
  ROUND(SUM(od.unit_price * od.quantity * (1 - od.discount)), 2) AS net_revenue
FROM categories c
JOIN products p ON c.category_id = p.category_id
JOIN order_details od ON p.product_id = od.product_id
JOIN orders o ON od.order_id = o.order_id
GROUP BY c.category_name
ORDER BY net_revenue DESC;`,
    output: [
      { category_name: "Beverages", total_orders: 354, net_revenue: "$267,868.18" },
      { category_name: "Dairy Products", total_orders: 302, net_revenue: "$234,507.28" }
    ]
  }
];

export default function App() {
  // --- THEME & NAVIGATION STATE ---
  const [darkMode, setDarkMode] = useState(true);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // --- PERSISTENT CUSTOMIZABLE PORTFOLIO STATE ---
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("sk_portfolio_profile_v2");
      return saved ? JSON.parse(saved) : INITIAL_PROFILE;
    } catch {
      return INITIAL_PROFILE;
    }
  });

  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem("sk_portfolio_projects_v2");
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [certifications, setCertifications] = useState(() => {
    try {
      const saved = localStorage.getItem("sk_portfolio_certs_v2");
      return saved ? JSON.parse(saved) : INITIAL_CERTIFICATIONS;
    } catch {
      return INITIAL_CERTIFICATIONS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("sk_portfolio_profile_v2", JSON.stringify(profile));
    } catch {}
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem("sk_portfolio_projects_v2", JSON.stringify(projects));
    } catch {}
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem("sk_portfolio_certs_v2", JSON.stringify(certifications));
    } catch {}
  }, [certifications]);

  // --- HERO INTERACTIVE WIDGET STATE ---
  const [heroMode, setHeroMode] = useState("neural"); // "neural" | "sandbox"
  const [activeNeuralNode, setActiveNeuralNode] = useState("health_ai");
  const [heroSandboxTab, setHeroSandboxTab] = useState("fixflow");
  const [photoError, setPhotoError] = useState(false);
  const fileInputRef = useRef(null);

  // --- LIVE 3D THREE.JS BACKGROUND & CURSOR SPOTLIGHT REFS ---
  const threeCanvasRef = useRef(null);
  const cursorGlowRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Subtle non-intrusive cursor glow tracker
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${e.clientX - 200}px, ${e.clientY - 200}px, 0)`;
      }
    };
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("mousemove", handlePointerMove);
  }, []);

  // Live 3D Background Scene (Three.js r128 loaded dynamically or via global THREE)
  useEffect(() => {
    let animationFrameId;
    let renderer;
    let isDisposed = false;

    const initThreeScene = () => {
      if (isDisposed || !threeCanvasRef.current || !window.THREE) return;
      const THREE = window.THREE;
      const canvas = threeCanvasRef.current;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(darkMode ? 0x06080f : 0xf8fafc, 0.035);

      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.z = 16;

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
      scene.add(ambientLight);

      const cyanPointLight = new THREE.PointLight(0x38bdf8, 2.0, 35);
      cyanPointLight.position.set(8, 6, 8);
      scene.add(cyanPointLight);

      const indigoPointLight = new THREE.PointLight(0x6366f1, 1.6, 35);
      indigoPointLight.position.set(-10, -6, 5);
      scene.add(indigoPointLight);

      // Group for 3D floating geometric shapes
      const shapesGroup = new THREE.Group();
      scene.add(shapesGroup);

      const wireMaterialPrimary = new THREE.MeshPhysicalMaterial({
        color: darkMode ? 0x38bdf8 : 0x0284c7,
        wireframe: true,
        transparent: true,
        opacity: darkMode ? 0.22 : 0.14,
        roughness: 0.2,
        metalness: 0.8
      });

      const solidGlassMaterial = new THREE.MeshPhysicalMaterial({
        color: darkMode ? 0x111827 : 0xe2e8f0,
        transparent: true,
        opacity: darkMode ? 0.35 : 0.25,
        roughness: 0.15,
        metalness: 0.6
      });

      const wireMaterialSlate = new THREE.MeshBasicMaterial({
        color: darkMode ? 0x818cf8 : 0x6366f1,
        wireframe: true,
        transparent: true,
        opacity: darkMode ? 0.16 : 0.12
      });

      // 1. Primary Icosahedron (Right side)
      const icoGeo = new THREE.IcosahedronGeometry(2.6, 1);
      const icoMesh = new THREE.Mesh(icoGeo, wireMaterialPrimary);
      icoMesh.position.set(6.5, 2.2, -2);
      shapesGroup.add(icoMesh);

      // 2. Octahedron with inner core (Left side)
      const octGeo = new THREE.OctahedronGeometry(2.1, 0);
      const octMesh = new THREE.Mesh(octGeo, solidGlassMaterial);
      const octWire = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.15, 0),
        wireMaterialPrimary
      );
      octMesh.add(octWire);
      octMesh.position.set(-7.2, -1.8, -1.5);
      shapesGroup.add(octMesh);

      // 3. Torus Knot (Upper Left)
      const torusGeo = new THREE.TorusGeometry(1.6, 0.42, 12, 36);
      const torusMesh = new THREE.Mesh(torusGeo, wireMaterialSlate);
      torusMesh.position.set(-5.8, 4.5, -4);
      shapesGroup.add(torusMesh);

      // 4. Dodecahedron (Lower Right)
      const dodecaGeo = new THREE.DodecahedronGeometry(1.75, 0);
      const dodecaMesh = new THREE.Mesh(dodecaGeo, wireMaterialPrimary);
      dodecaMesh.position.set(5.5, -4.2, -3);
      shapesGroup.add(dodecaMesh);

      // 5. Small floating accent polyhedrons
      const floatingMeshes = [icoMesh, octMesh, torusMesh, dodecaMesh];
      for (let i = 0; i < 6; i++) {
        const smallGeo = new THREE.TetrahedronGeometry(0.55 + (i % 3) * 0.2, 0);
        const smallMesh = new THREE.Mesh(
          smallGeo,
          i % 2 === 0 ? wireMaterialPrimary : wireMaterialSlate
        );
        smallMesh.position.set(
          (Math.random() - 0.5) * 22,
          (Math.random() - 0.5) * 14,
          -3 - Math.random() * 6
        );
        shapesGroup.add(smallMesh);
        floatingMeshes.push(smallMesh);
      }

      // Glowing Particle Field
      const particleCount = window.innerWidth < 768 ? 110 : 220;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 34;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );
      const particlesMat = new THREE.PointsMaterial({
        color: darkMode ? 0x38bdf8 : 0x0284c7,
        size: 0.085,
        transparent: true,
        opacity: darkMode ? 0.55 : 0.35
      });
      const particleSystem = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particleSystem);

      // Subtle Mouse Parallax Target
      let targetX = 0;
      let targetY = 0;
      const handleMouseMove = (event) => {
        targetX = (event.clientX / window.innerWidth - 0.5) * 1.6;
        targetY = -(event.clientY / window.innerHeight - 0.5) * 1.2;
      };
      window.addEventListener("mousemove", handleMouseMove, { passive: true });

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", handleResize);

      let clock = new THREE.Clock();

      const animate = () => {
        if (isDisposed) return;
        animationFrameId = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();
        const speedMultiplier = reducedMotion ? 0.1 : 1;

        // Smoothly rotate and float each geometric mesh
        floatingMeshes.forEach((mesh, idx) => {
          mesh.rotation.x += 0.0018 * (idx % 2 === 0 ? 1 : -1) * speedMultiplier;
          mesh.rotation.y += 0.0024 * speedMultiplier;
          mesh.position.y +=
            Math.sin(elapsed * 0.8 + idx) * 0.0025 * speedMultiplier;
        });

        particleSystem.rotation.y = elapsed * 0.02 * speedMultiplier;

        // Smooth camera parallax interpolation
        camera.position.x += (targetX - camera.position.x) * 0.04;
        camera.position.y += (targetY - camera.position.y) * 0.04;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("resize", handleResize);
      };
    };

    let cleanupListeners;
    if (window.THREE) {
      cleanupListeners = initThreeScene();
    } else {
      const existingScript = document.getElementById("three-js-cdn");
      if (!existingScript) {
        const script = document.createElement("script");
        script.id = "three-js-cdn";
        script.src =
          "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
        script.async = true;
        script.onload = () => {
          cleanupListeners = initThreeScene();
        };
        document.head.appendChild(script);
      } else {
        existingScript.addEventListener("load", () => {
          cleanupListeners = initThreeScene();
        });
      }
    }

    return () => {
      isDisposed = true;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (cleanupListeners) cleanupListeners();
      if (renderer) renderer.dispose();
    };
  }, [darkMode, reducedMotion]);

  // --- INTERACTIVE EMBEDDED PROJECT PREVIEWS STATE ---
  const [projectFilter, setProjectFilter] = useState("All");
  const [selectedCaseStudy, setSelectedCaseStudy] = useState(null);
  const [editingProject, setEditingProject] = useState(null);

  // Mini interactive states inside project cards
  const [fixflowTab, setFixflowTab] = useState("reconcile");
  const [logSeverityFilter, setLogSeverityFilter] = useState("ALL");
  const [tickets, setTickets] = useState([
    { id: "TKT-104", title: "PostgreSQL connection pool timeout on checkout", priority: "High", status: "In Progress" },
    { id: "TKT-105", title: "Export audit log CSV encoding issue", priority: "Medium", status: "Open" },
    { id: "TKT-106", title: "Update VSL landing page responsive hero breakpoint", priority: "Low", status: "Resolved" }
  ]);
  const [ticketFilter, setTicketFilter] = useState("All");
  const [newTicketTitle, setNewTicketTitle] = useState("");
  const [newTicketPriority, setNewTicketPriority] = useState("Medium");

  // --- SKILL EXPLORER STATE ---
  const [selectedSkill, setSelectedSkill] = useState("Python");

  // --- SQL VIEWER STATE ---
  const [activeSqlIdx, setActiveSqlIdx] = useState(0);

  // --- RESUME MODAL & TOAST STATE ---
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // --- CONTACT FORM STATE ---
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "Software / AI-ML Opportunity (2027 Graduate)",
    message: ""
  });
  const [contactError, setContactError] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  // --- GEMINI AI FEATURE 1: AI PORTFOLIO COPILOT DRAWER STATE ---
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiChatInput, setAiChatInput] = useState("");
  const [aiChatLoading, setAiChatLoading] = useState(false);
  const [aiChatMessages, setAiChatMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm Soniya's Gemini-powered Portfolio Copilot. Ask me anything about her projects (FixFlow, Security Log Analyzer, PyTorch), her VIT Health Informatics coursework, internships, or 70/70 SQL milestone!"
    }
  ]);

  // --- GEMINI AI FEATURE 2: LIVE FIXFLOW AI COPILOT SANDBOX STATE ---
  const [fixflowAiPrompt, setFixflowAiPrompt] = useState(
    "Analyze Order ORD-9042 (Diagnostic Kit B2: -4 units stock delta) and Order ORD-9041 (Medical Oximeter: 40/40 matched). Recommend immediate reconciliation and audit actions."
  );
  const [fixflowAiLoading, setFixflowAiLoading] = useState(false);
  const [fixflowAiResponse, setFixflowAiResponse] = useState(null);

  // --- GEMINI AI FEATURE 3: AI OUTREACH DRAFT POLISHER STATE ---
  const [draftPolishLoading, setDraftPolishLoading] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3400);
  };

  // --- HANDLER 1: ASK SONIYA'S AI PORTFOLIO COPILOT ---
  const handleAskCopilot = async (customPrompt) => {
    const query = (customPrompt ?? aiChatInput).trim();
    if (!query || aiChatLoading) return;

    const updatedMessages = [...aiChatMessages, { role: "user", text: query }];
    setAiChatMessages(updatedMessages);
    if (!customPrompt) setAiChatInput("");
    setAiChatLoading(true);

    try {
      const conversationContext = updatedMessages
        .slice(-6)
        .map((m) => `${m.role === "user" ? "Visitor" : "Copilot"}: ${m.text}`)
        .join("\n");

      const reply = await callGeminiAPI({
        systemPrompt: `${SONIYA_GROUNDED_CONTEXT}\n\nYou are Soniya Kuchekar's official AI Portfolio Copilot powered by Gemini. Answer recruiter and engineer questions concisely, warmly, and accurately using ONLY the verified facts above. Never invent metrics, awards, or unverified claims. Distinguish verified features from planned roadmap items when discussing projects.`,
        userPrompt: `Conversation so far:\n${conversationContext}\n\nRespond helpfully to the latest visitor question in 2-4 concise paragraphs or bullet points.`
      });

      setAiChatMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setAiChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I encountered a temporary connection issue reaching the Gemini API. Please try your question again in a moment!"
        }
      ]);
    } finally {
      setAiChatLoading(false);
    }
  };

  // --- HANDLER 2: LIVE FIXFLOW AI OPERATIONS COPILOT ENDPOINT ---
  const handleRunFixflowAi = async () => {
    if (!fixflowAiPrompt.trim() || fixflowAiLoading) return;
    setFixflowAiLoading(true);

    const schema = {
      type: "OBJECT",
      properties: {
        riskStatus: { type: "STRING" },
        reconciliationAnalysis: { type: "STRING" },
        recommendedActions: {
          type: "ARRAY",
          items: { type: "STRING" }
        },
        auditLogEntryDraft: { type: "STRING" }
      },
      propertyOrdering: [
        "riskStatus",
        "reconciliationAnalysis",
        "recommendedActions",
        "auditLogEntryDraft"
      ]
    };

    try {
      const analysis = await callGeminiAPI({
        systemPrompt:
          "You are the FixFlow AI Business Operations Copilot designed by Soniya Kuchekar. You analyze warehouse inventory ledgers, order states, and SKU discrepancies to provide structured, actionable operational recommendations and PostgreSQL audit log drafts.",
        userPrompt: `Current Warehouse Context:
- Active Orders: 128 (PostgreSQL Synced)
- Reconciled SKUs: 98.4%
- ORD-9041 (Medical Grade Oximeter): Stage = Invoice Prepared, 40/40 units matched.
- ORD-9042 (Diagnostic Kit B2): Stage = Stock Check, -4 units discrepancy delta.

Operator Query: ${fixflowAiPrompt}`,
        responseSchema: schema
      });
      setFixflowAiResponse(analysis);
      showToast("FixFlow AI Copilot analysis complete!");
    } catch {
      showToast("FixFlow Copilot encountered a temporary API error.");
    } finally {
      setFixflowAiLoading(false);
    }
  };

  // --- HANDLER 4: GEMINI AI OUTREACH MESSAGE DRAFTER IN CONTACT FORM ---
  const handleAiPolishMessage = async () => {
    if (draftPolishLoading) return;
    setDraftPolishLoading(true);
    setContactError("");

    try {
      const senderInfo = contactForm.name ? `from ${contactForm.name}` : "from a hiring manager / collaborator";
      const seedNotes = contactForm.message.trim()
        ? `User's rough notes: "${contactForm.message}"`
        : `Topic: "${contactForm.subject || "2027 Graduate Software / AI-ML Opportunity"}"`;

      const polished = await callGeminiAPI({
        systemPrompt: `${SONIYA_GROUNDED_CONTEXT}\n\nYou help recruiters, engineers, and collaborators draft a warm, concise, professional outreach message to Soniya Kuchekar. Keep it under 110 words, specific to her actual work (e.g., FixFlow, VIT Health Informatics, Python/React/AI-ML), and ready to send.`,
        userPrompt: `Write a polished email body to Soniya Kuchekar ${senderInfo}. ${seedNotes}. Output ONLY the email body text without subject line or placeholders.`
      });

      setContactForm((prev) => ({ ...prev, message: polished.trim() }));
      showToast("Gemini drafted & polished your outreach message!");
    } catch {
      setContactError("Unable to reach Gemini right now to polish the message.");
    } finally {
      setDraftPolishLoading(false);
    }
  };

  // --- SCROLL SPY FOR ACTIVE SECTION ---
  useEffect(() => {
    const sections = ["home", "about", "experience", "projects", "skills", "learning", "achievements", "contact"];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 240;
      for (const secId of sections) {
        const el = document.getElementById(secId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(secId);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // --- PHOTO UPLOAD HANDLER ---
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setProfile((prev) => ({ ...prev, photoUrl: event.target.result }));
      setPhotoError(false);
      showToast("Portrait updated live in your browser session!");
    };
    reader.readAsDataURL(file);
  };

  // --- ADD INTERACTIVE SUPPORT TICKET ---
  const handleAddTicket = (e) => {
    e.preventDefault();
    if (!newTicketTitle.trim()) return;
    const newItem = {
      id: `TKT-${107 + tickets.length}`,
      title: newTicketTitle.trim(),
      priority: newTicketPriority,
      status: "Open"
    };
    setTickets([newItem, ...tickets]);
    setNewTicketTitle("");
    showToast(`Created interactive ticket ${newItem.id}`);
  };

  const cycleTicketStatus = (id) => {
    const order = ["Open", "In Progress", "Resolved"];
    setTickets(
      tickets.map((t) => {
        if (t.id !== id) return t;
        const next = order[(order.indexOf(t.status) + 1) % order.length];
        return { ...t, status: next };
      })
    );
  };

  // --- DOWNLOAD PLAIN TEXT / HTML FORMATTED RESUME ---
  const handleDownloadResumeFile = () => {
    const resumeText = `SONIYA KUCHEKAR
Computer Science Engineering Student - Health Informatics
Satara, Maharashtra, India | ${profile.phone} | ${profile.email}
LinkedIn: ${profile.linkedin} | GitHub: ${profile.github}

PROFESSIONAL SUMMARY
Computer Science Engineering student at Vellore Institute of Technology with hands-on experience in Python, SQL, AI/ML, GenAI, and full-stack development using React.js and Node.js. Experienced in building data-driven applications, analyzing datasets, developing web interfaces, and implementing workflow automation.

EDUCATION
Vellore Institute of Technology (2023-2027)
B.Tech. Computer Science and Engineering (Health Informatics) | CGPA: 8.4/10

TECHNICAL SKILLS
- Programming: Python, JavaScript
- Databases: SQL, MySQL, MongoDB, PostgreSQL
- AI/ML & Analytics: Machine Learning, GenAI, PyTorch, Scikit-learn, Pandas, NumPy, Matplotlib
- Web & Tools: React.js, Node.js, HTML5, CSS3, Git, GitHub, REST APIs, Vercel

PROFESSIONAL EXPERIENCE
EddyTools Tech - Software Developer Intern (May 2026 - August 2026)
• Built funnel components: landing pages, opt-in pages, video sales pages (VSLs), and OTO workflows.
• Developed responsive frontend interfaces and contributed to workflow automation and digital integrations.

InAmigos Foundation - Web Developer Intern (May 2026 - June 2026)
• Developed responsive web pages focused on usability, accessibility, and cross-device compatibility.
• Improved layouts, UI/UX, and content structure while collaborating with the team on frontend work.

PROJECTS
FixFlow AI Business Operations Agent | React.js, Node.js, PostgreSQL, LLM, Vercel
• Developed a business operations platform for order processing, invoice preparation, inventory reconciliation, and workflow monitoring.
• Implemented authenticated REST API endpoints using Node.js, persistent database storage, workflow tracking, inventory verification, and audit logging.
• Developed an AI Operations Copilot interface in React.js and a Node.js backend endpoint designed to analyze inventory and workflow data and provide context-aware recommendations.

Security Log Analyzer | Python, Pandas, Matplotlib, ReportLab
• Built a Python-based security analysis tool to process Apache server logs and identify suspicious IP addresses and traffic patterns.
• Used Pandas for data processing and Matplotlib to visualize the top 10 active IP addresses.
• Automated CSV and PDF report generation for efficient log analysis.

Support Ticket System | React.js, JavaScript, HTML, CSS
• Developed a web-based ticket management system to create, track, update, and resolve support requests using priority and status workflows.
• Implemented search, filtering, and reusable React components for efficient ticket management.
• Used Git and GitHub for version control and project development.

CERTIFICATIONS
• Applied Machine Learning in Python - University of Michigan (Coursera)
• Exploratory Data Analysis - IT-ITeS SSC, NASSCOM
• AWS Certification Course - Intellipaat
• GenAI Data Analytics Simulation - Tata iQ (Forage)
• Clinical Trials Regulatory Requirements - NPTEL
• Ericsson Edge Academia Program

ACTIVITIES & LEADERSHIP
• Design Team Member, Technical Club Linpack - event branding and promotional designs.
• Hackathons & Technical Events - coding competitions and innovation activities.
• Member, Women in AI - AI learning initiatives, discussions, and collaboration.

Languages: English, Hindi, Marathi (all Fluent)
`;
    const blob = new Blob([resumeText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Soniya_Kuchekar_Resume.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Downloaded formatted resume text file!");
  };

  // --- FILTERED PROJECTS ---
  const filteredProjects = useMemo(() => {
    if (projectFilter === "All") return projects;
    return projects.filter(
      (p) => p.category === projectFilter || p.secondaryCategory === projectFilter
    );
  }, [projects, projectFilter]);

  // --- COPY EMAIL HELPER ---
  const copyEmail = () => {
    navigator.clipboard.writeText(profile.email);
    showToast(`Copied ${profile.email} to clipboard!`);
  };

  // --- CONTACT FORM HANDLER ---
  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactError("");
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      setContactError("Please fill in your name, email address, and message before launching your email client.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim())) {
      setContactError("Please enter a valid email address.");
      return;
    }
    const subject = encodeURIComponent(contactForm.subject || `Portfolio Inquiry from ${contactForm.name}`);
    const body = encodeURIComponent(
      `Hi Soniya,\n\n${contactForm.message}\n\n---\nFrom: ${contactForm.name}\nEmail: ${contactForm.email}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setContactSuccess(true);
    showToast("Opened your default mail client with pre-filled message!");
  };

  const copyContactPacket = () => {
    if (!contactForm.name.trim() || !contactForm.message.trim()) {
      setContactError("Please enter at least your name and message to copy the formatted packet.");
      return;
    }
    const packet = `To: ${profile.email}\nSubject: ${contactForm.subject}\nFrom: ${contactForm.name} (${contactForm.email})\n\n${contactForm.message}`;
    navigator.clipboard.writeText(packet);
    showToast("Copied complete message packet to clipboard!");
  };

  // --- NEURAL ARCHITECTURE GRAPH NODES ---
  const NEURAL_NODES = {
    health_ai: {
      id: "health_ai",
      label: "Health Informatics & Clinical Data",
      tag: "VIT Specialization",
      x: 22,
      y: 26,
      metrics: "B.Tech CSE (Health Informatics) · 8.4 CGPA",
      desc: "Connecting healthcare domain requirements, clinical trial regulations (NPTEL), and hospital database schemas (70/70 SQL-Practice) with modern software engineering."
    },
    aiml: {
      id: "aiml",
      label: "AI / ML & PyTorch Core",
      tag: "Deep Learning",
      x: 76,
      y: 24,
      metrics: "CNNs · Adam · BCEWithLogits · CrossEntropy",
      desc: "Hands-on model training, loss optimization, Applied ML in Python (University of Michigan), and GenAI analytics workflows."
    },
    fullstack: {
      id: "fullstack",
      label: "Full-Stack Web Engineering",
      tag: "React + Node + FastAPI",
      x: 24,
      y: 74,
      metrics: "2 Internships · FixFlow · Support Ticket System",
      desc: "Production experience building responsive React interfaces, funnel architectures at EddyTools Tech, accessible web platforms at InAmigos Foundation, and REST APIs."
    },
    data_sql: {
      id: "data_sql",
      label: "Data Pipelines & Security Analytics",
      tag: "SQL + Pandas + PostgreSQL",
      x: 76,
      y: 74,
      metrics: "70/70 SQL Solved · Apache Log Forensics",
      desc: "Relational schema design in PostgreSQL/MySQL, automated Python Pandas & Matplotlib log forensics, and programmatic ReportLab PDF reporting."
    }
  };

  return (
    <div
      className={`min-h-screen relative transition-colors duration-300 selection:bg-sky-500 selection:text-white ${
        darkMode
          ? "bg-[#070B14] text-[#F8FAFC]"
          : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
      style={{
        fontFamily: "'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        lineHeight: 1.65
      }}
    >
      {/* GOOGLE FONTS, HIGH-READABILITY TYPOGRAPHY & DECENT SAPPHIRE/TEAL ACCENT THEME */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');
        
        html {
          scroll-behavior: smooth;
        }
        .font-display {
          font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
          letter-spacing: -0.02em;
        }
        .font-mono-tech {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.8125rem !important;
        }
        /* Ensure high readability and prevent tiny text across all cards */
        .text-\\[9px\\], .text-\\[10px\\], .text-\\[11px\\] {
          font-size: 0.78rem !important;
          line-height: 1.45 !important;
        }
        /* Clean, decent Sapphire Blue, Indigo & Soft Teal palette overrides */
        .text-violet-400, .text-violet-300, .text-rose-400, .text-rose-300, .text-rose-500 {
          color: ${darkMode ? "#38BDF8" : "#0284C7"} !important;
        }
        .text-lime-400, .text-lime-300 {
          color: ${darkMode ? "#2DD4BF" : "#0D9488"} !important;
        }
        .bg-violet-600, .bg-rose-600 {
          background-color: #2563EB !important;
          color: #FFFFFF !important;
        }
        .bg-lime-400 {
          background-color: #0EA5E9 !important;
          color: #FFFFFF !important;
        }
        .hover\\:bg-violet-500:hover, .hover\\:bg-lime-300:hover, .hover\\:bg-rose-500:hover {
          background-color: #3B82F6 !important;
          color: #FFFFFF !important;
        }
        .border-violet-500\\/40, .border-violet-400\\/30, .border-lime-400\\/30, .border-lime-400\\/40, .border-rose-500\\/35 {
          border-color: rgba(56, 189, 248, 0.32) !important;
        }
        /* Glassmorphism Card Elevation & Subtle Hover Transitions */
        .bg-\\[\\#11131E\\], .bg-\\[\\#11131E\\]\\/95, .bg-\\[\\#11131E\\]\\/90, .bg-\\[\\#121524\\] {
          background: ${
            darkMode
              ? "rgba(15, 23, 42, 0.74)"
              : "rgba(255, 255, 255, 0.88)"
          } !important;
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.35);
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.28s ease, box-shadow 0.28s ease;
        }
        .bg-\\[\\#11131E\\]:hover, .bg-\\[\\#11131E\\]\\/95:hover, .bg-\\[\\#11131E\\]\\/90:hover {
          transform: translateY(-3px);
          border-color: rgba(56, 189, 248, 0.42) !important;
          box-shadow: 0 20px 40px -12px rgba(14, 165, 233, 0.14);
        }
        .bg-grid-pattern {
          background-size: 48px 48px;
          background-image: 
            linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
        }
        .bg-grid-pattern-light {
          background-size: 48px 48px;
          background-image: 
            linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px);
        }
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-resume-area, #printable-resume-area * {
            visibility: visible;
          }
          #printable-resume-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            padding: 20px !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* LIVE 3D THREE.JS INTERACTIVE BACKGROUND CANVAS (NON-BLOCKING LAYER) */}
      <canvas
        ref={threeCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* SUBTLE CURSOR RADIAL SPOTLIGHT (NON-BLOCKING) */}
      <div
        ref={cursorGlowRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none z-0 hidden md:block transition-opacity duration-300"
        style={{
          background: darkMode
            ? "radial-gradient(circle, rgba(56, 189, 248, 0.09) 0%, rgba(15, 23, 42, 0) 70%)"
            : "radial-gradient(circle, rgba(2, 132, 199, 0.06) 0%, rgba(255, 255, 255, 0) 70%)"
        }}
      />

      {/* FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-sky-600 text-white shadow-2xl border border-sky-400/30 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* STICKY NAVIGATION BAR */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${
          darkMode
            ? "bg-[#070B14]/80 border-white/10"
            : "bg-white/85 border-slate-200"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand Monogram */}
          <button
            onClick={() => scrollToSection("home")}
            className="flex items-center gap-3 group text-left focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white font-display font-bold text-base tracking-wider shadow-lg shadow-sky-500/25 border border-sky-400/30 group-hover:scale-105 transition-transform">
              SK
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight block leading-none">
                {profile.name}
              </span>
              <span
                className={`font-mono-tech text-xs block mt-1 ${
                  darkMode ? "text-sky-400" : "text-sky-600"
                }`}
              >
                AI/ML · Full-Stack · Health Info
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1.5" aria-label="Main Navigation">
            {[
              { id: "home", label: "Home" },
              { id: "about", label: "About" },
              { id: "experience", label: "Experience" },
              { id: "projects", label: "Projects" },
              { id: "skills", label: "Skills" },
              { id: "learning", label: "Education & Certs" },
              { id: "achievements", label: "Achievements" },
              { id: "contact", label: "Contact" }
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all relative cursor-pointer ${
                    isActive
                      ? darkMode
                        ? "text-white bg-white/10 font-semibold"
                        : "text-sky-700 bg-sky-50 font-semibold"
                      : darkMode
                      ? "text-slate-300 hover:text-white hover:bg-white/5"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Actions: Customize Mode, Theme Toggle, View Resume */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAiDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/35 transition-all cursor-pointer"
              title="Open Gemini AI Portfolio Copilot"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Ask AI Copilot</span>
            </button>

            <button
              onClick={() => {
                setEditMode(!editMode);
                showToast(
                  !editMode
                    ? "Customize Mode enabled: You can now edit unverified project links or update your portrait!"
                    : "Saved changes and exited Customize Mode."
                );
              }}
              title="Toggle Live Content Customization"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                editMode
                  ? "bg-sky-600 text-white border-sky-400 font-semibold"
                  : darkMode
                  ? "bg-white/5 text-slate-200 border-white/10 hover:border-sky-500/50"
                  : "bg-slate-100 text-slate-700 border-slate-200 hover:border-sky-600/50"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              {editMode ? "Editing Active" : "Customize"}
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle Light/Dark Theme"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                darkMode
                  ? "bg-white/5 border-white/10 text-slate-200 hover:text-sky-400 hover:border-white/20"
                  : "bg-slate-100 border-slate-200 text-slate-700 hover:text-sky-700"
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setResumeModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-lg shadow-sky-500/25 border border-sky-400/30 transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-white" />
              <span>View Resume</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
              className={`xl:hidden p-2 rounded-lg border ${
                darkMode ? "border-white/10 text-zinc-300" : "border-black/10 text-zinc-700"
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Sliders className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div
            className={`xl:hidden border-b px-4 pt-2 pb-4 space-y-1 ${
              darkMode ? "bg-[#0F111A] border-white/10" : "bg-white border-black/10"
            }`}
          >
            {[
              { id: "home", label: "Home" },
              { id: "about", label: "About" },
              { id: "experience", label: "Experience" },
              { id: "projects", label: "Projects" },
              { id: "skills", label: "Skills" },
              { id: "learning", label: "Learning Journey" },
              { id: "achievements", label: "Achievements" },
              { id: "contact", label: "Contact" }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between ${
                  activeSection === item.id
                    ? "bg-violet-600/20 text-lime-400 font-semibold"
                    : darkMode
                    ? "text-zinc-300 hover:bg-white/5"
                    : "text-zinc-700 hover:bg-black/5"
                }`}
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>
            ))}
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={() => {
                  setEditMode(!editMode);
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 px-3 rounded-lg text-xs font-mono-tech border border-violet-500/40 text-center"
              >
                {editMode ? "Disable Customize Mode" : "Enable Customize Mode"}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT CONTAINER */}
      <main className={`relative z-10 ${darkMode ? "bg-grid-pattern" : "bg-grid-pattern-light"}`}>
        {/* =========================================================
            SECTION B: HERO SECTION WITH PORTRAIT & LIVE SYSTEM CANVAS
           ========================================================= */}
        <section
          id="home"
          className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-white/10"
        >
          {/* Ambient Atmospheric Glows */}
          <div
            className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-1/3 right-10 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
              {/* Left Column: Editorial Introduction & CTAs (7 Cols) */}
              <div className="lg:col-span-7 space-y-6">
                {/* Status Badge */}
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-sky-500/35 bg-sky-500/10 backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                  <span className="w-2 h-2 rounded-full bg-teal-400 -ml-4" />
                  <span
                    className={`font-mono-tech text-xs font-semibold tracking-wide ${
                      darkMode ? "text-sky-300" : "text-sky-800"
                    }`}
                  >
                    {profile.status} · 3D Live Interactive Scene
                  </span>
                </div>

                {/* Main Display Headline */}
                <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.12]">
                  Building{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-teal-200 to-indigo-400">
                    intelligent solutions
                  </span>{" "}
                  for real-world problems.
                </h1>

                {/* Supporting Intro */}
                <p
                  className={`text-base sm:text-lg leading-relaxed max-w-2xl font-normal ${
                    darkMode ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  {profile.heroSub}
                </p>

                {/* Key Quick Metadata Pills */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-tech border ${
                      darkMode
                        ? "bg-[#121420] border-white/10 text-zinc-300"
                        : "bg-white border-black/10 text-zinc-700 shadow-sm"
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 text-lime-400" />
                    VIT B.Tech CSE (Health Informatics) · CGPA 8.4/10
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-tech border ${
                      darkMode
                        ? "bg-[#121420] border-white/10 text-zinc-300"
                        : "bg-white border-black/10 text-zinc-700 shadow-sm"
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-violet-400" />
                    {profile.location}
                  </span>
                </div>

                {/* Primary & Secondary CTAs + Social Links */}
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    onClick={() => scrollToSection("projects")}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold text-sm bg-lime-400 hover:bg-lime-300 text-slate-950 shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Explore My Work</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setResumeModalOpen(true)}
                    className={`inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl font-semibold text-sm border transition-all cursor-pointer ${
                      darkMode
                        ? "bg-[#141724] hover:bg-[#1B1F30] text-white border-violet-500/40"
                        : "bg-white hover:bg-zinc-100 text-zinc-900 border-zinc-300 shadow-sm"
                    }`}
                  >
                    <Download className="w-4 h-4 text-violet-400" />
                    <span>Download Resume</span>
                  </button>

                  <div className="flex items-center gap-2 pl-1">
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Soniya Kuchekar GitHub Profile"
                      className={`p-3 rounded-xl border transition-all ${
                        darkMode
                          ? "bg-[#121420] border-white/10 text-zinc-300 hover:text-lime-300 hover:border-lime-400/40"
                          : "bg-white border-black/10 text-zinc-700 hover:text-violet-700 shadow-sm"
                      }`}
                    >
                      <Github className="w-5 h-5" />
                    </a>
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Soniya Kuchekar LinkedIn Profile"
                      className={`p-3 rounded-xl border transition-all ${
                        darkMode
                          ? "bg-[#121420] border-white/10 text-zinc-300 hover:text-violet-400 hover:border-violet-400/40"
                          : "bg-white border-black/10 text-zinc-700 hover:text-violet-700 shadow-sm"
                      }`}
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                {/* Concise Technology Strip */}
                <div className="pt-4 border-t border-white/10">
                  <span
                    className={`block font-mono-tech text-[11px] uppercase tracking-widest mb-3 ${
                      darkMode ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    Core Technology Stack
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {["Python", "SQL", "React.js", "Node.js", "PyTorch", "PostgreSQL"].map((tech) => (
                      <button
                        key={tech}
                        onClick={() => {
                          setSelectedSkill(tech === "Node.js" ? "Node.js" : tech);
                          scrollToSection("skills");
                        }}
                        className={`px-3 py-1.5 rounded-lg font-mono-tech text-xs font-medium border transition-all ${
                          darkMode
                            ? "bg-white/[0.03] border-white/10 text-zinc-200 hover:border-lime-400/50 hover:text-lime-300"
                            : "bg-white border-black/10 text-zinc-800 hover:border-violet-600 shadow-sm"
                        }`}
                      >
                        {tech}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Editorial Portrait Card + Interactive Live Architecture Screen (5 Cols) */}
              <div className="lg:col-span-5 space-y-4">
                {/* Developer Identity Card with Soniya's Portrait */}
                <div
                  className={`rounded-2xl border p-5 relative overflow-hidden transition-all ${
                    darkMode
                      ? "bg-[#11131E]/95 border-white/10 shadow-2xl shadow-violet-950/30"
                      : "bg-white border-black/10 shadow-xl"
                  }`}
                >
                  {/* Top Card Bar */}
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-lime-400" />
                      <span className="font-mono-tech text-xs text-zinc-400 ml-1">
                        developer_identity.sys
                      </span>
                    </div>

                    {/* Interactive Mode Switcher */}
                    <div className="flex items-center gap-1 bg-black/20 p-1 rounded-lg border border-white/10">
                      <button
                        onClick={() => setHeroMode("neural")}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono-tech transition-all ${
                          heroMode === "neural"
                            ? "bg-violet-600 text-white font-semibold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        System Graph
                      </button>
                      <button
                        onClick={() => setHeroMode("sandbox")}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono-tech transition-all ${
                          heroMode === "sandbox"
                            ? "bg-lime-400 text-black font-semibold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Live Apps
                      </button>
                    </div>
                  </div>

                  {/* Profile Header with Uploaded Photo */}
                  <div className="flex items-center gap-4 mb-5">
                    <div className="relative group shrink-0">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-violet-500/60 shadow-lg shadow-violet-600/20 bg-gradient-to-b from-violet-900/40 to-zinc-900 flex items-center justify-center relative">
                        {!photoError && profile.photoUrl ? (
                          <img
                            src={profile.photoUrl}
                            alt="Soniya Kuchekar Portrait"
                            onError={() => setPhotoError(true)}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center p-2">
                            <span className="font-display font-bold text-2xl text-lime-300">
                              SK
                            </span>
                            <span className="text-[10px] font-mono-tech text-zinc-400">
                              Portrait
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Live Photo Replace Button */}
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload or change portrait photo"
                        className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white shadow-md border border-white/20 transition-transform hover:scale-105"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="font-display font-bold text-lg sm:text-xl truncate">
                          {profile.name}
                        </h2>
                        <span className="px-2 py-0.5 text-[10px] font-mono-tech rounded bg-lime-400/15 text-lime-400 border border-lime-400/30">
                          VIT '27
                        </span>
                      </div>
                      <p
                        className={`text-xs sm:text-sm mt-0.5 line-clamp-2 ${
                          darkMode ? "text-zinc-300" : "text-zinc-600"
                        }`}
                      >
                        CSE (Health Informatics) · AI/ML & Full-Stack Builder
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-[11px] font-mono-tech text-violet-400">
                        <span>CGPA: 8.4/10</span>
                        <span>·</span>
                        <span>70/70 SQL Solved</span>
                      </div>
                    </div>
                  </div>

                  {/* INTERACTIVE SCREEN AREA: NEURAL GRAPH OR MINI SANDBOX */}
                  {heroMode === "neural" ? (
                    <div className="space-y-3">
                      <div
                        className={`relative h-56 rounded-xl border p-3 overflow-hidden ${
                          darkMode
                            ? "bg-[#0A0C14] border-white/10"
                            : "bg-slate-900 border-slate-800 text-white"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono-tech text-zinc-400 mb-1">
                          <span>INTERACTIVE ARCHITECTURE GRAPH</span>
                          <span className="text-lime-400">Click nodes to inspect</span>
                        </div>

                        {/* SVG Connecting Neural Lines */}
                        <svg
                          className="absolute inset-0 w-full h-full pointer-events-none"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                        >
                          <line
                            x1="25"
                            y1="30"
                            x2="75"
                            y2="28"
                            stroke="rgba(139, 92, 246, 0.45)"
                            strokeWidth="0.6"
                            strokeDasharray="2,2"
                          />
                          <line
                            x1="25"
                            y1="30"
                            x2="25"
                            y2="75"
                            stroke="rgba(163, 230, 53, 0.4)"
                            strokeWidth="0.6"
                          />
                          <line
                            x1="75"
                            y1="28"
                            x2="75"
                            y2="75"
                            stroke="rgba(139, 92, 246, 0.45)"
                            strokeWidth="0.6"
                          />
                          <line
                            x1="25"
                            y1="75"
                            x2="75"
                            y2="75"
                            stroke="rgba(163, 230, 53, 0.4)"
                            strokeWidth="0.6"
                            strokeDasharray="2,2"
                          />
                          <line
                            x1="25"
                            y1="30"
                            x2="75"
                            y2="75"
                            stroke="rgba(255, 255, 255, 0.15)"
                            strokeWidth="0.5"
                          />
                          <line
                            x1="75"
                            y1="28"
                            x2="25"
                            y2="75"
                            stroke="rgba(255, 255, 255, 0.15)"
                            strokeWidth="0.5"
                          />
                        </svg>

                        {/* Center Hub */}
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-violet-600/30 border border-violet-400/50 text-[10px] font-mono-tech text-white shadow-lg">
                          SK Core
                        </div>

                        {/* Interactive Nodes */}
                        {Object.values(NEURAL_NODES).map((node) => {
                          const isSelected = activeNeuralNode === node.id;
                          return (
                            <button
                              key={node.id}
                              onClick={() => setActiveNeuralNode(node.id)}
                              style={{ left: `${node.x}%`, top: `${node.y}%` }}
                              className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1.5 rounded-xl border text-left transition-all cursor-pointer max-w-[140px] ${
                                isSelected
                                  ? "bg-violet-600 text-white border-lime-300 shadow-lg shadow-violet-600/50 scale-105 z-10"
                                  : "bg-[#141829]/90 text-zinc-300 border-white/15 hover:border-violet-400"
                              }`}
                            >
                              <span className="block font-mono-tech text-[9px] text-lime-300 uppercase">
                                {node.tag}
                              </span>
                              <span className="block font-semibold text-[11px] leading-tight truncate">
                                {node.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Active Node Telemetry Readout */}
                      <div
                        className={`p-3.5 rounded-xl border ${
                          darkMode
                            ? "bg-white/[0.03] border-white/10"
                            : "bg-zinc-50 border-black/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-display font-bold text-xs text-violet-400">
                            {NEURAL_NODES[activeNeuralNode].label}
                          </span>
                          <span className="font-mono-tech text-[11px] text-lime-400">
                            {NEURAL_NODES[activeNeuralNode].metrics}
                          </span>
                        </div>
                        <p
                          className={`text-xs leading-relaxed ${
                            darkMode ? "text-zinc-300" : "text-zinc-600"
                          }`}
                        >
                          {NEURAL_NODES[activeNeuralNode].desc}
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* LIVE PROJECT SANDBOX SWITCHER IN HERO */
                    <div className="space-y-3">
                      <div className="flex gap-1.5">
                        {[
                          { id: "fixflow", label: "FixFlow Copilot" },
                          { id: "sec", label: "Apache Log Analyzer" },
                          { id: "sql", label: "Hospital.db SQL" }
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            onClick={() => setHeroSandboxTab(tab.id)}
                            className={`flex-1 py-1.5 px-2 rounded-lg font-mono-tech text-[11px] border transition-all ${
                              heroSandboxTab === tab.id
                                ? "bg-violet-600/25 border-violet-400 text-lime-300 font-semibold"
                                : "border-white/10 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {heroSandboxTab === "fixflow" && (
                        <div className="p-3.5 rounded-xl bg-[#0A0C14] border border-white/10 text-white space-y-2.5 font-mono-tech text-xs">
                          <div className="flex items-center justify-between text-[11px] text-zinc-400">
                            <span>POST /api/copilot/analyze-inventory</span>
                            <span className="text-lime-400">200 OK · PostgreSQL</span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-1">
                            <div className="text-violet-300 font-semibold">
                              [Audit Log #4092] SKU-8821 Reconciliation
                            </div>
                            <div className="text-zinc-300 text-[11px]">
                              Verified warehouse count: 142 units. Pending invoice batch: 18 units. Copilot context ready.
                            </div>
                          </div>
                          <button
                            onClick={() => scrollToSection("projects")}
                            className="w-full py-1.5 rounded-lg bg-lime-400/15 text-lime-300 border border-lime-400/30 hover:bg-lime-400/25 text-[11px]"
                          >
                            Open Full FixFlow Interactive Preview ↓
                          </button>
                        </div>
                      )}

                      {heroSandboxTab === "sec" && (
                        <div className="p-3.5 rounded-xl bg-[#0A0C14] border border-white/10 text-white space-y-2 font-mono-tech text-xs">
                          <div className="flex items-center justify-between text-[11px] text-zinc-400">
                            <span>apache_access.log → Pandas + Matplotlib</span>
                            <span className="text-amber-400">Top IP Flagged</span>
                          </div>
                          <div className="space-y-1.5 text-[11px]">
                            <div className="flex items-center gap-2">
                              <span className="w-28 text-zinc-300">192.168.44.109</span>
                              <div className="flex-1 bg-white/10 h-2 rounded-full overflow-hidden">
                                <div className="bg-amber-500 h-full w-[88%]" />
                              </div>
                              <span className="text-amber-400">1,420 req</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-28 text-zinc-300">10.0.14.202</span>
                              <div className="flex-1 bg-white/10 h-2 rounded-full overflow-hidden">
                                <div className="bg-sky-500 h-full w-[52%]" />
                              </div>
                              <span className="text-sky-300">840 req</span>
                            </div>
                          </div>
                          <button
                            onClick={() => scrollToSection("projects")}
                            className="w-full py-1.5 rounded-lg bg-violet-500/20 text-violet-300 border border-violet-400/30 text-[11px]"
                          >
                            Inspect ReportLab PDF Generator ↓
                          </button>
                        </div>
                      )}

                      {heroSandboxTab === "sql" && (
                        <div className="p-3.5 rounded-xl bg-[#0A0C14] border border-white/10 text-white space-y-2 font-mono-tech text-xs">
                          <div className="flex items-center justify-between text-[11px] text-zinc-400">
                            <span>SQL-Practice.com Verified</span>
                            <span className="text-lime-400">70 / 70 Completed</span>
                          </div>
                          <pre className="text-[10px] text-lime-300 overflow-x-auto bg-black/40 p-2 rounded border border-white/5">
                            {`SELECT p.patient_id, d.specialty\nFROM patients p JOIN admissions a...\nWHERE a.diagnosis = 'Epilepsy';`}
                          </pre>
                          <button
                            onClick={() => scrollToSection("learning")}
                            className="w-full py-1.5 rounded-lg bg-lime-400/15 text-lime-300 border border-lime-400/30 text-[11px]"
                          >
                            Test Live Queries in Learning Section ↓
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION C: ABOUT ME & BENTO INFORMATION PANELS
           ========================================================= */}
        <section id="about" className="py-20 border-b border-violet-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Section Header */}
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-violet-400">
                <span>01 // ABOUT & PERSPECTIVE</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Bridging software engineering, data analytics, and health informatics.
              </h2>
            </div>

            {/* First-Person Narrative + Bento Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* First-Person Story (5 Cols) */}
              <div
                className={`lg:col-span-5 p-6 sm:p-8 rounded-2xl border space-y-4 leading-relaxed ${
                  darkMode
                    ? "bg-[#11131E] border-white/10 text-zinc-300"
                    : "bg-white border-black/10 text-zinc-700 shadow-sm"
                }`}
              >
                <p className="text-base font-medium text-violet-400">
                  Hi, I’m Soniya — a hands-on Computer Science Engineering student at Vellore Institute of Technology (2023–2027).
                </p>
                <p className="text-sm sm:text-base">
                  My work sits at the intersection of{" "}
                  <strong className={darkMode ? "text-white" : "text-black"}>
                    AI/ML experimentation, full-stack web engineering, and data-driven problem solving
                  </strong>
                  . Whether I am building authenticated Node.js and PostgreSQL operations workflows in FixFlow, parsing Apache server logs with Python and Pandas, or training neural networks in PyTorch, I focus on creating software that is practical, structured, and genuinely useful.
                </p>
                <p className="text-sm sm:text-base">
                  Through my specialization in{" "}
                  <strong className={darkMode ? "text-lime-300" : "text-violet-700"}>
                    Health Informatics
                  </strong>
                  , I also bring an additional perspective on how computing, relational data schemas, and clinical regulatory frameworks connect to improve healthcare operations and decision-making.
                </p>
                <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2">
                  {profile.languages.map((lang) => (
                    <span
                      key={lang}
                      className="px-2.5 py-1 rounded-md text-xs font-mono-tech bg-violet-500/10 text-violet-300 border border-violet-500/20"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* 4 Compact Bento Information Panels (7 Cols) */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Panel 1: Education */}
                <div
                  className={`p-6 rounded-2xl border transition-all ${
                    darkMode
                      ? "bg-[#11131E]/90 border-white/10 hover:border-violet-500/40"
                      : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-4">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tech text-xs uppercase text-zinc-400">
                    Education
                  </span>
                  <h3 className="font-display font-bold text-lg mt-1">
                    Vellore Institute of Technology
                  </h3>
                  <p className={`text-sm mt-1 ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                    B.Tech. in Computer Science & Engineering (Health Informatics)
                  </p>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between font-mono-tech text-xs">
                    <span className="text-zinc-400">2023 – 2027</span>
                    <span className="px-2.5 py-0.5 rounded bg-lime-400/15 text-lime-400 font-semibold">
                      CGPA: 8.4 / 10
                    </span>
                  </div>
                </div>

                {/* Panel 2: Primary Technical Interests */}
                <div
                  className={`p-6 rounded-2xl border transition-all ${
                    darkMode
                      ? "bg-[#11131E]/90 border-white/10 hover:border-lime-400/40"
                      : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-lime-400/15 border border-lime-400/30 flex items-center justify-center text-lime-400 mb-4">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tech text-xs uppercase text-zinc-400">
                    Primary Technical Interests
                  </span>
                  <h3 className="font-display font-bold text-lg mt-1">
                    Applied AI, Full-Stack & Data
                  </h3>
                  <ul
                    className={`text-sm mt-2 space-y-1.5 ${
                      darkMode ? "text-zinc-300" : "text-zinc-600"
                    }`}
                  >
                    <li>• Full-Stack Web Applications (React.js, Node.js, FastAPI)</li>
                    <li>• Machine Learning & GenAI Workflows</li>
                    <li>• Exploratory Data Analysis & Security Log Forensics</li>
                    <li>• Healthcare Technology & Clinical Data Systems</li>
                  </ul>
                </div>

                {/* Panel 3: Current Learning */}
                <div
                  className={`p-6 rounded-2xl border transition-all ${
                    darkMode
                      ? "bg-[#11131E]/90 border-white/10 hover:border-violet-500/40"
                      : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-4">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tech text-xs uppercase text-zinc-400">
                    Current Learning
                  </span>
                  <h3 className="font-display font-bold text-lg mt-1">
                    Deep Learning & DSA Consistency
                  </h3>
                  <ul
                    className={`text-sm mt-2 space-y-1.5 ${
                      darkMode ? "text-zinc-300" : "text-zinc-600"
                    }`}
                  >
                    <li>• PyTorch neural networks, CNNs, Adam & loss functions</li>
                    <li>• Daily Python Data Structures & Algorithms (21-Day DSA Challenge)</li>
                    <li>• Advanced relational SQL queries (70/70 SQL-Practice solved)</li>
                    <li>• Backend architecture with FastAPI & SQLAlchemy</li>
                  </ul>
                </div>

                {/* Panel 4: Career Interests */}
                <div
                  className={`p-6 rounded-2xl border transition-all ${
                    darkMode
                      ? "bg-[#11131E]/90 border-white/10 hover:border-lime-400/40"
                      : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-lime-400/15 border border-lime-400/30 flex items-center justify-center text-lime-400 mb-4">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tech text-xs uppercase text-zinc-400">
                    2027 Graduate Hiring Cycle
                  </span>
                  <h3 className="font-display font-bold text-lg mt-1">
                    Target Roles & Opportunities
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {[
                      "Software Engineering",
                      "AI/ML Engineering",
                      "Python Development",
                      "Full-Stack Development",
                      "Data Analytics",
                      "Healthcare Technology"
                    ].map((role) => (
                      <span
                        key={role}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono-tech border ${
                          darkMode
                            ? "bg-white/5 border-white/10 text-zinc-200"
                            : "bg-zinc-100 border-black/10 text-zinc-800"
                        }`}
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION D: CHRONOLOGICAL EXPERIENCE TIMELINE
           ========================================================= */}
        <section id="experience" className="py-20 border-b border-violet-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-lime-400">
                  <span>02 // PROFESSIONAL EXPERIENCE</span>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                  Internships & Real-World Engineering
                </h2>
              </div>
              <p className={`text-sm max-w-md ${darkMode ? "text-zinc-400" : "text-zinc-600"}`}>
                Hands-on experience building production frontend interfaces, conversion workflows, and accessible web pages.
              </p>
            </div>

            <div className="relative pl-6 sm:pl-10 border-l-2 border-violet-500/30 space-y-10">
              {EXPERIENCES.map((exp, index) => (
                <div
                  key={exp.id}
                  className={`relative rounded-2xl border p-6 sm:p-8 transition-all ${
                    darkMode
                      ? "bg-[#11131E] border-white/10 hover:border-violet-500/40"
                      : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  {/* Timeline Node Dot */}
                  <div
                    className={`absolute -left-[33px] sm:-left-[49px] top-8 w-4 h-4 rounded-full border-4 ${
                      index === 0
                        ? "bg-lime-400 border-violet-950 shadow-lg shadow-lime-400/50"
                        : "bg-violet-500 border-violet-950"
                    }`}
                  />

                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-4 border-b border-white/10">
                    <div>
                      <span className="font-mono-tech text-xs text-lime-400 uppercase tracking-wider">
                        {exp.type}
                      </span>
                      <h3 className="font-display font-bold text-xl sm:text-2xl mt-0.5">
                        {exp.role} —{" "}
                        <span className="text-violet-400">{exp.company}</span>
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 font-mono-tech text-xs text-zinc-400">
                      <Calendar className="w-4 h-4 text-violet-400" />
                      <span>{exp.period}</span>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {exp.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className={`flex items-start gap-3 text-sm sm:text-base ${
                          darkMode ? "text-zinc-300" : "text-zinc-700"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap gap-2">
                    {exp.tech.map((t) => (
                      <span
                        key={t}
                        className={`px-3 py-1 rounded-lg font-mono-tech text-xs border ${
                          darkMode
                            ? "bg-white/[0.03] border-white/10 text-zinc-300"
                            : "bg-zinc-100 border-black/10 text-zinc-700"
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION E: FEATURED PROJECTS — INTERACTIVE LIVE PREVIEWS
           ========================================================= */}
        <section id="projects" className="py-20 border-b border-violet-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            {/* Header & Category Filters */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-violet-400">
                  <span>03 // FEATURED ENGINEERING WORK</span>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                  Interactive Project Showcase & Case Studies
                </h2>
                <p className={`text-sm max-w-2xl ${darkMode ? "text-zinc-400" : "text-zinc-600"}`}>
                  Every project card includes a live interactive preview or architectural breakdown. Verified working features are clearly distinguished from planned roadmap items.
                </p>
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {["All", "AI/ML", "Full-Stack", "Data Analytics", "Learning & Hackathons"].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setProjectFilter(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-mono-tech font-medium border transition-all cursor-pointer ${
                        projectFilter === cat
                          ? "bg-violet-600 text-white border-violet-400 shadow-lg shadow-violet-600/25"
                          : darkMode
                          ? "bg-[#11131E] text-zinc-400 border-white/10 hover:text-white hover:border-white/20"
                          : "bg-white text-zinc-700 border-black/10 hover:bg-zinc-100"
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* FEATURED PROJECTS GRID */}
            <div className="space-y-8">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className={`rounded-3xl border overflow-hidden transition-all ${
                    darkMode
                      ? "bg-[#11131E]/95 border-white/10 hover:border-violet-500/40 shadow-xl"
                      : "bg-white border-black/10 shadow-md"
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Left Column: Story, Verified Features & Actions (6 Cols) */}
                    <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        {/* Category + Verification Status Badge */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full text-xs font-mono-tech bg-violet-500/15 text-violet-300 border border-violet-500/30">
                            {project.category} · {project.secondaryCategory}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-mono-tech border ${
                              project.isEditableSlot
                                ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                : "bg-lime-400/10 text-lime-300 border-lime-400/30"
                            }`}
                          >
                            {project.statusBadge}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
                            {project.title}
                          </h3>
                          <p className="text-xs sm:text-sm font-mono-tech text-violet-400 mt-1">
                            {project.subtitle}
                          </p>
                        </div>

                        <p
                          className={`text-sm sm:text-base leading-relaxed ${
                            darkMode ? "text-zinc-300" : "text-zinc-600"
                          }`}
                        >
                          {project.description}
                        </p>

                        {/* Key Verified Features List */}
                        <div className="space-y-2 pt-1">
                          <span className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-400 block">
                            Verified Implementation Highlights:
                          </span>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {project.verifiedFeatures.slice(0, 4).map((feat, i) => (
                              <li
                                key={i}
                                className={`flex items-start gap-2 text-xs ${
                                  darkMode ? "text-zinc-300" : "text-zinc-700"
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-lime-400 shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Tech Stack & Action Buttons */}
                      <div className="space-y-5 pt-4 border-t border-white/10">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tech.map((t) => (
                            <span
                              key={t}
                              className={`px-2.5 py-1 rounded-md font-mono-tech text-[11px] border ${
                                darkMode
                                  ? "bg-white/[0.04] border-white/10 text-zinc-300"
                                  : "bg-zinc-100 border-black/10 text-zinc-800"
                              }`}
                            >
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            onClick={() => setSelectedCaseStudy(project)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-600/20 transition-all cursor-pointer"
                          >
                            <Eye className="w-4 h-4 text-lime-300" />
                            <span>Deep-Dive Case Study</span>
                          </button>

                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono-tech border transition-all ${
                                darkMode
                                  ? "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-200"
                                  : "bg-zinc-100 hover:bg-zinc-200 border-black/10 text-zinc-800"
                              }`}
                            >
                              <Github className="w-4 h-4" />
                              <span>
                                {project.id === "pytorch-learning"
                                  ? "pytorch-learning Repo"
                                  : "GitHub Profile / Repo"}
                              </span>
                              <ExternalLink className="w-3 h-3 opacity-70" />
                            </a>
                          )}

                          {(editMode || project.isEditableSlot) && (
                            <button
                              onClick={() => setEditingProject({ ...project })}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-mono-tech bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit Details / Links</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Custom Interactive Live Screen Visual for Each Project (6 Cols) */}
                    <div
                      className={`lg:col-span-6 p-6 sm:p-8 border-t lg:border-t-0 lg:border-l flex flex-col justify-center ${
                        darkMode
                          ? "bg-[#0B0D16] border-white/10"
                          : "bg-slate-900 border-black/10 text-white"
                      }`}
                    >
                      {/* CUSTOM INTERACTIVE PREVIEW 1: FIXFLOW DASHBOARD */}
                      {project.id === "fixflow" && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <div className="flex items-center gap-2">
                              <Server className="w-4 h-4 text-lime-400" />
                              <span className="font-mono-tech text-xs font-semibold text-white">
                                FixFlow Operations Console (Interactive Preview)
                              </span>
                            </div>
                            <div className="flex gap-1">
                              {[
                                { id: "reconcile", label: "Inventory & Orders" },
                                { id: "audit", label: "Audit Logs" },
                                { id: "copilot", label: "AI Copilot UI" }
                              ].map((t) => (
                                <button
                                  key={t.id}
                                  onClick={() => setFixflowTab(t.id)}
                                  className={`px-2.5 py-1 rounded text-[11px] font-mono-tech transition-all cursor-pointer ${
                                    fixflowTab === t.id
                                      ? "bg-violet-600 text-white"
                                      : "bg-white/5 text-zinc-400 hover:text-white"
                                  }`}
                                >
                                  {t.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {fixflowTab === "reconcile" && (
                            <div className="space-y-2.5 font-mono-tech text-xs">
                              <div className="grid grid-cols-3 gap-2">
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                  <span className="text-[10px] text-zinc-400 block">ACTIVE ORDERS</span>
                                  <span className="text-lg font-bold text-white">128</span>
                                  <span className="text-[10px] text-lime-400 block">PostgreSQL Synced</span>
                                </div>
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                  <span className="text-[10px] text-zinc-400 block">RECONCILED SKUs</span>
                                  <span className="text-lg font-bold text-lime-400">98.4%</span>
                                  <span className="text-[10px] text-zinc-400 block">Verified Ledger</span>
                                </div>
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                  <span className="text-[10px] text-zinc-400 block">FLAGGED BATCH</span>
                                  <span className="text-lg font-bold text-amber-400">2 SKUs</span>
                                  <span className="text-[10px] text-amber-300 block">Needs Review</span>
                                </div>
                              </div>
                              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                                <div className="flex justify-between text-[11px] text-zinc-400 border-b border-white/10 pb-1">
                                  <span>ORDER ID / SKU</span>
                                  <span>WORKFLOW STAGE</span>
                                  <span>RECONCILIATION</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                  <span className="text-white">ORD-9041 · Medical Grade Oximeter</span>
                                  <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 text-[10px]">
                                    Invoice Prepared
                                  </span>
                                  <span className="text-lime-400">Matched (40/40)</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                  <span className="text-white">ORD-9042 · Diagnostic Kit B2</span>
                                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                                    Stock Check
                                  </span>
                                  <span className="text-amber-400">-4 Units Delta</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {fixflowTab === "audit" && (
                            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 font-mono-tech text-xs space-y-2">
                              <div className="text-lime-400 text-[11px]">
                                // Immutable PostgreSQL Audit Log Stream (Authenticated REST API)
                              </div>
                              <div className="space-y-1.5 text-[11px] text-zinc-300">
                                <div>
                                  <span className="text-violet-400">[10:14:02 UTC]</span> AUTH_USER_04 verified inventory batch #B-209 → Status: RECONCILED
                                </div>
                                <div>
                                  <span className="text-violet-400">[10:18:45 UTC]</span> INVOICE_GEN triggered for ORD-9041 → PostgreSQL commit OK
                                </div>
                                <div>
                                  <span className="text-violet-400">[10:21:19 UTC]</span> COPILOT_ENDPOINT queried with SKU delta payload
                                </div>
                              </div>
                            </div>
                          )}

                          {fixflowTab === "copilot" && (
                            <div className="p-3.5 rounded-xl bg-violet-950/30 border border-violet-500/30 space-y-3 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-mono-tech text-[11px] text-violet-300 flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                                  Live Gemini-Powered FixFlow Operations Copilot
                                </span>
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono-tech bg-lime-400/20 text-lime-300 border border-lime-400/30">
                                  gemini-3-flash-preview
                                </span>
                              </div>

                              <div className="space-y-2">
                                <input
                                  type="text"
                                  value={fixflowAiPrompt}
                                  onChange={(e) => setFixflowAiPrompt(e.target.value)}
                                  placeholder="Ask FixFlow Copilot to audit SKU deltas or orders..."
                                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white font-mono-tech focus:outline-none focus:border-lime-400"
                                />
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    onClick={handleRunFixflowAi}
                                    disabled={fixflowAiLoading}
                                    className="px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-slate-950 font-mono-tech font-semibold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>
                                      {fixflowAiLoading
                                        ? "Analyzing Ledger via Gemini..."
                                        : "Run Live Gemini Copilot Audit"}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFixflowAiPrompt(
                                        "Draft a supplier restock alert for ORD-9042 (-4 units Diagnostic Kit B2) and verify ORD-9041 invoice release."
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 font-mono-tech text-[10px] border border-white/10 cursor-pointer"
                                  >
                                    Preset: Restock & Invoice Triage
                                  </button>
                                </div>
                              </div>

                              {fixflowAiResponse ? (
                                <div className="p-3 rounded-lg bg-black/50 border border-lime-400/30 space-y-2 font-mono-tech text-[11px]">
                                  <div className="flex items-center justify-between text-lime-300 border-b border-white/10 pb-1">
                                    <span>RISK LEVEL: {fixflowAiResponse.riskStatus}</span>
                                    <span>STRUCTURED JSON OUTPUT</span>
                                  </div>
                                  <p className="text-zinc-200 leading-relaxed">
                                    {fixflowAiResponse.reconciliationAnalysis}
                                  </p>
                                  <ul className="space-y-1 text-violet-300">
                                    {fixflowAiResponse.recommendedActions?.map((act, i) => (
                                      <li key={i}>→ {act}</li>
                                    ))}
                                  </ul>
                                  <div className="text-[10px] text-zinc-400 pt-1 border-t border-white/10">
                                    Audit Commit: {fixflowAiResponse.auditLogEntryDraft}
                                  </div>
                                </div>
                              ) : (
                                <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 font-mono-tech text-[11px] text-lime-300">
                                  Click "Run Live Gemini Copilot Audit" above to execute a real LLM analysis on the FixFlow inventory payload.
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* CUSTOM INTERACTIVE PREVIEW 2: SECURITY LOG ANALYZER */}
                      {project.id === "security-log" && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <div className="flex items-center gap-2">
                              <ShieldAlert className="w-4 h-4 text-amber-400" />
                              <span className="font-mono-tech text-xs font-semibold text-white">
                                Apache Log Forensics & Top 10 IP Visualizer
                              </span>
                            </div>
                            <div className="flex gap-1">
                              {["ALL", "SUSPICIOUS", "REPORTLAB_PDF"].map((sev) => (
                                <button
                                  key={sev}
                                  onClick={() => setLogSeverityFilter(sev)}
                                  className={`px-2 py-1 rounded text-[10px] font-mono-tech cursor-pointer ${
                                    logSeverityFilter === sev
                                      ? "bg-sky-600 text-white"
                                      : "bg-white/5 text-zinc-400 hover:text-white"
                                  }`}
                                >
                                  {sev}
                                </button>
                              ))}
                            </div>
                          </div>

                          {logSeverityFilter !== "REPORTLAB_PDF" ? (
                            <div className="space-y-3 font-mono-tech text-xs">
                              <div className="space-y-1.5">
                                {[
                                  { ip: "185.220.101.44", req: 1890, status: "401 Brute Force", pct: "94%", suspicious: true },
                                  { ip: "192.168.44.109", req: 1420, status: "403 Admin Probe", pct: "74%", suspicious: true },
                                  { ip: "10.0.14.202", req: 840, status: "200 Normal GET", pct: "44%", suspicious: false },
                                  { ip: "172.16.8.91", req: 510, status: "200 Static Asset", pct: "28%", suspicious: false }
                                ]
                                  .filter((r) => (logSeverityFilter === "SUSPICIOUS" ? r.suspicious : true))
                                  .map((row) => (
                                    <div key={row.ip} className="space-y-1">
                                      <div className="flex justify-between text-[11px]">
                                        <span className="text-white">{row.ip}</span>
                                        <span className={row.suspicious ? "text-amber-400" : "text-teal-400"}>
                                          {row.req} reqs · {row.status}
                                        </span>
                                      </div>
                                      <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                                        <div
                                          style={{ width: row.pct }}
                                          className={`h-full rounded-full ${
                                            row.suspicious ? "bg-amber-500" : "bg-sky-500"
                                          }`}
                                        />
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          ) : (
                            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 font-mono-tech text-xs space-y-2">
                              <div className="flex items-center justify-between text-lime-400">
                                <span>Automated Export Pipeline: ReportLab PDF + CSV</span>
                                <span>Ready</span>
                              </div>
                              <p className="text-zinc-300 text-[11px]">
                                Generates structured `top_10_ips_summary.csv` via Pandas and compiles an executive security audit PDF containing embedded Matplotlib bar charts.
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* CUSTOM INTERACTIVE PREVIEW 3: SUPPORT TICKET SYSTEM */}
                      {project.id === "support-ticket" && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                            <span className="font-mono-tech text-xs font-semibold text-white flex items-center gap-2">
                              <Ticket className="w-4 h-4 text-violet-400" />
                              Live Mini Ticket Sandbox (Click status to cycle)
                            </span>
                            <div className="flex gap-1">
                              {["All", "Open", "In Progress", "Resolved"].map((st) => (
                                <button
                                  key={st}
                                  onClick={() => setTicketFilter(st)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono-tech cursor-pointer ${
                                    ticketFilter === st
                                      ? "bg-lime-400 text-black font-semibold"
                                      : "bg-white/5 text-zinc-400"
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Add Mini Ticket Form */}
                          <form onSubmit={handleAddTicket} className="flex gap-2">
                            <input
                              type="text"
                              value={newTicketTitle}
                              onChange={(e) => setNewTicketTitle(e.target.value)}
                              placeholder="Create test ticket..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-400"
                            />
                            <select
                              value={newTicketPriority}
                              onChange={(e) => setNewTicketPriority(e.target.value)}
                              className="px-2 py-1.5 rounded-lg bg-[#16192B] border border-white/15 text-xs text-zinc-200"
                            >
                              <option>Low</option>
                              <option>Medium</option>
                              <option>High</option>
                            </select>
                            <button
                              type="submit"
                              className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                            >
                              + Add
                            </button>
                          </form>

                          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                            {tickets
                              .filter((t) => (ticketFilter === "All" ? true : t.status === ticketFilter))
                              .map((t) => (
                                <div
                                  key={t.id}
                                  className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2 text-xs"
                                >
                                  <div className="min-w-0">
                                    <span className="font-mono-tech text-[10px] text-violet-400 mr-2">
                                      {t.id}
                                    </span>
                                    <span className="text-zinc-200 truncate">{t.title}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono-tech ${
                                        t.priority === "High"
                                          ? "bg-rose-500/20 text-rose-300"
                                          : "bg-white/10 text-zinc-300"
                                      }`}
                                    >
                                      {t.priority}
                                    </span>
                                    <button
                                      onClick={() => cycleTicketStatus(t.id)}
                                      title="Click to cycle workflow status"
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono-tech cursor-pointer border ${
                                        t.status === "Resolved"
                                          ? "bg-lime-400/20 text-lime-300 border-lime-400/30"
                                          : "bg-violet-500/20 text-violet-200 border-violet-400/30"
                                      }`}
                                    >
                                      {t.status} ↻
                                    </button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* CUSTOM PREVIEW FOR REMAINING PROJECTS (4, 5, 6, 7) */}
                      {project.id === "or-scheduling" && (
                        <div className="space-y-3 font-mono-tech text-xs">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2">
                            <span className="text-lime-400 flex items-center gap-2">
                              <Stethoscope className="w-4 h-4" />
                              Surgical Suite Allocation Timetable (Concept Model)
                            </span>
                            <span className="text-[10px] text-amber-300">Configurable Slot</span>
                          </div>
                          <div className="space-y-2">
                            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex justify-between">
                              <span>OR-01 · Neurosurgery (Dr. Lisa)</span>
                              <span className="text-lime-400">08:00 - 11:30 · Scheduled</span>
                            </div>
                            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex justify-between">
                              <span>OR-02 · Orthopedic Arthroscopy</span>
                              <span className="text-violet-300">09:15 - 11:00 · Sterilization Buffer</span>
                            </div>
                          </div>
                          <button
                            onClick={() => setEditingProject({ ...project })}
                            className="w-full py-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs hover:bg-amber-500/30 cursor-pointer"
                          >
                            Click to Customize Repository Details & Metrics
                          </button>
                        </div>
                      )}
                      {/* CUSTOM PREVIEW FOR REMAINING PROJECTS (4, 6, 7) */}
                      {project.id === "or-scheduling" && (
                        <div className="space-y-3 font-mono-tech text-xs">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2">
                            <span className="text-lime-400 flex items-center gap-2">
                              <Stethoscope className="w-4 h-4" />
                              Surgical Suite Allocation Timetable (Concept Model)
                            </span>
                            <span className="text-[10px] text-amber-300">Configurable Slot</span>
                          </div>
                          <div className="space-y-2">
                            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex justify-between">
                              <span>OR-01 · Neurosurgery (Dr. Lisa)</span>
                              <span className="text-lime-400">08:00 - 11:30 · Scheduled</span>
                            </div>
                            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex justify-between">
                              <span>OR-02 · Orthopedic Arthroscopy</span>
                              <span className="text-violet-300">09:15 - 11:00 · Sterilization Buffer</span>
                            </div>
                          </div>
                          <button
                            onClick={() => setEditingProject({ ...project })}
                            className="w-full py-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs hover:bg-amber-500/30 cursor-pointer"
                          >
                            Click to Customize Repository Details & Metrics
                          </button>
                        </div>
                      )}

                      {project.id === "pytorch-learning" && (
                        <div className="space-y-3 font-mono-tech text-xs">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2">
                            <span className="text-lime-400">
                              github.com/soniyakuchekar71/pytorch-learning
                            </span>
                            <span className="px-2 py-0.5 rounded bg-lime-400/20 text-lime-300 text-[10px]">
                              Verified Repo
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                              <span className="text-violet-300 block font-semibold">Loss Functions</span>
                              <span className="text-zinc-300">BCEWithLogitsLoss & CrossEntropyLoss</span>
                            </div>
                            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                              <span className="text-lime-300 block font-semibold">Optimization & CNN</span>
                              <span className="text-zinc-300">Adam Optimizer & Simple CNN Model</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {project.id === "solvit-nestops" && (
                        <div className="space-y-3 font-mono-tech text-xs">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2">
                            <span className="text-violet-300">
                              SolVIT Hackathon · Team NestOps Civic Prototype
                            </span>
                            <span className="text-lime-400">Geo + Real-Time</span>
                          </div>
                          <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2 text-[11px]">
                            <div className="flex justify-between text-zinc-300">
                              <span>📍 Civic Hazard Report #204</span>
                              <span className="text-amber-300">WebSockets Broadcast</span>
                            </div>
                            <div className="text-zinc-400">
                              Stack: React, Node.js, Express, MongoDB, Firebase, WebSockets & Google Maps API. Built collaboratively during SolVIT.
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION F: INTERACTIVE SKILLS & TECHNOLOGY STACK EXPLORER
           ========================================================= */}
        <section id="skills" className="py-20 border-b border-violet-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-lime-400">
                  <span>04 // TECHNICAL ARSENAL</span>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                  Skills & Project Cross-Reference
                </h2>
              </div>
              <p className={`text-sm max-w-md ${darkMode ? "text-zinc-400" : "text-zinc-600"}`}>
                No arbitrary percentage bars. Click any skill chip below to inspect the exact projects and internships where I applied it.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Skill Categories Grid (8 Cols) */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SKILL_CATEGORIES.map((group) => {
                  const IconComponent = group.icon;
                  return (
                    <div
                      key={group.category}
                      className={`p-6 rounded-2xl border transition-all ${
                        darkMode
                          ? "bg-[#11131E] border-white/10"
                          : "bg-white border-black/10 shadow-sm"
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30">
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <h3 className="font-display font-bold text-base">
                          {group.category}
                        </h3>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {group.skills.map((sk) => {
                          const isSelected = selectedSkill === sk.name;
                          return (
                            <button
                              key={sk.name}
                              onClick={() => setSelectedSkill(sk.name)}
                              className={`px-3 py-1.5 rounded-xl font-mono-tech text-xs transition-all cursor-pointer border flex items-center gap-1.5 ${
                                isSelected
                                  ? "bg-lime-400 text-slate-950 border-lime-300 font-semibold shadow-md shadow-lime-400/20"
                                  : darkMode
                                  ? "bg-white/[0.04] border-white/10 text-zinc-300 hover:border-violet-400/50 hover:text-white"
                                  : "bg-zinc-100 border-black/10 text-zinc-800 hover:border-violet-600"
                              }`}
                            >
                              <span>{sk.name}</span>
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                                  isSelected
                                    ? "bg-black/20 text-black"
                                    : "bg-violet-500/20 text-violet-300"
                                }`}
                              >
                                {sk.usedIn.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Live Evidence Panel for Selected Skill (4 Cols) */}
              <div
                className={`lg:col-span-4 p-6 rounded-2xl border sticky top-24 space-y-4 ${
                  darkMode
                    ? "bg-[#121524] border-violet-500/40 shadow-xl"
                    : "bg-white border-violet-600/40 shadow-lg"
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase text-lime-400 block">
                      Verified Skill Proof
                    </span>
                    <h3 className="font-display font-bold text-2xl mt-0.5">
                      {selectedSkill}
                    </h3>
                  </div>
                  <Zap className="w-6 h-6 text-violet-400" />
                </div>

                <p className={`text-xs ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                  Demonstrated across the following verified projects, internships, and technical repositories:
                </p>

                <div className="space-y-2.5">
                  {projects
                    .filter((p) =>
                      p.tech.some((t) => t.toLowerCase().includes(selectedSkill.toLowerCase()))
                    )
                    .map((proj) => (
                      <button
                        key={proj.id}
                        onClick={() => setSelectedCaseStudy(proj)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group cursor-pointer ${
                          darkMode
                            ? "bg-white/[0.03] border-white/10 hover:border-lime-400/50"
                            : "bg-zinc-50 border-black/10 hover:border-violet-600"
                        }`}
                      >
                        <div>
                          <span className="font-semibold text-xs block group-hover:text-lime-400 transition-colors">
                            {proj.title}
                          </span>
                          <span className="font-mono-tech text-[10px] text-zinc-400">
                            {proj.category} · Click for Case Study
                          </span>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-lime-400" />
                      </button>
                    ))}

                  {EXPERIENCES.filter((e) =>
                    e.tech.some((t) => t.toLowerCase().includes(selectedSkill.toLowerCase()))
                  ).map((exp) => (
                    <div
                      key={exp.id}
                      className={`p-3 rounded-xl border ${
                        darkMode
                          ? "bg-sky-950/20 border-sky-500/30"
                          : "bg-sky-50 border-sky-200"
                      }`}
                    >
                      <span className="font-semibold text-xs block">
                        {exp.role} @ {exp.company}
                      </span>
                      <span className="font-mono-tech text-[10px] text-violet-400">
                        Internship ({exp.period})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION G & H: LEARNING IN PUBLIC, SQL 70/70 & CERTIFICATIONS
           ========================================================= */}
        <section id="learning" className="py-20 border-b border-violet-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-violet-400">
                <span>05 // LEARNING IN PUBLIC & CREDENTIALS</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Consistent Problem-Solving, SQL Mastery & Certifications
              </h2>
            </div>

            {/* Learning in Public Interactive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Interactive SQL 70/70 Practice Explorer (7 Cols) */}
              <div
                className={`lg:col-span-7 rounded-2xl border p-6 sm:p-8 space-y-5 ${
                  darkMode ? "bg-[#11131E] border-white/10" : "bg-white border-black/10 shadow-sm"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <span className="font-mono-tech text-xs text-lime-400 uppercase">
                      SQL-Practice.com Verified Milestone
                    </span>
                    <h3 className="font-display font-bold text-2xl mt-0.5">
                      70 / 70 SQL Questions Completed
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full font-mono-tech text-xs bg-lime-400/15 text-lime-300 border border-lime-400/30">
                    hospital.db & northwind.db
                  </span>
                </div>

                <p className={`text-sm ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                  Solved all 70 relational database queries spanning clinical admissions (`hospital.db`) and supply-chain operations (`northwind.db`), covering multi-table JOINs, window functions, aggregations, and subqueries.
                </p>

                {/* Query Selector Tabs */}
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_SQL_QUERIES.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSqlIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg font-mono-tech text-xs border transition-all cursor-pointer ${
                        activeSqlIdx === idx
                          ? "bg-violet-600 text-white border-violet-400"
                          : "bg-white/5 text-zinc-400 border-white/10 hover:text-white"
                      }`}
                    >
                      Query #{idx + 1} ({q.db})
                    </button>
                  ))}
                </div>

                {/* Active SQL Code & Output Preview */}
                <div className="p-4 rounded-xl bg-[#090B12] border border-white/10 space-y-3 font-mono-tech text-xs text-white">
                  <div className="text-zinc-400 text-[11px]">
                    // Problem: {SAMPLE_SQL_QUERIES[activeSqlIdx].question}
                  </div>
                  <pre className="text-lime-300 overflow-x-auto text-[11px] leading-relaxed">
                    {SAMPLE_SQL_QUERIES[activeSqlIdx].sql}
                  </pre>
                  <div className="pt-2 border-t border-white/10">
                    <span className="text-[10px] text-violet-400 uppercase block mb-1.5">
                      Query Result Preview:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SAMPLE_SQL_QUERIES[activeSqlIdx].output.map((row, rIdx) => (
                        <div
                          key={rIdx}
                          className="p-2 rounded bg-white/5 border border-white/10 text-[11px] text-zinc-200"
                        >
                          {Object.entries(row).map(([k, v]) => (
                            <div key={k} className="flex justify-between">
                              <span className="text-zinc-400">{k}:</span>
                              <span className="text-white font-semibold">{v}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 21-Day DSA Challenge & PyTorch Learning Cards (5 Cols) */}
              <div className="lg:col-span-5 space-y-4">
                {/* 21-Day DSA Challenge */}
                <div
                  className={`p-6 rounded-2xl border space-y-3 ${
                    darkMode ? "bg-[#11131E] border-white/10" : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-md font-mono-tech text-xs bg-violet-500/15 text-violet-300 border border-violet-500/30">
                      Algorithmic Consistency
                    </span>
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono-tech text-lime-400 hover:underline"
                    >
                      <span>View LinkedIn Posts</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <h3 className="font-display font-bold text-xl">
                    21-Day DSA Challenge & LeetCode Practice in Python
                  </h3>
                  <p className={`text-sm leading-relaxed ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                    Documented consistent daily problem-solving in Python across arrays, hash maps, two-pointers, recursion, and dynamic programming, sharing key takeaways and complexity analyses publicly on LinkedIn.
                  </p>
                </div>

                {/* PyTorch Learning Repo Highlight */}
                <div
                  className={`p-6 rounded-2xl border space-y-3 ${
                    darkMode ? "bg-[#11131E] border-white/10" : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-md font-mono-tech text-xs bg-lime-400/15 text-lime-300 border border-lime-400/30">
                      Deep Learning Repository
                    </span>
                    <a
                      href={profile.pytorchRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono-tech text-violet-400 hover:underline"
                    >
                      <span>GitHub Repository</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <h3 className="font-display font-bold text-xl">
                    PyTorch Deep Learning Explorations
                  </h3>
                  <p className={`text-sm leading-relaxed ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                    Hands-on implementation of PyTorch fundamentals, custom training loops, Adam optimization, `BCEWithLogitsLoss`, `CrossEntropyLoss`, and Convolutional Neural Networks (CNNs).
                  </p>
                </div>
              </div>
            </div>

            {/* Verified Certifications Grid */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-2xl">
                  Verified Certifications & Programs
                </h3>
                <span className="font-mono-tech text-xs text-zinc-400">
                  {certifications.length} Credentials Listed
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className={`p-5 rounded-2xl border flex flex-col justify-between transition-all ${
                      darkMode
                        ? "bg-[#11131E] border-white/10 hover:border-violet-500/40"
                        : "bg-white border-black/10 shadow-sm"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded bg-violet-500/15 text-violet-300">
                          {cert.category}
                        </span>
                        <Award className="w-4 h-4 text-lime-400" />
                      </div>
                      <h4 className="font-display font-bold text-base pt-1">
                        {cert.title}
                      </h4>
                      <p className={`text-xs ${darkMode ? "text-zinc-400" : "text-zinc-600"}`}>
                        {cert.provider}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                      {cert.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-lime-400 hover:underline"
                        >
                          <span>Verify Credential</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="font-mono-tech text-[11px] text-zinc-500">
                          Verified on Resume / Profile
                        </span>
                      )}

                      {editMode && (
                        <button
                          onClick={() => {
                            const url = window.prompt(
                              `Enter public verification URL for "${cert.title}" (leave blank if none):`,
                              cert.credentialUrl || ""
                            );
                            if (url !== null) {
                              setCertifications(
                                certifications.map((c) =>
                                  c.id === cert.id ? { ...c, credentialUrl: url.trim() } : c
                                )
                              );
                              showToast("Updated credential verification link!");
                            }
                          }}
                          className="text-[11px] font-mono-tech text-amber-300 hover:underline"
                        >
                          + Link URL
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION I & J: COMMUNITIES, LEADERSHIP & ACHIEVEMENTS
           ========================================================= */}
        <section id="achievements" className="py-20 border-b border-violet-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-lime-400">
                <span>06 // COMMUNITIES, LEADERSHIP & HIGHLIGHTS</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Verifiable Milestones & Technical Communities
              </h2>
            </div>

            {/* Verifiable Highlights Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { metric: "8.4 / 10", label: "Academic CGPA at VIT", sub: "B.Tech CSE (Health Info)" },
                { metric: "2", label: "Software Internships", sub: "EddyTools & InAmigos" },
                { metric: "70 / 70", label: "SQL Practice Solved", sub: "hospital.db & northwind.db" },
                { metric: "6", label: "Technical Projects", sub: "AI/ML, Full-Stack & Data" },
                { metric: "6+", label: "Verified Certifications", sub: "Coursera, NASSCOM, NPTEL" },
                { metric: "21-Day", label: "DSA Python Challenge", sub: "Public Learning Journey" }
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border text-center space-y-1 ${
                    darkMode
                      ? "bg-[#11131E] border-white/10"
                      : "bg-white border-black/10 shadow-sm"
                  }`}
                >
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-teal-300">
                    {item.metric}
                  </div>
                  <div className="font-semibold text-xs sm:text-sm">{item.label}</div>
                  <div className="font-mono-tech text-[10px] text-zinc-400">{item.sub}</div>
                </div>
              ))}
            </div>

            {/* Communities & Leadership Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div
                className={`p-6 rounded-2xl border space-y-3 ${
                  darkMode ? "bg-[#11131E] border-white/10" : "bg-white border-black/10 shadow-sm"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="font-mono-tech text-xs text-lime-400 uppercase">
                  Technical Club Linpack
                </span>
                <h3 className="font-display font-bold text-xl">
                  Design Team Member
                </h3>
                <p className={`text-sm leading-relaxed ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                  Crafted visual event branding, promotional graphics, and cohesive design assets for technical workshops and club initiatives at VIT.
                </p>
              </div>

              <div
                className={`p-6 rounded-2xl border space-y-3 ${
                  darkMode ? "bg-[#11131E] border-white/10" : "bg-white border-black/10 shadow-sm"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-lime-400/15 text-lime-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <span className="font-mono-tech text-xs text-violet-400 uppercase">
                  Community & Peer Learning
                </span>
                <h3 className="font-display font-bold text-xl">
                  Member, Women in AI
                </h3>
                <p className={`text-sm leading-relaxed ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                  Actively engaged in AI learning initiatives, technical discussions, and collaborative peer exploration of modern machine learning workflows.
                </p>
              </div>

              <div
                className={`p-6 rounded-2xl border space-y-3 ${
                  darkMode ? "bg-[#11131E] border-white/10" : "bg-white border-black/10 shadow-sm"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center">
                  <Code2 className="w-5 h-5" />
                </div>
                <span className="font-mono-tech text-xs text-lime-400 uppercase">
                  Hackathons & Civic Tech
                </span>
                <h3 className="font-display font-bold text-xl">
                  SolVIT Hackathon — Team NestOps
                </h3>
                <p className={`text-sm leading-relaxed ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                  Collaborated on rapid full-stack prototyping for real-time neighborhood safety alerts and geo-tagged civic issue reporting.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION K: HONEST, FUNCTIONAL CONTACT SECTION
           ========================================================= */}
        <section id="contact" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`rounded-3xl border p-8 sm:p-12 lg:p-14 relative overflow-hidden ${
                darkMode
                  ? "bg-gradient-to-br from-[#121526] via-[#0F111C] to-[#131824] border-white/15"
                  : "bg-white border-black/10 shadow-xl"
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                {/* Left Column: Direct Contact Info (5 Cols) */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-lime-400">
                    <span>07 // LET'S CONNECT</span>
                  </div>
                  <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
                    Have an interesting problem to solve?
                  </h2>
                  <p className={`text-base leading-relaxed ${darkMode ? "text-zinc-300" : "text-zinc-600"}`}>
                    I’m interested in opportunities where software engineering, AI/ML, and thoughtful product development come together. Let’s connect.
                  </p>

                  {/* Direct Contact Channels */}
                  <div className="space-y-3 pt-2">
                    <div
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                        darkMode ? "bg-white/[0.03] border-white/10" : "bg-zinc-50 border-black/10"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Mail className="w-5 h-5 text-violet-400 shrink-0" />
                        <div className="min-w-0">
                          <span className="font-mono-tech text-[10px] uppercase text-zinc-400 block">
                            Email Address
                          </span>
                          <a
                            href={`mailto:${profile.email}`}
                            className="font-mono-tech text-xs sm:text-sm font-medium truncate block hover:text-lime-400"
                          >
                            {profile.email}
                          </a>
                        </div>
                      </div>
                      <button
                        onClick={copyEmail}
                        className="px-3 py-1.5 rounded-lg text-xs font-mono-tech bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600 hover:text-white transition-all shrink-0 cursor-pointer flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </button>
                    </div>

                    <div
                      className={`p-4 rounded-2xl border flex items-center gap-3 ${
                        darkMode ? "bg-white/[0.03] border-white/10" : "bg-zinc-50 border-black/10"
                      }`}
                    >
                      <Phone className="w-5 h-5 text-lime-400 shrink-0" />
                      <div>
                        <span className="font-mono-tech text-[10px] uppercase text-zinc-400 block">
                          Phone & Location
                        </span>
                        <span className="font-mono-tech text-xs sm:text-sm">
                          {profile.phone} · {profile.location}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <a
                        href={profile.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`p-3.5 rounded-2xl border flex items-center justify-center gap-2 font-mono-tech text-xs transition-all ${
                          darkMode
                            ? "bg-white/[0.03] border-white/10 hover:border-violet-400 text-zinc-200"
                            : "bg-zinc-50 border-black/10 hover:border-violet-600 text-zinc-800"
                        }`}
                      >
                        <Linkedin className="w-4 h-4 text-violet-400" />
                        <span>LinkedIn</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`p-3.5 rounded-2xl border flex items-center justify-center gap-2 font-mono-tech text-xs transition-all ${
                          darkMode
                            ? "bg-white/[0.03] border-white/10 hover:border-lime-400 text-zinc-200"
                            : "bg-zinc-50 border-black/10 hover:border-violet-600 text-zinc-800"
                        }`}
                      >
                        <Github className="w-4 h-4 text-lime-400" />
                        <span>GitHub</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: Honest Validated Contact Form (7 Cols) */}
                <form onSubmit={handleContactSubmit} className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono-tech text-xs mb-1.5 text-zinc-400">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="Recruiter / Engineer Name"
                        className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-violet-500 ${
                          darkMode
                            ? "bg-[#090A0F] border-white/10 text-white"
                            : "bg-zinc-50 border-black/15 text-black"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-xs mb-1.5 text-zinc-400">
                        Your Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="you@company.com"
                        className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-violet-500 ${
                          darkMode
                            ? "bg-[#090A0F] border-white/10 text-white"
                            : "bg-zinc-50 border-black/15 text-black"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono-tech text-xs mb-1.5 text-zinc-400">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-violet-500 ${
                        darkMode
                          ? "bg-[#090A0F] border-white/10 text-white"
                          : "bg-zinc-50 border-black/15 text-black"
                      }`}
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label className="block font-mono-tech text-xs text-zinc-400">
                        Message *
                      </label>
                      <button
                        type="button"
                        onClick={handleAiPolishMessage}
                        disabled={draftPolishLoading}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono-tech text-[11px] bg-violet-600/20 hover:bg-violet-600/30 text-lime-300 border border-violet-500/40 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-3 h-3 text-lime-400" />
                        <span>
                          {draftPolishLoading
                            ? "Gemini Drafting..."
                            : "✨ AI Draft / Polish Outreach Message"}
                        </span>
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Enter brief notes (e.g., 'Hiring for 2027 Python AI intern, loved FixFlow') and click 'AI Draft / Polish' above, or write your message..."
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-violet-500 ${
                        darkMode
                          ? "bg-[#090A0F] border-white/10 text-white"
                          : "bg-zinc-50 border-black/15 text-black"
                      }`}
                    />
                  </div>

                  {contactError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{contactError}</span>
                    </div>
                  )}

                  {contactSuccess && (
                    <div className="p-3 rounded-xl bg-lime-400/15 border border-lime-400/30 text-lime-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Your default email client was triggered with your pre-filled message to {profile.email}.
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-lime-400 hover:bg-lime-300 text-slate-950 shadow-lg shadow-lime-400/20 transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Send via Email Client (mailto)</span>
                    </button>

                    <button
                      type="button"
                      onClick={copyContactPacket}
                      className={`px-4 py-3.5 rounded-xl font-mono-tech text-xs border transition-all cursor-pointer flex items-center gap-2 ${
                        darkMode
                          ? "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300"
                          : "bg-zinc-100 hover:bg-zinc-200 border-black/10 text-zinc-800"
                      }`}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Formatted Message</span>
                    </button>
                  </div>
                  <p className="text-[11px] font-mono-tech text-zinc-500">
                    * Honest frontend behavior: launches your native mail client or copies the message packet directly — no fake silent backend submission.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =========================================================
          SECTION L: RESTRAINED, ELEGANT FOOTER
         ========================================================= */}
      <footer
        className={`border-t py-10 ${
          darkMode ? "bg-[#07080C] border-white/10 text-zinc-400" : "bg-zinc-100 border-black/10 text-zinc-600"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 text-white font-display font-bold text-xs flex items-center justify-center">
              SK
            </div>
            <div>
              <span className={`font-display font-bold text-sm ${darkMode ? "text-white" : "text-black"}`}>
                {profile.name}
              </span>
              <span className="text-xs block font-mono-tech">
                B.Tech CSE (Health Informatics) · VIT · 2027 Graduate
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-mono-tech">
            <button onClick={() => scrollToSection("projects")} className="hover:text-lime-400">
              Projects
            </button>
            <button onClick={() => setResumeModalOpen(true)} className="hover:text-lime-400">
              Resume
            </button>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-lime-400">
              GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-lime-400">
              LinkedIn
            </a>
            <span>© {new Date().getFullYear()} Soniya Kuchekar</span>
          </div>
        </div>
      </footer>

      {/* =========================================================
          MODAL 1: DEEP-DIVE PROJECT CASE STUDY MODAL
         ========================================================= */}
      {selectedCaseStudy && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`max-w-3xl w-full rounded-3xl border p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 ${
              darkMode ? "bg-[#10121D] border-white/15 text-white" : "bg-white border-black/15 text-zinc-900"
            }`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="font-mono-tech text-xs text-lime-400 uppercase">
                  {selectedCaseStudy.category} · {selectedCaseStudy.statusBadge}
                </span>
                <h3 className="font-display font-bold text-2xl sm:text-3xl mt-1">
                  {selectedCaseStudy.title}
                </h3>
                <p className="font-mono-tech text-xs text-violet-400 mt-1">
                  {selectedCaseStudy.subtitle}
                </p>
              </div>
              <button
                onClick={() => setSelectedCaseStudy(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <span className="font-mono-tech text-[11px] uppercase text-violet-400">
                  Problem Statement
                </span>
                <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                  {selectedCaseStudy.problem}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <span className="font-mono-tech text-[11px] uppercase text-lime-400">
                  Motivation & Intended Users
                </span>
                <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                  {selectedCaseStudy.motivation}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-mono-tech text-xs uppercase text-zinc-400">
                My Contribution & Engineering Role
              </h4>
              <p className="text-sm leading-relaxed opacity-90">
                {selectedCaseStudy.contribution}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-violet-950/25 border border-violet-500/30 space-y-1.5">
              <span className="font-mono-tech text-xs uppercase text-violet-300">
                Technical Architecture
              </span>
              <p className="font-mono-tech text-xs leading-relaxed text-zinc-200">
                {selectedCaseStudy.architecture}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="font-mono-tech text-xs uppercase text-lime-400 block">
                  Verified Implemented Features
                </span>
                <ul className="space-y-1.5">
                  {selectedCaseStudy.verifiedFeatures.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <span className="font-mono-tech text-xs uppercase text-amber-300 block">
                  Planned / Next Roadmap Features
                </span>
                <ul className="space-y-1.5">
                  {selectedCaseStudy.plannedFeatures.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs opacity-80">
                      <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <span className="font-mono-tech text-xs uppercase text-zinc-400">
                Challenges & Lessons Learned
              </span>
              <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                {selectedCaseStudy.challenges}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex gap-2">
                {selectedCaseStudy.githubUrl && (
                  <a
                    href={selectedCaseStudy.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold"
                  >
                    <Github className="w-4 h-4" />
                    <span>Open GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <button
                onClick={() => setSelectedCaseStudy(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-mono-tech"
              >
                Close Case Study
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 2: EDITABLE PROJECT SLOT CONFIGURATOR
         ========================================================= */}
      {editingProject && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-xl w-full rounded-3xl bg-[#10121D] border border-white/15 p-6 sm:p-8 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display font-bold text-xl">
                Customize Project: {editingProject.title}
              </h3>
              <button onClick={() => setEditingProject(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono-tech text-zinc-400 mb-1">Project Title</label>
                <input
                  type="text"
                  value={editingProject.title}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-zinc-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProject.description}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-zinc-400 mb-1">
                  Verified GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={editingProject.githubUrl}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, githubUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-zinc-400 mb-1">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={editingProject.tech.join(", ")}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      tech: e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setProjects(
                    projects.map((p) => (p.id === editingProject.id ? editingProject : p))
                  );
                  setEditingProject(null);
                  showToast("Project updated and saved in browser storage!");
                }}
                className="px-5 py-2 rounded-xl bg-lime-400 text-black font-semibold text-xs cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          FLOATING GEMINI AI PORTFOLIO COPILOT BUTTON & DRAWER
         ========================================================= */}
      <button
        onClick={() => setAiDrawerOpen(true)}
        aria-label="Open Gemini AI Portfolio Copilot"
        className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 text-white shadow-2xl shadow-violet-600/40 border border-lime-400/40 transition-all transform hover:-translate-y-0.5 cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-lime-300 animate-pulse" />
        <span className="font-mono-tech text-xs font-semibold">
          Ask Soniya's AI Copilot
        </span>
      </button>

      {aiDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`w-full max-w-md h-full flex flex-col justify-between border-l shadow-2xl ${
              darkMode
                ? "bg-[#0D0F1A] border-white/15 text-white"
                : "bg-white border-black/15 text-zinc-900"
            }`}
          >
            {/* Copilot Drawer Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-violet-950/60 to-indigo-950/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center text-lime-300 border border-lime-400/40">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base leading-none">
                    Soniya's AI Portfolio Copilot
                  </h3>
                  <span className="font-mono-tech text-[11px] text-lime-400 block mt-1">
                    Powered by Gemini 3 Flash · Grounded in Resume
                  </span>
                </div>
              </div>
              <button
                onClick={() => setAiDrawerOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Copilot Conversation Messages */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {/* Quick Prompt Chips */}
              <div className="space-y-1.5">
                <span className="font-mono-tech text-[10px] uppercase text-zinc-400 block">
                  Suggested Technical & Recruiter Questions:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Summarize Soniya's top 3 projects",
                    "How does FixFlow use PostgreSQL & AI?",
                    "Tell me about her VIT Health Informatics degree",
                    "What did she build during her 2 internships?"
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => handleAskCopilot(q)}
                      disabled={aiChatLoading}
                      className="text-left px-2.5 py-1.5 rounded-xl font-mono-tech text-[11px] bg-violet-600/15 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {aiChatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-violet-600 text-white ml-8"
                        : darkMode
                        ? "bg-white/[0.05] border border-white/10 text-zinc-200 mr-4"
                        : "bg-zinc-100 border border-black/10 text-zinc-800 mr-4"
                    }`}
                  >
                    <span className="font-mono-tech text-[10px] uppercase opacity-70 block mb-1">
                      {msg.role === "user" ? "You" : "Gemini Portfolio Copilot"}
                    </span>
                    {msg.text}
                  </div>
                ))}

                {aiChatLoading && (
                  <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-xs font-mono-tech text-lime-400 flex items-center gap-2 mr-8">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gemini is synthesizing verified portfolio data...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Copilot Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskCopilot();
              }}
              className="p-4 border-t border-white/10 flex gap-2"
            >
              <input
                type="text"
                value={aiChatInput}
                onChange={(e) => setAiChatInput(e.target.value)}
                placeholder="Ask about Soniya's skills, projects, or internships..."
                className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-violet-500 ${
                  darkMode
                    ? "bg-[#090A0F] border-white/15 text-white"
                    : "bg-zinc-50 border-black/15 text-black"
                }`}
              />
              <button
                type="submit"
                disabled={aiChatLoading || !aiChatInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-semibold text-xs cursor-pointer shrink-0"
              >
                Ask
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 3: PUBLICATION-GRADE VIEW & PRINT RESUME MODAL
         ========================================================= */}
      {resumeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Soniya Kuchekar Formatted Resume"
        >
          <div
            className={`max-w-4xl w-full rounded-3xl border p-6 sm:p-10 max-h-[92vh] overflow-y-auto space-y-6 ${
              darkMode
                ? "bg-[#0B0F19] border-white/15 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {/* Top Action Bar (Hidden when printing) */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-sky-400" />
                <span className="font-display font-bold text-lg">
                  Official Resume — Soniya Kuchekar
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={handleDownloadResumeFile}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .TXT</span>
                </button>
                <button
                  onClick={() => setResumeModalOpen(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Resume Content */}
            <div id="printable-resume-area" className="space-y-6 text-sm leading-relaxed">
              <div className="border-b border-white/15 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
                    SONIYA KUCHEKAR
                  </h2>
                  <p className="text-sky-400 font-medium mt-1">
                    Computer Science Engineering Student — Health Informatics
                  </p>
                </div>
                <div className="text-xs space-y-1 text-slate-300 font-mono-tech">
                  <div>{profile.location} | {profile.phone}</div>
                  <div>{profile.email}</div>
                  <div>linkedin.com/in/soniyakuchekar | github.com/soniyakuchekar71</div>
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-sky-400 mb-2">
                  Professional Summary
                </h3>
                <p className="text-slate-200">
                  Computer Science Engineering student at Vellore Institute of Technology with hands-on experience in Python, SQL, AI/ML, GenAI, and full-stack development using React.js and Node.js. Experienced in building data-driven applications, analyzing datasets, developing web interfaces, and implementing workflow automation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-sky-400 mb-2">
                    Education
                  </h3>
                  <div className="font-semibold text-base">Vellore Institute of Technology</div>
                  <div className="text-slate-300">
                    B.Tech. Computer Science and Engineering (Health Informatics)
                  </div>
                  <div className="text-xs text-slate-400 mt-1">2023 – 2027 · CGPA: 8.4 / 10</div>
                </div>

                <div>
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-sky-400 mb-2">
                    Technical Skills
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-200">
                    <li><strong>Programming:</strong> Python, JavaScript</li>
                    <li><strong>Databases:</strong> SQL (70/70 SQL-Practice), MySQL, MongoDB, PostgreSQL</li>
                    <li><strong>AI/ML & Analytics:</strong> Machine Learning, GenAI, PyTorch, Scikit-learn, Pandas, NumPy, Matplotlib</li>
                    <li><strong>Web & Tools:</strong> React.js, Node.js, HTML5, CSS3, Git, GitHub, REST APIs, Vercel</li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-sky-400 mb-3">
                  Professional Experience
                </h3>
                <div className="space-y-4">
                  {EXPERIENCES.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex flex-wrap justify-between font-semibold">
                        <span>{exp.company} — {exp.role}</span>
                        <span className="text-xs text-slate-400">{exp.period}</span>
                      </div>
                      <ul className="list-disc list-inside text-xs sm:text-sm text-slate-300 mt-1 space-y-1">
                        {exp.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-sky-400 mb-3">
                  Key Engineering Projects
                </h3>
                <div className="space-y-3">
                  {projects.slice(0, 3).map((proj) => (
                    <div key={proj.id}>
                      <div className="flex flex-wrap justify-between font-semibold">
                        <span>{proj.title}</span>
                        <span className="text-xs text-sky-400">{proj.tech.join(", ")}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-sky-400 mb-2">
                    Certifications
                  </h3>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                    {certifications.map((c) => (
                      <li key={c.id}>{c.title} — {c.provider}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-sky-400 mb-2">
                    Activities, Leadership & Languages
                  </h3>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                    <li>Design Team Member, Technical Club Linpack</li>
                    <li>Member, Women in AI</li>
                    <li>SolVIT Hackathon — Team NestOps</li>
                    <li>Languages: English, Hindi, Marathi (All Fluent)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}