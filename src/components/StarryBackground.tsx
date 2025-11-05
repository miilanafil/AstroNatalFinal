import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Canvas } from '@react-three/fiber';
import StarField from './StarField';

const { width, height } = Dimensions.get('window');

interface StarryBackgroundProps {
  children?: React.ReactNode;
}

const StarryBackground: React.FC<StarryBackgroundProps> = ({ children }) => {
  return (
    <View style={styles.container}>
      <Canvas
        style={styles.canvas}
        camera={{ position: [0, 0, 15], fov: 60 }}
        gl={{ alpha: true, antialias: false }}
      >
        <color attach="background" args={['#0a0a2a']} />
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#4a22ff" />
        <pointLight position={[-10, -10, 5]} intensity={0.3} color="#ff22aa" />
        
        <StarField />
      </Canvas>
      
      <View style={styles.overlay} />
      
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a2a',
  },
  canvas: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 42, 0.3)',
  },
  content: {
    flex: 1,
    position: 'relative',
  },
});

export default StarryBackground;