function construireLPS(motif) {
  const m   = motif.length;
  const lps = new Array(m).fill(0);
  let longueur = 0;
  let i = 1;
 
  while (i < m) {
    if (motif[i] === motif[longueur]) {
      longueur++;
      lps[i] = longueur;
      i++;
    } else {
      if (longueur !== 0) {
        longueur = lps[longueur - 1];
      } else {
        lps[i] = 0;
        i++;
      }
    }
  }
  return lps;
}
 
/**
 * Recherche KMP : toutes les occurrences du motif dans le texte
 * @param {string} texte  — texte source (insensible à la casse)
 * @param {string} motif  — motif recherché
 * @returns {{ positions: number[], comparaisons: number, tempsMs: number }}
 * Complexité : O(n + m)
 */
export function rechercheKMP(texte, motif) {
  const debut = performance.now();
  const t = texte.toLowerCase();
  const m = motif.toLowerCase();
  const n = t.length;
  const k = m.length;
 
  if (k === 0) return { positions: [], comparaisons: 0, tempsMs: 0 };
 
  const lps       = construireLPS(m);
  const positions = [];
  let i = 0; // index texte
  let j = 0; // index motif
  let comparaisons = 0;
 
  while (i < n) {
    comparaisons++;
    if (t[i] === m[j]) {
      i++; j++;
    }
    if (j === k) {
      positions.push(i - j);
      j = lps[j - 1];
    } else if (i < n && t[i] !== m[j]) {
      if (j !== 0) j = lps[j - 1];
      else i++;
    }
  }
 
  return {
    positions,
    trouve: positions.length > 0,
    comparaisons,
    tempsMs: parseFloat((performance.now() - debut).toFixed(4)),
  };
}
 
/**
 * Recherche naïve (baseline) : O(n·m)
 * Utilisée pour comparaison avec KMP
 */
export function rechercheNaive(texte, motif) {
  const debut = performance.now();
  const t = texte.toLowerCase();
  const m = motif.toLowerCase();
  const positions = [];
  let comparaisons = 0;
 
  for (let i = 0; i <= t.length - m.length; i++) {
    let j = 0;
    while (j < m.length) {
      comparaisons++;
      if (t[i + j] !== m[j]) break;
      j++;
    }
    if (j === m.length) positions.push(i);
  }
 
  return {
    positions,
    trouve: positions.length > 0,
    comparaisons,
    tempsMs: parseFloat((performance.now() - debut).toFixed(4)),
  };
}
 
// ─────────────────────────────────────────
// STRUCTURE 3 : Trie (arbre préfixe)
// Indexation de toutes les entrées pour autocomplétion rapide
// Complexité : insertion O(m), recherche préfixe O(m + k)
//   où m = longueur du mot, k = nombre de résultats
// ─────────────────────────────────────────
class NoeudTrie {
  constructor() {
    this.enfants  = new Map(); // char → NoeudTrie
    this.estFin   = false;
    this.entrees  = [];        // données associées à ce mot complet
  }
}
 
export class Trie {
  constructor() {
    this.racine = new NoeudTrie();
    this.taille = 0;
  }
 
  /**
   * Insère un mot avec ses données associées — O(m)
   * @param {string} mot
   * @param {object} donnee  — objet {id, titre, type, ...}
   */
  inserer(mot, donnee) {
    let noeud = this.racine;
    for (const char of mot.toLowerCase()) {
      if (!noeud.enfants.has(char)) {
        noeud.enfants.set(char, new NoeudTrie());
      }
      noeud = noeud.enfants.get(char);
    }
    noeud.estFin = true;
    noeud.entrees.push(donnee);
    this.taille++;
  }
 
  /**
   * Recherche par préfixe — O(m + k)
   * @param {string} prefixe
   * @returns {object[]} toutes les entrées commençant par le préfixe
   */
  rechercherPrefixe(prefixe) {
    let noeud = this.racine;
    for (const char of prefixe.toLowerCase()) {
      if (!noeud.enfants.has(char)) return [];
      noeud = noeud.enfants.get(char);
    }
    // Collecter tous les descendants
    return this._collecter(noeud);
  }
 
