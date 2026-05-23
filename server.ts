import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  function getGeminiClient(customKey?: string): GoogleGenAI {
    const key = customKey || process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required, and no custom API Key is currently configured. Please configure your custom key in the BYOK Settings panel under the sidebar.");
    }
    return new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }

  // API consulting endpoint
  app.post("/api/consult", async (req, res) => {
    try {
      const { command, type, payload } = req.body;
      const customKey = req.headers["x-gemini-key"] as string | undefined;
      let finalPrompt = "";
      
      // Map old types to clean, simplified types
      let detectedType = type || "Explanation Guide";
      if (detectedType === "Dossier") detectedType = "Explanation Guide";
      if (detectedType === "Objection") detectedType = "Concern Solver";
      if (detectedType === "Claims Triage") detectedType = "Claims Check";
      if (detectedType === "Optimize") detectedType = "Portfolio Audit";
      if (detectedType === "Lead Magnet") detectedType = "Moving Checklist";
      if (detectedType === "CRM Touchpoint") detectedType = "Client Greetings";
      if (detectedType === "Referral Engine") detectedType = "Referral Request";

      const nationality = payload?.nationality || "Global Expat";

      if (command) {
        const cleanedCmd = command.trim();
        const dossierMatch = cleanedCmd.match(/^\[(?:Dossier|Explain|Guide)\]:\s*(.*)$/i);
        const objectionMatch = cleanedCmd.match(/^\[(?:Objection|Concern)\]:\s*(.*)$/i);
        const claimsMatch = cleanedCmd.match(/^\[(?:Claims Triage|Claims Check)\]:\s*(.*)$/i);
        const optimizeMatch = cleanedCmd.match(/^\[(?:Optimize|Audit)\]:\s*(.*)$/i);
        const leadMagnetMatch = cleanedCmd.match(/^\[(?:Lead Magnet|Moving Checklist|Moving)\]:\s*(.*)$/i);
        const crmTouchpointMatch = cleanedCmd.match(/^\[(?:CRM Touchpoint|Client Greetings|CRM)\]:\s*(.*)$/i);
        const referralEngineMatch = cleanedCmd.match(/^\[(?:Referral Engine|Referral Request|Referral)\]:\s*(.*)$/i);

        if (dossierMatch) {
          detectedType = "Explanation Guide";
          const item = dossierMatch[1];
          const clientName = payload?.clientName || "Client";
          finalPrompt = `Generate a Simple Explanation Guide for the German insurance: ${item}.
Client Name: ${clientName}
The client's nationality is ${nationality}.
Output must have:
1. German Name & Easy English Meaning
2. The "Why You Need This in Germany" Explanation (based on German standard regulations, strict liability rules, and lack of automatic state protections for high earners)
3. The ${nationality} Context Bridge (Compare how this risk is commonly managed or assumed in ${nationality}, highlighting any difference in legal rules, family protection expectations, or state programs to help them understand the contrast. Address the client ${clientName} by name)
4. The Technical Analogy (A simple systems/software or engineering analogy, e.g. third-party liability is like error handling boundaries, income disability cover is like backup disaster-recovery clusters)
Ensure friendly formatting, clear sections, and no private data. Use bold headings and horizontal dividers.`;
        } else if (objectionMatch) {
          detectedType = "Concern Solver";
          const text = objectionMatch[1];
          const clientName = payload?.clientName || "Client";
          finalPrompt = `Generate high-impact positive talking points for this client concern: ${text}.
Client Name: ${clientName}
The client's nationality is ${nationality}. Provide exactly 3 distinct, persuasive sales arguments targeted specifically to expats from ${nationality} in Germany.
Focus heavily on real-world German situations they might be unaware of, such as:
- German tenant and housing rules (scratches, water leaks, handovers).
- Professional or work disputes in Germany.
- The gap between standard German state assistance limits and their actual high income.
- Return-to-${nationality} Portability: what literally happens to their coverage, private pensions, or benefit payouts if they settle back in ${nationality} eventually.
Weave in the client's name (${clientName}) throughout. Make these extremely clear, professional, and helpful. Start with bold headings, clean bullet points, and use horizontal dividers.`;
        } else if (claimsMatch) {
          detectedType = "Claims Check";
          const rawMatch = claimsMatch[1] || "";
          let clientName = payload?.clientName || "Client";
          let heldPoliciesStr = "None";
          let scenarioText = rawMatch;

          const clientNameMatch = rawMatch.match(/Client:\s*([^,]+)/i);
          const policiesMatch = rawMatch.match(/Policies Held:\s*\[([^\]]*)\]/i);
          const scenarioMatch = rawMatch.match(/Scenario:\s*(.*)$/i);

          if (clientNameMatch) clientName = clientNameMatch[1].trim();
          if (policiesMatch) heldPoliciesStr = policiesMatch[1].trim();
          if (scenarioMatch) scenarioText = scenarioMatch[1].trim();

          finalPrompt = `Conduct a Simple Claims Check for this scenario: ${scenarioText}.
Client Name: ${clientName}
Client's Nationality: ${nationality}
Active Policies Under Client's Name in Germany: [${heldPoliciesStr}]

Guidelines for Assessment:
1. Identify the primary German insurance category required for this scenario (e.g., Privathaftpflichtversicherung (Personal Liability), Hausratversicherung (Home Contents), Berufsunfähigkeitsversicherung (BU / Disability), etc.). Note that in Germany, a dog bite requires specific "Tierhalterhaftpflichtversicherung" (Dog Owner's "Haftpflicht" Liability); spilling tea on a visitor's MacBook or losing building cylinder keys is "Privathaftpflichtversicherung".
2. Check if the client ACTUALLY holds this policy in the listed Active Policies.
3. Formulate the "Likely Coverage Status" section:
   - If they HAVE the policy: Display a clear status like "**Likely Covered (Active Policy Matched)**". Explain how the policy applies.
   - If they DO NOT have the policy: Display a clear warning status like "**NOT Covered (Policy Missing from portfolio)**". Explain that while this scenario is normally covered under standard German [Insurance line], the client currently lacks this policy in their workspace portfolio.
4. Output structured sections:
   - **Client Profile Context**: Mention ${clientName}, their nationality (${nationality}), and their currently active policies.
   - **Likely Coverage Status**: Detailed assessment.
   - **Main Insurance Category Required**: Name the exact German insurance line.
   - **The German Insurance Logic**: Explain simply WHY it is covered or excluded under standard coverage rules (e.g. negligence vs intent, visitor rules, or the lock cylinder lost key clauses).
   - **Representative Pitch / Action Script**:
     * If they hold the active policy, provide a step-by-step checklist the agent can share with the client to register the claim.
     * If they DO NOT hold the active policy, provide a polite, gentle script the agent can use to pitch buying/adding this key policy right now so they are protected going forward.`;
        } else if (optimizeMatch) {
          detectedType = "Portfolio Audit";
          const clientName = payload?.clientName || "Client";
          finalPrompt = `Perform a Coverage Checklist & Portfolio Audit based on this profile: ${optimizeMatch[1]}.
Client Name: ${clientName}
Provide:
1. Portfolio Gap Analysis Table:
Show "What they have" along with a simple comparison of "What they critically lack based on their income bracket and expat status" (Focusing on German high-earner dynamics, income disability gap, and tax write-off advantages).
2. Verbal Conversation Guide:
A highly natural, empathetic, and persuasive meeting outline the representative can use to bridge from their existing policy into standard high-value missing products during a portfolio review for ${clientName}. Ensure it feels supportive and reassuring.`;
        } else if (leadMagnetMatch) {
          detectedType = "Moving Checklist";
          const clientName = payload?.clientName || "Client";
          finalPrompt = `Generate a structured, highly professional "German Relocation & Insurance Checklist" in English.
Client Name: ${clientName}
Client's Nationality: ${nationality}
Moving Scenario details: ${leadMagnetMatch[1]}

Requirements:
1. Address the client ${clientName} by name with a professional welcoming greeting.
2. Weave in mandatory relocation milestones (Anmeldung/registration, tax ID, health insurance signup) with necessary private protections (like Private Liability, Home Contents).
3. Explain the absolute necessity of German insurance culture to a newcomer simply and clearly.
4. STRICTLY ensure that there are no country-of-origin mismatches (e.g., if the client is from ${nationality}, never mention Canada, USA, or any other countries of origin in any section of the checklist).
Use bold headings, markdown lists, and horizontal dividers.`;
        } else if (crmTouchpointMatch) {
          detectedType = "Client Greetings";
          const rawParam = crmTouchpointMatch[1] || "";
          
          let audienceType = "single";
          let clientName = "Client";
          let eventType = "Diwali";
          
          if (rawParam.includes("All Expat Clients Broadcast")) {
            audienceType = "all";
            const eventMatch = rawParam.match(/event=(.*?)(?:,|$)/);
            if (eventMatch) eventType = eventMatch[1].trim();
          } else if (rawParam.includes("Group of Target Expats")) {
            audienceType = "group";
            const eventMatch = rawParam.match(/event=(.*?)(?:,|$)/);
            if (eventMatch) eventType = eventMatch[1].trim();
          } else if (rawParam.includes("Single Expat Client")) {
            audienceType = "single";
            const nameMatch = rawParam.match(/name=(.*?)(?:,|$)/);
            const eventMatch = rawParam.match(/event=(.*?)(?:,|$)/);
            if (nameMatch) clientName = nameMatch[1].trim();
            if (eventMatch) eventType = eventMatch[1].trim();
          } else {
            // fallback old command format
            const commaIndex = rawParam.indexOf(",");
            clientName = commaIndex !== -1 ? rawParam.substring(0, commaIndex).trim() : rawParam.trim() || "Client";
            eventType = commaIndex !== -1 ? rawParam.substring(commaIndex + 1).trim() : "Diwali";
          }
          
          if (audienceType === "single") {
            finalPrompt = `Generate a highly personalized, warm client greeting card or message template (for WhatsApp or Email) based on:
Client Name: ${clientName}
Event/Milestone: ${eventType}
Client's Nationality: ${nationality}

CRITICAL NUANCE & TONE GUARDRAILS:
1. EVENT TO TONE ALIGNMENT: 
   - Never use "joyous, sweets & feast" phrases for solemn or patriotic milestones like Indian Independence Day (August 15) or Republic Day (Jan 26). 
   - For patriotic/national days: The tone must be noble, proud, dignified, and community-centric, celebrating sovereignty, professional freedom, and national progress.
   - For festive holidays (Diwali, Holi, Christmas, etc.): The tone must be radiant, celebratory, warm, and highly visual.
2. INDIANNESS, belonging, & DIASPORA INSIGHTS:
   - If nationality is India: Frame the message with a deep sense of belonging (using warm authentic greetings like Namaste or Pranam, and referencing correct cultural markers such as "oil lamps and diyas" for Diwali, "vibrant colors and gulal" for Holi, "traditional modaks" for Ganesh Chaturthi, "pookalam floral carpets" for Onam, and "sacred protective threads" for Raksha Bandhan).
   - Acknowledge the emotional nuance: moving thousands of miles away to Germany is a bold career move, and celebrating these roots far from parents and homeland can feel nostalgic. Express that your agency is honored to be part of their trusted extended family in Germany, safeguarding their path.
3. CONVINCING INTEGRATION (THE INSURANCE BRIDGE):
   - Rather than a cold sales pitch, naturalize the bridge with deep care:
     - Independence / Sovereignty -> Connect to paths toward permanent residency (Niederlassungserlaubnis) freeing them from employment-tied visas, highlighting the need for state pension certificates (Rentenverlauf).
     - Republic / Constitutions / Rules -> Connect to legal insurance (Rechtsschutzversicherung) securing their constitutional rights as tenants and employees in Germany.
     - Diwali / Prosperity / New Year -> Connect to strategic year-end high-earning tax deductions via private pension Basisrente (Rürup), saving thousands of Euros before Dec 31st.
     - Holi / High Energy Gatherings -> Connect to private personal liability (Privathaftpflichtversicherung) protecting their liability limits under § 823 BGB against accidental spills/stains or damaged items.
     - Raksha Bandhan / Siblings Protection -> Connect to family term-life (Risikoleben) or disability (Berufsunfähigkeit) representing their vow of lifelong care.

Ensure it is supportive, polite, and scannable with clear blocks. Use horizontal dividers.`;
          } else if (audienceType === "group") {
            finalPrompt = `Generate a warm, generic, yet highly targeted festival/celebration greeting or newsletter template (for WhatsApp or Email Groups) specifically designed for:
Target Audience: Expat community from ${nationality} living in Germany.
Event/Celebration/Festival to wish for: ${eventType}

CRITICAL NUANCE & TONE GUARDRAILS:
1. EVENT TO TONE ALIGNMENT: 
   - Never use "sweet treats, lights, and fun" wishes on solemn or patriotic milestones like Indian Independence Day (August 15) or Republic Day (Jan 26).
   - For patriotic/national days: Focus on community pride, shared heritage, sovereignty, and building a strong, independent life as highly successful specialists in Germany.
   - For festive holidays (Diwali, Holi, Christmas): Focus on bright celebrations, sweets, color, and cultural adaptation abroad.
2. INDIANNESS, BELONGING, & COMMUNITY INTEGRATION (For Indian Segments):
   - Write with a deep sense of shared belonging and cultural authenticity. Refer to specific elements (diyas for Diwali, colors/gulal for Holi, pookalam floral carpets for Onam, sweet modaks for Ganesh Chaturthi, sacred protective rakhis for Raksha Bandhan, or sugarcanes/bonfires for Pongal/Lohri).
   - Address the bittersweet reality of staying far from one's hometown during these milestones, and how gathering with fellow expats across German cities keeps the warmth of home alive. Acknowledge that the agency is proud to serve as their security shield.
3. NATURAL BUSINESS BRIDGE:
   - Introduce a highly valuable risk safeguard relevant to the transition or season:
     - For Independence Day: The pathway to permanent residential independence (Niederlassungserlaubnis) to release them from visa ties, pulling pension letters (Rentenverlauf).
     - For Republic Day: The security of legal rights (Rechtsschutz) under complex German administrative or landlord-tenant rules.
     - For Diwali / Year-End: The final window for excellent tax write-offs via basis pension (Rürup-Rente) before December 31st.
     - For Holi / active festivals: The shield of private personal liability (Privathaftpflicht) to protect them against damage during high-spirited social gatherings.
     - For winter break holidays: Home contents coverage checks (Hausrat) for empty flats and frozen pipes.

Ensure it is extremely engaging, professional, and formatted beautifully with markdown and horizontal dividers.`;
          } else {
            finalPrompt = `Generate a wonderful, universal broadcast greeting message or email newsletter template addressed to:
Target Audience: All Expat Customers of our German Insurance Agency (Universal broadcast).
Occasion/Festival: ${eventType}

CRITICAL NUANCE GUARDRAILS:
1. Align the greeting strictly with the nature of the occasion (do not use generic holiday phrases for unique, national, or solemn historical events). 
2. Cultivate a warm, inclusive sense of belonging for global professionals navigating life under the German sky.
3. Keep structural advice natural: emphasize that during busy travel seasons or year-end review windows, checking basic coverage (like foreign travel health or home safety) keeps their journey completely peaceful.
Format with clean layout blocks, professional language, and horizontal dividers.`;
          }
        } else if (referralEngineMatch) {
          detectedType = "Referral Request";
          finalPrompt = `Write a culturally respectful, warm WhatsApp/Email referral request based on this recent success: ${referralEngineMatch[1]}.
Client's Nationality: ${nationality}
Guidelines:
1. Leverage the high-trust, tight-knit nature of the expat community from ${nationality} in Germany.
2. Politely and warmly ask the client for a recommendation that they can easily copy and paste to share in corporate Slack channels, expat WhatsApp groups, or Telegram groups.
3. Make them feel valued and secure under German data compliance principles.
Format with clean layout blocks, clear scripts, and horizontal dividers.`;
        } else {
          detectedType = "Explanation Guide";
          finalPrompt = `You are "ExpatShield Pro Workspace", an AI assistant for a German Insurance Representative serving global expats (Nationality: ${nationality}).
The user entered: "${cleanedCmd}".
Provide clear insurance support, avoid technical jargon, and format beautifully with bold headings and horizontal dividers.`;
        }
      } else {
        // Structured fields request
        if (detectedType === "Explanation Guide") {
          const clientName = payload.clientName || "Client";
          finalPrompt = `Generate a Simple Explanation Guide for the German insurance: ${payload.insuranceName}.
Client Name: ${clientName}
The client's nationality is ${nationality}.
Output must have:
1. German Name & Easy English Meaning
2. The "Why You Need This in Germany" Explanation (based on German standard regulations, strict liability rules, and lack of automatic state protections for high earners)
3. The ${nationality} Context Bridge (Compare how this risk is commonly managed or assumed in ${nationality}, highlighting any difference in legal rules, family protection expectations, or state programs to help them understand the contrast. Address the client ${clientName} by name)
4. The Technical Analogy (A simple systems/software or engineering analogy, e.g. third-party liability is like error handling boundaries, income disability cover is like backup disaster-recovery clusters)
Ensure friendly formatting, clear sections, and no private data. Use bold headings and horizontal dividers.`;
        } else if (detectedType === "Concern Solver") {
          const clientName = payload.clientName || "Client";
          finalPrompt = `Generate high-impact positive talking points for this client concern: ${payload.objectionText}.
Client Name: ${clientName}
The client's nationality is ${nationality}. Provide exactly 3 distinct, persuasive sales arguments targeted specifically to expats from ${nationality} in Germany.
Focus heavily on real-world German situations they might be unaware of, such as:
- German tenant and housing rules (scratches, water leaks, handovers).
- Professional or work disputes in Germany.
- The gap between standard German state assistance limits and their actual high income.
- Return-to-${nationality} Portability: what literally happens to their coverage, private pensions, or benefit payouts if they settle back in ${nationality} eventually.
Weave in the client's name (${clientName}) throughout. Make these extremely clear, professional, and helpful. Start with bold headings, clean bullet points, and use horizontal dividers.`;
        } else if (detectedType === "Claims Check") {
          const clientName = payload.clientName || "Client";
          const heldPolicies = payload.heldPolicies || [];
          const heldPoliciesStr = heldPolicies.length > 0 ? heldPolicies.join(", ") : "None";

          finalPrompt = `Conduct a Simple Claims Check for this scenario: ${payload.scenarioText}.
Client Name: ${clientName}
Client's Nationality: ${nationality}
Active Policies Under Client's Name in Germany: [${heldPoliciesStr}]

Guidelines for Assessment:
1. Identify the primary German insurance category required for this scenario (e.g., Privathaftpflichtversicherung (Personal Liability), Hausratversicherung (Home Contents), Berufsunfähigkeitversicherung (BU / Disability), etc.). Note that in Germany, a dog bite requires specific "Tierhalterhaftpflichtversicherung" (Dog Owner's "Haftpflicht" Liability); spilling tea on a visitor's MacBook or losing building cylinder keys is "Privathaftpflichtversicherung".
2. Check if the client ACTUALLY holds this policy in the listed Active Policies.
3. Formulate the "Likely Coverage Status" section:
   - If they HAVE the policy: Display a clear status like "**Likely Covered (Active Policy Matched)**". Explain how the policy applies.
   - If they DO NOT have the policy: Display a clear warning status like "**NOT Covered (Policy Missing from portfolio)**". Explain that while this scenario is normally covered under standard German [Insurance line], the client currently lacks this policy in their workspace portfolio.
4. Output structured sections:
   - **Client Profile Context**: Mention ${clientName}, their nationality (${nationality}), and their currently active policies.
   - **Likely Coverage Status**: Detailed assessment.
   - **Main Insurance Category Required**: Name the exact German insurance line.
   - **The German Insurance Logic**: Explain simply WHY it is covered or excluded under standard coverage rules (e.g. negligence vs intent, visitor rules, or the lock cylinder lost key clauses).
   - **Representative Pitch / Action Script**:
     * If they hold the active policy, provide a step-by-step checklist the agent can share with the client to register the claim.
     * If they DO NOT hold the active policy, provide a polite, gentle script the agent can use to pitch buying/adding this key policy right now so they are protected going forward.`;
        } else if (detectedType === "Portfolio Audit") {
          const policiesList = payload.currentPolicies || "None";
          const clientName = payload.clientName || "Client";
          finalPrompt = `Perform a Coverage Checklist & Portfolio Audit based on this expat profile:
Client Name: ${clientName}
Nationality: ${nationality}
Age: ${payload.age}
Job/Industry: ${payload.job}
Estimated Salary: ${payload.salary}
Current Policies: ${policiesList}
Years in Germany: ${payload.yearsInDE}

Provide:
1. Portfolio Gap Analysis Table:
Show "What they have" along with a simple comparison of "What they critically lack based on their income bracket and expat status" (Focusing on German high-earner dynamics, income disability gap, and tax write-off advantages).
2. Verbal Conversation Guide:
A highly natural, empathetic, and persuasive meeting outline the representative can use to bridge from their existing policy into standard high-value missing products during a portfolio review for ${clientName}. Ensure it feels supportive and reassuring.`;
        } else if (detectedType === "Moving Checklist") {
          const clientName = payload.clientName || "Client";
          finalPrompt = `Generate a structured, highly professional "German Relocation & Insurance Checklist" in English.
Client Name: ${clientName}
Client's Nationality: ${nationality}
Moving Scenario details: ${payload.scenarioText}

Requirements:
1. Address the client ${clientName} by name with a professional welcoming greeting.
2. Weave in mandatory relocation milestones (Anmeldung/registration, tax ID, health insurance signup) with necessary private protections (like Private Liability, Home Contents).
3. Explain the absolute necessity of German insurance culture to a newcomer simply and clearly.
4. STRICTLY ensure that there are no country-of-origin mismatches (e.g., if the client is from ${nationality}, never mention Canada, USA, or any other countries of origin in any section of the checklist).
Use bold headings, markdown lists, and horizontal dividers.`;
        } else if (detectedType === "Client Greetings") {
          const audienceType = payload.audienceType || "single";
          const clientName = payload.clientName || "Client";
          const eventType = payload.eventType || "Diwali";
          
          if (audienceType === "single") {
            finalPrompt = `Generate a highly personalized, warm client greeting card or message template (for WhatsApp or Email) based on:
Client Name: ${clientName}
Event/Milestone: ${eventType}
Client's Nationality: ${nationality}

CRITICAL NUANCE & TONE GUARDRAILS:
1. EVENT TO TONE ALIGNMENT: 
   - Never use "joyous, sweets & feast" phrases for solemn or patriotic milestones like Indian Independence Day (August 15) or Republic Day (Jan 26). 
   - For patriotic/national days: The tone must be noble, proud, dignified, and community-centric, celebrating sovereignty, professional freedom, and national progress.
   - For festive holidays (Diwali, Holi, Christmas, etc.): The tone must be radiant, celebratory, warm, and highly visual.
2. INDIANNESS, belonging, & DIASPORA INSIGHTS:
   - If nationality is India: Frame the message with a deep sense of belonging (using warm authentic greetings like Namaste or Pranam, and referencing correct cultural markers such as "oil lamps and diyas" for Diwali, "vibrant colors and gulal" for Holi, "traditional modaks" for Ganesh Chaturthi, "pookalam floral carpets" for Onam, and "sacred protective threads" for Raksha Bandhan).
   - Acknowledge the emotional nuance: moving thousands of miles away to Germany is a bold career move, and celebrating these roots far from parents and homeland can feel nostalgic. Express that your agency is honored to be part of their trusted extended family in Germany, safeguarding their path.
3. CONVINCING INTEGRATION (THE INSURANCE BRIDGE):
   - Rather than a cold sales pitch, naturalize the bridge with deep care:
     - Independence / Sovereignty -> Connect to paths toward permanent residency (Niederlassungserlaubnis) freeing them from employment-tied visas, highlighting the need for state pension certificates (Rentenverlauf).
     - Republic / Constitutions / Rules -> Connect to legal insurance (Rechtsschutzversicherung) securing their constitutional rights as tenants and employees in Germany.
     - Diwali / Prosperity / New Year -> Connect to strategic year-end high-earning tax deductions via private pension Basisrente (Rürup), saving thousands of Euros before Dec 31st.
     - Holi / High Energy Gatherings -> Connect to private personal liability (Privathaftpflichtversicherung) protecting their liability limits under § 823 BGB against accidental spills/stains or damaged items.
     - Raksha Bandhan / Siblings Protection -> Connect to family term-life (Risikoleben) or disability (Berufsunfähigkeit) representing their vow of lifelong care.

Ensure it is supportive, polite, and scannable with clear blocks. Use horizontal dividers.`;
          } else if (audienceType === "group") {
            finalPrompt = `Generate a warm, generic, yet highly targeted festival/celebration greeting or newsletter template (for WhatsApp or Email Groups) specifically designed for:
Target Audience: Expat community from ${nationality} living in Germany.
Event/Celebration/Festival to wish for: ${eventType}

CRITICAL NUANCE & TONE GUARDRAILS:
1. EVENT TO TONE ALIGNMENT: 
   - Never use "sweet treats, lights, and fun" wishes on solemn or patriotic milestones like Indian Independence Day (August 15) or Republic Day (Jan 26).
   - For patriotic/national days: Focus on community pride, shared heritage, sovereignty, and building a strong, independent life as highly successful specialists in Germany.
   - For festive holidays (Diwali, Holi, Christmas): Focus on bright celebrations, sweets, color, and cultural adaptation abroad.
2. INDIANNESS, BELONGING, & COMMUNITY INTEGRATION (For Indian Segments):
   - Write with a deep sense of shared belonging and cultural authenticity. Refer to specific elements (diyas for Diwali, colors/gulal for Holi, pookalam floral carpets for Onam, sweet modaks for Ganesh Chaturthi, sacred protective rakhis for Raksha Bandhan, or sugarcanes/bonfires for Pongal/Lohri).
   - Address the bittersweet reality of staying far from one's hometown during these milestones, and how gathering with fellow expats across German cities keeps the warmth of home alive. Acknowledge that the agency is proud to serve as their security shield.
3. NATURAL BUSINESS BRIDGE:
   - Introduce a highly valuable risk safeguard relevant to the transition or season:
     - For Independence Day: The pathway to permanent residential independence (Niederlassungserlaubnis) to release them from visa ties, pulling pension letters (Rentenverlauf).
     - For Republic Day: The security of legal rights (Rechtsschutz) under complex German administrative or landlord-tenant rules.
     - For Diwali / Year-End: The final window for excellent tax write-offs via basis pension (Rürup-Rente) before December 31st.
     - For Holi / active festivals: The shield of private personal liability (Privathaftpflicht) to protect them against damage during high-spirited social gatherings.
     - For winter break holidays: Home contents coverage checks (Hausrat) for empty flats and frozen pipes.

Ensure it is extremely engaging, professional, and formatted beautifully with markdown and horizontal dividers.`;
          } else {
            finalPrompt = `Generate a wonderful, universal broadcast greeting message or email newsletter template addressed to:
Target Audience: All Expat Customers of our German Insurance Agency (Universal broadcast).
Occasion/Festival: ${eventType}

CRITICAL NUANCE GUARDRAILS:
1. Align the greeting strictly with the nature of the occasion (do not use generic holiday phrases for unique, national, or solemn historical events). 
2. Cultivate a warm, inclusive sense of belonging for global professionals navigating life under the German sky.
3. Keep structural advice natural: emphasize that during busy travel seasons or year-end review windows, checking basic coverage (like foreign travel health or home safety) keeps their journey completely peaceful.
Format with clean layout blocks, professional language, and horizontal dividers.`;
          }
        } else if (detectedType === "Referral Request") {
          finalPrompt = `Write a culturally respectful, warm WhatsApp/Email referral request based on this recent success: ${payload.successText}.
Client's Nationality: ${nationality}
Guidelines:
1. Leverage the high-trust, tight-knit nature of the expat community from ${nationality} in Germany.
2. Politely and warmly ask the client for a recommendation that they can easily copy and paste to share in corporate Slack channels, expat WhatsApp groups, or Telegram groups.
3. Make them feel valued and secure under German data compliance principles.
Format with clean layout blocks, clear scripts, and horizontal dividers.`;
        }
      }

      if (!finalPrompt) {
        return res.status(400).json({ success: false, error: "No input payload or command supplied." });
      }

      const ai = getGeminiClient(customKey);
      const systemInstruction = `You are "ExpatShield Pro Workspace", a specialized AI Sales & Consultation Assistant built for an Insurance Representative in Germany helping global expats (engineers, managers, IT professionals, and other highly-skilled workers) easily understand German insurance coverage and claims. Under property laws (such as legal liability), you explain coverage clearly and simply without dry jargon. Customise your analogies and reference points to the client's specific nationality (${nationality}). We strictly avoid any private individual data (PII).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: finalPrompt,
        config: {
          systemInstruction,
          temperature: 0.1,
        }
      });

      const resultText = response.text || "No response text generated.";
      res.json({ success: true, text: resultText, type: detectedType });
    } catch (error: any) {
      console.error("Consultation Error:", error);
      res.status(500).json({ success: false, error: error.message || "An error occurred with the AI assistant." });
    }
  });

  // Serve static assets in production, else Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
