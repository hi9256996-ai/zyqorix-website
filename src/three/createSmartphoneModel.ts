import * as THREE from 'three';

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export interface SmartphoneRig {
  root: THREE.Group;
  phoneBody: THREE.Group;
  orbitRing: THREE.Mesh;
  secondaryRing: THREE.Mesh;
  shards: THREE.Mesh[];
  screenMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSmartphoneModel(
  screenTexture: THREE.Texture,
  isSoftwareGl: boolean
): SmartphoneRig {
  const root = new THREE.Group();
  const phoneBody = new THREE.Group();
  root.add(phoneBody);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials with realistic roughness & metalness contrast (>= 0.25 delta between parts)
  const titaniumFrameMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1b1e2e,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
    })
  );

  const matteBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b0d17,
      metalness: 0.28,
      roughness: 0.62,
    })
  );

  const bezelGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x05060b,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );

  const cameraRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      metalness: 0.88,
      roughness: 0.24,
      emissive: 0x3b1378,
      emissiveIntensity: 0.35,
    })
  );

  const lensGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x09131e,
      metalness: 0.2,
      roughness: 0.04,
      clearcoat: 1.0,
      ior: 1.65,
      transmission: isSoftwareGl ? 0 : 0.45,
    })
  );

  const cyanTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.35,
      metalness: 0.4,
      roughness: 0.25,
    })
  );

  const purpleTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.15,
      metalness: 0.4,
      roughness: 0.25,
    })
  );

  // 1. Primary Silhouette: Extruded beveled titanium chassis
  const width = 2.02;
  const height = 4.18;
  const depth = 0.17;
  const bodyShape = createRoundedRectShape(width, height, 0.26);
  const chassisGeo = trackGeo(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.028,
      bevelSegments: 4,
      curveSegments: 16,
    })
  );
  chassisGeo.center();
  const chassisMesh = new THREE.Mesh(chassisGeo, titaniumFrameMat);
  chassisMesh.castShadow = !isSoftwareGl;
  chassisMesh.receiveShadow = !isSoftwareGl;
  phoneBody.add(chassisMesh);

  // 2. Front Glass Bezel Layer
  const frontGlassShape = createRoundedRectShape(width - 0.04, height - 0.04, 0.24);
  const frontGlassGeo = trackGeo(new THREE.ShapeGeometry(frontGlassShape, 16));
  const frontGlassMesh = new THREE.Mesh(frontGlassGeo, bezelGlassMat);
  frontGlassMesh.position.z = depth / 2 + 0.033;
  phoneBody.add(frontGlassMesh);

  // 3. Active OLED Display Screen (with conceptual ZYQORIX UI texture)
  const screenW = width - 0.16;
  const screenH = height - 0.2;
  const screenGeo = trackGeo(new THREE.PlaneGeometry(screenW, screenH));
  const screenMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: screenTexture,
      emissiveMap: screenTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.78,
      roughness: 0.14,
      metalness: 0.08,
    })
  );
  const screenMesh = new THREE.Mesh(screenGeo, screenMaterial);
  screenMesh.position.z = depth / 2 + 0.036;
  phoneBody.add(screenMesh);

  // 4. Front Speaker Slit & Punch-Hole Camera
  const speakerGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.024, 0.01));
  const speakerMesh = new THREE.Mesh(speakerGeo, titaniumFrameMat);
  speakerMesh.position.set(0, height / 2 - 0.055, depth / 2 + 0.037);
  phoneBody.add(speakerMesh);

  const frontCamGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 20));
  const frontCamMesh = new THREE.Mesh(frontCamGeo, bezelGlassMat);
  frontCamMesh.rotation.x = Math.PI / 2;
  frontCamMesh.position.set(0, height / 2 - 0.19, depth / 2 + 0.038);
  phoneBody.add(frontCamMesh);

  // 5. Rear Matte Carbon Backplate
  const backPlateShape = createRoundedRectShape(width - 0.08, height - 0.08, 0.23);
  const backPlateGeo = trackGeo(new THREE.ShapeGeometry(backPlateShape, 16));
  const backPlateMesh = new THREE.Mesh(backPlateGeo, matteBackMat);
  backPlateMesh.rotation.y = Math.PI;
  backPlateMesh.position.z = -(depth / 2 + 0.033);
  phoneBody.add(backPlateMesh);

  // 6. Rear Camera Island + Triple Optical Lenses
  const islandShape = createRoundedRectShape(0.76, 1.08, 0.15);
  const islandGeo = trackGeo(
    new THREE.ExtrudeGeometry(islandShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
    })
  );
  islandGeo.center();
  const islandMesh = new THREE.Mesh(islandGeo, titaniumFrameMat);
  islandMesh.position.set(0.44, 1.24, -(depth / 2 + 0.065));
  phoneBody.add(islandMesh);

  const lensRingGeo = trackGeo(new THREE.TorusGeometry(0.145, 0.02, 12, 28));
  const lensCoreGeo = trackGeo(new THREE.CylinderGeometry(0.135, 0.135, 0.04, 24));
  const lensOffsets: [number, number][] = [
    [0.29, 1.5],
    [0.29, 0.98],
    [0.61, 1.24],
  ];
  lensOffsets.forEach(([lx, ly]) => {
    const ring = new THREE.Mesh(lensRingGeo, cameraRingMat);
    ring.position.set(lx, ly, -(depth / 2 + 0.11));
    phoneBody.add(ring);

    const core = new THREE.Mesh(lensCoreGeo, lensGlassMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(lx, ly, -(depth / 2 + 0.098));
    phoneBody.add(core);
  });

  // 7. Rear Illuminated Z-Strip Accent
  const rearStripGeo = trackGeo(new THREE.BoxGeometry(0.62, 0.04, 0.015));
  const rearStripTop = new THREE.Mesh(rearStripGeo, cyanTrimMat);
  rearStripTop.position.set(0, -0.18, -(depth / 2 + 0.04));
  phoneBody.add(rearStripTop);

  const rearStripDiag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.04, 0.015)), purpleTrimMat);
  rearStripDiag.rotation.z = 0.72;
  rearStripDiag.position.set(0, -0.44, -(depth / 2 + 0.04));
  phoneBody.add(rearStripDiag);

  const rearStripBot = new THREE.Mesh(rearStripGeo, cyanTrimMat);
  rearStripBot.position.set(0, -0.7, -(depth / 2 + 0.04));
  phoneBody.add(rearStripBot);

  // 8. Precision Machined Side Buttons (Power + Volume Rocker + Trigger Accent)
  const powerBtnGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.36, 0.055));
  const powerBtn = new THREE.Mesh(powerBtnGeo, purpleTrimMat);
  powerBtn.position.set(width / 2 + 0.034, 0.56, 0);
  phoneBody.add(powerBtn);

  const volUpBtn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.42, 0.05)), titaniumFrameMat);
  volUpBtn.position.set(-(width / 2 + 0.034), 0.72, 0);
  phoneBody.add(volUpBtn);

  const volDownBtn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.42, 0.05)), titaniumFrameMat);
  volDownBtn.position.set(-(width / 2 + 0.034), 0.16, 0);
  phoneBody.add(volDownBtn);

  // 9. Orbital Futuristic Telemetry Rings around the phone
  const orbitRingGeo = trackGeo(new THREE.TorusGeometry(2.68, 0.016, 12, 96));
  const orbitRing = new THREE.Mesh(orbitRingGeo, cyanTrimMat);
  orbitRing.rotation.x = Math.PI * 0.44;
  orbitRing.rotation.y = Math.PI * 0.14;
  root.add(orbitRing);

  const secondaryRingGeo = trackGeo(new THREE.TorusGeometry(3.08, 0.012, 10, 96));
  const secondaryRing = new THREE.Mesh(secondaryRingGeo, purpleTrimMat);
  secondaryRing.rotation.x = -Math.PI * 0.36;
  secondaryRing.rotation.y = -Math.PI * 0.2;
  root.add(secondaryRing);

  // 10. Floating Faceted Geometric Gaming Shards
  const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
  const shardPositions: [number, number, number, number][] = [
    [-2.25, 1.35, -0.55, 1.0],
    [2.3, 1.05, 0.45, 0.85],
    [-2.1, -1.25, 0.65, 0.78],
    [2.15, -1.4, -0.65, 1.1],
    [0.2, 2.55, -1.1, 0.72],
    [-0.55, -2.55, -0.85, 0.8],
  ];

  const shards: THREE.Mesh[] = shardPositions.map(([x, y, z, s], idx) => {
    const mat = idx % 2 === 0 ? titaniumFrameMat : idx % 3 === 0 ? cyanTrimMat : purpleTrimMat;
    const shard = new THREE.Mesh(shardGeo, mat);
    shard.position.set(x, y, z);
    shard.scale.set(s, s * 1.45, s);
    shard.userData = { baseY: y, phase: idx * 1.15, speed: 0.7 + idx * 0.12 };
    root.add(shard);
    return shard;
  });

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    root,
    phoneBody,
    orbitRing,
    secondaryRing,
    shards,
    screenMaterial,
    dispose,
  };
}
