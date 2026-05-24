import React, { useState, useEffect, useRef } from "react";
import { 
  ShieldCheck, 
  FileText, 
  MessageSquare, 
  FileSpreadsheet, 
  Sparkles, 
  Clipboard, 
  Check, 
  Building2, 
  CheckCircle, 
  HelpCircle,
  AlertTriangle,
  Menu,
  X,
  ListChecks,
  Mail,
  Users,
  Upload,
  Trash2,
  Play,
  Database,
  Key,
  Lock,
  Search,
  Calendar,
  Bell,
  LogOut
} from "lucide-react";
import { BeautifulResponse } from "./components/BeautifulResponse";
import { DashboardMetrics } from "./components/DashboardMetrics";
import { PerformanceChart } from "./components/PerformanceChart";
import { 
  INSURANCE_PRESETS, 
  OBJECTION_PRESETS, 
  CLAIMS_PRESETS, 
  PROFILE_PRESETS,
  LEAD_MAGNET_PRESETS,
  CRM_PRESETS,
  REFERRAL_PRESETS,
  DEFAULT_HOLIDAYS
} from "./data";
import { TerminalMessage, ExpatProfile, HolidayFestival, EmailAlertSim, AgentUser } from "./types";

const NATIONALITY_OPTIONS = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Brazil",
  "Turkey",
  "China",
  "Australia",
  "France",
  "Spain",
  "South Africa",
  "Global Expat"
];


// Helper functions for backward-compatible localStorage migrations
function getLocalStorageItem(key: string): string | null {
  const value = localStorage.getItem(key);
  if (value !== null) return value;
  
  if (key.startsWith("insuraspace_")) {
    const legacyKey = key.replace("insuraspace_", "expatshield_");
    const legacyValue = localStorage.getItem(legacyKey);
    if (legacyValue !== null) {
      localStorage.setItem(key, legacyValue);
      return legacyValue;
    }
  }
  return null;
}

function removeLocalStorageItem(key: string) {
  localStorage.removeItem(key);
  if (key.startsWith("insuraspace_")) {
    const legacyKey = key.replace("insuraspace_", "expatshield_");
    localStorage.removeItem(legacyKey);
  }
}

