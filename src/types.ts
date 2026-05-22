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
