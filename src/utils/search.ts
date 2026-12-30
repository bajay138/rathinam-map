import { CampusLocation } from '../types/campus';

export function searchLocations(
  locations: CampusLocation[],
  query: string
): CampusLocation[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return locations
    .map((loc) => {
      let score = 0;
      const name = loc.name.toLowerCase();
      const short = loc.shortName.toLowerCase();
      const cat = loc.category.toLowerCase();
      if (name === q || short === q) score += 100;
      else if (name.startsWith(q) || short.startsWith(q)) score += 60;
      else if (name.includes(q) || short.includes(q)) score += 40;
      if (loc.nameTa.toLowerCase().includes(q)) score += 45;
      if (cat.includes(q)) score += 25;
      if (loc.aliases.some((a) => a.toLowerCase().includes(q))) score += 35;
      if (loc.facilities.some((f) => f.toLowerCase().includes(q))) score += 15;
      return { loc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.loc);
}
