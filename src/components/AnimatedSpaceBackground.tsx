import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const AnimatedSpaceBackground: React.FC = () => {
  const starsRef = useRef<View[]>([]);

  useEffect(() => {
    // Анимация мерцания звезд
    starsRef.current.forEach((star, index) => {
      if (star) {
        const animate = () => {
          star.setNativeProps({
            style: {
              opacity: Math.random() * 0.8 + 0.2,
            },
          });
          
          setTimeout(animate, Math.random() * 2000 + 1000);
        };
        animate();
      }
    });
  }, []);

  const generateStars = () => {
    const stars = [];
    const starCount = 200; // Увеличил количество звезд

    for (let i = 0; i < starCount; i++) {
      const size = Math.random() * 3 + 1; // Увеличил размер звезд
      const left = Math.random() * width;
      const top = Math.random() * height;

      stars.push(
        <View
          key={i}
          ref={ref => {
            if (ref) starsRef.current[i] = ref;
          }}
          style={[
            styles.star,
            {
              width: size,
              height: size,
              left,
              top,
              opacity: Math.random() * 0.8 + 0.2,
              backgroundColor: `rgba(255, 255, 255, ${Math.random() * 0.8 + 0.2})`,
            },
          ]}
        />
      );
    }
    return stars;
  };

  return (
    <View style={styles.container}>
      {/* Темный космический фон */}
      <View style={styles.background} />
      
      {/* Звезды */}
      {generateStars()}
      
      {/* Туманности/Планеты */}
      <View style={styles.nebula1} />
      <View style={styles.nebula2} />
      <View style={styles.nebula3} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0a0a1a', // Темный космический фон
  },
  star: {
    position: 'absolute',
    borderRadius: 50,
  },
  nebula1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: '10%',
    right: '-15%',
    backgroundColor: 'rgba(106, 90, 205, 0.1)',
    opacity: 0.6,
  },
  nebula2: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    bottom: '20%',
    left: '-10%',
    backgroundColor: 'rgba(147, 112, 219, 0.08)',
    opacity: 0.4,
  },
  nebula3: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: '50%',
    right: '5%',
    backgroundColor: 'rgba(65, 105, 225, 0.05)',
    opacity: 0.3,
  },
});

export default AnimatedSpaceBackground;