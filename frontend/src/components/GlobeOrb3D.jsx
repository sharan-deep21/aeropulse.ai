import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D Atmospheric Particle Globe Orb.
 * Renders dynamic particulate dynamics, smog mitigation vectors, and clean air currents.
 */
export default function GlobeOrb3D({
  size = 320,
  isTyping = false,
  lifestyle = 'family',
  thinkingStage = null,
  isHero = false,
}) {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const particlesRef = useRef(null);
  const frameIdRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Dimensions
    const width = size;
    const height = size;

    // Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 240;

    // Renderer
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);
      rendererRef.current = renderer;
    } catch {
      // In non-WebGL / test environments, fail gracefully
      return;
    }

    // Geometry & Particle Construction
    const particleCount = 1800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    // Particle Color Palette based on lifestyle vertical
    const colorScheme = {
      family: new THREE.Color('#38bdf8'), // Sky Cyan
      commuter: new THREE.Color('#fbbf24'), // Amber
      senior: new THREE.Color('#2dd4bf'), // Mint Teal
      community: new THREE.Color('#818cf8'), // Indigo
    };

    const primaryColor = colorScheme[lifestyle] || colorScheme.family;
    const secondaryColor = new THREE.Color('#e2e8f0'); // Platinum

    const radius = 70;
    for (let i = 0; i < particleCount; i++) {
      // Golden Spiral Spherical Distribution
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const theta = Math.sqrt(particleCount * Math.PI) * phi;

      const variance = (Math.random() - 0.5) * 8;
      const r = radius + variance;

      positions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
      positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const mixedColor = Math.random() > 0.4 ? primaryColor : secondaryColor;
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Texture & Material
    const material = new THREE.PointsMaterial({
      size: 2.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    particlesRef.current = particles;

    // Atmospheric Core Glow Mesh
    const coreGeo = new THREE.SphereGeometry(radius * 0.72, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.08,
      wireframe: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / width - 0.5) * 2;
      mouseY = -((e.clientY - rect.top) / height - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation Loop
    const startTime = performance.now();
    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) * 0.001;

      // Dynamic rotation speed based on user actions
      let rotSpeed = 0.005;
      if (isTyping) rotSpeed = 0.025;
      if (thinkingStage) rotSpeed = 0.035;

      particles.rotation.y += rotSpeed;
      particles.rotation.x += (mouseY * 0.3 - particles.rotation.x) * 0.05;
      particles.rotation.z += (mouseX * 0.3 - particles.rotation.z) * 0.05;

      coreMesh.rotation.y -= rotSpeed * 0.5;

      // Particle breathing pulsation
      const pulse = 1 + Math.sin(elapsedTime * (isTyping ? 6 : 2)) * 0.04;
      particles.scale.set(pulse, pulse, pulse);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
      if (renderer) {
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      }
      geometry.dispose();
      material.dispose();
      coreGeo.dispose();
      coreMat.dispose();
    };
  }, [size, lifestyle]);

  // Dynamic reaction to isTyping and thinkingStage changes
  useEffect(() => {
    if (!particlesRef.current) return;
    const pulseFactor = isTyping ? 1.08 : 1.0;
    particlesRef.current.scale.set(pulseFactor, pulseFactor, pulseFactor);
  }, [isTyping, thinkingStage]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center transition-all duration-700 ${
        isHero ? 'scale-110 drop-shadow-[0_0_50px_rgba(56,189,248,0.3)]' : 'scale-100'
      }`}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Interactive 3D Atmospheric Air Quality Globe Orb"
    />
  );
}
