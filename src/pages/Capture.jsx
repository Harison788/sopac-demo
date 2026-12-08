import { useState, useEffect } from 'react';
import Donnee from './donnee';
import img8 from '../assets/images 12.jpg';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ESPECES = [
  'Thon Jaune','Thon Rouge','Capitaine','Mérou','Mérou Géant','Espadon',
  'Marlins','Barracuda','Dorade','Mahi-mahi','Bonite','Wahoo',
  'Crevette Rose','Crevette Géante','Crabe de Mangrove','Langouste',
  'Poulpe','Calamar','Tilapia','Carpe','Anguille','Voilier','Vivaneau',
];

const ZONES = [
  'Baie de Mahajanga','Côte de Toliara','Nosy Be – Est',
  "Baie d'Antongil",'Côte Sainte-Marie','Delta du Betsiboka',
  'Cap Saint-André','Morondava',
];

const STATS_REELLES = [
  { label:'Production annuelle Madagascar', val:'130 000 t', couleur:'#1A56DB' },
  { label:'Pêcheurs artisanaux', val:'57 000', couleur:'#0E9F6E' },
  { label:'Valeur export crevettes', val:'100M $', couleur:'#F59E0B' },
];

export default function Capture() {
  const [form, setForm] = useState({
    espece_nom: '',
    poids:      '',
    quantite:   '',
    zone_nom:   '',
    date_peche: new Date().toISOString().split('T')[0],
  });
  const [historique, setHistorique]   = useState([]);
  const [loading, setLoading]         = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [message, setMessage]         = useState('');
  const [showForm, setShowForm]       = useState(false);
  const [erreurAPI, setErreurAPI]     = useState(false);

  useEffect(() => { chargerCaptures(); }, []);

  const chargerCaptures = async () => {
    setLoadingData(true);
    try {
      const user = JSON.parse(localStorage.getItem('sopac_user') || '{}');
      const res  = await fetch(`${API}/captures`, {
        headers: user.token ? { Authorization: `Bearer ${user.token}` } : {},
      });
      const data = await res.json();
      if (data.succes) {
        setHistorique(data.captures);
        setErreurAPI(false);
      }
    } catch {
      setErreurAPI(true);
    } finally { setLoadingData(false); }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setMessage('');
    try {
      const user = JSON.parse(localStorage.getItem('sopac_user') || '{}');
      const res  = await fetch(`${API}/captures`, {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(user.token ? { Authorization: `Bearer ${user.token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.succes) {
        setMessage('Succès : Capture enregistrée dans la base de données');
        setForm({ ...form, poids: '', quantite: '', espece_nom: '' });
        setShowForm(false);
        chargerCaptures();
      } else {
        setMessage('Erreur : ' + data.message);
      }
    } catch {
      setMessage('Erreur : Serveur déconnecté (port 5000)');
    } finally { setLoading(false); }
  };

  const supprimer = async id => {
    if (!confirm('Supprimer cette capture ?')) return;
    try {
      const user = JSON.parse(localStorage.getItem('sopac_user') || '{}');
      await fetch(`${API}/captures/${id}`, {
        method: 'DELETE',
        headers: user.token ? { Authorization: `Bearer ${user.token}` } : {},
      });
      chargerCaptures();
    } catch { alert('Erreur de suppression'); }
  };

  const totalPoids    = historique.reduce((s, c) => s + (parseFloat(c.poids) || 0), 0);
  const totalQuantite = historique.reduce((s, c) => s + (parseInt(c.quantite) || 0), 0);

  return (
    <div className="page-wrapper" style={{ background:'var(--bg-page)' }}>

      {/* Header */}
      <div style={{ background:'white', padding:'1.5rem 2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <div className="container" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
            <div style={{ width:48, height:48, borderRadius:12, background:'linear-gradient(135deg,#1A56DB,#3B82F6)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:'bold' }}>S</div>
            <div>
              <h1 style={{ fontSize:'1.6rem', fontWeight:800, color:'var(--text-dark)' }}>Suivi des Captures</h1>
              <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>Enregistrement en temps réel</p>
            </div>
          </div>
          <button className="btn btn-blue" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Fermer' : 'Nouvelle capture'}
          </button>
        </div>
      </div>

      {/* Bannière */}
      <div className="container" style={{ padding:'1.5rem 2rem 0' }}>
        <div style={{ borderRadius:'var(--radius-lg)', overflow:'hidden', height:200 }}>
          <img src={img8} alt="Pêche" style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'center 40%' }} />
        </div>
      </div>

      {/* Stats réelles Madagascar */}
      <div className="container" style={{ padding:'1.5rem 2rem 0' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem' }}>
          {STATS_REELLES.map(s => (
            <div key={s.label} style={{ background:`linear-gradient(135deg,${s.couleur},${s.couleur}cc)`, borderRadius:'var(--radius-lg)', padding:'1.25rem', color:'white' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}>
                <span style={{ fontSize:'0.82rem', opacity:0.9 }}>{s.label}</span>
              </div>
              <div style={{ fontSize:'1.8rem', fontWeight:800 }}>{s.val}</div>
              <div style={{ fontSize:'0.72rem', opacity:0.7, marginTop:'0.25rem' }}>Source : FAO / MRHP Madagascar 2023</div>
            </div>
          ))}
        </div>
      </div>

      <div className="container" style={{ padding:'1.5rem 2rem' }}>

        {/* Message */}
        {message && (
          <div className={`auth-alert ${message.startsWith('Succès') ? 'success' : 'error'}`} style={{ marginBottom:'1rem' }}>
            {message}
          </div>
        )}

        {/* Avertissement si API hors ligne */}
        {erreurAPI && (
          <div className="auth-alert warning" style={{ marginBottom:'1rem' }}>
             Attention : Backend non connecté (port 5000). Les données affichées sont locales.
          </div>
        )}

        {/* Formulaire */}
        {showForm && (
          <div className="card" style={{ marginBottom:'2rem', borderTop:'4px solid var(--teal)' }}>
            <h2 style={{ fontWeight:700, color:'var(--text-dark)', marginBottom:'1.5rem', fontSize:'1.1rem' }}>Nouvelle capture</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-group">
                  <label>Espèce *</label>
                  <select name="espece_nom" className="form-control" value={form.espece_nom}
                    onChange={e => setForm({...form, espece_nom: e.target.value})} required>
                    <option value="">Choisir une espèce...</option>
                    {ESPECES.map(e => <option key={e}>{e}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Zone de pêche *</label>
                  <select name="zone_nom" className="form-control" value={form.zone_nom}
                    onChange={e => setForm({...form, zone_nom: e.target.value})} required>
                    <option value="">Choisir une zone...</option>
                    {ZONES.map(z => <option key={z}>{z}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Poids total (kg) *</label>
                  <input type="number" step="0.1" min="0.1" className="form-control"
                    value={form.poids} onChange={e => setForm({...form, poids: e.target.value})} required placeholder="Ex: 12.5" />
                </div>
                <div className="form-group">
                  <label>Quantité (pièces) *</label>
                  <input type="number" min="1" className="form-control"
                    value={form.quantite} onChange={e => setForm({...form, quantite: e.target.value})} required placeholder="Ex: 8" />
                </div>
                <div className="form-group" style={{ gridColumn:'span 2' }}>
                  <label>Date de sortie *</label>
                  <input type="date" className="form-control"
                    value={form.date_peche} onChange={e => setForm({...form, date_peche: e.target.value})} required />
                </div>
              </div>
              <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.5rem' }}>
                <button type="submit" className="btn btn-blue" disabled={loading}>
                  {loading ? 'Enregistrement...' : 'Enregistrer la capture'}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="btn" style={{ background:'#F3F4F6', color:'var(--text-body)' }}>Annuler</button>
              </div>
            </form>
          </div>
        )}

        {/* Totaux session */}
        {historique.length > 0 && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
            {[
              { label:'Sorties enregistrées', val: historique.length },
              { label:'Poids total capturé',  val: `${totalPoids.toFixed(1)} kg` },
              { label:'Quantité totale',       val: `${totalQuantite} pièces` },
            ].map(s => (
              <div key={s.label} className="card" style={{ textAlign:'center', padding:'1.25rem' }}>
                <div style={{ fontSize:'1.4rem', fontWeight:800, color:'var(--primary)' }}>{s.val}</div>
                <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tableau historique */}
        <div className="table-wrapper">
          <div style={{ padding:'1.25rem', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h2 style={{ fontWeight:700, color:'var(--text-dark)', fontSize:'1rem' }}>
              Historique des captures — Base de données SOPAC
            </h2>
            <span style={{ fontSize:'0.83rem', color:'var(--text-muted)' }}>{historique.length} enregistrement(s)</span>
          </div>

          {loadingData ? (
            <div style={{ padding:'3rem', textAlign:'center', color:'var(--text-muted)' }}>
              Chargement depuis la base...
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Espèce</th>
                  <th>Zone</th>
                  <th>Poids</th>
                  <th>Quantité</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {historique.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign:'center', padding:'2rem', color:'var(--text-muted)' }}>
                    Aucune capture enregistrée. Cliquez sur "Nouvelle capture" pour commencer.
                  </td></tr>
                ) : historique.map(c => (
                  <tr key={c.id}>
                    <td style={{ color:'var(--text-muted)', fontSize:'0.88rem' }}>{c.date_peche}</td>
                    <td><span style={{ fontWeight:600 }}>{c.espece_nom}</span></td>
                    <td><span style={{ background:'#EFF6FF', color:'var(--primary)', padding:'3px 8px', borderRadius:50, fontSize:'0.78rem', fontWeight:500 }}>{c.zone_nom}</span></td>
                    <td style={{ fontWeight:600 }}>{c.poids} kg</td>
                    <td>{c.quantite} pcs</td>
                    <td>
                      <button onClick={() => supprimer(c.id)}
                        style={{ background:'none', border:'none', cursor:'pointer', color:'#DC2626', fontSize:'0.9rem', padding:'2px 6px', borderRadius:6 }}>
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Info espèces réelles */}
        <div className="card" style={{ marginTop:'2rem', background:'linear-gradient(135deg,#EFF6FF,#ECFDF5)' }}>
          <h3 style={{ fontWeight:700, color:'var(--text-dark)', marginBottom:'1rem', fontSize:'1rem' }}>
            Espèces commerciales principales à Madagascar
          </h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'0.75rem' }}>
            {[
              { nom:'Crevette Rose', prix:'45 000 Ar/kg', zone:'Canal Mozambique' },
              { nom:'Thon Jaune', prix:'12 000 Ar/kg', zone:'Côtes est/nord' },
              { nom:'Langouste', prix:'60 000 Ar/kg', zone:'Toliara, Nosy Be' },
              { nom:'Mérou', prix:'15 000 Ar/kg', zone:'Récifs coralliens' },
              { nom:'Espadon', prix:'20 000 Ar/kg', zone:'Haute mer' },
              { nom:'Capitaine', prix:'8 000 Ar/kg', zone:'Estuaires, baies' },
              { nom:'Crabe Mangrove', prix:'25 000 Ar/kg', zone:'Mangroves côtières' },
              { nom:'Poulpe', prix:'10 000 Ar/kg', zone:'Fonds rocheux' },
            ].map(e => (
              <div key={e.nom} style={{ background:'white', borderRadius:10, padding:'0.75rem', textAlign:'center', boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
                <div style={{ fontWeight:700, color:'var(--text-dark)', fontSize:'0.85rem', marginBottom:'0.25rem' }}>{e.nom}</div>
                <div style={{ color:'var(--teal)', fontWeight:600, fontSize:'0.78rem' }}>{e.prix}</div>
                <div style={{ color:'var(--text-muted)', fontSize:'0.72rem', marginTop:'0.2rem' }}>{e.zone}</div>
              </div>
            ))}
          </div>
          <p style={{ color:'var(--text-muted)', fontSize:'0.72rem', marginTop:'0.75rem' }}>Sources : MRHP Madagascar, FAO 2023, marchés locaux Antananarivo</p>
        </div>
      </div>
    </div>
  );
}