export class MinHeap {
  constructor() {
    this.heap = [];
  }
 
  size() { return this.heap.length; }
  isEmpty() { return this.heap.length === 0; }
 
  // Retourne l'indice du parent
  _parent(i) { return Math.floor((i - 1) / 2); }
  _left(i)   { return 2 * i + 1; }
  _right(i)  { return 2 * i + 2; }
 
  _swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }
 
  // Remontée après insertion — O(log n)
  _bubbleUp(i) {
    while (i > 0) {
      const p = this._parent(i);
      if (this.heap[p].dist > this.heap[i].dist) {
        this._swap(p, i);
        i = p;
      } else break;
    }
  }
 
  // Descente après extraction — O(log n)
  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = this._left(i);
      const r = this._right(i);
      if (l < n && this.heap[l].dist < this.heap[smallest].dist) smallest = l;
      if (r < n && this.heap[r].dist < this.heap[smallest].dist) smallest = r;
      if (smallest !== i) { this._swap(i, smallest); i = smallest; }
      else break;
    }
  }
 
  // Insérer un noeud {id, dist} — O(log n)
  insert(node) {
    this.heap.push(node);
    this._bubbleUp(this.heap.length - 1);
  }
 
  // Extraire le minimum — O(log n)
  extractMin() {
    if (this.isEmpty()) return null;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (!this.isEmpty()) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return min;
  }
}
 
// ─────────────────────────────────────────
// STRUCTURE 2 : Graphe orienté pondéré (liste d'adjacence)
// Modélise le réseau maritime de Madagascar
// Complexité mémoire : O(V + E)
// ─────────────────────────────────────────
export class GrapheMaritime {
  constructor() {
    // Map<nodeId, [{to, dist_km, carburant_L, duree_min}]>
    this.adjacence = new Map();
    this.noeuds    = new Map(); // id → {nom, lat, lng, type}
  }
 
  ajouterNoeud(id, info) {
    this.noeuds.set(id, info);
    if (!this.adjacence.has(id)) this.adjacence.set(id, []);
  }
 
  // Ajoute une arête bidirectionnelle (route maritime)
  ajouterRoute(idA, idB, dist_km, carburant_L, duree_min) {
    if (!this.adjacence.has(idA)) this.adjacence.set(idA, []);
    if (!this.adjacence.has(idB)) this.adjacence.set(idB, []);
    this.adjacence.get(idA).push({ to: idB, dist_km, carburant_L, duree_min });
    this.adjacence.get(idB).push({ to: idA, dist_km, carburant_L, duree_min });
  }
 
  getVoisins(id) { return this.adjacence.get(id) || []; }
  getNoeud(id)   { return this.noeuds.get(id); }
  getTousNoeuds(){ return [...this.noeuds.keys()]; }
 
  // ─────────────────────────────────────────
  // ALGORITHME 1 : Dijkstra avec Min-Heap
  // Complexité : O((V + E) log V)
  // Critère : dist_km (ou carburant selon mode)
  // ─────────────────────────────────────────
  dijkstra(source, destination, critere = 'dist_km') {
    const debut = performance.now();
    const dist  = new Map();
    const prev  = new Map();
    const visite = new Set();
    const heap  = new MinHeap();
 
    // Initialisation : toutes distances à +∞
    for (const id of this.noeuds.keys()) {
      dist.set(id, Infinity);
      prev.set(id, null);
    }
    dist.set(source, 0);
    heap.insert({ id: source, dist: 0 });
 
    let iterations = 0;
 
    while (!heap.isEmpty()) {
      const { id: u, dist: dU } = heap.extractMin();
      if (visite.has(u)) continue;
      visite.add(u);
      iterations++;
 
      if (u === destination) break; // Destination atteinte
 
      for (const voisin of this.getVoisins(u)) {
        const poids = voisin[critere];
        const newDist = dU + poids;
        if (newDist < dist.get(voisin.to)) {
          dist.set(voisin.to, newDist);
          prev.set(voisin.to, u);
          heap.insert({ id: voisin.to, dist: newDist });
        }
      }
    }
 
    const duree = performance.now() - debut;
    return this._reconstruireChemin(prev, source, destination, dist, critere, duree, iterations, 'dijkstra');
  }
 
  // ─────────────────────────────────────────
  // BASELINE naïve : Dijkstra sans Min-Heap (O(V²))
  // Utilisé comme comparaison pour démontrer l'optimisation
  // ─────────────────────────────────────────
  dijkstraBaseline(source, destination, critere = 'dist_km') {
    const debut = performance.now();
    const dist  = new Map();
    const prev  = new Map();
    const visite = new Set();
 
    for (const id of this.noeuds.keys()) {
      dist.set(id, Infinity);
      prev.set(id, null);
    }
    dist.set(source, 0);
 
    let iterations = 0;
 
    for (let i = 0; i < this.noeuds.size; i++) {
      // Trouver le noeud non visité de distance minimale — O(V) à chaque itération
      let u = null;
      for (const [id] of this.noeuds) {
        if (!visite.has(id) && (u === null || dist.get(id) < dist.get(u))) u = id;
      }
      if (u === null || dist.get(u) === Infinity) break;
      visite.add(u);
      iterations++;
      if (u === destination) break;
 
      for (const voisin of this.getVoisins(u)) {
        const newDist = dist.get(u) + voisin[critere];
        if (newDist < dist.get(voisin.to)) {
          dist.set(voisin.to, newDist);
          prev.set(voisin.to, u);
        }
      }
    }
 
    const duree = performance.now() - debut;
    return this._reconstruireChemin(prev, source, destination, dist, critere, duree, iterations, 'baseline');
  }
 
