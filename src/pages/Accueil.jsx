import { Link } from 'react-router-dom';
import { LazyImage } from '../contraintes/faibleDebit.jsx';
import img13 from '../assets/images 13.jpg';
import img4 from '../assets/images 4.jpg';
import img1 from '../assets/images 1.jpg';

const features = [
  { 
    titre: 'Zones', 
    desc: 'Sous-zones de pêche répertoriées', 
    to: '/zones', 
    color: 'icon-blue',
    path: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" 
  },
  { 
    titre: 'Trajets', 
    desc: 'Gestion et optimisation des trajets', 
    to: '/trajets', 
    color: 'icon-teal',
    path: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 7m0 10V7"
  },
  { 
    titre: 'Captures', 
    desc: 'Suivi détaillé des captures', 
    to: '/captures', 
    color: 'icon-ocean',
    path: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
  },
  { 
    titre: 'Données', 
    desc: 'Analyse des captures et stocks', 
    to: '/donnees', 
    color: 'icon-ocean',
    path: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
  },
  { 
    titre: 'Recherche', 
    desc: 'Études et rapports scientifiques', 
    to: '/recherche', 
    color: 'icon-blue',
    path: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
  }
];

const stats = [
  { num: '150+', label: 'Zones répertoriées' },
  { num: '30%',  label: 'Réduction des pertes' },
  { num: '500+', label: 'Pêcheurs actifs'  },
];

export default function Accueil() {
  return (
    <div className="page-wrapper">
      {/* Hero Section */}
      <section style={{ minHeight: '88vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <LazyImage
            src={img13}
            alt="Mer de Madagascar"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ 
            position: 'absolute', inset: 0, 
            background: 'linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0) 100%)' 
          }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="animate-fade-up" style={{ maxWidth: 700 }}> 
            <h1 style={{ 
              fontSize: 'clamp(3.5rem, 10vw, 5.5rem)', 
              fontWeight: 900, color: 'white', lineHeight: 1, marginBottom: '1rem', letterSpacing: '-0.04em'
            }}>
              SOPAC
            </h1>

            <h2 style={{ fontSize: 'clamp(1.2rem, 4vw, 1.8rem)', fontWeight: 600, color: 'white', marginBottom: '1.5rem' }}>
              La technologie au service de l'horizon
            </h2>

            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem', marginBottom: '3rem', maxWidth: 550 }}>
              Optimisez le suivi de vos activités maritimes et préservez les ressources côtières de Madagascar.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/zones" className="btn btn-primary">Commencer</Link>
              <Link to="/recherche" className="btn btn-outline">En savoir plus</Link>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2 }}>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style={{ width: '100%', height: 80, display: 'block' }}>
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="var(--bg-page)" />
          </svg>
        </div>
      </section>

      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <h2 className="section-title">Fonctionnalités Principales</h2>
          <p className="section-sub">Outils de gestion professionnelle</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {features.map((f, i) => (
              <Link key={i} to={f.to}>
                <div className="card" style={{ height: '100%' }}>
                  <div className={`icon-box ${f.color}`} style={{ color: 'white' }}>
                    <svg style={{ width: 24, height: 24 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={f.path} />
                    </svg>
                  </div>
                  <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: '0.5rem' }}>{f.titre}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{f.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--gradient-ocean)', padding: '5rem 0' }}>
        <div className="container">
          <div className="stat-grid">
            {stats.map((s, i) => (
              <div key={i} className="stat-card">
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <h2 className="section-title">La Pêche Artisanale</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
            {[
              { img: img4, titre: 'La pêche traditionnelle', desc: 'Les techniques ancestrales face aux défis modernes.' },
              { img: img1, titre: 'Préserver les ressources', desc: "Comment SOPAC aide à l'équilibre écologique." },
            ].map((a, i) => (
              <div key={i} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <LazyImage src={a.img} alt={a.titre} style={{ height: 220, width: '100%', objectFit: 'cover' }} />
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: '0.5rem' }}>{a.titre}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}