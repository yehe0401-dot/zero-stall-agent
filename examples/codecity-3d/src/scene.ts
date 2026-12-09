import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CityBuilding, CityLayout } from './types';

function createWindowTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0B1221';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical structural columns
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = 0; x < 128; x += 32) {
    ctx.fillRect(x, 0, 2, 256);
  }

  // Glowing lit windows tinted with language color
  const cols = 6;
  const rows = 14;
  const padX = 5;
  const padY = 6;
  const w = (128 - padX * (cols + 1)) / cols;
  const h = (256 - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = ((r * 7 + c * 13) % 5) !== 0;
      ctx.fillStyle = lit ? baseHex : '#131D33';
      ctx.globalAlpha = lit ? (0.45 + ((r + c) % 3) * 0.2) : 0.6;
      ctx.fillRect(padX + c * (w + padX), padY + r * (h + padY), w, h);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class CodeCityScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private cityGroup: THREE.Group;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(-99, -99);
  private buildingMeshes: THREE.Mesh[] = [];
  private textureCache = new Map<string, THREE.CanvasTexture>();
  private hoveredMesh: THREE.Mesh | null = null;
  private selectedMesh: THREE.Mesh | null = null;
  private autoOrbit = true;
  private activeFilter: string | null = null;
  private currentLayout: CityLayout | null = null;
  private onHover: (b: CityBuilding | null) => void;
  private onSelect: (b: CityBuilding | null) => void;
  private animId = 0;
  private clock = new THREE.Clock();

  constructor(
    container: HTMLElement,
    onHover: (b: CityBuilding | null) => void,
    onSelect: (b: CityBuilding | null) => void
  ) {
    this.container = container;
    this.onHover = onHover;
    this.onSelect = onSelect;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#050914');
    this.scene.fog = new THREE.FogExp2('#050914', 0.0085);

    this.camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      500
    );
    this.camera.position.set(34, 28, 38);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 160;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.55;

    this.cityGroup = new THREE.Group();
    this.scene.add(this.cityGroup);

    this._setupEnvironment();
    this._bindEvents();
    this._animate();
  }

  private _setupEnvironment() {
    // Cyber lighting rig
    const hemi = new THREE.HemisphereLight('#7DD3FC', '#0F172A', 0.9);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#E0F2FE', 1.6);
    key.position.set(35, 55, 25);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 5;
    key.shadow.camera.far = 160;
    const d = 55;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#A855F7', 0.75);
    rim.position.set(-40, 22, -35);
    this.scene.add(rim);

    // Infinite cyber ground plane + subtle grid
    const groundGeo = new THREE.PlaneGeometry(400, 400);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#070D1C',
      roughness: 0.85,
      metalness: 0.2,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const grid = new THREE.GridHelper(220, 60, '#1E3A5F', '#0F1D36');
    grid.position.y = 0;
    this.scene.add(grid);

    // Starfield dome
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 130 + Math.random() * 90;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = 18 + r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: '#93C5FD', size: 0.65, transparent: true, opacity: 0.75 });
    this.scene.add(new THREE.Points(starGeo, starMat));
  }

  private _getTexture(color: string): THREE.CanvasTexture {
    if (!this.textureCache.has(color)) {
      this.textureCache.set(color, createWindowTexture(color));
    }
    return this.textureCache.get(color)!;
  }

  public loadLayout(layout: CityLayout) {
    this.currentLayout = layout;
    this.activeFilter = null;
    this.hoveredMesh = null;
    this.selectedMesh = null;
    this.buildingMeshes = [];

    while (this.cityGroup.children.length > 0) {
      const child = this.cityGroup.children[0];
      this.cityGroup.remove(child);
    }

    // 1. District plinths with neon rim outlines
    for (const dist of layout.districts) {
      const plinthGeo = new THREE.BoxGeometry(dist.width, 0.32, dist.depth);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: '#0D172B',
        roughness: 0.6,
        metalness: 0.35,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.set(dist.x, 0.16, dist.z);
      plinth.receiveShadow = true;
      this.cityGroup.add(plinth);

      const edges = new THREE.EdgesGeometry(plinthGeo);
      const lineMat = new THREE.LineBasicMaterial({ color: dist.color, transparent: true, opacity: 0.65 });
      const rim = new THREE.LineSegments(edges, lineMat);
      rim.position.copy(plinth.position);
      this.cityGroup.add(rim);
    }

    // 2. Skyscraper buildings
    for (const b of layout.buildings) {
      const geo = new THREE.BoxGeometry(b.width, b.height, b.depth);
      const tex = this._getTexture(b.color);
      const sideMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: '#FFFFFF',
        emissive: new THREE.Color(b.color),
        emissiveMap: tex,
        emissiveIntensity: 0.42,
        roughness: 0.35,
        metalness: 0.55,
      });
      const capMat = new THREE.MeshStandardMaterial({
        color: b.color,
        emissive: new THREE.Color(b.color),
        emissiveIntensity: 0.25,
        roughness: 0.4,
        metalness: 0.6,
      });

      const mesh = new THREE.Mesh(geo, [sideMat, sideMat, capMat, capMat, sideMat, sideMat]);
      mesh.position.set(b.x, 0.32 + b.height / 2, b.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { building: b, baseY: mesh.position.y };
      this.cityGroup.add(mesh);
      this.buildingMeshes.push(mesh);

      // Add a cyber beacon spire as a child of the building so it scales/moves cleanly with filters
      if (b.height >= 14) {
        const spireGeo = new THREE.CylinderGeometry(0.04, 0.08, 2.2, 6);
        const spireMat = new THREE.MeshBasicMaterial({ color: b.color });
        const spire = new THREE.Mesh(spireGeo, spireMat);
        spire.position.set(0, b.height / 2 + 1.1, 0);
        mesh.add(spire);
      }
    }

    this.setCameraPreset('overview');
  }

  public setLanguageFilter(lang: string | null) {
    this.activeFilter = lang;
    for (const mesh of this.buildingMeshes) {
      const b = mesh.userData.building as CityBuilding;
      const match = !lang || b.language === lang;
      mesh.scale.set(1, match ? 1 : 0.12, 1);
      mesh.position.y = match ? mesh.userData.baseY : 0.32 + (b.height * 0.12) / 2;
      const mats = mesh.material as THREE.MeshStandardMaterial[];
      mats.forEach((m) => {
        m.transparent = !match;
        m.opacity = match ? 1 : 0.18;
      });
    }
  }

  public setCameraPreset(preset: 'overview' | 'downtown' | 'top') {
    const span = this.currentLayout
      ? Math.max(this.currentLayout.bounds.width, this.currentLayout.bounds.depth)
      : 34;
    if (preset === 'overview') {
      this.camera.position.set(span * 0.85, span * 0.65, span * 0.92);
      this.controls.target.set(0, 4, 0);
    } else if (preset === 'downtown') {
      this.camera.position.set(span * 0.38, 13, span * 0.44);
      this.controls.target.set(0, 6, 0);
    } else {
      this.camera.position.set(0, span * 1.35, 0.01);
      this.controls.target.set(0, 0, 0);
    }
    this.controls.update();
  }

  public toggleAutoOrbit(): boolean {
    this.autoOrbit = !this.autoOrbit;
    this.controls.autoRotate = this.autoOrbit;
    return this.autoOrbit;
  }

  private _bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this._updateHover();
    });

    dom.addEventListener('click', () => {
      if (this.hoveredMesh) {
        this.selectedMesh = this.hoveredMesh;
        this.onSelect(this.hoveredMesh.userData.building as CityBuilding);
      }
    });

    window.addEventListener('resize', () => {
      const w = this.container.clientWidth;
      const h = Math.max(1, this.container.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  private _updateHover() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.buildingMeshes, false);
    const next = hits.length > 0 ? (hits[0].object as THREE.Mesh) : null;
    if (next !== this.hoveredMesh) {
      if (this.hoveredMesh) {
        const mats = this.hoveredMesh.material as THREE.MeshStandardMaterial[];
        mats.forEach((m) => (m.emissiveIntensity = 0.42));
      }
      this.hoveredMesh = next;
      if (this.hoveredMesh) {
        const mats = this.hoveredMesh.material as THREE.MeshStandardMaterial[];
        mats.forEach((m) => (m.emissiveIntensity = 1.15));
        this.renderer.domElement.style.cursor = 'pointer';
        this.onHover(this.hoveredMesh.userData.building as CityBuilding);
      } else {
        this.renderer.domElement.style.cursor = 'grab';
        this.onHover(null);
      }
    }
  }

  private _animate = () => {
    this.animId = requestAnimationFrame(this._animate);
    const t = this.clock.getElapsedTime();
    if (this.selectedMesh) {
      const mats = this.selectedMesh.material as THREE.MeshStandardMaterial[];
      const pulse = 0.75 + Math.sin(t * 5) * 0.35;
      mats.forEach((m) => (m.emissiveIntensity = pulse));
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public getStats() {
    return {
      buildings: this.buildingMeshes.length,
      districts: this.currentLayout?.districts.length || 0,
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      filter: this.activeFilter,
    };
  }

  public dispose() {
    cancelAnimationFrame(this.animId);
    this.renderer.dispose();
  }
}
