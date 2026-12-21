import { Canvas } from "@react-three/fiber";
import { useGLTF, Clone } from "@react-three/drei";
function Racks({
  down,
  toggle,
}: {
  down: number[];
  toggle: (i: number) => void;
}) {
  const { scene } = useGLTF("/rack.glb", false, true);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          position={[(i - 1) * 1.76, 0, 0]}
          rotation={[0.18, -0.3, down.includes(i) ? 0.68 : 0]}
          scale={down.includes(i) ? 0.63 : 1}
          onClick={(e) => {
            e.stopPropagation();
            toggle(i);
          }}
        >
          <Clone object={scene} />
        </group>
      ))}
    </>
  );
}
export default function RackView(props: {
  down: number[];
  toggle: (i: number) => void;
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      orthographic
      camera={{ position: [0, 0, 6], zoom: 61 }}
    >
      <ambientLight intensity={1.8} />
      <directionalLight position={[-3, 4, 3]} intensity={2.8} />
      <Racks {...props} />
    </Canvas>
  );
}
