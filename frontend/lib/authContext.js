import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthChange, handleRedirectResult, ADMIN_EMAIL } from './firebase';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Handle redirect result on load
    handleRedirectResult().catch(() => {});

    const unsub = onAuthChange((firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsAdmin(firebaseUser.email === ADMIN_EMAIL);
        // Log user silently
        import('./api').then(({ logUser }) => {
          logUser({ uid: firebaseUser.uid, email: firebaseUser.email, displayName: firebaseUser.displayName }).catch(() => {});
        });
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return <AuthContext.Provider value={{ user, loading, isAdmin }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
