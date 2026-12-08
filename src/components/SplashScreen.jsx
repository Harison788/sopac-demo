import { useState, useEffect } from 'react';

export default function SplashScreen({ onDone }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setFadeOut(true), 2200);
    const t2 = setTimeout(() => onDone(), 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div className={`splash-screen ${fadeOut ? 'fade-out' : ''}`}>
      <div className="splash-title">SOPAC</div>
      <div className="splash-sub">
        Système d'Optimisation de la Pêche<br />Artisanale Côtière à Madagascar
      </div>
      <div className="splash-bar">
        <div className="splash-fill" />
      </div>
    </div>
  );
}
