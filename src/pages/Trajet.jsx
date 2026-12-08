import React, { useState, useEffect } from 'react';

const PORTS = [
    { nom: "Mahajanga", lat: -15.7167, lng: 46.3167 },
    { nom: "Nosy Be", lat: -13.4000, lng: 48.2667 },
    { nom: "Antsiranana", lat: -12.2667, lng: 49.2833 },
    { nom: "Toamasina", lat: -18.1492, lng: 49.4023 },
    { nom: "Toliara", lat: -23.3540, lng: 43.6696 },
    { nom: "Fort-Dauphin", lat: -25.0333, lng: 46.9500 }
];

const ZONES = [
    { nom: "Zone A1 - Bombetoka", lat: -15.8000, lng: 46.4000 },
    { nom: "Zone B2 - Leven", lat: -12.5000, lng: 48.0000 },
    { nom: "Zone C3 - Cap d'Ambre", lat: -11.9500, lng: 49.2500 },
    { nom: "Zone Maritime Ouest", lat: -20.2833, lng: 44.2833 },
    { nom: "Zone de Pêche Sud", lat: -25.0333, lng: 44.0667 }
];

const Trajets = () => {
    const [depart, setDepart] = useState(PORTS[0]);
    const [arrivee, setArrivee] = useState(ZONES[0]);
    
    // Initialisation de l'historique depuis le stockage local pour ne rien perdre
    const [historique, setHistorique] = useState(() => {
        const sauvegardes = localStorage.getItem('sopac_historique_trajets');
        return sauvegardes ? JSON.parse(sauvegardes) : [];
    });

    useEffect(() => {
        localStorage.setItem('sopac_historique_trajets', JSON.stringify(historique));
    }, [historique]);

    const handleCalculer = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/trajets/calculer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    depart, 
                    arrivee, 
                    idUtilisateur: 8
                })
            });

            const data = await response.json();

            if (response.ok) {
                setHistorique(prev => [data, ...prev]);
            } else {
                alert(`Erreur : ${data.error}`);
            }
        } catch (error) {
            alert("Connexion au serveur impossible (Port 5000).");
        }
    };

    return (
        <div className="trajets-page-wrapper">
            <style>{`
                .trajets-page-wrapper {
                    /* On pousse tout vers le bas pour ne pas être derrière le menu fixe */
                    margin-top: 100px; 
                    padding: 20px;
                    max-width: 1600px;
                    margin-left: auto;
                    margin-right: auto;
                }

                .card {
                    background-color: #ffffff;
                    border-radius: 12px;
                    padding: 30px;
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
                    max-width: 550px;
                    margin: 0 auto 60px auto; /* 60px d'espace avec le tableau en bas */
                    border: 1px solid #e2e8f0;
                    position: relative;
                    z-index: 1; /* S'assure que la carte reste sous le menu si celui-ci a un z-index élevé */
                }

                .card h2 {
                    color: #167fc6;
                    margin-bottom: 25px;
                    text-align: center;
                    font-size: 24px;
                    font-weight: 700;
                }

                .card label {
                    display: block;
                    margin-bottom: 10px;
                    font-weight: 600;
                    color: #1e293b;
                }

                .card select {
                    width: 100%;
                    padding: 12px;
                    margin-bottom: 25px;
                    border: 2px solid #f1f5f9;
                    border-radius: 8px;
                    background-color: #f8fafc;
                    font-size: 15px;
                }

                .card button {
                    width: 100%;
                    padding: 14px;
                    background-color: #1897ec;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: bold;
                    cursor: pointer;
                    transition: transform 0.1s;
                }

                .card button:active {
                    transform: scale(0.98);
                }

                .results-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                    background: white;
                    border-radius: 10px;
                    overflow: hidden;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.05);
                }

                .results-table th {
                    background-color: #1384cf;
                    color: white;
                    padding: 18px;
                    text-align: left;
                    font-size: 14px;
                }

                .results-table td {
                    padding: 16px;
                    border-bottom: 1px solid #f1f5f9;
                    color: #475569;
                }

                .empty-msg {
                    text-align: center;
                    padding: 40px;
                    color: #94a3b8;
                    background: #fdfdfd;
                }
            `}</style>

            {/* 1. Bloc de Calcul (En haut, mais avec marge pour le menu) */}
            <div className="card">
                <h2>Calcul d'Itinéraire</h2>
                
                <label>Départ (Port)</label>
                <select value={depart.nom} onChange={e => setDepart(PORTS.find(p => p.nom === e.target.value))}>
                    {PORTS.map(p => <option key={p.nom} value={p.nom}>{p.nom}</option>)}
                </select>

                <label>Arrivée (Zone)</label>
                <select value={arrivee.nom} onChange={e => setArrivee(ZONES.find(z => z.nom === e.target.value))}>
                    {ZONES.map(z => <option key={z.nom} value={z.nom}>{z.nom}</option>)}
                </select>

                <button onClick={handleCalculer}>Calculer le trajet</button>
            </div>

            {/* 2. Tableau des Résultats (Bien séparé de la card) */}
            <table className="results-table">
                <thead>
                    <tr>
                        <th>TRAJET</th>
                        <th>DISTANCE</th>
                        <th>CARBURANT</th>
                        <th>TEMPS EST.</th>
                        <th>MÉTÉO & SÉCURITÉ</th>
                    </tr>
                </thead>
                <tbody>
                    {historique.map((h, i) => (
                        <tr key={i}>
                            <td><strong>{h.departNom}</strong> → {h.arriveeNom}</td>
                            <td>{h.distance} km</td>
                            <td>{h.carburant} L</td>
                            <td>{h.temps} h</td>
                            <td>
                                <div>{h.securite}</div>
                                <small style={{opacity: 0.7}}>{h.meteo} ({h.temp}°C)</small>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            {historique.length === 0 && (
                <div className="empty-msg">Aucun trajet enregistré.</div>
            )}
        </div>
    );
};

export default Trajets;