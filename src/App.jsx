import { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './Context/AuthContext';
import SplashScreen from './components/SplashScreen';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Login';
import Accueil from './pages/Accueil';
import Zone from './pages/Zone';
import Trajet from './pages/Trajet';
import Capture from './pages/Capture';
import Recherche from './pages/Recherche';
import Donnee from './pages/Donnee';
import PecheTraditionnelle from './pages/pechetraditionnelle';
import Preserver from './pages/preserver';

function RouteProtegee({ children }) {
  const { estConnecte, chargement } = useAuth();
  if (chargement) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
      <div className="spinner" style={{ width:32, height:32, borderColor:'var(--primary)', borderTopColor:'transparent', border:'3px solid' }} />
    </div>
  );
  return estConnecte ? children : <Navigate to="/login" replace />;
}

function RouteAdmin({ children }) {
  const { estAdmin } = useAuth();
  return estAdmin ? children : <Navigate to="/" replace />;
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  if (!splashDone) {
    return <SplashScreen onDone={() => setSplashDone(true)} />;
  }
  return (
    <AuthProvider>
      {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/*" element={
            <>
              <Navbar />
              <Routes>
                <Route path="/"element={<Accueil />} />
                <Route path="/zones"element={<Zone />} />
                <Route path="/recherche"element={<Recherche />} />
                <Route path="/pechetraditionnelle" element={<pechetraditionnelle/>} />
                <Route path="/preserver" element={<preserver />} />
                <Route path="/trajets"element={<Trajet />} />
                <Route path="/captures"element={<Capture />} />
                <Route path="/donnees"element={<Donnee />} />
              </Routes>
              <Footer />
            </>
          } />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}