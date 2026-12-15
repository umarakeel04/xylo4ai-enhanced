import {
  AmbientLight, Color, DirectionalLight, Group, Mesh, MeshStandardMaterial, PerspectiveCamera,
  Raycaster, Scene, TorusGeometry, Vector2, WebGLRenderer,
} from 'three';
import type { BufferGeometry, Material, Object3D } from 'three';
import type { ModelSteps } from '../../visual-workflows';
import { addMesh, block, buildObject } from './objects';

export type ModelView = { pitch: number; yaw: number };

export function createWorkflowRenderer(canvas: HTMLCanvasElement, steps: ModelSteps, color: string) {
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' } as const;
  const context = canvas.getContext('webgl2', options);
  if (!context || !('drawingBufferWidth' in context)) return null;

  const renderer = new WebGLRenderer({ ...options, canvas, context });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, .1, 40);
  const model = new Group();
  model.rotation.order = 'YXZ';
  scene.add(model);

  const key = new DirectionalLight('#f1f9f4', 2.55);
  key.position.set(-3, 6, 4);
  const edge = new DirectionalLight('#98c5ff', 1.55);
  edge.position.set(5, 4, -5);
  scene.add(key, edge, new AmbientLight('#cde7e1', 1.4));

  const chassis = new MeshStandardMaterial({ color: '#182e2c', metalness: .48, roughness: .44 });
  const rail = new MeshStandardMaterial({ color: '#426a64', metalness: .38, roughness: .38 });
  const groundColor = new Color('#23483e');
  const hue = new Color(color);
  const pale = new Color('#c0d8d5');
  block(model, chassis, [6.05, .185, 1.76], [0, -.24, 0], .11);
  block(model, rail, [5.96, .038, 1.68], [0, -.133, 0], .018);
  block(model, chassis, [5.87, .044, 1.62], [0, -.099, 0], .017);

  const nodes = steps.map(({ object }, index) => {
    const node = new Group();
    node.position.x = (index - 1) * 1.95;
    node.userData.step = index;
    model.add(node);

    const accent = new MeshStandardMaterial({ color: pale, emissive: hue, emissiveIntensity: .13, metalness: .27, roughness: .35 });
    const light = new MeshStandardMaterial({ color: '#ebfffb', emissive: hue, emissiveIntensity: .1, roughness: .37 });
    const metal = new MeshStandardMaterial({ color: '#547570', metalness: .35, roughness: .44 });
    const dark = new MeshStandardMaterial({ color: '#1c3436', metalness: .3, roughness: .46 });
    const platform = new MeshStandardMaterial({ color: groundColor, emissive: hue, emissiveIntensity: .05, roughness: .5 });
    const ring = new MeshStandardMaterial({ color: pale, emissive: hue, emissiveIntensity: .1, metalness: .4, roughness: .36 });

    block(node, rail, [1.49, .12, 1.25], [0, -.041, 0], .08);
    block(node, platform, [1.36, .057, 1.13], [0, .042, 0], .056);
    const band = addMesh(node, new TorusGeometry(.519, .012, 8, 56), ring, 0, .077, 0);
    band.rotation.x = Math.PI / 2;
    block(node, ring, [.56, .027, .049], [0, .023, .608], .012);

    const sculpture = buildObject(object, { accent, light, metal, dark });
    sculpture.position.y = .09;
    node.add(sculpture);

    if (index < 2) {
      for (const x of [.793, .945, 1.097]) {
        const segment = block(node, rail, [.092, .028, .074], [x, -.061, 0], .013);
        segment.rotation.y = Math.PI / 4;
      }
    }
    return { accent, platform, ring };
  });

  const ray = new Raycaster();
  const pointer = new Vector2();
  let width = 0;
  let height = 0;
  let active = -1;

  return {
    resize(nextWidth: number, nextHeight: number) {
      width = nextWidth;
      height = nextHeight;
      camera.aspect = width / Math.max(height, 1);
      const distance = Math.max(1, 1.76 / camera.aspect);
      camera.position.set(2.65 * distance, 4.0 * distance, 7.65 * distance);
      camera.lookAt(0, .19, 0);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
    },
    draw(view: ModelView, selected: number) {
      if (!width || !height) return;
      if (active !== selected) {
        active = selected;
        nodes.forEach(({ accent, platform, ring }, index) => {
          const focused = index === selected;
          accent.color.copy(focused ? hue : pale);
          accent.emissiveIntensity = focused ? .39 : .08;
          platform.emissiveIntensity = focused ? .19 : .035;
          ring.color.copy(focused ? hue : pale);
          ring.emissiveIntensity = focused ? .72 : .08;
        });
      }
      model.rotation.set(view.pitch, view.yaw, 0);
      renderer.render(scene, camera);
    },
    hit(x: number, y: number) {
      if (!width || !height) return;
      pointer.set(x / width * 2 - 1, 1 - y / height * 2);
      ray.setFromCamera(pointer, camera);
      let target: Object3D | null = ray.intersectObject(model, true)[0]?.object ?? null;
      while (target && target !== model) {
        const index = target.userData.step;
        if (typeof index === 'number') return index;
        target = target.parent;
      }
    },
    dispose() {
      const resources = new Set<BufferGeometry | Material>();
      model.traverse((item) => {
        if (!(item instanceof Mesh)) return;
        resources.add(item.geometry);
        for (const material of Array.isArray(item.material) ? item.material : [item.material]) {
          resources.add(material);
        }
      });
      for (const resource of resources) resource.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
