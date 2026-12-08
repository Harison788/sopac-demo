import { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Area, AreaChart,
} from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Palette de couleurs pour les graphiques
const COULEURS = [
  '#1A56DB', '#0E9F6E', '#F59E0B', '#EF4444', '#8B5CF6',
  '#0891B2', '#F97316', '#10B981', '#EC4899', '#6366F1',
];

function formatAr(n) {
  return n >= 1000000
    ? `${(n / 1000000).toFixed(1)}M`
    : n >= 1000
    ? `${(n / 1000).toFixed(0)}k`
    : n;
}

// Tooltip personnalisé pour les graphiques
const TooltipCustom = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 10, padding: '0.75rem 1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      {label && <p style={{ fontWeight: 700, color: '#111827', marginBottom: '0.4rem', fontSize: '0.85rem' }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: '0.82rem', margin: '2px 0' }}>
          {p.name} : <strong>{p.value}{p.name === 'Revenus' ? ' Ar' : p.name === 'Poids' ? ' kg' : ''}</strong>
        </p>
      ))}
    </div>
  );
};

// Label camembert
const LabelCamembert = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function Donnee() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur]   = useState('');
  const [onglet, setOnglet]   = useState('espece'); // espece | zone | mois

  useEffect(() => {
    const charger = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('sopac_user') || '{}');
        const res  = await fetch(`${API}/donnees`, {
          headers: user.token ? { Authorization: `Bearer ${user.token}` } : {},
        });
        const json = await res.json();
        if (json.succes) setData(json);
        else setErreur(json.message || 'Impossible de charger les données.');
      } catch {
        setErreur('Serveur non connecté (port 5000).');
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  if (loading) return (
    <div className="page-wrapper container" style={{ textAlign: 'center', padding: '5rem' }}>
      <p style={{ color: 'var(--text-muted)' }}>Chargement des statistiques...</p>
    </div>
  );

  if (erreur) return (
    <div className="page-wrapper container" style={{ padding: '2rem' }}>
      <div className="auth-alert error">{erreur}</div>
    </div>
  );

  const g = data?.globaux;
  const aucuneDonnee = !data || g.totalSorties === 0;

  const STATS = [
    { label: 'Kg pêchés',         val: `${g.totalPoids} kg`,             couleur: '#1A56DB' },
    { label: 'Sorties en mer',     val: g.totalSorties,                   couleur: '#0E9F6E' },
    { label: 'Revenus estimés',    val: `${formatAr(g.totalRevenus)} Ar`, couleur: '#F59E0B' },
    { label: 'Pièces capturées',   val: g.totalQuantite,                  couleur: '#8B5CF6' },
    { label: 'Espèce principale',  val: g.especePrincipale || '—',        couleur: '#0891B2' },
    { label: 'Mois actifs',        val: g.nbMoisActifs,                   couleur: '#EF4444' },
  ];

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-page)' }}>

      {/* ── En-tête ── */}
      <div style={{ background: 'white', padding: '1.5rem 2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '0' }}>
        <div className="container">
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '0.25rem' }}>
            Tableau de bord
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Centralisation et analyse de vos données de pêche
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '1.5rem 2rem' }}>

        {/* ── Cartes stats globales ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {STATS.map(s => (
            <div key={s.label} style={{
              background: `linear-gradient(135deg, ${s.couleur}, ${s.couleur}bb)`,
              borderRadius: 14, padding: '1.25rem 1.5rem', color: 'white',
            }}>
              <div style={{ fontSize: '0.78rem', opacity: 0.85, marginBottom: '0.4rem', fontWeight: 500 }}>{s.label}</div>
              <div style={{ fontSize: aucuneDonnee ? '1rem' : '1.5rem', fontWeight: 800 }}>
                {aucuneDonnee ? '—' : s.val}
              </div>
            </div>
          ))}
        </div>

        {aucuneDonnee ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.5rem' }}>Aucune capture enregistrée</p>
            <p style={{ fontSize: '0.88rem' }}>Commencez par enregistrer des captures dans la page Suivi.</p>
          </div>
        ) : (
          <>
            {/* ── Onglets graphiques ── */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {[
                { id: 'espece', label: 'Répartition des espèces' },
                { id: 'zone',   label: 'Poids par zone' },
                { id: 'mois',   label: 'Évolution mensuelle' },
              ].map(o => (
                <button key={o.id} onClick={() => setOnglet(o.id)} style={{
                  padding: '0.5rem 1.1rem', borderRadius: 50, border: '1.5px solid',
                  borderColor: onglet === o.id ? 'var(--primary)' : 'var(--border)',
                  background:  onglet === o.id ? 'var(--primary)' : 'white',
                  color:       onglet === o.id ? 'white' : 'var(--text-body)',
                  fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                }}>
                  {o.label}
                </button>
              ))}
            </div>

            {/* ── Graphique espèces — Camembert ── */}
            {onglet === 'espece' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card">
                  <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: '1rem', fontSize: '0.95rem' }}>
                    Répartition par espèce (poids)
                  </h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={data.parEspece}
                        dataKey="poids"
                        nameKey="nom"
                        cx="50%" cy="50%"
                        outerRadius={110}
                        labelLine={false}
                        label={LabelCamembert}
                      >
                        {data.parEspece.map((_, i) => (
                          <Cell key={i} fill={COULEURS[i % COULEURS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<TooltipCustom />} formatter={(v) => [`${v} kg`, 'Poids']} />
                      <Legend formatter={(v) => <span style={{ fontSize: '0.78rem' }}>{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Tableau espèces */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>
                    <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.95rem' }}>Détail par espèce</h3>
                  </div>
                  <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                    {data.parEspece.map((e, i) => (
                      <div key={e.nom} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', borderBottom: '1px solid #F9FAFB' }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: COULEURS[i % COULEURS.length], flexShrink: 0 }} />
                        <span style={{ flex: 1, fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-dark)' }}>{e.nom}</span>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{e.poids} kg</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--teal)', fontWeight: 600 }}>{formatAr(e.revenus)} Ar</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Graphique zones — Barres ── */}
            {onglet === 'zone' && (
              <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                  Poids total capturé par zone (kg)
                </h3>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={data.parZone} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis
                      dataKey="zone"
                      tick={{ fontSize: 11, fill: '#6B7280' }}
                      angle={-35}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} unit=" kg" />
                    <Tooltip content={<TooltipCustom />} formatter={(v) => [`${v} kg`, 'Poids']} />
                    <Bar dataKey="poids" name="Poids" radius={[6, 6, 0, 0]}>
                      {data.parZone.map((_, i) => (
                        <Cell key={i} fill={COULEURS[i % COULEURS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>

                {/* Stats zones en dessous */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem', marginTop: '1.5rem' }}>
                  {data.parZone.map((z, i) => (
                    <div key={z.zone} style={{ background: '#F8FAFC', borderRadius: 10, padding: '0.75rem', borderLeft: `3px solid ${COULEURS[i % COULEURS.length]}` }}>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-dark)', marginBottom: '0.2rem' }}>{z.zone}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{z.sorties} sortie(s) • {z.poids} kg</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Graphique mensuel — Courbe + Aires ── */}
            {onglet === 'mois' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>

                {/* Courbe poids */}
                <div className="card">
                  <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                    Évolution du poids capturé (kg/mois)
                  </h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={data.parMois} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <defs>
                        <linearGradient id="gradPoids" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#1A56DB" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#1A56DB" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="mois" tick={{ fontSize: 11, fill: '#6B7280' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} unit=" kg" />
                      <Tooltip content={<TooltipCustom />} formatter={(v) => [`${v} kg`, 'Poids']} />
                      <Area type="monotone" dataKey="poids" name="Poids" stroke="#1A56DB" strokeWidth={2.5} fill="url(#gradPoids)" dot={{ fill: '#1A56DB', r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Barres sorties + courbe revenus */}
                <div className="card">
                  <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                    Sorties en mer par mois
                  </h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={data.parMois} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="mois" tick={{ fontSize: 11, fill: '#6B7280' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} />
                      <Tooltip content={<TooltipCustom />} formatter={(v) => [v, 'Sorties']} />
                      <Bar dataKey="sorties" name="Sorties" fill="#0E9F6E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Tableau mensuel */}
                <div className="table-wrapper">
                  <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>
                    <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.95rem' }}>Récapitulatif mensuel</h3>
                  </div>
                  <table>
                    <thead>
                      <tr>
                        <th>Mois</th>
                        <th>Sorties</th>
                        <th>Poids (kg)</th>
                        <th>Quantité</th>
                        <th>Revenus estimés</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...data.parMois].reverse().map((m, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, textTransform: 'capitalize' }}>{m.mois}</td>
                          <td>{m.sorties}</td>
                          <td>{m.poids} kg</td>
                          <td>{m.quantite} pcs</td>
                          <td style={{ color: 'var(--teal)', fontWeight: 700 }}>{m.revenus.toLocaleString('fr-FR')} Ar</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
