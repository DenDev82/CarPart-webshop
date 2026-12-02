// Tire seasons and the usual sizes (for the size pickers on the "Gume" page).
export const SEASONS = [
  { key: 'ljetne', name: 'Ljetne', icon: 'sun' },
  { key: 'zimske', name: 'Zimske', icon: 'snow' },
  { key: 'cjelogodisnje', name: 'Cjelogodišnje', icon: 'tire' },
];
export const seasonOf = key => SEASONS.find(s => s.key === key) || SEASONS[0];

export const WIDTHS = [135, 145, 155, 165, 175, 185, 195, 205, 215, 225, 235, 245, 255, 265, 275, 285, 295, 305, 315, 325];
export const PROFILES = [25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80];
export const RIMS = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

// { width: 205, profile: 55, rim: 16 } -> "205/55 R16"
export const sizeLabel = t => `${t.width}/${t.profile} R${t.rim}`;
