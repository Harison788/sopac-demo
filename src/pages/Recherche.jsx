import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class NoeudTrie {
  constructor() { this.enfants = {}; this.estFin = false; this.donnees = []; }
}

class Trie {
  constructor() { this.racine = new NoeudTrie(); }

  inserer(mot, donnee) {
    let noeud = this.racine;
    for (const char of mot.toLowerCase()) {
      if (!noeud.enfants[char]) noeud.enfants[char] = new NoeudTrie();
      noeud = noeud.enfants[char];
    }
    noeud.estFin = true;
    if (!noeud.donnees.includes(donnee)) noeud.donnees.push(donnee);
  }

  rechercherPrefixe(prefixe) {
    let noeud = this.racine;
    for (const char of prefixe.toLowerCase()) {
      if (!noeud.enfants[char]) return [];
      noeud = noeud.enfants[char];
    }
    return this._collecter(noeud);
  }

  _collecter(noeud) {
    const res = [];
    if (noeud.estFin) res.push(...noeud.donnees);
    for (const enfant of Object.values(noeud.enfants)) res.push(...this._collecter(enfant));
    return res;
  }

  suggestions(prefixe, limit = 6) {
    const vus = new Set(); const out = [];
    for (const r of this.rechercherPrefixe(prefixe)) {
      if (!vus.has(r.titre)) { vus.add(r.titre); out.push(r.titre); if (out.length >= limit) break; }
    }
    return out;
  }
}

class HashMap {
  constructor(capacite = 128) {
    this.capacite = capacite;
    this.buckets  = new Array(capacite).fill(null).map(() => []);
  }
  _hacher(cle) {
    let hash = 5381;
    for (let i = 0; i < cle.length; i++) { hash = ((hash << 5) + hash) + cle.charCodeAt(i); hash = hash & hash; }
    return Math.abs(hash) % this.capacite;
  }
  set(cle, valeur) {
    const idx = this._hacher(String(cle)); const bucket = this.buckets[idx];
    const exist = bucket.find(([k]) => k === cle);
    if (exist) exist[1] = valeur; else bucket.push([cle, valeur]);
  }
  get(cle) {
    const idx = this._hacher(String(cle));
    const entry = this.buckets[idx].find(([k]) => k === cle);
    return entry ? entry[1] : undefined;
  }
  values() { const out = []; for (const b of this.buckets) for (const [, v] of b) out.push(v); return out; }
}

function construireIndex(items) {
  const trie = new Trie(); const hashMap = new HashMap(256);
  for (const item of items) {
    hashMap.set(`${item.type}_${item.id}`, item);
    trie.inserer(item.titre, item);
    if (item.tags) item.tags.forEach(t => { if (t) trie.inserer(t, item); });
    if (item.desc) item.desc.split(/[\s•,]+/).forEach(m => { if (m.length > 2) trie.inserer(m, item); });
  }
  return { trie, hashMap };
}

function RecentrerCarte({ lat, lng }) {
  const map = useMap();
  useEffect(() => { if (lat && lng) map.flyTo([lat, lng], 9, { duration: 1.2 }); }, [lat, lng]);
  return null;
}

const TYPE_STYLES = {
  zone:   { bg: '#EFF6FF', color: '#1A56DB', label: 'Zone' },
  espece: { bg: '#ECFDF5', color: '#065F46', label: 'Espèce' },
};
const SUGGESTIONS_POPULAIRES = ['Thon', 'Mahajanga', 'Langouste', 'Nosy Be', 'Mérou', 'Requin'];

