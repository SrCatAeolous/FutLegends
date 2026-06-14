export interface LegendStats {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
}

export interface Legend {
  id: string;
  name: string;
  shortName: string;
  rating: number;
  position: string;
  nationality: string;
  stats: LegendStats;
  color: string;
  tier: 'icon' | 'hero' | 'prime';
}

export const LEGENDS: Legend[] = [
  {
    id: 'messi',
    name: 'Lionel Messi',
    shortName: 'MESSI',
    rating: 99,
    position: 'RW',
    nationality: 'ARG',
    stats: { pac: 93, sho: 96, pas: 98, dri: 99, def: 38, phy: 65 },
    color: '#D4AF37',
    tier: 'prime',
  },
  {
    id: 'cristiano',
    name: 'Cristiano Ronaldo',
    shortName: 'CR7',
    rating: 98,
    position: 'ST',
    nationality: 'POR',
    stats: { pac: 94, sho: 99, pas: 86, dri: 95, def: 40, phy: 85 },
    color: '#D4AF37',
    tier: 'prime',
  },
  {
    id: 'maradona',
    name: 'Diego Maradona',
    shortName: 'MARADONA',
    rating: 97,
    position: 'CAM',
    nationality: 'ARG',
    stats: { pac: 90, sho: 93, pas: 95, dri: 99, def: 35, phy: 70 },
    color: '#D4AF37',
    tier: 'icon',
  },
  {
    id: 'pele',
    name: 'Pelé',
    shortName: 'PELÉ',
    rating: 98,
    position: 'CF',
    nationality: 'BRA',
    stats: { pac: 92, sho: 97, pas: 94, dri: 97, def: 42, phy: 76 },
    color: '#D4AF37',
    tier: 'icon',
  },
  {
    id: 'yashin',
    name: 'Lev Yashin',
    shortName: 'YASHIN',
    rating: 94,
    position: 'GK',
    nationality: 'RUS',
    stats: { pac: 70, sho: 30, pas: 65, dri: 55, def: 88, phy: 90 },
    color: '#C0C0C0',
    tier: 'icon',
  },
  {
    id: 'zidane',
    name: 'Zinedine Zidane',
    shortName: 'ZIDANE',
    rating: 96,
    position: 'CAM',
    nationality: 'FRA',
    stats: { pac: 82, sho: 90, pas: 96, dri: 97, def: 45, phy: 78 },
    color: '#D4AF37',
    tier: 'prime',
  },
  {
    id: 'ronaldinho',
    name: 'Ronaldinho',
    shortName: 'R10',
    rating: 95,
    position: 'LW',
    nationality: 'BRA',
    stats: { pac: 90, sho: 88, pas: 93, dri: 98, def: 30, phy: 72 },
    color: '#D4AF37',
    tier: 'prime',
  },
  {
    id: 'beckenbauer',
    name: 'Franz Beckenbauer',
    shortName: 'KAISER',
    rating: 95,
    position: 'CB',
    nationality: 'GER',
    stats: { pac: 78, sho: 72, pas: 90, dri: 88, def: 96, phy: 85 },
    color: '#D4AF37',
    tier: 'icon',
  },
  {
    id: 'ronaldo9',
    name: 'Ronaldo Nazário',
    shortName: 'R9',
    rating: 97,
    position: 'ST',
    nationality: 'BRA',
    stats: { pac: 96, sho: 97, pas: 82, dri: 96, def: 32, phy: 80 },
    color: '#D4AF37',
    tier: 'prime',
  },
  {
    id: 'cruyff',
    name: 'Johan Cruyff',
    shortName: 'CRUYFF',
    rating: 96,
    position: 'CF',
    nationality: 'NED',
    stats: { pac: 88, sho: 90, pas: 94, dri: 97, def: 48, phy: 70 },
    color: '#D4AF37',
    tier: 'icon',
  },
  {
    id: 'maldini',
    name: 'Paolo Maldini',
    shortName: 'MALDINI',
    rating: 95,
    position: 'LB',
    nationality: 'ITA',
    stats: { pac: 82, sho: 55, pas: 78, dri: 82, def: 97, phy: 88 },
    color: '#D4AF37',
    tier: 'icon',
  },
  {
    id: 'buffon',
    name: 'Gianluigi Buffon',
    shortName: 'BUFFON',
    rating: 94,
    position: 'GK',
    nationality: 'ITA',
    stats: { pac: 68, sho: 25, pas: 60, dri: 45, def: 90, phy: 92 },
    color: '#C0C0C0',
    tier: 'hero',
  },
];

export function getLegendById(id: string): Legend | undefined {
  return LEGENDS.find((l) => l.id === id);
}

export function getLegendsByPosition(position: string): Legend[] {
  return LEGENDS.filter((l) => l.position === position);
}

export function getFieldPlayers(): Legend[] {
  return LEGENDS.filter((l) => l.position !== 'GK');
}

export function getGoalkeepers(): Legend[] {
  return LEGENDS.filter((l) => l.position === 'GK');
}
