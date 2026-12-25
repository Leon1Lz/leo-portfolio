/**
 * Real technical skills & legendary 3D Armory artifacts for LEO.
 * No invented proficiency percentages or fake skill levels.
 */

export const WEAPON_ARTIFACTS = {
  html: {
    key: 'html',
    code: 'HTML5 · THE FOUNDATION',
    weaponName: 'The Cornerstone Tower Shield',
    realmRole: 'Semantic Architecture & Accessible Document Structure',
    desc: 'A heavy forged-iron tower shield trimmed in Royal Gold — representing semantic HTML5 landmarks, accessible form controls, and clean structural foundations beneath every digital realm.',
    accent: 0xc5a45b
  },
  css: {
    key: 'css',
    code: 'CSS3 · THE ART OF DESIGN',
    weaponName: "The Alchemist's Prism Scepter",
    realmRole: 'Layout Grids, Design Tokens, Typography & Motion',
    desc: 'A sculpted iron-and-gold scepter crowned by a floating Ice Blue crystal prism — commanding CSS Grid, Flexbox, responsive fluid typography, and atmospheric visual polish.',
    accent: 0xafc8e8
  },
  js: {
    key: 'js',
    code: 'JAVASCRIPT · THE POWER OF LOGIC',
    weaponName: 'The Sovereign Runeblade',
    realmRole: 'ES Modules, Three.js 3D, GSAP & Interactive Systems',
    desc: 'A two-handed forged steel greatsword with a Royal Gold crossguard and Ice Blue runic spine — powering DOM orchestration, Three.js WebGL worlds, GSAP camera flights, and validation.',
    accent: 0xc5a45b
  },
  python: {
    key: 'python',
    code: 'PYTHON · STANDARD LIBRARY',
    weaponName: 'The Twin-Fang Crescent Halberd',
    realmRole: 'Structured Scripting & Algorithmic Problem-Solving',
    desc: 'A balanced forged polearm with a swept steel crescent blade — channeling Python syntax, data collections, functions, and Cisco Python Essentials foundations.',
    accent: 0xafc8e8
  },
  csharp: {
    key: 'csharp',
    code: 'C# · SOFTWARE DEVELOPMENT',
    weaponName: 'The Iron Flanged Warhammer',
    realmRole: 'Object-Oriented Programming, C# & ANSI SQL',
    desc: 'A six-flanged iron warhammer banded in Royal Gold — representing object-oriented C# architecture, databases, and Certiport IT Specialist Software Development mastery.',
    accent: 0xe6e0d2
  },
  systems: {
    key: 'systems',
    code: 'CLOUD · NETWORKING · TESDA NC II',
    weaponName: 'The Northern Aegis Battleaxe',
    realmRole: 'AWS Cloud, Cybersecurity, Cisco & Systems Servicing',
    desc: 'A double-bit northern battleaxe edged in Ice Blue steel — honoring Certiport Cloud Computing, IBM Cybersecurity, Cisco Packet Tracer labs, and TESDA CSS NC II competency.',
    accent: 0xafc8e8
  }
};

