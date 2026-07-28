import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole, Donor, Hospital } from '../types';
import { dbService } from '../services/databaseService';
import { supabase, isSupabaseConfigured } from '../config/supabase';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  currentDonorProfile: Donor | null;
  currentHospitalProfile: Hospital | null;
  setRole: (role: UserRole) => void;
  login: (email: string, role: UserRole, password?: string) => Promise<void>;
  signUp: (email: string, password: string, role: UserRole, full_name?: string, phone_number?: string, town?: string) => Promise<void>;
  logout: () => Promise<void>;
  approveUser: (userId: string) => Promise<void>;
}

const STORAGE_KEY_USER = 'aura_auth_user';
const STORAGE_KEY_ROLE = 'aura_auth_role';

const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

const syncUserToSupabase = async (u: User) => {
  if (!isSupabaseConfigured) return;
  try {
    const payload: any = {
      email: u.email,
      full_name: u.full_name || u.email.split('@')[0].toUpperCase(),
      role: u.role || 'public',
      town: u.town || 'Chennai',
      updated_at: new Date().toISOString()
    };
    if (u.phone_number) {
      payload.phone_number = u.phone_number;
    }
    if (isUUID(u.id)) {
      payload.id = u.id;
    }
    const { data, error } = await supabase.from('users').upsert(payload, { onConflict: 'email' }).select();
    if (error) {
      if (error.code === '23505') {
        // Unique constraint violation (e.g. users_phone_number_key)
        delete payload.phone_number;
        const { data: retryData, error: retryErr } = await supabase.from('users').upsert(payload, { onConflict: 'email' }).select();
        if (!retryErr && retryData && retryData[0]) {
          console.log('Saved user record to Supabase public.users (omitted duplicate phone_number):', retryData[0]);
        }
      } else if (error.code === '42501') {
        console.info('Supabase RLS Policy Note: Run Section 8 of supabase_schema.sql in Supabase SQL Editor to grant public.users write permission.');
      } else {
        console.warn('Supabase public.users upsert note:', error.message);
      }
    } else if (data && data[0]) {
      console.log('Saved user record to Supabase public.users:', data[0]);
    }
  } catch (err) {
    console.warn('Supabase public.users sync error:', err);
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>(() => {
    const savedRole = localStorage.getItem(STORAGE_KEY_ROLE) as UserRole;
    return savedRole || 'public';
  });

  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [donors, setDonors] = useState<Donor[]>(dbService.getDonors());
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  // Sync state to local storage and Supabase database
  const saveSession = (u: User | null, r: UserRole) => {
    setUser(u);
    setRoleState(r);
    if (u) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(u));
      localStorage.setItem(STORAGE_KEY_ROLE, r);
      dbService.addUser(u);
      syncUserToSupabase(u);
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
      localStorage.setItem(STORAGE_KEY_ROLE, 'public');
    }
  };

  useEffect(() => {
    // Load initial hospitals & donors
    dbService.getHospitalsAsync().then(res => {
      const list = Array.isArray(res) ? res : (res?.hospitals || []);
      setHospitals(list);
    });

    // Listen to dbService updates
    const unsubscribe = dbService.subscribe(() => {
      setDonors(dbService.getDonors());
      dbService.getHospitalsAsync().then(res => {
        const list = Array.isArray(res) ? res : (res?.hospitals || []);
        setHospitals(list);
      });
    });

    // Supabase auth state listener
    let authListenerSub: { unsubscribe: () => void } | null = null;
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          const metaRole = (session.user.user_metadata?.role as UserRole) || 'donor';
          const authenticatedUser: User = {
            id: session.user.id,
            email: session.user.email || 'user@auradonation.org',
            full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0].toUpperCase() || 'User',
            role: metaRole,
            phone_number: session.user.user_metadata?.phone_number || undefined,
            town: session.user.user_metadata?.town || 'Chennai',
            is_approved: true,
            created_at: session.user.created_at || new Date().toISOString()
          };
          saveSession(authenticatedUser, metaRole);
        }
      });

      const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
          const metaRole = (session.user.user_metadata?.role as UserRole) || 'donor';
          const authenticatedUser: User = {
            id: session.user.id,
            email: session.user.email || 'user@auradonation.org',
            full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0].toUpperCase() || 'User',
            role: metaRole,
            phone_number: session.user.user_metadata?.phone_number || undefined,
            town: session.user.user_metadata?.town || 'Chennai',
            is_approved: true,
            created_at: session.user.created_at || new Date().toISOString()
          };
          saveSession(authenticatedUser, metaRole);
        } else if (event === 'SIGNED_OUT') {
          saveSession(null, 'public');
        }
      });
      authListenerSub = authListener.subscription;
    }

    return () => {
      unsubscribe();
      authListenerSub?.unsubscribe();
    };
  }, []);

  const setRole = (newRole: UserRole) => {
    if (newRole === 'public') {
      saveSession(null, 'public');
    } else {
      if (user) {
        const updated = { ...user, role: newRole, is_approved: true };
        saveSession(updated, newRole);
      } else {
        const newU: User = {
          id: `usr-${newRole}-${Date.now()}`,
          email: `${newRole}@auradonation.org`,
          full_name: newRole === 'donor' ? 'Sarah Connor' : `${newRole.replace('_', ' ').toUpperCase()} User`,
          role: newRole,
          phone_number: '+91 98765 43210',
          town: 'Chennai',
          is_approved: true,
          created_at: new Date().toISOString()
        };
        saveSession(newU, newRole);
      }
    }
  };

  const login = async (email: string, selectedRole: UserRole, password?: string) => {
    if (password && isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          try {
            const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
              email,
              password,
              options: {
                data: {
                  role: selectedRole,
                  full_name: email.split('@')[0].toUpperCase()
                }
              }
            });
            if (!signUpErr && signUpData.user) {
              const newUser: User = {
                id: signUpData.user.id,
                email: email,
                full_name: signUpData.user.user_metadata?.full_name || email.split('@')[0].toUpperCase(),
                role: selectedRole,
                phone_number: '',
                town: 'Chennai',
                is_approved: true,
                created_at: new Date().toISOString()
              };
              saveSession(newUser, selectedRole);
              return;
            }
          } catch (signUpFail) {
            console.warn('Supabase auth signup notice:', signUpFail);
          }
        }
        if (data && data.user) {
          const metaRole = (data.user.user_metadata?.role as UserRole) || selectedRole;
          await supabase.auth.updateUser({
            data: { role: metaRole }
          });
          const authedUser: User = {
            id: data.user.id,
            email: email,
            full_name: data.user.user_metadata?.full_name || email.split('@')[0].toUpperCase(),
            role: metaRole,
            phone_number: data.user.user_metadata?.phone_number || '',
            town: data.user.user_metadata?.town || 'Chennai',
            is_approved: true,
            created_at: data.user.created_at || new Date().toISOString()
          };
          saveSession(authedUser, metaRole);
          return;
        }
      } catch (err) {
        console.warn('Supabase auth fallback active:', err);
      }
    }

    // Local persistent session creation (with Supabase table sync)
    const newUser: User = {
      id: `usr-${selectedRole}-${Date.now()}`,
      email,
      full_name: email.split('@')[0].toUpperCase(),
      role: selectedRole,
      phone_number: '',
      town: 'Chennai',
      is_approved: true,
      created_at: new Date().toISOString()
    };
    saveSession(newUser, selectedRole);
  };

  const signUp = async (
    email: string,
    password: string,
    selectedRole: UserRole,
    full_name?: string,
    phone_number?: string,
    town?: string
  ) => {
    const name = full_name || email.split('@')[0].toUpperCase();
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: selectedRole,
              full_name: name,
              phone_number: phone_number || '',
              town: town || 'Chennai'
            }
          }
        });
        if (!error && data.user) {
          const newUser: User = {
            id: data.user.id,
            email: email,
            full_name: name,
            role: selectedRole,
            phone_number: phone_number || '',
            town: town || 'Chennai',
            is_approved: selectedRole === 'super_admin' || email.includes('auradonation.org'),
            created_at: new Date().toISOString()
          };
          saveSession(newUser, selectedRole);
          return;
        }
      } catch (err) {
        console.warn('Supabase signup notice:', err);
      }
    }

    const newUser: User = {
      id: `usr-${selectedRole}-${Date.now()}`,
      email,
      full_name: name,
      role: selectedRole,
      phone_number: phone_number || '',
      town: town || 'Chennai',
      is_approved: selectedRole === 'super_admin' || email.includes('auradonation.org'),
      created_at: new Date().toISOString()
    };
    saveSession(newUser, selectedRole);
  };

  const approveUser = async (userId: string) => {
    dbService.approveUserAccount(userId);
    if (user && user.id === userId) {
      const updated = { ...user, is_approved: true };
      saveSession(updated, user.role);
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Supabase signOut error:', err);
      }
    }
    saveSession(null, 'public');
  };

  const donorList = Array.isArray(donors) ? donors : [];
  const hospitalList = Array.isArray(hospitals) ? hospitals : [];

  const currentDonorProfile = donorList.find(d => d.user_id === user?.id) || donorList[0] || null;
  const currentHospitalProfile = hospitalList.find(h => h.admin_user_id === user?.id) || hospitalList[0] || null;

  return (
    <AuthContext.Provider value={{ user, role, currentDonorProfile, currentHospitalProfile, setRole, login, signUp, logout, approveUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
