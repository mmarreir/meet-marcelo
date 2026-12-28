"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { DotMatrixMM } from "@/components/dot-matrix-mm";
import { MM_COLS, MM_DOTS, MM_ROWS } from "@/lib/mm-grid";

const SPACING = 0.55;
const SUB_OFFSETS = [-0.22, 0, 0.22] as const;
const IDLE_AMPLITUDE = 0.25;
const POINTER_AMPLITUDE = 0.35;
const LERP = 0.06;

export function ThreeMmHero({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const controlsRef = useRef<{ setActive: (value: boolean) => void } | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      if (!renderer.getContext()) {
        throw new Error("WebGL context unavailable");
      }
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    const point = new THREE.PointLight(0xffb84d, 60, 0, 2);
    point.position.set(3, 3, 4);
    scene.add(ambient, point);

    const geometry = new THREE.SphereGeometry(0.06, 8, 8);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffb340,
      emissive: 0xff9d1c,
      emissiveIntensity: 1.2,
      roughness: 0.35,
      metalness: 0.1,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, MM_DOTS.length * SUB_OFFSETS.length * SUB_OFFSETS.length);
    const dummy = new THREE.Object3D();
    let instanceIndex = 0;
    for (const dot of MM_DOTS) {
      const baseX = (dot.col - (MM_COLS - 1) / 2) * SPACING;
      const baseY = ((MM_ROWS - 1 - dot.row) - (MM_ROWS - 1) / 2) * SPACING;
      for (const offsetX of SUB_OFFSETS) {
        for (const offsetY of SUB_OFFSETS) {
          dummy.position.set(baseX + offsetX, baseY + offsetY, 0);
          dummy.updateMatrix();
          mesh.setMatrixAt(instanceIndex, dummy.matrix);
          instanceIndex += 1;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;

    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    const halfWidth = ((MM_COLS - 1) / 2) * SPACING + 0.22 + 0.06;
    const halfHeight = ((MM_ROWS - 1) / 2) * SPACING + 0.22 + 0.06;

    const fitCamera = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(halfHeight / tanHalfFov, halfWidth / (tanHalfFov * camera.aspect)) * 1.15;
      camera.position.z = distance;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
    };

    const pointer = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const startedAt = performance.now();
    let raf = 0;
    let running = false;
    let contextLost = false;

    const renderFrame = () => {
      if (contextLost) return;
      const elapsed = (performance.now() - startedAt) / 1000;
      current.x += (pointer.x - current.x) * LERP;
      current.y += (pointer.y - current.y) * LERP;
      group.rotation.y = Math.sin(elapsed * 0.6) * IDLE_AMPLITUDE + current.y;
      group.rotation.x = current.x;
      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (running || reducedMotion) return;
      running = true;
      const tick = () => {
        if (!running) return;
        renderFrame();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      stopLoop();
      setWebglFailed(true);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.y = ((event.clientX / window.innerWidth) - 0.5) * 2 * POINTER_AMPLITUDE;
      pointer.x = -((event.clientY / window.innerHeight) - 0.5) * 2 * POINTER_AMPLITUDE;
    };

    const onResize = () => {
      fitCamera();
      if (reducedMotion) {
        renderFrame();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (activeRef.current) {
        startLoop();
      }
    };

    fitCamera();

    if (reducedMotion) {
      renderFrame();
    } else {
      window.addEventListener("pointermove", onPointerMove);
      if (activeRef.current && !document.hidden) {
        startLoop();
      }
    }

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("webglcontextlost", onContextLost);

    controlsRef.current = {
      setActive: (value: boolean) => {
        if (value && !document.hidden) {
          startLoop();
        } else {
          stopLoop();
        }
      },
    };

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      controlsRef.current = null;
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    controlsRef.current?.setActive(active);
  }, [active]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <DotMatrixMM className="h-auto w-[min(84vw,620px)]" />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
    </div>
  );
}
