import {
  BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, Mesh,
  MeshStandardMaterial, Shape, TorusGeometry,
} from 'three';
import type { BufferGeometry, Material } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { ModelObject } from '../../visual-workflows';

export type Finish = {
  accent: MeshStandardMaterial;
  light: MeshStandardMaterial;
  metal: MeshStandardMaterial;
  dark: MeshStandardMaterial;
};

export function addMesh(
  group: Group, geometry: BufferGeometry, material: Material, x: number, y: number, z: number,
) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

export function block(
  group: Group, material: Material, size: [number, number, number],
  position: [number, number, number], radius = .035,
) {
  const geometry = radius ? new RoundedBoxGeometry(...size, 2, radius) : new BoxGeometry(...size);
  return addMesh(group, geometry, material, ...position);
}

export function buildObject(kind: ModelObject, { accent, light, metal, dark }: Finish) {
  const group = new Group();

  switch (kind) {
    case 'database':
      for (const y of [.18, .48, .78, 1.08]) {
        addMesh(group, new CylinderGeometry(.5, .5, .2, 36), metal, 0, y, 0);
        addMesh(group, new CylinderGeometry(.505, .505, .027, 36), accent, 0, y + .075, 0);
        block(group, light, [.084, .042, .028], [.15, y, .476]);
      }
      addMesh(group, new CylinderGeometry(.37, .37, .031, 36), dark, 0, 1.192, 0);
      break;

    case 'chart':
      [.35, .66, 1.03, 1.29].forEach((height, index) => {
        const x = (index - 1.5) * .28;
        block(group, index === 3 ? accent : metal, [.19, height, .38], [x, .04 + height / 2, 0]);
        block(group, index === 3 ? light : accent, [.195, .052, .385], [x, height + .03, 0], .018);
      });
      break;

    case 'calendar':
      block(group, metal, [1.14, .99, .21], [0, .58, 0]);
      block(group, dark, [1.06, .9, .047], [0, .57, .116]);
      block(group, accent, [1.02, .21, .052], [0, .907, .143]);
      for (const x of [-.33, .33]) {
        const ring = addMesh(group, new TorusGeometry(.092, .027, 8, 18), light, x, 1.09, .035);
        ring.rotation.y = Math.PI / 2;
      }
      for (let index = 0; index < 12; index++) {
        block(group, index === 6 ? light : metal, [.112, .102, .022],
          [(index % 4 - 1.5) * .212, .687 - Math.floor(index / 4) * .174, .151], .024);
      }
      break;

    case 'document':
      block(group, metal, [.87, 1.19, .16], [0, .66, 0]);
      block(group, dark, [.78, 1.09, .045], [0, .66, .086]);
      block(group, accent, [.52, .14, .047], [-.068, 1.015, .117]);
      [.56, .43, .54].forEach((length, row) => {
        block(group, light, [length, .046, .021], [(length - .57) / 2, .786 - row * .136, .12], .016);
      });
      block(group, accent, [.2, .08, .035], [.2, .279, .118]);
      break;

    case 'chat': {
      block(group, metal, [.83, .56, .14], [.25, .48, -.194], .11);
      block(group, accent, [1.09, .69, .22], [-.08, .76, .098], .12);
      block(group, dark, [.96, .54, .042], [-.08, .76, .212], .085);
      const pointer = block(group, accent, [.22, .22, .18], [-.36, .44, .092]);
      pointer.rotation.z = Math.PI / 4;
      for (const x of [-.3, -.08, .14]) {
        addMesh(group, new IcosahedronGeometry(.062, 1), light, x, .76, .25);
      }
      break;
    }

    case 'browser':
      block(group, metal, [1.27, .96, .18], [0, .665, 0]);
      block(group, dark, [1.17, .86, .052], [0, .665, .103]);
      block(group, accent, [1.13, .18, .058], [0, 1, .132]);
      for (const x of [-.45, -.32, -.19]) {
        addMesh(group, new IcosahedronGeometry(.027, 1), dark, x, 1, .17);
      }
      block(group, metal, [.33, .52, .032], [-.345, .598, .135]);
      for (const y of [.76, .56, .385]) {
        block(group, light, [.49, .047, .025], [.194, y, .145], .017);
      }
      block(group, metal, [.44, .102, .35], [0, .123, -.025]);
      break;

    case 'bag':
      block(group, metal, [.91, .84, .59], [0, .48, 0], .09);
      block(group, accent, [.73, .65, .05], [0, .484, .301], .065);
      addMesh(group, new TorusGeometry(.229, .045, 10, 30, Math.PI), light, 0, .87, .034);
      block(group, dark, [.24, .18, .035], [0, .47, .339]);
      break;

    case 'boxes':
      for (const [x, y, z, size] of [[-.26, .294, .11, .54], [.28, .249, -.15, .45], [-.14, .752, .07, .35]]) {
        block(group, metal, [size, size, size], [x, y, z]);
        block(group, accent, [size * .2, .028, size], [x, y + size / 2, z]);
        block(group, light, [size * .35, size * .18, .023], [x + size * .15, y, z + size / 2]);
      }
      break;

    case 'school': {
      const base = addMesh(group, new CylinderGeometry(.37, .335, .27, 24), metal, 0, .59, 0);
      base.scale.z = .82;
      const cap = block(group, accent, [.99, .096, .99], [0, .784, 0]);
      cap.rotation.y = Math.PI / 4;
      block(group, light, [.036, .041, .61], [0, .844, .263], .014);
      block(group, light, [.035, .23, .037], [0, .75, .556], .014);
      block(group, light, [.074, .139, .074], [0, .571, .556], .018);
      break;
    }

    case 'health':
      block(group, metal, [1.04, 1.01, .29], [0, .62, 0], .12);
      block(group, dark, [.88, .85, .066], [0, .62, .152], .075);
      block(group, accent, [.59, .18, .085], [0, .62, .198]);
      block(group, accent, [.18, .6, .089], [0, .62, .199]);
      break;

    case 'house': {
      block(group, metal, [.96, .68, .74], [0, .38, 0]);
      const roof = new Shape().moveTo(-.6, .69).lineTo(.6, .69).lineTo(0, 1.23).closePath();
      addMesh(group, new ExtrudeGeometry(roof, { depth: .79, bevelEnabled: true, bevelSize: .022, bevelThickness: .02, bevelSegments: 2, steps: 1 }), accent, 0, 0, -.395);
      block(group, dark, [.217, .398, .033], [-.225, .246, .383]);
      block(group, light, [.21, .21, .037], [.22, .427, .381]);
      break;
    }

    case 'processor':
      block(group, metal, [1.03, .87, .21], [0, .66, 0]);
      block(group, dark, [.83, .66, .084], [0, .66, .108]);
      block(group, accent, [.46, .4, .082], [0, .66, .172]);
      addMesh(group, new IcosahedronGeometry(.133, 0), light, 0, .66, .238);
      for (const x of [-.39, -.13, .13, .39]) {
        for (const y of [.181, 1.14]) block(group, light, [.075, .115, .085], [x, y, 0]);
      }
      for (const y of [.36, .56, .76, .96]) {
        for (const x of [-.562, .562]) block(group, light, [.115, .066, .085], [x, y, 0]);
      }
      break;
  }

  return group;
}