export const SKILLS_DATA = [
  {
    id: 'html',
    name: 'HTML — The Foundation',
    artifact: 'The Cornerstone Tower Shield',
    rune: 'HTML5',
    tier: 'Core Relic',
    category: 'core',
    weaponKey: 'html',
    summary: 'Semantic landmarks, clean document hierarchy, accessible forms, and SEO-ready markup.',
    highlights: ['Semantic HTML5 landmarks & WAI-ARIA', 'Accessible forms & structured metadata', 'Clean, maintainable document architecture']
  },
  {
    id: 'css',
    name: 'CSS — The Art of Design',
    artifact: "The Alchemist's Prism Scepter",
    rune: 'CSS3',
    tier: 'Core Relic',
    category: 'core',
    weaponKey: 'css',
    summary: 'CSS Grid, Flexbox, design token systems, fluid typography, and purposeful 3D motion.',
    highlights: ['Custom property design systems & visual hierarchy', '3D perspective cards & metallic finishes', 'Mobile-first responsive layouts & reduced motion']
  },
  {
    id: 'js',
    name: 'JavaScript — The Power of Logic',
    artifact: 'The Sovereign Runeblade',
    rune: 'JS',
    tier: 'Core Relic',
    category: 'core',
    weaponKey: 'js',
    summary: 'Interactive ES modules, Three.js WebGL environments, GSAP camera choreography, and validation.',
    highlights: ['Modern Vanilla ES Modules & state flow', 'Three.js 3D scenes & GSAP ScrollTrigger', 'Accessible dialogs, raycasting & client validation']
  },
  {
    id: 'rwd',
    name: 'Responsive Web Design',
    artifact: 'The Adaptive Buckler',
    rune: 'RWD',
    tier: 'Unlocked Ability',
    category: 'frontend',
    weaponKey: 'css',
    summary: 'Mobile-first interfaces refined to stay clear and touch-friendly from phones to wide desktops.',
    highlights: ['Fluid clamp() typography & adaptive grids', 'Touch-friendly navigation & mobile drawers', 'Zero horizontal overflow across viewports']
  },
  {
    id: 'uiux',
    name: 'UI/UX & Mobile Design',
    artifact: "The Architect's Compass",
    rune: 'UI/UX',
    tier: 'Unlocked Ability',
    category: 'frontend',
    weaponKey: 'css',
    summary: 'Human-centered interface flows grounded in IBM UX Fundamentals, Mobile UX, and Design Thinking.',
    highlights: ['Wireframing, hierarchy & usability heuristics', 'IBM Enterprise Design Thinking Practitioner', 'Cursa UX Design for Mobile & Android UI']
  },
  {
    id: 'python',
    name: 'Python Standard Library',
    artifact: 'The Twin-Fang Halberd',
    rune: 'PY',
    tier: '3D Artifact',
    category: 'languages',
    weaponKey: 'python',
    summary: 'Structured scripting, data collections, and algorithmic problem-solving (Cisco Python Essentials 1).',
    highlights: ['Functions, control flow & structured collections', 'Cisco Python Essentials 1 & Data Science', 'Practical scripting & technical problem-solving']
  },
  {
    id: 'csharp',
    name: 'C# & Software Development',
    artifact: 'The Iron Flanged Warhammer',
    rune: 'C# / SQL',
    tier: '3D Artifact',
    category: 'languages',
    weaponKey: 'csharp',
    summary: 'Object-oriented programming, web application logic, and database fundamentals backed by Certiport IT Specialist — Software Development.',
    highlights: ['Certiport IT Specialist — Software Development', 'Object-oriented design, C# & ANSI SQL', 'Strong typing & structured academic system builds']
  },
  {
    id: 'cloud',
    name: 'Cloud Computing & AWS',
    artifact: 'The Northern Aegis',
    rune: 'AWS',
    tier: '3D Artifact',
    category: 'systems',
    weaponKey: 'systems',
    summary: 'Foundational cloud architecture, deployment models, and security backed by Certiport IT Specialist certification.',
    highlights: ['Certiport IT Specialist — Cloud Computing', 'IBM SkillsBuild Cloud Computing Fundamentals', 'AWS literacy, virtualization & service models']
  },
  {
    id: 'netsec',
    name: 'Cybersecurity & Networking',
    artifact: 'The Northern Ward',
    rune: 'NET / SEC',
    tier: 'Unlocked Ability',
    category: 'systems',
    weaponKey: 'systems',
    summary: 'Security fundamentals, IP addressing, and network diagnostics simulated in Cisco Packet Tracer.',
    highlights: ['Cisco Network Addressing & Troubleshooting', 'IBM Cybersecurity Fundamentals certified', 'Cisco Packet Tracer topology diagnostics']
  },
  {
    id: 'ncii',
    name: 'Computer Systems Servicing',
    artifact: "The Forger's Seal",
    rune: 'NC II',
    tier: 'National Seal',
    category: 'systems',
    weaponKey: 'systems',
    summary: 'TESDA NC II verified national competency across hardware diagnostics, OS deployment, and servicing.',
    highlights: ['Computer hardware assembly & fault diagnostics', 'Operating system installation & maintenance', 'Local network setup & workstation servicing']
  },
  {
    id: 'git',
    name: 'Git & GitHub',
    artifact: 'The Eternal Ledger',
    rune: 'GIT',
    tier: 'Development Tool',
    category: 'tools',
    weaponKey: 'js',
    summary: 'Version control, clean commit histories, branch tracking, and source hosting on GitHub.',
    highlights: ['Structured commits & repository organization', 'Branching & collaborative workflows', 'Static site & portfolio publishing']
  },
  {
    id: 'tools',
    name: 'VS Code & Platform Suite',
    artifact: "The Scribe's Anvil",
    rune: 'IDE / LAB',
    tier: 'Development Tool',
    category: 'tools',
    weaponKey: 'html',
    summary: 'Visual Studio Code, Cisco Packet Tracer, Microsoft Word/Excel, and Google Docs/Sheets.',
    highlights: ['Visual Studio Code primary web IDE', 'Cisco Packet Tracer network labs', 'MS Word, Excel, Google Docs & Sheets']
  }
];
