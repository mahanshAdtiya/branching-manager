import { create } from 'zustand';
import { signInWithPopup, signOut} from 'firebase/auth';
import { auth, googleProvider } from '@/hooks/useFirebase';
import { toast } from 'sonner';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
}

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean; // <-- ✅ add this
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  setUserFromFirebase: (firebaseUser: any) => void;
}


export const useAuthStore = create<AuthStore>((set) => {
  const storedUser = localStorage.getItem('auth_user');
  const parsedUser = storedUser ? JSON.parse(storedUser) as AuthUser : null;

  return {
    user: parsedUser,
    loading: false,
    initialized: false,

    loginWithGoogle: async () => {
      set({ loading: true });
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const firebaseUser = result.user;

        const email = firebaseUser.email || '';
        const domain = email.split('@')[1];
        if (domain !== import.meta.env.VITE_ALLOWED_DOMAIN) {
          await signOut(auth);
          localStorage.removeItem('auth_user');
          toast.error('Access denied');
          set({ user: null, loading: false });
          return;
        }

        const user = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || '',
          email,
          photoURL: firebaseUser.photoURL || '',
        };

        localStorage.setItem('auth_user', JSON.stringify(user));
        set({ user, loading: false });
        toast.success(`Welcome, ${user.name.split(' ')[0]}!`);
      } catch (err) {
        console.error(err);
        localStorage.removeItem('auth_user');
        set({ user: null, loading: false });
      }
    },

    logout: async () => {
      await signOut(auth);
      localStorage.removeItem('auth_user');
      set({ user: null, loading: false });
    },

    setUserFromFirebase: (firebaseUser) => {
      if (!firebaseUser) {
        localStorage.removeItem('auth_user');
        set({ user: null, initialized: true });
        return;
      }

      const user = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || '',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL || '',
      };

      localStorage.setItem('auth_user', JSON.stringify(user));
      set({ user, loading: false, initialized: true });
    },
  };
});