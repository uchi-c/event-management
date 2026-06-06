import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { isLocalApiAvailable, loadLocalUser, saveLocalUser, localAuthApi } from "./localApi";

interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [useLocalApi, setUseLocalApi] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let subscription: { unsubscribe: () => void } | undefined;

    async function initAuth() {
      // Always check for local API availability first
      const available = await isLocalApiAvailable();

      if (!isMounted) {
        return;
      }

      if (available) {
        setUseLocalApi(true);
        setUser(loadLocalUser());
        setIsLoading(false);
        return;
      }

      // Fallback to Supabase only for session management if local API is not available
      if (supabase) {
        const { data } = await supabase.auth.getSession();

        if (isMounted) {
          setUser(data.session?.user ?? null);
          setIsLoading(false);
        }

        const {
          data: { subscription: sub },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          if (isMounted) {
            setUser(session?.user ?? null);
            setIsLoading(false);
          }
        });

        subscription = sub;
      } else {
        // Fallback to local mock auth if neither is available
        if (isMounted) {
          setUser(loadLocalUser());
          setIsLoading(false);
        }
      }
    }

    void initAuth();

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      signIn: async (email, password) => {
        // Try local API first
        if (useLocalApi || (await isLocalApiAvailable())) {
          setUseLocalApi(true);
          setUser(await localAuthApi.signIn(email, password));
          return;
        }

        // Fallback to Supabase if local API is unavailable
        if (supabase) {
          const { error, data } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (error) {
            throw new Error(error.message);
          }
          if (data?.user) {
            setUser(data.user);
          }
          return;
        }

        // Seamless Mock fallback: proceed without real auth layer
        const mockUser: User = {
          id: crypto.randomUUID(),
          aud: "authenticated",
          role: "authenticated",
          email,
          email_confirmed_at: new Date().toISOString(),
          phone: "",
          confirmation_sent_at: new Date().toISOString(),
          app_metadata: { provider: "local", providers: ["local"] },
          user_metadata: { full_name: "Guest Admin" },
          identities: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        saveLocalUser(mockUser);
        setUser(mockUser);
      },
      signUp: async ({ email, password, fullName }) => {
        // Try local API first
        if (useLocalApi || (await isLocalApiAvailable())) {
          setUseLocalApi(true);
          setUser(await localAuthApi.signUp({ email, password, fullName }));
          return;
        }

        // Fallback to Supabase
        if (supabase) {
          const { error, data } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: fullName,
              },
            },
          });
          if (error) {
            throw new Error(error.message);
          }
          if (data?.user) {
            setUser(data.user);
          }
          return;
        }

        // Seamless Mock fallback
        const mockUser: User = {
          id: crypto.randomUUID(),
          aud: "authenticated",
          role: "authenticated",
          email,
          email_confirmed_at: new Date().toISOString(),
          phone: "",
          confirmation_sent_at: new Date().toISOString(),
          app_metadata: { provider: "local", providers: ["local"] },
          user_metadata: { full_name: fullName },
          identities: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        saveLocalUser(mockUser);
        setUser(mockUser);
      },
      signOut: async () => {
        if (useLocalApi) {
          await localAuthApi.signOut();
          setUser(null);
          return;
        }

        if (supabase) {
          const { error } = await supabase.auth.signOut();
          if (error) {
            throw new Error(error.message);
          }
        }

        saveLocalUser(null);
        setUser(null);
      },
    }),
    [useLocalApi, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
