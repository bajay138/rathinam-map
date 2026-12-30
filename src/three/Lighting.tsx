import * as THREE from 'three';

export interface LightingRig {
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  fillLight: THREE.DirectionalLight;
  stars: THREE.Points;
  clouds: THREE.Group;
  lampMaterials: THREE.MeshStandardMaterial[];
  lampLights: THREE.PointLight[];
  updateMode: (isNight: boolean) => void;
  updateAnimation: (elapsed: number, isNight: boolean) => void;
  dispose: () => void;
}

export function createCampusLighting(
  scene: THREE.Scene,
  isSoftwareGl: boolean
): LightingRig {
  // Hemisphere fill for warm/cool outdoor atmosphere
  const hemiLight = new THREE.HemisphereLight(0xaad6ff, 0x3b4d3e, 0.85);
  hemiLight.position.set(0, 120, 0);
  scene.add(hemiLight);

  // Warm key directional sunlight (single shadow caster for clean performance)
  const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
  sunLight.position.set(95, 120, 75);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 360;
    const d = 135;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.04;
  }
  scene.add(sunLight);

  // Cool architectural rim light from opposite horizon
  const rimLight = new THREE.DirectionalLight(0x69b8ff, 0.75);
  rimLight.position.set(-100, 65, -90);
  scene.add(rimLight);

  // Soft front bounce fill
  const fillLight = new THREE.DirectionalLight(0xd9eaff, 0.4);
  fillLight.position.set(20, 40, -110);
  scene.add(fillLight);

  // Night starfield (instanced point cloud)
  const starCount = 900;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.85); // upper hemisphere
    const r = 340 + Math.random() * 120;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = Math.max(40, r * Math.cos(phi));
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xdbeafe,
    size: 1.8,
    transparent: true,
    opacity: 0.0,
    sizeAttenuation: true,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Low-poly drifting daytime clouds
  const clouds = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.72,
  });
  const puffGeo = new THREE.DodecahedronGeometry(1, 1);
  const cloudSpecs = [
    [-110, 96, -80, 1.3],
    [25, 108, -115, 1.6],
    [130, 92, -35, 1.2],
    [-85, 104, 65, 1.15],
    [90, 98, 95, 1.4],
    [0, 112, 30, 1.0],
  ];
  cloudSpecs.forEach(([x, y, z, s], idx) => {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    cg.userData = { baseX: x, speed: 1.2 + idx * 0.28 };
    const p1 = new THREE.Mesh(puffGeo, cloudMat);
    p1.scale.set(16 * s, 5.2 * s, 9 * s);
    const p2 = new THREE.Mesh(puffGeo, cloudMat);
    p2.scale.set(11 * s, 6.4 * s, 7.5 * s);
    p2.position.set(8 * s, 2.5 * s, 1.5 * s);
    const p3 = new THREE.Mesh(puffGeo, cloudMat);
    p3.scale.set(10 * s, 4.8 * s, 7 * s);
    p3.position.set(-9 * s, 1.5 * s, -1.5 * s);
    cg.add(p1, p2, p3);
    clouds.add(cg);
  });
  scene.add(clouds);

  const skyDisposables: Array<{ dispose: () => void }> = [];
  const trackSky = <T extends { dispose: () => void }>(obj: T): T => {
    skyDisposables.push(obj);
    return obj;
  };

  // Animated Flocks of Soaring Birds (2 graceful flocks circling over the campus)
  const birdsGroup = new THREE.Group();
  birdsGroup.name = 'campus-birds';
  const birdBodyMat = trackSky(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.05 })
  );
  const birdWingMat = trackSky(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.68,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const birdBodyGeo = trackSky(new THREE.ConeGeometry(0.18, 1.0, 5));
  birdBodyGeo.rotateX(Math.PI / 2);
  const wingGeo = trackSky(new THREE.BoxGeometry(1.15, 0.06, 0.42));
  wingGeo.translate(0.56, 0, 0);

  interface BirdState {
    root: THREE.Group;
    leftWing: THREE.Group;
    rightWing: THREE.Group;
    centerX: number;
    centerZ: number;
    baseY: number;
    radiusX: number;
    radiusZ: number;
    orbitSpeed: number;
    flapSpeed: number;
    phase: number;
    bobAmp: number;
  }
  const birds: BirdState[] = [];

  const flockSpecs = [
    { count: 7, cx: 4, cz: 18, baseY: 36, rx: 46, rz: 36, speed: 0.22 },
    { count: 6, cx: -28, cz: -46, baseY: 46, rx: 52, rz: 42, speed: -0.18 },
  ];

  flockSpecs.forEach((flock, fIdx) => {
    for (let i = 0; i < flock.count; i++) {
      const root = new THREE.Group();
      const body = new THREE.Mesh(birdBodyGeo, birdBodyMat);
      root.add(body);

      const leftWing = new THREE.Group();
      const lwMesh = new THREE.Mesh(wingGeo, birdWingMat);
      lwMesh.rotation.y = -0.18;
      leftWing.add(lwMesh);
      leftWing.scale.x = -1;

      const rightWing = new THREE.Group();
      const rwMesh = new THREE.Mesh(wingGeo, birdWingMat);
      rwMesh.rotation.y = -0.18;
      rightWing.add(rwMesh);

      root.add(leftWing, rightWing);
      const scale = 0.85 + (i % 3) * 0.22;
      root.scale.setScalar(scale);

      birdsGroup.add(root);
      birds.push({
        root,
        leftWing,
        rightWing,
        centerX: flock.cx + (i - flock.count / 2) * 3.2,
        centerZ: flock.cz + ((i % 2) * 2 - 1) * 4.5,
        baseY: flock.baseY + (i % 4) * 2.1,
        radiusX: flock.rx + (i % 3) * 4.5,
        radiusZ: flock.rz + (i % 2) * 5.0,
        orbitSpeed: flock.speed,
        flapSpeed: 7.2 + (i % 4) * 0.9 + fIdx * 0.5,
        phase: (i / flock.count) * Math.PI * 2 + fIdx * 1.4,
        bobAmp: 0.8 + (i % 3) * 0.35,
      });
    }
  });
  scene.add(birdsGroup);

  // Sleek Passenger Airplane cruising high over the campus with contrails & nav lights
  const airplaneGroup = new THREE.Group();
  airplaneGroup.name = 'campus-airplane';

  const fuselageMat = trackSky(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.35 })
  );
  const tailFinMat = trackSky(
    new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.32, metalness: 0.35 })
  );
  const engineMat = trackSky(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.65 })
  );
  const cockpitMat = trackSky(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 })
  );
  const contrailMat = trackSky(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  const navRedMat = trackSky(
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  const navGreenMat = trackSky(
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  const strobeMat = trackSky(
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
  );

  // Fuselage pointing along +Z
  const fuselage = new THREE.Mesh(
    trackSky(new THREE.CylinderGeometry(1.15, 1.15, 14.0, 14)),
    fuselageMat
  );
  fuselage.rotation.x = Math.PI / 2;
  airplaneGroup.add(fuselage);

  // Nose cone
  const nose = new THREE.Mesh(
    trackSky(new THREE.ConeGeometry(1.15, 3.6, 14)),
    fuselageMat
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 8.8;
  airplaneGroup.add(nose);

  // Tail cone
  const tailCone = new THREE.Mesh(
    trackSky(new THREE.ConeGeometry(1.15, 4.4, 14)),
    fuselageMat
  );
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.z = -9.2;
  airplaneGroup.add(tailCone);

  // Cockpit visor
  const visor = new THREE.Mesh(
    trackSky(new THREE.BoxGeometry(1.35, 0.45, 1.2)),
    cockpitMat
  );
  visor.position.set(0, 0.58, 7.6);
  airplaneGroup.add(visor);

  // Cyan stripe along fuselage
  const fuseStripe = new THREE.Mesh(
    trackSky(new THREE.BoxGeometry(2.34, 0.32, 13.4)),
    tailFinMat
  );
  fuseStripe.position.set(0, 0.08, 0.2);
  airplaneGroup.add(fuseStripe);

  // Swept main wings (sweeping backward toward wingtip nav lights)
  const mainWingGeo = trackSky(new THREE.BoxGeometry(10.8, 0.26, 3.1));
  const leftMainWing = new THREE.Mesh(mainWingGeo, fuselageMat);
  leftMainWing.position.set(-5.2, -0.25, -0.4);
  leftMainWing.rotation.y = -0.28;
  const rightMainWing = new THREE.Mesh(mainWingGeo, fuselageMat);
  rightMainWing.position.set(5.2, -0.25, -0.4);
  rightMainWing.rotation.y = 0.28;
  airplaneGroup.add(leftMainWing, rightMainWing);

  // Twin under-wing engines
  const engGeo = trackSky(new THREE.CylinderGeometry(0.55, 0.48, 2.6, 10));
  engGeo.rotateX(Math.PI / 2);
  [-4.2, 4.2].forEach((ex) => {
    const eng = new THREE.Mesh(engGeo, engineMat);
    eng.position.set(ex, -0.78, 0.5);
    airplaneGroup.add(eng);
  });

  // Tail stabilizers
  const hTailGeo = trackSky(new THREE.BoxGeometry(6.8, 0.18, 1.8));
  const hTail = new THREE.Mesh(hTailGeo, fuselageMat);
  hTail.position.set(0, 0.2, -8.5);
  const vTail = new THREE.Mesh(
    trackSky(new THREE.BoxGeometry(0.24, 3.2, 2.5)),
    tailFinMat
  );
  vTail.position.set(0, 1.85, -8.4);
  vTail.rotation.x = -0.35;
  airplaneGroup.add(hTail, vTail);

  // Wingtip navigation lights & strobe
  const navGeo = trackSky(new THREE.SphereGeometry(0.26, 8, 8));
  const redLight = new THREE.Mesh(navGeo, navRedMat);
  redLight.position.set(-10.1, -0.18, -1.85);
  const greenLight = new THREE.Mesh(navGeo, navGreenMat);
  greenLight.position.set(10.1, -0.18, -1.85);
  const tailStrobe = new THREE.Mesh(
    trackSky(new THREE.SphereGeometry(0.32, 8, 8)),
    strobeMat
  );
  tailStrobe.position.set(0, 3.25, -9.2);
  airplaneGroup.add(redLight, greenLight, tailStrobe);

  // Subtle fading white contrails behind both engines
  const contrailGeo = trackSky(new THREE.CylinderGeometry(0.18, 1.25, 42, 6, 1, true));
  contrailGeo.rotateX(Math.PI / 2);
  const leftTrail = new THREE.Mesh(contrailGeo, contrailMat);
  leftTrail.position.set(-4.2, -0.78, -22);
  const rightTrail = new THREE.Mesh(contrailGeo, contrailMat);
  rightTrail.position.set(4.2, -0.78, -22);
  airplaneGroup.add(leftTrail, rightTrail);

  airplaneGroup.scale.setScalar(1.05);
  scene.add(airplaneGroup);

  const lampMaterials: THREE.MeshStandardMaterial[] = [];
  const lampLights: THREE.PointLight[] = [];

  const updateMode = (isNight: boolean) => {
    if (isNight) {
      scene.background = new THREE.Color(0x061020);
      scene.fog = new THREE.FogExp2(0x061020, 0.0029);

      hemiLight.color.setHex(0x284b7a);
      hemiLight.groundColor.setHex(0x0b1220);
      hemiLight.intensity = 0.55;

      sunLight.color.setHex(0x88b8ff);
      sunLight.intensity = 0.72;
      sunLight.position.set(-70, 95, -60);

      rimLight.color.setHex(0x22d3ee);
      rimLight.intensity = 0.55;

      fillLight.color.setHex(0x1e3a5f);
      fillLight.intensity = 0.28;

      starMat.opacity = 0.85;
      clouds.visible = false;
      contrailMat.opacity = 0.14;
      birdsGroup.visible = false;

      lampMaterials.forEach((m) => {
        m.emissive.setHex(0xffd288);
        m.emissiveIntensity = 2.1;
      });
      lampLights.forEach((l) => {
        l.intensity = 22;
      });
    } else {
      scene.background = new THREE.Color(0x9ec5e6);
      scene.fog = new THREE.FogExp2(0x9ec5e6, 0.0022);

      hemiLight.color.setHex(0xbbe0ff);
      hemiLight.groundColor.setHex(0x4a6148);
      hemiLight.intensity = 0.92;

      sunLight.color.setHex(0xfff1d6);
      sunLight.intensity = 2.15;
      sunLight.position.set(95, 120, 75);

      rimLight.color.setHex(0x7cc8ff);
      rimLight.intensity = 0.65;

      fillLight.color.setHex(0xdcebff);
      fillLight.intensity = 0.42;

      starMat.opacity = 0;
      clouds.visible = true;
      contrailMat.opacity = 0.34;
      birdsGroup.visible = true;

      lampMaterials.forEach((m) => {
        m.emissive.setHex(0xffe0a6);
        m.emissiveIntensity = 0.15;
      });
      lampLights.forEach((l) => {
        l.intensity = 0;
      });
    }
  };

  const updateAnimation = (elapsed: number, isNight: boolean) => {
    if (!isNight) {
      clouds.children.forEach((cg) => {
        const { baseX, speed } = cg.userData;
        const wrapped = ((baseX + elapsed * speed + 240) % 480) - 240;
        cg.position.x = wrapped;
      });

      // Animate soaring flocks of birds (smooth elliptical orbit + flapping wings + banking)
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const angle = elapsed * b.orbitSpeed + b.phase;
        const nx = b.centerX + Math.cos(angle) * b.radiusX;
        const nz = b.centerZ + Math.sin(angle) * b.radiusZ;
        const ny = b.baseY + Math.sin(elapsed * 1.4 + b.phase) * b.bobAmp;
        const dx = -Math.sin(angle) * b.radiusX * b.orbitSpeed;
        const dz = Math.cos(angle) * b.radiusZ * b.orbitSpeed;

        b.root.position.set(nx, ny, nz);
        b.root.rotation.y = Math.atan2(dx, dz);
        b.root.rotation.z = b.orbitSpeed > 0 ? -0.22 : 0.22;

        const flap = Math.sin(elapsed * b.flapSpeed + b.phase * 2.1) * 0.58;
        b.leftWing.rotation.z = -flap;
        b.rightWing.rotation.z = flap;
      }
    }

    // Animate cruising passenger airplane (SW → NE diagonal high sky path, starts visible over campus)
    const planeSpan = 460;
    const planeProgress = ((elapsed * 18 + planeSpan * 0.44) % planeSpan) - planeSpan / 2;
    const dirX = 0.72;
    const dirZ = -0.69;
    airplaneGroup.position.set(
      -10 + dirX * planeProgress,
      78 + Math.sin(elapsed * 0.45) * 1.2,
      -8 + dirZ * planeProgress
    );
    airplaneGroup.rotation.y = Math.atan2(dirX, dirZ);
    airplaneGroup.rotation.z = Math.sin(elapsed * 0.35) * 0.04;

    // Blinking white tail strobe
    const strobeOn = Math.sin(elapsed * 6.5) > 0.75;
    strobeMat.opacity = strobeOn ? 1.0 : 0.12;
  };

  // Start in crisp architectural daylight
  updateMode(false);

  return {
    sunLight,
    hemiLight,
    rimLight,
    fillLight,
    stars,
    clouds,
    lampMaterials,
    lampLights,
    updateMode,
    updateAnimation,
    dispose: () => {
      starGeo.dispose();
      starMat.dispose();
      puffGeo.dispose();
      cloudMat.dispose();
      skyDisposables.forEach((d) => d.dispose());
    },
  };
}
