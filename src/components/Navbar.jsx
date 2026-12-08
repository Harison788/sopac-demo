import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import logo from '../assets/logo.jpg'; 

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { utilisateur, estConnecte, logout } = useAuth();
  const active = path => location.pathname === path;

  const links = [
    { to:'/',          label:'Accueil' },
    { to:'/zones',     label:'Zones' },
    { to:'/trajets',   label:'Trajets' },
    { to:'/captures',  label:'Captures' },
    { to:'/recherche', label:'Recherche' },
    { to:'/donnees',   label:'Données' },
  ];

  return (
    <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:1000, height:'var(--nav-h)', background:'linear-gradient(90deg,#1E3A8A,#1A56DB 60%,#0891B2)', display:'flex', alignItems:'center', padding:'0 1.5rem', boxShadow:'0 2px 20px rgba(26,86,219,0.3)' }}>
      
      <Link to="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none', marginRight:'2rem', flexShrink:0 }}>
        <img 
          src={logo} 
          alt="SOPAC Logo" 
          style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover', border: '1px solid rgba(255,255,255,0.3)' }} 
        />
        <div>
          <div style={{ color:'white', fontWeight:800, fontSize:'1.1rem', lineHeight:1.1 }}>SOPAC</div>
          <div style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.58rem' }}>Pêche Artisanale Madagascar</div>
        </div>
      </Link>

      {/* LIENS SANS EMOJIS */}
      <div style={{ display:'flex', alignItems:'center', gap:2, flex:1 }}>
        {links.map(l => (
          <Link 
            key={l.to} 
            to={l.to} 
            style={{ 
              display:'flex', 
              alignItems:'center', 
              padding:'0.4rem 0.9rem', 
              borderRadius:50, 
              fontSize:'0.82rem', 
              fontWeight:500, 
              color:active(l.to)?'#1E3A8A':'rgba(255,255,255,0.85)', 
              background:active(l.to)?'white':'transparent', 
              textDecoration:'none', 
              whiteSpace:'nowrap', 
              transition:'all 0.2s' 
            }}
          >
            {l.label}
          </Link>
        ))}
      </div>

      {estConnecte ? (
        <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.15)', borderRadius:50, padding:'0.3rem 0.85rem', border:'1px solid rgba(255,255,255,0.25)' }}>
            {/* Suppression de l'émoji couronne/pêcheur, remplacé par un style de texte */}
            <span style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase' }}>
              {utilisateur?.role === 'admin' ? 'Admin' : 'Membre'}
            </span>
            <span style={{ color:'white', fontSize:'0.8rem', fontWeight:500 }}>{utilisateur?.prenom}</span>
          </div>
          <button 
            onClick={() => { logout(); navigate('/login'); }} 
            style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.3)', borderRadius:50, padding:'0.4rem 0.85rem', color:'white', fontSize:'0.78rem', cursor:'pointer' }}
          >
            Déconnexion
          </button>
        </div>
      ) : (
        <div style={{ display:'flex', gap:8, flexShrink:0 }}>
          <Link to="/login" style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.3)', borderRadius:50, padding:'0.4rem 1rem', color:'white', fontSize:'0.82rem', fontWeight:500, textDecoration:'none' }}>Connexion</Link>
          <Link to="/login" style={{ background:'white', borderRadius:50, padding:'0.4rem 1rem', color:'#1E3A8A', fontSize:'0.82rem', fontWeight:700, textDecoration:'none' }}>S'inscrire</Link>
        </div>
      )}
    </nav>
  );
}