  _reconstruireChemin(prev, source, destination, dist, critere, duree, iterations, methode) {
    const chemin = [];
    let courant = destination;
    while (courant !== null) {
      chemin.unshift(courant);
      courant = prev.get(courant);
    }
    const valide = chemin[0] === source;
 
    // Calculer les totaux sur le chemin reconstruit
    let totalDist = 0, totalCarburant = 0, totalDuree = 0;
    for (let i = 0; i < chemin.length - 1; i++) {
      const voisins = this.getVoisins(chemin[i]);
      const arete = voisins.find(v => v.to === chemin[i + 1]);
      if (arete) {
        totalDist      += arete.dist_km;
        totalCarburant += arete.carburant_L;
        totalDuree     += arete.duree_min;
      }
    }
 
    return {
      methode,
      chemin: valide ? chemin : [],
      noeuds: chemin.map(id => this.getNoeud(id)?.nom || id),
      coutTotal: dist.get(destination),
      dist_km: totalDist,
      carburant_L: totalCarburant,
      duree_min: totalDuree,
      iterations,
      tempsMs: parseFloat(duree.toFixed(4)),
      valide,
    };
  }
 
  // Comparaison Dijkstra vs Baseline
  comparer(source, destination, critere = 'dist_km') {
    const optimise  = this.dijkstra(source, destination, critere);
    const baseline  = this.dijkstraBaseline(source, destination, critere);
    const gainRatio = baseline.tempsMs > 0
      ? ((baseline.tempsMs - optimise.tempsMs) / baseline.tempsMs * 100).toFixed(1)
      : 0;
    return { optimise, baseline, gainTemps: gainRatio + '%' };
  }
}
 
// ─────────────────────────────────────────
// Données du réseau maritime Madagascar
// ─────────────────────────────────────────
export function creerReseauMadagascar() {
  const g = new GrapheMaritime();
 
  // Noeuds : ports et zones de pêche
  const noeuds = [
    { id: 'MJN', nom: 'Port de Mahajanga',    lat: -15.72, lng: 46.32, type: 'port' },
    { id: 'TLE', nom: 'Port de Toliara',       lat: -23.35, lng: 43.67, type: 'port' },
    { id: 'NSB', nom: 'Nosy Be',               lat: -13.33, lng: 48.28, type: 'port' },
    { id: 'TMT', nom: 'Tamatave',              lat: -18.16, lng: 49.38, type: 'port' },
    { id: 'MRV', nom: 'Morondava',             lat: -20.28, lng: 44.28, type: 'port' },
    { id: 'DGS', nom: 'Diego-Suarez',          lat: -12.35, lng: 49.30, type: 'port' },
    { id: 'Z1',  nom: 'Baie de Mahajanga',     lat: -15.60, lng: 46.10, type: 'zone' },
    { id: 'Z2',  nom: 'Côte de Toliara',       lat: -23.20, lng: 43.50, type: 'zone' },
    { id: 'Z3',  nom: 'Nosy Be Est',           lat: -13.20, lng: 48.50, type: 'zone' },
    { id: 'Z4',  nom: "Baie d'Antongil",       lat: -15.50, lng: 49.95, type: 'zone' },
    { id: 'Z5',  nom: 'Côte Sainte-Marie',     lat: -17.00, lng: 49.87, type: 'zone' },
    { id: 'Z6',  nom: 'Delta du Betsiboka',    lat: -15.98, lng: 46.35, type: 'zone' },
  ];
  noeuds.forEach(n => g.ajouterNoeud(n.id, n));
 
  // Arêtes : routes maritimes (dist_km, carburant_L, duree_min)
  const routes = [
    ['MJN', 'Z1',  12,  8,  45],
    ['MJN', 'Z6',  18, 12,  60],
    ['MJN', 'NSB', 85, 55, 240],
    ['MJN', 'MRV', 120, 80, 360],
    ['TLE', 'Z2',   8,  5,  30],
    ['TLE', 'MRV',  95, 63, 285],
    ['NSB', 'Z3',  22, 15,  75],
    ['NSB', 'DGS',  60, 40, 180],
    ['TMT', 'Z4',   45, 30, 135],
    ['TMT', 'Z5',   30, 20,  90],
    ['TMT', 'DGS', 140, 93, 420],
    ['MRV', 'Z2',   75, 50, 225],
    ['DGS', 'Z3',   80, 53, 240],
    ['Z4',  'Z5',   25, 17,  75],
    ['MJN', 'TMT', 350, 233, 1050],
  ];
  routes.forEach(([a, b, d, c, t]) => g.ajouterRoute(a, b, d, c, t));
 
  return g;
}
 
// Instance singleton partagée
export const reseauMaritime = creerReseauMadagascar();
 