  _collecter(noeud) {
    const resultats = [];
    if (noeud.estFin) resultats.push(...noeud.entrees);
    for (const enfant of noeud.enfants.values()) {
      resultats.push(...this._collecter(enfant));
    }
    return resultats;
  }
 
  /**
   * Recherche floue : combine Trie (préfixe) + KMP (contenu)
   * pour trouver les entrées contenant le motif n'importe où
   * @param {string} motif
   * @param {object[]} toutesEntrees — liste complète pour KMP fallback
   * @returns {object[]}
   */
  rechercherFlou(motif, toutesEntrees) {
    const debut = performance.now();
 
    // Étape 1 : recherche préfixe dans le Trie (rapide)
    const parPrefixe = this.rechercherPrefixe(motif);
    const ids = new Set(parPrefixe.map(e => e.id));
 
    // Étape 2 : KMP sur toutes les entrées pour les occurrences internes
    const parKMP = toutesEntrees.filter(e => {
      if (ids.has(e.id)) return false; // déjà trouvé
      const resultat = rechercheKMP(e.titre + ' ' + (e.desc || '') + ' ' + (e.tags?.join(' ') || ''), motif);
      return resultat.trouve;
    });
 
    return {
      resultats: [...parPrefixe, ...parKMP],
      tempsMs: parseFloat((performance.now() - debut).toFixed(4)),
      viaTrie: parPrefixe.length,
      viaKMP: parKMP.length,
    };
  }
}
 
// ─────────────────────────────────────────
// STRUCTURE 4 : Table de hachage avec chaînage
// Accès O(1) amorti aux zones et espèces par ID
// ─────────────────────────────────────────
export class TableHachage {
  constructor(capacite = 64) {
    this.capacite  = capacite;
    this.buckets   = new Array(capacite).fill(null).map(() => []);
    this.nbElements = 0;
    this.collisions = 0;
  }
 
  // Fonction de hachage djb2
  _hacher(cle) {
    let hash = 5381;
    for (let i = 0; i < cle.length; i++) {
      hash = ((hash << 5) + hash) + cle.charCodeAt(i);
      hash = hash & hash; // Convertit en 32-bit int
    }
    return Math.abs(hash) % this.capacite;
  }
 
  set(cle, valeur) {
    const idx    = this._hacher(String(cle));
    const bucket = this.buckets[idx];
    const existant = bucket.find(([k]) => k === cle);
    if (existant) {
      existant[1] = valeur;
    } else {
      if (bucket.length > 0) this.collisions++;
      bucket.push([cle, valeur]);
      this.nbElements++;
    }
    // Rehashing si facteur de charge > 0.75
    if (this.nbElements / this.capacite > 0.75) this._rehash();
  }
 
  get(cle) {
    const idx    = this._hacher(String(cle));
    const bucket = this.buckets[idx];
    const trouve = bucket.find(([k]) => k === cle);
    return trouve ? trouve[1] : undefined;
  }
 
  has(cle) { return this.get(cle) !== undefined; }
 
  _rehash() {
    const anciensBuckets = this.buckets;
    this.capacite  *= 2;
    this.buckets    = new Array(this.capacite).fill(null).map(() => []);
    this.nbElements = 0;
    this.collisions = 0;
    for (const bucket of anciensBuckets) {
      for (const [k, v] of bucket) this.set(k, v);
    }
  }
 
  stats() {
    return {
      capacite: this.capacite,
      nbElements: this.nbElements,
      collisions: this.collisions,
      facteurCharge: (this.nbElements / this.capacite).toFixed(2),
    };
  }
}
 
