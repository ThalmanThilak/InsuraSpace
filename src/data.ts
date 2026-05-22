import { ExpatProfile, PresetCard } from "./types";

export const INSURANCE_PRESETS = [
  {
    name: "Berufsunfähigkeitsversicherung (BU)",
    german: "Berufsunfähigkeitsversicherung",
    desc: "Disability protection replacing up to 80% of net income for high-skilled professionals."
  },
  {
    name: "Privathaftpflichtversicherung (PHV)",
    german: "Privathaftpflichtversicherung",
    desc: "Personal third-party liability covering unlimited damages under German standard liability rules."
  },
  {
    name: "Rürup-Rente (Basisrente)",
    german: "Basisrente / Rürup-Rente",
    desc: "Tax-deductible private pension ideal for expats in higher tax brackets."
  },
  {
    name: "Hausratversicherung (Home Contents)",
    german: "Hausratversicherung",
    desc: "Covers apartment contents, bike theft, and electronics from fire, leak, and burglary."
  },
  {
    name: "Private Krankenversicherung (PKV)",
    german: "Private Krankenversicherung",
    desc: "Premium private health coverage for expats earning above the statutory threshold."
  },
  {
    name: "Rechtsschutzversicherung (Legal Protection)",
    german: "Rechtsschutzversicherung",
    desc: "Covers lawyer, expert witness, and court costs for landlord, work, or traffic disputes."
  }
];

export const OBJECTION_PRESETS = [
  {
    label: "Relocating home soon",
    text: `"If I get permanently disabled or decide to relocate back to my home country, I don't need a German BU."`
  },
  {
    label: "Lock-in concerns",
    text: `"This private pension is locked until retirement age. What happens to my contributions if I relocate to my home country next year?"`
  },
  {
    label: "Relying on state cover",
    text: `"Germany has high taxes & public social systems. Surely the state pension or health system covers me if I can't work?"`
  },
  {
    label: "Liability is optional / trivial",
    text: `"Private liability is optional and only costs a few euros a month. Why is it so highlighted? I am very careful, I don't need it."`
  },
  {
    label: "Company sick leave covers me",
    text: `"My employer pays 6 weeks of sick leave anyway, so disability cover is redundant for me."`
  }
];

export const CLAIMS_PRESETS = [
  {
    label: "Spilled tea on guest's MacBook",
    text: "Client spilled a cup of tea on a guest's high-spec MacBook Pro. The laptop screen flickers and won't turn on."
  },
  {
    label: "Dog bit a cyclist in English Garden",
    text: "Client's dog broke off the leash and bit a cyclist running in the park. The cyclist sustained minor leg injuries and ripped sports gear."
  },
  {
    label: "Lost apartment building master key",
    text: "Client lost their central building key. The landlord wants to replace all cylinder locks in the apartment block, costing €2,800."
  },
  {
    label: "Water tube leaked on company laptop",
    text: "A water pipe burst overnight under the kitchen sink, flooding the floor and destroying a company-issued laptop sitting in a backpack."
  },
  {
    label: "Kid threw a toy through window",
    text: "Client's child accidentally hurled an heavy wooden toy right through a neighbor's expensive double-glazed patio glass door."
  }
];

export const PROFILE_PRESETS: { label: string; profile: ExpatProfile }[] = [
  {
    label: "Alex - United States (Senior DevOps)",
    profile: {
      name: "Alex",
      nationality: "United States",
      age: 28,
      job: "Senior DevOps Engineer",
      salary: 86000,
      currentPolicies: ["Privathaftpflichtversicherung"],
      yearsInDE: 2
    }
  },
  {
    label: "Priya - India (Cloud Architect)",
    profile: {
      name: "Priya",
      nationality: "India",
      age: 34,
      job: "Principal Cloud Architect",
      salary: 115000,
      currentPolicies: ["Privathaftpflichtversicherung", "Hausratversicherung"],
      yearsInDE: 4
    }
  },
  {
    label: "Chloe - United Kingdom (Lead QA)",
    profile: {
      name: "Chloe",
      nationality: "United Kingdom",
      age: 32,
      job: "Lead QA Engineer",
      salary: 95000,
      currentPolicies: ["Privathaftpflichtversicherung", "Private Krankenversicherung (PKV)"],
      yearsInDE: 3
    }
  },
  {
    label: "Mariana - Brazil (Product Manager)",
    profile: {
      name: "Mariana",
      nationality: "Brazil",
      age: 31,
      job: "Senior Product Manager",
      salary: 105000,
      currentPolicies: [],
      yearsInDE: 1
    }
  }
];

export const INITIALIZATION_PRESETS: PresetCard[] = [
  {
    title: "1. Coverage Explanation",
    command: "[Explain]: Berufsunfähigkeitsversicherung",
    description: "Translate 'BU' disability coverage into plain, relatable professional concepts."
  },
  {
    title: "2. Address Client Concern",
    command: `[Concern]: "If I get permanently disabled, I'll just move back home, so I don't need private cover."`,
    description: "Review portability and social safety gaps for expats moving back home."
  },
  {
    title: "3. Simple Claims Check",
    command: "[Claims Check]: Client lost their apartment master key and landlord is angry.",
    description: "Assess private liability and lock replacement lock system coverage rules."
  },
  {
    title: "4. Portfolio Coverage Audit",
    command: "[Audit]: 32, Sr. DevOps Engineer, €95k, only has Haftpflicht, 2 Years in DE, Nationality: USA",
    description: "Evaluate coverage gaps and write a personalized summary or discussion script."
  }
];

export const LEAD_MAGNET_PRESETS = [
  {
    label: "Single Engineer relocating to Frankfurt",
    text: "Single DevOps engineer moving to Frankfurt from USA in 1 month, starting a new job, rented a temporary studio."
  },
  {
    label: "Family of 3 relocating to Munich",
    text: "Family of three moving from Canada to Munich. Husband is a Senior Software Architect, wife is a Freelancer, child is 4 years old."
  },
  {
    label: "Professional with a pet moving to Berlin",
    text: "Cloud consultant relocating from India to Berlin with a dog, renting an unfurnished classic Altbau apartment."
  }
];

export const CRM_PRESETS = [
  {
    label: "Diwali / Major Festive Greeting",
    name: "Aarav",
    event: "Diwali"
  },
  {
    label: "Blue Card Permanent Residency (Month 21)",
    name: "Sarah",
    event: "Blue Card Month 21"
  },
  {
    label: "Client Birthday",
    name: "Teo",
    event: "Birthday"
  },
  {
    label: "Wedding / Marriage",
    name: "Emma",
    event: "Wedding"
  }
];

export const REFERRAL_PRESETS = [
  {
    label: "Lowered Car Insurance Premium",
    text: "Just saved the client €220/year on their car insurance while upgrading their deductible from partial to full coverage."
  },
  {
    label: "Paid Smartphone Damage Switfly",
    text: "Instantly processed and paid out €650 within 48 hours for a cracked phone-contents replacement claim."
  },
  {
    label: "Disability Coverage (BU) Approved Cleanly",
    text: "Successfully got private occupational disability (BU) approved with zero premium surcharges despite a history of sports knee injury."
  }
];

