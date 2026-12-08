import { useEffect, useRef, useState } from 'react';

const zones = [
  { id: 1, nom: 'Baie de Mahajanga', lat: -15.72, lng: 46.32, statut: 'Ouverte', especes: ['Thon', 'Dorade'], superficie: '1 240 ha' },
  { id: 2, nom: 'Côte de Toliara', lat: -23.35, lng: 43.67, statut: 'Ouverte', especes: ['Mérou', 'Langouste'], superficie: '890 ha' },
  { id: 3, nom: 'Nosy Be – Est', lat: -13.33, lng: 48.28, statut: 'Restreinte', especes: ['Marlins', 'Thon rouge'], superficie: '2 100 ha' },
  { id: 4, nom: "Baie d'Antongil", lat: -15.50, lng: 49.95, statut: 'Protégée', especes: ['Baleine', 'Thon'], superficie: '3 400 ha' },
  { id: 5, nom: 'Côte Sainte-Marie', lat: -17.00, lng: 49.87, statut: 'Ouverte', especes: ['Thon', 'Mahi-mahi'], superficie: '780 ha' },
  { id: 6, nom: 'Delta du Betsiboka', lat: -15.98, lng: 46.35, statut: 'Ouverte', especes: ['Tilapia', 'Carpe'], superficie: '560 ha' },
];

const statutColor = {
  'Ouverte':    '#0E9F6E',
  'Restreinte': '#F59E0B',
  'Protégée':   '#EF4444',
};

export default function Carte() {
  const [selected, setSelected] = useState(null);
  const [filtre, setFiltre] = useState('Tous');

  const filtred = zones.filter(z => filtre === 'Tous' || z.statut === filtre);

  const mapCenterLat = -18;
  const mapCenterLng = 47;

  const project = (lat, lng) => {
    const x = (lng - 42) / (52 - 42) * 340 + 20;
    const y = (lat - (-10)) / (-27 - (-10)) * 480 + 20;
    return { x, y };
  };

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, #0C4A6E, #0369A1)', padding: '2.5rem 2rem', color: 'white' }}>
        <div className="container">
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.4rem' }}>🗺️ Carte des Zones</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem' }}>
            Vue géographique des zones de pêche à Madagascar
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-dark)', fontSize: '0.9rem' }}>Filtrer :</span>
          {['Tous', 'Ouverte', 'Restreinte', 'Protégée'].map(f => (
            <button key={f} onClick={() => setFiltre(f)} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '0.4rem 1rem', borderRadius: 50,
              border: '1.5px solid',
              borderColor: filtre === f ? 'var(--primary)' : 'var(--border)',
              background: filtre === f ? 'var(--primary)' : 'white',
              color: filtre === f ? 'white' : 'var(--text-body)',
              fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer',
            }}>
              {f !== 'Tous' && <span style={{ width: 8, height: 8, borderRadius: '50%', background: filtre === f ? 'white' : statutColor[f], display: 'inline-block' }} />}
              {f}
            </button>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '1.5rem' }}>
            {Object.entries(statutColor).map(([s, c]) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'inline-block' }} />
                {s}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 520 }}>
            <div style={{ background: '#DBEAFE', borderRadius: 'inherit', position: 'relative', overflow: 'hidden' }}>
              <svg viewBox="0 0 380 520" style={{ width: '100%', display: 'block' }}>
                <rect width="380" height="520" fill="#BFDBFE" />

                <path
                  d="M160,30 L220,25 L260,40 L280,80 L300,130 L310,190 L305,260 L290,320 L260,380 L230,430 L200,470 L175,490 L155,480 L140,440 L130,390 L125,330 L130,270 L140,210 L145,150 L150,90 Z"
                  fill="#D1FAE5"
                  stroke="#86EFAC"
                  strokeWidth="1.5"
                />

                {filtred.map(zone => {
                  const p = project(zone.lat, zone.lng);
                  const isSelected = selected?.id === zone.id;
                  return (
                    <g key={zone.id} onClick={() => setSelected(zone)} style={{ cursor: 'pointer' }}>
                      <circle cx={p.x} cy={p.y} r={isSelected ? 22 : 16}
                        fill={statutColor[zone.statut] + '30'}
                        stroke={statutColor[zone.statut] + '60'}
                        strokeWidth="1"
                      />
                      <circle cx={p.x} cy={p.y} r={isSelected ? 10 : 7}
                        fill={statutColor[zone.statut]}
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text x={p.x + 12} y={p.y + 4}
                        fontSize="9" fontWeight="600"
                        fill="#1E3A8A"
                        style={{ pointerEvents: 'none' }}
                      >
                        {zone.nom.split('–')[0].trim()}
                      </text>
                    </g>
                  );
                })}

                <g transform="translate(340, 40)">
                  <circle cx="0" cy="0" r="18" fill="white" fillOpacity="0.9" stroke="#CBD5E1" strokeWidth="1" />
                  <text x="0" y="-8" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1E3A8A">N</text>
                  <text x="0" y="13" textAnchor="middle" fontSize="7" fill="#64748B">S</text>
                  <text x="-12" y="3" textAnchor="middle" fontSize="7" fill="#64748B">O</text>
                  <text x="12" y="3" textAnchor="middle" fontSize="7" fill="#64748B">E</text>
                  <polygon points="0,-6 -3,-1 3,-1" fill="#1E3A8A" />
                </g>

                <g transform="translate(20, 490)">
                  <line x1="0" y1="0" x2="60" y2="0" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="0" y1="-4" x2="0" y2="4" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="60" y1="-4" x2="60" y2="4" stroke="#64748B" strokeWidth="1.5" />
                  <text x="30" y="-6" textAnchor="middle" fontSize="8" fill="#64748B">~200 km</text>
                </g>
              </svg>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {selected ? (
              <div className="card" style={{ borderTop: `4px solid ${statutColor[selected.statut]}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontWeight: 800, color: 'var(--text-dark)', fontSize: '1.05rem' }}>{selected.nom}</h3>
                  <button onClick={() => setSelected(null)} style={{ background: '#F3F4F6', border: 'none', borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}>✕</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
                  {[
                    ['Statut', selected.statut],
                    ['Superficie', selected.superficie],
                    ['Latitude', selected.lat],
                    ['Longitude', selected.lng],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', padding: '0.4rem 0', borderBottom: '1px solid #F3F4F6' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Espèces :</p>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {selected.especes.map(e => <span key={e} className="badge badge-blue" style={{ fontSize: '0.75rem' }}>🐠 {e}</span>)}
                  </div>
                </div>
                <button className="btn btn-blue" style={{ width: '100%', justifyContent: 'center', fontSize: '0.875rem' }}>
                  🧭 Planifier un trajet
                </button>
              </div>
            ) : (
              <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 1rem' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📍</div>
                <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>Cliquez sur un marqueur</p>
                <p style={{ fontSize: '0.8rem' }}>pour voir les détails de la zone</p>
              </div>
            )}

            <div className="card" style={{ padding: '1rem' }}>
              <h4 style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                Zones ({filtred.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {filtred.map(z => (
                  <div key={z.id} onClick={() => setSelected(z)} style={{
                    display: 'flex', alignItems: 'center', gap: '0.6rem',
                    padding: '0.5rem 0.6rem', borderRadius: 8, cursor: 'pointer',
                    background: selected?.id === z.id ? '#EFF6FF' : 'transparent',
                    transition: 'background 0.15s',
                  }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: statutColor[z.statut], flexShrink: 0 }} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-dark)', flex: 1 }}>{z.nom}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{z.superficie}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
