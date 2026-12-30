import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import warungSplashEmblem from '@assets/splash-icon.png';
import SafeScreen from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/context/AuthContext';

export default function LoginScreen() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const { login, isLoading } = useAuth();
  const router = useRouter();

  const scrollRef = useRef<ScrollView | null>(null);
  const passwordInputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardOpen(true);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardOpen(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollFormIntoView = (offsetY: number) => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: offsetY, animated: true });
    }, 120);
  };

  const handleLogin = async () => {
    Keyboard.dismiss();
    if (!identifier.trim() || !password) {
      Alert.alert('Gagal', 'Username/Email dan Password wajib diisi.');
      return;
    }

    const result = await login(identifier, password);
    if (result.success) {
      router.replace('/(tabs)');
      return;
    }

    Alert.alert(
      'Login Gagal',
      result.errorMessage ?? 'Username atau Password salah.'
    );
  };

  return (
    <SafeScreen backgroundColor={Colors.background} includeBottomInset>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: keyboardOpen ? 'flex-start' : 'center',
            paddingHorizontal: 24,
            paddingTop: keyboardOpen ? 16 : 28,
            paddingBottom: keyboardOpen ? 40 : 28,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="max-w-md mx-auto w-full">
            <View className={`items-center ${keyboardOpen ? 'mb-4' : 'mb-8'}`}>
              <Image
                source={warungSplashEmblem}
                style={{
                  width: keyboardOpen ? 68 : 112,
                  height: keyboardOpen ? 68 : 112,
                  marginBottom: keyboardOpen ? 6 : 12,
                }}
                resizeMode="contain"
              />
              <Text
                className={`${
                  keyboardOpen ? 'text-2xl' : 'text-3xl'
                } font-bold text-slate-900`}
                style={{ fontFamily: Fonts.bold }}
              >
                Kasir Bakso
              </Text>
              {keyboardOpen ? null : (
                <Text
                  className="text-slate-500 font-medium mt-1.5 text-center"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Sistem Kasir Warung Bakso Realtime
                </Text>
              )}
            </View>

            <View className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm gap-5">
              <View>
                <Text
                  className="text-slate-700 font-bold mb-2 ml-1"
                  style={{ fontFamily: Fonts.semiBold }}
                >
                  Username atau Email
                </Text>
                <View className="bg-slate-50 border border-slate-200 rounded-2xl flex-row items-center px-4 py-3">
                  <MaterialIcons
                    name="person"
                    size={20}
                    color={Colors.textSecondary}
                  />
                  <TextInput
                    placeholder="admin / staf atau email"
                    className="flex-1 ml-3 text-slate-900 font-medium"
                    style={{ fontFamily: Fonts.medium }}
                    value={identifier}
                    onChangeText={setIdentifier}
                    onFocus={() => scrollFormIntoView(40)}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordInputRef.current?.focus()}
                  />
                </View>
              </View>

              <View>
                <Text
                  className="text-slate-700 font-bold mb-2 ml-1"
                  style={{ fontFamily: Fonts.semiBold }}
                >
                  Password
                </Text>
                <View className="bg-slate-50 border border-slate-200 rounded-2xl flex-row items-center px-4 py-3">
                  <MaterialIcons
                    name="lock"
                    size={20}
                    color={Colors.textSecondary}
                  />
                  <TextInput
                    ref={passwordInputRef}
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    className="flex-1 ml-3 text-slate-900 font-medium"
                    style={{ fontFamily: Fonts.medium }}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => scrollFormIntoView(120)}
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      void handleLogin();
                    }}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((prev) => !prev)}
                    className="p-1"
                  >
                    <MaterialIcons
                      name={showPassword ? 'visibility-off' : 'visibility'}
                      size={20}
                      color={Colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => {
                  void handleLogin();
                }}
                disabled={isLoading}
                className={`w-full py-4 rounded-2xl flex-row items-center justify-center mt-2 shadow-sm ${
                  isLoading ? 'bg-slate-300' : 'bg-primary'
                }`}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Text
                      className="text-white font-bold text-lg"
                      style={{ fontFamily: Fonts.bold }}
                    >
                      MASUK WARUNG
                    </Text>
                    <MaterialIcons
                      name="arrow-forward"
                      size={20}
                      color="white"
                      style={{ marginLeft: 8 }}
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>

            {keyboardOpen ? null : (
              <View className="mt-5 items-center bg-white/70 p-3 rounded-2xl border border-slate-200/60">
                <Text
                  className="text-slate-500 text-xs text-center leading-5"
                  style={{ fontFamily: Fonts.regular }}
                >
                  Tips: Ketik username singkat (misal: admin atau staf){'\n'}
                  otomatis terhubung ke @kasirbakso.local
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}
