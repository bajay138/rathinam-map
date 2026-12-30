import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ComputedRoute, MapMode, WalkerState } from '../types/campus';
import { CameraTarget } from '../hooks/useCamera';
import { createProceduralTextures } from './textures';
import { createCampusLighting } from './Lighting';
import { buildCampusGround } from './CampusGround';
import { buildCampusBuildings } from './Buildings';
import { createCameraController } from './CameraController';
import { createWalkingController } from './WalkingController';

export interface CustomModelUpload {
  locationId: string;
  fileUrl: string;
  nonce: number;
}

export interface CampusSceneHandle {
  zoomBy: (factor: number) => void;
  rotateBy: (deltaRadians: number) => void;
  frameRoute: (route: ComputedRoute) => void;
  captureScreenshot: () => string | null;
}

export interface CampusSceneProps {
  selectedLocationId: string | null;
  highlightedIds: string[];
  activeRoute: ComputedRoute | null;
  isNight: boolean;
  isWalking: boolean;
  virtualWalkActive: boolean;
  virtualWalkPaused: boolean;
  mapMode: MapMode;
  labelsVisible: boolean;
  isLanding: boolean;
  cameraGoal: CameraTarget;
  customModel: CustomModelUpload | null;
  onSelectLocation: (id: string | null) => void;
  onExitWalking: () => void;
  onWalkerMove: (state: WalkerState) => void;
  onVirtualWalkProgress: (progress: number, done: boolean) => void;
  onCompassChange: (deg: number) => void;
  onLoadProgress: (progress: number, ready: boolean) => void;
  onWebGLUnavailable: () => void;
  onCustomModelStatus?: (msg: string | null) => void;
}

const detectSoftwareGl = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

