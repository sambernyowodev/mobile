import React from 'react';
import {
  Platform,
  StatusBar as RNStatusBar,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';

interface SafeScreenProps {
  children: React.ReactNode;
  backgroundColor?: string;
  includeTopInset?: boolean;
  includeBottomInset?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function useResolvedSafeInsets() {
  const insets = useSafeAreaInsets();
  const androidStatusBar =
    Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 28) : 0;
  const minBottom = Platform.OS === 'android' ? 16 : 0;

  return {
    top: Math.max(insets.top, androidStatusBar),
    bottom: Math.max(insets.bottom, minBottom),
    left: insets.left,
    right: insets.right,
  };
}

export default function SafeScreen({
  children,
  backgroundColor = Colors.surface,
  includeTopInset = true,
  includeBottomInset = false,
  style,
}: Readonly<SafeScreenProps>) {
  const resolved = useResolvedSafeInsets();

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor,
          paddingTop: includeTopInset ? resolved.top : 0,
          paddingBottom: includeBottomInset ? resolved.bottom : 0,
          paddingLeft: resolved.left,
          paddingRight: resolved.right,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
