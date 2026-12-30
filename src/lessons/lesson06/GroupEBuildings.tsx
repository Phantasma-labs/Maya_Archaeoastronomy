import React, { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILDINGS, BuildingId } from './site';

interface GroupEBuildingsProps {
  /** URL of the three named temple meshes (from the lesson config). */
  url: string;
  activeId: BuildingId | null;
}

/** Top of the eastern platform (m); the buildings stand on it. */
const PLATFORM_TOP_Y = 4.5;
const GLOW_COLOR = new THREE.Color('#ffc233');
const NO_GLOW = new THREE.Color('#000000');
/** Materials that glow when this building is the one the Sun is rising over. */
const GLOW_MATERIALS = new Set(['Plaster', 'Trim']);

interface BuildingProps {
  scene: THREE.Object3D;
  xz: [number, number];
  active: boolean;
}

/**
 * One building: its own clone of the named GLB node with its own material
 * copies, so the active one can glow without touching the other two.
 */
const Building: React.FC<BuildingProps> = ({ scene, xz, active }) => {
  const invalidate = useThree((s) => s.invalidate);

  const { object, glowMaterials, materials } = useMemo(() => {
    const clone = scene.clone(true);
    const glow: THREE.MeshStandardMaterial[] = [];
    const materials: THREE.Material[] = [];
    clone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const ownMaterial = (source: THREE.Material) => {
        const own = source.clone();
        materials.push(own);
        if (own instanceof THREE.MeshStandardMaterial && GLOW_MATERIALS.has(own.name)) {
          glow.push(own);
        }
        return own;
      };
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(ownMaterial)
        : ownMaterial(mesh.material);
    });
    return { object: clone, glowMaterials: glow, materials };
  }, [scene]);

  useEffect(() => {
    for (const m of glowMaterials) {
      m.emissive.copy(active ? GLOW_COLOR : NO_GLOW);
      m.emissiveIntensity = active ? 0.08 : 0;
    }
    invalidate();
  }, [active, glowMaterials, invalidate]);

  useEffect(
    () => () => {
      for (const m of materials) m.dispose();
    },
    [materials]
  );

  return <primitive object={object} position={[xz[0], PLATFORM_TOP_Y, xz[1]]} />;
};

/**
 * E-I, E-II and E-III on the eastern platform. Their distinct illustrative
 * footprints are informed by the SAHI 2014 survey; upper volumes and surface
 * finish are interpretive (scripts/blender/group_e_building.py).
 */
export const GroupEBuildings: React.FC<GroupEBuildingsProps> = ({ url, activeId }) => {
  const gltf = useGLTF(url);
  return (
    <group name="GroupEBuildings">
      {BUILDINGS.map((b) => {
        const node = gltf.scene.getObjectByName(b.id);
        if (!node) throw new Error(`Lesson06Scene: temple ${b.id} is missing from the GLB.`);
        return <Building key={b.id} scene={node} xz={b.xz} active={b.id === activeId} />;
      })}
    </group>
  );
};
