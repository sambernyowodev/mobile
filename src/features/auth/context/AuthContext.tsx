import { Session } from '@supabase/supabase-js';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AuthService, UpdateOwnProfileInput } from '@/services/auth.service';
import { supabase } from '@/services/supabase/client';
import { UserProfile } from '@/types/models';

export interface LoginResponse {
  success: boolean;
  errorMessage?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isInitializing: boolean;
  login: (identifier: string, password: string) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  updateProfile: (input: UpdateOwnProfileInput) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: Readonly<AuthProviderProps>) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const loadUserProfile = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setUser(null);
      return;
    }

    try {
      const profile = await AuthService.getProfile(
        session.user.id,
        session.user
      );
      if (!profile.aktif) {
        await supabase.auth.signOut();
        setUser(null);
        return;
      }
      setUser(profile);
    } catch (error: unknown) {
      console.error('[Auth] Gagal memuat profil user:', error);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const bootstrapSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (isMounted) {
          await loadUserProfile(data.session);
        }
      } catch (error: unknown) {
        console.error('[Auth] Gagal membaca sesi awal:', error);
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    };

    void bootstrapSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (isMounted) {
          void loadUserProfile(nextSession);
        }
      }
    );

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadUserProfile]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<LoginResponse> => {
      setIsLoading(true);
      try {
        const email = AuthService.resolveEmail(identifier);
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error || !data.session) {
          return {
            success: false,
            errorMessage: 'Username/Email atau Password salah.',
          };
        }

        const profile = await AuthService.getProfile(
          data.session.user.id,
          data.session.user
        );

        if (!profile.aktif) {
          await supabase.auth.signOut();
          return {
            success: false,
            errorMessage: 'Akun Anda sedang dinonaktifkan oleh Owner.',
          };
        }

        setUser(profile);
        return { success: true };
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Terjadi kesalahan jaringan.';
        return { success: false, errorMessage: message };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (error: unknown) {
      console.error('[Auth] Gagal logout:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (input: UpdateOwnProfileInput): Promise<void> => {
      if (!user) {
        throw new Error('Sesi pengguna tidak ditemukan.');
      }
      await AuthService.updateOwnProfile(user.id, input);
      const { data } = await supabase.auth.getUser();
      const refreshed = await AuthService.getProfile(
        user.id,
        data.user ?? undefined
      );
      setUser(refreshed);
    },
    [user]
  );

  const changePassword = useCallback(async (newPassword: string): Promise<void> => {
    await AuthService.changePassword(newPassword);
  }, []);

  const contextValue = useMemo<AuthContextType>(
    () => ({
      user,
      isLoading,
      isInitializing,
      login,
      logout,
      updateProfile,
      changePassword,
    }),
    [user, isLoading, isInitializing, login, logout, updateProfile, changePassword]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