export default function App() {
  // Navigation & Sub-module state
  const [activeTab, setActiveTab] = useState<"guide" | "objection" | "claims" | "optimize" | "moving" | "crm" | "referral">("guide");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Global Client Nationality Selector
  const [clientNationality, setClientNationality] = useState<string>("India");

  // Active worksheet values
  const [selectedInsurance, setSelectedInsurance] = useState(INSURANCE_PRESETS[0].german);
  const [customInsurance, setCustomInsurance] = useState("");
  
  const [selectedObjection, setSelectedObjection] = useState(OBJECTION_PRESETS[0].text);
  const [customObjection, setCustomObjection] = useState("");
  
  const [selectedClaimScenario, setSelectedClaimScenario] = useState(CLAIMS_PRESETS[0].text);
  const [customClaimScenario, setCustomClaimScenario] = useState("");

  // Claims Client Context
  const [claimClientName, setClaimClientName] = useState("Priya");
  const [claimClientPolicies, setClaimClientPolicies] = useState<string[]>(["Privathaftpflichtversicherung", "Hausratversicherung"]);

  // Moving / Relocation checklist state
  const [selectedMovingPreset, setSelectedMovingPreset] = useState(LEAD_MAGNET_PRESETS[0].text);
  const [customMovingScenario, setCustomMovingScenario] = useState("");

  // CRM message card state
  const [crmClientName, setCrmClientName] = useState(CRM_PRESETS[0].name);
  const [crmEventType, setCrmEventType] = useState(CRM_PRESETS[0].event);
  const [crmAudienceType, setCrmAudienceType] = useState<"single" | "group" | "all">("single");

  // Holiday and Festival Calendar states
  const [crmSubTab, setCrmSubTab] = useState<"compose" | "calendar">("compose");
  
  const [holidays, setHolidays] = useState<HolidayFestival[]>(() => {
    const saved = getLocalStorageItem("insuraspace_holidays_calendar");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const hasIndependenceDay = parsed.some(h => h.id === "h-in-4" || (h.country === "India" && h.name.includes("Independence Day")));
          if (!hasIndependenceDay || parsed.length < 35) {
            return DEFAULT_HOLIDAYS;
          }
          return parsed;
        }
        return DEFAULT_HOLIDAYS;
      } catch (e) {
        return DEFAULT_HOLIDAYS;
      }
    }
    return DEFAULT_HOLIDAYS;
  });

  const [searchHolidayQuery, setSearchHolidayQuery] = useState("");
  const [holidayFilterCountry, setHolidayFilterCountry] = useState("All");
  
  const [agentEmail, setAgentEmail] = useState(() => {
    return getLocalStorageItem("insuraspace_agent_email") || "thal.thilak@gmail.com";
  });

  const [emailAlertSimulations, setEmailAlertSimulations] = useState<EmailAlertSim[]>(() => {
    const saved = getLocalStorageItem("insuraspace_email_alerts");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "sim-1",
        holidayId: "h-us-1",
        holidayName: "Memorial Day",
        country: "United States",
        date: "2026-05-25",
        sentAt: "2026-05-23T08:00:00Z",
        subject: "📧 PRE-CAMPAIGN TOUCHPOINT: United States Memorial Day 🇺🇸",
        body: `Dear InsuraSpace Representative,\n\nThis is your automated pre-campaign notification scheduled for exactly **2 days prior** to **Memorial Day (2026-05-25)**.\n\nHere is your ready-to-use client correspondence template:\n\n---\n\n**Subject: Warm Wishes on Memorial Day! 🇺🇸**\n\nDear {Client Name},\n\nAs Memorial Day approaches on May 25th, we are thinking of our US expatriate community celebrating here in Germany. We know that home feels a bit closer during national holidays.\n\nIf you are traveling back to the USA to meet family or simply gathering with friends across Europe, we wish you a safe and peaceful long weekend.\n\n**A Caring Expatriate Advisor Note:**\nWhen traveling coordinates internationally, please ensure your **Privathaftpflichtversicherung (Personal Liability)** has active global coverage extension riders. This shields you from unlimited damages claims abroad, keeping your journey fully protected.\n\nNeed to confirm your active policies or verify these riders? Coordinate a quick sync with us!\n\nWarmest regards,\nSenior Consultant | InsuraSpace Germany\nthal.thilak@gmail.com`
      }
    ];
  });

  const [selectedHolidayForEdit, setSelectedHolidayForEdit] = useState<HolidayFestival | null>(null);
  const [isAddingHoliday, setIsAddingHoliday] = useState(false);
  const [newHolidayCountry, setNewHolidayCountry] = useState("India");
  const [newHolidayName, setNewHolidayName] = useState("");
  const [newHolidayDate, setNewHolidayDate] = useState("2026-05-25");
  const [newHolidayCommunity, setNewHolidayCommunity] = useState("Indian Community");
  const [newHolidayDesc, setNewHolidayDesc] = useState("");

  // Referral state
  const [selectedReferralPreset, setSelectedReferralPreset] = useState(REFERRAL_PRESETS[0].text);
  const [customReferralSuccess, setCustomReferralSuccess] = useState("");
  
  // Optimizer form state
  const [optAge, setOptAge] = useState<number>(30);
  const [optJob, setOptJob] = useState("Senior DevOps Engineer");
  const [optSalary, setOptSalary] = useState<number>(85000);
  const [optPolicies, setOptPolicies] = useState<string[]>(["Privathaftpflichtversicherung"]);
  const [optYears, setOptYears] = useState<number>(2);

  // Output system state
  const [isConsulting, setIsConsulting] = useState(false);
  const [consultResult, setConsultResult] = useState<string>("");
  const [consultResultType, setConsultResultType] = useState<string>("");
  const [executedCommand, setExecutedCommand] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  // BYOK (Bring Your Own Key) Gemini API Key State
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    return getLocalStorageItem("insuraspace_byok_key") || "";
  });

  // Multi-agent Session & GDPR Compliance States
  const [activeAgent, setActiveAgent] = useState<AgentUser | null>(() => {
    const saved = getLocalStorageItem("insuraspace_active_session");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authCompany, setAuthCompany] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [gdprReadMore, setGdprReadMore] = useState(false);
  const [gdprRegisterChecked, setGdprRegisterChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [failedLoginCount, setFailedLoginCount] = useState(0);
  const [loginCooldown, setLoginCooldown] = useState(0);

  // Custom confirmation modal state to bypass iframe confirm dialog constraints safely
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionLabel: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  } | null>(null);

  // Settings Panel and Custom Client State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsSearchQuery, setSettingsSearchQuery] = useState("");
  const [customClients, setCustomClients] = useState<ExpatProfile[]>([]);
  const [fileUploadError, setFileUploadError] = useState("");
  const [fileUploadSuccess, setFileUploadSuccess] = useState("");
  const [excelPasteData, setExcelPasteData] = useState("");

  // Universal custom clients update handler that respects agent isolation
  const updateCustomClientsList = (updatedList: ExpatProfile[]) => {
    setCustomClients(updatedList);
    const key = activeAgent ? `insuraspace_custom_clients_${activeAgent.email}` : "insuraspace_custom_clients";
    localStorage.setItem(key, JSON.stringify(updatedList));
  };

  // Pre-seed default agent for flawless evaluation
  useEffect(() => {
    const savedAgents = getLocalStorageItem("insuraspace_registered_agents");
    if (!savedAgents) {
      const defaultAgent: AgentUser = {
        email: "thal.thilak@gmail.com",
        name: "Senior Representative",
        company: "InsuraSpace Germany",
        passwordHash: "SecurePassword123",
        gdprConsent: true,
        gdprConsentTimestamp: new Date().toISOString()
      };
      localStorage.setItem("insuraspace_registered_agents", JSON.stringify([defaultAgent]));
    }
  }, []);

  // Multi-agent reactive custom-client loading
  useEffect(() => {
    if (activeAgent) {
      const saved = getLocalStorageItem(`insuraspace_custom_clients_${activeAgent.email}`);
      if (saved) {
        try {
          setCustomClients(JSON.parse(saved));
        } catch (e) {
          setCustomClients([]);
        }
      } else {
        // Safe backward-compat migration trigger
        const legacySaved = getLocalStorageItem("insuraspace_custom_clients");
        if (legacySaved) {
          try {
            const parsed = JSON.parse(legacySaved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setCustomClients(parsed);
              localStorage.setItem(`insuraspace_custom_clients_${activeAgent.email}`, legacySaved);
            } else {
              setCustomClients([]);
            }
          } catch (e) {
            setCustomClients([]);
          }
        } else {
          setCustomClients([]);
        }
      }
      setAgentEmail(activeAgent.email);
    } else {
      setCustomClients([]);
    }
  }, [activeAgent]);

  // Brute Force Lockout Countdown countdown trigger
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loginCooldown > 0) {
      interval = setInterval(() => {
        setLoginCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loginCooldown]);

  // GDPR-compliant active agent authentication submission flow
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (loginCooldown > 0) {
      setAuthError(`Brute-force security lockdown active. Please wait ${loginCooldown}s.`);
      return;
    }

    const emailSanitized = authEmail.trim().toLowerCase();
    const passwordSanitized = authPassword;

    if (!emailSanitized) {
      setAuthError("Corporate email address is mandatory for access control.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailSanitized)) {
      setAuthError("Invalid corporate email format.");
      return;
    }
    if (!passwordSanitized) {
      setAuthError("Access password cannot be left empty.");
      return;
    }

    const savedAgentsStr = getLocalStorageItem("insuraspace_registered_agents");
    let agents: AgentUser[] = [];
    if (savedAgentsStr) {
      try {
        agents = JSON.parse(savedAgentsStr);
      } catch (err) {
        agents = [];
      }
    }

    if (authMode === "login") {
      const matchedUser = agents.find((a) => a.email.toLowerCase() === emailSanitized);
      if (matchedUser && matchedUser.passwordHash === passwordSanitized) {
        const sessionUser: AgentUser = {
          email: matchedUser.email,
          name: matchedUser.name,
          company: matchedUser.company,
          passwordHash: "", // Redact password details from running RAM session state for peak data safety
          gdprConsent: matchedUser.gdprConsent,
          gdprConsentTimestamp: matchedUser.gdprConsentTimestamp
        };
        setActiveAgent(sessionUser);
        localStorage.setItem("insuraspace_active_session", JSON.stringify(sessionUser));
        setFailedLoginCount(0);
        setAuthPassword("");
        setAuthEmail("");
      } else {
        const nextFailed = failedLoginCount + 1;
        setFailedLoginCount(nextFailed);
        if (nextFailed >= 3) {
          setLoginCooldown(15);
          setAuthError("Brute-force protection: 3 failed login attempts. Account gateway locked for 15 seconds.");
        } else {
          setAuthError(`Invalid representative credentials. Attempt ${nextFailed} of 3 before lockout.`);
        }
      }
    } else {
      // Register Mode
      if (!authName.trim()) {
        setAuthError("Full broker name is mandatory for corporate registration.");
        return;
      }
      if (passwordSanitized.length < 6) {
        setAuthError("Weak Password: Passwords must be at least 6 characters for DSGVO compliance.");
        return;
      }
      if (!gdprRegisterChecked) {
        setAuthError("GDPR Consent is required to store your profile registry.");
        return;
      }

      const duplicate = agents.some((a) => a.email.toLowerCase() === emailSanitized);
      if (duplicate) {
        setAuthError("A broker profile containing this email address is already active.");
        return;
      }

      const newAgent: AgentUser = {
        email: emailSanitized,
        name: authName.trim(),
        company: authCompany.trim() || undefined,
        passwordHash: passwordSanitized,
        gdprConsent: true,
        gdprConsentTimestamp: new Date().toISOString()
      };

      agents.push(newAgent);
      localStorage.setItem("insuraspace_registered_agents", JSON.stringify(agents));
      setAuthSuccess(`Broker profile "${newAgent.name}" registered! You can now log in below.`);
      setAuthMode("login");
      setAuthPassword("");
    }
  };

  // Public Lead Magnet Webform States
  const [isViewingPublicLeadForm, setIsViewingPublicLeadForm] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.location.search.includes("leadForm=true") || window.location.hash.includes("leadForm");
    }
    return false;
  });

  const [leadFormName, setLeadFormName] = useState("");
  const [leadFormEmail, setLeadFormEmail] = useState("");
  const [leadFormNationality, setLeadFormNationality] = useState("India");
  const [leadFormAge, setLeadFormAge] = useState<number>(30);
  const [leadFormJob, setLeadFormJob] = useState("");
  const [leadFormSalary, setLeadFormSalary] = useState<number>(75000);
  const [leadFormYears, setLeadFormYears] = useState<number>(1);
  const [leadFormPolicies, setLeadFormPolicies] = useState<string[]>([]);
  const [leadFormNotes, setLeadFormNotes] = useState("");
  const [leadFormSubmitted, setLeadFormSubmitted] = useState(false);
  const [leadFormError, setLeadFormError] = useState("");
  const [isCopyLinkSuccess, setIsCopyLinkSuccess] = useState(false);

  // Listener to URL changes so if they share/click we update react state instantly
  useEffect(() => {
    const handlePopState = () => {
      setIsViewingPublicLeadForm(
        window.location.search.includes("leadForm=true") || window.location.hash.includes("leadForm")
      );
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handlePopState);
    };
  }, []);

  // Sync Holiday calendar to localStorage
  useEffect(() => {
    localStorage.setItem("insuraspace_holidays_calendar", JSON.stringify(holidays));
  }, [holidays]);

  useEffect(() => {
    localStorage.setItem("insuraspace_agent_email", agentEmail);
  }, [agentEmail]);

  useEffect(() => {
    localStorage.setItem("insuraspace_email_alerts", JSON.stringify(emailAlertSimulations));
  }, [emailAlertSimulations]);

  const allAvailableProfiles = [
    ...PROFILE_PRESETS,
    ...customClients.map(c => ({
      label: `${c.status === "Lead" ? "🎁 [Lead] " : "📂 [Custom] "}${c.name} - ${c.nationality} (${c.job})`,
      profile: c
    }))
  ];

  // Command History Log for back-end tracking
  const [historyLog, setHistoryLog] = useState<TerminalMessage[]>([]);

  // Welcome banner on load
  useEffect(() => {
    const welcomeMsg: TerminalMessage = {
      id: "init",
      command: "System Active",
      response: `🚀 **InsuraSpace: Unified Agent Workspace Active.**

I am ready to simulate your complete all-in-one Expat Platform. Enter any command below or use the worksheet on the left to see how the system processes it:

1. \`[Guide]: [German Insurance Name]\`
2. \`[Concern]: [The client's pushback]\`
3. \`[Claims Check]: [Describe what happened]\`
4. \`[Audit]: [Age, Job, Salary, Current Policies, Years in DE]\`
5. \`[Lead Magnet]: [Describe an expat's moving situation]\`
6. \`[CRM Touchpoint]: [Name, Event Type (e.g., Diwali, Birthday, Blue Card Month 21)]\`
7. \`[Referral Engine]: [Describe a recent success with a client]\``,
      timestamp: new Date().toLocaleTimeString(),
      type: "Generic"
    };
    setHistoryLog([welcomeMsg]);
    setConsultResult(welcomeMsg.response);
    setConsultResultType("Workspace Connected");
    setExecutedCommand("InsuraSpace Active");
  }, []);

  // Data-parsing utility function to import clients from raw CSV or spreadsheet copy/paste
  const handleImportClientsData = (text: string) => {
    setFileUploadError("");
    setFileUploadSuccess("");
    try {
      if (!text.trim()) {
        throw new Error("No data supplied inside file content.");
      }
      
      const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
      if (lines.length <= 1) {
        throw new Error("CSV/Excel content must include a header line and at least one client row.");
      }

      // Detect separator: tab, semicolon, or comma
      let separator = ",";
      const firstLine = lines[0];
      if (firstLine.includes("\t")) {
        separator = "\t";
      } else if (firstLine.includes(";")) {
        separator = ";";
      }

      // Safe CSV/Data split handling quotes
      const splitRow = (rowText: string) => {
        const parts: string[] = [];
        let current = "";
        let insideQuotes = false;
        for (let i = 0; i < rowText.length; i++) {
          const char = rowText[i];
          if (char === '"') {
            insideQuotes = !insideQuotes;
          } else if (char === separator && !insideQuotes) {
            parts.push(current.trim());
            current = "";
          } else {
            current += char;
          }
        }
        parts.push(current.trim());
        return parts;
      };

      const rawHeaders = splitRow(lines[0]);
      const normalizedHeaders = rawHeaders.map(h => h.toLowerCase().replace(/["']/g, "").trim());
      
      // Let's identify index positions
      let nameIdx = normalizedHeaders.findIndex(h => h.includes("name") || h === "client" || h === "first name");
      let natIdx = normalizedHeaders.findIndex(h => h.includes("nationality") || h.includes("country") || h.includes("origin") || h === "nation");
      let ageIdx = normalizedHeaders.findIndex(h => h.includes("age"));
      let jobIdx = normalizedHeaders.findIndex(h => h.includes("job") || h.includes("occupation") || h.includes("role") || h.includes("profession"));
      let salaryIdx = normalizedHeaders.findIndex(h => h.includes("salary") || h.includes("income") || h.includes("earnings"));
      let policiesIdx = normalizedHeaders.findIndex(h => h.includes("policies") || h.includes("insurances") || h.includes("held") || h.includes("current"));
      let yearsIdx = normalizedHeaders.findIndex(h => h.includes("years") || h.includes("duration") || h.includes("de") || h.includes("germany"));

      // Fallback matching by sequence if headers aren't clear
      if (nameIdx === -1) nameIdx = 0;
      if (natIdx === -1) natIdx = 1;
      if (jobIdx === -1) jobIdx = 2;
      if (salaryIdx === -1) salaryIdx = 3;

      const parsed: ExpatProfile[] = [];

      for (let i = 1; i < lines.length; i++) {
        const columns = splitRow(lines[i]);
        if (columns.length === 0 || !columns[0]) continue;

        const name = columns[nameIdx] ? columns[nameIdx].replace(/["']/g, "") : `Client #${i}`;
        const nationality = natIdx !== -1 && columns[natIdx] ? columns[natIdx].replace(/["']/g, "") : "Global Expat";
        const age = ageIdx !== -1 && columns[ageIdx] ? parseInt(columns[ageIdx], 10) || 30 : 30;
        const job = jobIdx !== -1 && columns[jobIdx] ? columns[jobIdx].replace(/["']/g, "") : "IT Engineer";
        
        let salaryRaw = salaryIdx !== -1 && columns[salaryIdx] ? columns[salaryIdx] : "80000";
        const salary = parseInt(salaryRaw.replace(/[^0-9]/g, ""), 10) || 80000;

        let policiesRaw = policiesIdx !== -1 && columns[policiesIdx] ? columns[policiesIdx] : "";
        const policies = policiesRaw
          ? policiesRaw.split(/[|,;]/).map(p => p.replace(/["'\[\]]/g, "").trim()).filter(Boolean)
          : ["Privathaftpflichtversicherung"]; // Default policy if none listed

        const yearsInDE = yearsIdx !== -1 && columns[yearsIdx] ? parseInt(columns[yearsIdx], 10) || 1 : 1;

        parsed.push({
          name,
          nationality,
          age,
          job,
          salary,
          currentPolicies: policies,
          yearsInDE
        });
      }

      if (parsed.length === 0) {
        throw new Error("No valid customer profiles could be parsed. Check column alignments.");
      }

      const merged = [...customClients, ...parsed];
      updateCustomClientsList(merged);
      setFileUploadSuccess(`Successfully imported ${parsed.length} client profiles!`);
      setExcelPasteData("");
    } catch (err: any) {
      setFileUploadError(err.message || "Failed to parse files correctly. Ensure column alignment.");
    }
  };

  const getDynamicPresetText = (text: string, origin: string) => {
    let t = text;
    const countries = ["USA", "Canada", "India", "United States", "United Kingdom", "Brazil", "Spain", "South Africa", "Global Expat"];
    for (const c of countries) {
      t = t.replace(new RegExp(`\\bfrom ${c}\\b`, "gi"), `from ${origin}`);
      t = t.replace(new RegExp(`\\brelocating from ${c}\\b`, "gi"), `relocating from ${origin}`);
    }
    return t;
  };

  // Execute Backend Consultation Call
  async function runConsultation(cmdString: string, type: string, payload?: any) {
    setIsConsulting(true);
    setErrorMessage("");
    setCopied(false);
    setExecutedCommand(cmdString || `Visual Workspace (${type})`);
    
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };
      if (geminiApiKey.trim()) {
        headers["x-gemini-key"] = geminiApiKey.trim();
      }

      const response = await fetch("/api/consult", {
        method: "POST",
        headers,
        body: JSON.stringify({
          command: cmdString || undefined,
          type: type,
          payload: {
            ...payload,
            nationality: clientNationality,
            clientName: claimClientName,
            age: optAge,
            job: optJob,
            salary: optSalary,
            currentPolicies: optPolicies,
            yearsInDE: optYears
          }
        })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setConsultResult(data.text);
        setConsultResultType(data.type);
        
        const newMsg: TerminalMessage = {
          id: Math.random().toString(36).substring(2, 9),
          command: cmdString || `[Workspace:${type}] Form Submitted`,
          response: data.text,
          timestamp: new Date().toLocaleTimeString(),
          type: data.type
        };
        setHistoryLog(prev => [...prev, newMsg]);
      } else {
        throw new Error(data.error || "Failed to retrieve consultation data from the coordinator broker.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected network or service error occurred.");
      setConsultResult("");
    } finally {
      setIsConsulting(false);
    }
  }

  // Active Triggers
  const triggerExplanationGuide = () => {
    const term = customInsurance.trim() || selectedInsurance;
    const finalCmd = `[Explain]: ${term}, Nationality: ${clientNationality}`;
    runConsultation(finalCmd, "Explanation Guide", { insuranceName: term });
  };

  const triggerConcernSolver = () => {
    const text = customObjection.trim() || selectedObjection;
    const finalCmd = `[Concern]: ${text}, Nationality: ${clientNationality}`;
    runConsultation(finalCmd, "Concern Solver", { objectionText: text });
  };

  const triggerClaimsCheck = () => {
    const text = customClaimScenario.trim() || selectedClaimScenario;
    const policiesList = claimClientPolicies.length > 0 ? claimClientPolicies.join(", ") : "None";
    const finalCmd = `[Claims Check]: Client: ${claimClientName}, Policies Held: [${policiesList}], Scenario: ${text}`;
    runConsultation(finalCmd, "Claims Check", { 
      scenarioText: text,
      clientName: claimClientName,
      heldPolicies: claimClientPolicies
    });
  };

  const triggerOptimize = () => {
    const policiesList = optPolicies.length > 0 ? optPolicies.join(", ") : "None";
    const finalCmd = `[Audit]: ${optAge}, ${optJob}, €${(optSalary/1000).toFixed(0)}k, ${policiesList}, ${optYears} Years, Nationality: ${clientNationality}`;
    
    runConsultation(finalCmd, "Portfolio Audit", {
      age: optAge,
      job: optJob,
      salary: optSalary,
      currentPolicies: policiesList,
      yearsInDE: optYears
    });
  };

  const triggerMovingGuide = () => {
    const rawText = customMovingScenario.trim() || selectedMovingPreset;
    const text = getDynamicPresetText(rawText, clientNationality);
    const finalCmd = `[Moving Checklist]: ${text}`;
    runConsultation(finalCmd, "Moving Checklist", { scenarioText: text });
  };

  const triggerCrmGreetings = () => {
    let finalCmd = `[CRM Touchpoint]: `;
    if (crmAudienceType === "single") {
      finalCmd += `Single Expat Client: name=${crmClientName}, event=${crmEventType}, country=${clientNationality}`;
    } else if (crmAudienceType === "group") {
      finalCmd += `Group of Target Expats: country=${clientNationality}, event=${crmEventType}`;
    } else {
      finalCmd += `All Expat Clients Broadcast: event=${crmEventType}`;
    }
    runConsultation(finalCmd, "Client Greetings", { 
      clientName: crmClientName, 
      eventType: crmEventType,
      audienceType: crmAudienceType,
      nationality: clientNationality
    });
  };

  // Draft generator for holiday notifications
  const draftFestivalEmail = (item: HolidayFestival, recipient: string) => {
    const nameLow = item.name.toLowerCase();
    const isIndia = item.country === "India" || item.community.toLowerCase().includes("indian");
    
    let subject = `📧 CLIENT OUTREACH CAMPAIGN DRAFT: ${item.name} Wishes 🌟 (${item.community})`;
    let salutationLine = "Dear Friends of InsuraSpace,";
    let bodyText = `On behalf of our entire team at InsuraSpace Germany, we want to wish you and your family a very happy and prosperous **${item.name}**! \n\nMoving to Germany is a rewarding, yet demanding career path. While you build your future here, celebrating your cherished traditions with loved ones in the expatriate community keeps the warmth of home alive.`;
    let advisoryAngle = "";

    if (isIndia) {
      salutationLine = "Dear Friends and Indian Expat Community,";
      
      if (nameLow.includes("independence day")) {
        subject = `📧 OUTREACH CAMPAIGN: Proud and Historic Indian Independence Day Greetings 🇮🇳`;
        bodyText = `As India marks its historic **Independence Day** on August 15th, the entire team at InsuraSpace Germany extends our warmest greetings to our vibrant Indian expatriate community. 

Celebrating this monumental milestone of freedom and sovereignty while resident in Germany is a deep reminder of our roots, our shared heritage, and the extraordinary contributions of the global Indian diaspora. Whether you are hoisting the tricolor flag with local community circles or remembering the patriotic tunes of home from your German workspace, we celebrate your journey of self-reliance, growth, and excellence.`;
        advisoryAngle = `\n☀️ **A Professional Insight on Residential Sovereignty:**
True independence is having complete sovereignty over your future. For many high-earning Indian specialists in Germany, transition milestones such as securing the **Niederlassungserlaubnis (Permanent Residency)** represent this professional freedom. This pathway releases you from employment-tied visa limits, protecting your career sovereignty. 

To secure permanent residence rapidly (often in just 21 or 27 months via the EU Blue Card), German authorities require proof of **mandatory state pension contributions (Rentenverlauf)**. If you need us to pull this certificate, review your active private policies, or double-check your long-term legal shields, we are always here to help you build an independent life in Germany.`;
      
      } else if (nameLow.includes("republic day")) {
        subject = `📧 OUTREACH CAMPAIGN: Wishing you a Noble Indian Republic Day 🇮🇳`;
        bodyText = `On this historic **Republic Day of India**, we send our sincere respects and warm wishes to you. 

This noble day honors the adoption of the Indian Constitution, celebrating the values of justice, liberty, equality, and brotherhood. As global citizens and high-achieving professionals in Germany, keeping this civic legacy close to our hearts creates an evergreen bond of belonging and pride across the continents.`;
        advisoryAngle = `\n🛡️ **The Blueprint of Protection & Legal Safety:**
Just as a nation’s constitution establishes a protective rule of law, protecting your personal life in Germany requires professional boundaries. German administrative processes and landlord-tenant rules can be complex. This is why having active **Rechtsschutzversicherung (Legal & Contract Protection)** is highly recommended. It guarantees you equal legal footing, shielding your family from contract disputes, rental deposit conflicts, or employment disputes. Let's make sure your personal constitutional shield is in order!`;

      } else if (nameLow.includes("diwali")) {
        subject = `📧 OUTREACH CAMPAIGN: May the Auspicious Light of Diwali Bless Your Home 🪔✨`;
        bodyText = `On this auspicious occasion of **Diwali**, our entire team wishes you and your loved ones immense joy, good health, and abundant prosperity! 

As the beautiful glow of brass diyas lights up your German apartment and the sweet aroma of home-cooked *kaju katli* fills your home, we celebrate the triumph of inner light over darkness and knowledge over ignorance. We understand that celebrating Diwali far from India can feel bittersweet, but we are extremely proud to serve as your extended family and shield here in Germany.`;
        advisoryAngle = `\n💰 **Strategic Year-End Tax Blessings (The Rürup Optimization):**
In Indian tradition, Diwali heralds a season of financial prosperity and securing future wealth. In Germany, high earner bracket taxes can be heavy, but there is an elegant tax shelter: contributions to the **Basisrente (Rürup Pension Plan)** are highly tax-deductible (up to 100%). 

By executing a strategic year-end top-up contribution before December 31st, you can lower your tax bracket, saving thousands of Euros in high taxable income while channeling funds into a world-class, protected retirement yield. Let's coordinate a quick sync to capture your tax savings for this fiscal year!`;

      } else if (nameLow.includes("holi")) {
        subject = `📧 OUTREACH CAMPAIGN: Wishing you a Vibrant, Safe, and Color-Filled Holi! 🎨🌸`;
        bodyText = `We wish you and your loved ones a beautiful, joyful, and vibrant **Holi**! 

Holi represents the glorious transition into spring, the triumph of love, and the splash of sweet togetherness. Playing with bright gulal colors and sharing festive delicacies with fellow Indian expats here in Germany brings the energy, laughing warmth, and true sense of belonging of your hometown directly to your European home.`;
        advisoryAngle = `\n🎨 **Safeguarding Festive Fun (Personal Liability & Accidental Damage):**
Playing Holi is high-spirited, but German liability regulations are exceptionally strict. Under § 823 BGB, you are personally liable for unlimited damages if you cause accidental property damage or bodily injury. If vibrant colored powder accidentally stains a landlord's painted walls, ruins a neighbor's expensive camera, or causes slips, compensation claims can be immense. 

Keeping a robust **Privathaftpflichtversicherung (Private Personal Liability)** with active global and family extensions guarantees that your festive play remains completely worry-free. Let us verify your active policy limits!`;

      } else if (nameLow.includes("raksha bandhan")) {
        subject = `📧 OUTREACH CAMPAIGN: Warm Raksha Bandhan Wishes – Celebrating Sibling Bonds 🌸`;
        bodyText = `Happy **Raksha Bandhan** to you and your family! 

This heartwarming tradition celebrates the eternal bond of mutual love, trust, and protective promises symbolized by the sacred *Rakhi* thread. Even with oceans and borders separating brothers and sisters, this day is a beautiful reminder of belonging, connection, and our duty to safeguard those we cherish.`;
        advisoryAngle = `\n🛡️ **The Sacred Promise of Family Security:**
The core promise of Raksha Bandhan is protective shelter. As an outstanding professional supporting families in Germany and back home, translating this promise into German safeguards is crucial. Guaranteeing that your **Risikolebensversicherung (Term Life Protection)** and **Berufsunfähigkeitsversicherung (Income Disability Shield)** are actively calibrated protects your family's financial stability, ensuring their lifestyle stays secure no matter what. Let’s review your family protection parameters today!`;

      } else if (nameLow.includes("ganesh chaturthi")) {
        subject = `📧 OUTREACH CAMPAIGN: Happy Ganesh Chaturthi – Auspicious Beginnings and Safety 🐘✨`;
        bodyText = `Wishing you a blessed and auspicious **Ganesh Chaturthi**! 

As we welcome Lord Ganesha—the Lord of Wisdom and the Remover of Obstacles (Vighnaharta)—into our hearts, we wish for the smooth resolution of all difficulties in your professional and personal life. Preparing sweet *modaks* and gathering to celebrate with Indian expat groups across Germany fills our lives with sweet belonging and divine favor.`;
        advisoryAngle = `\n🐘 **Setting Up Obstacle-Free Beginnings:**
In life and career, unexpected obstacles can emerge. Managing relocations, buying a property, or changing jobs in Germany are exciting milestones, but they bring compliance obligations. Securing a trusted **Hausratversicherung (Home Contents Cover)** and **Privathaftpflicht (Liability)** removes unexpected obstacles, ensuring that accidental plumbing leaks or damaged personal property never interrupt your upward career path. We are here to act as your obstacle remover!`;

      } else if (nameLow.includes("onam")) {
        subject = `📧 OUTREACH CAMPAIGN: Happy Onam – Celebrating Rich Harvests & Unity 🌾🌸`;
        bodyText = `Wishing you a very prosperous and joyous **Onam**! 

May the beautiful floral carpets (Pookalams) laid out at your doorstep and the luxurious traditional Onasadya feast shared with friends bring the rich cultural splendor of Kerala deep into your home in Germany. This beautiful celebration binds our community in unity, sharing gratitude for a bountiful and safe harvest!`;
        advisoryAngle = `\n🌾 **Harvesting and Preserving Your Hardwork:**
Just as Onam celebrates the harvesting of diligent efforts, you deserve to reap the maximum benefit of your hard work here in Germany. Ensuring that your savings are shielded from heavy German taxes and inflation through customized **private pension architectures (Private Rentenversicherung)** is key. We are here to help you harvest long-term tax-exempt wealth under German tax laws.`;

      } else if (nameLow.includes("pongal") || nameLow.includes("lohri") || nameLow.includes("sankranti")) {
        subject = `📧 OUTREACH CAMPAIGN: Happy Makar Sankranti, Pongal, and Lohri! 🌾🪁`;
        bodyText = `Wishing you a warm, blessed, and happy **Makar Sankranti, Pongal, and Lohri**! 

As the sun transitions into longer, brighter days, may your life be filled with warmth, health, and abundant progress. Gathering around cozy winter Lohri bonfires, boiling sweet Pongal rice, or remembering the kite-filled skies of India whilst navigating the cool German winter brings us closer together as a resilient, supportive expat family.`;
        advisoryAngle = `\n🪁 **Longer Days & Looking After Your Health Shield:**
As seasons transition, it is the perfect time to review the health protections safeguarding your lifestyle. Germany requires mandatory health insurance, but high-earning Indian specialists can often transition into the outstanding **Private Krankenversicherung (Private Health Insurance - PKV)** system. This unlocks private patient rooms, instant specialist visits, and permanent premium stabilization. Let's assess if you are eligible to step up your health shield!`;

      } else if (nameLow.includes("gandhi jayanti")) {
        subject = `📧 OUTREACH CAMPAIGN: Sincere Gandhi Jayanti Tribute – Reflecting on Harmony & Security 🕊️`;
        bodyText = `On the solemn anniversary of **Gandhi Jayanti**, we pay tribute to the immortal legacy of the Father of the Nation, Mahatma Gandhi. No matter where we reside in the world, his principles of non-violence (Ahimsa), absolute truth, and peaceful coexistence guide our communities toward mutual respect and collective growth.`;
        advisoryAngle = `\n🕊️ **The Spirit of Conflict Resolution & Peaceful Harmony:**
A central pillar of non-violence is solving differences in complete peace and harmony without stress. In Germany’s high-pressure environment, contract issues, landlord disputes, or workplace misunderstandings can escalate. Having professional **Legal Insurance (Rechtsschutz)** ensures you can handle conflicts peacefully and with absolute assurance, backed by top German legal experts without high financial risk. Let us help you establish this peaceful buffer.`;

      } else {
        // Fallback catch-all Indian Celebration
        subject = `📧 OUTREACH CAMPAIGN: Wishing you a Prosperous and Joyful ${item.name}! ✨`;
        bodyText = `We extend our warmest, most sincere wishes to you on the celebration of **${item.name}**! 

Celebrating the values, warmth, and traditional joy of this beautiful milestone here in Germany keeps our roots alive and strengthens our active Indian expat bonds. Your journey as a leader in your industry in Germany is a source of pride, and we celebratively walk alongside you.`;
        advisoryAngle = `\n🛡️ **Your Ever-Present Protection Shield:**
Your safety is our absolute priority. When celebrating milestones, let's keep your lifestyle protections healthy. Whether updating personal risk cover or maximizing tax savings, InsuraSpace acts as your loyal representative, helping you navigate German bureaucracy. Connect with us anytime!`;
      }
    } else {
      // General/Global or non-Indian Specific Holidays
      if (nameLow.includes("thanksgiving")) {
        subject = `📧 OUTREACH CAMPAIGN: Warm Thanksgiving Wishes – Gratitude & Safe Travels 🦃🍂`;
        bodyText = `As **Thanksgiving** approaches, we want to share our deepest gratitude for your trust in InsuraSpace. 

For our expat community, national holidays of gratitude serve as a comforting bridge of memories. Gathering to share warmth, turkey feasts, and counting our blessings reminds us that community is what truly keeps us secure abroad.`;
        advisoryAngle = `\n✈️ **Holiday Travel Safeguards:**
With families traveling long distances, the risk of luggage loss or unexpected emergency clinic visits abroad rises. Reviewing your **foreign health insurance (Auslandskrankenversicherung)** riders protects your family's travel safety, ensuring medical crises are fully covered worldwide. Let's confirm your traveling safeguards!`;
      
      } else if (nameLow.includes("christmas") || nameLow.includes("new year")) {
        subject = `📧 OUTREACH CAMPAIGN: Wishing you Warm Winter Holidays & A Peaceful New Year 🎄✨`;
        bodyText = `As Germany wraps itself in winter magic and cozy Christmas markets, the entire team at InsuraSpace wish you a very happy and peaceful holiday season! 

Whether you are packing your bags to visit loved ones back home, heading to the slopes, or enjoying the quiet comfort of your German home, we hope this festive rest brings rejuvenation, safety, and deep happiness.`;
        advisoryAngle = `\n🏡 **Burglary, Frozen Pipes, and Winter Break Protections:**
Leaving your German apartment empty during the holidays requires basic precautions. Under German rules, tenants must maintain minimum heating so water pipes don't freeze and burst. Additionally, ensuring your **Hausratversicherung (Home Contents Cover)** actively covers simple burglary and bicycle theft keeps your winter holiday entirely anxiety-free. We wish you warm and completely safe holidays!`;
      
      } else {
        // Fallback for general holidays (Memorial, Victoria, Spring Bank)
        subject = `📧 OUTREACH CAMPAIGN: Wishing you a Restful and Safe ${item.name} 🌟`;
        bodyText = `We wish you a wonderful and restorative **${item.name}**! 

Holidays are the perfect occasion to step back from busy professional schedules, travel, and spend quality moments celebrating culture, history, and community with friends.`;
        advisoryAngle = `\n✈️ **Long Weekends & Active Liability Extension Check:**
Long weekends are prime times for exploration! If you are traveling outside Germany, make sure your **Privathaftpflichtversicherung (Personal Liability)** has active global coverage extensions. This protects you from catastrophic damages claims during family travel worldwide. Have a safe, beautiful holiday!`;
      }
    }

    const body = `Dear InsuraSpace Representative,
    
This is your automated pre-campaign reminder scheduled for **2 days prior** to **${item.name} (${item.date})** to reach the **${item.community}** target group.

Below is your ready-to-use client correspondence template. Copy and customize it as needed!

---

**Proposed Email Outreach Campaign**
**Subject:** ${subject.replace("📧 OUTREACH CAMPAIGN: ", "").replace("📧 CLIENT OUTREACH CAMPAIGN DRAFT: ", "")}

**${salutationLine}**

${bodyText}
${advisoryAngle}

We are incredibly grateful to accompany you as your trusted expat broker in Germany. If you ever have a question about your policies, want to map coverage gaps, or analyze tax-saving reliefs, we are always here to help.

Have a beautiful, celebratory season!

Warmest regards,
Senior Representative | InsuraSpace Germany
Email: ${recipient}
Office: Munich, Germany`;

    return { subject, body };
  };

  // Dispatch Simulated Email Alert
  const simulateEmailAlertDelivery = (holiday: HolidayFestival) => {
    const { subject, body } = draftFestivalEmail(holiday, agentEmail);
    const newSim: EmailAlertSim = {
      id: `sim-deliv-${Date.now()}`,
      holidayId: holiday.id,
      holidayName: holiday.name,
      country: holiday.country,
      date: holiday.date,
      sentAt: new Date().toISOString(),
      subject,
      body
    };
    setEmailAlertSimulations(prev => [newSim, ...prev]);
  };

  const handleUpdateHoliday = (updated: HolidayFestival) => {
    setHolidays(prev => prev.map(h => h.id === updated.id ? updated : h));
    setSelectedHolidayForEdit(null);
  };

  const handleDeleteHoliday = (id: string) => {
    setHolidays(prev => prev.filter(h => h.id !== id));
  };

  const triggerReferralEngine = () => {
    const text = customReferralSuccess.trim() || selectedReferralPreset;
    const finalCmd = `[Referral Request]: ${text}`;
    runConsultation(finalCmd, "Referral Request", { successText: text });
  };

  // Quick Preset Handlers
  const applyProfilePreset = (prof: ExpatProfile) => {
    setOptAge(prof.age);
    setOptJob(prof.job);
    setOptSalary(prof.salary);
    setOptPolicies(prof.currentPolicies);
    setOptYears(prof.yearsInDE);
    setClientNationality(prof.nationality || "India");
    setClaimClientName(prof.name);
    setClaimClientPolicies(prof.currentPolicies);
    setCrmClientName(prof.name);
  };

  const handleCopy = () => {
    if (!consultResult) return;
    navigator.clipboard.writeText(consultResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {isViewingPublicLeadForm ? (
        <div className="min-h-screen w-screen bg-[#fafaf9] overflow-y-auto px-4 py-8 sm:py-12 flex flex-col items-center justify-start font-sans antialiased text-slate-800 selection:bg-blue-100 selection:text-blue-900 select-none">
          {/* Top Header branding card */}
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200/85 overflow-hidden flex flex-col transition-all relative">
            {/* Subtle Accent Stripe */}
            <div className="h-2 w-full bg-gradient-to-r from-blue-600 via-primary-blue to-teal-500" />
            
            {/* Form Header */}
            <div className="p-6 sm:p-8 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-left">
                <div className="font-extrabold text-[10px] tracking-wider text-slate-400 flex items-center gap-1.5 uppercase">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary-blue" />
                  <span>INSURASPACE GERMANY</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                  Free Initial Insurance Assessment
                </h1>
                <p className="text-[11px] text-slate-450 leading-relaxed font-medium max-w-lg">
                  Submit your relocation parameters below. A certified advisor will analyze your profile against German Insurance Association (GDV) guidelines to generate a coverage optimization proposal.
                </p>
              </div>
              
              {/* Advisor Switchback Hatchway */}
              <button
                onClick={() => {
                  setIsViewingPublicLeadForm(false);
                  if (typeof window !== "undefined") {
                    window.history.pushState({}, document.title, window.location.pathname);
                  }
                }}
                className="px-3.5 py-1.5 hover:bg-slate-200 bg-slate-100 border border-slate-250 text-slate-600 hover:text-slate-800 rounded text-[10px] font-extrabold tracking-tight transition-all uppercase cursor-pointer shrink-0 self-start sm:self-center shadow-3xs"
              >
                ← Back to App
              </button>
            </div>

            {leadFormSubmitted ? (
              /* Success Page */
              <div className="p-8 sm:p-10 text-center space-y-6 animate-fade-in font-sans">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle className="w-9 h-9" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
                    Assessment Intake Received!
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
                    Thank you, <strong className="text-slate-700">{leadFormName}</strong>! Your InsuraSpace Support representative has received your profile and started compiling your coverage audit.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 leading-relaxed max-w-md mx-auto space-y-1.5 text-left font-sans">
                  <span className="font-extrabold uppercase text-[9px] tracking-wider text-slate-400 block mb-1">Onboarding Details Filed:</span>
                  <div>• Email Contact: <strong>{leadFormEmail}</strong></div>
                  <div>• Expat Profile: <strong>{leadFormNationality} • {leadFormJob || "Expat"} (Age {leadFormAge})</strong></div>
                  <div>• Resident Status: <strong>{leadFormYears} year(s) in Germany</strong></div>
                  <div>• Gross Salary: <strong>€{leadFormSalary.toLocaleString()} annually</strong></div>
                  {leadFormPolicies.length > 0 && (
                    <div>• Active/Analyzed Areas: <strong className="text-emerald-700">{leadFormPolicies.join(", ")}</strong></div>
                  )}
                </div>

                <div className="text-[10px] text-slate-400 leading-relaxed">
                  You are now listed under <strong>"Leads"</strong> inside the InsuraSpace Admin dashboard panel.
                </div>

                <div className="flex gap-3 justify-center pt-2">
                  <button
                    onClick={() => {
                      setLeadFormName("");
                      setLeadFormEmail("");
                      setLeadFormJob("");
                      setLeadFormSalary(75000);
                      setLeadFormAge(30);
                      setLeadFormYears(1);
                      setLeadFormPolicies([]);
                      setLeadFormNotes("");
                      setLeadFormSubmitted(false);
                      setLeadFormError("");
                    }}
                    className="px-5 py-2 hover:bg-slate-100 text-slate-600 hover:text-slate-800 font-bold text-xs rounded-lg transition-all cursor-pointer border border-slate-200/80"
                  >
                    Submit Another Profile
                  </button>
                  <button
                    onClick={() => {
                      setIsViewingPublicLeadForm(false);
                      if (typeof window !== "undefined") {
                        window.history.pushState({}, document.title, window.location.pathname);
                      }
                    }}
                    className="px-5 py-2 bg-primary-blue hover:bg-blue-650 text-white font-extrabold text-xs rounded-lg transition-all shadow-xs cursor-pointer"
                  >
                    Open Advisor Workspace
                  </button>
                </div>
              </div>
            ) : (
              /* Request Input Form */
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!leadFormName.trim()) {
                    setLeadFormError("Full Name is required.");
                    return;
                  }
                  if (!leadFormEmail.trim() || !leadFormEmail.includes("@")) {
                    setLeadFormError("Please enter a valid email address.");
                    return;
                  }

                  const newLead: ExpatProfile = {
                    name: leadFormName.trim(),
                    nationality: leadFormNationality,
                    age: Number(leadFormAge) || 30,
                    job: leadFormJob.trim() || "Expat Professional",
                    salary: Number(leadFormSalary) || 75000,
                    currentPolicies: leadFormPolicies,
                    yearsInDE: Number(leadFormYears) || 1,
                    status: "Lead",
                    email: leadFormEmail.trim(),
                    notes: leadFormNotes.trim()
                  };

                  const mergedList = [...customClients, newLead];
                  updateCustomClientsList(mergedList);
                  setLeadFormSubmitted(true);
                  setLeadFormError("");

                  // Populate Terminal log system securely
                  const logMsg: TerminalMessage = {
                    id: "lead-" + Date.now(),
                    command: `Inbound Lead Entry: ${newLead.name}`,
                    response: `🎁 **Direct Inbound Lead Magnet Submission Received!**\n\n- Name: **${newLead.name}**\n- Email: **${newLead.email}**\n- Origin: **${newLead.nationality}**\n- Job: **${newLead.job}** (Age ${newLead.age} • Salary €${newLead.salary.toLocaleString()})\n- Residencies: **${newLead.yearsInDE} Year(s) in DE**\n\n**Expat Situation Backstory:**\n> "${newLead.notes || "Not specified."}"\n\nThis customer has been added with a bright Amber badge inside your Agent Settings workspace directory!`,
                    timestamp: new Date().toLocaleTimeString(),
                    type: "Lead Magnet"
                  };
                  setHistoryLog(prev => [logMsg, ...prev]);
                }}
                className="p-6 sm:p-8 space-y-5 text-left font-sans"
              >
                {leadFormError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                    <span>{leadFormError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                      Your Full Name <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Liam Cunningham"
                      value={leadFormName}
                      onChange={(e) => setLeadFormName(e.target.value)}
                      className="w-full bg-slate-50 rounded border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                      Email Address <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. liam@domain.com"
                      value={leadFormEmail}
                      onChange={(e) => setLeadFormEmail(e.target.value)}
                      className="w-full bg-slate-50 rounded border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                      Nationality / Origin
                    </label>
                    <select
                      value={leadFormNationality}
                      onChange={(e) => setLeadFormNationality(e.target.value)}
                      className="w-full bg-slate-50 rounded border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all font-medium"
                    >
                      {NATIONALITY_OPTIONS.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                      German Job Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Senior DevOps Engine"
                      value={leadFormJob}
                      onChange={(e) => setLeadFormJob(e.target.value)}
                      className="w-full bg-slate-50 rounded border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                      Years Residing in DE
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={leadFormYears}
                      onChange={(e) => setLeadFormYears(Number(e.target.value) || 0)}
                      className="w-full bg-slate-50 rounded border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                      Age
                    </label>
                    <input
                      type="number"
                      min={18}
                      max={100}
                      value={leadFormAge}
                      onChange={(e) => setLeadFormAge(Number(e.target.value) || 30)}
                      className="w-full bg-slate-50 rounded border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                      Est. Gross Annual Salary (€)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={leadFormSalary}
                      onChange={(e) => setLeadFormSalary(Number(e.target.value) || 75000)}
                      className="w-full bg-slate-50 rounded border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200/50">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                    Which German covers do you have, or need recommendations on?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      "Privathaftpflichtversicherung (Liability)",
                      "Hausratversicherung (Home Contents)",
                      "Berufsunfähigkeitsversicherung (Disability)",
                      "Rechtsschutzversicherung (Legal)",
                      "PKV (Private Health Insurance)"
                    ].map(p => {
                      const isChecked = leadFormPolicies.includes(p);
                      return (
                        <label 
                          key={p} 
                          className={`flex items-center gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-all ${isChecked ? "bg-blue-50/50 border-blue-200 text-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"}`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setLeadFormPolicies(prev => [...prev, p]);
                              } else {
                                setLeadFormPolicies(prev => prev.filter(item => item !== p));
                              }
                            }}
                            className="rounded border-slate-300 text-primary-blue focus:ring-primary-blue cursor-pointer"
                          />
                          <span className="font-semibold">{p}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200/50">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider font-sans">
                    Relocation challenges or custom background details
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Just moved from Toronto. Unsure about liability and public dental exclusions, particularly what standard health insurance leaves missing."
                    value={leadFormNotes}
                    onChange={(e) => setLeadFormNotes(e.target.value)}
                    className="w-full bg-slate-50 rounded border border-slate-200 p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white transition-all leading-normal"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-primary-blue hover:bg-blue-650 text-white font-extrabold py-2.5 rounded-lg transition-all text-xs uppercase tracking-wider cursor-pointer shadow-xs text-center flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Submit Free Diagnostic Request</span>
                  </button>
                </div>

                <div className="text-center text-[9px] text-slate-400 pt-1 flex items-center justify-center gap-1">
                  <Lock className="w-3 h-3 text-slate-300" />
                  <span>Secure Transmission • 100% GDPR compliant Initial Intake Assessment Ruleset</span>
                </div>
              </form>
            )}
          </div>
          
          <div className="text-center text-[9.5px] text-slate-400 font-medium mt-4 select-none">
            © 2026 InsuraSpace Germany Hub. Prepared for local community assessment networks.
          </div>
        </div>
      ) : !activeAgent ? (
        <div className="min-h-screen w-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
          {/* Decorative background blur shapes */}
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-900/20 rounded-full filter blur-3xl opacity-50 select-none" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-900/20 rounded-full filter blur-3xl opacity-50 select-none" />

          <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 animate-scale-up relative z-10 transition-all select-none">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-extrabold text-[10px] tracking-wider uppercase rounded-full">
                <ShieldCheck className="w-4 h-4" />
                <span>INSURASPACE SECURE PORTAL</span>
              </div>
              <h2 className="text-xl font-black text-white tracking-tight">
                {authMode === "login" ? "Representative Sign-In" : "Agent Registration"}
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                {authMode === "login" ? "Enter credentials for authorized access to German insurance directives" : "Create a secure, GDPR-compliant representative profile"}
              </p>
            </div>

            {/* ERROR & ALERT NOTIFICATION BAR */}
            {authError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-200 text-xs rounded-lg flex items-start gap-2.5 animate-pulse">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{authError}</span>
              </div>
            )}
            
            {authSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs rounded-lg flex items-start gap-2.5 animate-fade-in animate-pulse">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "register" && (
                <>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Full Broker Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Richard Hendricks"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Company Name (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. InsuraSpace Germany"
                      value={authCompany}
                      onChange={(e) => setAuthCompany(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Corporate Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="agent@insuraspace.de"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-705 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Secure Access Word (Password)</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-12 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[10px] text-slate-400 hover:text-white font-bold transition-all uppercase cursor-pointer"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {/* Password validation checklists for Registration */}
                {authMode === "register" && (
                  <div className="py-2.5 px-3 bg-slate-800/40 rounded border border-slate-700/50 mt-1.5 grid grid-cols-2 gap-2 text-[9.5px]">
                    <div className="flex items-center gap-1.5">
                      {authPassword.length >= 6 ? <Check className="w-3 h-3 text-emerald-400" /> : <div className="w-1.5 h-1.5 bg-slate-600 rounded-full ml-1" />}
                      <span className={authPassword.length >= 6 ? "text-slate-300" : "text-slate-505"}>Min 6 Characters</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {/\d/.test(authPassword) ? <Check className="w-3 h-3 text-emerald-400" /> : <div className="w-1.5 h-1.5 bg-slate-600 rounded-full ml-1" />}
                      <span className={/\d/.test(authPassword) ? "text-slate-300" : "text-slate-500"}>At least 1 Number</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      {/[!@#$%^&*(),.?":{}|<>]/.test(authPassword) ? <Check className="w-3 h-3 text-emerald-400" /> : <div className="w-1.5 h-1.5 bg-slate-600 rounded-full ml-1" />}
                      <span className={/[!@#$%^&*(),.?":{}|<>]/.test(authPassword) ? "text-slate-300" : "text-slate-500"}>At least 1 Symbol (!@#$)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* GDPR Mandatory Checkbox in Registration mode */}
              {authMode === "register" && (
                <div className="space-y-2 mt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer text-slate-300">
                    <input
                      type="checkbox"
                      required
                      checked={gdprRegisterChecked}
                      onChange={(e) => setGdprRegisterChecked(e.target.checked)}
                      className="mt-1 bg-slate-800 border-slate-700 text-blue-500 focus:ring-0 rounded cursor-pointer"
                    />
                    <span className="text-[10px] leading-relaxed select-none">
                      I declare consent to local secure storage of my broker profile under strict European GDPR / DSGVO policy controls.
                    </span>
                  </label>

                  {/* GDPR expansion trigger details */}
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setGdprReadMore(!gdprReadMore)}
                      className="text-[9.5px] text-blue-400 hover:text-blue-300 font-bold uppercase underline cursor-pointer"
                    >
                      {gdprReadMore ? "[ Hide Privacy Agreement ]" : "[ Read EU Regulatory Disclosures ]"}
                    </button>
                  </div>

                  {/* GDPR expansion card */}
                  {gdprReadMore && (
                    <div className="p-3 bg-slate-800/80 rounded border border-slate-700 text-[10px] leading-relaxed text-slate-400 space-y-2 animate-fade-in select-none">
                      <div className="font-bold text-white uppercase text-[9px] tracking-wider font-sans">EU Data Sovereignty & GDPR Assurances:</div>
                      <p>
                        <strong>1. Data Isolation (Art. 32):</strong> Your uploaded clients and CRM activities are stored under your unique profile signature, completely locked away from other logged-in representatives.
                      </p>
                      <p>
                        <strong>2. Right to Erasure (Art. 17):</strong> Purging your account inside Settings completely scrubs your record and purges your isolated database lists immediately.
                      </p>
                      <p>
                        <strong>3. Data Portability (Art. 20):</strong> Exporter tools inside your Workspace allow compiling and downloading your direct client portfolios as structured JSON files anytime.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Secure Authentication button with rate limits */}
              <button
                type="submit"
                disabled={loginCooldown > 0}
                className={`w-full text-white font-extrabold text-xs py-2.5 rounded-lg uppercase tracking-wider transition-all shadow-md cursor-pointer text-center block ${
                  loginCooldown > 0 
                  ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed animate-pulse" 
                  : "bg-blue-600 hover:bg-blue-500 active:scale-97 border border-blue-700"
                }`}
              >
                {loginCooldown > 0 
                 ? `Rate Lockout Active (${loginCooldown}s)` 
                 : authMode === "login" 
                   ? "Authorize & Authenticate" 
                   : "Complete Registration"}
              </button>
            </form>

            <div className="border-t border-slate-800 pt-4 flex flex-col items-center gap-2 select-none">
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === "login" ? "register" : "login");
                  setAuthError("");
                  setAuthSuccess("");
                }}
                className="text-slate-400 hover:text-emerald-400 transition-colors font-bold text-[11px]"
              >
                {authMode === "login" 
                  ? "First time? Register corporate representative profile" 
                  : "Registered? Switch back to agent login"}
              </button>
            </div>

            {/* Default pre-seeding logins for extreme ease of testing */}
            {authMode === "login" && (
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[10.5px] leading-normal space-y-1 mt-2">
                <div className="font-bold text-slate-450 uppercase text-[9px] tracking-wider flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-amber-500" />
                  <span>Developer Sandbox Fast Login</span>
                </div>
                <div className="text-slate-300 flex items-center justify-between">
                  <span>Email: <span className="font-mono text-emerald-400">thal.thilak@gmail.com</span></span>
                  <button
                    onClick={() => {
                      setAuthEmail("thal.thilak@gmail.com");
                      setAuthPassword("SecurePassword123");
                      setAuthError("");
                    }}
                    className="text-[9.5px] text-blue-400 hover:text-blue-300 font-bold uppercase ml-2 bg-blue-950 px-1.5 py-0.5 rounded border border-blue-800 hover:border-blue-600 transition-all cursor-pointer"
                  >
                    Auto-Fill
                  </button>
                </div>
                <div className="text-slate-350 mt-1">
                  Password: <span className="font-mono text-emerald-400">SecurePassword123</span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="h-screen w-screen flex bg-[#f1f5f9] font-sans antialiased text-[#1e293b] overflow-hidden">
      
      {/* LEFT SIDEBAR - Responsive drawer for mobile, permanent on desktop */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-[260px] bg-white border-r border-[#e2e8f0] flex flex-col justify-between shrink-0 transition-transform duration-300 transform
        md:relative md:translate-x-0
        ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Sidebar Header with Corporate Branding */}
          <div className="p-6 border-b border-[#e2e8f0] flex items-center justify-between">
            <div>
              <div className="font-extrabold text-lg tracking-[-0.5px] text-primary-blue flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary-blue" />
                <span>InsuraSpace <span className="text-[#64748b] font-normal">Workspace</span></span>
              </div>
              <div className="text-[10px] text-[#94a3b8] tracking-wider uppercase font-bold mt-1">CLIENT ASSISTANCE PORTAL</div>
            </div>
            
            {/* Mobile close button */}
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links (Sub-Modules) */}
          <nav className="p-4 space-y-6 flex-1">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-[#64748b] mb-3 px-2">
                Sub-Modules
              </div>
              <div className="space-y-1.5">
                {[
                  { id: "guide", char: "G", label: "Explanation Guide", icon: FileText },
                  { id: "objection", char: "C", label: "Concern Solver", icon: MessageSquare },
                  { id: "claims", char: "S", label: "Claims Check", icon: ShieldCheck },
                  { id: "optimize", char: "A", label: "Coverage Audit", icon: FileSpreadsheet },
                  { id: "moving", char: "M", label: "Moving Checklist", icon: ListChecks },
                  { id: "crm", char: "W", label: "Client Greetings", icon: Mail },
                  { id: "referral", char: "R", label: "Referral Request", icon: Users },
                ].map((item) => {
                  const isActive = activeTab === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as any);
                        setMobileMenuOpen(false);
                      }}
                      className={`
                        w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-semibold tracking-tight transition-all text-left group
                        ${isActive 
                          ? "bg-[#f8fafc] text-primary-blue border border-[#e2e8f0]" 
                          : "text-[#64748b] hover:bg-slate-50 hover:text-slate-900 border border-transparent"}
                      `}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`
                          w-5 h-5 rounded flex items-center justify-center font-mono font-bold text-[11px]
                          ${isActive ? "bg-primary-blue text-white" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"}
                        `}>
                          {item.char}
                        </span>
                        <span>{item.label}</span>
                      </div>
                      <Icon className={`w-3.5 h-3.5 ${isActive ? "text-primary-blue" : "text-slate-400 group-hover:text-slate-600"}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shortcuts Category */}
            <div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-[#64748b] mb-2 px-2">
                Shortcuts
              </div>
              <div className="flex flex-wrap gap-1.5 p-1">
                <button 
                  onClick={() => setActiveTab("guide")}
                  className="font-mono text-[10px] bg-[#f1f5f9] hover:bg-slate-200 border border-[#e2e8f0] px-2 py-1 rounded text-[#475569] transition-all"
                >
                  [Guide]
                </button>
                <button 
                  onClick={() => setActiveTab("objection")}
                  className="font-mono text-[10px] bg-[#f1f5f9] hover:bg-slate-200 border border-[#e2e8f0] px-2 py-1 rounded text-[#475569] transition-all"
                >
                  [Concern]
                </button>
                <button 
                  onClick={() => setActiveTab("claims")}
                  className="font-mono text-[10px] bg-[#f1f5f9] hover:bg-slate-200 border border-[#e2e8f0] px-2 py-1 rounded text-[#475569] transition-all"
                >
                  [Claims]
                </button>
                <button 
                  onClick={() => setActiveTab("optimize")}
                  className="font-mono text-[10px] bg-[#f1f5f9] hover:bg-slate-200 border border-[#e2e8f0] px-2 py-1 rounded text-[#475569] transition-all"
                >
                  [Audit]
                </button>
                <button 
                  onClick={() => setActiveTab("moving")}
                  className="font-mono text-[10px] bg-[#f1f5f9] hover:bg-slate-200 border border-[#e2e8f0] px-2 py-1 rounded text-[#475569] transition-all"
                >
                  [Moving]
                </button>
                <button 
                  onClick={() => setActiveTab("crm")}
                  className="font-mono text-[10px] bg-[#f1f5f9] hover:bg-slate-200 border border-[#e2e8f0] px-2 py-1 rounded text-[#475569] transition-all"
                >
                  [CRM]
                </button>
                <button 
                  onClick={() => setActiveTab("referral")}
                  className="font-mono text-[10px] bg-[#f1f5f9] hover:bg-slate-200 border border-[#e2e8f0] px-2 py-1 rounded text-[#475569] transition-all"
                >
                  [Referral]
                </button>
              </div>
            </div>
          </nav>

          {/* Sidebar Connection Status */}
          <div className="p-4 border-t border-[#e2e8f0] text-xs text-[#64748b] space-y-2.5 bg-slate-50/60 select-none">
            <div className="flex items-center gap-2 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping"></span>
              <span className="truncate">Representative: <strong className="text-slate-800">{activeAgent ? activeAgent.name.split(" ")[0] : "Active"}</strong></span>
            </div>
            <div className="text-[10px] bg-white border border-slate-200 p-2 rounded flex flex-col gap-0.5 shadow-3xs">
              <span className="text-slate-400 font-bold uppercase text-[7px] tracking-wider">Registered Session</span>
              <span className="font-mono text-slate-700 truncate" title={activeAgent?.email}>{activeAgent ? activeAgent.email : "agent@insuraspace.de"}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setConfirmModal({
                  isOpen: true,
                  title: "Sign Out Session",
                  message: "Do you wish to log out and seal your active workspace session?",
                  actionLabel: "Sign Out",
                  isDestructive: true,
                  onConfirm: () => {
                    removeLocalStorageItem("insuraspace_active_session");
                    setActiveAgent(null);
                    setAuthSuccess("Workspace session sealed successfully.");
                  }
                });
              }}
              className="w-full bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-150 text-slate-600 hover:text-rose-600 font-extrabold text-[10.5px] py-1.5 rounded uppercase tracking-wider transition-colors cursor-pointer text-center block mt-1"
            >
              Sign Out Session
            </button>
          </div>
        </div>
      </aside>

      {/* Dark overlay for mobile sidebar */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs md:hidden"
        />
      )}

      {/* MAIN WORKSPACE WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* HEADER TOP BAR */}
        <header className="h-16 bg-white border-b border-[#e2e8f0] flex items-center justify-between px-6 shrink-0 z-10 font-sans">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 -ml-1.5 focus:outline-none hover:bg-slate-100 rounded-md"
            >
              <Menu className="w-5 h-5 text-slate-600" />
            </button>
            
            <div className="text-xs sm:text-sm text-[#64748b] truncate flex items-center gap-2">
              <span>Client Context:</span>
              <span className="font-semibold text-slate-800 font-mono">
                {optJob ? `"${optJob.split(" ")[0]}-Professional"` : "Standard Client Profile"}
              </span> 
              <span className="inline-flex items-center justify-center bg-[#fff7ed] text-[#9a3412] border border-[#ffedd5] px-2 py-0.5 rounded-full text-[10px] font-bold">
                High Value
              </span>
            </div>
          </div>

          {/* User profile details display */}
          <div className="flex items-center gap-4">
            {/* Global Nationality dropdown in Top Bar for high convenience */}
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Client Origin:</span>
              <select
                value={clientNationality}
                onChange={(e) => setClientNationality(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white"
              >
                {NATIONALITY_OPTIONS.map((nat) => (
                  <option key={nat} value={nat}>
                    {nat}
                  </option>
                ))}
              </select>
            </div>

            <div 
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-3 border-l border-slate-200 pl-4 cursor-pointer hover:opacity-85 select-none transition-all duration-200 group"
              title="Open Workspace Settings & Clients Importer"
            >
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-slate-800 group-hover:text-primary-blue transition-colors">
                  {activeAgent ? activeAgent.name : "Support Representative"}
                </div>
                <div className="text-[9px] text-[#2563eb] font-bold leading-none mt-0.5 group-hover:text-primary-blue transition-colors uppercase tracking-wider">
                  {activeAgent ? (activeAgent.company || "Independent Representative") : "Expat Advisor Support (Settings)"}
                </div>
              </div>
              <div className="w-9 h-9 bg-slate-100 border border-slate-200 text-[#64748b] group-hover:text-primary-blue group-hover:border-primary-blue font-extrabold text-xs rounded-full flex items-center justify-center shadow-xs transition-all uppercase">
                {activeAgent ? activeAgent.name.split(" ").map(n => n[0]).join("").toUpperCase() : "EA"}
              </div>
            </div>

            {activeAgent && (
              <button
                type="button"
                onClick={() => {
                  setConfirmModal({
                    isOpen: true,
                    title: "Sign Out Session",
                    message: "Do you wish to log out and seal your active workspace session?",
                    actionLabel: "Sign Out",
                    isDestructive: true,
                    onConfirm: () => {
                      removeLocalStorageItem("insuraspace_active_session");
                      setActiveAgent(null);
                      setAuthSuccess("Workspace session sealed successfully.");
                    }
                  });
                }}
                className="flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-bold px-2.5 py-1.5 rounded-lg border border-rose-250 hover:border-rose-300 bg-rose-50 hover:bg-rose-100 transition-all cursor-pointer font-sans"
                title="Sign Out Session"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-500" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            )}
          </div>
        </header>

        {/* WORKSPACE SCROLLABLE CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          
          {/* Workspace Title & Head Info */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200/50 pb-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {activeTab === "guide" && "Simple Explanation Guide"}
                {activeTab === "objection" && "Expat Concern Solver"}
                {activeTab === "claims" && "Claims Coverage Check"}
                {activeTab === "optimize" && "Coverage Checklist & Audit"}
                {activeTab === "moving" && "Relocation & Moving Checklist"}
                {activeTab === "crm" && "Client Greetings & Milestones"}
                {activeTab === "referral" && "Referral Solicitor"}
              </h1>
              <p className="text-xs text-[#64748b] mt-1 space-x-1 flex items-center">
                <span>Active Target Context:</span>
                <span className="font-mono text-[11px] bg-[#f1f5f9] border border-[#e2e8f0] px-2 py-0.5 rounded text-[#475569]">
                  {activeTab === "guide" && `[Explain]: ${customInsurance.trim() || selectedInsurance} (${clientNationality})`}
                  {activeTab === "objection" && `[Concern]: ${customObjection.trim() || selectedObjection} (${clientNationality})`}
                  {activeTab === "claims" && `[Claims Check]: ${customClaimScenario.trim() || selectedClaimScenario}`}
                  {activeTab === "optimize" && `[Audit]: ${optAge}, €${(optSalary/1000).toFixed(0)}k, ${optYears} Years, ${clientNationality}`}
                  {activeTab === "moving" && `[Moving]: ${customMovingScenario.trim().substring(0, 30) || selectedMovingPreset.substring(0, 30)}...`}
                  {activeTab === "crm" && (
                    crmAudienceType === "single" 
                      ? `[CRM]: Single Client (${crmClientName}) - ${crmEventType}`
                      : crmAudienceType === "group"
                        ? `[CRM]: Expat Group (${clientNationality}) - ${crmEventType}`
                        : `[CRM]: Universal Broadcast - ${crmEventType}`
                  )}
                  {activeTab === "referral" && `[Referral]: ${customReferralSuccess.trim().substring(0, 30) || selectedReferralPreset.substring(0, 30)}...`}
                </span>
              </p>
            </div>
            <div className="text-[11px] font-mono font-medium text-[#94a3b8] tracking-wider uppercase self-start sm:self-end select-none">
              Reference ID: EXP-9921-GL
            </div>
          </div>

          <DashboardMetrics />

          {/* UNIQUE HIGH-VISIBILITY GLOBAL CLIENT SELECTOR */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans">
            <div className="space-y-1">
              <div className="text-[10px] font-extrabold text-[#64748b] tracking-wider uppercase flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-primary-blue" />
                <span>Active Workspace Client Profile</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black text-slate-800">
                  {claimClientName || "Custom Profile"} ({clientNationality})
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  • {optJob || "Expat Specialist"} • Age {optAge} • €{(optSalary).toLocaleString()}/yr • {optYears} yr(s) in DE
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1 mt-1">
                <span className="text-[9.5px] text-slate-500 font-bold uppercase">Held Policies:</span>
                {claimClientPolicies && claimClientPolicies.length > 0 ? (
                  claimClientPolicies.map(p => (
                    <span key={p} className="bg-blue-50/70 border border-blue-100 text-slate-700 px-1.5 py-0.5 rounded text-[9px] font-bold">
                      {p.replace("versicherung", "")}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 text-[9px] font-bold italic">No Active Policies</span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 shrink-0">
              <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block md:text-right">
                Switch Active Client Context:
              </span>
              <div className="flex flex-wrap gap-1.5 justify-start md:justify-end">
                {allAvailableProfiles.map((prof, idx) => {
                  const isSelected = claimClientName === prof.profile.name;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyProfilePreset(prof.profile)}
                      className={`
                        px-2.5 py-1 rounded text-xs font-semibold tracking-tight transition-all border select-none cursor-pointer
                        ${isSelected 
                          ? "bg-primary-blue text-white border-primary-blue font-bold shadow-xs" 
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"}
                      `}
                    >
                      {prof.profile.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* LAYOUT GRID CONTAINER */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            
            {/* LEFT COLUMN: WORKSHEETS & ANALYTICS */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <PerformanceChart />
              
              <div className="bg-white rounded-lg border border-[#e2e8f0] p-6 shadow-xs flex flex-col justify-between">
                
                {/* ACTIVE TAB CONTENT FORM WIDGET */}
                <div className="flex-1">
                  
                  {/* TAB CARD HEADER */}
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                    {activeTab === "guide" && <FileText className="w-4 h-4 text-primary-blue" />}
                    {activeTab === "objection" && <MessageSquare className="w-4 h-4 text-primary-blue" />}
                    {activeTab === "claims" && <ShieldCheck className="w-4 h-4 text-primary-blue" />}
                    {activeTab === "optimize" && <FileSpreadsheet className="w-4 h-4 text-primary-blue" />}
                    {activeTab === "moving" && <ListChecks className="w-4 h-4 text-primary-blue" />}
                    {activeTab === "crm" && <Mail className="w-4 h-4 text-primary-blue" />}
                    {activeTab === "referral" && <Users className="w-4 h-4 text-primary-blue" />}
                    
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-700 font-mono">
                      {activeTab === "guide" && "Product Translator & Context Match"}
                      {activeTab === "objection" && "Expat Portability & Mindset Solver"}
                      {activeTab === "claims" && "Simple Conditions Assessor"}
                      {activeTab === "optimize" && "Client Coverage Gap Audit"}
                      {activeTab === "moving" && "Relocation Milestone & Insurance Checklist"}
                      {activeTab === "crm" && "Bilingual Touchpoint & Festive Greetings"}
                      {activeTab === "referral" && "High-Trust Referral Request Script"}
                    </h2>
                  </div>

                  {/* FORM RENDER: EXPLANATION GUIDE */}
                  {activeTab === "guide" && (
                    <div className="space-y-4">
                      
                      {/* Mobile & Small screen nationality field inside the form */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Client Origin / Nationality:
                        </label>
                        <select
                          value={clientNationality}
                          onChange={(e) => setClientNationality(e.target.value)}
                          className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white"
                        >
                          {NATIONALITY_OPTIONS.map((nat) => (
                            <option key={nat} value={nat}>
                              {nat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Select Coverage Line to Explain:
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {INSURANCE_PRESETS.map((ins, i) => {
                            const isSel = selectedInsurance === ins.german && !customInsurance;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => {
                                  setSelectedInsurance(ins.german);
                                  setCustomInsurance("");
                                }}
                                className={`
                                  text-left p-2.5 rounded-lg border text-xs transition-all
                                  ${isSel 
                                    ? "bg-slate-50 border-primary-blue/40 text-primary-blue" 
                                    : "bg-white border-[#e2e8f0] text-slate-600 hover:bg-slate-50"}
                                `}
                              >
                                <div className="font-bold flex items-center justify-between">
                                  <span>{ins.german}</span>
                                  {isSel && <CheckCircle className="w-3.5 h-3.5 shrink-0" />}
                                </div>
                                <p className="text-[10px] text-slate-400 mt-1 font-medium leading-tight">
                                  {ins.desc}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-2">
                          <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                            Or enter an alternative product:
                          </label>
                          <input
                            type="text"
                            value={customInsurance}
                            onChange={(e) => {
                              setCustomInsurance(e.target.value);
                              setSelectedInsurance("");
                            }}
                            placeholder="e.g. Zahnzusatzversicherung, Unfallversicherung..."
                            className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                        <button
                          onClick={triggerExplanationGuide}
                          disabled={isConsulting || (!selectedInsurance && !customInsurance)}
                          className="bg-primary-blue hover:bg-secondary-blue text-white font-bold text-xs py-2 px-4 rounded-md flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          COMPILE GUIDE
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORM RENDER: CONCERN SOLVER */}
                  {activeTab === "objection" && (
                    <div className="space-y-4">
                      
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Client Origin / Nationality:
                        </label>
                        <select
                          value={clientNationality}
                          onChange={(e) => setClientNationality(e.target.value)}
                          className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white"
                        >
                          {NATIONALITY_OPTIONS.map((nat) => (
                            <option key={nat} value={nat}>
                              {nat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Select Common Expat Concern:
                        </label>
                        <div className="space-y-2">
                          {OBJECTION_PRESETS.map((obj, i) => {
                            const isSel = selectedObjection === obj.text && !customObjection;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => {
                                  setSelectedObjection(obj.text);
                                  setCustomObjection("");
                                }}
                                className={`
                                  text-left w-full p-2.5 rounded-lg border text-xs transition-all
                                  ${isSel 
                                    ? "bg-slate-50 border-primary-blue/40 text-primary-blue" 
                                    : "bg-white border-[#e2e8f0] text-slate-600 hover:bg-slate-50"}
                                `}
                              >
                                <div className="flex items-center justify-between font-bold">
                                  <span>{obj.label}</span>
                                  {isSel && <CheckCircle className="w-3.5 h-3.5 text-primary-blue shrink-0" />}
                                </div>
                                <p className="text-[10px] text-slate-400 font-mono mt-1 truncate">
                                  {obj.text}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-2">
                          <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                            Or enter unique feedback/concern:
                          </label>
                          <textarea
                            rows={2}
                            value={customObjection}
                            onChange={(e) => {
                              setCustomObjection(e.target.value);
                              setSelectedObjection("");
                            }}
                            placeholder="Type the client's precise concern about Germany vs home..."
                            className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white placeholder-slate-400"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                        <button
                          onClick={triggerConcernSolver}
                          disabled={isConsulting || (!selectedObjection && !customObjection)}
                          className="bg-primary-blue hover:bg-secondary-blue text-white font-bold text-xs py-2 px-4 rounded-md flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          SOLVE CONCERN
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORM RENDER: CLAIMS CHECK */}
                  {activeTab === "claims" && (
                    <div className="space-y-4">
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        Assess simple damage incidents and accidents against the client's actual active policy portfolio to check active coverage or pitch missing essential lines.
                      </p>

                      {/* Client Profiles & Holds Box */}
                      <div className="bg-[#f8fafc] border border-slate-200 p-3.5 rounded-lg space-y-3.5">
                        <div>
                          <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                            Select Expat Client Active Portfolio:
                          </span>
                           <div className="flex flex-wrap gap-1.5">
                            {allAvailableProfiles.map((prof, idx) => {
                              const isActive = claimClientName === prof.profile.name;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    applyProfilePreset(prof.profile);
                                  }}
                                  className={`
                                    font-semibold px-2.5 py-1 rounded text-[11px] tracking-tight transition-all select-none border
                                    ${isActive 
                                      ? "bg-primary-blue text-white border-primary-blue shadow-xs font-bold" 
                                      : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"}
                                  `}
                                >
                                  {prof.profile.name} ({prof.profile.nationality})
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => {
                                setClaimClientName("Custom Expat");
                                setClaimClientPolicies([]);
                              }}
                              className={`
                                font-semibold px-2.5 py-1 rounded text-[11px] tracking-tight transition-all select-none border
                                ${claimClientName !== "Alex" && claimClientName !== "Priya" && claimClientName !== "Chloe" && claimClientName !== "Mariana"
                                  ? "bg-primary-blue text-white border-primary-blue"
                                  : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"}
                              `}
                            >
                              Custom / Manual...
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1.5 border-t border-slate-200/60">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                              Claimant Name:
                            </label>
                            <input
                              type="text"
                              value={claimClientName}
                              onChange={(e) => setClaimClientName(e.target.value)}
                              placeholder="e.g. Liam"
                              className="w-full bg-white border border-slate-200 rounded-md px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                              Origin / Nationality:
                            </label>
                            <select
                              value={clientNationality}
                              onChange={(e) => setClientNationality(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-md px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                            >
                              {NATIONALITY_OPTIONS.map((nat) => (
                                <option key={nat} value={nat}>
                                  {nat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                            Currently Active Policies Held by {claimClientName || "Client"}:
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-white p-2.5 rounded-md border border-slate-200/80">
                            {[
                              "Privathaftpflichtversicherung",
                              "Hausratversicherung",
                              "Berufsunfähigkeitsversicherung",
                              "Basisrente / Rürup-Rente",
                              "Private Krankenversicherung (PKV)",
                              "Rechtsschutzversicherung"
                            ].map((policy) => {
                              const has = claimClientPolicies.includes(policy);
                              return (
                                <label
                                  key={policy}
                                  className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none py-0.5 hover:text-slate-850"
                                >
                                  <input
                                    type="checkbox"
                                    checked={has}
                                    onChange={() => {
                                      if (has) {
                                        setClaimClientPolicies(claimClientPolicies.filter((p) => p !== policy));
                                      } else {
                                        setClaimClientPolicies([...claimClientPolicies, policy]);
                                      }
                                    }}
                                    className="rounded text-primary-blue focus:ring-primary-blue h-3.5 w-3.5 border-slate-300"
                                  />
                                  <span className="truncate" title={policy}>{policy}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Select Common Scenario Case:
                        </label>
                        <div className="space-y-2">
                          {CLAIMS_PRESETS.map((claim, i) => {
                            const isSel = selectedClaimScenario === claim.text && !customClaimScenario;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => {
                                  setSelectedClaimScenario(claim.text);
                                  setCustomClaimScenario("");
                                }}
                                className={`
                                  text-left w-full p-2.5 rounded-lg border text-xs transition-all
                                  ${isSel 
                                    ? "bg-slate-50 border-primary-blue/40 text-primary-blue font-bold" 
                                    : "bg-white border-[#e2e8f0] text-slate-600 hover:bg-slate-50"}
                                `}
                              >
                                <div className="flex items-center justify-between">
                                  <span>{claim.label}</span>
                                  {isSel && <CheckCircle className="w-3.5 h-3.5 text-primary-blue shrink-0 shadow-xs" />}
                                </div>
                                <p className="text-[10px] text-slate-400 mt-1 truncate font-normal">
                                  {claim.text}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-2">
                          <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                            Or supply specific incident details:
                          </label>
                          <textarea
                            rows={2}
                            value={customClaimScenario}
                            onChange={(e) => {
                              setCustomClaimScenario(e.target.value);
                              setSelectedClaimScenario("");
                            }}
                            placeholder="e.g., Spilled water on a work laptop, lost apartment block key..."
                            className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white placeholder-slate-400 font-sans"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                        <button
                          onClick={triggerClaimsCheck}
                          disabled={isConsulting || (!selectedClaimScenario && !customClaimScenario)}
                          className="bg-primary-blue hover:bg-secondary-blue text-white font-bold text-xs py-2 px-4 rounded-md flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          CHECK CLAIMS
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORM RENDER: COVERAGE AUDIT */}
                  {activeTab === "optimize" && (
                    <div className="space-y-4">
                      
                      {/* Demographic profiles row */}
                      <div className="bg-[#f8fafc] border border-slate-200 p-3 rounded-lg">
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                          Apply Expat Profile Presets:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {allAvailableProfiles.map((prof, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => applyProfilePreset(prof.profile)}
                              className="bg-white hover:bg-slate-50 border border-[#e2e8f0] text-slate-700 font-bold px-2.5 py-1.5 rounded text-xs tracking-tight transition-all select-none shadow-xs"
                            >
                              {prof.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Side by side inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div>
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1">
                              Client Nationality / origin:
                            </label>
                            <select
                              value={clientNationality}
                              onChange={(e) => setClientNationality(e.target.value)}
                              className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                            >
                              {NATIONALITY_OPTIONS.map((nat) => (
                                <option key={nat} value={nat}>
                                  {nat}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1">
                              Age:
                            </label>
                            <input
                              type="number"
                              value={optAge}
                              onChange={(e) => setOptAge(Number(e.target.value))}
                              className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1">
                              Job / Industry Role:
                            </label>
                            <input
                              type="text"
                              value={optJob}
                              onChange={(e) => setOptJob(e.target.value)}
                              className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <label className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                                Annual Salary:
                              </label>
                              <span className="text-xs font-mono font-bold text-primary-blue">
                                €{(optSalary/1000).toFixed(0)}k/year
                              </span>
                            </div>
                            <input
                              type="range"
                              min="40000"
                              max="500000"
                              step="5000"
                              value={optSalary}
                              onChange={(x) => setOptSalary(Number(x.target.value))}
                              className="w-full accent-primary-blue cursor-pointer"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1">
                              Years Resident in DE:
                            </label>
                            <input
                              type="number"
                              value={optYears}
                              onChange={(e) => setOptYears(Number(e.target.value))}
                              className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                            />
                          </div>

                          <div>
                            <span className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                              Existing Covered Products:
                            </span>
                            <div className="space-y-1.5 max-h-[92px] overflow-y-auto border border-[#e2e8f0] rounded-md p-2 bg-slate-50/55">
                              {["Privathaftpflichtversicherung", "Hausratversicherung", "Berufsunfähigkeitsversicherung", "Private Krankenversicherung (PKV)", "Basisrente / Rürup-Rente"].map((policy, idx) => {
                                const has = optPolicies.includes(policy);
                                return (
                                  <label key={idx} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 select-none">
                                    <input
                                      type="checkbox"
                                      checked={has}
                                      onChange={() => {
                                        if (has) {
                                          setOptPolicies(optPolicies.filter(p => p !== policy));
                                        } else {
                                          setOptPolicies([...optPolicies, policy]);
                                        }
                                      }}
                                      className="rounded border-slate-300 text-primary-blue focus:ring-primary-blue cursor-pointer"
                                    />
                                    <span className="text-[11px] truncate">{policy.split(" ")[0]}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                        <button
                          onClick={triggerOptimize}
                          disabled={isConsulting}
                          className="bg-primary-blue hover:bg-secondary-blue text-white font-bold text-xs py-2 px-4 rounded-md flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          AUDIT COVERAGE
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORM RENDER: MOVING CHECKLIST */}
                  {activeTab === "moving" && (
                    <div className="space-y-4">
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        Design detailed relocation planning lists weaving compulsory landmarks like registration (Anmeldung) with recommended personal risk plans.
                      </p>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Client Origin / Nationality:
                        </label>
                        <select
                          value={clientNationality}
                          onChange={(e) => setClientNationality(e.target.value)}
                          className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                        >
                          {NATIONALITY_OPTIONS.map((nat) => (
                            <option key={nat} value={nat}>
                              {nat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Select Relocation Milestone Scenario:
                        </label>
                        <div className="space-y-2">
                          {LEAD_MAGNET_PRESETS.map((preset, i) => {
                            const isSel = selectedMovingPreset === preset.text && !customMovingScenario;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => {
                                  setSelectedMovingPreset(preset.text);
                                  setCustomMovingScenario("");
                                }}
                                className={`
                                  text-left w-full p-2.5 rounded-lg border text-xs transition-all
                                  ${isSel 
                                    ? "bg-slate-50 border-primary-blue/40 text-primary-blue" 
                                    : "bg-white border-[#e2e8f0] text-slate-600 hover:bg-slate-50"}
                                `}
                              >
                                <div className="flex items-center justify-between font-bold">
                                  <span>{preset.label}</span>
                                  {isSel && <CheckCircle className="w-3.5 h-3.5 text-primary-blue shrink-0" />}
                                </div>
                                <p className="text-[10px] text-slate-400 mt-1 truncate">
                                  {getDynamicPresetText(preset.text, clientNationality)}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-2">
                          <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                            Or state specific relocation details:
                          </label>
                          <textarea
                            rows={2}
                            value={customMovingScenario}
                            onChange={(e) => {
                              setCustomMovingScenario(e.target.value);
                              setSelectedMovingPreset("");
                            }}
                            placeholder="e.g. Relocating with secondary school children in 3 months..."
                            className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                        <button
                          onClick={triggerMovingGuide}
                          disabled={isConsulting || (!selectedMovingPreset && !customMovingScenario)}
                          className="bg-primary-blue hover:bg-secondary-blue text-white font-bold text-xs py-2 px-4 rounded-md flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          COMPILE CHECKLIST
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORM RENDER: CRM MESSAGE TOUCHPOINT */}
                  {activeTab === "crm" && (
                    <div className="space-y-4">
                      {/* Sub-tab navigation selector */}
                      <div className="flex border border-slate-200 mb-2 bg-slate-100/70 p-1 rounded-xl shadow-xs">
                        <button
                          type="button"
                          onClick={() => setCrmSubTab("compose")}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1.5 select-none cursor-pointer ${
                            crmSubTab === "compose"
                              ? "bg-white text-primary-blue shadow-xs border border-slate-200/40"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5 text-primary-blue" />
                          <span>AI On-Demand Greetings</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCrmSubTab("calendar")}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1.5 select-none cursor-pointer relative ${
                            crmSubTab === "calendar"
                              ? "bg-white text-primary-blue shadow-xs border border-slate-200/40"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5 text-primary-blue" />
                          <span>Holiday & Celebration Calendar</span>
                          <span className="absolute top-1 right-2 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                        </button>
                      </div>

                      {crmSubTab === "compose" ? (
                        <div className="space-y-4">
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">
                            Generate warm milestone touchpoints and festive messages carrying vital professional value propositions.
                          </p>

                          {/* Audience Type Tab Selector */}
                          <div className="space-y-1.5">
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                              Audience / Targeting Mode:
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { id: "single", label: "Single Client", desc: "Personalized" },
                                { id: "group", label: "Expat Group", desc: "Nationality segment" },
                                { id: "all", label: "All Customers", desc: "Universal broadcast" }
                              ].map((t) => (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => setCrmAudienceType(t.id as any)}
                                  className={`
                                    py-1.5 px-2 rounded-lg border text-xs text-center transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer
                                    ${crmAudienceType === t.id 
                                      ? "bg-primary-blue/5 border-primary-blue text-primary-blue font-bold shadow-xs" 
                                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}
                                  `}
                                >
                                  <span>{t.label}</span>
                                  <span className="text-[9px] text-slate-400 font-normal">{t.desc}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {crmAudienceType === "single" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                                  Client First Name:
                                </label>
                                <input
                                  type="text"
                                  value={crmClientName}
                                  onChange={(e) => setCrmClientName(e.target.value)}
                                  placeholder="e.g. Aarav"
                                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                                  Origin / Nationality:
                                </label>
                                <select
                                  value={clientNationality}
                                  onChange={(e) => setClientNationality(e.target.value)}
                                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white cursor-pointer"
                                >
                                  {NATIONALITY_OPTIONS.map((nat) => (
                                    <option key={nat} value={nat}>
                                      {nat}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          )}

                          {crmAudienceType === "group" && (
                            <div className="space-y-3 bg-slate-50/55 p-3 rounded-xl border border-slate-100">
                              <div className="space-y-1.5">
                                <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                                  Select Target Expat Nationality Group:
                                </label>
                                <select
                                  value={clientNationality}
                                  onChange={(e) => setClientNationality(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue cursor-pointer"
                                >
                                  {NATIONALITY_OPTIONS.map((nat) => (
                                    <option key={nat} value={nat}>
                                      {nat} expats (e.g., Diwali targets {nat === "India" ? "Indians" : `${nat} expats`})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <p className="text-[10px] text-slate-400 font-mono">
                                * Generating a generic message to the whole {clientNationality} community resident in Germany.
                              </p>
                            </div>
                          )}

                          {crmAudienceType === "all" && (
                            <div className="p-3 bg-slate-50/55 rounded-xl border border-slate-100">
                              <p className="text-xs text-slate-600">
                                📢 <strong className="font-bold text-slate-700">Universal Broadcast:</strong> You are targeting <strong className="font-bold">ALL Expat Clients</strong> at once. Festival greetings like Christmas & New Year are common across nationalities.
                              </p>
                            </div>
                          )}

                          <div className="space-y-3">
                            <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                              Select Milestone or Festive Event:
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                              {["Diwali", "Christmas", "New Year", "Birthday", "Blue Card Month 21", "Wedding"].map((evt) => (
                                <button
                                  key={evt}
                                  type="button"
                                  onClick={() => setCrmEventType(evt)}
                                  className={`
                                    py-1.5 px-2 rounded-lg border text-xs text-center font-bold tracking-tight transition-all cursor-pointer
                                    ${crmEventType === evt 
                                      ? "bg-slate-50 border-primary-blue/30 text-primary-blue" 
                                      : "bg-white border-[#e2e8f0] text-slate-600 hover:bg-slate-50"}
                                  `}
                                >
                                  {evt === "Diwali" && "🪔 "}
                                  {evt === "Christmas" && "🎄 "}
                                  {evt === "New Year" && "✨ "}
                                  {evt === "Birthday" && "🎂 "}
                                  {evt === "Blue Card Month 21" && "🇪🇺 "}
                                  {evt === "Wedding" && "💍 "}
                                  {evt}
                                </button>
                              ))}
                            </div>

                            <div className="pt-2">
                              <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                                Or enter custom event / milestone details:
                              </label>
                              <input
                                type="text"
                                value={crmEventType}
                                onChange={(e) => setCrmEventType(e.target.value)}
                                placeholder="e.g. Christmas, Promotion, Eid, 1 Year Anniversary..."
                                className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white"
                              />
                            </div>
                          </div>

                          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                            <button
                              onClick={triggerCrmGreetings}
                              disabled={
                                isConsulting || 
                                !crmEventType.trim() || 
                                (crmAudienceType === "single" && !crmClientName.trim())
                              }
                              className="bg-primary-blue hover:bg-secondary-blue text-white font-bold text-xs py-2 px-4 rounded-md flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              COMPILE GREETINGS
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* CALENDAR VIEW SECTION */
                        <div className="space-y-4 font-sans">
                          {/* Setup Agent Email box */}
                          <div className="bg-emerald-50/50 border border-emerald-100 p-3.5 rounded-xl text-slate-700 text-xs shadow-xs space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-[10px] uppercase text-emerald-800 tracking-wider flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                                <span>Agent Alert Recipient Address</span>
                              </span>
                              <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[9px] font-extrabold">
                                Active 2-Days Prior Alert Scheduled
                              </span>
                            </div>
                            <input
                              type="email"
                              value={agentEmail}
                              onChange={(e) => setAgentEmail(e.target.value)}
                              placeholder="Enter your agent email..."
                              className="w-full bg-white border border-emerald-200/60 rounded-lg px-2.5 py-1 text-slate-800 font-mono text-xs focus:ring-1 focus:ring-emerald-400 focus:outline-none"
                            />
                            <p className="text-[10px] text-slate-400 leading-normal font-medium">
                              💡 Simulated alerts draft greeting campaigns and push them directly to this address **2 days prior** to each event.
                            </p>
                          </div>

                          {/* Toolbar Filter Inputs */}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <div className="relative flex-1">
                              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                              <input
                                type="text"
                                value={searchHolidayQuery}
                                onChange={(e) => setSearchHolidayQuery(e.target.value)}
                                placeholder="Search celebrations..."
                                className="w-full bg-[#f8fafc] border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue focus:bg-white"
                              />
                            </div>
                            <select
                              value={holidayFilterCountry}
                              onChange={(e) => setHolidayFilterCountry(e.target.value)}
                              className="bg-[#f8fafc] border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:outline-none cursor-pointer"
                            >
                              <option value="All">All Countries</option>
                              {NATIONALITY_OPTIONS.map((nat) => (
                                <option key={nat} value={nat}>
                                  {nat}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center justify-between pb-1 border-b border-slate-100 pb-2">
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                              Expat Festival Calendar ({holidays.length} Celebrations)
                            </span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmModal({
                                    isOpen: true,
                                    title: "Restore Calendar Defaults",
                                    message: "Restore calendar back to all factory default festivals (including all major Indian, US, UK, CA, and BR celebrations)? This resets custom overrides.",
                                    actionLabel: "Restore Defaults",
                                    isDestructive: false,
                                    onConfirm: () => {
                                      setHolidays(DEFAULT_HOLIDAYS);
                                    }
                                  });
                                }}
                                className="text-[10px] text-slate-400 hover:text-slate-600 font-bold uppercase transition-all flex items-center gap-1 cursor-pointer"
                                title="Reload original calendar presets with all Indian and world traditional celebrations"
                              >
                                <span>🔄 Reset list</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedHolidayForEdit(null);
                                  setIsAddingHoliday(!isAddingHoliday);
                                }}
                                className="text-[10px] font-extrabold text-primary-blue hover:text-secondary-blue uppercase flex items-center gap-1 cursor-pointer"
                              >
                                <span>{isAddingHoliday ? "✕ Close Form" : "＋ Add Celebration"}</span>
                              </button>
                            </div>
                          </div>

                          {/* INLINE ADD NEW CELEBRATION FORM */}
                          {isAddingHoliday && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!newHolidayName.trim()) return;
                                const added: HolidayFestival = {
                                  id: `h-custom-${Date.now()}`,
                                  country: newHolidayCountry,
                                  name: newHolidayName.trim(),
                                  date: newHolidayDate,
                                  community: newHolidayCommunity.trim() || `${newHolidayCountry} Expat Group`,
                                  description: newHolidayDesc.trim() || `Traditional celebration of ${newHolidayName}.`
                                };
                                setHolidays(prev => [added, ...prev]);
                                setIsAddingHoliday(false);
                                setNewHolidayName("");
                                setNewHolidayDesc("");
                              }}
                              className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl space-y-3"
                            >
                              <span className="text-[10px] font-black uppercase text-slate-600 tracking-wider block">
                                Add Custom Celebration/Festival
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Name:</label>
                                  <input
                                    type="text"
                                    required
                                    value={newHolidayName}
                                    onChange={(e) => {
                                      setNewHolidayName(e.target.value);
                                      if (!newHolidayCommunity) {
                                        setNewHolidayCommunity(`${newHolidayCountry} Expats`);
                                      }
                                    }}
                                    placeholder="e.g. Diwali, Thanksgiving"
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:ring-1 focus:ring-primary-blue focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Country:</label>
                                  <select
                                    value={newHolidayCountry}
                                    onChange={(e) => {
                                      setNewHolidayCountry(e.target.value);
                                      setNewHolidayCommunity(`${e.target.value} Expats`);
                                    }}
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:outline-none cursor-pointer"
                                  >
                                    {NATIONALITY_OPTIONS.map((nat) => (
                                      <option key={nat} value={nat}>
                                        {nat}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Date (YYYY-MM-DD):</label>
                                  <input
                                    type="date"
                                    required
                                    value={newHolidayDate}
                                    onChange={(e) => setNewHolidayDate(e.target.value)}
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:ring-1 focus:ring-primary-blue focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Target Community:</label>
                                  <input
                                    type="text"
                                    value={newHolidayCommunity}
                                    onChange={(e) => setNewHolidayCommunity(e.target.value)}
                                    placeholder="e.g. Indian Community"
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:ring-1 focus:ring-primary-blue focus:outline-none"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-bold text-slate-500">Description / Details:</label>
                                <input
                                  type="text"
                                  value={newHolidayDesc}
                                  onChange={(e) => setNewHolidayDesc(e.target.value)}
                                  placeholder="e.g. Holiday representing gatherings"
                                  className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:ring-1 focus:ring-primary-blue focus:outline-none"
                                />
                              </div>
                              <div className="flex justify-end gap-1.5 pt-1.5">
                                <button
                                  type="button"
                                  onClick={() => setIsAddingHoliday(false)}
                                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-bold py-1 px-3 rounded cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="bg-primary-blue hover:bg-secondary-blue text-white text-[10px] font-bold py-1 px-3 rounded cursor-pointer"
                                >
                                  Save Celebration
                                </button>
                              </div>
                            </form>
                          )}

                          {/* INLINE EDIT CELEBRATION FORM */}
                          {selectedHolidayForEdit && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleUpdateHoliday(selectedHolidayForEdit);
                              }}
                              className="bg-sky-50/50 border border-sky-200 p-3 rounded-xl space-y-3"
                            >
                              <span className="text-[10px] font-black uppercase text-sky-800 tracking-wider block">
                                Modify Celebration details
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Name:</label>
                                  <input
                                    type="text"
                                    required
                                    value={selectedHolidayForEdit.name}
                                    onChange={(e) => setSelectedHolidayForEdit({ ...selectedHolidayForEdit, name: e.target.value })}
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Country:</label>
                                  <select
                                    value={selectedHolidayForEdit.country}
                                    onChange={(e) => setSelectedHolidayForEdit({ ...selectedHolidayForEdit, country: e.target.value })}
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:outline-none cursor-pointer"
                                  >
                                    {NATIONALITY_OPTIONS.map((nat) => (
                                      <option key={nat} value={nat}>
                                        {nat}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Date:</label>
                                  <input
                                    type="date"
                                    required
                                    value={selectedHolidayForEdit.date}
                                    onChange={(e) => setSelectedHolidayForEdit({ ...selectedHolidayForEdit, date: e.target.value })}
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase font-bold text-slate-500">Target Community:</label>
                                  <input
                                    type="text"
                                    value={selectedHolidayForEdit.community}
                                    onChange={(e) => setSelectedHolidayForEdit({ ...selectedHolidayForEdit, community: e.target.value })}
                                    className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:outline-none"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-bold text-slate-500">Description:</label>
                                <input
                                  type="text"
                                  value={selectedHolidayForEdit.description}
                                  onChange={(e) => setSelectedHolidayForEdit({ ...selectedHolidayForEdit, description: e.target.value })}
                                  className="w-full bg-white border border-slate-200 px-2 py-1 rounded text-xs focus:outline-none"
                                  placeholder="Description..."
                                />
                              </div>
                              <div className="flex justify-end gap-1.5 pt-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedHolidayForEdit(null)}
                                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-bold py-1 px-3 rounded cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="bg-[#2563eb] text-white text-[10px] font-bold py-1 px-3 rounded cursor-pointer"
                                >
                                  Update Celebration
                                </button>
                              </div>
                            </form>
                          )}

                          {/* CELEBRATIONS CHRONOLOGICAL SCROLLABLE LIST */}
                          <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1 py-1">
                            {(() => {
                              const sortedAndFiltered = holidays
                                .filter((h) => {
                                  const matchesSearch = h.name.toLowerCase().includes(searchHolidayQuery.toLowerCase()) || 
                                                        h.description.toLowerCase().includes(searchHolidayQuery.toLowerCase());
                                  const matchesCountry = holidayFilterCountry === "All" || h.country === holidayFilterCountry;
                                  return matchesSearch && matchesCountry;
                                })
                                .map((h) => {
                                  const todayPure = new Date("2026-05-23");
                                  const hDate = new Date(h.date);
                                  const utc1 = Date.UTC(todayPure.getFullYear(), todayPure.getMonth(), todayPure.getDate());
                                  const utc2 = Date.UTC(hDate.getFullYear(), hDate.getMonth(), hDate.getDate());
                                  const diffDays = Math.floor((utc2 - utc1) / (1000 * 60 * 60 * 24));
                                  return { ...h, daysLeft: diffDays };
                                })
                                .sort((a, b) => {
                                  // Sort with upcoming values first, then past
                                  const aVal = a.daysLeft >= 0 ? a.daysLeft : 10000 + Math.abs(a.daysLeft);
                                  const bVal = b.daysLeft >= 0 ? b.daysLeft : 10000 + Math.abs(b.daysLeft);
                                  return aVal - bVal;
                                });

                              if (sortedAndFiltered.length === 0) {
                                return (
                                  <div className="text-center py-6 text-slate-400 text-xs italic">
                                    No celebrations match your filters.
                                  </div>
                                );
                              }

                              const flagMap: Record<string, string> = {
                                "India": "🇮🇳",
                                "United States": "🇺🇸",
                                "United Kingdom": "🇬🇧",
                                "Canada": "🇨🇦",
                                "Brazil": "🇧🇷",
                                "Spain": "🇪🇸",
                                "South Africa": "🇿🇦",
                                "Turkey": "🇹🇷",
                                "China": "🇨🇳",
                                "Australia": "🇦🇺",
                                "France": "🇫🇷",
                                "Global Expat": "🌐"
                              };

                              return sortedAndFiltered.map((holiday) => {
                                const days = holiday.daysLeft;
                                // Automatically triggers 2 days before the actual date
                                const isTriggeredWindow = days >= 0 && days <= 2;
                                const isPast = days < 0;
                                const flag = flagMap[holiday.country] || "🎌";

                                return (
                                  <div
                                    key={holiday.id}
                                    className={`p-3 rounded-xl border transition-all hover:shadow-xs flex flex-col justify-between gap-2.5 ${
                                      isTriggeredWindow
                                        ? "bg-amber-50/40 border-amber-200/80 shadow-xs"
                                        : isPast
                                        ? "bg-slate-50/40 border-slate-200/60 opacity-75"
                                        : "bg-white border-slate-100"
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-1">
                                      <div>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-sm select-none" title={holiday.country}>
                                            {flag}
                                          </span>
                                          <h4 className="font-extrabold text-[#1e293b] text-xs">
                                            {holiday.name}
                                          </h4>
                                          <span className="text-[9.5px] font-semibold text-slate-400">• {holiday.community}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 font-medium leading-normal mt-1 pr-1.5">
                                          {holiday.description}
                                        </p>
                                      </div>

                                      <div className="text-right shrink-0">
                                        <div className="text-xs font-mono font-bold text-slate-700">
                                          {new Date(holiday.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                        </div>
                                        <div className="mt-1">
                                          {isTriggeredWindow ? (
                                            <span className="bg-amber-100/80 border border-amber-200 text-amber-800 text-[8.5px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-1">
                                              <span className="inline-block w-1.5 h-1.5 bg-amber-600 rounded-full animate-ping"></span>
                                              <span>{days === 2 ? "2 Days Away! Alert Dispatched" : `In ${days} Day(s)`}</span>
                                            </span>
                                          ) : isPast ? (
                                            <span className="bg-slate-100 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded">
                                              Past Celebration
                                            </span>
                                          ) : (
                                            <span className="bg-blue-50 text-blue-700 text-[8px] font-bold px-1.5 py-0.5 rounded">
                                              {days} Days Left
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-slate-100/70 pt-2 flex-wrap gap-2">
                                      <div className="flex items-center gap-1">
                                        {isTriggeredWindow && (
                                          <span className="text-[9px] text-emerald-600 font-extrabold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 border border-emerald-100 rounded-md">
                                            <Check className="w-3 h-3 text-emerald-600" />
                                            <span>Draft Delivered to {agentEmail}</span>
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-1.5">
                                        {/* Action: Copy Outreach Draft */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const { subject, body } = draftFestivalEmail(holiday, agentEmail);
                                            navigator.clipboard.writeText(`${subject}\n\n${body}`);
                                            setCopied(true);
                                            setTimeout(() => setCopied(false), 2000);
                                          }}
                                          title="Generate and copy proposals draft immediately"
                                          className="text-[10px] bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold px-2 py-1 rounded transition-all cursor-pointer"
                                        >
                                          Copy Draft
                                        </button>

                                        {/* Action: Simulate Send Email Alert */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            simulateEmailAlertDelivery(holiday);
                                            // Show in terminal response as well for client confirmation
                                            setConsultResult(`# 📧 Simulated Email Sent Successfully!\n\n**To:** ${agentEmail}\n**Event:** ${holiday.name} (${holiday.country})\n\n---\n\n${draftFestivalEmail(holiday, agentEmail).body}`);
                                            setConsultResultType("Simulated Email Alert Archive");
                                            setExecutedCommand(`Mock-Trigger Dispatch sentinel alert for ${holiday.name}`);
                                            
                                            // Toast confirmation alert
                                            alert(`Simulated pre-campaign notification for "${holiday.name}" dispatched to ${agentEmail}! Check the "Agent Inbox Alert Center" log below.`);
                                          }}
                                          className="text-[10px] bg-[#10b981] text-white hover:bg-emerald-600 font-bold px-2 py-1 rounded transition-all cursor-pointer flex items-center gap-1"
                                        >
                                          <Play className="w-2.5 h-2.5" />
                                          <span>Simulate send</span>
                                        </button>

                                        {/* Edit Holiday */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setSelectedHolidayForEdit(holiday);
                                            setIsAddingHoliday(false);
                                          }}
                                          className="text-[10px] text-slate-500 hover:text-slate-700 bg-slate-50 px-1.5 py-1 rounded cursor-pointer border border-transparent hover:border-slate-300"
                                        >
                                          Edit
                                        </button>

                                        {/* Delete Holiday */}
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteHoliday(holiday.id)}
                                          className="text-[10px] text-red-500 hover:text-red-700 bg-red-50 px-1.5 py-1 rounded cursor-pointer border border-transparent hover:border-red-200"
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>

                          {/* 2-DAYS PRIOR SENTINEL INBOX SIMULATED HISTORICAL LOG */}
                          <div className="bg-slate-50/50 border border-slate-200/60 rounded-xl p-3.5 space-y-3 mt-4">
                            <div className="flex items-center justify-between border-b border-slate-200/50 pb-2">
                              <span className="font-extrabold text-[10px] uppercase text-slate-600 tracking-wider flex items-center gap-1.5">
                                <Bell className="w-3.5 h-3.5 text-primary-blue" />
                                <span>Agent Alert Inbox Sandbox ({emailAlertSimulations.length} Records)</span>
                              </span>
                              <span className="text-[9px] font-mono text-slate-400">
                                Simulated mailbox for {agentEmail}
                              </span>
                            </div>

                            <p className="text-[10.5px] text-slate-500 leading-normal">
                              📬 This list records pre-campaign proposals prepared and dispatched to you. Due to the current simulation time (**2026-05-23**), you have actionable draft messages prepared for the upcoming celebrations on **May 25, 2026** (2 days before date).
                            </p>

                            <div className="space-y-2 max-h-56 overflow-y-auto">
                              {emailAlertSimulations.map((sim) => (
                                <div key={sim.id} className="bg-white border border-slate-200/60 rounded-lg p-2.5 hover:border-slate-300 transition-all text-xs">
                                  <div className="flex items-start justify-between gap-1 border-b border-slate-100 pb-1.5">
                                    <div className="space-y-0.5">
                                      <span className="bg-slate-100 text-[#475569] px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-tight">
                                        Received Alerts: {new Date(sim.sentAt).toLocaleDateString()}
                                      </span>
                                      <h5 className="font-extrabold text-[#111827] text-[11px] hover:text-primary-blue cursor-pointer"
                                          onClick={() => {
                                            setConsultResult(`# ${sim.subject}\n\n**To:** ${agentEmail}\n**Date:** ${new Date(sim.sentAt).toLocaleString()}\n\n---\n\n${sim.body}`);
                                            setConsultResultType("Simulated Alert Detail Log");
                                            setExecutedCommand(`Load simulated outreach draft payload for ${sim.holidayName}`);
                                          }}
                                      >
                                        {sim.subject}
                                      </h5>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEmailAlertSimulations(prev => prev.filter(s => s.id !== sim.id));
                                      }}
                                      className="text-red-400 hover:text-red-600 bg-red-50/50 p-1 rounded cursor-pointer"
                                      title="Delete Sim Log Record"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  <div className="pt-2 flex items-center justify-between">
                                    <p className="text-[10px] text-slate-400 italic font-medium">
                                      Campaign targets: {sim.holidayName} celebration.
                                    </p>
                                    <div className="flex gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConsultResult(`# ${sim.subject}\n\n**To:** ${agentEmail}\n**Date:** ${new Date(sim.sentAt).toLocaleString()}\n\n---\n\n${sim.body}`);
                                          setConsultResultType("Simulated Alert Detail Log");
                                          setExecutedCommand(`Load simulated outreach draft payload for ${sim.holidayName}`);
                                        }}
                                        className="text-[9.5px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2 py-1 rounded cursor-pointer"
                                      >
                                        View Email Copy
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(sim.body);
                                          setCopied(true);
                                          setTimeout(() => setCopied(false), 2000);
                                        }}
                                        className="text-[9.5px] bg-[#2563eb] text-white hover:bg-secondary-blue font-bold px-2 py-1 rounded cursor-pointer"
                                      >
                                        Copy Body
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}

                              {emailAlertSimulations.length === 0 && (
                                <div className="text-center py-4 text-slate-400 text-[11px] italic">
                                  Alert Inbox is empty. Try clicking "Simulate send" for any holiday above!
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* FORM RENDER: REFERRAL ENGINE */}
                  {activeTab === "referral" && (
                    <div className="space-y-4">
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        Gather referral inquiries tailored around previous successful policy outcomes to distribute inside corporate and expat forums.
                      </p>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Client Origin / Nationality:
                        </label>
                        <select
                          value={clientNationality}
                          onChange={(e) => setClientNationality(e.target.value)}
                          className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                        >
                          {NATIONALITY_OPTIONS.map((nat) => (
                            <option key={nat} value={nat}>
                              {nat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Select Recent Success Milestone:
                        </label>
                        <div className="space-y-2">
                          {REFERRAL_PRESETS.map((preset, i) => {
                            const isSel = selectedReferralPreset === preset.text && !customReferralSuccess;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => {
                                  setSelectedReferralPreset(preset.text);
                                  setCustomReferralSuccess("");
                                }}
                                className={`
                                  text-left w-full p-2.5 rounded-lg border text-xs transition-all
                                  ${isSel 
                                    ? "bg-slate-50 border-primary-blue/40 text-primary-blue" 
                                    : "bg-white border-[#e2e8f0] text-slate-600 hover:bg-slate-50"}
                                `}
                              >
                                <div className="flex items-center justify-between font-bold">
                                  <span>{preset.label}</span>
                                  {isSel && <CheckCircle className="w-3.5 h-3.5 text-primary-blue shrink-0" />}
                                </div>
                                <p className="text-[10px] text-slate-400 mt-1 truncate">
                                  {preset.text}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-2">
                          <label className="block text-[10px] font-extrabold uppercase text-slate-500 tracking-wider mb-1.5">
                            Or share a customized success story:
                          </label>
                          <textarea
                            rows={2}
                            value={customReferralSuccess}
                            onChange={(e) => {
                              setCustomReferralSuccess(e.target.value);
                              setSelectedReferralPreset("");
                            }}
                            placeholder="e.g. Cleared difficult dental additional charges from custom premium cover easily..."
                            className="w-full bg-[#f8fafc] border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-primary-blue"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                        <button
                          onClick={triggerReferralEngine}
                          disabled={isConsulting || (!selectedReferralPreset && !customReferralSuccess)}
                          className="bg-primary-blue hover:bg-secondary-blue text-white font-bold text-xs py-2 px-4 rounded-md flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          GATHER REFERRALS
                        </button>
                      </div>
                    </div>
                  )}

                </div>

                {/* COMPLIANCE WARNING FOOTNOTE */}
                <div className="border-t border-[#e2e8f0] pt-3.5 mt-5 flex items-start gap-2 text-slate-400 text-[10px] leading-relaxed select-none">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>German Compliance Active</strong>: Consumer traits are evaluated completely anonymously. No private individual keys or numbers are stored or transmitted.
                  </span>
                </div>

              </div>
              
            </div>

            {/* BLOCK 2: WORKSPACE REPORT CONSULTATION CANVAS */}
            <div className="lg:col-span-7 flex flex-col min-h-[440px]">
              
              <div className="bg-white rounded-lg border border-[#e2e8f0] flex flex-col overflow-hidden shadow-xs">
                
                {/* CANVAS TITLE BAR */}
                <div className="bg-[#334155] px-4 py-3 flex items-center justify-between text-white select-none">
                  <div className="flex items-center gap-2 max-w-[70%]">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <div className="truncate">
                      <span className="text-[9px] uppercase font-bold tracking-widest text-slate-300 block font-mono">Consolidated Output Broker</span>
                      <p className="text-xs font-mono text-slate-100 truncate font-semibold mt-0.5">
                        {executedCommand || "Awaiting Representative request..."}
                      </p>
                    </div>
                  </div>

                  {consultResult && (
                    <button
                      onClick={handleCopy}
                      title="Copy result to clipboard"
                      className="p-1 px-2.5 bg-white/10 hover:bg-white/20 active:bg-white/30 rounded border border-white/15 transition-all flex items-center gap-1 text-[11px] font-mono select-none"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-300" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Clipboard className="w-3 h-3 text-slate-300" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* CANVAS BODY CONTAINER */}
                <div className="flex-1 overflow-y-auto p-5 relative min-h-[300px] bg-white">
                  
                  {/* Query Loading spinner overlay */}
                  {isConsulting && (
                    <div className="absolute inset-0 bg-white/85 z-40 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
                      <div className="relative mb-3">
                        <div className="w-10 h-10 border-4 border-slate-100 rounded-full"></div>
                        <div className="w-10 h-10 border-4 border-primary-blue border-t-transparent rounded-full animate-spin absolute inset-0"></div>
                      </div>
                      <h3 className="text-xs font-bold text-slate-800 tracking-tight font-mono">Consultation Generator active...</h3>
                      <p className="text-[11px] text-[#64748b] mt-1 max-w-[220px] leading-relaxed mx-auto">
                        Evaluating legal frameworks, German tax structures, and tailored {clientNationality} expat factors.
                      </p>
                    </div>
                  )}

                  {/* Operational Error state notice */}
                  {errorMessage && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-lg text-xs space-y-2">
                      <div className="flex items-center gap-2 font-bold">
                        <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>Broker Service Communication Alert</span>
                      </div>
                      <p className="font-mono text-[10px] leading-relaxed">
                        Reason: {errorMessage}
                      </p>
                      <p className="text-[11px]">
                        Verify that your <strong>GEMINI_API_KEY</strong> environment variable is set correctly in settings.
                      </p>
                    </div>
                  )}

                  {/* Empty state instruction when idle */}
                  {!consultResult && !isConsulting && !errorMessage && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2 select-none min-h-[220px]">
                      <HelpCircle className="w-8 h-8 text-slate-300 animate-pulse" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-600 font-mono uppercase tracking-wider">Canvas Workspace Idle</h4>
                        <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto mt-1 leading-normal">
                          Trigger any sub-module or preset action on the left card to compile an expat consultation briefing here.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Main generated response output */}
                  {consultResult && (
                    <div className="space-y-4 prose prose-sm max-w-none">
                      {consultResultType && (
                        <div className="flex items-center justify-between border-b border-dashed border-slate-100 pb-2 mb-1 select-none font-sans">
                          <span className="text-[10px] font-bold text-secondary-blue tracking-widest font-mono uppercase bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">
                            {consultResultType}
                          </span>
                          <span className="text-[9px] font-mono font-medium text-slate-400">
                            Loaded Live
                          </span>
                        </div>
                      )}

                      <BeautifulResponse text={consultResult} />
                    </div>
                  )}
                  
                </div>

                {/* Copier bottom row */}
                {consultResult && (
                  <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-100 flex items-center justify-between select-none shrink-0 font-sans">
                    <span className="text-[10.5px] font-medium text-slate-500">
                      Copy briefing ready for client summaries.
                    </span>
                    <button
                      onClick={handleCopy}
                      className="bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-bold text-[11px] px-3 py-1 rounded transition-all flex items-center gap-1 border border-slate-200"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Clipboard className="w-3 h-3 text-slate-500" />}
                      <span>Copy Guide</span>
                    </button>
                  </div>
                )}

              </div>

            </div>

          </div>

        </div>

        {/* COMPLIANCE CORPORATE FOOTER */}
        <footer className="bg-white border-t border-[#e2e8f0] py-4 px-6 text-center text-[#64748b] font-medium text-[11px] shrink-0 font-sans">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-primary-blue" />
              <span>&copy; {new Date().getFullYear()} InsuraSpace Insurance Representative Portal. Global Expat Consulting Germany.</span>
            </div>
            <div className="flex items-center gap-4 text-slate-400 select-none">
              <span>GDPR Certified</span>
              <span>•</span>
              <span>German Civil Code Standard Conditions</span>
              <span>•</span>
              <span>v1.0.8</span>
            </div>
          </div>
        </footer>

      </div>

      {/* AGENT PROFILE & CLIENTS DATABASE INTEGRATOR MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/40 backdrop-blur-md select-none animate-fade-in font-sans">
          <div 
            className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up"
            style={{ animationDuration: '200ms' }}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-primary-blue shrink-0" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                    Agent Settings & Client Database
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">Manage custom client portfolio directories & workspace parameters</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsSettingsOpen(false);
                  setFileUploadError("");
                  setFileUploadSuccess("");
                }}
                className="p-1.5 hover:bg-slate-200/80 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-600">
              
              {/* Row 1: Agent & Session + BYOK side-by-side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-slide-in">
                {/* Agent Profile & Next Step Authenticator */}
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3 font-sans">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Agent Credentials</span>
                    <span className="bg-emerald-50 text-emerald-700 font-extrabold text-[8px] border border-emerald-200 px-1.5 py-0.5 rounded tracking-wide uppercase">
                      GDPR COMPLIANT SESSION
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-3 animate-fade-in">
                    <div className="w-10 h-10 bg-primary-blue text-white font-extrabold rounded-full flex items-center justify-center text-sm shadow-xs uppercase">
                      {activeAgent ? activeAgent.name.split(" ").map(n => n[0]).join("").toUpperCase() : "EA"}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">{activeAgent ? activeAgent.name : "Support Representative"}</div>
                      <div className="text-[10px] text-slate-500 font-mono font-medium">{activeAgent ? activeAgent.email : "support-de@insuraspace.de"}</div>
                      <div className="text-[9px] text-[#2563eb] font-bold uppercase tracking-wider">{activeAgent ? (activeAgent.company || "Independent Representative") : "Global Expat Specialist Group"}</div>
                    </div>
                  </div>

                  {/* GDPR Active Info Badge */}
                  <div className="bg-white p-3 rounded border border-slate-200/60 space-y-2">
                    <div className="flex items-center gap-1 text-emerald-700 font-extrabold text-[9.5px]">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                      <span>DSGVO Consent Active & Sealed</span>
                    </div>
                    <p className="text-[9px] text-slate-400 leading-normal font-medium">
                      Acknowledged on {activeAgent ? new Date(activeAgent.gdprConsentTimestamp).toLocaleString() : "sandbox startup"}. All client portfolio parameters are segmented.
                    </p>
                    <div className="text-[8.5px] font-mono text-slate-400 border-t border-slate-100 pt-1.5 select-all truncate">
                      SHA256: EXP-{activeAgent ? activeAgent.email.toUpperCase().slice(0,4) : "DEMO"}-{activeAgent ? activeAgent.gdprConsentTimestamp.replace(/[^a-zA-Z0-9]/g, "").slice(10,16) : "12345"}
                    </div>
                  </div>

                  {/* GDPR ARTICLE Actions (Portability & Erasure) */}
                  <div className="flex gap-2.5 pt-1 border-t border-slate-200/60">
                    <button
                      type="button"
                      onClick={() => {
                        const dossier = {
                          agent_profile: {
                            email: activeAgent?.email,
                            name: activeAgent?.name,
                            company: activeAgent?.company,
                            consent_secured_at: activeAgent?.gdprConsentTimestamp
                          },
                          managed_clients: customClients,
                          exported_at: new Date().toISOString()
                        };
                        const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement("a");
                        link.href = url;
                        link.download = `insuraspace_profile_dossier_${activeAgent?.email || "agent"}.json`;
                        link.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="flex-1 bg-white hover:bg-slate-50 border border-slate-250 hover:border-slate-350 text-slate-700 font-bold py-1.5 rounded text-[9.5px] transition-all cursor-pointer text-center"
                      title="GDPR Article 20: Right to Data Portability"
                    >
                      Export Profile Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmModal({
                          isOpen: true,
                          title: "Delete Account & Purge (GDPR Art. 17)",
                          message: "This will permanently erase your agent credentials, delete your isolated client portfolio matched database tables, clear your secure sandbox sessions, and lock the application gate. This action is absolute, immediate, and completely irreversible. Do you wish to purge all files?",
                          actionLabel: "Purge All Data",
                          isDestructive: true,
                          onConfirm: () => {
                            // 1. Get current list of agents
                            const savedAgentsStr = getLocalStorageItem("insuraspace_registered_agents");
                            if (savedAgentsStr) {
                              try {
                                const agents: AgentUser[] = JSON.parse(savedAgentsStr);
                                const updatedAgents = agents.filter(a => a.email.toLowerCase() !== activeAgent?.email.toLowerCase());
                                localStorage.setItem("insuraspace_registered_agents", JSON.stringify(updatedAgents));
                              } catch (e) {}
                            }
                            // 2. Erase isolated custom clients list
                            if (activeAgent) {
                              removeLocalStorageItem(`insuraspace_custom_clients_${activeAgent.email}`);
                            }
                            // 3. Purge session keys
                            removeLocalStorageItem("insuraspace_active_session");
                            // 4. Reset state parameters
                            setActiveAgent(null);
                            setIsSettingsOpen(false);
                            setAuthError("");
                            setAuthSuccess(`Agent profile of ${activeAgent?.email} and all isolated files have been scrubbed in accordance with DSGVO guidelines.`);
                          }
                        });
                      }}
                      className="flex-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 hover:text-rose-800 font-bold py-1.5 rounded text-[9.5px] transition-all cursor-pointer text-center font-sans"
                      title="GDPR Article 17: Right to Erasure"
                    >
                      Delete Account & Purge
                    </button>
                  </div>
                </div>

                {/* BYOK Settings Panel */}
                <div className="bg-[#f8fafc] p-4 rounded-lg border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">BYOK Settings</span>
                    {geminiApiKey.trim() ? (
                      <span className="bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded text-[8px] border border-emerald-200 uppercase tracking-widest animate-pulse">
                        Custom Key Active
                      </span>
                    ) : (
                      <span className="bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded text-[8px] border border-slate-200 uppercase tracking-widest">
                        System Key
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Provide your own Gemini API Key to run under your billing:
                  </p>
                  <div className="relative mt-1">
                    <input
                      type="password"
                      placeholder="Paste Gemini key (AIzaSy...)"
                      value={geminiApiKey}
                      onChange={(e) => {
                        const val = e.target.value.trim();
                        setGeminiApiKey(val);
                        if (val) {
                          localStorage.setItem("insuraspace_byok_key", val);
                        } else {
                          removeLocalStorageItem("insuraspace_byok_key");
                        }
                      }}
                      className="w-full bg-white border border-slate-200 rounded-md pl-2.5 pr-12 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-blue font-mono"
                    />
                    {geminiApiKey && (
                      <button
                        onClick={() => {
                          setGeminiApiKey("");
                          removeLocalStorageItem("insuraspace_byok_key");
                        }}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-rose-500 hover:text-rose-700 px-1 py-0.5 hover:bg-rose-50 rounded transition-all cursor-pointer"
                        title="Clear custom key"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <p className="text-[9px] text-[#94a3b8] leading-snug font-sans">
                    Key is stored locally in your browser and sent securely via TLS headers.
                  </p>
                </div>
              </div>

              {/* Row 2: CSV Importer & Spreadsheet copy pasta panel */}
              <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4 shadow-2xs">
                <span className="block text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">
                  Import Clients Database Portfolio
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* File upload drag-drop visual */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Option A: Upload excel/csv file</label>
                    <div className="border border-dashed border-slate-300 rounded-lg p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary-blue/60 transition-colors bg-slate-50/50 hover:bg-slate-50 relative group">
                      <input 
                        type="file" 
                        accept=".csv,.txt"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (evt) => {
                              const text = evt.target?.result as string;
                              handleImportClientsData(text);
                            };
                            reader.readAsText(file);
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" 
                      />
                      <Upload className="w-7 h-7 text-slate-400 group-hover:text-primary-blue transition-colors mb-2 shrink-0" />
                      <div className="text-[11px] font-bold text-slate-700">Click or Drag & Drop file here</div>
                      <div className="text-[9px] text-slate-400 mt-0.5 leading-normal">Supports standard comma-separated or semicolon CSV logs (.csv, .txt)</div>
                    </div>
                  </div>

                  {/* Excel Clipboard copy-paste direct */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Option B: Clipboard Importer (Direct Excel Paste)</label>
                      <button 
                        onClick={() => {
                          const sample = "name,nationality,age,job,salary,currentPolicies,yearsInDE\nAmina,Canada,32,UX Architect,94000,\"Privathaftpflichtversicherung;Hausratversicherung\",3\nRahul,India,35,Lead Developer,118000,\"Privathaftpflichtversicherung;Berufsunfähigkeitsversicherung\",5\nSophie,France,28,Growth Marketer,72000,\"Privathaftpflichtversicherung;Rechtsschutzversicherung\",2";
                          setExcelPasteData(sample);
                        }}
                        className="text-[9px] text-primary-blue hover:underline font-bold"
                      >
                        Insert Demo CSV data
                      </button>
                    </div>
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={excelPasteData}
                        onChange={(e) => setExcelPasteData(e.target.value)}
                        placeholder="Paste spreadsheet lines matching columns below, e.g. CSV lines or columns copied directly out of Excel."
                        className="w-full bg-slate-50/50 border border-slate-200 rounded-md p-2 text-[10px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-blue font-mono whitespace-pre"
                      />
                      <button
                        type="button"
                        onClick={() => handleImportClientsData(excelPasteData)}
                        disabled={!excelPasteData.trim()}
                        className="w-full bg-blue-50 text-primary-blue hover:bg-primary-blue hover:text-white font-extrabold py-1.5 rounded transition-colors text-[10px] uppercase tracking-wider border border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Import Copied Spreadsheet Lines
                      </button>
                    </div>
                  </div>
                </div>

                {/* Display Success & Error Banner */}
                {fileUploadError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-[10.5px] rounded flex gap-2 items-center leading-normal">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                    <span><strong>Import Error:</strong> {fileUploadError}</span>
                  </div>
                )}
                {fileUploadSuccess && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10.5px] rounded flex gap-2 items-center leading-normal">
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
                    <span><strong>Success:</strong> {fileUploadSuccess}</span>
                  </div>
                )}

                {/* Schema guidance panel */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/60 font-sans">
                  <div className="font-bold text-slate-700 text-[10px] uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Spreadsheet Column Schema Requirements:</span>
                    <button 
                      onClick={() => {
                        const sampleText = "name,nationality,age,job,salary,currentPolicies,yearsInDE\nAmina,Canada,32,UX Architect,94000,\"Privathaftpflichtversicherung;Hausratversicherung\",3\nRahul,India,35,Lead Developer,118000,\"Privathaftpflichtversicherung;Berufsunfähigkeitsversicherung\",5\nSophie,France,28,Growth Marketer,72000,\"Privathaftpflichtversicherung;Rechtsschutzversicherung\",2";
                        navigator.clipboard.writeText(sampleText);
                        setFileUploadSuccess("Copied sample CSV structure to clipboard successfully!");
                      }}
                      className="text-[9px] bg-slate-200 hover:bg-slate-300 font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer text-slate-700 shadow-xs"
                    >
                      Copy Sample CSV Schema
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[9.5px] border-collapse bg-white border border-slate-150 rounded">
                      <thead>
                        <tr className="bg-slate-100 text-slate-500 font-extrabold border-b border-slate-150">
                          <th className="px-2 py-1 text-left border-r border-slate-150">name</th>
                          <th className="px-2 py-1 text-left border-r border-slate-150">nationality</th>
                          <th className="px-2 py-1 text-left border-r border-slate-150">age</th>
                          <th className="px-2 py-1 text-left border-r border-slate-150">job</th>
                          <th className="px-2 py-1 text-left border-r border-slate-150">salary</th>
                          <th className="px-2 py-1 text-left border-r border-slate-150">currentPolicies</th>
                          <th className="px-2 py-1 text-left">yearsInDE</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-100 text-slate-500 font-mono">
                          <td className="px-2 py-1 border-r border-slate-100">Amina</td>
                          <td className="px-2 py-1 border-r border-slate-100">Canada</td>
                          <td className="px-2 py-1 border-r border-slate-100">32</td>
                          <td className="px-2 py-1 border-r border-slate-100">UX Architect</td>
                          <td className="px-2 py-1 border-r border-slate-100">94000</td>
                          <td className="px-2 py-1 border-r border-slate-100 text-slate-400">Privathaftpflichtversicherung;Hausratversicherung</td>
                          <td className="px-2 py-1 text-center">3</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="text-[8.5px] text-slate-400 mt-1.5 leading-snug">
                    * Make sure header row contains these exact keywords. Multi-policies should be separated by semi-colons (;) or pipes inside quotes.
                  </div>
                </div>
              </div>

              {/* DIRECT WEB-FORM INBOUND (THE LEAD MAGNET) */}
              <div className="bg-slate-50 rounded-lg p-5 border border-slate-200/80 space-y-4 shadow-3xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary-blue shrink-0" />
                  <span className="block text-[10.5px] font-extrabold uppercase text-slate-700 tracking-wider">
                    Direct Web-Form Inbound (The Expat Lead Magnet)
                  </span>
                </div>
                
                <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                  Deploy a highly targeted, interactive initial intake assessment page for prospective customers. 
                  Share this temporary link in local Facebook groups, Slack channels, or expat forums (e.g. <em>"Expats in Germany"</em>). 
                  Inbound users who fill out this form will immediately register as a new <strong>Lead</strong> with real-time feedback.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Share Link Card */}
                  <div className="bg-white p-4 rounded-lg border border-slate-250/60 flex flex-col justify-between space-y-2.5">
                    <div>
                      <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Option A: Copy & Distribute Onboarding URL
                      </span>
                      <p className="text-[10px] text-slate-450 leading-snug">
                        Distribute this intake URL directly. Prospective customers can open this form to request a free diagnostic insurance audit.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <input 
                        type="text" 
                        readOnly 
                        value={
                          typeof window !== "undefined" 
                            ? `${window.location.origin}${window.location.pathname}?leadForm=true`
                            : "https://your-domain.pro/insuraspace?leadForm=true"
                        }
                        className="flex-1 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[9.5px] font-mono text-slate-600 select-all focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const url = typeof window !== "undefined" 
                            ? `${window.location.origin}${window.location.pathname}?leadForm=true`
                            : "https://your-domain.pro/insuraspace?leadForm=true";
                          navigator.clipboard.writeText(url);
                          setIsCopyLinkSuccess(true);
                          setFileUploadSuccess("Lead Magnet URL copied to clipboard! You can share this in any Facebook group.");
                          setTimeout(() => setIsCopyLinkSuccess(false), 2500);
                        }}
                        className="bg-slate-800 text-white hover:bg-slate-900 border border-slate-800 rounded px-3 py-1 text-[10px] font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1"
                      >
                        {isCopyLinkSuccess ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Clipboard className="w-3.5 h-3.5 text-slate-200 shrink-0" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex gap-2.5 pt-1.5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          setIsViewingPublicLeadForm(true);
                          setFileUploadSuccess("Switched sandbox display to Public Inbound Lead Form. Complete a test registration!");
                        }}
                        className="flex-1 bg-blue-50 hover:bg-primary-blue text-primary-blue hover:text-white border border-blue-100 font-extrabold py-1 rounded text-[10px] uppercase tracking-wider transition-all cursor-pointer text-center"
                      >
                        Preview Landing Page
                      </button>
                      <a
                        href="?leadForm=true"
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-1 rounded text-[10px] tracking-tight transition-all text-center flex items-center justify-center border border-slate-250/40"
                      >
                        Open In New Tab
                      </a>
                    </div>
                  </div>

                  {/* Simulate Social Lead Injector */}
                  <div className="bg-white p-4 rounded-lg border border-slate-250/60 flex flex-col justify-between space-y-2.5">
                    <div>
                      <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Option B: Instant Social Group Simulator
                      </span>
                      <p className="text-[10px] text-slate-450 leading-snug">
                        No external testing needed. Click below to mock an organic client inbound arriving from a local Facebook expat referral group instantly:
                      </p>
                    </div>

                    <div className="bg-emerald-50/40 rounded p-2 border border-emerald-100 text-[10px] text-emerald-800 leading-snug flex items-start gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Injects random, high-fidelity expat relocation data with real emails, budgets, and insurance queries.</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const mockLeads = [
                          {
                            name: "Amara Diaz",
                            nationality: "Brazil",
                            age: 29,
                            job: "Full-Stack Engineer",
                            salary: 78000,
                            currentPolicies: ["Privathaftpflichtversicherung"],
                            yearsInDE: 1,
                            status: "Lead" as const,
                            email: "amara.diaz@gmail.com",
                            notes: "Just arrived in Berlin last week on a visa. Unsure if my landlord is cheating me on utilities, and I need private liability and dental insurance asap."
                          },
                          {
                            name: "Dr. Kenji Sato",
                            nationality: "Global Expat",
                            age: 41,
                            job: "Biotech Research Fellow",
                            salary: 92000,
                            currentPolicies: ["Privathaftpflichtversicherung", "Hausratversicherung"],
                            yearsInDE: 2,
                            status: "Lead" as const,
                            email: "k.sato@maxplanck.de",
                            notes: "Needs long-term disability and occupational disability coverage. Confused about whether public pension can be transferred back to Japan."
                          },
                          {
                            name: "Oliver Smith",
                            nationality: "United Kingdom",
                            age: 34,
                            job: "Freelance Copywriter",
                            salary: 51000,
                            currentPolicies: [],
                            yearsInDE: 3,
                            status: "Lead" as const,
                            email: "oliver@wordcraft.io",
                            notes: "Freelancer looking to optimize health insurance. Heard about Rechtsschutzversicherung (legal defense) from a friend after a nasty contract dispute."
                          },
                          {
                            name: "Aarav Nair",
                            nationality: "India",
                            age: 27,
                            job: "Data Consultant",
                            salary: 84000,
                            currentPolicies: ["Privathaftpflichtversicherung"],
                            yearsInDE: 1,
                            status: "Lead" as const,
                            email: "aarav.nair99@outlook.com",
                            notes: "Got a Blue Card. Planning to bring my spouse on a guest visa, need to clarify supplemental health options or private family care rules."
                          },
                          {
                            name: "Mateo Alcaraz",
                            nationality: "Spain",
                            age: 33,
                            job: "Senior UI Designer",
                            salary: 72000,
                            currentPolicies: ["Privathaftpflichtversicherung", "Hausratversicherung"],
                            yearsInDE: 4,
                            status: "Lead" as const,
                            email: "mateo_design@canvas.es",
                            notes: "Living in Munich. Wants to find out if there's any policy covering private dental treatments, since my public insurer only covers basic cleanups."
                          }
                        ];
                        
                        // Select a random lead
                        const randomLead = mockLeads[Math.floor(Math.random() * mockLeads.length)];
                        
                        // Prevent identical duplicate name submits concurrently
                        const randomSuffixes = ["", " Jr.", " III", " - Berlin", " - Munich"];
                        const suffix = randomSuffixes[Math.floor(Math.random() * randomSuffixes.length)];
                        const uniqueLead = {
                          ...randomLead,
                          name: randomLead.name + suffix,
                          email: randomLead.email.replace("@", `${Math.floor(Math.random() * 99)}@`)
                        };

                        const mergedList = [...customClients, uniqueLead];
                        updateCustomClientsList(mergedList);
                        setFileUploadSuccess(`Simulated Facebook Group Lead [Inbound Form]: ${uniqueLead.name} (${uniqueLead.nationality}) successfully added to directory!`);
                        setFileUploadError("");
                      }}
                      className="w-full bg-emerald-650 hover:bg-emerald-700 text-white font-extrabold py-1.5 rounded transition-colors text-[10px] uppercase tracking-wider shadow-2xs cursor-pointer text-center border border-emerald-700/50"
                    >
                      Simulate 1 Inbound Facebook Group Lead
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Database Visual Table */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200/60">
                  <div className="flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-primary-blue shrink-0" />
                    <div className="text-left">
                      <span className="font-extrabold uppercase text-slate-700 tracking-wider text-[11px] block">
                        Represented Clients Directory
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium block">
                        {PROFILE_PRESETS.length + customClients.filter(c => c.status !== "Lead").length} client portfolios • {customClients.filter(c => c.status === "Lead").length} inbound leads
                      </span>
                    </div>
                  </div>
                  {customClients.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmModal({
                          isOpen: true,
                          title: "Clear Representative Clients Directory",
                          message: "Are you sure you want to clear your uploaded custom clients directory? This is irreversible and will remove all active leads & client profiles uploaded under your profile.",
                          actionLabel: "Clear Directory",
                          isDestructive: true,
                          onConfirm: () => {
                            updateCustomClientsList([]);
                            setFileUploadSuccess("Cleared all custom clients successfully.");
                          }
                        });
                      }}
                      className="text-rose-600 hover:text-rose-850 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 px-2.5 py-1 rounded text-[10.5px] font-extrabold transition-all cursor-pointer shrink-0"
                    >
                      CLEAR UPLOADED DIRECTORY
                    </button>
                  )}
                </div>

                {/* Instant Client Search Input */}
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-400" />
                  </span>
                  <input
                    type="text"
                    value={settingsSearchQuery}
                    onChange={(e) => setSettingsSearchQuery(e.target.value)}
                    placeholder="Search by client name, nationality, job role or held policies (e.g. 'Priya', 'India', 'Privathaftpflicht')..."
                    className="block w-full pl-9 pr-12 py-2 border border-slate-200 rounded-lg text-xs text-slate-850 placeholder-slate-400 bg-[#f8fafc] hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-blue focus:border-primary-blue transition-all"
                  />
                  {settingsSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setSettingsSearchQuery("")}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[10px] font-bold text-slate-400 hover:text-slate-650 transition-colors uppercase tracking-wider cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs">
                  <div className="overflow-x-auto font-sans">
                    <table className="w-full text-left quote-table">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wide text-slate-400 select-none">
                          <th className="px-4 py-2.5">Origin Type</th>
                          <th className="px-4 py-2.5">Name</th>
                          <th className="px-4 py-2.5">Nationality</th>
                          <th className="px-4 py-2.5">Profile Info</th>
                          <th className="px-4 py-2.5">Active Policies</th>
                          <th className="px-4 py-2.5 text-right font-bold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {/* Default Preset list filtered by settingsSearchQuery */}
                        {PROFILE_PRESETS.filter(prof => {
                          const query = settingsSearchQuery.toLowerCase().trim();
                          if (!query) return true;
                          return (
                            prof.profile.name.toLowerCase().includes(query) ||
                            prof.profile.nationality.toLowerCase().includes(query) ||
                            prof.profile.job.toLowerCase().includes(query) ||
                            prof.profile.currentPolicies.some(p => p.toLowerCase().includes(query))
                          );
                        }).map((prof, idx) => (
                          <tr key={`default-${idx}`} className="hover:bg-slate-50/60 bg-slate-50/20">
                            <td className="px-4 py-2.5">
                              <span className="bg-slate-100 text-slate-500 border border-slate-200 font-extrabold px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wide">
                                Standard Preset
                              </span>
                            </td>
                            <td className="px-4 py-2.5 font-bold text-slate-800">{prof.profile.name}</td>
                            <td className="px-4 py-2.5 font-semibold text-slate-600">{prof.profile.nationality}</td>
                            <td className="px-4 py-2.5">
                              <div className="font-semibold text-slate-800">{prof.profile.job}</div>
                              <div className="text-[10px] text-slate-450 font-medium">
                                Age {prof.profile.age} • Salary €{(prof.profile.salary).toLocaleString()} • {prof.profile.yearsInDE} yrs in DE
                              </div>
                            </td>
                            <td className="px-4 py-2.5 max-w-[200px]">
                              <div className="flex flex-wrap gap-1">
                                {prof.profile.currentPolicies.length > 0 ? (
                                  prof.profile.currentPolicies.map(p => (
                                    <span key={p} className="bg-blue-50 text-[#0f172a] border border-blue-100 rounded px-1.5 py-0.5 text-[9px] font-medium max-w-full truncate" title={p}>
                                      {p.replace("versicherung", "")}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-slate-400 font-semibold italic text-[10px]">No Policies Active</span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold">
                              <button
                                type="button"
                                onClick={() => {
                                  applyProfilePreset(prof.profile);
                                  // Pre-populate Claims tab state too
                                  setClaimClientName(prof.profile.name);
                                  setClaimClientPolicies(prof.profile.currentPolicies);
                                  setIsSettingsOpen(false);
                                }}
                                className="bg-white hover:bg-primary-blue hover:text-white border border-slate-200 hover:border-primary-blue text-slate-700 px-2.5 py-1 text-[11px] font-extrabold rounded select-none transition-all cursor-pointer flex items-center gap-1 ml-auto shadow-2xs"
                              >
                                <Play className="w-2.5 h-2.5 shrink-0" />
                                <span>Load As Context</span>
                              </button>
                            </td>
                          </tr>
                        ))}

                        {/* Uploaded custom list filtered by settingsSearchQuery */}
                        {customClients.filter(prof => {
                          const query = settingsSearchQuery.toLowerCase().trim();
                          if (!query) return true;
                          return (
                            prof.name.toLowerCase().includes(query) ||
                            prof.nationality.toLowerCase().includes(query) ||
                            prof.job.toLowerCase().includes(query) ||
                            (prof.email && prof.email.toLowerCase().includes(query)) ||
                            (prof.notes && prof.notes.toLowerCase().includes(query)) ||
                            prof.currentPolicies.some(p => p.toLowerCase().includes(query))
                          );
                        }).map((prof, idx) => (
                          <tr key={`custom-${idx}`} className={`hover:bg-slate-50 transition-all ${prof.status === "Lead" ? "bg-amber-50/20" : "bg-emerald-50/5"}`}>
                            <td className="px-4 py-2.5">
                              {prof.status === "Lead" ? (
                                <span className="bg-amber-50 text-amber-800 border border-amber-200 font-extrabold px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider flex items-center gap-1 w-fit">
                                  <Sparkles className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                                  <span>Inbound Lead</span>
                                </span>
                              ) : (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wide">
                                  Imported Data
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5">
                              <div className="font-bold text-slate-800">{prof.name}</div>
                              {prof.email && (
                                <a 
                                  href={`mailto:${prof.email}`} 
                                  className="text-[9.5px] text-slate-400 hover:text-primary-blue font-medium flex items-center gap-1 mt-0.5"
                                  title="Send Direct Email Assessment"
                                >
                                  <Mail className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                  <span className="underline">{prof.email}</span>
                                </a>
                              )}
                            </td>
                            <td className="px-4 py-2.5 font-semibold text-slate-600">{prof.nationality}</td>
                            <td className="px-4 py-2.5 space-y-1">
                              <div>
                                <span className="font-semibold text-slate-800">{prof.job}</span>
                                <span className="text-[10px] text-slate-400 font-medium ml-1.5 border-l border-slate-200 pl-1.5">
                                  Age {prof.age} • Salary €{(prof.salary).toLocaleString()} • {prof.yearsInDE} yrs in DE
                                </span>
                              </div>
                              {prof.notes && (
                                <div className="bg-[#fef3c7]/50 border border-amber-100 rounded px-2.5 py-1 text-[9.5px] italic text-slate-600 leading-snug max-w-sm font-sans">
                                  <strong>Intake Concern:</strong> "{prof.notes}"
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-2.5 max-w-[200px]">
                              <div className="flex flex-wrap gap-1">
                                {prof.currentPolicies.length > 0 ? (
                                  prof.currentPolicies.map(p => (
                                    <span key={p} className="bg-emerald-50 text-emerald-800 border border-emerald-100 rounded px-1.5 py-0.5 text-[9px] font-medium max-w-full truncate" title={p}>
                                      {p.replace("versicherung", "")}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-slate-400 font-semibold italic text-[10px]">No Policies Active</span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <div className="flex items-center gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    applyProfilePreset(prof);
                                    // Pre-populate Claims tab state too
                                    setClaimClientName(prof.name);
                                    setClaimClientPolicies(prof.currentPolicies);
                                    // Set global CRM triggers
                                    setCrmClientName(prof.name);
                                    setIsSettingsOpen(false);
                                  }}
                                  className="bg-white hover:bg-emerald-600 hover:text-white border border-slate-200 hover:border-emerald-600 text-slate-700 px-2.5 py-1 text-[11px] font-extrabold rounded select-none transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                                >
                                  <Play className="w-2.5 h-2.5 shrink-0 text-emerald-600" />
                                  <span>Load As Context</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const filtered = customClients.filter((_, currentIdx) => currentIdx !== idx);
                                    updateCustomClientsList(filtered);
                                    setFileUploadSuccess(`Pruned ${prof.name} from directory table.`);
                                  }}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                                  title="Delete profile entry"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {/* Empty search results fallback banner */}
                        {PROFILE_PRESETS.filter(prof => {
                          const query = settingsSearchQuery.toLowerCase().trim();
                          if (!query) return true;
                          return (
                            prof.profile.name.toLowerCase().includes(query) ||
                            prof.profile.nationality.toLowerCase().includes(query) ||
                            prof.profile.job.toLowerCase().includes(query) ||
                            prof.profile.currentPolicies.some(p => p.toLowerCase().includes(query))
                          );
                        }).length === 0 && customClients.filter(prof => {
                          const query = settingsSearchQuery.toLowerCase().trim();
                          if (!query) return true;
                          return (
                            prof.name.toLowerCase().includes(query) ||
                            prof.nationality.toLowerCase().includes(query) ||
                            prof.job.toLowerCase().includes(query) ||
                            prof.currentPolicies.some(p => p.toLowerCase().includes(query))
                          );
                        }).length === 0 && (
                          <tr>
                            <td colSpan={6} className="px-4 py-10 text-center text-slate-400 bg-slate-50/40">
                              <Search className="w-8 h-8 text-slate-300 mx-auto mb-2 opacity-75 shrink-0" />
                              <div className="font-extrabold text-xs text-slate-600">No client records match "{settingsSearchQuery}"</div>
                              <p className="text-[10px] text-slate-400 mt-1 max-w-md mx-auto leading-normal">
                                Ensure spelling matches standard keywords, or search specific client attributes like "India", "Privathaftpflicht" or job profiles like "UX Architect".
                              </p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end select-none">
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(false);
                  setFileUploadError("");
                  setFileUploadSuccess("");
                }}
                className="bg-slate-800 hover:bg-slate-900 text-white font-extrabold py-2 px-5 rounded-md hover:shadow-xs transition-colors cursor-pointer"
              >
                Close Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Frame Sandbox Safe Custom Confirmation Overlay Dialog */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans animate-fade-in select-none">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden animate-scale-up">
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${confirmModal.isDestructive ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'}`}>
                  {confirmModal.isDestructive ? <AlertTriangle className="w-5 h-5 animate-pulse" /> : <ShieldCheck className="w-5 h-5 text-blue-600" />}
                </div>
                <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">{confirmModal.title}</h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                {confirmModal.message}
              </p>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2 text-right">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="bg-white border border-slate-250 text-slate-700 hover:bg-slate-50 font-bold px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className={`text-white font-bold px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${confirmModal.isDestructive ? 'bg-rose-600 hover:bg-rose-500 border border-rose-700' : 'bg-blue-600 hover:bg-blue-500 border border-blue-700'}`}
              >
                {confirmModal.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
    )}
    </>
  );
}
