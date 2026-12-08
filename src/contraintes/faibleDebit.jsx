import { useState, useEffect, useRef } from 'react';
import { offlineManager } from './offline.js';

export function useStatutReseau() {
  const [statut, setStatut] = useState({
    enligne:     typeof navigator !== 'undefined' ? navigator.onLine : true,
    qualite:     'inconnu',
    debit:       null,
    queueSize:   0,
  });

  useEffect(() => {
    const detecterQualite = () => {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn) {
        const debit = conn.downlink; 
        let qualite = 'bonne';
        if (debit < 0.5)  qualite = 'très faible';
        else if (debit < 2) qualite = 'faible';
        else if (debit < 10) qualite = 'moyenne';
        return { qualite, debit };
      }
      return { qualite: 'inconnu', debit: null };
    };

    const maj = () => {
      const s = offlineManager.statut();
      setStatut({
        enligne:   s.enligne,
        queueSize: s.queueSize,
        ...detecterQualite(),
      });
    };

    const unsubscribe = offlineManager.onChangement(maj);
    maj(); // état initial

    return unsubscribe;
  }, []);

  return statut;
}


export function LazyImage({ src, alt, style = {}, className = '', objectPosition = 'center' }) {
  const [chargee, setChargee]  = useState(false);
  const [erreur, setErreur]    = useState(false);
  const [visible, setVisible]  = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { rootMargin: '100px' } 
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', overflow: 'hidden', ...style }}>
      {!chargee && !erreur && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BAE6FD 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {visible ? (
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="18" stroke="#93C5FD" strokeWidth="2"/>
              <path d="M8 28 Q14 18 20 22 Q26 26 32 18" stroke="#3B82F6" strokeWidth="2" fill="none"/>
              <circle cx="28" cy="12" r="4" fill="#FDE68A"/>
              <animateTransform attributeName="transform" attributeType="XML" type="rotate" from="0 20 20" to="360 20 20" dur="2s" repeatCount="indefinite"/>
            </svg>
          ) : (
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="#DBEAFE"/>
              <path d="M6 22 L12 14 L18 18 L24 10 L30 16" stroke="#93C5FD" strokeWidth="2" fill="none"/>
            </svg>
          )}
        </div>
      )}

      {visible && !erreur && (
        <img
          src={src}
          alt={alt}
          className={className}
          onLoad={() => setChargee(true)}
          onError={() => setErreur(true)}
          style={{
            width: '100%', height: '100%',
            objectFit: 'cover',
            objectPosition,
            display: 'block',
            opacity: chargee ? 1 : 0,
            transition: 'opacity 0.4s ease',
          }}
        />
      )}

      {erreur && (
        <div style={{
          position: 'absolute', inset: 0,
          background: '#F1F5F9',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#94A3B8', fontSize: '0.8rem', flexDirection: 'column', gap: 8,
        }}>
          <span style={{ fontSize: '2rem' }}>🖼️</span>
          <span>Image non disponible</span>
        </div>
      )}
    </div>
  );
}

export function BandeauReseau({ langue = 'fr' }) {
  const reseau = useStatutReseau();
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [couleur, setCouleur] = useState('#F59E0B');

  useEffect(() => {
    if (!reseau.enligne) {
      setMessage(langue === 'mg' ? '📡 Tsy misy tambajotra — mode offline' : '📡 Hors ligne — données en cache');
      setCouleur('#DC2626');
      setVisible(true);
    } else if (reseau.queueSize > 0) {
      setMessage(langue === 'mg'
        ? `🔄 Synchronisation — ${reseau.queueSize} hetsika miandry`
        : `🔄 Synchronisation — ${reseau.queueSize} opération(s) en attente`);
      setCouleur('#F59E0B');
      setVisible(true);
      setTimeout(() => setVisible(false), 4000);
    } else if (reseau.qualite === 'très faible') {
      setMessage(langue === 'mg' ? '⚠️ Tambajotran\'osa — hihafatra fotoana lava' : '⚠️ Débit très faible — chargement ralenti');
      setCouleur('#F59E0B');
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [reseau, langue]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed', top: 'var(--nav-h)', left: 0, right: 0,
      zIndex: 999,
      background: couleur,
      color: 'white',
      padding: '0.5rem 1rem',
      textAlign: 'center',
      fontSize: '0.82rem',
      fontWeight: 500,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '1rem',
    }}>
      {message}
      <button onClick={() => setVisible(false)} style={{
        background: 'rgba(255,255,255,0.25)', border: 'none',
        borderRadius: 4, padding: '2px 8px', color: 'white',
        cursor: 'pointer', fontSize: '0.75rem',
      }}>✕</button>
    </div>
  );
}
