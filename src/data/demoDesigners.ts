import type { Designer } from "../types";

export const seedDesigners: Designer[] = [
  {
    id: "designer-mira",
    name: "Mock Designer Alpha",
    organization: "Demo Biofoundry",
    role: "Certified DNA Designer",
    email: "designer.alpha@example.org",
    certificationId: "CERT-DES-2026-1042",
    certified: true,
  },
  {
    id: "designer-guest",
    name: "Guest Researcher",
    organization: "Independent Prototype Lab",
    role: "Uncertified submitter",
    email: "guest@example.org",
    certificationId: "PENDING-REVIEW",
    certified: false,
  },
];
