import * as THREE from 'three';
import { CAMPUS_LOCATIONS } from '../data/campusLocations';
import { CampusLocation } from '../types/campus';
import { createBuildingLabelSprite, ProceduralTextureSet } from './textures';

export interface BuildingEntry {
  location: CampusLocation;
  root: THREE.Group;
  placeholderGroup: THREE.Group;
  customModelGroup: THREE.Group | null;
  labelSprite: THREE.Sprite;
  haloMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
  baseAccentMaterials: THREE.MeshStandardMaterial[];
  updateHighlight: (selected: boolean, hovered: boolean) => void;
  updateLabel: (selected: boolean) => void;
  dispose: () => void;
}

export interface BuildingsSystem {
  group: THREE.Group;
  entries: Map<string, BuildingEntry>;
  hitMeshes: THREE.Object3D[];
  updateNightMode: (isNight: boolean) => void;
  setLabelsVisible: (visible: boolean) => void;
  updateAnimation: (elapsed: number) => void;
  dispose: () => void;
}

function createHitBox(loc: CampusLocation): THREE.Mesh {
  const geo = new THREE.BoxGeometry(
    loc.bounds.width + 1.5,
    loc.bounds.height + 2.5,
    loc.bounds.depth + 1.5
  );
  const mat = new THREE.MeshBasicMaterial({ visible: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = (loc.bounds.height + 2.5) / 2;
  mesh.userData = { locationId: loc.id };
  return mesh;
}

function createHaloRing(loc: CampusLocation): THREE.Mesh {
  const radius = Math.max(loc.bounds.width, loc.bounds.depth) * 0.62;
  const geo = new THREE.RingGeometry(radius - 0.9, radius, 48);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.22;
  return mesh;
}

export function buildCampusBuildings(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): BuildingsSystem {
  const group = new THREE.Group();
  group.name = 'campus-buildings';

  const entries = new Map<string, BuildingEntry>();
  const hitMeshes: THREE.Object3D[] = [];
  const windowMaterials: THREE.MeshStandardMaterial[] = [];
  const animatedFountains: THREE.Object3D[] = [];
  const allDisposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    allDisposables.push(item);
    return item;
  };

  // Calibrated PBR architectural materials
  const whiteConcrete = track(
    new THREE.MeshStandardMaterial({
      map: textures.concrete,
      color: 0xe6edf4,
      roughness: 0.78,
      metalness: 0.04,
    })
  );
  const warmStone = track(
    new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.84, metalness: 0.02 })
  );
  const slateTrim = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.6 })
  );
  const silverRoof = track(
    new THREE.MeshStandardMaterial({ color: 0xb6c2cf, roughness: 0.34, metalness: 0.68 })
  );
  const brushedSteel = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.82 })
  );
  const brickWarm = track(
    new THREE.MeshStandardMaterial({ color: 0x9f5c3e, roughness: 0.86, metalness: 0.02 })
  );
  const timberMat = track(
    new THREE.MeshStandardMaterial({ color: 0x8b5a36, roughness: 0.82, metalness: 0.04 })
  );
  const redRoof = track(
    new THREE.MeshStandardMaterial({ color: 0xb93838, roughness: 0.72, metalness: 0.08 })
  );
  const sandyLot = track(
    new THREE.MeshStandardMaterial({ color: 0xaa926c, roughness: 0.96, metalness: 0.0 })
  );
  const solarMat = track(
    new THREE.MeshStandardMaterial({ map: textures.solar, roughness: 0.22, metalness: 0.72 })
  );
  const busYellow = track(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.18 })
  );
  const doorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.65 })
  );
  const cyanGlass = track(
    new THREE.MeshStandardMaterial({
      map: textures.windowDark,
      emissiveMap: textures.windowLight,
      emissive: new THREE.Color(0xffdfa0),
      emissiveIntensity: 0.08,
      roughness: 0.14,
      metalness: 0.78,
    })
  );
  const tealGlass = track(
    new THREE.MeshStandardMaterial({
      map: textures.windowDark,
      color: 0x7dd3fc,
      emissiveMap: textures.windowLight,
      emissive: new THREE.Color(0x99f6e4),
      emissiveIntensity: 0.1,
      roughness: 0.12,
      metalness: 0.75,
    })
  );
  const warmLobbyGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0xffc978,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.55,
      transparent: true,
      opacity: 0.86,
    })
  );
  const turfGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e8f58,
      roughness: 0.86,
      metalness: 0.0,
    })
  );
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.08,
      metalness: 0.35,
      transparent: true,
      opacity: 0.84,
    })
  );

  windowMaterials.push(cyanGlass, tealGlass, warmLobbyGlass);

  const castShadow = !isSoftwareGl;
  const receiveShadow = !isSoftwareGl;

  const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = h / 2, z = 0) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    return m;
  };

  for (const loc of CAMPUS_LOCATIONS) {
    const root = new THREE.Group();
    root.name = `building-${loc.id}`;
    root.position.set(loc.position[0], loc.position[1], loc.position[2]);
    if (loc.rotationY) root.rotation.y = loc.rotationY;

    const placeholder = new THREE.Group();
    const accentMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(loc.accentColor),
        emissive: new THREE.Color(loc.accentColor),
        emissiveIntensity: 0.3,
        roughness: 0.3,
        metalness: 0.5,
      })
    );
    const localAccents = [accentMat];

    switch (loc.id) {
      case 'main-entrance': {
        placeholder.add(box(22, 0.25, 9, slateTrim, 0, 0.125, 0));
        placeholder.add(box(2.6, 8.2, 3.0, whiteConcrete, -7.2, 4.1, 0));
        placeholder.add(box(2.6, 8.2, 3.0, whiteConcrete, 7.2, 4.1, 0));
        placeholder.add(box(20, 1.25, 4.6, slateTrim, 0, 8.5, 0));
        placeholder.add(box(18, 0.32, 4.8, accentMat, 0, 9.25, 0));
        placeholder.add(box(4.0, 2.8, 3.2, whiteConcrete, -9.8, 1.4, -1.2));
        placeholder.add(box(2.0, 1.2, 0.15, warmLobbyGlass, -9.0, 1.6, 0.4));
        // Highway bus stop shelter
        placeholder.add(box(5.6, 0.3, 2.4, slateTrim, 8.8, 3.1, 3.6));
        placeholder.add(box(0.25, 3.0, 0.25, brushedSteel, 6.4, 1.5, 3.6));
        placeholder.add(box(0.25, 3.0, 0.25, brushedSteel, 11.2, 1.5, 3.6));
        break;
      }

      case 'global-university': {
        // Flagship multi-wing Rathinam Global University complex
        placeholder.add(box(33, 0.7, 21, slateTrim, 0, 0.35, 0));
        // Main north spine + south atrium
        placeholder.add(box(28, 15.2, 11, whiteConcrete, 0, 8.0, -3.5));
        placeholder.add(box(26, 11.8, 11.4, cyanGlass, 0, 8.2, -3.5));
        // Projecting east & west wings framing central entry court
        placeholder.add(box(9.5, 13.8, 11, whiteConcrete, -10.5, 7.3, 3.5));
        placeholder.add(box(9.5, 13.8, 11, whiteConcrete, 10.5, 7.3, 3.5));
        placeholder.add(box(7.8, 10.6, 11.3, tealGlass, -10.5, 7.4, 3.5));
        placeholder.add(box(7.8, 10.6, 11.3, tealGlass, 10.5, 7.4, 3.5));
        // Sun-breaker fins along front
        for (let fx = -6; fx <= 6; fx += 3) {
          placeholder.add(box(0.4, 14.5, 1.2, whiteConcrete, fx, 7.8, 2.4));
        }
        // Rooftop silver atrium skylight + crown glow
        placeholder.add(box(12, 2.1, 6.5, silverRoof, 0, 16.6, -3.5));
        placeholder.add(box(29, 0.32, 11.6, accentMat, 0, 15.8, -3.5));
        placeholder.add(box(5.0, 3.4, 0.4, doorMat, 0, 2.2, 2.1));
        break;
      }

      case 'rathinam-college': {
        placeholder.add(box(25, 0.6, 19, slateTrim, 0, 0.3, 0));
        placeholder.add(box(22, 12.6, 14.5, whiteConcrete, 0, 6.8, 0));
        placeholder.add(box(22.3, 9.6, 11.0, cyanGlass, 0, 7.0, 0));
        [3.8, 7.2, 10.6].forEach((fy) => {
          placeholder.add(box(23.0, 0.55, 15.2, whiteConcrete, 0, fy, 0));
        });
        // Portico facing Chill Yard / NH 948 entrance
        placeholder.add(box(10, 0.8, 4.6, slateTrim, 0, 4.8, 8.6));
        placeholder.add(box(0.45, 4.4, 0.45, brushedSteel, -4.0, 2.4, 10.4));
        placeholder.add(box(0.45, 4.4, 0.45, brushedSteel, 4.0, 2.4, 10.4));
        placeholder.add(box(4.8, 3.3, 0.4, doorMat, 0, 2.2, 7.4));
        placeholder.add(box(22.6, 0.3, 15.0, accentMat, 0, 13.4, 0));
        break;
      }

      case 'physiotherapy': {
        // Courtyard-style building seen east of the main sports field
        placeholder.add(box(29, 0.5, 19, warmStone, 0, 0.25, 0));
        // Outer U/H wings with green inner courtyard
        placeholder.add(box(26, 9.6, 5.5, whiteConcrete, 0, 5.0, -5.8));
        placeholder.add(box(26, 9.6, 5.5, whiteConcrete, 0, 5.0, 5.8));
        placeholder.add(box(6.2, 9.6, 17, whiteConcrete, -10.2, 5.0, 0));
        placeholder.add(box(6.2, 9.6, 17, whiteConcrete, 10.2, 5.0, 0));
        // Window bands
        placeholder.add(box(24, 6.2, 5.8, tealGlass, 0, 5.2, -5.8));
        placeholder.add(box(24, 6.2, 5.8, tealGlass, 0, 5.2, 5.8));
        // Inner green landscaped courtyard
        placeholder.add(box(14, 0.56, 6.2, turfGreen, 0, 0.28, 0));
        placeholder.add(box(26.4, 0.28, 17.4, accentMat, 0, 10.0, 0));
        placeholder.add(box(4.2, 3.2, 0.4, doorMat, 0, 2.1, 8.7));
        break;
      }

      case 'school-of-law': {
        // Angled wing along diagonal railway corridor topped with solar panels!
        placeholder.add(box(27, 0.5, 15, slateTrim, 0, 0.25, 0));
        placeholder.add(box(24, 9.8, 11.5, whiteConcrete, 0, 5.2, 0));
        placeholder.add(box(24.3, 6.4, 8.2, cyanGlass, 0, 5.4, 0));
        // Iconic dense rooftop solar arrays visible in Screenshot 1
        [-7.5, -2.5, 2.5, 7.5].forEach((sx) => {
          const panel = box(4.2, 0.28, 8.6, solarMat, sx, 10.7, 0);
          panel.rotation.x = 0.16;
          placeholder.add(panel);
        });
        placeholder.add(box(24.6, 0.28, 12.0, accentMat, 0, 10.2, 0));
        placeholder.add(box(4.6, 3.2, 0.4, doorMat, 0, 2.1, 5.9));
        break;
      }

      case 'international-school': {
        // Long horizontal east-west building at bottom-left of Screenshot 1
        placeholder.add(box(43, 0.5, 14, warmStone, 0, 0.25, 0));
        placeholder.add(box(40, 8.8, 10.2, whiteConcrete, 0, 4.7, 0));
        placeholder.add(box(40.3, 5.6, 7.2, tealGlass, 0, 4.8, 0));
        // Twin entry porticos
        [-11, 11].forEach((ex) => {
          placeholder.add(box(5.4, 0.65, 3.6, slateTrim, ex, 4.0, 6.2));
          placeholder.add(box(3.4, 3.2, 0.35, doorMat, ex, 2.1, 5.2));
        });
        placeholder.add(box(40.4, 0.28, 10.6, accentMat, 0, 9.3, 0));
        break;
      }

      case 'grand-hall': {
        // Expansive iconic silver-roofed Rathinam Grand Hall with warm brick flank wings (Screenshot 2)
        placeholder.add(box(36, 0.5, 30, warmStone, 0, 0.25, 0));
        // Massive central steel-gray pitched/flat hall
        placeholder.add(box(20, 10.6, 22, whiteConcrete, 2, 5.6, 0));
        placeholder.add(box(21.5, 1.1, 23.6, silverRoof, 2, 11.4, 0));
        // Brick/terracotta west flanking courtyard wings
        placeholder.add(box(7.8, 6.8, 8.5, brickWarm, -11.5, 3.6, -7.2));
        placeholder.add(box(7.8, 6.8, 8.5, brickWarm, -11.5, 3.6, 7.2));
        // South glazed pre-function lobby
        placeholder.add(box(17, 6.6, 3.6, warmLobbyGlass, 2, 3.6, 12.2));
        placeholder.add(box(21.8, 0.32, 0.45, accentMat, 2, 12.1, 11.8));
        // Wide paved event parking apron on south side
        placeholder.add(box(24, 0.14, 7.5, slateTrim, 2, 0.07, 17.5));
        break;
      }

      case 'tech-park': {
        // Contemporary 6-floor dark glass curtain-wall IT park tower with rooftop fins
        placeholder.add(box(29, 0.7, 21, slateTrim, 0, 0.35, 0));
        placeholder.add(box(25, 20.5, 16, cyanGlass, 0, 10.6, 0));
        // Sleek dark metallic floor bands
        for (let fy = 3.8; fy <= 20.2; fy += 3.3) {
          placeholder.add(box(25.8, 0.45, 16.8, slateTrim, 0, fy, 0));
        }
        // Contrasting brushed steel corner mullions & vertical crown blade
        [-12.6, 12.6].forEach((mx) => {
          placeholder.add(box(0.8, 21.4, 16.6, brushedSteel, mx, 11.0, 0));
        });
        placeholder.add(box(12, 2.8, 8, slateTrim, -4, 22.2, -1.5));
        placeholder.add(box(25.8, 0.4, 17.0, accentMat, 0, 21.2, 0));
        // Glazed corporate entry lobby overhang
        placeholder.add(box(11, 0.7, 5.2, brushedSteel, 0, 4.8, 9.6));
        placeholder.add(box(6.4, 4.0, 0.4, doorMat, 0, 2.4, 8.2));
        break;
      }

      case 'aic-raise': {
        // Stepped modern startup incubator hub with cyan glass atrium
        placeholder.add(box(23, 0.55, 17, slateTrim, 0, 0.275, 0));
        placeholder.add(box(20, 8.8, 13, whiteConcrete, -0.5, 4.7, 0));
        placeholder.add(box(12.5, 12.6, 11.2, tealGlass, 3.2, 6.6, -0.5));
        // Cantilevered upper innovation box
        placeholder.add(box(14.5, 0.6, 12.6, slateTrim, 3.2, 13.1, -0.5));
        placeholder.add(box(14.8, 0.28, 0.4, accentMat, 3.2, 13.5, 5.7));
        // Outdoor startup collaboration terrace & canopy
        placeholder.add(box(7.8, 0.35, 6.2, timberMat, -6.2, 9.2, 1.5));
        placeholder.add(box(4.4, 3.4, 0.4, doorMat, -4.5, 2.1, 6.7));
        break;
      }

      case 'nursing': {
        // Health sciences courtyard wing along SE corridor
        placeholder.add(box(25, 0.5, 19, warmStone, 0, 0.25, 0));
        placeholder.add(box(22, 11.2, 5.8, whiteConcrete, 0, 5.9, -5.2));
        placeholder.add(box(22, 11.2, 5.8, whiteConcrete, 0, 5.9, 5.2));
        placeholder.add(box(6.0, 11.2, 15.6, whiteConcrete, -8.2, 5.9, 0));
        placeholder.add(box(6.0, 11.2, 15.6, whiteConcrete, 8.2, 5.9, 0));
        placeholder.add(box(20.4, 7.6, 6.1, cyanGlass, 0, 6.1, -5.2));
        placeholder.add(box(20.4, 7.6, 6.1, cyanGlass, 0, 6.1, 5.2));
        placeholder.add(box(10.6, 0.56, 5.2, turfGreen, 0, 0.28, 0));
        placeholder.add(box(22.6, 0.28, 16.4, accentMat, 0, 11.7, 0));
        placeholder.add(box(4.4, 3.3, 0.4, doorMat, 0, 2.1, 8.2));
        break;
      }

      case 'campus-parking': {
        // Marked car bays with stylized canopy & parked cars
        placeholder.add(box(20, 0.16, 16, slateTrim, 0, 0.08, 0));
        // Painted white parking lines
        const pLine = track(new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
        for (let lx = -7.5; lx <= 7.5; lx += 3.0) {
          placeholder.add(box(0.14, 0.04, 4.6, pLine, lx, 0.18, -4.4));
          placeholder.add(box(0.14, 0.04, 4.6, pLine, lx, 0.18, 4.4));
        }
        // Lightweight solar shade canopy
        placeholder.add(box(16, 0.24, 5.4, solarMat, 0, 3.4, -4.4));
        [-6, 0, 6].forEach((px) => {
          placeholder.add(box(0.24, 3.3, 0.24, brushedSteel, px, 1.7, -4.4));
        });
        // Stylized parked cars
        const carCols = [0x38bdf8, 0xe2e8f0, 0x0f766e, 0xf59e0b, 0x64748b];
        [
          [-6.0, -4.4],
          [0.0, -4.4],
          [6.0, -4.4],
          [-3.0, 4.4],
          [3.0, 4.4],
        ].forEach(([cx, cz], idx) => {
          const cm = track(new THREE.MeshStandardMaterial({ color: carCols[idx % carCols.length], roughness: 0.35, metalness: 0.45 }));
          placeholder.add(box(1.9, 0.72, 3.8, cm, cx, 0.56, cz));
          placeholder.add(box(1.6, 0.56, 2.0, doorMat, cx, 1.12, cz - 0.1));
        });
        placeholder.add(box(20.2, 0.18, 0.3, accentMat, 0, 0.18, 8.0));
        break;
      }

      case 'bus-parking':
      case 'bus-yard': {
        // Large sandy bus parking depot north of Grand Hall packed with YELLOW college buses!
        placeholder.add(box(36, 0.16, 20, sandyLot, 0, 0.08, 0));
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 5; col++) {
            const bx = -13 + col * 6.4;
            const bz = row === 0 ? -4.5 : 4.5;
            placeholder.add(box(2.1, 2.0, 5.2, busYellow, bx, 1.15, bz));
            placeholder.add(box(2.16, 0.65, 4.4, doorMat, bx, 1.55, bz));
          }
        }
        placeholder.add(box(36.2, 0.18, 0.35, accentMat, 0, 0.18, 10.0));
        break;
      }

      case 'liora-hostel': {
        placeholder.add(box(23, 0.45, 29, warmStone, 0, 0.225, 0));
        placeholder.add(box(10, 12.4, 24, whiteConcrete, -4.5, 6.5, 0));
        placeholder.add(box(10, 10.2, 16, whiteConcrete, 6.2, 5.4, -3.5));
        for (let fy = 3.0; fy <= 11.0; fy += 2.6) {
          placeholder.add(box(10.4, 1.2, 21.6, tealGlass, -4.5, fy, 0));
        }
        for (let fy = 3.0; fy <= 8.5; fy += 2.6) {
          placeholder.add(box(10.4, 1.2, 13.8, cyanGlass, 6.2, fy, -3.5));
        }
        placeholder.add(box(10.6, 0.28, 24.4, accentMat, -4.5, 12.9, 0));
        placeholder.add(box(4.4, 3.0, 0.35, doorMat, 4.2, 1.9, 4.6));
        break;
      }

      case 'sports-ground': {
        const fieldGeo = track(new THREE.PlaneGeometry(31, 48));
        const fieldMat = track(
          new THREE.MeshStandardMaterial({
            map: textures.sportsField,
            roughness: 0.9,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          })
        );
        const field = new THREE.Mesh(fieldGeo, fieldMat);
        field.rotation.x = -Math.PI / 2;
        field.position.y = 0.14;
        field.receiveShadow = receiveShadow;
        placeholder.add(field);

        const lampHeadMat = track(
          new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            emissive: 0xe0f2fe,
            emissiveIntensity: 0.85,
          })
        );
        [
          [-16, -24],
          [16, -24],
          [-16, 24],
          [16, 24],
        ].forEach(([fx, fz]) => {
          const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.38, 11.5, 8)), brushedSteel);
          mast.position.set(fx, 5.75, fz);
          placeholder.add(mast);
          placeholder.add(box(2.4, 0.9, 0.6, lampHeadMat, fx, 11.6, fz));
        });
        break;
      }

      case 'sports-turf':
      case 'turf-court': {
        placeholder.add(box(19, 0.16, 14, turfGreen, 0, 0.08, 0));
        const lineMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
        placeholder.add(box(16, 0.04, 0.25, lineMat, 0, 0.18, -5.5));
        placeholder.add(box(16, 0.04, 0.25, lineMat, 0, 0.18, 5.5));
        placeholder.add(box(0.25, 0.04, 11, lineMat, -8, 0.18, 0));
        placeholder.add(box(0.25, 0.04, 11, lineMat, 8, 0.18, 0));
        placeholder.add(box(0.25, 0.04, 11, lineMat, 0, 0.18, 0));
        placeholder.add(box(19.2, 2.2, 0.18, slateTrim, 0, 1.1, -6.9));
        placeholder.add(box(19.2, 2.2, 0.18, slateTrim, 0, 1.1, 6.9));
        placeholder.add(box(3.4, 3.0, 5.2, whiteConcrete, -10.8, 1.5, 0));
        placeholder.add(box(4.2, 0.55, 6.0, redRoof, -10.8, 3.25, 0));
        break;
      }

      case 'laboratories': {
        placeholder.add(box(27, 0.5, 17, slateTrim, 0, 0.25, 0));
        placeholder.add(box(24.5, 9.2, 14, whiteConcrete, 0, 4.9, 0));
        placeholder.add(box(24.8, 4.4, 10, cyanGlass, 0, 4.6, 0));
        for (let sx = -8; sx <= 8; sx += 5.4) {
          const ridge = box(4.6, 2.1, 13.4, slateTrim, sx, 10.2, 0);
          ridge.rotation.z = 0.26;
          placeholder.add(ridge);
        }
        placeholder.add(box(25, 0.28, 14.4, accentMat, 0, 9.6, 0));
        placeholder.add(box(4.2, 3.2, 0.4, doorMat, 0, 2.1, 7.1));
        break;
      }

      case 'chill-yard': {
        const outerPlinth = new THREE.Mesh(
          track(new THREE.CylinderGeometry(10.2, 10.6, 0.32, 42)),
          whiteConcrete
        );
        outerPlinth.position.y = 0.16;
        outerPlinth.receiveShadow = receiveShadow;
        placeholder.add(outerPlinth);

        const basinOuter = new THREE.Mesh(
          track(new THREE.CylinderGeometry(4.4, 4.7, 0.9, 28)),
          slateTrim
        );
        basinOuter.position.y = 0.72;
        placeholder.add(basinOuter);

        const waterDisc = new THREE.Mesh(
          track(new THREE.CylinderGeometry(3.9, 3.9, 0.14, 28)),
          waterMat
        );
        waterDisc.position.y = 1.15;
        placeholder.add(waterDisc);

        const fountainJet = new THREE.Mesh(
          track(new THREE.ConeGeometry(1.4, 2.0, 16, 1, true)),
          track(
            new THREE.MeshBasicMaterial({
              color: 0x67e8f9,
              transparent: true,
              opacity: 0.48,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          )
        );
        fountainJet.position.y = 2.6;
        fountainJet.rotation.x = Math.PI;
        placeholder.add(fountainJet);
        animatedFountains.push(fountainJet);

        const glowRing = new THREE.Mesh(
          track(new THREE.TorusGeometry(4.1, 0.12, 8, 42)),
          accentMat
        );
        glowRing.rotation.x = Math.PI / 2;
        glowRing.position.y = 1.2;
        placeholder.add(glowRing);

        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const bench = box(2.8, 0.5, 0.8, timberMat, Math.cos(ang) * 7.2, 0.55, Math.sin(ang) * 7.2);
          bench.rotation.y = -ang + Math.PI / 2;
          placeholder.add(bench);
        }
        break;
      }

      case 'library-cafe':
      case 'canteen': {
        placeholder.add(box(19, 0.45, 15, warmStone, 0, 0.225, 0));
        placeholder.add(box(15, 6.2, 10.5, warmLobbyGlass, 0, 3.5, -0.5));
        placeholder.add(box(16.6, 0.65, 12.2, slateTrim, 0, 6.9, -0.5));
        placeholder.add(box(16.8, 0.24, 0.4, accentMat, 0, 7.25, 5.6));
        [-5, 0, 5].forEach((tx) => {
          const umbrella = new THREE.Mesh(track(new THREE.ConeGeometry(1.7, 0.6, 8)), accentMat);
          umbrella.position.set(tx, 2.8, 5.2);
          placeholder.add(umbrella);
        });
        break;
      }
    }

    root.add(placeholder);

    const haloMesh = createHaloRing(loc);
    root.add(haloMesh);

    const hitMesh = createHitBox(loc);
    root.add(hitMesh);
    hitMeshes.push(hitMesh);

    let labelSprite = createBuildingLabelSprite(loc.shortName, loc.accentColor, false);
    labelSprite.position.set(0, loc.bounds.height + 5.2, 0);
    labelSprite.userData = { locationId: loc.id };
    root.add(labelSprite);
    hitMeshes.push(labelSprite);

    const updateHighlight = (selected: boolean, hovered: boolean) => {
      const hMat = haloMesh.material as THREE.MeshBasicMaterial;
      if (selected) {
        hMat.opacity = 0.88;
        hMat.color.setHex(0x22d3ee);
        localAccents.forEach((m) => (m.emissiveIntensity = 1.65));
      } else if (hovered) {
        hMat.opacity = 0.45;
        hMat.color.setHex(0x5eead4);
        localAccents.forEach((m) => (m.emissiveIntensity = 0.9));
      } else {
        hMat.opacity = 0;
        localAccents.forEach((m) => (m.emissiveIntensity = 0.3));
      }
    };

    const updateLabel = (selected: boolean) => {
      const prevIdx = hitMeshes.indexOf(labelSprite);
      if (prevIdx !== -1) hitMeshes.splice(prevIdx, 1);
      root.remove(labelSprite);
      (labelSprite.material as THREE.SpriteMaterial).map?.dispose();
      labelSprite.material.dispose();

      labelSprite = createBuildingLabelSprite(loc.shortName, loc.accentColor, selected);
      labelSprite.position.set(0, loc.bounds.height + (selected ? 6.2 : 5.2), 0);
      labelSprite.userData = { locationId: loc.id };
      root.add(labelSprite);
      hitMeshes.push(labelSprite);
    };

    group.add(root);

    entries.set(loc.id, {
      location: loc,
      root,
      placeholderGroup: placeholder,
      customModelGroup: null,
      labelSprite,
      haloMesh,
      hitMesh,
      baseAccentMaterials: localAccents,
      updateHighlight,
      updateLabel,
      dispose: () => {
        (haloMesh.geometry as THREE.BufferGeometry).dispose();
        (haloMesh.material as THREE.Material).dispose();
        (hitMesh.geometry as THREE.BufferGeometry).dispose();
        (hitMesh.material as THREE.Material).dispose();
        (labelSprite.material as THREE.SpriteMaterial).map?.dispose();
        labelSprite.material.dispose();
      },
    });
  }

  const updateNightMode = (isNight: boolean) => {
    windowMaterials.forEach((mat, idx) => {
      mat.emissiveIntensity = isNight ? (idx === 2 ? 1.55 : 1.15) : idx === 2 ? 0.25 : 0.08;
    });
  };

  const updateAnimation = (elapsed: number) => {
    animatedFountains.forEach((fj) => {
      fj.scale.y = 0.88 + Math.sin(elapsed * 4.5) * 0.14;
      fj.rotation.y = elapsed * 1.4;
    });
  };

  const setLabelsVisible = (visible: boolean) => {
    entries.forEach((entry) => {
      entry.labelSprite.visible = visible;
    });
  };

  return {
    group,
    entries,
    hitMeshes,
    updateNightMode,
    setLabelsVisible,
    updateAnimation,
    dispose: () => {
      entries.forEach((e) => e.dispose());
      allDisposables.forEach((d) => d.dispose());
    },
  };
}
