import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole, Donor, Hospital } from '../types';
import { dbService } from '../services/databaseService';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  currentDonorProfile: Donor | null;
  currentHospitalProfile: Hospital | null;
  setRole: (role: UserRole) => void;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
}

const DEFAULT_USER: User = {
  id: 'usr-donor-1',
  email: 'sarah.c@auradonation.org',
  full_name: 'Sarah Connor',
  role: 'donor',
  phone_number: '+91 98765 00001',
  town: 'Town A (Central District)',
  created_at: '2025-01-15T00:00:00Z'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>('public');
  const [user, setUser] = useState<User | null>(DEFAULT_USER);
  const [donors, setDonors] = useState<Donor[]>(dbService.getDonors());
  const [hospitals, setHospitals] = useState<Hospital[]>(dbService.getHospitals());

  useEffect(() => {
    return dbService.subscribe(() => {
      setDonors(dbService.getDonors());
      setHospitals(dbService.getHospitals());
    });
  }, []);

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    if (user) {
      setUser({ ...user, role: newRole });
    }
  };

  const login = (email: string, selectedRole: UserRole) => {
    const newUser: User = {
      id: `usr-${Date.now()}`,
      email,
      full_name: email.split('@')[0].toUpperCase(),
      role: selectedRole,
      phone_number: '+91 98765 43210',
      town: 'Town A (Central District)',
      created_at: new Date().toISOString()
    };
    setUser(newUser);
    setRoleState(selectedRole);
  };

  const logout = () => {
    setUser(null);
    setRoleState('public');
  };

  const currentDonorProfile = donors.find(d => d.user_id === user?.id) || donors[0] || null;
  const currentHospitalProfile = hospitals.find(h => h.admin_user_id === user?.id) || hospitals[0] || null;

  return (
    <AuthContext.Provider value={{ user, role, currentDonorProfile, currentHospitalProfile, setRole, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
