import { ExpatProfile, PresetCard, HolidayFestival } from "./types";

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

export const DEFAULT_HOLIDAYS: HolidayFestival[] = [
  // India (Chronological Major Festivals)
  { id: "h-in-pongal", country: "India", name: "Makar Sankranti / Pongal / Lohri", date: "2026-01-14", community: "Indian Community", description: "Harvest festival marking the transition of the Sun into Capricorn, celebrated with kites, bonfires, and sweet rice." },
  { id: "h-in-rep", country: "India", name: "Republic Day", date: "2026-01-26", community: "Indian Community", description: "National celebration in India marking the adoption of the Constitution on Jan 26, 1950." },
  { id: "h-in-shiv", country: "India", name: "Maha Shivaratri", date: "2026-02-15", community: "Indian Community", description: "The Great Night of Lord Shiva, marked by prayer, fasting, meditation, and quiet reflection." },
  { id: "h-in-2", country: "India", name: "Holi", date: "2026-03-03", community: "Indian Community", description: "The famous colorful spring festival celebrating love, triumph of good, and the vibrant colors of fresh harvest." },
  { id: "h-in-gudi", country: "India", name: "Gudi Padwa / Ugadi", date: "2026-03-19", community: "Indian Community", description: "Deccan traditional New Year's Day celebrating spring, fresh starts, neem leaf sweets, and bright gudis." },
  { id: "h-in-eid-fitr", country: "India", name: "Eid al-Fitr", date: "2026-03-21", community: "Indian/Muslim Community", description: "The festive breaking of the Ramadan fast celebrated with sweets, family gatherings, and charity (Zakat)." },
  { id: "h-in-ram", country: "India", name: "Rama Navami", date: "2026-03-27", community: "Indian Community", description: "Venerating the birthday of Lord Rama with devotional chants, fasts, and distribution of panakam." },
  { id: "h-in-vaisakhi", country: "India", name: "Vaisakhi / Puthandu / Bihu", date: "2026-04-14", community: "Indian Community", description: "Major spring solar New Year harvest festivals celebrated with traditional dances, dynamic bhangra, and feasts." },
  { id: "h-in-eid-adha", country: "India", name: "Eid al-Adha", date: "2026-05-27", community: "Indian/Muslim Community", description: "The sacred Festival of Sacrifice commemorating devotion through prayer, feasts, and charity splits." },
  { id: "h-in-raksha", country: "India", name: "Raksha Bandhan", date: "2026-08-28", community: "Indian Community", description: "Warm celebration of sibling bonds, where sisters tie sacred protection threads (rakhis) on brothers' wrists." },
  { id: "h-in-4", country: "India", name: "Independence Day", date: "2026-08-15", community: "Indian Community", description: "National day celebration marking India's historical independence from British rule in 1947." },
  { id: "h-in-janmas", country: "India", name: "Krishna Janmashtami", date: "2026-09-04", community: "Indian Community", description: "Celebrating the birth of Lord Krishna with prayers, devotional songs, and high-energy Dahi Handi competitions." },
  { id: "h-in-ganesh", country: "India", name: "Ganesh Chaturthi", date: "2026-09-14", community: "Indian Community", description: "Vibrant festival celebrating the birth of Lord Ganesha, featuring beautiful clay idols and sweet modaks." },
  { id: "h-in-onam", country: "India", name: "Onam", date: "2026-09-24", community: "Indian Community", description: "Vibrant harvest festival of Kerala celebrated with spectacular floral carpets (Pookalam) and grand Onasadya feasts." },
  { id: "h-in-gandhi", country: "India", name: "Gandhi Jayanti", date: "2026-10-02", community: "Indian Community", description: "National tribute honoring Mahatma Gandhi's birthday, celebrated worldwide as the International Day of Non-Violence." },
  { id: "h-in-3", country: "India", name: "Dussehra / Vijayadashami", date: "2026-10-20", community: "Indian Community", description: "Victory of good over evil celebrating Rama's victory over Ravana and Durga's triumph over Mahishasura." },
  { id: "h-in-1", country: "India", name: "Diwali", date: "2026-11-08", community: "Indian Community", description: "The beautiful festival of lights celebrating prosperity, inner light victory over darkness, sweets, and diyas." },
  { id: "h-in-nanak", country: "India", name: "Guru Nanak Jayanti", date: "2026-11-24", community: "Indian Community", description: "The sacred anniversary of the founder of Sikhism, celebrated with deep prayers, hymns, and free communal langar meals." },
  
  // United States
  { id: "h-us-1", country: "United States", name: "Memorial Day", date: "2026-05-25", community: "US Expatriates", description: "Honoring military heroes. (Alert is active 2-Days Prior on May 23!)" },
  { id: "h-us-2", country: "United States", name: "Independence Day", date: "2026-07-04", community: "US Expatriates", description: "US Fourth of July barbecue, family reunion, and fireworks celebrations." },
  { id: "h-us-3", country: "United States", name: "Thanksgiving Day", date: "2026-11-26", community: "US Expatriates", description: "National gratitude feast, family gathering, and seasonal travel." },
  
  // Canada
  { id: "h-ca-1", country: "Canada", name: "Victoria Day", date: "2026-05-25", community: "Canadian Expats", description: "Celebrating the sovereign's birthday, marking unofficial start of summer. (Alert active!)" },
  { id: "h-ca-2", country: "Canada", name: "Canada Day", date: "2026-07-01", community: "Canadian Expats", description: "National holiday celebrating the confederation anniversary." },
  { id: "h-ca-3", country: "Canada", name: "Thanksgiving Day", date: "2026-10-12", community: "Canadian Expats", description: "Gratitude feast for the harvests of autumn." },
  
  // United Kingdom
  { id: "h-uk-1", country: "United Kingdom", name: "Spring Bank Holiday", date: "2026-05-25", community: "British Expats", description: "Late-spring holiday for rest, outdoor travel, and family visits. (Alert active!)" },
  { id: "h-uk-2", country: "United Kingdom", name: "Guy Fawkes Night", date: "2026-11-05", community: "British Expats", description: "Bonfire night with safety fireworks, toffee apples, and model effigies." },
  { id: "h-uk-3", country: "United Kingdom", name: "Boxing Day", date: "2026-12-26", community: "British Expats", description: "Traditional day of spending time with remaining family, shopping, or soccer matches." },
  
  // Brazil
  { id: "h-br-1", country: "Brazil", name: "Carnival", date: "2026-02-17", community: "Brazilian Expats", description: "Extravagant Samba, music, and colorful street parades preceding Lent." },
  { id: "h-br-2", country: "Brazil", name: "Independence Day", date: "2026-09-07", community: "Brazilian Expats", description: "Marking national independence with patriotic parades and family lunches." },
  { id: "h-br-3", country: "Brazil", name: "San Vito / Italian-Brazilian Fest", date: "2026-05-25", community: "Brazilian Expats", description: "Italian expat heritage and culinary festival in São Paulo and worldwide. (Alert active!)" },
  
  // Spain
  { id: "h-es-1", country: "Spain", name: "National Day of Spain", date: "2026-10-12", community: "Spanish Expats", description: "Fiesta Nacional de España marking Columbus's arrival with grand parades." },
  { id: "h-es-2", country: "Spain", name: "Three Kings Day", date: "2026-01-06", community: "Spanish Expats", description: "Epiphany gift-giving celebrations with Kings' rings cakes (Roscón)." },
  { id: "h-es-3", country: "Spain", name: "San Fermin (Bull Run)", date: "2026-07-07", community: "Spanish Expats", description: "Pamplona's traditional street running with structural bull guards." },
  
  // South Africa
  { id: "h-za-1", country: "South Africa", name: "Heritage Day ('Braai Day')", date: "2026-09-24", community: "South African Expats", description: "Celebrating cultural diversity and unifying with traditional barbecues." },
  { id: "h-za-2", country: "South Africa", name: "Freedom Day", date: "2026-04-27", community: "South African Expats", description: "Commemorating the first post-apartheid multi-racial democratic elections." },
  
  // Turkey
  { id: "h-tr-1", country: "Turkey", name: "Youth & Sports Day", date: "2026-05-19", community: "Turkish Expats", description: "Marking Atatürk's landing at Samsun, celebrating young athletes." },
  { id: "h-tr-2", country: "Turkey", name: "Republic Day", date: "2026-10-29", community: "Turkish Expats", description: "Celebrating the proclamation of the Republic of Turkey in 1923." },
  
  // China
  { id: "h-cn-1", country: "China", name: "Lunar New Year / Spring Festival", date: "2026-02-17", community: "Chinese/East Asian Community", description: "Traditional solar-lunar new year celebrations with dumplings and family gatherings." },
  { id: "h-cn-2", country: "China", name: "Mid-Autumn Festival / Moon Festival", date: "2026-09-25", community: "East Asian Community", description: "Appreciating the full moon, lanterns, and gifting sweet mooncakes." },
  
  // Global Expat
  { id: "h-global-1", country: "Global Expat", name: "Christmas Day", date: "2026-12-25", community: "Universal Expats", description: "Universal festive mid-winter vacation and family presents." },
  { id: "h-global-2", country: "Global Expat", name: "New Year's Day", date: "2026-01-01", community: "Universal Expats", description: "A Fresh start celebrate with worldwide firework countdowns and goals." }
];

