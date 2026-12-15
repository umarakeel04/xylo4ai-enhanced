import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  DirectionalLight,
  EdgesGeometry,
  Group,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PointLight,
  Raycaster,
  Scene,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Material } from 'three';
import { solutions } from '../../solutions';
import type { NetworkRenderer } from './types';

const nodePositions = [
  [-.98, .98],
  [.98, .98],
  [-.98, -.98],
  [.98, -.98],
] as const;

export function createCoreNetwork(canvas: HTMLCanvasElement): NetworkRenderer | null {
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' } as const;
  const context = canvas.getContext('webgl2', options);
  if (!context || !('drawingBufferWidth' in context)) return null;

  const renderer = new WebGLRenderer({ canvas, context, ...options });
  renderer.setClearColor(0x0e1b1a, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, .1, 30);
  const processor = new Group();
  processor.rotation.order = 'YXZ';
  scene.add(processor);

  const key = new DirectionalLight('#e7faff', 2.8);
  key.position.set(2, 5, 4);
  const rim = new DirectionalLight('#a1baff', 1.5);
  rim.position.set(-4, 2, -4);
  scene.add(key, rim, new AmbientLight('#c9ebdb', .85));

  const metal = new MeshStandardMaterial({ color: '#304941', metalness: .5, roughness: .4 });
  const board = new MeshStandardMaterial({ color: '#142b24', metalness: .35, roughness: .44 });
  const outline = new LineBasicMaterial({ color: '#709084', transparent: true, opacity: .55 });

  function plate(geometry: BoxGeometry, material: MeshStandardMaterial, y: number) {
    const group = new Group();
    group.position.y = y;
    group.add(new Mesh(geometry, material), new LineSegments(new EdgesGeometry(geometry), outline));
    return group;
  }

  processor.add(
    plate(new BoxGeometry(2.96, .16, 2.96), metal, -.38),
    plate(new BoxGeometry(2.82, .19, 2.82), board, -.21),
    plate(new BoxGeometry(1.02, .13, 1.02), metal, -.06),
  );

  // Package pins share a geometry and material to keep the model lightweight.
  const pinGeometry = new BoxGeometry(.22, .065, .095);
  const pinMaterial = new MeshStandardMaterial({ color: '#9baf81', metalness: .42, roughness: .42 });
  for (let i = 0; i < 9; i++) {
    const offset = (i - 4) * .245;
    for (const edge of [-1, 1]) {
      const side = new Mesh(pinGeometry, pinMaterial);
      const end = new Mesh(pinGeometry, pinMaterial);
      side.position.set(edge * 1.48, -.29, offset);
      end.position.set(offset, -.29, edge * 1.48);
      end.rotation.y = Math.PI / 2;
      processor.add(side, end);
    }
  }

  const ring = new Mesh(
    new TorusGeometry(.64, .012, 6, 52),
    new MeshStandardMaterial({ color: '#9cbcb1', emissive: '#6c9d86', emissiveIntensity: .35 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -.1;
  processor.add(ring);

  const coreMaterial = new MeshStandardMaterial({ color: '#c8f47a', emissive: '#c8f47a', emissiveIntensity: .5, roughness: .34, metalness: .2, flatShading: true });
  const crystal = new Mesh(new IcosahedronGeometry(.48, 0), coreMaterial);
  const coreLight = new PointLight('#c8f47a', 2.6, 2.5, 1.8);
  coreLight.position.y = .52;
  processor.add(crystal, coreLight);

  const nodeGeometry = new OctahedronGeometry(.22);
  const padGeometry = new BoxGeometry(.48, .075, .48);
  const nodes = nodePositions.map(([x, z], index) => {
    const { color } = solutions[index];
    const pad = new Mesh(padGeometry, metal);
    pad.position.set(x, -.08, z);

    const point = new Mesh(nodeGeometry, new MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: .18,
      metalness: .2,
      roughness: .4,
    }));
    point.position.set(x, .19, z);
    point.rotation.y = Math.PI / 4;
    point.userData.agentIndex = index;

    const traceMaterial = new LineBasicMaterial({ color, transparent: true, opacity: .38 });
    const trace = new Line(new BufferGeometry().setFromPoints([
      new Vector3(Math.sign(x) * .42, -.108, Math.sign(z) * .29),
      new Vector3(x * .68, -.108, Math.sign(z) * .29),
      new Vector3(x * .68, -.108, z),
      new Vector3(x, -.108, z),
    ]), traceMaterial);
    processor.add(pad, point, trace);
    return { point, traceMaterial };
  });

  const ray = new Raycaster();
  const pointer = new Vector2();
  let width = 0;
  let height = 0;
  let selected = -1;

  return {
    resize(nextWidth, nextHeight, pixelRatio) {
      width = nextWidth;
      height = nextHeight;
      camera.aspect = width / Math.max(height, 1);
      const distance = 1 / Math.min(camera.aspect, 1);
      camera.position.set(0, 2.6 * distance, 6.45 * distance);
      camera.lookAt(0, .05, 0);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(pixelRatio, 1.5));
      renderer.setSize(width, height, false);
    },
    draw(view, active) {
      if (!width || !height) return;
      if (selected !== active) {
        selected = active;
        const { color } = solutions[active];
        coreMaterial.color.set(color);
        coreMaterial.emissive.set(color);
        coreLight.color.set(color);
        nodes.forEach(({ point, traceMaterial }, index) => {
          point.scale.setScalar(index === active ? 1.24 : 1);
          point.material.emissiveIntensity = index === active ? .85 : .18;
          traceMaterial.opacity = index === active ? .92 : .38;
        });
      }

      processor.rotation.set(view.pitch, view.yaw, 0);
      crystal.position.y = .49 + Math.sin(view.time * 1.8) * .06;
      crystal.rotation.set(.12, .2 + view.time * .58, .12);
      renderer.render(scene, camera);
    },
    hitTest(x, y) {
      if (!width || !height) return;
      // Raycasting finds the frontmost node along the pointer's line of sight.
      pointer.set(x / width * 2 - 1, 1 - y / height * 2);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObject(processor, true).find(({ object }) => object instanceof Mesh);
      const index = hit?.object.userData.agentIndex;
      return typeof index === 'number' ? index : undefined;
    },
    dispose() {
      const resources = new Set<BufferGeometry | Material>();
      scene.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Line)) return;
        resources.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
          resources.add(material);
        }
      });
      for (const resource of resources) resource.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
