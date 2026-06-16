import React from "react";

type P = { className?: string };
const base = (path: React.ReactNode, vb = "0 0 24 24") => (p: P) => (
  <svg
    viewBox={vb}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={p.className ?? "w-5 h-5"}
  >
    {path}
  </svg>
);

export const IconDashboard = base(<><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>);
export const IconBox = base(<><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></>);
export const IconDownload = base(<><path d="M12 3v12" /><path d="M7 11l5 4 5-4" /><path d="M5 21h14" /></>);
export const IconStore = base(<><path d="M4 9l1-5h14l1 5" /><path d="M4 9a3 3 0 006 0 3 3 0 006 0 3 3 0 004 0" /><path d="M5 9v11h14V9" /><path d="M9 20v-5h6v5" /></>);
export const IconSync = base(<><path d="M3 12a9 9 0 0115-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 01-15 6.7L3 16" /><path d="M3 21v-5h5" /></>);
export const IconTag = base(<><path d="M20.5 13.5L12 22l-9-9V3h10l7.5 7.5a2 2 0 010 3z" /><circle cx="7.5" cy="7.5" r="1.3" /></>);
export const IconChart = base(<><path d="M3 3v18h18" /><path d="M7 14l3-3 3 3 5-6" /></>);
export const IconCart = base(<><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.5 13h11l2-9H6" /></>);
export const IconReport = base(<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8M8 17h6" /></>);
export const IconBell = base(<><path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 01-3.4 0" /></>);
export const IconSettings = base(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></>);
export const IconList = base(<><path d="M8 6h13M8 12h13M8 18h13" /><circle cx="3.5" cy="6" r="1" /><circle cx="3.5" cy="12" r="1" /><circle cx="3.5" cy="18" r="1" /></>);
export const IconSearch = base(<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></>);
export const IconChevron = base(<path d="M9 6l6 6-6 6" />);
export const IconChevronDown = base(<path d="M6 9l6 6 6-6" />);
export const IconPlus = base(<><path d="M12 5v14M5 12h14" /></>);
export const IconCheck = base(<path d="M5 13l4 4L19 7" />);
export const IconAlert = base(<><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L14.7 3.9a2 2 0 00-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>);
export const IconEdit = base(<><path d="M11 4H4v16h16v-7" /><path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z" /></>);
export const IconHistory = base(<><path d="M3 3v5h5" /><path d="M3.05 13A9 9 0 106 5.3L3 8" /><path d="M12 7v5l4 2" /></>);
export const IconExternal = base(<><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><path d="M15 3h6v6" /><path d="M10 14L21 3" /></>);
export const IconFilter = base(<path d="M4 4h16l-6 8v6l-4 2v-8z" />);
export const IconUsers = base(<><circle cx="9" cy="8" r="3.2" /><path d="M2.5 20a6.5 6.5 0 0113 0" /><path d="M16 5.5a3.2 3.2 0 010 6" /><path d="M16.5 14a6.5 6.5 0 014 6" /></>);
export const IconShield = base(<><path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z" /><path d="M9 12l2 2 4-4" /></>);
export const IconClock = base(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const IconDollar = base(<><path d="M12 2v20" /><path d="M17 6.5C17 4.6 14.8 3.5 12 3.5S7 4.6 7 6.5 9.2 9.5 12 10s5 1.5 5 3.5-2.2 3-5 3-5-1.1-5-3" /></>);
export const IconTrendUp = base(<><path d="M3 17l6-6 4 4 8-8" /><path d="M21 7v6h-6" /></>);
export const IconLogout = base(<><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>);
export const IconMenu = base(<><path d="M3 6h18M3 12h18M3 18h18" /></>);
export const IconX = base(<><path d="M18 6L6 18M6 6l12 12" /></>);
export const IconPlay = base(<path d="M6 4l14 8-14 8z" />);
export const IconPause = base(<><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></>);
export const IconGlobe = base(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 000 18 14 14 0 000-18z" /></>);
export const IconDoc = base(<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6" /></>);
export const IconStar = base(<path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z" />);
export const IconArrowRight = base(<><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></>);
export const IconCpu = base(<><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4" /></>);
