import React, { useRef, Suspense, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { XR, createXRStore } from '@react-three/xr';
import { OrbitControls, Text, Plane } from '@react-three/drei';
import * as THREE from 'three';
import { Lock, Unlock, Move } from 'lucide-react';

// Kolam Image Plane Component for VR
function KolamImagePlane({ imageUrl, position, isLocked, onDrag }: { 
  imageUrl: string | null; 
  position: [number, number, number];
  isLocked: boolean;
  onDrag: (newPosition: [number, number, number]) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const texture = useMemo(() => {
    if (imageUrl) {
      const loader = new THREE.TextureLoader();
      return loader.load(imageUrl);
    }
    return null;
  }, [imageUrl]);

  if (!texture) {
    return null;
  }

  const handlePointerDown = (e: any) => {
    if (!isLocked) {
      e.stopPropagation();
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: any) => {
    if (isDragging && !isLocked) {
      e.stopPropagation();
      const newX = e.point.x;
      const newZ = e.point.z;
      onDrag([newX, 0.01, newZ]);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <mesh 
      ref={meshRef}
      position={position} 
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <planeGeometry args={[4, 4]} />
      <meshStandardMaterial 
        map={texture}
        transparent={true}
        side={THREE.DoubleSide}
        opacity={isDragging ? 0.7 : 1}
      />
    </mesh>
  );
}

// VR Scene Component
function VRKolamScene({ 
  showGrid, 
  uploadedImage, 
  kolamPosition, 
  isLocked,
  onPositionChange 
}: { 
  showGrid: boolean; 
  uploadedImage?: string | null;
  kolamPosition: [number, number, number];
  isLocked: boolean;
  onPositionChange: (pos: [number, number, number]) => void;
}) {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[0, 2, 0]} intensity={0.5} color="#ffffff" />
      
      {showGrid && (
        <gridHelper args={[10, 10, '#888888', '#444444']} position={[0, 0, 0]} />
      )}
      
      {/* Floor Plane */}
      <Plane 
        args={[10, 10]} 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#2a2a2a" />
      </Plane>
      
      {/* Display uploaded kolam image on the plane */}
      {uploadedImage ? (
        <KolamImagePlane 
          imageUrl={uploadedImage} 
          position={kolamPosition}
          isLocked={isLocked}
          onDrag={onPositionChange}
        />
      ) : (
        <Text
          position={[0, 1, 0]}
          fontSize={0.3}
          color="#DAA520"
          anchorX="center"
          anchorY="middle"
        >
          Upload a Kolam in AR Mode
        </Text>
      )}
    </>
  );
}

interface VRKolamComponentProps {
  showGrid: boolean;
  uploadedImage?: string | null;
}

const VRKolamComponent: React.FC<VRKolamComponentProps> = ({ showGrid, uploadedImage }) => {
  const xrStore = useMemo(() => createXRStore(), []);
  const [kolamPosition, setKolamPosition] = useState<[number, number, number]>([0, 0.01, 0]);
  const [isLocked, setIsLocked] = useState(false);

  return (
    <div className="relative w-full h-[600px] bg-black">
      {/* Lock/Unlock Button */}
      {uploadedImage && (
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <button
            onClick={() => setIsLocked(!isLocked)}
            className={`px-4 py-2 rounded-xl font-medium shadow-lg transition-all flex items-center gap-2 ${
              isLocked 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-yellow-600 hover:bg-yellow-700 text-white'
            }`}
          >
            {isLocked ? (
              <>
                <Lock className="w-4 h-4" />
                Locked
              </>
            ) : (
              <>
                <Unlock className="w-4 h-4" />
                Unlocked
              </>
            )}
          </button>
          {!isLocked && (
            <div className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm flex items-center gap-2">
              <Move className="w-4 h-4" />
              Click & drag to reposition
            </div>
          )}
        </div>
      )}

      <Canvas
        camera={{ position: [0, 1.6, 3], fov: 75 }}
        gl={{ antialias: true }}
      >
        <XR store={xrStore}>
          <Suspense fallback={null}>
            <VRKolamScene 
              showGrid={showGrid} 
              uploadedImage={uploadedImage}
              kolamPosition={kolamPosition}
              isLocked={isLocked}
              onPositionChange={setKolamPosition}
            />
          </Suspense>
        </XR>
        <OrbitControls enablePan enableZoom enableRotate />
      </Canvas>
    </div>
  );
};

export default VRKolamComponent;
