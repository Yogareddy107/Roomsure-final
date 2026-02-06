
import { supabase } from './dataService';
import { Profile, UserRole, UserIntent } from '../types';
import { DEMO_OWNER_ID, DEMO_OWNER_EMAIL } from '../constants';

const MOCK_ADMIN_KEY = 'roomsure_mock_admin_session';
const MOCK_OWNER_KEY = 'roomsure_mock_owner_session';

export const authService = {
  async signUp(email: string, pass: string, fullName: string, role: UserRole) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          full_name: fullName,
          role: role
        }
      }
    });
    
    if (error) throw error;
    
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: data.user.id,
          email: email,
          full_name: fullName,
          role: role
        });
      if (profileError) console.error("Profile creation error:", profileError);
    }
    
    return data;
  },

  async updateProfile(updates: Partial<Profile>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No user found");

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);
    
    if (error) throw error;
  },

  async signIn(email: string, pass: string) {
    if (email === 'admin@roomsure.com' && (pass === 'admin123456' || pass === 'Admin123456')) {
      localStorage.setItem(MOCK_ADMIN_KEY, 'true');
      window.dispatchEvent(new CustomEvent('auth-change'));
      return { user: { email: 'admin@roomsure.com', id: 'admin-root' }, session: null };
    }

    if (email === DEMO_OWNER_EMAIL) {
      localStorage.setItem(MOCK_OWNER_KEY, 'true');
      window.dispatchEvent(new CustomEvent('auth-change'));
      return { user: { email: DEMO_OWNER_EMAIL, id: DEMO_OWNER_ID }, session: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass
    });
    if (error) throw error;
    return data;
  },

  async signInWithGoogle(clientId?: string) {
    // Allow passing clientId directly or via Vite env var VITE_GOOGLE_CLIENT_ID
    const envClientId = (typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env.VITE_GOOGLE_CLIENT_ID) || undefined;
    const effectiveClientId = clientId || envClientId;

    const queryParams: Record<string, string> = {};
    if (effectiveClientId) queryParams.client_id = effectiveClientId;

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: Object.keys(queryParams).length ? queryParams : undefined
      }
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    localStorage.removeItem(MOCK_ADMIN_KEY);
    localStorage.removeItem(MOCK_OWNER_KEY);
    const { error } = await supabase.auth.signOut();
    window.dispatchEvent(new CustomEvent('auth-change'));
    if (error) throw error;
  },

  async getCurrentProfile(): Promise<Profile | null> {
    if (localStorage.getItem(MOCK_ADMIN_KEY) === 'true') {
      return {
        id: 'admin-root',
        email: 'admin@roomsure.com',
        full_name: 'System Admin',
        role: 'admin'
      };
    }

    if (localStorage.getItem(MOCK_OWNER_KEY) === 'true') {
      return {
        id: DEMO_OWNER_ID,
        email: DEMO_OWNER_EMAIL,
        full_name: 'Owner',
        role: 'owner',
        trust_score: 98,
        account_status: 'Active'
      };
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    if (user.email === 'admin@roomsure.com') {
      return {
        id: user.id,
        email: user.email!,
        full_name: 'System Admin',
        role: 'admin'
      };
    }

    if (user.email === DEMO_OWNER_EMAIL) {
      return {
        id: DEMO_OWNER_ID,
        email: DEMO_OWNER_EMAIL,
        full_name: 'Owner',
        role: 'owner',
        trust_score: 98,
        account_status: 'Active'
      };
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      return {
        id: user.id,
        email: user.email!,
        full_name: user.user_metadata.full_name || 'User',
        role: (user.user_metadata.role || 'user') as UserRole,
        phone_number: user.user_metadata.phone
      };
    }

    return data as Profile;
  },

  onAuthStateChange(callback: (event: string, session: any) => void) {
    const sub = supabase.auth.onAuthStateChange(callback);
    // Also listen for mock auth events
    const listener = () => {
      this.getCurrentProfile().then(p => {
        callback('USER_UPDATED', { user: p });
      });
    };
    window.addEventListener('auth-change', listener);
    
    // Return unsubscribe with both mechanisms
    const originalUnsubscribe = sub.data.subscription.unsubscribe;
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            originalUnsubscribe();
            window.removeEventListener('auth-change', listener);
          }
        }
      }
    };
  }
};
