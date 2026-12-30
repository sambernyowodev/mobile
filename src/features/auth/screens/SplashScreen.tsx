import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Image, Text, View } from 'react-native';
import warungSplashEmblem from '@assets/splash-icon.png';
import SafeScreen from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/context/AuthContext';

const LOADING_DOTS = ['dot-1', 'dot-2', 'dot-3'] as const;

export default function SplashScreen() {
  const router = useRouter();
  const { user, isInitializing } = useAuth();
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    if (isInitializing) {
      return undefined;
    }

    const timer = setTimeout(() => {
      router.replace(user ? '/(tabs)' : '/login');
    }, 950);

    return () => clearTimeout(timer);
  }, [isInitializing, router, user]);

  return (
    <SafeScreen
      backgroundColor={Colors.background}
      includeBottomInset
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
      }}
    >
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          alignItems: 'center',
        }}
      >
        <Image
          source={warungSplashEmblem}
          style={{ width: 176, height: 176, marginBottom: 20 }}
          resizeMode="contain"
        />

        <View
          style={{
            backgroundColor: Colors.surfaceAlt,
            borderColor: Colors.border,
            borderWidth: 1,
            paddingHorizontal: 14,
            paddingVertical: 4,
            borderRadius: 999,
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.bold,
              fontSize: 11,
              letterSpacing: 1.4,
              color: Colors.primaryDark,
            }}
          >
            WARUNG BAKSO NUSANTARA
          </Text>
        </View>

        <Text
          style={{
            fontFamily: Fonts.bold,
            fontSize: 30,
            color: Colors.text,
          }}
        >
          Kasir Bakso
        </Text>
        <Text
          style={{
            fontFamily: Fonts.medium,
            fontSize: 14,
            color: Colors.textSecondary,
            marginTop: 6,
          }}
        >
          Aplikasi Kasir Warung Realtime
        </Text>

        <View style={{ marginTop: 40, flexDirection: 'row', gap: 8 }}>
          {LOADING_DOTS.map((dotId) => (
            <Animated.View
              key={dotId}
              style={{
                width: 9,
                height: 9,
                borderRadius: 5,
                backgroundColor: Colors.primary,
                opacity: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.25, 1],
                }),
              }}
            />
          ))}
        </View>
      </Animated.View>
    </SafeScreen>
  );
}
