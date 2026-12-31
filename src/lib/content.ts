export const impact = [
  {
    title: "POS Modernization",
    detail: "Contributing to migration from monolith to modular C++ architecture at Tlantic.",
  },
  {
    title: "Build + Tooling",
    detail: "Bazel build workflows, static analysis tools, and formatting automation for engineering consistency.",
  },
  {
    title: "Service Contracts",
    detail: "gRPC and Protobuf integration across modular components for reliable backend communication.",
  },
];

export const experience = [
  {
    role: "Software Engineer",
    company: "ALTEN (for ASML)",
    period: "May 2026 - Present",
    current: true,
    bullets: [
      "Working on the ASML project, focused on build systems and large-scale C++ environments.",
      "Contributing to development workflows and tooling in complex C++ codebases.",
    ],
  },
  {
    role: "Associate Software Developer",
    company: "Tlantic (for Sonae)",
    period: "Feb 2026 - May 2026",
    bullets: [
      "Developing code generation, versioning, and build/deployment workflows in a modular Bazel-based POS architecture.",
      "Building internal diagnostics tooling and resolving Linux system-level issues across module lifecycle and service behavior.",
      "Supporting modular communication through Protocol Buffers and gRPC integrations.",
    ],
  },
  {
    role: "Junior Software Developer",
    company: "Tlantic (for Sonae)",
    period: "Mar 2025 - Feb 2026",
    bullets: [
      "Contributed to the Unifo Modularization Project for Sonae POS.",
      "Maintained Bazel builds, protobuf contracts, and gRPC integrations.",
      "Built internal static analysis and formatting tooling.",
      "Advocated for moving the team from Qt Creator to VS Code and ran knowledge-transfer sessions on the new setup; most of the team now uses VS Code.",
      "With two colleagues, piloted agentic development workflows during the modularization work, starting with Microsoft Copilot in VS Code.",
    ],
  },
  {
    role: "Trainee Software Developer",
    company: "Tlantic (for Sonae)",
    period: "Jul 2024 - Mar 2025",
    bullets: [
      "Delivered customer data feature across UI and API layers.",
      "Resolved QA and production issues in retail POS workflows.",
    ],
  },
  {
    role: "3D Printing Engineer",
    company: "Braga3DPrint",
    period: "Apr 2023 - Jun 2024",
    bullets: [
      "Published 200+ models with 100,000+ downloads.",
      "Ranked 6th most-followed designer on MakerWorld (Feb 19, 2024).",
    ],
  },
  {
    role: "Software Development Intern",
    company: "Tlantic",
    period: "Sep 2020 - Aug 2021",
    bullets: [
      "Co-developed a mobile POS app using React Native.",
      "Integrated existing Tlantic services for retail flows.",
    ],
  },
];

export const tlanticJourney = experience.filter((item) => item.company === "Tlantic (for Sonae)").slice(0, 3);
export const currentExperience = experience.find((item) => item.current) ?? experience[0];
export const otherExperience = experience.filter(
  (item) =>
    item !== currentExperience && !(item.company === "Tlantic (for Sonae)" && tlanticJourney.includes(item)),
);

export const skills = [
  { label: "C++", url: "https://isocpp.org/" },
  { label: "Bazel", url: "https://bazel.build/" },
  { label: "gRPC", url: "https://grpc.io/docs/" },
  { label: "Protobuf", url: "https://protobuf.dev/" },
  { label: "Distributed Systems", url: "https://en.wikipedia.org/wiki/Distributed_computing" },
  { label: "SQL", url: "https://www.postgresql.org/docs/" },
  { label: "Build Systems", url: "https://bazel.build/concepts/build-ref" },
  { label: "Developer Tooling", url: "https://martinfowler.com/articles/continuousIntegration.html" },
];

export const publication = {
  title: "Classification of Polycystic Ovary Syndrome Based on Correlation Weight Using Machine Learning",
  publisher: "IGI Global",
  date: "Apr 1, 2022",
  summary:
    "Machine learning and data mining methods were applied to distinguish PCOS patients from healthy individuals. The best-performing model (Random Forest, built in RapidMiner) reached 93.06% accuracy, 92.66% precision, 93.52% sensitivity, and 92.59% specificity.",
  link: "https://www.igi-global.com/book/big-data-analytics-artificial-intelligence/276086",
  orcid: "https://orcid.org/0000-0002-3068-4074",
};

export const certifications = [
  {
    title: "AI Fluency: Framework & Foundations",
    issuer: "Anthropic",
    issued: "May 2026",
    credentialId: "pypiq3rpyxx2",
    link: "https://verify.skilljar.com/c/pypiq3rpyxx2",
    category: "featured",
  },
  {
    title: "Claude Code in Action",
    issuer: "Anthropic",
    issued: "May 2026",
    credentialId: "tpmt3ucc4ior",
    link: "https://verify.skilljar.com/c/tpmt3ucc4ior",
    category: "featured",
  },
  {
    title: "Introduction to Claude Cowork",
    issuer: "Anthropic",
    issued: "May 2026",
    credentialId: "5mu4h6ximrif",
    link: "https://verify.skilljar.com/c/5mu4h6ximrif",
    category: "featured",
  },
  {
    title: "Claude Code 101",
    issuer: "Anthropic",
    issued: "May 2026",
    credentialId: "7qqr4zv9mrsd",
    link: "https://verify.skilljar.com/c/7qqr4zv9mrsd",
    category: "featured",
  },
  {
    title: "Claude 101",
    issuer: "Anthropic",
    issued: "May 2026",
    credentialId: "9634dq9odak8",
    link: "https://verify.skilljar.com/c/9634dq9odak8",
    category: "featured",
  },
  {
    title: "Structural Design Patterns in Modern C++",
    issuer: "Udemy",
    issued: "Jan 2026",
    credentialId: "UC-533531f0-b3ca-4595-8a56-db4ecbe7e7f1",
    link: "https://www.udemy.com/certificate/UC-533531f0-b3ca-4595-8a56-db4ecbe7e7f1/",
    category: "other",
  },
  {
    title: "Object Oriented Programming and Design Crash Course",
    issuer: "Udemy Business",
    issued: "Aug 2024",
    credentialId: "UC-1a1d89c7-3bac-4361-a653-930a168001b9",
    link: "https://www.udemy.com/certificate/UC-1a1d89c7-3bac-4361-a653-930a168001b9/",
    category: "other",
  },
  {
    title: "Beginning C++ Programming - From Beginner to Beyond",
    issuer: "Udemy Business",
    issued: "Aug 2024",
    credentialId: "UC-bb5e4a4c-3ea0-42c4-a19b-d37231c1d768",
    link: "https://www.udemy.com/certificate/UC-bb5e4a4c-3ea0-42c4-a19b-d37231c1d768/",
    category: "other",
  },
  {
    title: "React Native: Develop Native APPs for Android and iOS",
    issuer: "Udemy",
    issued: "Oct 2020",
    credentialId: "UC-70684d0a-2174-4ff4-9ec5-41d4a259b271",
    link: "https://www.udemy.com/certificate/UC-70684d0a-2174-4ff4-9ec5-41d4a259b271/",
    category: "other",
  },
];

export type Certification = (typeof certifications)[number];

export const featuredCertifications = certifications.filter((cert) => cert.category === "featured");
export const otherCertifications = certifications.filter((cert) => cert.category === "other");
