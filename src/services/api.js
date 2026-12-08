const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
 
async function request(endpoint, options = {}) {
    const token = localStorage.getItem('sopac_token');
 
 
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
        ...options,
    };
 
    try {
        const res  = await fetch(`${BASE_URL}${endpoint}`, config);
        const data = await res.json();
 
        if (!res.ok) {
            throw new Error(data.message || `Erreur HTTP ${res.status}`);
        }
        return data;
    } catch (err) {
        // Contrainte Connectivité : si réseau indisponible
        if (err.name === 'TypeError' && err.message.includes('fetch')) {
            throw new Error('Serveur inaccessible — mode hors ligne actif');
        }
        throw err;
    }
}
 
const get    = (url)         => request(url, { method: 'GET' });
const post   = (url, body)   => request(url, { method: 'POST',   body: JSON.stringify(body) });
const put    = (url, body)   => request(url, { method: 'PUT',    body: JSON.stringify(body) });
const del    = (url)         => request(url, { method: 'DELETE' });
 

export const authAPI = {
    login:          (email, mot_de_passe) => post('/auth/login', { email, mot_de_passe }),
    register:       (data)               => post('/auth/register', data),
    me:             ()                   => get('/auth/me'),
    changerMotDePasse: (ancien, nouveau) => put('/auth/password', { ancien, nouveau }),
};
 
export const zonesAPI = {
    lister:     (statut)  => get(`/zones${statut ? `?statut=${statut}` : ''}`),
    detail:     (id)      => get(`/zones/${id}`),
    creer:      (data)    => post('/zones', data),
    modifier:   (id, data)=> put(`/zones/${id}`, data),
    supprimer:  (id)      => del(`/zones/${id}`),
};
 
export const capturesAPI = {
    lister:     (filtres) => {
        const params = new URLSearchParams(filtres || {}).toString();
        return get(`/captures${params ? `?${params}` : ''}`);
    },
    stats:      ()        => get('/captures/stats'),
    detail:     (id)      => get(`/captures/${id}`),
    creer:      (data)    => post('/captures', data),
    modifier:   (id, data)=> put(`/captures/${id}`, data),
    supprimer:  (id)      => del(`/captures/${id}`),
    toutes:     ()        => get('/captures/all'),   // admin
};
 
export const trajetsAPI = {
    ports:      ()        => get('/trajets/ports'),
    calculer:   (source, destination, critere) =>
                                                     post('/trajets/calculer', { source, destination, critere }),
    comparer:   (source, destination, critere) =>
                                                     post('/trajets/comparer', { source, destination, critere }),
    lister:     ()        => get('/trajets'),
    sauvegarder:(data)    => post('/trajets', data),
};
 
export const rechercheAPI = {
    chercher:   (q, type) => get(`/recherche?q=${encodeURIComponent(q)}${type ? `&type=${type}` : ''}`),
    especes:    ()        => get('/recherche/especes'),
    stats:      ()        => get('/recherche/stats'),
};
 
export const usersAPI = {
    lister:          ()           => get('/users'),
    detail:          (id)         => get(`/users/${id}`),
    changerRole:     (id, role)   => put(`/users/${id}/role`, { role }),
    changerActif:    (id, actif)  => put(`/users/${id}/actif`, { actif }),
};