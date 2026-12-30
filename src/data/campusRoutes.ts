import { ComputedRoute, RouteEdge, RouteNode, RouteStep } from '../types/campus';
import { LOCATION_BY_ID } from './campusLocations';

/**
 * Connected walkway graph following internal campus roads and footpaths.
 * IMPORTANT: No pedestrian route crosses the diagonal railway corridor!
 * Distances and walking times are illustrative estimates for the demo model.
 */
export const ROUTE_NODES: RouteNode[] = [
  { id: 'n_entrance', x: 66, z: -4, label: 'Campus Main Entrance', locationId: 'main-entrance' },
  { id: 'n_chill', x: 22, z: -6, label: 'Central Plaza Circle', locationId: 'chill-yard' },
  { id: 'n_rathinam_college', x: 46, z: -12, label: 'Rathinam College', locationId: 'rathinam-college' },
  { id: 'n_global_univ', x: 14, z: -22, label: 'Rathinam Global University', locationId: 'global-university' },
  { id: 'n_tech_park', x: 48, z: -42, label: 'Rathinam Tech Park', locationId: 'tech-park' },
  { id: 'n_aic_raise', x: 22, z: -50, label: 'AIC RAISE Incubator', locationId: 'aic-raise' },

  { id: 'n_physio', x: 44, z: 4, label: 'College of Physiotherapy', locationId: 'physiotherapy' },
  { id: 'n_campus_parking', x: 56, z: 22, label: 'Campus Parking', locationId: 'campus-parking' },
  { id: 'n_nursing', x: 44, z: 38, label: 'Annai Meenakshi College of Nursing', locationId: 'nursing' },

  { id: 'n_canteen', x: 24, z: 24, label: 'Central Library & Cafeteria', locationId: 'library-cafe' },
  { id: 'n_sports', x: 0, z: 24, label: 'Sports Ground', locationId: 'sports-ground' },

  { id: 'n_college_rd_mid', x: -8, z: -8, label: 'Rathinam College Rd (East)' },
  { id: 'n_turf', x: -24, z: -4, label: 'Sports Turf', locationId: 'sports-turf' },
  { id: 'n_labs', x: -22, z: 12, label: 'Innovation & Labs Block', locationId: 'laboratories' },

  { id: 'n_sw_jct', x: -34, z: 42, label: 'Southwest Avenue' },
  { id: 'n_law', x: -46, z: 48, label: 'School of Law', locationId: 'school-of-law' },
  { id: 'n_school', x: -46, z: 66, label: 'Rathinam International School', locationId: 'international-school' },

  { id: 'n_north_jct', x: -12, z: -42, label: 'North Grid Junction' },
  { id: 'n_grand_hall', x: -24, z: -60, label: 'Rathinam Grand Hall', locationId: 'grand-hall' },
  { id: 'n_bus_yard', x: -54, z: -74, label: 'Bus Parking', locationId: 'bus-parking' },
  { id: 'n_west_jct', x: -72, z: -42, label: 'West Residential Road' },
  { id: 'n_liora', x: -88, z: -50, label: 'Liora Girls Hostels', locationId: 'liora-hostel' },
];

