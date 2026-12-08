import { useState, useEffect } from 'react';

const ZONES = [
  { id:1, nom:'Baie de Mahajanga', region:'Boeny', lat:-15.72, lng:46.32, profMin:5, profMax:30, superficie:1240, statut:'Ouverte', especes:['Thon','Dorade','Capitaine','Barracuda'], description:'Zone très productive de la côte nord-ouest, riche en espèces pélagiques côtières. La baie de Mahajanga est l\'une des plus importantes pour la pêche artisanale malgache.', saison:'Octobre–Avril', coords:'-15.72, 46.32' },
  { id:2, nom:'Côte de Toliara', region:'Atsimo-Andrefana', lat:-23.35, lng:43.67, profMin:2, profMax:20, superficie:890, statut:'Ouverte', especes:['Mérou','Barracuda','Langouste','Poulpe'], description:'Zone récifale du sud-ouest réputée pour ses langoustes et ses mérous. Le récif de Toliara est classé parmi les zones coralliennes les plus riches de Madagascar.', saison:'Toute l\'année', coords:'-23.35, 43.67' },
  { id:3, nom:'Nosy Be – Est', region:'Diana', lat:-13.33, lng:48.28, profMin:10, profMax:50, superficie:2100, statut:'Restreinte', especes:['Marlins','Thon rouge','Espadon','Voilier'], description:'Zone hauturière au large de Nosy Be, fréquentée par les grands pélagiques. Réglementée pour protéger les stocks de thon rouge.', saison:'Mai–Novembre', coords:'-13.33, 48.28' },
  { id:4, nom:"Baie d'Antongil", region:'Analanjirofo', lat:-15.50, lng:49.95, profMin:5, profMax:80, superficie:3400, statut:'Protégée', especes:['Baleine à bosse','Dauphin','Thon','Crevette'], description:'Sanctuaire marin internationalement reconnu. Les baleines à bosse y viennent se reproduire de juillet à septembre. La pêche y est strictement réglementée.', saison:'Juillet–Septembre (baleines)', coords:'-15.50, 49.95' },
  { id:5, nom:'Côte Sainte-Marie', region:'Analanjirofo', lat:-17.00, lng:49.87, profMin:3, profMax:40, superficie:780, statut:'Ouverte', especes:['Thon','Mahi-mahi','Bonite','Wahoo'], description:'Île réputée pour la pêche sportive et artisanale. Les courants favorables attirent de nombreuses espèces pélagiques tout au long de l\'année.', saison:'Toute l\'année', coords:'-17.00, 49.87' },
  { id:6, nom:'Delta du Betsiboka', region:'Boeny', lat:-15.98, lng:46.35, profMin:1, profMax:12, superficie:560, statut:'Ouverte', especes:['Tilapia','Carpe','Anguille','Crevette fluviale'], description:'Zone estuarienne du fleuve Betsiboka, importante pour la pêche en eau douce et saumâtre. Très fréquentée par les pêcheurs locaux de la région Boeny.', saison:'Toute l\'année', coords:'-15.98, 46.35' },
  { id:7, nom:'Cap Saint-André', region:'Melaky', lat:-16.20, lng:44.45, profMin:10, profMax:60, superficie:1560, statut:'Ouverte', especes:['Crevette','Langouste','Mérou','Vivaneau'], description:'Zone de pêche à la crevette très productive dans le canal du Mozambique. Exploitée par les pêcheurs artisanaux et quelques pirogues motorisées.', saison:'Septembre–Février', coords:'-16.20, 44.45' },
  { id:8, nom:'Morondava', region:'Menabe', lat:-20.28, lng:44.28, profMin:5, profMax:35, superficie:920, statut:'Ouverte', especes:['Crevette','Capitaine','Requin','Murène'], description:'Importante zone de pêche à la crevette de la côte ouest. Le port de Morondava est l\'un des plus actifs pour l\'exportation de crevettes vers l\'Europe.', saison:'Juillet–Décembre', coords:'-20.28, 44.28' },
];

