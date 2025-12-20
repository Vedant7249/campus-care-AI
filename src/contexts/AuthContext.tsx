import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/types/types';
import { storageService } from '@/services/storage';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string, fullName: string, email: string, role: 'student' | 'staff') => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStaff: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => false,
  register: async () => false,
  logout: () => {},
  isAuthenticated: false,
  isAdmin: false,
  isStaff: false,
});

const PASSWORDS_KEY = 'campuscare_passwords';

const getPasswords = (): Record<string, string> => {
  const data = localStorage.getItem(PASSWORDS_KEY);
  return data ? JSON.parse(data) : {};
};

const setPassword = (username: string, password: string): void => {
  const passwords = getPasswords();
  passwords[username] = password;
  localStorage.setItem(PASSWORDS_KEY, JSON.stringify(passwords));
};

const verifyPassword = (username: string, password: string): boolean => {
  const passwords = getPasswords();
  return passwords[username] === password;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = storageService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }

    const users = storageService.getUsers();
    if (users.length === 0) {
      const adminUser: User = {
        id: 'admin-1',
        username: 'admin',
        email: 'admin@campuscare.edu',
        role: 'admin',
        fullName: 'System Administrator',
        department: 'IT Department',
        createdAt: new Date().toISOString(),
      };
      storageService.addUser(adminUser);
      setPassword('admin', 'admin123');
    }
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    const user = storageService.getUserByUsername(username);
    
    if (!user) {
      toast.error('User not found');
      return false;
    }

    if (!verifyPassword(username, password)) {
      toast.error('Invalid password');
      return false;
    }

    setUser(user);
    storageService.setCurrentUser(user);
    toast.success(`Welcome back, ${user.fullName}!`);
    return true;
  };

  const register = async (
    username: string,
    password: string,
    fullName: string,
    email: string,
    role: 'student' | 'staff'
  ): Promise<boolean> => {
    const existingUser = storageService.getUserByUsername(username);
    
    if (existingUser) {
      toast.error('Username already exists');
      return false;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      username,
      email,
      role,
      fullName,
      createdAt: new Date().toISOString(),
    };

    storageService.addUser(newUser);
    setPassword(username, password);
    
    setUser(newUser);
    storageService.setCurrentUser(newUser);
    toast.success('Registration successful!');
    return true;
  };

  const logout = (): void => {
    setUser(null);
    storageService.setCurrentUser(null);
    toast.success('Logged out successfully');
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff' || user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context;
}
