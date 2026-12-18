// Single source of truth for the site. Mirrors /public/Ishaan_Jamwal_Resume.pdf.

export const DATA = {
  name: "Ishaan Jamwal",
  url: "https://ishaanjamwal.netlify.app",
  location: "Hamilton, Ontario",
  role: "Associate Systems Developer",
  company: "Cooperators",
  description:
    "Systems developer at Cooperators building Guidewire PolicyCenter features in Java and Gosu. McMaster Computer Science grad who trains vision models and builds local LLM pipelines on the side.",
  email: "officialishaanjamwal@gmail.com",
  links: {
    github: "https://github.com/Jamwali",
    linkedin: "https://www.linkedin.com/in/jamwali/",
    resume: "/Ishaan_Jamwal_Resume.pdf",
    source: "https://github.com/Jamwali/MagicPortfolio",
  },

  education: {
    school: "McMaster University",
    degree: "B.A.Sc., Computer Science",
    start: "Sep 2021",
    end: "Apr 2026",
    location: "Hamilton, ON",
  },

  // Ordered by how much I want them read, not strictly by date.
  work: [
    {
      company: "Cooperators",
      role: "Associate Systems Developer",
      start: "Nov 2026",
      end: "Present",
      location: "Burlington, ON",
      stack: ["Guidewire PolicyCenter", "Gosu", "Java", "GUnit / JUnit", "REST / SOAP", "Jira"],
      points: [
        "Implementing features in Guidewire PolicyCenter with Gosu and Java: product model changes, PCF screens, business rules and workflows across all 5 stages of the Commercial P&C AMTB policy lifecycle (submission, quoting, issuance, renewals, endorsements).",
        "Building and maintaining integrations between PolicyCenter and internal and external systems across 3 patterns: REST/SOAP web services, messaging, and batch processes.",
        "Writing unit tests with GUnit and JUnit, supporting SIT and UAT, and triaging defects through to deployment on an Agile team (Jira, Git, Guidewire Studio).",
      ],
    },
    {
      company: "MoMacMo",
      role: "Software Developer Intern",
      start: "Jun 2023",
      end: "Dec 2023",
      location: "Remote, Canada",
      stack: ["Python", "AWS EC2", "TigerVNC", "ngrok"],
      points: [
        "Deployed and optimized large geophysical datasets on Microscopium, a Python visualization platform on AWS, improving visualization performance by 30%.",
        "Provisioned and configured AWS EC2 infrastructure with remote access over TigerVNC and secure tunnelling through ngrok, cutting environment setup time by 50%.",
      ],
    },
  ],

  // Kept deliberately quiet on the page.
  support: {
    company: "Cooperators",
    role: "Associate Technical Support Analyst",
    when: "Sep 2024 – Aug 2025, Jun 2026 – Nov 2026",
    summary: "Automated ServiceNow ticket handling with PowerShell (−40% manual time) while closing 80+ tickets a month at 95% SLA.",
    points: [
      "Resolved 80+ Windows/macOS tickets a month in ServiceNow at 95% SLA compliance, supporting executive stakeholders.",
      "Ran incident and problem management and root-cause analysis with cross-functional teams and vendors, improving resolution time by 20%.",
      "Wrote PowerShell automation against the ServiceNow APIs to streamline ticket processing, reducing manual processing time by 40%.",
    ],
  },

  projects: [
    {
      slug: "nexderm",
      name: "NexDerm",
      tagline: "AI skin disease classifier",
      when: "Sep 2025 – Apr 2026",
      stack: ["PyTorch", "FastAPI", "PostgreSQL", "React Native", "Docker", "AWS"],
      metrics: [
        { k: "36.7k", v: "dermatology images" },
        { k: "80%", v: "validation accuracy" },
        { k: "3", v: "architectures compared" },
      ],
      points: [
        "Trained CLIP, DenseNet and ResNet models in PyTorch on McMaster's HPC cluster for multi-class skin disease classification (10+ GB dataset).",
        "Built the whole ML pipeline: preprocessing, augmentation, hyperparameter tuning, training and evaluation.",
        "Shipped a full-stack app with REST APIs and PostgreSQL for secure image upload and real-time inference.",
      ],
      href: "https://github.com/NexSpend/NexDerm",
    },
    {
      slug: "rag",
      name: "Local RAG Chatbot",
      tagline: "Private, offline Q&A over restaurant reviews",
      when: "Oct 2025 – Jan 2026",
      stack: ["LangChain", "Ollama", "llama3.2", "ChromaDB", "Python"],
      metrics: [
        { k: "<2s", v: "response latency" },
        { k: "top-5", v: "similarity retrieval" },
        { k: "0", v: "bytes leave the machine" },
      ],
      points: [
        "Semantic search over restaurant reviews with vector embeddings stored in ChromaDB.",
        "LangChain retrieval pipeline: top-5 similarity search, then prompt templates that inject the retrieved context to keep answers grounded.",
        "Fully local inference with llama3.2 through Ollama, answering in under 2 seconds.",
      ],
      href: "",
    },
  ],

  archive: [
    { name: "Stock Predictor", what: "ML trend forecasting, Streamlit", year: "2024", href: "https://github.com/Jamwali/StockPrediction", live: "https://stockprediction-nnbylue6ajcemujyqiegpc.streamlit.app" },
    { name: "URL Shortener", what: "FastAPI + SQLite, optional Redis rate limiting", year: "2024", href: "https://github.com/Jamwali/URL-Shortner", live: "" },
    { name: "Password Manager", what: "Python desktop app with encrypted storage", year: "2024", href: "https://github.com/Jamwali/Password-Manager", live: "" },
    { name: "This website", what: "Next.js, three.js, hand-written GLSL", year: "2026", href: "https://github.com/Jamwali/MagicPortfolio", live: "" },
  ],

  skills: {
    Languages: ["Python", "Java", "C/C++", "JavaScript", "TypeScript", "SQL", "HTML", "CSS", "PowerShell", "Bash"],
    Frameworks: ["PyTorch", "TensorFlow", "scikit-learn", "NumPy", "Pandas", "React", "Node.js", "Tailwind CSS", "LangChain", "REST APIs", "PostgreSQL"],
    Tools: ["Git", "GitHub", "VS Code", "JupyterHub", "AWS", "Docker", "Postman", "Jira", "Power BI", "ServiceNow", "Linux"],
  },
} as const;