export default function Recherche() {
  const navigate = useNavigate();

  const [query, setQuery]             = useState('');
  const [typeFiltre, setTypeFiltre]   = useState('all');
  const [results, setResults]         = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [erreur, setErreur]           = useState('');
  const [index, setIndex]             = useState(null);

  const [zoneSelectionnee, setZoneSelectionnee]   = useState(null);
  const [especesZone, setEspecesZone]             = useState([]);
  const [occurrencesEspece, setOccurrencesEspece] = useState([]);
  const [loadingOBIS, setLoadingOBIS]             = useState(false);
  const [carteCenter, setCarteCenter]             = useState([-18.8792, 47.5079]);

  const cacheOBIS = useRef(new HashMap(64));
  const inputRef = useRef(null);
  const debounce = useRef(null);

  useEffect(() => {
    const charger = async () => {
      setLoading(true);
      try {
        const res  = await fetch(`${API}/recherche`);
        const data = await res.json();
        if (data.succes) {
          setIndex(construireIndex(data.resultats));
          setResults(data.resultats);
        }
      } catch { setErreur('Impossible de contacter le serveur.'); }
      finally   { setLoading(false); }
    };
    charger();
  }, []);

  const handleQueryChange = useCallback((val) => {
    setQuery(val); setShowSuggest(false);
    if (index && val.length >= 1) { setSuggestions(index.trie.suggestions(val)); setShowSuggest(true); }
    else setSuggestions([]);

    clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      if (!val.trim()) { if (index) setResults(index.hashMap.values()); return; }
      try {
        setLoading(true);
        const params = new URLSearchParams({ q: val });
        if (typeFiltre !== 'all') params.append('type', typeFiltre);
        const res  = await fetch(`${API}/recherche?${params}`);
        const data = await res.json();
        if (data.succes) setResults(data.resultats);
      } catch { setErreur('Erreur lors de la recherche.'); }
      finally   { setLoading(false); }
    }, 300);
  }, [index, typeFiltre]);

  const selectionnerZone = async (item) => {
    setZoneSelectionnee(item);
    setOccurrencesEspece([]);
    if (item.lat && item.lng) setCarteCenter([item.lat, item.lng]);

    const cacheCle = `zone_${item.id}`;
    const cached   = cacheOBIS.current.get(cacheCle);
    if (cached) { setEspecesZone(cached); return; }

    setLoadingOBIS(true);
    try {
      const res  = await fetch(`${API}/recherche/zone/${item.id}/especes`);
      const data = await res.json();
      if (data.succes) {
        setEspecesZone(data.especes);
        cacheOBIS.current.set(cacheCle, data.especes);
      }
    } catch { setEspecesZone([]); }
    finally   { setLoadingOBIS(false); }
  };

  const selectionnerEspece = async (nomScientifique) => {
    const cacheCle = `espece_${nomScientifique}`;
    const cached   = cacheOBIS.current.get(cacheCle);
    if (cached) { setOccurrencesEspece(cached); return; }

    setLoadingOBIS(true);
    try {
      const res  = await fetch(`${API}/recherche/espece/${encodeURIComponent(nomScientifique)}/zones`);
      const data = await res.json();
      if (data.succes) {
        setOccurrencesEspece(data.occurrences);
        cacheOBIS.current.set(cacheCle, data.occurrences);
      }
    } catch { setOccurrencesEspece([]); }
    finally   { setLoadingOBIS(false); }
  };

  const resultsFiltres = typeFiltre === 'all' ? results : results.filter(r => r.type === typeFiltre);

  const choisirSuggestion = (titre) => {
    setShowSuggest(false); handleQueryChange(titre); inputRef.current?.blur();
  };

  useEffect(() => {
    const handler = (e) => {
      if (inputRef.current && !inputRef.current.parentElement.contains(e.target)) setShowSuggest(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-page)' }}>

      <div style={{ background: 'linear-gradient(135deg,#1E3A8A,#6D28D9)', padding: '3rem 2rem 3.5rem', color: 'white', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Recherche Maritime</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '2rem' }}>
            Zones maritimes et espèces marines de Madagascar — données OBIS
          </p>
          <div style={{ maxWidth: 600, margin: '0 auto', position: 'relative' }}>
            <input
              ref={inputRef}
              className="form-control"
              placeholder="Rechercher une zone ou une espèce..."
              value={query}
              onChange={e => handleQueryChange(e.target.value)}
              onFocus={() => query.length >= 1 && suggestions.length > 0 && setShowSuggest(true)}
              style={{ paddingLeft: '1.5rem', height: 52, fontSize: '1rem', borderRadius: 50, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}
            />
            {showSuggest && suggestions.length > 0 && (
              <div style={{ position: 'absolute', top: 58, left: 0, right: 0, background: 'white', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.18)', zIndex: 100, overflow: 'hidden', textAlign: 'left' }}>
                {suggestions.map((s, i) => (
                  <div key={i} onMouseDown={() => choisirSuggestion(s)}
                    style={{ padding: '0.7rem 1.25rem', cursor: 'pointer', fontSize: '0.9rem', color: '#111827', borderBottom: i < suggestions.length - 1 ? '1px solid #F9FAFB' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#EFF6FF'}
                    onMouseLeave={e => e.currentTarget.style.background = 'white'}
                  >{s}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem' }}>
        {erreur && <div className="auth-alert error" style={{ marginBottom: '1rem' }}>{erreur}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: zoneSelectionnee ? '1fr 1fr' : '1fr', gap: '2rem', alignItems: 'start' }}>

          <div>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {[['all','Tout'],['zone','Zones'],['espece','Espèces']].map(([val, label]) => (
                <button key={val} onClick={() => setTypeFiltre(val)} style={{
                  padding: '0.45rem 1.1rem', borderRadius: 50, border: '1.5px solid',
                  borderColor: typeFiltre === val ? 'var(--primary)' : 'var(--border)',
                  background:  typeFiltre === val ? 'var(--primary)' : 'white',
                  color:       typeFiltre === val ? 'white' : 'var(--text-body)',
                  fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer',
                }}>{label}</button>
              ))}
              <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {loading ? 'Recherche...' : `${resultsFiltres.length} résultat(s)${query ? ` pour "${query}"` : ''}`}
              </span>
            </div>

            {loading && results.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Chargement...</div>
            ) : resultsFiltres.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                <p style={{ fontWeight: 600 }}>Aucun résultat</p>
                <p style={{ fontSize: '0.9rem' }}>Essayez un autre terme</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {resultsFiltres.map((item, i) => {
                  const tc       = TYPE_STYLES[item.type] || TYPE_STYLES.zone;
                  const selected = zoneSelectionnee?.id === item.id && zoneSelectionnee?.type === item.type;
                  return (
                    <div key={i} className="card" style={{ cursor: 'pointer', borderLeft: selected ? `4px solid ${tc.color}` : '4px solid transparent', transition: 'border 0.2s' }}
                      onClick={() => item.type === 'zone' ? selectionnerZone(item) : selectionnerEspece(item.titre)}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 8, flexShrink: 0, background: tc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: tc.color, fontSize: '0.7rem' }}>
                          {tc.label.toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                            <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.92rem' }}>{item.titre}</h3>
                            <span style={{ background: tc.bg, color: tc.color, padding: '2px 8px', borderRadius: 50, fontSize: '0.68rem', fontWeight: 600 }}>{tc.label}</span>
                          </div>
                          {item.desc && <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.4rem', lineHeight: 1.5 }}>{item.desc}</p>}
                          {item.tags?.filter(Boolean).length > 0 && (
                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                              {item.tags.filter(Boolean).map(tag => (
                                <span key={tag} style={{ background: '#F1F5F9', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: 50, fontSize: '0.7rem' }}>{tag}</span>
                              ))}
                            </div>
                          )}
                          <div style={{ paddingTop: '0.5rem', borderTop: '1px solid #F1F5F9' }}>
                            {item.type === 'zone' && (
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={e => { e.stopPropagation(); selectionnerZone(item); }}
                                  style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: 'none', background: '#EFF6FF', color: '#1A56DB', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                                  Voir espèces disponibles
                                </button>
                                <button onClick={e => { e.stopPropagation(); navigate('/trajets', { state: { zonePreRemplie: item.titre } }); }}
                                  style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: 'none', background: '#F0FDF4', color: '#166534', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                                  Calculer un trajet
                                </button>
                              </div>
                            )}
                            {item.type === 'espece' && (
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={e => { e.stopPropagation(); selectionnerEspece(item.titre); }}
                                  style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: 'none', background: '#ECFDF5', color: '#065F46', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                                  Voir sur la carte
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!query && (
              <div style={{ marginTop: '2rem' }}>
                <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: '0.75rem', fontSize: '0.95rem' }}>Recherches populaires</h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {SUGGESTIONS_POPULAIRES.map(term => (
                    <button key={term} onClick={() => handleQueryChange(term)}
                      style={{ padding: '0.4rem 1rem', borderRadius: 50, border: '1px solid var(--border)', background: 'white', color: 'var(--text-body)', fontSize: '0.85rem', cursor: 'pointer' }}>
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {zoneSelectionnee && (
            <div style={{ position: 'sticky', top: '1rem' }}>

              <div style={{ borderRadius: 12, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', marginBottom: '1rem', height: 320 }}>
                <MapContainer center={carteCenter} zoom={7} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                  <TileLayer
                    attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <RecentrerCarte lat={carteCenter[0]} lng={carteCenter[1]} />

                  {zoneSelectionnee.lat && zoneSelectionnee.lng && (
                    <Marker position={[zoneSelectionnee.lat, zoneSelectionnee.lng]}>
                      <Popup><strong>{zoneSelectionnee.titre}</strong><br />{zoneSelectionnee.desc}</Popup>
                    </Marker>
                  )}

                  {occurrencesEspece.map((occ, i) => (
                    <CircleMarker key={i} center={[occ.lat, occ.lng]} radius={5}
                      pathOptions={{ color: '#065F46', fillColor: '#34D399', fillOpacity: 0.7 }}>
                      <Popup>{occ.date ? `Observé le ${occ.date}` : 'Observation'}{occ.corpsEau ? ` — ${occ.corpsEau}` : ''}</Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>

              <div className="card" style={{ borderTop: '4px solid #1A56DB' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '1rem' }}>
                    Espèces dans {zoneSelectionnee.titre}
                  </h3>
                  <button onClick={() => { setZoneSelectionnee(null); setEspecesZone([]); setOccurrencesEspece([]); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                    ✕
                  </button>
                </div>

                {loadingOBIS ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    Chargement depuis OBIS...
                  </div>
                ) : especesZone.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Aucune donnée OBIS pour cette zone.
                  </div>
                ) : (
                  <div style={{ maxHeight: 340, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {especesZone.map((esp, i) => (
                      <div key={i} style={{ background: '#F8FAFC', borderRadius: 8, padding: '0.75rem 1rem', cursor: 'pointer', transition: 'background 0.15s' }}
                        onClick={() => selectionnerEspece(esp.nomScientifique)}
                        onMouseEnter={e => e.currentTarget.style.background = '#ECFDF5'}
                        onMouseLeave={e => e.currentTarget.style.background = '#F8FAFC'}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-dark)', fontSize: '0.85rem' }}>
                              {esp.nomCommun || esp.nomScientifique}
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontStyle: 'italic' }}>
                              {esp.nomCommun ? esp.nomScientifique : ''}
                            </div>
                            {esp.famille && (
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: '0.15rem' }}>
                                {esp.famille}
                              </div>
                            )}
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ background: '#EFF6FF', color: '#1A56DB', padding: '2px 8px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 600 }}>
                              {esp.occurrences} obs.
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                  Source : Ocean Biodiversity Information System (OBIS)
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}