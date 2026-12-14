import * as THREE from 'three';
import type { BladeShape } from '../types/fan';

/**
 * Builds an extruded 3D blade geometry extending along +X from x = 0 (hub attachment)
 * to x ≈ 0.72 (tip), centered on Z, thin along Y.
 */
export function createBladeGeometry(shapeType: BladeShape): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();

  switch (shapeType) {
    case 'classic': {
      // Traditional ceiling fan blade: narrow root, flares gently, rounded beveled tip
      shape.moveTo(0.0, -0.055);
      shape.lineTo(0.58, -0.095);
      shape.quadraticCurveTo(0.73, -0.092, 0.73, 0.0);
      shape.quadraticCurveTo(0.73, 0.092, 0.58, 0.095);
      shape.lineTo(0.0, 0.055);
      shape.closePath();
      break;
    }

    case 'modern': {
      // Sleek tapered aerodynamic designer blade
      shape.moveTo(0.0, -0.068);
      shape.bezierCurveTo(0.24, -0.095, 0.52, -0.068, 0.76, -0.025);
      shape.quadraticCurveTo(0.8, 0.0, 0.76, 0.025);
      shape.bezierCurveTo(0.52, 0.068, 0.24, 0.095, 0.0, 0.068);
      shape.closePath();
      break;
    }

    case 'rectangular': {
      // Iconic straight-sided Nordik rectangular blade with crisp slightly rounded corners
      const w = 0.072;
      const len = 0.75;
      const r = 0.014;
      shape.moveTo(0.0, -w);
      shape.lineTo(len - r, -w);
      shape.quadraticCurveTo(len, -w, len, -w + r);
      shape.lineTo(len, w - r);
      shape.quadraticCurveTo(len, w, len - r, w);
      shape.lineTo(0.0, w);
      shape.closePath();
      break;
    }

    case 'leaf': {
      // Sculptural tropical palm leaf blade
      shape.moveTo(0.0, -0.032);
      shape.bezierCurveTo(0.18, -0.14, 0.48, -0.155, 0.74, -0.015);
      shape.quadraticCurveTo(0.78, 0.0, 0.74, 0.015);
      shape.bezierCurveTo(0.48, 0.155, 0.18, 0.14, 0.0, 0.032);
      shape.closePath();
      break;
    }

    case 'propeller': {
      // Asymmetric swept aircraft propeller blade
      shape.moveTo(0.0, -0.042);
      shape.bezierCurveTo(0.2, -0.11, 0.52, -0.115, 0.75, -0.03);
      shape.quadraticCurveTo(0.79, 0.015, 0.72, 0.055);
      shape.bezierCurveTo(0.48, 0.095, 0.18, 0.058, 0.0, 0.038);
      shape.closePath();
      break;
    }

    case 'paddle': {
      // Playful rounded wide-tip paddle blade (looks awesome in bright or rainbow colors!)
      shape.moveTo(0.0, -0.038);
      shape.lineTo(0.24, -0.042);
      shape.bezierCurveTo(0.36, -0.05, 0.44, -0.135, 0.58, -0.135);
      shape.absarc(0.58, 0.0, 0.135, -Math.PI / 2, Math.PI / 2, false);
      shape.bezierCurveTo(0.44, 0.135, 0.36, 0.05, 0.24, 0.042);
      shape.lineTo(0.0, 0.038);
      shape.closePath();
      break;
    }
  }

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.005,
    bevelSegments: 3,
    curveSegments: 24,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  // Rotate so the flat face lies in XZ plane and thickness is along Y
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0.006, 0);
  geo.computeVertexNormals();
  return geo;
}
