import { Link } from 'react-router-dom';
import logo from '../assets/logo.jpg'; 

export default function Footer() {
  return (
    <footer style={{
      background: 'linear-gradient(135deg, #1E3A8A 0%, #1A56DB 60%, #0891B2 100%)',
      color: 'white',
      padding: '3rem 2rem 1.5rem',
      marginTop: '4rem',
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '2.5rem', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
              <img 
                src={logo} 
                alt="SOPAC" 
                style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover' }} 
              />
              <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>SOPAC</span>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', lineHeight: 1.7, maxWidth: 280 }}>
              Système d'Optimisation durable de la Pêche Artisanale Côtière à Madagascar. 
              Moderniser la pêche pour une meilleure durabilité.
            </p>
          </div>

          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Navigation</h4>
            {[
              { to: '/', label: 'Accueil' },
              { to: '/zones', label: 'Zones de Pêche' },
              { to: '/trajets', label: 'Trajets' },
              { to: '/captures', label: 'Captures' },
            ].map(l => (
              <Link key={l.to} to={l.to} style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', marginBottom: '0.5rem', transition: 'color 0.2s', textDecoration: 'none' }}
                onMouseEnter={e => e.target.style.color = 'white'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.7)'}
              >{l.label}</Link>
            ))}
          </div>

        

          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Outils</h4>
            {[ 'Recherche', 'Données', 'Carte'].map(l => (
              <div key={l} style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{l}</div>
            ))}
          </div>

          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact</h4>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', lineHeight: 2 }}>
              <div>Email: sopac@gmail.com</div>
              <div>Siège: Antananarivo, Madagascar</div>
              <div>Tel: +261 38 41 405 34</div>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem' }}>
             SOPAC — Système d'Optimisation de la Pêche Artisanale Côtière
          </p>
        </div>
      </div>
    </footer>
  );
}