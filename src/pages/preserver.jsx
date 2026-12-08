import React from 'react';
import { Link } from 'react-router-dom';

export default function Preserver() {
  const legislations = [
    { espece: "Crevettes", dates: "1er déc. - 28 fév.", lieu: "Zone Boeny / Diana", icone: "🦐" },
    { espece: "Crabes de mangrove", dates: "1er sept. - 31 oct.", lieu: "Toutes les côtes", icone: "🦀" },
    { espece: "Langoustes", dates: "1er janv. - 31 mars", lieu: "Sud (Fort-Dauphin)", icone: "🦞" }
  ];

  return (
    <div className="container" style={{ padding: '2rem 0', animation: 'fadeIn 0.5s' }}>
      <Link to="/" className="btn-back">← Retour</Link>

      <h1 style={{ color: 'var(--teal)', margin: '1.5rem 0' }}>🌿 Préserver les Ressources</h1>

      <div className="card" style={{ background: 'var(--ocean-deep)', color: 'white', marginBottom: '2rem' }}>
        <h3>Pourquoi protéger ?</h3>
        <p style={{ opacity: 0.9 }}>
          La surpêche menace 40% des espèces marines de Madagascar. SOPAC aide les pêcheurs à déclarer leurs prises 
          pour mieux gérer les stocks et éviter l'épuisement de l'Océan Indien.
        </p>
      </div>

      <h3>Calendrier des Fermetures Officielles</h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        Il est interdit de capturer ou de vendre ces espèces durant ces périodes :
      </p>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Espèce</th>
              <th>Période d'interdiction</th>
              <th>Zone concernée</th>
            </tr>
          </thead>
          <tbody>
            {legislations.map((item, index) => (
              <tr key={index}>
                <td style={{ fontWeight: 700 }}>{item.icone} {item.espece}</td>
                <td style={{ color: '#E11D48', fontWeight: 600 }}>{item.dates}</td>
                <td>{item.lieu}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: '2rem', borderLeft: '6px solid var(--teal)' }}>
        <h4>🌱 Gestes Éco-Pêche</h4>
        <ul style={{ marginTop: '0.5rem' }}>
          <li>Relâcher les juvéniles (trop petits).</li>
          <li>Ne pas ramasser les femelles portant des œufs.</li>
          <li>Éviter les filets à mailles trop fines.</li>
        </ul>
      </div>
    </div>
  );
}