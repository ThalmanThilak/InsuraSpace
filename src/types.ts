export interface ExpatProfile {
  name: string;
  nationality: string;
  age: number;
  job: string;
  salary: number;
  currentPolicies: string[];
  yearsInDE: number;
  status?: "Client" | "Lead";
  email?: string;
  notes?: string;
}

export interface TerminalMessage {
  id: string;
  command: string;
  response: string;
  timestamp: string;
  type: string;
}

export interface PresetCard {
  title: string;
  command: string;
  description: string;
}

export interface HolidayFestival {
  id: string;
  country: string;
  name: string;
  date: string; // YYYY-MM-DD
  community: string;
  description: string;
}

export interface EmailAlertSim {
  id: string;
  holidayId: string;
  holidayName: string;
  country: string;
  date: string;
  sentAt: string;
  subject: string;
  body: string;
}

export interface AgentUser {
  email: string;
  name: string;
  company?: string;
  passwordHash: string;
  gdprConsent: boolean;
  gdprConsentTimestamp: string;
}

