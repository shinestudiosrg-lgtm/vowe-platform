'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface VoweScene3DProps {
  accentColor: string;
  variant?: 'cover' | 'hero';
  animStyle?: string;
}

export default function VoweScene3D({ accentColor, variant = 'hero', animStyle = 'petals' }: VoweScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    const width = el.clientWidth || window.innerWidth;
    const height = el.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.z = 7;

    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xfff5e1, 1.4);
    dirLight.position.set(5, 6, 6);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(accentColor, 1.2, 20);
    pointLight.position.set(-4, 2, 4);
    scene.add(pointLight);

    const metalMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      metalness: 0.85,
      roughness: 0.18,
      emissive: accentColor,
      emissiveIntensity: 0.15,
    });

    // 1. Primary 3D Hero/Cover Objects (varies per theme animStyle)
    const isStarOrAurora = animStyle === 'stars' || animStyle === 'aurora';
    const isWaves = animStyle === 'waves';
    const isMinimal = animStyle === 'minimal';
    const isGold = animStyle === 'gold-embers';

    const ringGeo = isWaves
      ? new THREE.TorusKnotGeometry(0.62, 0.08, 64, 12, 2, 3)
      : isMinimal
        ? new THREE.TorusGeometry(0.95, 0.035, 12, 48)
        : new THREE.TorusGeometry(0.85, 0.07, 16, 48);

    const ring1 = new THREE.Mesh(ringGeo, metalMat);
    ring1.position.set(variant === 'cover' ? -2.2 : -2.6, 1.1, -0.5);
    scene.add(ring1);

    const ring2 = new THREE.Mesh(ringGeo, metalMat);
    ring2.position.set(variant === 'cover' ? 2.2 : 2.6, -0.9, -0.8);
    ring2.scale.setScalar(0.75);
    scene.add(ring2);

    // 2. Secondary 3D Accent Mesh (Crystal / Diamond / Wireframe / Extruded Heart)
    let secondaryGeo: THREE.BufferGeometry;
    if (isStarOrAurora || isGold) {
      secondaryGeo = new THREE.OctahedronGeometry(0.45, 0);
    } else if (isMinimal) {
      secondaryGeo = new THREE.IcosahedronGeometry(0.48, 0);
    } else {
      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, 0.5);
      heartShape.bezierCurveTo(0, 0.5, -0.25, 0, -0.5, 0);
      heartShape.bezierCurveTo(-1, 0, -1, 0.7, -1, 0.7);
      heartShape.bezierCurveTo(-1, 1.1, -0.6, 1.54, 0, 1.9);
      heartShape.bezierCurveTo(0.6, 1.54, 1, 1.1, 1, 0.7);
      heartShape.bezierCurveTo(1, 0.7, 1, 0, 0.5, 0);
      heartShape.bezierCurveTo(0.25, 0, 0, 0.5, 0, 0.5);
      secondaryGeo = new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.25,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.05,
        bevelThickness: 0.05,
      });
    }
    const secondaryMat = isMinimal
      ? new THREE.MeshStandardMaterial({ color: accentColor, wireframe: true, metalness: 0.6, roughness: 0.2 })
      : metalMat;
    const secondaryMesh = new THREE.Mesh(secondaryGeo, secondaryMat);
    if (!isStarOrAurora && !isGold && !isMinimal) {
      secondaryMesh.rotation.z = Math.PI;
      secondaryMesh.scale.setScalar(0.32);
    }
    secondaryMesh.position.set(variant === 'cover' ? 1.8 : -1.8, -1.5, 0.2);
    scene.add(secondaryMesh);

    // 3. 3D Floating Particles
    const count = 90;
    const posArr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      posArr[i * 3] = (Math.random() - 0.5) * 14;
      posArr[i * 3 + 1] = (Math.random() - 0.5) * 12;
      posArr[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const ptsMat = new THREE.PointsMaterial({ color: accentColor, size: 0.07, transparent: true, opacity: 0.75 });
    const particles = new THREE.Points(ptsGeo, ptsMat);
    scene.add(particles);

    let frameId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      ring1.rotation.x = Math.sin(t * 0.6) * 0.5;
      ring1.rotation.y = t * 0.5;
      ring1.position.y = 1.1 + Math.sin(t * 0.8) * 0.25;

      ring2.rotation.x = Math.cos(t * 0.5) * 0.6;
      ring2.rotation.y = -t * 0.45;
      ring2.position.y = -0.9 + Math.cos(t * 0.7) * 0.25;

      secondaryMesh.rotation.y = t * 0.7;
      secondaryMesh.position.y = -1.5 + Math.sin(t * 0.9) * 0.22;

      particles.rotation.y = t * 0.04;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      ringGeo.dispose();
      secondaryGeo.dispose();
      if (secondaryMat !== metalMat) secondaryMat.dispose();
      ptsGeo.dispose();
      metalMat.dispose();
      ptsMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [accentColor, variant, animStyle]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
      aria-hidden="true"
    />
  );
}
