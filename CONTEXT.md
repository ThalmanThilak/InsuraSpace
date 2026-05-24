# InsuraSpace Project Context & Engineering Rules

## 1. Product Overview & Persona
- **Product:** B2B SaaS portal for insurance brokers.
- **Target Audience:** Local German insurance agents handling both German locals and expats.
- **Goal:** Redesign the frontend from the old "ExpatShield Pro" blueprint into a highly professional, modern workstation layout.
- **Constraint:** Protect the backend routing and database models—only refactor styling, branding, and layout components.
- **Live Reference Link:** https://expatshield-pro-320472442854.europe-west2.run.app

## 2. Git Branching & Repo Management
- **Branch Isolation:** You are explicitly forbidden from working on, committing to, or pushing directly to the `main` or `production` branches.
- **Feature Branch Workflow:** For every task assigned, you must autonomously spin up a dedicated local feature branch (e.g., `feature/global-rebrand`).
- **Data Loss Prevention:** Manage the GitHub repository completely using safe branching principles so no code or structural history is lost in case of a development mistake.
- **Push Protocol:** Only when everything is fully ready, compiled, and tested locally, stage your changes, commit with clear messages, and push the feature branch to GitHub to open a formal Pull Request (PR).

## 3. Production-Ready Security & GDPR
- **GDPR Compliance:** The application handles sensitive financial and personal insurance data. It must be production-ready with all GDPR data regulations, user privacy, and transit encryption handled perfectly.
- **Data Safety:** Ensure no personal user data or private information is leaked into plaintext system console logs or unencrypted browser caches.

## 4. Firebase Database Configuration
- **Firebase Stack:** When a database or backend data layer update is required, utilize Firebase. 
- **Production Rules:** The Firebase setup must be fully production-ready. Lax development defaults or global public access (`allow read, write: if true;`) are strictly prohibited.
- **Identity Enforcement:** Implement granular, authenticated security rules where data access is restricted purely to users whose authenticated UID matches the record or their broker firm ID.

## 5. Interaction Protocols & Task Sprints
- **The Planning Rule:** Before executing any task, you must generate a step-by-step Implementation Plan in the chat first. Do not modify or create any files until the plan is explicitly approved.
- **Task 1 (The Global Rebrand):** First, execute a workspace-wide search. Swap all public text references, titles, logos, and headers from 'ExpatShield Pro' to 'InsuraSpace'. Run a terminal build check immediately afterward to ensure the system compiles safely with zero errors.
- **Task 2 (The Layout Upgrades):** Refactor the global broker dashboard component layout (`/components/Dashboard`). Update the UI to utilize high-trust B2B SaaS elements. Organize data into clean visual cards, design sleek metrics tracking charts, and enforce a color palette utilizing deep blues, professional slate grays, and crisp accents.

## 6. Detailed Product Context & Problem Statement
- **The User Problem:** Many expatriates living in Germany have limited German language skills. Navigating multiple insurance policies with hundreds of pages of complex fine print makes it incredibly difficult to know what is actually covered under a policy or claim. 
- **The Platform Solution:** InsuraSpace solves this by serving as a dedicated workspace for all insurance agents—whether they are tied to a single insurance corporation or operating as independent free brokers.
- **Agent Value Proposition:** The platform empowers agents to easily stay in touch with current clients, generate and track fresh leads, optimize conversions, and clearly explain complex insurance coverages or claim policies using regional analogies relative to the client's home country.

## 7. Platform Users
- **Primary Users:** Professional Insurance Agents and Brokers operating within Germany.