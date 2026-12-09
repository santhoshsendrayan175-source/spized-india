import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCw, ZoomIn, ZoomOut, RotateCcw, Crosshair, Camera } from 'lucide-react';
import { DEFAULT_LAYOUT, buildGarment3DGroup } from '../utils/garment3dBuilder';
import { BrandLoader } from './BrandLoader';

export function Wear3DViewer({
  apparelType = 'Match Jersey',
  sleeveStyle = '',
  genderFit = 'Men',
  tryOnMode = 'garment',
  skinTone = '#A87152',
  primaryColor = '#0F2942',
  accentColor = '#E11D48',
  textColor = 'auto',
  collarStyle = 'Crew Neck',
  pattern = 'Solid Pro',
  fontStyle = 'Varsity Block',
  textOutline = false,
  sleeveTrim = true,
  flagBadge = 'None',
  teamName = 'BHARAT CLUB',
  playerName = 'SHARMA',
  jerseyNumber = '18',
  sponsorSubText = '',
  logoDataUrl = '',
  logoPlacement = 'Left Chest',
  layout = DEFAULT_LAYOUT,
  sportName = 'Cricket',
  cameraView = 'angle',
  onChangeCameraView,
  activePlaceTarget = null,
  onCanvasPlace = null,
  heightClass = 'h-[400px] sm:h-[460px]',
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);
  const garmentHandleRef = useRef(null);
  const shadowPlaneRef = useRef(null);
  const targetCamPosRef = useRef(new THREE.Vector3(0.9, 0.2, 3.1));
  const animatingCamRef = useRef(false);
  const activePlaceTargetRef = useRef(activePlaceTarget);
  const onCanvasPlaceRef = useRef(onCanvasPlace);

  const [autoSpin, setAutoSpin] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    activePlaceTargetRef.current = activePlaceTarget;
    onCanvasPlaceRef.current = onCanvasPlace;
  }, [activePlaceTarget, onCanvasPlace]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoSpin;
      controlsRef.current.autoRotateSpeed = 2.2;
    }
  }, [autoSpin]);

  // Initialize Three.js Scene + OrbitControls + Raycaster click-to-place
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.58;
    roomEnv.dispose();
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0xffffff, 0.28);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffcf8, 1.38);
    keyLight.position.set(2.4, 3.8, 3.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.018;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.52);
    fillLight.position.set(-3.2, 1.0, 2.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.05);
    rimLight.position.set(-0.6, 2.5, -3.6);
    scene.add(rimLight);

    const shadowPlaneGeom = new THREE.CircleGeometry(1.12, 48);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.1 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeom, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.1;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);
    shadowPlaneRef.current = shadowPlane;

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 30);
    camera.position.set(0.9, 0.2, 3.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.85;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 5.6;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.target.set(0, 0, 0);

    const onUserStart = () => {
      animatingCamRef.current = false;
    };
    controls.addEventListener('start', onUserStart);

    // Click-on-3D-shirt Raycaster (only triggers on clean click, not drag)
    const raycaster = new THREE.Raycaster();
    const pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e) => {
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
    };

    const handlePointerUp = (e) => {
      const targetKey = activePlaceTargetRef.current;
      const placeCb = onCanvasPlaceRef.current;
      if (!targetKey || !placeCb || !garmentHandleRef.current) return;

      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 12) return; // User was orbiting, not tapping to place

      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(garmentHandleRef.current.group.children, true);
      const torsoHit = hits.find((h) => h.object?.name === 'spized-torso' && h.uv);
      if (!torsoHit) return;

      const u = torsoHit.uv.x;
      const v = torsoHit.uv.y;
      const isBack = u >= 0.5;
      const center = isBack ? 768 : 256;
      const canvasX = u * 1024;
      const canvasY = (1 - v) * 1024;

      const xOffset = Math.round(Math.max(-155, Math.min(155, canvasX - center)));
      const y = Math.round(Math.max(150, Math.min(890, canvasY)));
      placeCb(targetKey, {
        side: isBack ? 'back' : 'front',
        xOffset,
        y,
      });
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    sceneRef.current = scene;
    cameraRef.current = camera;
    controlsRef.current = controls;
    rendererRef.current = renderer;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (animatingCamRef.current) {
        camera.position.lerp(targetCamPosRef.current, 0.12);
        if (camera.position.distanceTo(targetCamPosRef.current) < 0.02) {
          camera.position.copy(targetCamPosRef.current);
          animatingCamRef.current = false;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onUserStart);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      shadowPlaneGeom.dispose();
      shadowPlaneMat.dispose();
      envRT.dispose();
      if (garmentHandleRef.current) {
        scene.remove(garmentHandleRef.current.group);
        garmentHandleRef.current.dispose();
        garmentHandleRef.current = null;
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild 3D garment mesh & CanvasTexture when customization or placement changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (garmentHandleRef.current) {
      scene.remove(garmentHandleRef.current.group);
      garmentHandleRef.current.dispose();
      garmentHandleRef.current = null;
    }

    const handle = buildGarment3DGroup(
      {
        apparelType,
        sleeveStyle,
        genderFit,
        tryOnMode,
        skinTone,
        primaryColor,
        accentColor,
        textColor,
        collarStyle,
        pattern,
        fontStyle,
        textOutline,
        sleeveTrim,
        flagBadge,
        teamName,
        playerName,
        jerseyNumber,
        sponsorSubText,
        logoDataUrl,
        logoPlacement,
        layout,
        sportName,
      },
      () => {
        if (rendererRef.current && sceneRef.current && cameraRef.current) {
          rendererRef.current.render(sceneRef.current, cameraRef.current);
        }
      }
    );

    if (shadowPlaneRef.current) {
      const isTall =
        tryOnMode === 'avatar' ||
        apparelType === 'Full Jersey Kit' ||
        apparelType === 'Tracksuit' ||
        apparelType === 'Track Pants' ||
        apparelType === 'Compression Tights';
      shadowPlaneRef.current.visible = true;
      shadowPlaneRef.current.position.y =
        tryOnMode === 'avatar'
          ? apparelType === 'Match Shorts' || apparelType === 'Sports Skort'
            ? -0.86
            : apparelType === 'Athletic Socks'
            ? -0.78
            : -1.07
          : apparelType === 'Track Pants' || apparelType === 'Compression Tights'
          ? -0.9
          : apparelType === 'Athletic Socks'
          ? -0.78
          : isTall
          ? -1.28
          : -0.95;
    }

    scene.add(handle.group);
    garmentHandleRef.current = handle;
    const readyTimer = setTimeout(() => setSceneReady(true), 120);
    return () => clearTimeout(readyTimer);
  }, [
    apparelType,
    sleeveStyle,
    genderFit,
    tryOnMode,
    skinTone,
    primaryColor,
    accentColor,
    textColor,
    collarStyle,
    pattern,
    fontStyle,
    textOutline,
    sleeveTrim,
    flagBadge,
    teamName,
    playerName,
    jerseyNumber,
    sponsorSubText,
    logoDataUrl,
    logoPlacement,
    layout,
    sportName,
  ]);

  // Adaptive camera distance per apparel cut & preset
  useEffect(() => {
    const zDist =
      tryOnMode === 'avatar'
        ? 4.08
        : apparelType === 'Full Jersey Kit' || apparelType === 'Tracksuit'
        ? 3.78
        : apparelType === 'Track Pants' || apparelType === 'Compression Tights'
        ? 3.45
        : apparelType === 'Athletic Socks'
        ? 2.82
        : 3.05;
    if (cameraView === 'front') {
      targetCamPosRef.current.set(0, 0.08, zDist);
    } else if (cameraView === 'back') {
      targetCamPosRef.current.set(0, 0.08, -zDist);
    } else {
      targetCamPosRef.current.set(0.92, 0.2, zDist);
    }
    animatingCamRef.current = true;
  }, [cameraView, apparelType, tryOnMode]);

  const handleZoom = (delta) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const dist = cam.position.length();
    const nextDist = Math.min(5.4, Math.max(2.0, dist + delta));
    cam.position.setLength(nextDist);
    animatingCamRef.current = false;
  };

  const handleResetView = () => {
    setAutoSpin(false);
    const zDist =
      tryOnMode === 'avatar'
        ? 4.08
        : apparelType === 'Full Jersey Kit' || apparelType === 'Tracksuit'
        ? 3.78
        : apparelType === 'Track Pants' || apparelType === 'Compression Tights'
        ? 3.45
        : apparelType === 'Athletic Socks'
        ? 2.82
        : 3.05;
    targetCamPosRef.current.set(0.92, 0.2, zDist);
    animatingCamRef.current = true;
    if (onChangeCameraView) onChangeCameraView('angle');
  };

  const handleDownloadSnapshot = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;

    renderer.render(scene, camera);
    const glCanvas = renderer.domElement;
    const outCanvas = document.createElement('canvas');
    const padHeader = 76;
    outCanvas.width = glCanvas.width;
    outCanvas.height = glCanvas.height + padHeader;
    const ctx = outCanvas.getContext('2d');

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

    ctx.fillStyle = '#0F2942';
    ctx.fillRect(0, 0, outCanvas.width, padHeader);
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(0, padHeader - 4, outCanvas.width, 4);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Barlow Condensed", sans-serif';
    ctx.fillText(
      `SPIZED INDIA 3D KIT — ${String(sportName).toUpperCase()} (${apparelType} • ${genderFit})`,
      22,
      32
    );
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 13px "Inter", sans-serif';
    ctx.fillText(
      `Team: ${teamName || 'CUSTOM CLUB'}  |  Player: ${playerName || 'PLAYER'} #${jerseyNumber || '00'}  |  ${pattern}`,
      22,
      56
    );

    ctx.drawImage(glCanvas, 0, padHeader);

    const slug = `${sportName}-${teamName || 'kit'}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const link = document.createElement('a');
    link.download = `spized-${slug || '3d-kit'}.png`;
    link.href = outCanvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="relative w-full bg-studio-cyclorama select-none overflow-hidden">
      {/* Studio Floor Horizon Line & Subtle Measurement Grid */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] border-t border-[#111111]/10 bg-gradient-to-b from-black/[0.025] to-black/[0.06]"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: 'radial-gradient(rgba(17,17,17,0.12) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {webglError ? (
        <div className={`${heightClass} flex flex-col items-center justify-center p-6 text-center`}>
          <p className="font-display text-xl font-bold uppercase text-[#111111]">
            3D WebGL Viewport Unavailable
          </p>
          <p className="text-xs text-[#6B7280] mt-1 max-w-xs">
            Enable hardware acceleration in your browser to inspect interactive 3D garments.
          </p>
        </div>
      ) : (
        <>
          {!sceneReady && (
            <BrandLoader label={`Rendering 3D ${apparelType}...`} variant="card" />
          )}
          <div
            ref={containerRef}
            className={`relative z-10 w-full touch-none ${heightClass} ${
              activePlaceTarget ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
            }`}
            aria-label={`Interactive 360 degree 3D ${sportName} ${apparelType}`}
          />
        </>
      )}

      {/* Top-Left Hint / Active Placement Mode Banner */}
      <div className="pointer-events-none absolute top-2.5 sm:top-3 left-2.5 sm:left-3 right-2.5 sm:right-auto z-20 flex flex-wrap items-center gap-2">
        {activePlaceTarget ? (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.12em]">
            <Crosshair className="w-3 h-3 shrink-0" />
            <span>Tap anywhere on 3D garment to place</span>
          </div>
        ) : (
          <div className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-white/95 border border-[#E5E7EB] text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#111111]">
            <span className="sm:hidden">Swipe Rotate • Pinch Zoom</span>
            <span className="hidden sm:inline">
              {tryOnMode === 'avatar'
                ? '3D Athlete Model Try-On — Drag 360°'
                : '360° Interactive 3D Wear — Drag to Rotate'}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Floating Camera Toolbar */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 right-2 sm:right-3 z-20 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 touch-manipulation"
      >
        <div className="inline-flex border border-[#E5E7EB] bg-white shadow-xs">
          {[
            { id: 'front', label: 'Front' },
            { id: 'angle', label: '3/4' },
            { id: 'back', label: 'Back' },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChangeCameraView && onChangeCameraView(preset.id)}
              className={`min-h-[34px] px-2.5 py-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                cameraView === preset.id
                  ? 'bg-[#111111] text-white'
                  : 'text-[#374151] hover:text-[#111111]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center border border-[#E5E7EB] bg-white divide-x divide-[#E5E7EB] shadow-xs">
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className={`min-h-[34px] px-2 sm:px-2.5 py-1.5 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider ${
              autoSpin ? 'bg-[#111111] text-white' : 'text-[#374151] hover:text-[#111111]'
            }`}
            title="Toggle 3D Auto-Spin"
          >
            <RotateCw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden min-[390px]:inline">Spin</span>
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-0.4)}
            className="min-h-[34px] min-w-[34px] flex items-center justify-center p-1.5 text-[#374151] hover:text-[#111111]"
            title="Zoom In"
            aria-label="Zoom In 3D"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.4)}
            className="min-h-[34px] min-w-[34px] flex items-center justify-center p-1.5 text-[#374151] hover:text-[#111111]"
            title="Zoom Out"
            aria-label="Zoom Out 3D"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="min-h-[34px] min-w-[34px] flex items-center justify-center p-1.5 text-[#374151] hover:text-[#111111]"
            title="Reset 3D Angle"
            aria-label="Reset 3D Camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownloadSnapshot}
            className="min-h-[34px] px-2 sm:px-2.5 py-1.5 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider bg-[#0F2942] text-white hover:bg-[#EA580C] transition-colors"
            title="Download 3D PNG Snapshot"
          >
            <Camera className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden min-[390px]:inline">PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
