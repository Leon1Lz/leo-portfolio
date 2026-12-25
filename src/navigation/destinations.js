/**
 * Canonical Destinations Registry for Guided Kingdom Exploration & Persistent Nav.
 * Maps every clickable 3D Medieval Kingdom Landmark to its camera flight coordinates,
 * return pullout coordinates, keyboard shortcut (1–7), and accessible portfolio metadata.
 */

export const DESTINATIONS = [
  {
    id: 'archives',
    shortcut: '1',
    navLabel: 'About',
    title: 'The Royal Archives',
    subtitle: 'About Me · Background & Chronicle',
    numeral: 'I',
    icon: 'scroll',
    accent: '#C5A45B',
    worldPos: [-11.5, 0, -5.5],
    approachCam: [-7.2, 5.2, 0.8],
    returnCam: [-6.4, 6.4, 2.8],
    lookAt: [-11.5, 2.8, -5.5],
    tagline: 'Grand Medieval Library'
  },
  {
    id: 'armory',
    shortcut: '2',
    navLabel: 'Skills',
    title: 'The Armory',
    subtitle: 'Skills & 3D Forged Weapons',
    numeral: 'II',
    icon: 'blades',
    accent: '#AFC8E8',
    worldPos: [-6.8, 0, -14.2],
    approachCam: [-3.8, 5.4, -7.8],
    returnCam: [-3.4, 7.0, -5.2],
    lookAt: [-6.8, 2.7, -14.2],
    tagline: 'Chamber of Legendary Artifacts'
  },
  {
    id: 'kingdoms',
    shortcut: '3',
    navLabel: 'Projects',
    title: 'The Kingdoms',
    subtitle: 'Projects & Live Builds',
    numeral: 'III',
    icon: 'dragon',
    accent: '#C5A45B',
    worldPos: [0, 0, -17.5],
    approachCam: [0, 6.2, -9.2],
    returnCam: [0, 8.2, -6.2],
    lookAt: [0, 3.6, -17.5],
    tagline: 'Sovereign Web Projects'
  },
  {
    id: 'credentials',
    shortcut: '4',
    navLabel: 'Credentials',
    title: 'Hall of Credentials',
    subtitle: '3D Certificate Exhibition (17)',
    numeral: 'IV',
    icon: 'seal',
    accent: '#E5C982',
    worldPos: [8.4, 0, -13.6],
    approachCam: [4.8, 5.5, -7.2],
    returnCam: [4.2, 7.1, -4.6],
    lookAt: [8.4, 3.2, -13.6],
    tagline: '3D Curved Royal Gallery'
  },
  {
    id: 'academy',
    shortcut: '5',
    navLabel: 'Education',
    title: 'The Royal Academy',
    subtitle: 'Education & TESDA NC II',
    numeral: 'V',
    icon: 'citadel',
    accent: '#AFC8E8',
    worldPos: [12.4, 0, -4.8],
    approachCam: [7.4, 5.2, 1.2],
    returnCam: [6.4, 6.6, 3.2],
    lookAt: [12.4, 2.9, -4.8],
    tagline: 'Ancient University Observatory'
  },
  {
    id: 'record',
    shortcut: '6',
    navLabel: 'Resume',
    title: 'Royal Record Chamber',
    subtitle: 'Resume Preview & PDF Scroll',
    numeral: 'VI',
    icon: 'scroll',
    accent: '#C5A45B',
    worldPos: [-8.6, 0, 4.4],
    approachCam: [-4.2, 4.8, 9.6],
    returnCam: [-3.6, 6.8, 11.8],
    lookAt: [-8.6, 2.4, 4.4],
    tagline: 'Official Curriculum Vitae'
  },
  {
    id: 'raven',
    shortcut: '7',
    navLabel: 'Contact',
    title: 'The Raven Chamber',
    subtitle: 'Contact & Direct Alliance',
    numeral: 'VII',
    icon: 'raven',
    accent: '#AFC8E8',
    worldPos: [8.8, 0, 4.6],
    approachCam: [4.2, 4.9, 9.8],
    returnCam: [3.6, 6.8, 12.0],
    lookAt: [8.8, 2.8, 4.6],
    tagline: 'Messenger Watchtower'
  }
];

export function getDestinationById(id) {
  return DESTINATIONS.find((d) => d.id === id) || null;
}

export function getDestinationByShortcut(key) {
  return DESTINATIONS.find((d) => d.shortcut === String(key)) || null;
}
