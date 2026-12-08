export class FenwickTree {
  /**
   * @param {number} n — taille maximale
   */
  constructor(n) {
    this.n    = n;
    this.tree = new Array(n + 1).fill(0);
  }
 
  /**
   * Ajoute delta à la position i (1-indexé) — O(log n)
   */
  update(i, delta) {
    for (; i <= this.n; i += i & (-i)) {
      this.tree[i] += delta;
    }
  }
 
  /**
   * Somme préfixe [1..i] — O(log n)
   */
  query(i) {
    let s = 0;
    for (; i > 0; i -= i & (-i)) {
      s += this.tree[i];
    }
    return s;
  }
 
  /**
   * Somme sur l'intervalle [l..r] — O(log n)
   */
  rangeQuery(l, r) {
    return this.query(r) - this.query(l - 1);
  }
 
  /**
   * Baseline naïve : somme linéaire O(n)
   * Utilisée pour comparaison
   */
  static naiveSum(tableau, l, r) {
    let s = 0;
    for (let i = l - 1; i < r; i++) s += tableau[i];
    return s;
  }
}
 
/**
 * AggregateurCaptures :
 * Indexe toutes les captures via Fenwick Tree
 * pour calculer rapidement les totaux par période
 */
export class AggregateurCaptures {
  constructor() {
    this.MAX  = 365; // max entrées par an
    this.arbrePoids    = new FenwickTree(this.MAX);
    this.arbreQuantite = new FenwickTree(this.MAX);
    this.arbreRevenus  = new FenwickTree(this.MAX);
    this.captures = []; // tableau source
    this.index    = 0;
  }
 
  /**
   * Ajoute une capture et met à jour les 3 Fenwick Trees — O(log n)
   */
  ajouterCapture(capture) {
    this.index++;
    const pos = this.index;
    this.captures.push({ ...capture, _pos: pos });
 
    this.arbrePoids.update(pos, capture.poids || 0);
    this.arbreQuantite.update(pos, capture.quantite || 0);
    this.arbreRevenus.update(pos, capture.prix || 0);
  }
 
  /**
   * Totaux sur les n dernières captures — O(log n)
   */
  totauxDernieres(n) {
    const debut = performance.now();
    const r = Math.min(this.index, n);
    const l = Math.max(1, this.index - r + 1);
 
    const result = {
      poids:    this.arbrePoids.rangeQuery(l, this.index),
      quantite: this.arbreQuantite.rangeQuery(l, this.index),
      revenus:  this.arbreRevenus.rangeQuery(l, this.index),
      tempsMs:  parseFloat((performance.now() - debut).toFixed(4)),
      methode: 'FenwickTree O(log n)',
    };
    return result;
  }
 
  /**
   * Totaux complets — O(log n) via Fenwick vs O(n) naïf
   */
  totauxComplets() {
    const debutFenwick = performance.now();
    const fenwick = {
      poids:    this.arbrePoids.query(this.index),
      quantite: this.arbreQuantite.query(this.index),
      revenus:  this.arbreRevenus.query(this.index),
      tempsMs:  parseFloat((performance.now() - debutFenwick).toFixed(4)),
    };
 
    const debutNaif = performance.now();
    const srcPoids    = this.captures.map(c => c.poids || 0);
    const srcQuantite = this.captures.map(c => c.quantite || 0);
    const srcRevenus  = this.captures.map(c => c.prix || 0);
    const naif = {
      poids:    FenwickTree.naiveSum(srcPoids,    1, this.captures.length),
      quantite: FenwickTree.naiveSum(srcQuantite, 1, this.captures.length),
      revenus:  FenwickTree.naiveSum(srcRevenus,  1, this.captures.length),
      tempsMs:  parseFloat((performance.now() - debutNaif).toFixed(4)),
    };
 
    return { fenwick, naif };
  }
 
  chargerInitial(captures) {
    captures.forEach(c => this.ajouterCapture(c));
  }
}
 
// Instance singleton partagée entre Capture.jsx et Donnee.jsx
export const aggregateur = new AggregateurCaptures();