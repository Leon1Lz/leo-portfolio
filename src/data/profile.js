/**
 * Verified personal profile, work experience, and contact configuration
 * for Kart Leonil T. Mendoza (LEO).
 */

export const PROFILE = {
  moniker: 'LEO',
  fullName: 'Kart Leonil T. Mendoza',
  title: 'The Architect of Digital Realms',
  profession: 'Web Developer',
  location: 'San Pablo City, Laguna, Philippines',
  degreeShort: 'BSIT (Expected 2027) · LSPU',
  languages: 'Filipino & English',
  nationalSeal: 'TESDA Computer Systems Servicing NC II — Passer',
  phone: '09083494493',
  email: 'karttena08@gmail.com',
  credlyUrl: 'https://www.credly.com/users/kart-tena',
  githubUrl: 'https://github.com/Leon1Lz',
  linkedinUrl: 'https://www.linkedin.com/in/kart-leonil-mendoza-48b64138a/',
  portrait: './assets/images/leo-portrait.jpg',
  resumePdf: './assets/leo-resume.pdf',
  // Direct AJAX email delivery to karttena08@gmail.com via FormSubmit (works locally & on Vercel/Netlify/GitHub Pages)
  formEndpoint: 'https://formsubmit.co/ajax/karttena08@gmail.com',

  hero: {
    kicker: 'WELCOME TO MY DOMAIN',
    headline: 'LEO',
    role: 'THE ARCHITECT OF DIGITAL REALMS',
    intro: 'A Web Developer passionate about crafting elegant, functional, and immersive digital experiences.',
    tagline: 'Every kingdom begins with a vision.'
  },

  about: {
    headline: 'Behind Every Kingdom Is a Visionary.',
    lead: 'Information Technology student graduating in 2027, aspiring to become a Web Developer. Experienced in academic system development, web development, and UI/UX design. Computer Systems Servicing NC II passer with foundational knowledge in software development, cloud computing, and cybersecurity, strong problem-solving skills, and a willingness to learn new technologies.',
    pillars: [
      {
        numeral: 'I',
        title: 'Background & Development Journey',
        body: 'My IT foundation started in the Senior High School TVL-ICT strand at Plaridel Integrated National High School (2021–2023) and continued into my Bachelor of Science in Information Technology at Laguna State Polytechnic University — San Pablo City (2023–Present, graduating 2027), alongside passing the TESDA Computer Systems Servicing NC II assessment.'
      },
      {
        numeral: 'II',
        title: 'Interests in Technology',
        body: 'Focused on web development, software engineering, and UI/UX design, reinforced by 17 verified credentials spanning Certiport IT Specialist (Software Development & Cloud Computing), IBM SkillsBuild, Cisco, TESDA, and Cursa.'
      },
      {
        numeral: 'III',
        title: 'Development Philosophy',
        body: 'Good web experiences balance strong visual craft with reliable usability. I focus on clean HTML, CSS, and JavaScript foundations, thoughtful user experience hierarchy, strong problem-solving, and continuous learning across new technologies.'
      }
    ]
  },

  experience: [
    {
      period: '2024 — Present',
      role: 'Proctor',
      organization: 'CPACE PHILIPPINES',
      description: 'Supervised examinations, monitored examinees, enforced testing guidelines, and ensured a fair and organized examination environment.'
    },
    {
      period: '2024 — Present',
      role: 'Proctor',
      organization: 'HREAP',
      description: 'Supervised examinations, monitored examinees, enforced testing guidelines, and ensured a fair and organized examination environment.'
    },
    {
      period: '2024 — 2025',
      role: 'Part-Time Barista',
      organization: 'HappyTailsPGC',
      description: 'Prepared and served beverages, assisted customers, handled payments, operated café equipment, and maintained cleanliness while supporting daily operations.'
    }
  ],

  socials: [
    { label: 'GitHub', value: 'github.com/Leon1Lz', url: 'https://github.com/Leon1Lz' },
    { label: 'LinkedIn', value: 'linkedin.com/in/kart-leonil-mendoza', url: 'https://www.linkedin.com/in/kart-leonil-mendoza-48b64138a/' },
    { label: 'Credly', value: 'credly.com/users/kart-tena', url: 'https://www.credly.com/users/kart-tena' },
    { label: 'Email', value: 'karttena08@gmail.com', url: 'mailto:karttena08@gmail.com' },
    { label: 'Phone', value: '09083494493', url: 'tel:09083494493' }
  ]
};
