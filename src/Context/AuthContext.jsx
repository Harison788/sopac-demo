import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement]   = useState(true);

  useEffect(() => {
    try {
      const userSaved = localStorage.getItem('sopac_user');
      if (userSaved) {
        setUtilisateur(JSON.parse(userSaved));
      }
    } catch { }
    setChargement(false);
  }, []);

  const login = async (email, mot_de_passe) => {
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, mot_de_passe }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Erreur de connexion');

    const userStore = { ...data.utilisateur, token: data.token };
    localStorage.setItem('sopac_user', JSON.stringify(userStore));
    setUtilisateur(userStore);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('sopac_user');
    setUtilisateur(null);
  };

  return (
    <AuthContext.Provider value={{ utilisateur, estConnecte: !!utilisateur, login, logout, chargement }}>
      {!chargement && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider");
  return context;
};