const STATUT_COLOR = { 
  'Ouverte':{ bg:'#ECFDF5', color:'#065F46', border:'#0E9F6E' }, 
  'Restreinte':{ bg:'#FEF3C7', color:'#92400E', border:'#F59E0B' }, 
  'Protégée':{ bg:'#FEF2F2', color:'#991B1B', border:'#EF4444' } 
};

export default function Zone() {
  const [search, setSearch] = useState('');
  const [filtre, setFiltre] = useState('Tous');
  const [selected, setSelected] = useState(null);
  const [MapView, setMapView] = useState(null);

  useEffect(() => {
    Promise.all([
      import('leaflet'),
      import('react-leaflet'),
    ]).then(([L, RL]) => {
      L.default.Icon.Default.mergeOptions({ 
        iconRetinaUrl:'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png', 
        iconUrl:'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png', 
        shadowUrl:'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png' 
      });
      setMapView(() => ({ MapContainer:RL.MapContainer, TileLayer:RL.TileLayer, Marker:RL.Marker, Popup:RL.Popup, Circle:RL.Circle }));
    }).catch(err => console.error("Erreur chargement Leaflet:", err));
  }, []);

  const filtered = ZONES.filter(z => {
    const q = search.toLowerCase();
    const matchQ = !q || z.nom.toLowerCase().includes(q) || z.region.toLowerCase().includes(q) || z.especes.some(e=>e.toLowerCase().includes(q));
    return matchQ && (filtre==='Tous' || z.statut===filtre);
  });

  const markerColor = z => ({ 'Ouverte':'#0E9F6E', 'Restreinte':'#F59E0B', 'Protégée':'#EF4444' }[z.statut] || '#1A56DB');

  return (
    <div className="page-wrapper" style={{ background:'var(--bg-page)', minHeight:'100vh' }}>
      <div style={{ background:'white', padding:'1rem 2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <div className="container" style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
          <div style={{ width:40, height:40, borderRadius:10, background:'linear-gradient(135deg,#1A56DB,#0891B2)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:'bold' }}>Z</div>
          <div>
            <h1 style={{ fontSize:'1.4rem', fontWeight:800, color:'var(--text-dark)', margin:0 }}>Zones de Pêche</h1>
            <p style={{ color:'var(--text-muted)', fontSize:'0.85rem', margin:0 }}>{ZONES.length} zones répertoriées — Données MRHP Madagascar</p>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding:'1rem 2rem 0' }}>
        {MapView ? (
          <div className="map-container" style={{ height:400, borderRadius:'var(--radius-lg)', overflow:'hidden', boxShadow:'var(--shadow-sm)' }}>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
            <MapView.MapContainer center={[-18.9, 46.9]} zoom={5} style={{ height:'100%', width:'100%' }}>
              <MapView.TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {ZONES.map(z => (
                <MapView.Circle 
                  key={z.id} 
                  center={[z.lat, z.lng]} 
                  radius={z.superficie * 30}
                  pathOptions={{ color:markerColor(z), fillColor:markerColor(z), fillOpacity:0.25, weight:2 }}
                >
                  <MapView.Popup>
                    <div style={{ minWidth:150 }}>
                      <h4 style={{ margin:'0 0 5px 0' }}>{z.nom}</h4>
                      <p style={{ margin:0, fontSize:'0.8rem' }}>Région: {z.region}</p>
                      <p style={{ margin:0, fontSize:'0.8rem' }}>Statut: {z.statut}</p>
                    </div>
                  </MapView.Popup>
                </MapView.Circle>
              ))}
            </MapView.MapContainer>
          </div>
        ) : (
          <div style={{ height:400, display:'flex', alignItems:'center', justifyContent:'center', background:'#f3f4f6', borderRadius:'var(--radius-lg)' }}>
            <p>Chargement de la carte...</p>
          </div>
        )}
        
        <div style={{ display:'flex', gap:'1.5rem', marginTop:'0.75rem', fontSize:'0.75rem', color:'var(--text-muted)' }}>
          {[['#0E9F6E','Ouverte'],['#F59E0B','Restreinte'],['#EF4444','Protégée']].map(([c,l])=>(
            <div key={l} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <div style={{ width:10, height:10, borderRadius:'50%', background:c }} />{l}
            </div>
          ))}
        </div>
      </div>

      <div className="container" style={{ padding:'1.5rem 2rem 0' }}>
        <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'center' }}>
          <input 
            className="form-control" 
            placeholder="Rechercher une zone, région ou espèce..." 
            value={search} 
            onChange={e=>setSearch(e.target.value)} 
            style={{ maxWidth:360 }} 
          />
          <div style={{ display:'flex', gap:'0.5rem' }}>
            {['Tous','Ouverte','Restreinte','Protégée'].map(f=>(
              <button 
                key={f} 
                onClick={()=>setFiltre(f)} 
                style={{ 
                  padding:'0.4rem 1rem', 
                  borderRadius:50, 
                  border:'1px solid', 
                  borderColor:filtre===f?'var(--primary)':'var(--border)', 
                  background:filtre===f?'var(--primary)':'white', 
                  color:filtre===f?'white':'var(--text-body)', 
                  fontSize:'0.8rem', 
                  cursor:'pointer' 
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grille des Zones */}
      <div className="container" style={{ padding:'1.5rem 2rem 2rem' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'1.25rem' }}>
          {filtered.map(z => (
            <div key={z.id} className="card" onClick={()=>setSelected(z)} style={{ cursor:'pointer', borderLeft:`4px solid ${STATUT_COLOR[z.statut]?.border}` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.5rem' }}>
                <h3 style={{ fontWeight:700, color:'var(--text-dark)', fontSize:'0.95rem', margin:0 }}>{z.nom}</h3>
                <span style={{ background:STATUT_COLOR[z.statut]?.bg, color:STATUT_COLOR[z.statut]?.color, padding:'2px 8px', borderRadius:50, fontSize:'0.7rem', fontWeight:600 }}>{z.statut}</span>
              </div>
              <p style={{ color:'var(--text-muted)', fontSize:'0.8rem', marginBottom:'0.5rem' }}>{z.region} - {z.superficie} ha</p>
              <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap' }}>
                {z.especes.slice(0, 3).map(e=><span key={e} className="badge badge-blue" style={{ fontSize:'0.65rem' }}>{e}</span>)}
                {z.especes.length > 3 && <span style={{fontSize:'0.65rem', color:'var(--text-muted)'}}>+{z.especes.length - 3}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de détails */}
      {selected && (
        <div onClick={()=>setSelected(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000, padding:'1rem' }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:'white', borderRadius:'var(--radius-xl)', padding:'2rem', maxWidth:500, width:'100%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'1rem' }}>
              <h2 style={{ fontWeight:800, color:'var(--text-dark)', fontSize:'1.2rem', margin:0 }}>{selected.nom}</h2>
              <button onClick={()=>setSelected(null)} style={{ background:'#F3F4F6', border:'none', borderRadius:8, cursor:'pointer', padding:'5px 10px' }}>Fermer</button>
            </div>
            <p style={{ color:'var(--text-body)', fontSize:'0.85rem', lineHeight:1.6, marginBottom:'1rem' }}>{selected.description}</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
              {[['Région',selected.region],['Superficie',`${selected.superficie} ha`],['Saison',selected.saison],['Statut',selected.statut]].map(([k,v])=>(
                <div key={k} style={{ background:'#F8FAFC', padding:'0.6rem', borderRadius:8 }}>
                  <div style={{ fontSize:'0.65rem', color:'var(--text-muted)' }}>{k}</div>
                  <div style={{ fontWeight:600, color:'var(--text-dark)', fontSize:'0.8rem' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}