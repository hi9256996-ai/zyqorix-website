import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createSmartphoneModel } from '../three/createSmartphoneModel';
import {
  createPhoneScreenTexture,
  renderPhoneScreenCanvas,
  type PhoneScreenMode,
} from '../three/phoneScreenTexture';

export type CameraAnglePreset = 'hero' | 'front' | 'angled' | 'rear';

interface Hero3DSceneProps {
  screenMode?: PhoneScreenMode;
  anglePreset?: CameraAnglePreset;
  interactiveDrag?: boolean;
  className?: string;
}

const PRESET_ROTATIONS: Record<CameraAnglePreset, { x: number; y: number }> = {
  hero: { x: 0.08, y: -0.34 },
  front: { x: 0.02, y: 0.0 },
  angled: { x: 0.12, y: 0.48 },
  rear: { x: 0.06, y: Math.PI - 0.25 },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Hero3DScene({
  screenMode = 'lobby',
  anglePreset = 'hero',
  interactiveDrag = false,
  className = '',
}: Hero3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const screenModeRef = useRef<PhoneScreenMode>(screenMode);
  const anglePresetRef = useRef<CameraAnglePreset>(anglePreset);
  const screenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    screenModeRef.current = screenMode;
    if (screenCanvasRef.current && screenTextureRef.current) {
      renderPhoneScreenCanvas(screenCanvasRef.current, screenMode);
      screenTextureRef.current.needsUpdate = true;
    }
  }, [screenMode]);

  useEffect(() => {
    anglePresetRef.current = anglePreset;
    dragOffsetRef.current = { x: 0, y: 0 };
  }, [anglePreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080d, 0.042);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 0.12, 8.2);

    // Mandatory Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-Point Studio + Esports Rim Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xb8d4ff, 0x090b14, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(4.5, 6.2, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const violetRim = new THREE.PointLight(0x8b5cf6, 14, 18);
    violetRim.position.set(-4.2, 1.8, -2.5);
    scene.add(violetRim);

    const cyanRim = new THREE.PointLight(0x22d3ee, 12, 18);
    cyanRim.position.set(4.0, -1.6, 2.6);
    scene.add(cyanRim);

    // Procedural OLED Screen Texture
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { canvas: screenCanvas, texture: screenTexture } = createPhoneScreenTexture(
      screenModeRef.current,
      maxAniso
    );
    screenCanvasRef.current = screenCanvas;
    screenTextureRef.current = screenTexture;

    // Composite Multi-Part Smartphone + Orbiting Shards
    const rig = createSmartphoneModel(screenTexture, isSoftwareGl);
    scene.add(rig.root);

    // Soft radial contact shadow plane below phone
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.24)');
      grad.addColorStop(0.5, 'rgba(124, 58, 237, 0.12)');
      grad.addColorStop(1, 'rgba(7, 8, 13, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(5.2, 5.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.62;
    scene.add(shadowPlane);

    // Particle Starfield
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cyanColor = new THREE.Color(0x22d3ee);
    const violetColor = new THREE.Color(0x8b5cf6);

    for (let i = 0; i < particleCount; i++) {
      const radius = 3.2 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      positions[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
      positions[i * 3 + 1] = radius * Math.sin(phi);
      positions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi) - 1.2;

      const c = i % 2 === 0 ? cyanColor : violetColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax & optional drag inspection
    const pointerTarget = { x: 0, y: 0 };
    let isDragging = false;
    let lastPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);

      if (interactiveDrag && isDragging) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        dragOffsetRef.current.y += dx * 0.011;
        dragOffsetRef.current.x = THREE.MathUtils.clamp(
          dragOffsetRef.current.x + dy * 0.008,
          -0.65,
          0.65
        );
        lastPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!interactiveDrag) return;
      isDragging = true;
      lastPointer = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handlePointerLeave = () => {
      isDragging = false;
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation Loop with Software WebGL Fence Pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      const preset = PRESET_ROTATIONS[anglePresetRef.current];
      const targetRotY = preset.y + dragOffsetRef.current.y + pointerTarget.x * 0.28;
      const targetRotX = preset.x + dragOffsetRef.current.x + pointerTarget.y * 0.16;

      rig.phoneBody.rotation.y = THREE.MathUtils.damp(
        rig.phoneBody.rotation.y,
        targetRotY,
        4.5,
        delta
      );
      rig.phoneBody.rotation.x = THREE.MathUtils.damp(
        rig.phoneBody.rotation.x,
        targetRotX,
        4.5,
        delta
      );

      if (!prefersReducedMotion) {
        rig.phoneBody.position.y = Math.sin(elapsed * 1.45) * 0.14;
        rig.orbitRing.rotation.z = elapsed * 0.26;
        rig.secondaryRing.rotation.z = -elapsed * 0.19;
        particles.rotation.y = elapsed * 0.045;

        for (let i = 0; i < rig.shards.length; i++) {
          const shard = rig.shards[i];
          const meta = shard.userData as { baseY: number; phase: number; speed: number };
          shard.position.y = meta.baseY + Math.sin(elapsed * meta.speed + meta.phase) * 0.18;
          shard.rotation.y = elapsed * 0.55 + meta.phase;
          shard.rotation.x = elapsed * 0.35;
        }
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerTarget.x * 0.35, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.12 - pointerTarget.y * 0.25,
        3.0,
        delta
      );
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      rig.dispose();
      screenTexture.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactiveDrag]);

  if (webglUnavailable) {
    return (
      <div
        className={`relative flex items-center justify-center rounded-2xl border border-white/10 bg-[#0D101B] p-8 ${className}`}
      >
        <div className="w-[240px] rounded-[28px] border border-[#22D3EE]/30 bg-[#090B14] p-5 text-left shadow-2xl">
          <p className="font-mono text-xs text-[#22D3EE]">ZYQORIX CONCEPT UI</p>
          <p className="mt-2 font-display text-xl font-bold text-white">Vanguard Open Cup</p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Free Entry · Solo, Duo & Squad · Verified Match Rooms
          </p>
          <div className="mt-4 space-y-2 border-t border-white/10 pt-3 font-mono text-xs text-[#CBD5E1]">
            <div className="flex justify-between">
              <span>ROOM ACCESS</span>
              <span className="text-[#22D3EE]">SYNCED</span>
            </div>
            <div className="flex justify-between">
              <span>SCHEDULES</span>
              <span className="text-[#A78BFA]">REAL-TIME</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`relative w-full h-full select-none ${interactiveDrag ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      aria-label="Interactive 3D ZYQORIX smartphone display"
      role="img"
    />
  );
}
