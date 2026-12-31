export const TABS = [
  { id: "summary", label: "SUMMARY" },
  { id: "experience", label: "EXPERIENCE" },
  { id: "education", label: "EDUCATION" },
  { id: "certs", label: "CERTS" },
  { id: "projects", label: "PROJECTS" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export const TAB_IDS = TABS.map((tab) => tab.id) as readonly TabId[];
