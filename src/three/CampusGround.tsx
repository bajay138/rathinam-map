import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import { LightingRig } from './Lighting';

export interface GroundSystem {
  group: THREE.Group;
  updateAnimation: (elapsed: number) => void;
  dispose: () => void;
}

interface TreePlacement {
  x: number;
  z: number;
  scale: number;
  color: number;
  isPalm?: boolean;
}

export function buildCampusGround(
  textures: ProceduralTextureSet,
  lighting: LightingRig,
  isSoftwareGl: boolean
): GroundSystem {
  const group = new THREE.Group();
  group.name = 'campus-ground';

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  const castShadow = !isSoftwareGl;
  const receiveShadow = !isSoftwareGl;

  // 1. Extending natural grass horizon plane
  const terrainGeo = track(new THREE.PlaneGeometry(1200, 1200));
  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.grass,
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = receiveShadow;
  group.add(terrain);

  // Open dry/brown ground east of NH 948 (matching Screenshot 1 bottom-right)
  const eastFieldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8b7355,
      roughness: 0.98,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  const eastField = new THREE.Mesh(track(new THREE.PlaneGeometry(110, 88)), eastFieldMat);
  eastField.rotation.x = -Math.PI / 2;
  eastField.position.set(148, 0.03, 52);
  eastField.receiveShadow = receiveShadow;
  group.add(eastField);

  // Distant soft hills blending into horizon fog
  const hillGeo = track(new THREE.ConeGeometry(90, 28, 7));
  const hillMat = track(
    new THREE.MeshStandardMaterial({ color: 0x355c47, roughness: 0.98, metalness: 0.0 })
  );
  [
    [-250, 12, -260, 2.3],
    [-40, 14, -310, 2.5],
    [180, 11, -280, 2.2],
    [320, 12, -90, 2.1],
    [-310, 10, 60, 2.0],
    [280, 9, 180, 1.9],
  ].forEach(([x, y, z, s]) => {
    const hill = new THREE.Mesh(hillGeo, hillMat);
    hill.position.set(x, y - 10, z);
    hill.scale.set(s * 1.4, s * 0.85, s);
    group.add(hill);
  });

  // Shared road & walkway materials
  const roadMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.asphalt,
      roughness: 0.86,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const dashMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  const pathMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.paver,
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );

  const addRoadSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    width = 6.5,
    dashed = true,
    mat: THREE.Material = roadMat,
    y = 0.05
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.08, len)), mat);
    mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    mesh.rotation.y = angle;
    mesh.receiveShadow = receiveShadow;
    group.add(mesh);

    if (dashed && len > 12) {
      const steps = Math.floor(len / 8);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const d = new THREE.Mesh(track(new THREE.PlaneGeometry(0.28, 3.2)), dashMat);
        d.rotation.x = -Math.PI / 2;
        d.rotation.z = -angle;
        d.position.set(x1 + dx * t, y + 0.055, z1 + dz * t);
        group.add(d);
      }
    }
  };

  // 2. Real NH 948 Main Highway (North–South along East edge x = 84)
  addRoadSegment(84, -170, 84, 160, 12, true);
  // Subtle highway shoulder median
  const median = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.7, 0.24, 330)),
    track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }))
  );
  median.position.set(84, 0.14, -5);
  group.add(median);

  // KNTDA Scheme Rd branching east from NH 948 (Screenshot 1)
  addRoadSegment(88, -28, 180, -46, 6.2, true);

  // 3. Diagonal Green Railway / Track Corridor (SW → NE cleanly west of Liora, Bus Parking & Grand Hall!)
  const railX1 = -194;
  const railZ1 = 104;
  const railX2 = -92;
  const railZ2 = -158;
  const rdx = railX2 - railX1;
  const rdz = railZ2 - railZ1;
  const railLen = Math.hypot(rdx, rdz);
  const visualRailLen = railLen + 260;
  const railAngle = Math.atan2(rdx, rdz);

  // Lush dark-green embankment strip
  const bankMat = track(
    new THREE.MeshStandardMaterial({ color: 0x244d35, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  const bank = new THREE.Mesh(track(new THREE.BoxGeometry(15, 0.22, visualRailLen)), bankMat);
  bank.position.set((railX1 + railX2) / 2, 0.08, (railZ1 + railZ2) / 2);
  bank.rotation.y = railAngle;
  group.add(bank);

  // Gravel track ballast
  const ballastMat = track(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95 })
  );
  const ballast = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.3, visualRailLen)), ballastMat);
  ballast.position.set((railX1 + railX2) / 2, 0.16, (railZ1 + railZ2) / 2);
  ballast.rotation.y = railAngle;
  group.add(ballast);

  // Twin steel rails
  const steelRailMat = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.88 })
  );
  const railGroup = new THREE.Group();
  railGroup.position.set((railX1 + railX2) / 2, 0.34, (railZ1 + railZ2) / 2);
  railGroup.rotation.y = railAngle;
  [-1.0, 1.0].forEach((offset) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.18, visualRailLen)), steelRailMat);
    rail.position.x = offset;
    railGroup.add(rail);
  });

  // Instanced wooden railway sleepers along the entire corridor
  const sleeperCount = Math.floor(visualRailLen / 2.8);
  const sleeperGeo = track(new THREE.BoxGeometry(2.9, 0.12, 0.38));
  const sleeperMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4b3b2f, roughness: 0.94, metalness: 0.02 })
  );
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const _sDummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    const zPos = -visualRailLen / 2 + (i + 0.5) * (visualRailLen / sleeperCount);
    _sDummy.position.set(0, -0.05, zPos);
    _sDummy.updateMatrix();
    sleepers.setMatrixAt(i, _sDummy.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  railGroup.add(sleepers);

  // 3b. Animated Express Train running on the diagonal railway track (child of railGroup for exact rail alignment)
  const trainGroup = new THREE.Group();
  trainGroup.name = 'campus-express-train';

  const locoBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.34, metalness: 0.35 })
  );
  const locoRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.25 })
  );
  const coachBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.36, metalness: 0.28 })
  );
  const coachStripeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.2 })
  );
  const trainRoofMat = track(
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55, metalness: 0.45 })
  );
  const bogieMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.5 })
  );
  const trainWheelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.85 })
  );
  const trainWinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfde68a,
      emissiveIntensity: 0.28,
      roughness: 0.15,
      metalness: 0.7,
    })
  );
  lighting.lampMaterials.push(trainWinMat);

  const headlightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef9c3,
      emissiveIntensity: 1.6,
      roughness: 0.1,
    })
  );
  lighting.lampMaterials.push(headlightMat);

  const tailLightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    })
  );

  const trainWheelGeo = track(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 12));
  const bogieGeo = track(new THREE.BoxGeometry(2.35, 0.45, 2.8));
  const couplerGeo = track(new THREE.BoxGeometry(0.45, 0.25, 1.4));
  const roofUnitGeo = track(new THREE.BoxGeometry(1.5, 0.35, 1.8));
  const coachWinGeo = track(new THREE.BoxGeometry(2.68, 0.78, 1.25));
  const pantoGeo = track(new THREE.BoxGeometry(1.4, 0.08, 0.9));
  const pantoArmGeo = track(new THREE.BoxGeometry(0.08, 0.85, 0.08));

  const addBogie = (parent: THREE.Group, zOffset: number) => {
    const bogie = new THREE.Mesh(bogieGeo, bogieMat);
    bogie.position.set(0, 0.68, zOffset);
    parent.add(bogie);
    [-0.92, 0.92].forEach((wz) => {
      [-1.0, 1.0].forEach((wx) => {
        const w = new THREE.Mesh(trainWheelGeo, trainWheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.51, zOffset + wz);
        parent.add(w);
      });
    });
  };

  // Locomotive (front at +Z)
  const locoLen = 11.4;
  const loco = new THREE.Group();
  const locoBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.72, 2.9, locoLen)), locoBodyMat);
  locoBody.position.set(0, 2.35, 0);
  locoBody.castShadow = castShadow;
  loco.add(locoBody);

  const locoStripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.78, 0.58, locoLen + 0.06)), locoRedMat);
  locoStripe.position.set(0, 1.65, 0);
  loco.add(locoStripe);

  const locoNose = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 2.35, 1.2)), locoRedMat);
  locoNose.position.set(0, 2.1, locoLen / 2 + 0.4);
  locoNose.castShadow = castShadow;
  loco.add(locoNose);

  const locoRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 0.35, locoLen - 0.3)), trainRoofMat);
  locoRoof.position.set(0, 3.92, 0);
  loco.add(locoRoof);

  // Cab windshield
  const windshield = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.85, 0.16)), trainWinMat);
  windshield.position.set(0, 3.1, locoLen / 2 + 0.02);
  loco.add(windshield);

  // Side cab windows
  const sideCabWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.78, 0.72, 2.2)), trainWinMat);
  sideCabWin.position.set(0, 3.05, locoLen / 2 - 2.2);
  loco.add(sideCabWin);

  // Pantograph on roof
  const panto = new THREE.Group();
  panto.position.set(0, 4.1, -1.8);
  const armL = new THREE.Mesh(pantoArmGeo, trainRoofMat);
  armL.position.set(-0.45, 0.38, 0);
  armL.rotation.x = 0.4;
  const armR = new THREE.Mesh(pantoArmGeo, trainRoofMat);
  armR.position.set(0.45, 0.38, 0);
  armR.rotation.x = 0.4;
  const topBar = new THREE.Mesh(pantoGeo, trainRoofMat);
  topBar.position.set(0, 0.78, 0.15);
  panto.add(armL, armR, topBar);
  loco.add(panto);

  // Front headlights (upper & lower)
  const topHeadlight = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.32, 0.14)), headlightMat);
  topHeadlight.position.set(0, 3.55, locoLen / 2 + 0.05);
  const lowHeadlight = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.3, 0.14)), headlightMat);
  lowHeadlight.position.set(0, 2.05, locoLen / 2 + 1.02);
  loco.add(topHeadlight, lowHeadlight);

  if (!isSoftwareGl) {
    const trainBeam = new THREE.PointLight(0xfef9c3, 18, 34, 1.6);
    trainBeam.position.set(0, 2.4, locoLen / 2 + 2.6);
    loco.add(trainBeam);
  }

  addBogie(loco, 3.3);
  addBogie(loco, -3.3);
  trainGroup.add(loco);

  // 5 Passenger Coaches trailing behind the locomotive
  const coachCount = 5;
  const coachLen = 10.6;
  const coachGap = 1.2;
  const coachBodyGeo = track(new THREE.BoxGeometry(2.62, 2.7, coachLen));
  const coachStripeGeo = track(new THREE.BoxGeometry(2.66, 0.42, coachLen + 0.02));
  const coachRoofGeo = track(new THREE.BoxGeometry(2.42, 0.34, coachLen - 0.15));

  for (let i = 0; i < coachCount; i++) {
    const coachZ = -(locoLen / 2 + coachGap + coachLen / 2) - i * (coachLen + coachGap);
    const coach = new THREE.Group();
    coach.position.set(0, 0, coachZ);

    const body = new THREE.Mesh(coachBodyGeo, coachBodyMat);
    body.position.set(0, 2.25, 0);
    body.castShadow = castShadow;
    coach.add(body);

    const stripeBand = new THREE.Mesh(coachStripeGeo, coachStripeMat);
    stripeBand.position.set(0, 1.55, 0);
    coach.add(stripeBand);

    const roof = new THREE.Mesh(coachRoofGeo, trainRoofMat);
    roof.position.set(0, 3.72, 0);
    coach.add(roof);

    // Roof AC pods
    [-2.8, 2.8].forEach((rz) => {
      const pod = new THREE.Mesh(roofUnitGeo, trainRoofMat);
      pod.position.set(0, 3.96, rz);
      coach.add(pod);
    });

    // Side passenger windows
    for (let w = -2; w <= 2; w++) {
      const win = new THREE.Mesh(coachWinGeo, trainWinMat);
      win.position.set(0, 2.55, w * 1.9);
      coach.add(win);
    }

    // Coupler connecting to car ahead
    const coupler = new THREE.Mesh(couplerGeo, bogieMat);
    coupler.position.set(0, 1.2, coachLen / 2 + coachGap / 2);
    coach.add(coupler);

    // Rear red tail lights on the final coach
    if (i === coachCount - 1) {
      [-0.85, 0.85].forEach((tx) => {
        const tl = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.28, 0.14)), tailLightMat);
        tl.position.set(tx, 1.65, -coachLen / 2 - 0.04);
        coach.add(tl);
      });
    }

    addBogie(coach, 3.2);
    addBogie(coach, -3.2);
    trainGroup.add(coach);
  }

  // Slight elevation so wheel bottoms kiss the top of the steel rails (+0.09)
  trainGroup.position.set(0, 0, 0);
  railGroup.add(trainGroup);
  group.add(railGroup);

  // 4. Internal Campus Road Network (matching NH 948 entry + Rathinam College Rd + Tech Park!)
  // Entry road from NH 948 west into Central Plaza Circle
  addRoadSegment(82, -4, 22, -6, 8.2, true);
  // Circle ring road around Central Plaza
  const ringRoad = new THREE.Mesh(track(new THREE.RingGeometry(10.5, 15.2, 48)), roadMat);
  ringRoad.rotation.x = -Math.PI / 2;
  ringRoad.position.set(22, 0.055, -6);
  ringRoad.receiveShadow = receiveShadow;
  group.add(ringRoad);

  // Rathinam College Rd (East–West curving northwest toward Grand Hall & Liora Hostels)
  addRoadSegment(12, -6, -24, -4, 6.4, true);
  addRoadSegment(-24, -4, -72, -42, 6.0, false);
  addRoadSegment(-72, -42, -104, -56, 5.6, false);
  // Road past Rathinam Grand Hall connecting north-east toward Bus Yard & AIC RAISE
  addRoadSegment(-72, -42, -24, -60, 5.6, false);
  addRoadSegment(-24, -60, -54, -78, 5.8, false);
  addRoadSegment(-24, -60, -8, -42, 5.6, false);
  addRoadSegment(-8, -42, 12, -24, 5.6, false);
  // Tech Park & AIC RAISE East Innovation Spine
  addRoadSegment(46, -22, 48, -56, 6.0, false);
  addRoadSegment(48, -50, 14, -54, 5.4, false);
  addRoadSegment(14, -54, -18, -60, 5.2, false);
  addRoadSegment(14, -34, 14, -54, 4.4, false, pathMat, 0.06);

  // Internal north-south & southwest academic lanes (Nursing + Campus Parking)
  addRoadSegment(46, -22, 44, 50, 5.6, false);
  addRoadSegment(44, 22, 64, 26, 4.8, false);
  addRoadSegment(68, -4, 64, 26, 4.6, false);
  addRoadSegment(24, 24, 22, -6, 4.4, false, pathMat, 0.06);
  addRoadSegment(44, 4, 24, 24, 4.0, false, pathMat, 0.06);
  addRoadSegment(24, 24, 44, 42, 4.0, false, pathMat, 0.06);
  addRoadSegment(-24, -4, -22, 18, 4.4, false, pathMat, 0.06);
  addRoadSegment(-22, 18, -34, 42, 5.0, false);
  addRoadSegment(-34, 42, -52, 50, 4.6, false);
  addRoadSegment(-46, 48, -48, 72, 4.4, false);
  addRoadSegment(0, 22, -34, 42, 3.8, false, pathMat, 0.06);

  // 5. Low-rise residential neighborhood grid context (between Liora Hostel & Grand Hall as seen in Screenshot 2)
  const houseColors = [0xdbe3ea, 0xcbd5e1, 0xe2d8cc, 0xcfd8cf, 0xd6cfc8];
  const roofMat = track(
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.1 })
  );
  const housePositions: Array<[number, number, number, number, number]> = [
    [-76, -58, 5.5, 4.2, 5.0],
    [-64, -56, 6.0, 5.4, 4.8],
    [-54, -52, 5.2, 3.8, 5.2],
    [-44, -50, 5.8, 4.6, 5.0],
    [-66, -44, 5.0, 4.0, 4.6],
    [-56, -40, 5.4, 4.8, 4.8],
    [-46, -38, 5.2, 4.2, 4.5],
    [-36, -38, 5.6, 4.5, 4.8],
    [-58, -28, 5.4, 4.0, 4.6],
    [-48, -26, 5.2, 3.8, 4.8],
    [-38, -26, 5.8, 4.6, 4.6],
    [-44, -14, 5.2, 4.2, 4.6],
    [-34, -16, 5.0, 3.8, 4.4],
    // Subtle east side residential blocks past NH 948
    [106, -24, 6.5, 5.0, 6.0],
    [118, -20, 6.2, 4.4, 5.5],
    [108, -8, 6.0, 5.2, 6.0],
    [122, -6, 6.8, 4.2, 5.2],
    [106, 6, 5.8, 4.8, 5.6],
    [134, -16, 6.2, 4.6, 5.8],
  ];
  housePositions.forEach(([x, z, w, h, d], idx) => {
    const mat = track(
      new THREE.MeshStandardMaterial({
        color: houseColors[idx % houseColors.length],
        roughness: 0.88,
        metalness: 0.02,
      })
    );
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    body.position.set(x, h / 2, z);
    body.castShadow = castShadow;
    body.receiveShadow = receiveShadow;
    group.add(body);
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.3, 0.35, d + 0.3)), roofMat);
    cap.position.set(x, h + 0.15, z);
    group.add(cap);
  });

  // 6. Instanced Trees & Palms lining the diagonal railway corridor, sports edge & NH 948
  const treePlacements: TreePlacement[] = [];

  // Lush tree buffer flanking the entire diagonal railway corridor!
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const rx = railX1 + rdx * t;
    const rz = railZ1 + rdz * t;
    // Offset perpendicular on both sides
    const px = Math.cos(railAngle);
    const pz = -Math.sin(railAngle);
    treePlacements.push({
      x: rx + px * 9.5,
      z: rz + pz * 9.5,
      scale: 1.0 + (i % 3) * 0.18,
      color: i % 2 === 0 ? 0x2a6d40 : 0x388652,
    });
    treePlacements.push({
      x: rx - px * 9.5,
      z: rz - pz * 9.5,
      scale: 1.05 + ((i + 1) % 3) * 0.16,
      color: i % 2 === 0 ? 0x2d7444 : 0x3f915a,
    });
  }

  // NH 948 palms near entrance
  [
    [74, -10],
    [74, 2],
    [60, -10],
    [60, 2],
    [38, -10],
    [38, 2],
  ].forEach(([x, z], i) => {
    treePlacements.push({ x, z, scale: 0.95 + (i % 2) * 0.12, color: 0x2f855a, isPalm: true });
  });

  // Trees around Sports Ground, School of Law, Grand Hall & Turf Court
  [
    [-18, 34, 1.1, 0x34824c],
    [-18, 52, 1.2, 0x2d7443],
    [19, 44, 1.0, 0x3f9659],
    [19, 60, 1.15, 0x2f7c47],
    [-42, 32, 1.05, 0x378a52],
    [-38, 66, 1.1, 0x2c6e42],
    [-82, 58, 1.2, 0x357c4b],
    [-76, 82, 1.15, 0x2e7544],
    [-6, -68, 1.2, 0x398c53],
    [-44, -68, 1.0, 0x459a5d],
    [2, -52, 1.1, 0x2f7a46],
    [34, -42, 1.15, 0x3a8f54],
    [62, -40, 1.1, 0x2c6e42],
    [62, 26, 1.2, 0x388851],
    [46, 36, 1.15, 0x2e7a46],
    [-10, 6, 0.9, 0xd46a87], // subtle blossom accent near Chill Yard / Turf
    [12, 4, 0.95, 0x3b9154],
    [-82, -26, 1.15, 0x2f7845],
    [-112, -42, 1.2, 0x36854d],
    [-76, -86, 1.15, 0x2d7443],
  ].forEach(([x, z, s, c]) => {
    treePlacements.push({ x, z, scale: s, color: c });
  });

  const canopyTrees = treePlacements.filter((t) => !t.isPalm);
  const palmTrees = treePlacements.filter((t) => t.isPalm);

  const trunkGeo = track(new THREE.CylinderGeometry(0.28, 0.48, 3.8, 7));
  const trunkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5c4330, roughness: 0.92, metalness: 0.0 })
  );
  const foliageGeo = track(new THREE.DodecahedronGeometry(2.7, 1));
  const foliageMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0.0 })
  );

  const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, canopyTrees.length);
  const crownsInst = new THREE.InstancedMesh(foliageGeo, foliageMat, canopyTrees.length);
  trunksInst.castShadow = castShadow;
  crownsInst.castShadow = castShadow;
  crownsInst.receiveShadow = receiveShadow;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  canopyTrees.forEach((t, i) => {
    dummy.position.set(t.x, 1.9 * t.scale, t.z);
    dummy.rotation.set(0, (i * 1.17) % (Math.PI * 2), 0);
    dummy.scale.setScalar(t.scale);
    dummy.updateMatrix();
    trunksInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, 5.0 * t.scale, t.z);
    dummy.scale.set(t.scale * 1.05, t.scale * 0.92, t.scale * 1.05);
    dummy.updateMatrix();
    crownsInst.setMatrixAt(i, dummy.matrix);

    col.setHex(t.color);
    crownsInst.setColorAt(i, col);
  });
  trunksInst.instanceMatrix.needsUpdate = true;
  crownsInst.instanceMatrix.needsUpdate = true;
  if (crownsInst.instanceColor) crownsInst.instanceColor.needsUpdate = true;
  trunksInst.computeBoundingSphere();
  crownsInst.computeBoundingSphere();
  group.add(trunksInst, crownsInst);

  // Entrance Avenue Palms
  const palmGroup = new THREE.Group();
  const palmTrunkGeo = track(new THREE.CylinderGeometry(0.18, 0.34, 7.0, 6));
  const frondGeo = track(new THREE.ConeGeometry(1.1, 3.6, 4));
  const frondMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.78 })
  );
  palmTrees.forEach((p, idx) => {
    const pg = new THREE.Group();
    pg.position.set(p.x, 0, p.z);
    pg.scale.setScalar(p.scale);
    const tr = new THREE.Mesh(palmTrunkGeo, trunkMat);
    tr.position.y = 3.5;
    tr.castShadow = castShadow;
    pg.add(tr);

    const crown = new THREE.Group();
    crown.position.y = 6.9;
    crown.userData = { phase: idx * 0.9 };
    for (let f = 0; f < 6; f++) {
      const frond = new THREE.Mesh(frondGeo, frondMat);
      const a = (f / 6) * Math.PI * 2;
      frond.rotation.order = 'YXZ';
      frond.rotation.y = a;
      frond.rotation.x = Math.PI / 2.35;
      frond.position.set(Math.sin(a) * 1.35, -0.35, Math.cos(a) * 1.35);
      frond.scale.set(0.58, 1.0, 0.24);
      crown.add(frond);
    }
    pg.add(crown);
    palmGroup.add(pg);
  });
  group.add(palmGroup);

  // 7. Streetlamps along NH 948 Entrance & Rathinam College Rd
  const poleMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.75 })
  );
  const poleGeo = track(new THREE.CylinderGeometry(0.11, 0.16, 5.8, 6));
  const armGeo = track(new THREE.BoxGeometry(1.1, 0.12, 0.12));
  const bulbGeo = track(new THREE.SphereGeometry(0.28, 8, 8));
  const sharedBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff7e6,
      emissive: 0xffe0a6,
      emissiveIntensity: 0.15,
      roughness: 0.25,
    })
  );
  lighting.lampMaterials.push(sharedBulbMat);

  [
    [77, -14],
    [77, 8],
    [52, -10],
    [34, -1],
    [78, -36],
    [78, 32],
    [-20, -10],
    [-46, -24],
    [-22, -56],
    [-12, 34],
  ].forEach(([x, z], idx) => {
    const lg = new THREE.Group();
    lg.position.set(x, 0, z);
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 2.9;
    const arm = new THREE.Mesh(armGeo, poleMat);
    arm.position.set(0.45, 5.75, 0);
    const bulb = new THREE.Mesh(bulbGeo, sharedBulbMat);
    bulb.position.set(0.9, 5.65, 0);
    lg.add(pole, arm, bulb);
    if (idx < 5 && !isSoftwareGl) {
      const pl = new THREE.PointLight(0xffcf7a, 0, 26, 1.8);
      pl.position.set(0.9, 5.4, 0);
      lg.add(pl);
      lighting.lampLights.push(pl);
    }
    group.add(lg);
  });

  // 8. Iconic Yellow Rathinam College Bus cruising along NH 948!
  const bus = new THREE.Group();
  const yellowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.2 })
  );
  const busStripe = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 })
  );
  const busGlass = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 })
  );
  const wheelMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }));

  const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 2.3, 6.8)), yellowMat);
  chassis.position.y = 1.65;
  chassis.castShadow = castShadow;
  bus.add(chassis);

  const winBand = new THREE.Mesh(track(new THREE.BoxGeometry(2.76, 0.9, 6.0)), busGlass);
  winBand.position.y = 2.05;
  bus.add(winBand);

  const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.78, 0.28, 6.85)), busStripe);
  stripe.position.y = 1.05;
  bus.add(stripe);

  const wheelGeo = track(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 10));
  [
    [-1.3, 0.45, 2.1],
    [1.3, 0.45, 2.1],
    [-1.3, 0.45, -2.1],
    [1.3, 0.45, -2.1],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    bus.add(w);
  });
  group.add(bus);

  const updateAnimation = (elapsed: number) => {
    // Express train gliding steadily SW → NE along the railway corridor (starts beside Liora / Grand Hall)
    const trainSpan = visualRailLen - 40;
    const trainPos = ((elapsed * 22 + trainSpan * 0.54) % trainSpan) - visualRailLen / 2 + 52;
    trainGroup.position.z = trainPos;

    // Yellow college bus gliding steadily north-south along NH 948 highway
    const cycle = (elapsed * 11) % 280;
    bus.position.set(80.8, 0.08, 130 - cycle);
    bus.rotation.y = Math.PI;

    // Gentle wind sway on palms
    palmGroup.children.forEach((pg) => {
      const crown = pg.children[1];
      if (crown) {
        const phase = crown.userData.phase ?? 0;
        crown.rotation.z = Math.sin(elapsed * 1.1 + phase) * 0.045;
      }
    });
  };

  return {
    group,
    updateAnimation,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