// ─────────────────────────────────────────
// IndexSOPAC : combine Trie + TableHachage
// pour la page Recherche
// ─────────────────────────────────────────
const DONNEES_SOPAC = [
  { id: 'z1', titre: 'Baie de Mahajanga',     type: 'zone',   desc: 'Zone ouverte Boeny 1240 ha',         tags: ['Thon', 'Dorade', 'Ouverte'] },
  { id: 'z2', titre: 'Côte de Toliara',        type: 'zone',   desc: 'Zone ouverte Atsimo-Andrefana',      tags: ['Mérou', 'Langouste', 'Ouverte'] },
  { id: 'z3', titre: 'Nosy Be Est',            type: 'zone',   desc: 'Zone restreinte Diana 2100 ha',      tags: ['Marlins', 'Thon rouge', 'Restreinte'] },
  { id: 'z4', titre: "Baie d'Antongil",        type: 'zone',   desc: 'Zone protégée Analanjirofo',         tags: ['Baleine', 'Thon', 'Protégée'] },
  { id: 'z5', titre: 'Côte Sainte-Marie',      type: 'zone',   desc: 'Zone ouverte 780 ha',                tags: ['Thon', 'Mahi-mahi', 'Ouverte'] },
  { id: 'z6', titre: 'Delta du Betsiboka',     type: 'zone',   desc: 'Zone ouverte 560 ha',                tags: ['Tilapia', 'Carpe', 'Ouverte'] },
  { id: 'e1', titre: 'Thon',                   type: 'espece', desc: 'Poisson pélagique haute mer',        tags: ['Pélagique', 'Commercial'] },
  { id: 'e2', titre: 'Mérou',                  type: 'espece', desc: 'Poisson de récif zones côtières',   tags: ['Récif', 'Fond'] },
  { id: 'e3', titre: 'Langouste',              type: 'espece', desc: 'Crustacé zones rocheuses export',   tags: ['Crustacé', 'Export'] },
  { id: 'e4', titre: 'Dorade',                 type: 'espece', desc: 'Poisson côtier fonds sableux',      tags: ['Côtier', 'Commercial'] },
  { id: 'e5', titre: 'Mahi-mahi',              type: 'espece', desc: 'Poisson eau chaude tropicale',      tags: ['Pélagique', 'Tropical'] },
  { id: 'e6', titre: 'Barracuda',              type: 'espece', desc: 'Prédateur rapide zones récifales',  tags: ['Récif', 'Prédateur'] },
  { id: 't1', titre: 'Route Mahajanga Baie',   type: 'trajet', desc: '12 km 45 min 8 L carburant',        tags: ['Court', 'Facile'] },
  { id: 't2', titre: 'Route Toliara Côte',     type: 'trajet', desc: '8 km 30 min 5 L carburant',         tags: ['Court', 'Facile'] },
  { id: 't3', titre: 'Route Nosy Be Est',      type: 'trajet', desc: '22 km 75 min 15 L carburant',       tags: ['Moyen', 'Vent favorable'] },
];
 
class IndexSOPAC {
  constructor() {
    this.trie    = new Trie();
    this.hashMap = new TableHachage(128);
    this._construire();
  }
 
  _construire() {
    for (const entree of DONNEES_SOPAC) {
      // Indexer dans le Trie par titre ET par chaque tag
      this.trie.inserer(entree.titre, entree);
      for (const tag of (entree.tags || [])) {
        this.trie.inserer(tag, entree);
      }
      // Accès direct par ID via hachage
      this.hashMap.set(entree.id, entree);
    }
  }
 
  rechercher(motif) {
    if (!motif || motif.trim().length < 1) return { resultats: DONNEES_SOPAC, tempsMs: 0, viaTrie: 0, viaKMP: 0 };
    return this.trie.rechercherFlou(motif.trim(), DONNEES_SOPAC);
  }
 
  getParId(id) { return this.hashMap.get(id); }
  getToutesDonnees() { return DONNEES_SOPAC; }
  statsHachage() { return this.hashMap.stats(); }
}
 
export const indexSOPAC = new IndexSOPAC();