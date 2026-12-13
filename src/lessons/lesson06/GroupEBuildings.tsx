import React, { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILDINGS, BuildingId } from './site';

interface GroupEBuildingsProps {
  /** URL of the shared building GLB (from the lesson config). */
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
  scene: THREE.Group;
  xz: [number, number];
  active: boolean;
}

/**
 * One building: its own clone of the shared GLB scene with its own material
 * copies, so the active one can glow without touching the other two.
 */
const Building: React.FC<BuildingProps> = ({ scene, xz, active }) => {
  const invalidate = useThree((s) => s.invalidate);

  const { object, glowMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const glow: THREE.MeshStandardMaterial[] = [];
    clone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const own = (mesh.material as THREE.MeshStandardMaterial).clone();
      mesh.material = own;
      if (GLOW_MATERIALS.has(own.name)) glow.push(own);
    });
    return { object: clone, glowMaterials: glow };
  }, [scene]);

  useEffect(() => {
    for (const m of glowMaterials) {
      m.emissive.copy(active ? GLOW_COLOR : NO_GLOW);
      m.emissiveIntensity = active ? 0.55 : 0;
    }
    invalidate();
  }, [active, glowMaterials, invalidate]);

  useEffect(
    () => () => {
      for (const m of glowMaterials) m.dispose();
    },
    [glowMaterials]
  );

  return <primitive object={object} position={[xz[0], PLATFORM_TOP_Y, xz[1]]} />;
};

/**
 * E-I, E-II and E-III on the eastern platform. A simplified, illustrative
 * temple (stepped base, west stair, one-room shrine, roof comb) built by
 * scripts/blender/group_e_building.py — not a survey-accurate reconstruction.
 */
export const GroupEBuildings: React.FC<GroupEBuildingsProps> = ({ url, activeId }) => {
  const gltf = useGLTF(url);
  return (
    <group name="GroupEBuildings">
      {BUILDINGS.map((b) => (
        <Building key={b.id} scene={gltf.scene} xz={b.xz} active={b.id === activeId} />
      ))}
    </group>
  );
};
