import React from 'react';
import { Link } from 'react-router-dom';

export default function PecheTraditionnelle() {
  return (
    <div className="container" style={{ padding: '2rem 0', animation: 'fadeIn 0.5s' }}>
      <Link to="/" className="btn-back">← Retour à l'accueil</Link>
      
      <header style={{ margin: '2rem 0', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--ocean-deep)', fontSize: '2.5rem' }}>La Pêche Traditionnelle</h1>
        <p style={{ color: 'var(--text-muted)' }}>Patrimoine et subsistance des côtes Malgaches</p>
      </header>

      <div className="card" style={{ marginBottom: '2rem', padding: 0, overflow: 'hidden' }}>
        <img 
          src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80" 
          alt="Pirogue Vezo" 
          style={{ width: '100%', height: '450px', objectFit: 'cover' }}
        />
        
        <div style={{ padding: '2rem' }}>
          <h2>Le Savoir-Faire des Vezo</h2>
          <p>
            Les <strong>Vezo</strong> ("nomades de la mer") dans le Sud-Ouest de Madagascar utilisent le <em>Lakana</em>, 
            une pirogue à balancier taillée dans un tronc d'arbre. Cette méthode de pêche respecte le cycle marin car elle 
            limite les captures accidentelles de masse.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <div className="card" style={{ borderTop: '5px solid var(--primary)' }}>
          <h3>Outils et Matériels</h3>
          <ul style={{ paddingLeft: '1.2rem', marginTop: '1rem' }}>
            <li style={{ marginBottom: '0.8rem' }}><strong>Harpons :</strong> Pour la chasse aux poulpes sur le récif.</li>
            <li style={{ marginBottom: '0.8rem' }}><strong>Filets en coton :</strong> Tissés à la main pour les lagunes.</li>
            <li style={{ marginBottom: '0.8rem' }}><strong>Lignes de fond :</strong> Pour capturer les mérous à plus de 50m de profondeur.</li>
          </ul>
        </div>
        
        <div className="card" style={{ borderTop: '5px solid var(--teal)' }}>
          <h3>Espèces Favorables</h3>
          <p>
            La pêche artisanale cible principalement :
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '1rem' }}>
            <span className="badge badge-teal">Thon Jaune</span>
            <span className="badge badge-teal">Carangue</span>
            <span className="badge badge-teal">Capitaine</span>
            <span className="badge badge-teal">Calamar</span>
          </div>
        </div>
      </div>
    </div>
  );
}