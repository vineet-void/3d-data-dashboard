"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RegionData } from "@/lib/types";
import { latLonToXYZ } from "@/lib/utils";

interface GlobeCanvasProps {
  regions: RegionData[];
}

export default function GlobeCanvas({ regions }: GlobeCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    globe: THREE.Mesh;
    markerGroup: THREE.Group;
    animFrame: number;
    isDragging: boolean;
    prevMouse: { x: number; y: number };
    rotSpeed: { x: number; y: number };
  } | null>(null);

  // Init Three.js once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = mount.clientWidth;
    const h = mount.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.z = 2.8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // Starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 1200;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) starPositions[i] = (Math.random() - 0.5) * 30;
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x4a6080, size: 0.04 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Globe base sphere
    const globeGeo = new THREE.SphereGeometry(1, 64, 64);
    const globeMat = new THREE.MeshPhongMaterial({
      color: 0x0a1628,
      emissive: 0x001428,
      transparent: true,
      opacity: 0.95,
      wireframe: false,
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globe);

    // Wireframe overlay
    const wireGeo = new THREE.SphereGeometry(1.002, 32, 32);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    globe.add(new THREE.Mesh(wireGeo, wireMat));

    // Atmosphere glow
    const atmosGeo = new THREE.SphereGeometry(1.08, 64, 64);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.04,
      side: THREE.BackSide,
    });
    scene.add(new THREE.Mesh(atmosGeo, atmosMat));

    // Outer ring
    const ringGeo = new THREE.TorusGeometry(1.15, 0.005, 8, 128);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.15 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    scene.add(ring);

    // Lights
    scene.add(new THREE.AmbientLight(0x223366, 2));
    const dirLight = new THREE.DirectionalLight(0x00d4ff, 1.5);
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);
    const backLight = new THREE.DirectionalLight(0x00ffcc, 0.5);
    backLight.position.set(-5, -3, -5);
    scene.add(backLight);

    // Marker group
    const markerGroup = new THREE.Group();
    globe.add(markerGroup);

    // Drag / auto-rotate
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    let rotSpeed = { x: 0, y: 0.002 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      rotSpeed = { x: dy * 0.005, y: dx * 0.005 };
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    // Touch support
    const onTouchStart = (e: TouchEvent) => {
      isDragging = true;
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      const dx = e.touches[0].clientX - prevMouse.x;
      const dy = e.touches[0].clientY - prevMouse.y;
      rotSpeed = { x: dy * 0.005, y: dx * 0.005 };
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    renderer.domElement.addEventListener("touchstart", onTouchStart);
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", onMouseUp);

    // Animate
    let animFrame = 0;
    const animate = () => {
      animFrame = requestAnimationFrame(animate);
      if (!isDragging) {
        rotSpeed.y *= 0.98;
        rotSpeed.x *= 0.98;
        rotSpeed.y += 0.0008;
      }
      globe.rotation.y += rotSpeed.y;
      globe.rotation.x += rotSpeed.x;
      globe.rotation.x = Math.max(-0.6, Math.min(0.6, globe.rotation.x));
      ring.rotation.z += 0.003;

      // Pulse markers
      markerGroup.children.forEach((child, i) => {
        if (child instanceof THREE.Mesh && child.userData.pulse) {
          const s = 1 + 0.3 * Math.sin(Date.now() * 0.003 + i * 1.2);
          child.scale.setScalar(s);
          (child.material as THREE.MeshBasicMaterial).opacity = 0.4 + 0.3 * Math.sin(Date.now() * 0.003 + i * 1.2);
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    // Resize
    const onResize = () => {
      if (!mount) return;
      const w2 = mount.clientWidth;
      const h2 = mount.clientHeight;
      camera.aspect = w2 / h2;
      camera.updateProjectionMatrix();
      renderer.setSize(w2, h2);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    sceneRef.current = { scene, camera, renderer, globe, markerGroup, animFrame, isDragging, prevMouse, rotSpeed };

    return () => {
      cancelAnimationFrame(animFrame);
      ro.disconnect();
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      renderer.domElement.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onMouseUp);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  // Update markers when regions change
  useEffect(() => {
    const ref = sceneRef.current;
    if (!ref) return;
    const { markerGroup } = ref;

    // Clear old markers
    while (markerGroup.children.length > 0) {
      const child = markerGroup.children[0];
      markerGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    }

    const maxVal = Math.max(...regions.map(r => r.value));

    regions.forEach((region) => {
      const [x, y, z] = latLonToXYZ(region.lat, region.lon, 1.01);
      const normalizedSize = 0.015 + (region.value / maxVal) * 0.04;

      // Spike bar
      const height = 0.05 + (region.value / maxVal) * 0.25;
      const barGeo = new THREE.CylinderGeometry(0.008, 0.004, height, 8);
      const hue = region.change > 0 ? 0x00d4ff : 0xff4d7d;
      const barMat = new THREE.MeshBasicMaterial({ color: hue, transparent: true, opacity: 0.9 });
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(x, y, z);
      bar.lookAt(0, 0, 0);
      bar.rotateX(Math.PI / 2);
      bar.translateZ(height / 2);
      markerGroup.add(bar);

      // Pulse ring
      const ringGeo = new THREE.RingGeometry(normalizedSize, normalizedSize + 0.012, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: hue,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(x, y, z);
      ring.lookAt(0, 0, 0);
      ring.userData.pulse = true;
      markerGroup.add(ring);

      // Dot
      const dotGeo = new THREE.SphereGeometry(0.012, 8, 8);
      const dotMat = new THREE.MeshBasicMaterial({ color: hue });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(x, y, z);
      markerGroup.add(dot);
    });
  }, [regions]);

  return <div ref={mountRef} style={{ width: "100%", height: "100%", cursor: "grab" }} />;
}
