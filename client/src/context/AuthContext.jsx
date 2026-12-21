import { createContext, useContext, useState } from 'react';
import api, { adminConfig } from '../api/axios.js';

const STUDENT_STORAGE = 'campusfix_student';
const ADMIN_STORAGE = 'campusfix_admin_key';
const AuthContext = createContext(null);

function readStudent() {
  try {
    return JSON.parse(sessionStorage.getItem(STUDENT_STORAGE) || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStudent);
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(ADMIN_STORAGE) || '');
  const role = adminKey ? 'admin' : user ? 'student' : null;

  const loginStudent = (student) => {
    const savedStudent = { name: student.name.trim(), email: student.email.trim() };
    sessionStorage.setItem(STUDENT_STORAGE, JSON.stringify(savedStudent));
    sessionStorage.removeItem(ADMIN_STORAGE);
    setAdminKey('');
    setUser(savedStudent);
  };

  const loginAdmin = async (key) => {
    await api.get('/admin/verify', adminConfig(key));
    sessionStorage.setItem(ADMIN_STORAGE, key);
    sessionStorage.removeItem(STUDENT_STORAGE);
    setUser(null);
    setAdminKey(key);
  };

  const logout = () => {
    sessionStorage.removeItem(STUDENT_STORAGE);
    sessionStorage.removeItem(ADMIN_STORAGE);
    setUser(null);
    setAdminKey('');
  };

  return (
    <AuthContext.Provider value={{ role, user, adminKey, loginStudent, loginAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used within AuthProvider');
  return auth;
}
