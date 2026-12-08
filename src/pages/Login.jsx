import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import img10 from '../assets/images 10.jpg';
import logo from '../assets/logo.jpg'; 

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); 
  const [form, setForm] = useState({
    nom:'', prenom:'', email:'', mot_de_passe:'', confirmer:'', port_base:''
  });

  const set = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async e => {
    e.preventDefault();
    setLoading(true); setMessage(null);
    try {
      await login(form.email, form.mot_de_passe);
      navigate('/');
    } catch (err) {
      setMessage({ type:'error', text: err.message });
    } finally { setLoading(false); }
  };

  const handleRegister = async e => {
    e.preventDefault();
    if (form.mot_de_passe !== form.confirmer) {
      setMessage({ type:'error', text:'Les mots de passe ne correspondent pas' });
      return;
    }
    setLoading(true); setMessage(null);
    try {
      await register({ nom:form.nom, prenom:form.prenom, email:form.email, mot_de_passe:form.mot_de_passe, port_base:form.port_base });
      setMessage({ type:'success', text:'Inscription envoyée. Un administrateur validera votre compte sous 24h.' });
      setMode('login');
      setForm({ nom:'', prenom:'', email:'', mot_de_passe:'', confirmer:'', port_base:'' });
    } catch (err) {
      setMessage({ type:'error', text: err.message });
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div style={{ position:'absolute', inset:0, zIndex:0 }}>
        <img src={img10} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, rgba(30,58,138,0.88), rgba(8,145,178,0.75))' }} />
      </div>

      <div className="auth-card">
        <div className="auth-logo-wrap">
          <img src={logo} alt="SOPAC Logo" className="auth-logo-img" />
          <h1 style={{ fontWeight:800, fontSize:'1.6rem', color:'var(--text-dark)', marginBottom:'0.25rem' }}>SOPAC</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>Pêche Artisanale à Madagascar</p>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${mode==='login'?'active':''}`} onClick={() => { setMode('login'); setMessage(null); }}>Connexion</button>
          <button className={`auth-tab ${mode==='register'?'active':''}`} onClick={() => { setMode('register'); setMessage(null); }}>S'inscrire</button>
        </div>

        {message && (
          <div className={`auth-alert ${message.type}`}>
            {message.type === 'error' ? 'ERREUR : ' : ''} {message.text}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Adresse email</label>
              <input name="email" type="email" className="form-control" value={form.email} onChange={set} required placeholder="votre@email.com" />
            </div>
            <div className="form-group">
              <label>Mot de passe</label>
              <input name="mot_de_passe" type="password" className="form-control" value={form.mot_de_passe} onChange={set} required placeholder="Mot de passe" />
            </div>
            <button type="submit" className="btn btn-blue" disabled={loading} style={{ width:'100%', justifyContent:'center', height:48, fontSize:'1rem', marginTop:'0.5rem' }}>
              {loading ? "Connexion en cours..." : "Se connecter"}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
              <div className="form-group">
                <label>Nom *</label>
                <input name="nom" className="form-control" value={form.nom} onChange={set} required placeholder="Nom" />
              </div>
              <div className="form-group">
                <label>Prénom *</label>
                <input name="prenom" className="form-control" value={form.prenom} onChange={set} required placeholder="Prénom" />
              </div>
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input name="email" type="email" className="form-control" value={form.email} onChange={set} required placeholder="votre@email.mg" />
            </div>
            <div className="form-group">
              <label>Port de base</label>
              <select name="port_base" className="form-control" value={form.port_base} onChange={set}>
                <option value="">Sélectionner...</option>
                {['Port de Mahajanga','Port de Toliara','Nosy Be','Tamatave','Morondava','Diego-Suarez'].map(p=><option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Mot de passe *</label>
              <input name="mot_de_passe" type="password" className="form-control" value={form.mot_de_passe} onChange={set} required placeholder="Min. 6 caractères" minLength={6} />
            </div>
            <div className="form-group">
              <label>Confirmer *</label>
              <input name="confirmer" type="password" className="form-control" value={form.confirmer} onChange={set} required placeholder="Confirmer le mot de passe" />
            </div>
            <button type="submit" className="btn btn-blue" disabled={loading} style={{ width:'100%', justifyContent:'center', height:48, fontSize:'1rem' }}>
              {loading ? "Envoi en cours..." : "Envoyer la demande"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}