export const ROUTE_EDGES: RouteEdge[] = [
  // East Highway 948 Entrance hub
  { from: 'n_entrance', to: 'n_rathinam_college', instruction: 'Head northwest past Rathinam College block', instructionTa: 'ரத்தினம் கல்லூரி கட்டிடத்தை நோக்கிச் செல்லவும்' },
  { from: 'n_entrance', to: 'n_physio', instruction: 'Turn left toward Rathinam College of Physiotherapy', instructionTa: 'இடதுபுறம் பிசியோதெரபி கல்லூரி நோக்கிச் செல்லவும்' },
  { from: 'n_entrance', to: 'n_chill', instruction: 'Walk straight west toward Central Plaza Circle', instructionTa: 'மைய சதுக்கத்திற்கு நேராக மேற்கே செல்லவும்' },
  { from: 'n_entrance', to: 'n_campus_parking', instruction: 'Follow the south gate lane to Campus Parking', instructionTa: 'தெற்குப் பாதை வழியே வாகன நிறுத்துமிடத்திற்குச் செல்லவும்' },

  // Technology Park & Incubator spine
  { from: 'n_rathinam_college', to: 'n_tech_park', instruction: 'Walk north along the east corridor to Rathinam Tech Park', instructionTa: 'கிழக்குப் பாதை வழியே வடக்கே டெக் பார்க் செல்லவும்' },
  { from: 'n_tech_park', to: 'n_aic_raise', instruction: 'Turn west onto the Innovation lane to AIC RAISE Incubator', instructionTa: 'மேற்கே திரும்பி AIC RAISE மையத்திற்குச் செல்லவும்' },
  { from: 'n_global_univ', to: 'n_aic_raise', instruction: 'Head north past Global University to AIC RAISE', instructionTa: 'வடக்கே AIC RAISE மையத்திற்குச் செல்லவும்' },

  // Academic heart
  { from: 'n_rathinam_college', to: 'n_chill', instruction: 'Walk down into Central Plaza Circle', instructionTa: 'மைய சதுக்கத்திற்கு நடந்து செல்லவும்' },
  { from: 'n_rathinam_college', to: 'n_global_univ', instruction: 'Head west to Rathinam Global University', instructionTa: 'ரத்தினம் குளோபல் பல்கலைக்கழகத்தை நோக்கிச் செல்லவும்' },
  { from: 'n_chill', to: 'n_global_univ', instruction: 'Walk north to Rathinam Global University', instructionTa: 'வடக்கே குளோபல் பல்கலைக்கழகத்தை நோக்கிச் செல்லவும்' },
  { from: 'n_chill', to: 'n_physio', instruction: 'Head southeast to College of Physiotherapy', instructionTa: 'பிசியோதெரபி கல்லூரிக்குச் செல்லவும்' },

  // Southeast nursing & parking
  { from: 'n_physio', to: 'n_campus_parking', instruction: 'Walk southeast to Campus Parking bays', instructionTa: 'வாகன நிறுத்துமிடத்திற்குத் தென்கிழக்காகச் செல்லவும்' },
  { from: 'n_campus_parking', to: 'n_nursing', instruction: 'Continue southwest to Annai Meenakshi College of Nursing', instructionTa: 'அன்னை மீனாட்சி செவிலியர் கல்லூரிக்குச் செல்லவும்' },
  { from: 'n_physio', to: 'n_canteen', instruction: 'Walk southwest to Library & Cafeteria', instructionTa: 'நூலகம் மற்றும் உணவகத்தை நோக்கிச் செல்லவும்' },
  { from: 'n_canteen', to: 'n_nursing', instruction: 'Follow the south perimeter path to Nursing College', instructionTa: 'தெற்குப் பாதை வழியே செவிலியர் கல்லூரிக்குச் செல்லவும்' },

  // South sports & labs
  { from: 'n_chill', to: 'n_canteen', instruction: 'Walk south toward Library & Cafeteria', instructionTa: 'தெற்கே நூலகம் மற்றும் உணவகத்திற்குச் செல்லவும்' },
  { from: 'n_canteen', to: 'n_sports', instruction: 'Step onto the east edge of the Sports Ground', instructionTa: 'விளையாட்டு மைதானத்திற்குச் செல்லவும்' },
  { from: 'n_sports', to: 'n_labs', instruction: 'Walk northwest past the field to Innovation & Labs', instructionTa: 'மைதானத்தைக் கடந்து ஆய்வக வளாகத்திற்குச் செல்லவும்' },

  // Rathinam College Rd west spine
  { from: 'n_chill', to: 'n_college_rd_mid', instruction: 'Continue west onto Rathinam College Road', instructionTa: 'ரத்தினம் காலேஜ் சாலையில் மேற்கே தொடரவும்' },
  { from: 'n_college_rd_mid', to: 'n_turf', instruction: 'Walk west to the Sports Turf court', instructionTa: 'ஸ்போர்ட்ஸ் டர்ஃப் திடலுக்குச் செல்லவும்' },
  { from: 'n_turf', to: 'n_labs', instruction: 'Head south past the turf shelter to Labs Block', instructionTa: 'டர்ஃப் மண்டபத்தைக் கடந்து ஆய்வக வளாகத்திற்குச் செல்லவும்' },
  { from: 'n_college_rd_mid', to: 'n_global_univ', instruction: 'Head northeast to Rathinam Global University', instructionTa: 'வடகிழக்கே குளோபல் பல்கலைக்கழகத்திற்குச் செல்லவும்' },

  // Southwest Law & School corridor (stays east of railway tracks)
  { from: 'n_labs', to: 'n_sw_jct', instruction: 'Follow the southwest avenue alongside the lawns', instructionTa: 'தென்மேற்கு சாலையில் புல்வெளி வழியாகச் செல்லவும்' },
  { from: 'n_sports', to: 'n_sw_jct', instruction: 'Walk west around the southern sports ground', instructionTa: 'விளையாட்டு மைதானத்தின் தெற்கு வழியாக மேற்கே செல்லவும்' },
  { from: 'n_sw_jct', to: 'n_law', instruction: 'Turn west into the School of Law courtyard', instructionTa: 'சட்டப் பள்ளி வளாகத்திற்குத் திரும்பவும்' },
  { from: 'n_law', to: 'n_school', instruction: 'Walk south to Rathinam International Public School', instructionTa: 'தெற்கே இன்டர்நேஷனல் பப்ளிக் பள்ளிக்குச் செல்லவும்' },

  // North Grand Hall, Bus Parking & Liora Hostels (stays east of railway tracks)
  { from: 'n_global_univ', to: 'n_north_jct', instruction: 'Head northwest past the residential layout', instructionTa: 'வடமேற்கே குடியிருப்பு வழியாகச் செல்லவும்' },
  { from: 'n_college_rd_mid', to: 'n_north_jct', instruction: 'Turn north toward Rathinam Grand Hall', instructionTa: 'கிராண்ட் ஹால் நோக்கி வடக்கே திரும்பவும்' },
  { from: 'n_north_jct', to: 'n_grand_hall', instruction: 'Arrive at the Rathinam Grand Hall plaza', instructionTa: 'ரத்தினம் கிராண்ட் ஹால் வளாகத்தை அடையவும்' },
  { from: 'n_aic_raise', to: 'n_grand_hall', instruction: 'Follow the northern walkway west to Rathinam Grand Hall', instructionTa: 'வடக்குப் பாதையில் கிராண்ட் ஹால் நோக்கிச் செல்லவும்' },
  { from: 'n_grand_hall', to: 'n_bus_yard', instruction: 'Walk northwest to Bus Parking depot', instructionTa: 'பேருந்து நிறுத்துமிடத்திற்குச் செல்லவும்' },
  { from: 'n_turf', to: 'n_west_jct', instruction: 'Follow Rathinam College Rd northwest through the grid', instructionTa: 'ரத்தினம் காலேஜ் சாலையில் வடமேற்கே செல்லவும்' },
  { from: 'n_bus_yard', to: 'n_west_jct', instruction: 'Head southwest past the bus yard gate', instructionTa: 'பேருந்து நிறுத்துமிடம் வழியே தென்மேற்கே செல்லவும்' },
  { from: 'n_west_jct', to: 'n_liora', instruction: 'Continue west to Liora Girls Hostels gate', instructionTa: 'லியோரா பெண்கள் விடுதி வாயிலை அடையவும்' },
];

