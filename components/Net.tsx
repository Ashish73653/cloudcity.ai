import { Canvas } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
type Vec = [number, number, number];
export default function Net({ size, input }: { size: number; input: number }) {
  const sources: Vec[] = [
      [-2, 0.65, 0],
      [-2, -0.65, 0],
    ],
    end: Vec = [2, 0, 0];
  const hidden: Vec[] = Array.from({ length: size }, (_, i) => [
    0,
    (i - (size - 1) / 2) * 0.41,
    0.35 * Math.cos(i * 2),
  ]);
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      camera={{ position: [0, 0, 5.6], fov: 42 }}
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[-2, 4, 3]} intensity={2.4} />
      {hidden.map((p, i) => (
        <group key={i}>
          {sources.map((start, j) => (
            <Line
              key={j}
              points={[start, p]}
              color={input === j && i % 2 === j ? "#ceff48" : "#575487"}
              lineWidth={2}
            />
          ))}
          <Line
            points={[p, end]}
            color={i % 2 === input ? "#ceff48" : "#575487"}
            lineWidth={2}
          />
        </group>
      ))}
      {[...sources, end, ...hidden].map((p, i) => (
        <mesh position={p} key={i}>
          <sphereGeometry args={[i < 3 ? 0.23 : 0.16, 24, 16]} />
          <meshStandardMaterial
            color={
              i === 2
                ? "#ff8622"
                : i < 2
                  ? "white"
                  : (i - 3) % 2 === input
                    ? "#ceff48"
                    : "#827dd7"
            }
          />
        </mesh>
      ))}
      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
