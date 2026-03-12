import { View, Text, Image, Animated, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Colors } from '../constants/Colors';

export default function SplashScreen() {
  const router = useRouter();
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    console.log('[SplashScreen] Animation started');
    // Sequence animations
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      })
    ]).start();

    // Auto navigate after delay
    const timer = setTimeout(() => {
      console.log('[SplashScreen] Redirecting to (tabs)');
      router.replace('/(tabs)');
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <Animated.View 
        style={{ 
          opacity: fadeAnim,
          transform: [
            { scale: bounceAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.8, 1]
            })}
          ],
          alignItems: 'center'
        }}
      >
        <Text style={{ fontSize: 64, marginBottom: 16 }}>🍜</Text>
        <Text style={{ fontFamily: 'Inter_700Bold', fontSize: 32, color: Colors.primary }}>BAKSO POS</Text>
        <Text style={{ fontFamily: 'Inter_500Medium', fontSize: 16, color: Colors.textSecondary, marginTop: 8 }}>Kasir Digital Warung</Text>
        
        <View style={{ marginTop: 48, flexDirection: 'row', gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <Animated.View
              key={i}
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: Colors.primary,
                opacity: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 1]
                })
              }}
            />
          ))}
        </View>
      </Animated.View>
    </View>
  );
}