const NODE_BY_ID: Record<string, RouteNode> = Object.fromEntries(
  ROUTE_NODES.map((n) => [n.id, n])
);

function dist(a: RouteNode, b: RouteNode): number {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

interface AdjacencyEntry {
  to: string;
  weight: number;
  instruction?: string;
  instructionTa?: string;
}

const ADJACENCY: Record<string, AdjacencyEntry[]> = {};
for (const n of ROUTE_NODES) {
  ADJACENCY[n.id] = [];
}
for (const e of ROUTE_EDGES) {
  const fromNode = NODE_BY_ID[e.from];
  const toNode = NODE_BY_ID[e.to];
  if (!fromNode || !toNode) continue;
  const w = dist(fromNode, toNode);
  ADJACENCY[e.from].push({
    to: e.to,
    weight: w,
    instruction: e.instruction,
    instructionTa: e.instructionTa,
  });
  ADJACENCY[e.to].push({
    to: e.from,
    weight: w,
    instruction: `Walk toward ${fromNode.label || 'next junction'}`,
    instructionTa: `${fromNode.label || 'அடுத்த சந்திப்பு'} நோக்கி நடக்கவும்`,
  });
}

export function findCampusRoute(fromLocationId: string, toLocationId: string): ComputedRoute | null {
  if (fromLocationId === toLocationId) return null;
  const fromLoc = LOCATION_BY_ID[fromLocationId];
  const toLoc = LOCATION_BY_ID[toLocationId];
  if (!fromLoc || !toLoc) return null;

  const start = fromLoc.entryNodeId;
  const goal = toLoc.entryNodeId;
  if (!NODE_BY_ID[start] || !NODE_BY_ID[goal]) return null;

  const distances: Record<string, number> = {};
  const previous: Record<string, { nodeId: string; edge: AdjacencyEntry } | null> = {};
  const unvisited = new Set<string>();

  for (const node of ROUTE_NODES) {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    unvisited.add(node.id);
  }
  distances[start] = 0;

  while (unvisited.size > 0) {
    let current: string | null = null;
    let smallest = Infinity;
    for (const id of unvisited) {
      if (distances[id] < smallest) {
        smallest = distances[id];
        current = id;
      }
    }
    if (current === null || smallest === Infinity) break;
    if (current === goal) break;
    unvisited.delete(current);

    for (const neighbor of ADJACENCY[current]) {
      if (!unvisited.has(neighbor.to)) continue;
      const alt = distances[current] + neighbor.weight;
      if (alt < distances[neighbor.to]) {
        distances[neighbor.to] = alt;
        previous[neighbor.to] = { nodeId: current, edge: neighbor };
      }
    }
  }

  if (distances[goal] === Infinity) return null;

  const pathNodes: RouteNode[] = [];
  const edgeStack: AdjacencyEntry[] = [];
  let cursor: string | null = goal;
  while (cursor) {
    pathNodes.unshift(NODE_BY_ID[cursor]);
    const prev: { nodeId: string; edge: AdjacencyEntry } | null = previous[cursor];
    if (prev) {
      edgeStack.unshift(prev.edge);
      cursor = prev.nodeId;
    } else {
      cursor = null;
    }
  }

  const SCALE_FACTOR = 2.8;
  const totalDistanceMeters = Math.round(distances[goal] * SCALE_FACTOR);
  const estimatedMinutes = Math.max(1, Math.round(totalDistanceMeters / 75));

  const steps: RouteStep[] = [
    {
      nodeId: pathNodes[0].id,
      label: fromLoc.name,
      instruction: `Start at ${fromLoc.name}`,
      instructionTa: `${fromLoc.nameTa} பகுதியில் தொடங்கவும்`,
      distanceMeters: 0,
      position: [pathNodes[0].x, 0.3, pathNodes[0].z],
    },
  ];

  for (let i = 0; i < edgeStack.length; i++) {
    const target = pathNodes[i + 1];
    const edge = edgeStack[i];
    const segmentMeters = Math.round(edge.weight * SCALE_FACTOR);
    steps.push({
      nodeId: target.id,
      label: target.label || 'Walkway',
      instruction: edge.instruction || `Continue to ${target.label || 'next junction'}`,
      instructionTa: edge.instructionTa || `${target.label || 'அடுத்த சந்திப்பு'} நோக்கித் தொடரவும்`,
      distanceMeters: segmentMeters,
      position: [target.x, 0.3, target.z],
    });
  }

  return {
    fromId: fromLocationId,
    toId: toLocationId,
    pathNodes,
    totalDistanceMeters,
    estimatedMinutes,
    steps,
  };
}