export const CampusScene = forwardRef<CampusSceneHandle, CampusSceneProps>(
  (
    {
      selectedLocationId,
      highlightedIds,
      activeRoute,
      isNight,
      isWalking,
      virtualWalkActive,
      virtualWalkPaused,
      mapMode,
      labelsVisible,
      isLanding,
      cameraGoal,
      customModel,
      onSelectLocation,
      onExitWalking,
      onWalkerMove,
      onVirtualWalkProgress,
      onCompassChange,
      onLoadProgress,
      onWebGLUnavailable,
      onCustomModelStatus,
    },
    ref
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    const propsRef = useRef({
      selectedLocationId,
      highlightedIds,
      isNight,
      isWalking,
      virtualWalkActive,
      virtualWalkPaused,
      mapMode,
      labelsVisible,
      isLanding,
      onSelectLocation,
      onExitWalking,
      onWalkerMove,
      onVirtualWalkProgress,
      onCompassChange,
      onLoadProgress,
      onWebGLUnavailable,
      onCustomModelStatus,
    });

    useEffect(() => {
      propsRef.current = {
        selectedLocationId,
        highlightedIds,
        isNight,
        isWalking,
        virtualWalkActive,
        virtualWalkPaused,
        mapMode,
        labelsVisible,
        isLanding,
        onSelectLocation,
        onExitWalking,
        onWalkerMove,
        onVirtualWalkProgress,
        onCompassChange,
        onLoadProgress,
        onWebGLUnavailable,
        onCustomModelStatus,
      };
    }, [
      selectedLocationId,
      highlightedIds,
      isNight,
      isWalking,
      virtualWalkActive,
      virtualWalkPaused,
      mapMode,
      labelsVisible,
      isLanding,
      onSelectLocation,
      onExitWalking,
      onWalkerMove,
      onVirtualWalkProgress,
      onCompassChange,
      onLoadProgress,
      onWebGLUnavailable,
      onCustomModelStatus,
    ]);

    const apiRef = useRef<{
      setNight: (night: boolean) => void;
      setSelection: (selectedId: string | null, highlighted: string[]) => void;
      setCameraGoal: (goal: CameraTarget) => void;
      setWalking: (walking: boolean) => void;
      setMapMode: (mode: MapMode) => void;
      setLabelsVisible: (visible: boolean) => void;
      setRoute: (route: ComputedRoute | null) => void;
      loadCustomModel: (upload: CustomModelUpload) => void;
      zoomBy: (factor: number) => void;
      rotateBy: (deltaRadians: number) => void;
      frameRoute: (route: ComputedRoute) => void;
      captureScreenshot: () => string | null;
      resetVirtualWalk: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      zoomBy: (factor) => apiRef.current?.zoomBy(factor),
      rotateBy: (delta) => apiRef.current?.rotateBy(delta),
      frameRoute: (route) => apiRef.current?.frameRoute(route),
      captureScreenshot: () => apiRef.current?.captureScreenshot() ?? null,
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const probeCanvas = document.createElement('canvas');
      const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeGl) {
        propsRef.current.onWebGLUnavailable();
        return;
      }
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();

      const isSoftwareGl = detectSoftwareGl();
      propsRef.current.onLoadProgress(15, false);

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 1200);
      camera.position.set(110, 96, 118);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.maxPolarAngle = Math.PI / 2 - 0.06;
      controls.minPolarAngle = 0.02;
      controls.minDistance = 14;
      controls.maxDistance = 320;
      controls.target.set(-8, 0, -4);
      controls.update();

      propsRef.current.onLoadProgress(38, false);

      const lighting = createCampusLighting(scene, isSoftwareGl);
      const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
      propsRef.current.onLoadProgress(62, false);

      const ground = buildCampusGround(textures, lighting, isSoftwareGl);
      scene.add(ground.group);

      const buildings = buildCampusBuildings(textures, isSoftwareGl);
      scene.add(buildings.group);
      propsRef.current.onLoadProgress(84, false);

      // Route visualization group
      const routeGroup = new THREE.Group();
      routeGroup.name = 'active-route';
      scene.add(routeGroup);
      let routeCurve: THREE.CatmullRomCurve3 | null = null;
      let routeArrows: THREE.Mesh[] = [];
      const routeDisposables: Array<{ dispose: () => void }> = [];

      let virtualWalkT = 0;
      let lastVwEmit = 0;

      const clearRouteGroup = () => {
        while (routeGroup.children.length > 0) {
          routeGroup.remove(routeGroup.children[0]);
        }
        routeDisposables.forEach((d) => d.dispose());
        routeDisposables.length = 0;
        routeArrows = [];
        routeCurve = null;
        virtualWalkT = 0;
      };

      const setRoute = (route: ComputedRoute | null) => {
        clearRouteGroup();
        if (!route || route.pathNodes.length < 2) return;

        const pts = route.pathNodes.map((n) => new THREE.Vector3(n.x, 0.72, n.z));
        routeCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.16);

        const tubeGeo = new THREE.TubeGeometry(routeCurve, Math.max(36, pts.length * 16), 0.72, 8, false);
        const tubeMat = new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0x06b6d4,
          emissiveIntensity: 1.5,
          roughness: 0.25,
          transparent: true,
          opacity: 0.94,
        });
        const tube = new THREE.Mesh(tubeGeo, tubeMat);
        routeGroup.add(tube);
        routeDisposables.push(tubeGeo, tubeMat);

        const pinGeo = new THREE.ConeGeometry(1.8, 4.6, 16);
        const startMat = new THREE.MeshStandardMaterial({
          color: 0x10b981,
          emissive: 0x059669,
          emissiveIntensity: 0.9,
        });
        const endMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xd97706,
          emissiveIntensity: 0.95,
        });
        const startPin = new THREE.Mesh(pinGeo, startMat);
        startPin.position.set(pts[0].x, 3.8, pts[0].z);
        startPin.rotation.x = Math.PI;
        const endPin = new THREE.Mesh(pinGeo, endMat);
        endPin.position.set(pts[pts.length - 1].x, 3.8, pts[pts.length - 1].z);
        endPin.rotation.x = Math.PI;

        const ringGeo = new THREE.TorusGeometry(2.6, 0.26, 8, 28);
        const startRing = new THREE.Mesh(ringGeo, startMat);
        startRing.rotation.x = Math.PI / 2;
        startRing.position.set(pts[0].x, 0.35, pts[0].z);
        const endRing = new THREE.Mesh(ringGeo, endMat);
        endRing.rotation.x = Math.PI / 2;
        endRing.position.set(pts[pts.length - 1].x, 0.35, pts[pts.length - 1].z);

        routeGroup.add(startPin, endPin, startRing, endRing);
        routeDisposables.push(pinGeo, startMat, endMat, ringGeo);

        const arrowGeo = new THREE.ConeGeometry(1.05, 2.5, 6);
        arrowGeo.rotateX(Math.PI / 2);
        const arrowMat = new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 1.5,
        });
        routeDisposables.push(arrowGeo, arrowMat);

        const arrowCount = Math.min(12, Math.max(3, Math.floor(routeCurve.getLength() / 16)));
        for (let i = 0; i < arrowCount; i++) {
          const arrow = new THREE.Mesh(arrowGeo, arrowMat);
          arrow.userData = { offset: i / arrowCount };
          routeGroup.add(arrow);
          routeArrows.push(arrow);
        }
      };

      const camCtrl = createCameraController(camera, controls);
      const walkCtrl = createWalkingController(camera, renderer.domElement, () => {
        propsRef.current.onExitWalking();
      });

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let hoveredId: string | null = null;
      let lastSelectedId: string | null = null;
      let downX = 0;
      let downY = 0;
      let lastMoveRaycast = 0;

      const refreshHighlights = (selId: string | null, highlighted: string[]) => {
        buildings.entries.forEach((entry, id) => {
          const isSel = id === selId;
          const isMatch = highlighted.includes(id) || id === hoveredId;
          entry.updateHighlight(isSel, isMatch);
        });
      };

      const setSelection = (selId: string | null, highlighted: string[]) => {
        if (lastSelectedId !== selId) {
          if (lastSelectedId && buildings.entries.has(lastSelectedId)) {
            buildings.entries.get(lastSelectedId)!.updateLabel(false);
          }
          if (selId && buildings.entries.has(selId)) {
            buildings.entries.get(selId)!.updateLabel(true);
          }
          buildings.setLabelsVisible(propsRef.current.labelsVisible);
          lastSelectedId = selId;
        }
        refreshHighlights(selId, highlighted);
      };

      const updatePointer = (ev: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (ev: PointerEvent) => {
        downX = ev.clientX;
        downY = ev.clientY;
      };

      const onPointerMove = (ev: PointerEvent) => {
        if (propsRef.current.isWalking || propsRef.current.virtualWalkActive || propsRef.current.isLanding) return;
        const now = performance.now();
        if (now - lastMoveRaycast < 60) return;
        lastMoveRaycast = now;

        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(buildings.hitMeshes, false);
        const hitId = hits.length > 0 ? (hits[0].object.userData.locationId as string) : null;
        if (hitId !== hoveredId) {
          hoveredId = hitId;
          renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
          refreshHighlights(propsRef.current.selectedLocationId, propsRef.current.highlightedIds);
        }
      };

      const onPointerUp = (ev: PointerEvent) => {
        if (propsRef.current.isWalking || propsRef.current.virtualWalkActive || propsRef.current.isLanding) return;
        const moved = Math.hypot(ev.clientX - downX, ev.clientY - downY);
        if (moved > 6) return;

        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(buildings.hitMeshes, false);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.locationId as string;
          if (hitId) propsRef.current.onSelectLocation(hitId);
        } else {
          // Clicking empty space clears selection cleanly
          propsRef.current.onSelectLocation(null);
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const gltfLoader = new GLTFLoader();
      const loadCustomModel = (upload: CustomModelUpload) => {
        const entry = buildings.entries.get(upload.locationId);
        if (!entry) return;
        propsRef.current.onCustomModelStatus?.('Loading custom 3D model...');
        gltfLoader.load(
          upload.fileUrl,
          (gltf) => {
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            const targetSpan = Math.max(entry.location.bounds.width, entry.location.bounds.depth) * 0.92;
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = targetSpan / maxDim;
            model.scale.setScalar(scale);
            model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

            model.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                child.castShadow = !isSoftwareGl;
                child.receiveShadow = !isSoftwareGl;
              }
            });

            if (entry.customModelGroup) {
              entry.root.remove(entry.customModelGroup);
            }
            entry.customModelGroup = model;
            entry.placeholderGroup.visible = false;
            entry.root.add(model);
            propsRef.current.onCustomModelStatus?.(`Custom model applied to ${entry.location.shortName}`);
          },
          undefined,
          () => {
            propsRef.current.onCustomModelStatus?.('Failed to load GLB/GLTF file. Keeping stylized model.');
          }
        );
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        propsRef.current.onWebGLUnavailable();
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      // Reusable vectors (zero GC in loop)
      const _arrowPos = new THREE.Vector3();
      const _arrowNext = new THREE.Vector3();
      const _offset = new THREE.Vector3();
      const _vwPos = new THREE.Vector3();
      const _vwLook = new THREE.Vector3();

      const zoomBy = (factor: number) => {
        if (propsRef.current.isWalking || propsRef.current.virtualWalkActive) return;
        camCtrl.cancel();
        _offset.copy(camera.position).sub(controls.target);
        const nextLen = THREE.MathUtils.clamp(_offset.length() * factor, controls.minDistance, controls.maxDistance);
        _offset.setLength(nextLen);
        const dest = controls.target.clone().add(_offset);
        camCtrl.setGoal([dest.x, dest.y, dest.z], [controls.target.x, controls.target.y, controls.target.z]);
      };

      const rotateBy = (deltaRadians: number) => {
        if (propsRef.current.isWalking || propsRef.current.virtualWalkActive) return;
        camCtrl.cancel();
        _offset.copy(camera.position).sub(controls.target);
        _offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, deltaRadians);
        const dest = controls.target.clone().add(_offset);
        camCtrl.setGoal([dest.x, dest.y, dest.z], [controls.target.x, controls.target.y, controls.target.z]);
      };

      const frameRoute = (route: ComputedRoute) => {
        if (route.pathNodes.length === 0) return;
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (const n of route.pathNodes) {
          if (n.x < minX) minX = n.x;
          if (n.x > maxX) maxX = n.x;
          if (n.z < minZ) minZ = n.z;
          if (n.z > maxZ) maxZ = n.z;
        }
        const cx = (minX + maxX) / 2;
        const cz = (minZ + maxZ) / 2;
        const span = Math.max(maxX - minX, maxZ - minZ, 50);
        const dist = Math.min(260, span * 1.45);
        if (propsRef.current.mapMode === '2d') {
          camCtrl.setGoal([cx, dist * 1.35, cz + 0.5], [cx, 0, cz]);
        } else {
          camCtrl.setGoal([cx + dist * 0.55, dist * 0.72, cz + dist * 0.72], [cx, 0, cz]);
        }
      };

      const setMapMode = (mode: MapMode) => {
        if (propsRef.current.isWalking || propsRef.current.virtualWalkActive) return;
        const tx = controls.target.x;
        const tz = controls.target.z;
        if (mode === '2d') {
          controls.enableRotate = false;
          camCtrl.setGoal([tx, 210, tz + 0.6], [tx, 0, tz]);
        } else {
          controls.enableRotate = true;
          camCtrl.setGoal([tx + 102, 96, tz + 114], [tx, 0, tz]);
        }
      };

      const captureScreenshot = (): string | null => {
        try {
          renderer.render(scene, camera);
          return renderer.domElement.toDataURL('image/png');
        } catch {
          return null;
        }
      };

      apiRef.current = {
        setNight: (night) => {
          lighting.updateMode(night);
          buildings.updateNightMode(night);
        },
        setSelection,
        setCameraGoal: (goal) => {
          if (!propsRef.current.isWalking && !propsRef.current.virtualWalkActive) {
            camCtrl.setGoal(goal.position, goal.target);
          }
        },
        setWalking: (walking) => {
          if (walking) {
            camCtrl.cancel();
            controls.enabled = false;
            walkCtrl.activate();
          } else {
            walkCtrl.deactivate();
            controls.enabled = true;
            controls.target.set(-8, 0, -4);
            camCtrl.setGoal([110, 96, 118], [-8, 0, -4]);
          }
        },
        setMapMode,
        setLabelsVisible: (v) => buildings.setLabelsVisible(v),
        setRoute,
        loadCustomModel,
        zoomBy,
        rotateBy,
        frameRoute,
        captureScreenshot,
        resetVirtualWalk: () => {
          virtualWalkT = 0;
        },
      };

      apiRef.current.setNight(propsRef.current.isNight);
      buildings.setLabelsVisible(propsRef.current.labelsVisible);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      propsRef.current.onLoadProgress(100, true);

      const clock = new THREE.Clock();
      let frameId = 0;
      let disposed = false;
      let lastWalkerEmit = 0;
      let lastCompassEmit = 0;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext | null;
        if (!gl || !gl.fenceSync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        gl.flush();
        const poll = () => {
          if (disposed) {
            gl.deleteSync(sync);
            return;
          }
          const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (disposed) return;
        const delta = Math.min(clock.getDelta(), 0.08);
        const elapsed = clock.elapsedTime;

        lighting.updateAnimation(elapsed, propsRef.current.isNight);
        ground.updateAnimation(elapsed);
        buildings.updateAnimation(elapsed);

        if (routeCurve && routeArrows.length > 0) {
          routeArrows.forEach((arrow) => {
            const offset = arrow.userData.offset as number;
            const t = (offset + elapsed * 0.14) % 1;
            routeCurve!.getPointAt(t, _arrowPos);
            routeCurve!.getPointAt(Math.min(0.999, t + 0.015), _arrowNext);
            arrow.position.set(_arrowPos.x, 1.45, _arrowPos.z);
            arrow.lookAt(_arrowNext.x, 1.45, _arrowNext.z);
          });
        }

        if (propsRef.current.virtualWalkActive && routeCurve) {
          controls.enabled = false;
          if (!propsRef.current.virtualWalkPaused) {
            const speed = 16 / Math.max(20, routeCurve.getLength());
            virtualWalkT = Math.min(1, virtualWalkT + speed * delta);
          }
          routeCurve.getPointAt(virtualWalkT, _vwPos);
          routeCurve.getPointAt(Math.min(0.999, virtualWalkT + 0.03), _vwLook);
          camera.position.set(_vwPos.x, 5.2, _vwPos.z);
          camera.lookAt(_vwLook.x, 2.4, _vwLook.z);

          if (elapsed - lastVwEmit > 0.12 || virtualWalkT >= 1) {
            lastVwEmit = elapsed;
            propsRef.current.onVirtualWalkProgress(virtualWalkT, virtualWalkT >= 1);
          }
        } else if (propsRef.current.isWalking) {
          const ws = walkCtrl.update(delta, elapsed);
          if (ws && elapsed - lastWalkerEmit > 0.12) {
            lastWalkerEmit = elapsed;
            propsRef.current.onWalkerMove(ws);
          }
        } else {
          controls.enabled = true;
          camCtrl.update(delta, propsRef.current.isLanding && propsRef.current.mapMode === '3d');
          controls.update();
        }

        if (elapsed - lastCompassEmit > 0.15) {
          lastCompassEmit = elapsed;
          const az = Math.atan2(
            camera.position.x - controls.target.x,
            camera.position.z - controls.target.z
          );
          propsRef.current.onCompassChange(THREE.MathUtils.radToDeg(az));
        }

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        walkCtrl.dispose();
        controls.dispose();
        clearRouteGroup();
        buildings.dispose();
        ground.dispose();
        textures.dispose();
        lighting.dispose();
        envTarget.dispose();
        renderer.dispose();
        apiRef.current = null;
      };
    }, []);

    useEffect(() => {
      apiRef.current?.setNight(isNight);
    }, [isNight]);

    useEffect(() => {
      apiRef.current?.setSelection(selectedLocationId, highlightedIds);
    }, [selectedLocationId, highlightedIds]);

    useEffect(() => {
      if (cameraGoal.nonce > 0) {
        apiRef.current?.setCameraGoal(cameraGoal);
      }
    }, [cameraGoal]);

    useEffect(() => {
      apiRef.current?.setWalking(isWalking);
    }, [isWalking]);

    useEffect(() => {
      apiRef.current?.setMapMode(mapMode);
    }, [mapMode]);

    useEffect(() => {
      apiRef.current?.setLabelsVisible(labelsVisible);
    }, [labelsVisible]);

    useEffect(() => {
      apiRef.current?.setRoute(activeRoute);
    }, [activeRoute]);

    useEffect(() => {
      if (virtualWalkActive) {
        apiRef.current?.resetVirtualWalk();
      }
    }, [virtualWalkActive]);

    useEffect(() => {
      if (customModel) {
        apiRef.current?.loadCustomModel(customModel);
      }
    }, [customModel]);

    return (
      <div
        ref={mountRef}
        className="fixed inset-0 w-full h-full z-0 select-none touch-none"
        aria-label="Interactive 3D Smart Campus Viewport"
      />
    );
  }
);

CampusScene.displayName = 'CampusScene';
