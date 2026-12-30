import React, { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sunDirection } from '../../core/utils/sunrise';
import { OBSERVER_XZ, OBSERVER_Y } from './site';

interface SunDiscProps {
  azimuthDeg: number;
  elevationDeg: number;
}

/** Distance from the observer to the disc (m); inside the 500 m skydome. */
const DISC_DISTANCE = 300;
/** Exaggerated angular size (~3 deg across) so the sun reads clearly. */
const DISC_RADIUS = 6.3;
const GLOW_RADIUS = 26;
// Soft light falloff instead of a hard-edged translucent ring. The disc
// remains a schematic marker above the canopy, not a solar-size simulation.
const GLOW_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const GLOW_FRAGMENT = `
  varying vec2 vUv;
  void main() {
    float radius = length(vUv - vec2(0.5)) * 2.0;
    float glow = exp(-4.8 * radius * radius) * (1.0-smoothstep(0.78, 1.0, radius));
    gl_FragColor = vec4(1.0, 0.64, 0.28, glow * 0.37);
    #include <colorspace_fragment>
  }
`;

/**
 * Emissive sun disc with a soft glow, placed on the line of sight toward the
 * sunrise point and turned to face the observer. Position is mutated via ref
 * in a dependency-guarded layout effect (ADR-001: no useFrame, demand loop). Depth test is off so tree canopy never hides the sun.
 */
export const SunDisc: React.FC<SunDiscProps> = ({ azimuthDeg, elevationDeg }) => {
  const groupRef = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const [dx, dy, dz] = sunDirection(azimuthDeg, elevationDeg);
    const observer = new THREE.Vector3(OBSERVER_XZ[0], OBSERVER_Y, OBSERVER_XZ[1]);
    group.position.set(
      observer.x + DISC_DISTANCE * dx,
      observer.y + DISC_DISTANCE * dy,
      observer.z + DISC_DISTANCE * dz
    );
    group.lookAt(observer);
    invalidate();
  }, [azimuthDeg, elevationDeg, invalidate]);

  return (
    <group ref={groupRef} name="SunDisc">
      <mesh renderOrder={1000}>
        <circleGeometry args={[GLOW_RADIUS, 48]} />
        <shaderMaterial
          vertexShader={GLOW_VERTEX}
          fragmentShader={GLOW_FRAGMENT}
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh renderOrder={1001} position={[0, 0, 0.1]}>
        <circleGeometry args={[DISC_RADIUS, 48]} />
        <meshBasicMaterial
          color="#fff2c4"
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};
