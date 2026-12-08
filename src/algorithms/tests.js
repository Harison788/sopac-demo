import { MinHeap, GrapheMaritime, creerReseauMadagascar, reseauMaritime } from './graphe.js';
import { rechercheKMP, rechercheNaive, Trie, TableHachage } from './recherche.js';
 
// ─────────────────────────────────────────
// Utilitaire de test
// ─────────────────────────────────────────
function assert(condition, nom, message) {
  return {
    nom,
    reussi: condition,
    message: condition ? '✅ OK' : `❌ ÉCHEC — ${message}`,
  };
}
 
function assertEqual(a, b, nom) {
  return assert(
    JSON.stringify(a) === JSON.stringify(b),
    nom,
    `Attendu ${JSON.stringify(b)}, reçu ${JSON.stringify(a)}`
  );
}
 
// ─────────────────────────────────────────
// TEST 1 : Min-Heap — insertions et extraction
// ─────────────────────────────────────────
function testMinHeap() {
  const resultats = [];
  const heap = new MinHeap();
 
  // T1.1 : Heap vide
  resultats.push(assert(heap.isEmpty(), 'T1.1 — Heap vide initialement', 'isEmpty() doit être true'));
 
  // T1.2 : Insertion et extraction du minimum
  heap.insert({ id: 'A', dist: 10 });
  heap.insert({ id: 'B', dist: 3  });
  heap.insert({ id: 'C', dist: 7  });
  heap.insert({ id: 'D', dist: 1  });
  const min = heap.extractMin();
  resultats.push(assertEqual(min.dist, 1, 'T1.2 — extractMin() retourne dist=1 (plus petit)'));
 
  // T1.3 : Ordre après extraction
  const second = heap.extractMin();
  resultats.push(assertEqual(second.dist, 3, 'T1.3 — 2e extraction retourne dist=3'));
 
  // T1.4 : Taille cohérente
  resultats.push(assertEqual(heap.size(), 2, 'T1.4 — Taille heap = 2 après 2 extractions'));
 
  // T1.5 : Extraction sur heap vide → null
  const emptyHeap = new MinHeap();
  resultats.push(assertEqual(emptyHeap.extractMin(), null, 'T1.5 — extractMin() sur heap vide = null'));
 
  return resultats;
}
 
// ─────────────────────────────────────────
// TEST 2 : Graphe maritime — structure
// ─────────────────────────────────────────
function testGraphe() {
  const resultats = [];
  const g = new GrapheMaritime();
 
  g.ajouterNoeud('A', { nom: 'Port A', lat: 0, lng: 0 });
  g.ajouterNoeud('B', { nom: 'Port B', lat: 1, lng: 1 });
  g.ajouterNoeud('C', { nom: 'Port C', lat: 2, lng: 2 });
  g.ajouterRoute('A', 'B', 10, 7, 30);
  g.ajouterRoute('B', 'C', 5,  3, 15);
 
  // T2.1 : Voisins de A
  const voisinsA = g.getVoisins('A');
  resultats.push(assert(
    voisinsA.length === 1 && voisinsA[0].to === 'B',
    'T2.1 — Voisins de A : [B]',
    `Attendu [{to:"B"}], reçu ${JSON.stringify(voisinsA)}`
  ));
 
  // T2.2 : Bidirectionnel
  const voisinsB = g.getVoisins('B');
  resultats.push(assert(
    voisinsB.length === 2,
    'T2.2 — Graphe bidirectionnel : B a 2 voisins',
    `Attendu 2, reçu ${voisinsB.length}`
  ));
 
  // T2.3 : Noeud inexistant → tableau vide
  resultats.push(assertEqual(g.getVoisins('X'), [], 'T2.3 — Noeud inexistant → []'));
 
  return resultats;
}
 
// ─────────────────────────────────────────
// TEST 3 : Dijkstra — chemin optimal
// ─────────────────────────────────────────
function testDijkstra() {
  const resultats = [];
 
  // Graphe simple : A→B(10), A→C(1), C→B(2) => optimal A→C→B(3)
  const g = new GrapheMaritime();
  ['A','B','C'].forEach(id => g.ajouterNoeud(id, { nom: id }));
  g.ajouterRoute('A', 'B', 10, 0, 0);
  g.ajouterRoute('A', 'C', 1,  0, 0);
  g.ajouterRoute('C', 'B', 2,  0, 0);
 
  const res = g.dijkstra('A', 'B', 'dist_km');
 
  // T3.1 : Chemin optimal trouvé
  resultats.push(assertEqual(res.coutTotal, 3, 'T3.1 — Dijkstra trouve coût optimal = 3 (A→C→B)'));
 
  // T3.2 : Chemin reconstruit correct
  resultats.push(assertEqual(res.chemin, ['A','C','B'], 'T3.2 — Chemin reconstruit = [A,C,B]'));
 
  // T3.3 : Source = Destination
  const same = g.dijkstra('A', 'A', 'dist_km');
  resultats.push(assertEqual(same.coutTotal, 0, 'T3.3 — Dijkstra(A,A) coût = 0'));
 
  // T3.4 : Réseau réel Madagascar — trajet existant
  const reel = reseauMaritime.dijkstra('MJN', 'Z1', 'dist_km');
  resultats.push(assert(reel.valide && reel.coutTotal <= 20, 'T3.4 — MJN→Z1 distance ≤ 20 km', `Coût=${reel.coutTotal}`));
 
  // T3.5 : Optimisé plus rapide ou égal que baseline
  const comp = reseauMaritime.comparer('MJN', 'TMT', 'dist_km');
  resultats.push(assert(
    comp.optimise.coutTotal === comp.baseline.coutTotal,
    'T3.5 — Dijkstra et baseline trouvent le même coût optimal',
    `Optimisé=${comp.optimise.coutTotal} vs Baseline=${comp.baseline.coutTotal}`
  ));
 
  return resultats;
}
 
// ─────────────────────────────────────────
// TEST 4 : KMP — recherche de chaînes
// ─────────────────────────────────────────
function testKMP() {
  const resultats = [];
 
  // T4.1 : Occurrences multiples
  const r1 = rechercheKMP('Baie de Mahajanga', 'a');
  resultats.push(assert(r1.positions.length > 0, 'T4.1 — KMP trouve "a" dans "Baie de Mahajanga"', 'Aucune occurrence trouvée'));
 
  // T4.2 : Motif absent
  const r2 = rechercheKMP('Thon rouge', 'xyz');
  resultats.push(assertEqual(r2.trouve, false, 'T4.2 — KMP retourne false pour motif absent'));
 
  // T4.3 : Insensible à la casse
  const r3 = rechercheKMP('MAHAJANGA', 'mahajanga');
  resultats.push(assert(r3.trouve, 'T4.3 — KMP insensible à la casse', 'Doit trouver malgré différence casse'));
 
  // T4.4 : KMP vs Naïf — même résultat
  const texte = 'Nosy Be Nosy Komba Nosy Mangabe';
  const motif = 'Nosy';
  const kmp   = rechercheKMP(texte, motif);
  const naif  = rechercheNaive(texte, motif);
  resultats.push(assertEqual(
    kmp.positions, naif.positions,
    'T4.4 — KMP et naïf trouvent les mêmes positions'
  ));
 
  // T4.5 : KMP utilise moins de comparaisons que naïf (pire cas)
  const pireTexte = 'aaaaaaaaaaaaaaaaaab';
  const pireMotif = 'aaab';
  const kmpPire  = rechercheKMP(pireTexte, pireMotif);
  const naifPire = rechercheNaive(pireTexte, pireMotif);
  resultats.push(assert(
    kmpPire.comparaisons <= naifPire.comparaisons,
    'T4.5 — KMP ≤ comparaisons vs naïf (pire cas)',
    `KMP=${kmpPire.comparaisons} vs Naïf=${naifPire.comparaisons}`
  ));
 
  return resultats;
}
 
// ─────────────────────────────────────────
// TEST 5 : Trie — indexation et recherche
// ─────────────────────────────────────────
function testTrie() {
  const resultats = [];
  const trie = new Trie();
 
  trie.inserer('Thon',      { id: 1, titre: 'Thon' });
  trie.inserer('Thonidae',  { id: 2, titre: 'Thonidae' });
  trie.inserer('Dorade',    { id: 3, titre: 'Dorade' });
  trie.inserer('Tilapia',   { id: 4, titre: 'Tilapia' });
 
  // T5.1 : Préfixe "Th" → Thon + Thonidae
  const r1 = trie.rechercherPrefixe('th');
  resultats.push(assert(r1.length === 2, 'T5.1 — Préfixe "th" → 2 résultats', `Reçu ${r1.length}`));
 
  // T5.2 : Préfixe exact
  const r2 = trie.rechercherPrefixe('Dorade');
  resultats.push(assert(r2.length === 1 && r2[0].id === 3, 'T5.2 — Préfixe exact "Dorade" → 1 résultat id=3', ''));
 
  // T5.3 : Préfixe inexistant
  const r3 = trie.rechercherPrefixe('Requin');
  resultats.push(assertEqual(r3.length, 0, 'T5.3 — Préfixe inexistant → []'));
 
  // T5.4 : Table de hachage — set/get
  const table = new TableHachage();
  table.set('MJN', { nom: 'Mahajanga' });
  table.set('TLE', { nom: 'Toliara' });
  resultats.push(assertEqual(table.get('MJN').nom, 'Mahajanga', 'T5.4 — TableHachage get(MJN) = Mahajanga'));
 
  // T5.5 : Collision et rehashing
  const petite = new TableHachage(4);
  for (let i = 0; i < 10; i++) petite.set(`cle${i}`, i);
  resultats.push(assert(
    petite.get('cle5') === 5,
    'T5.5 — TableHachage survit au rehashing (get après capacité doublée)',
    `Attendu 5, reçu ${petite.get('cle5')}`
  ));
 
  return resultats;
}
 
// ─────────────────────────────────────────
// TEST 6 : Benchmark Dijkstra vs Baseline
// Génère le tableau comparatif exigé
// ─────────────────────────────────────────
function benchmarkComparaison() {
  const g = creerReseauMadagascar();
  const paires = [
    ['MJN', 'Z1'], ['TLE', 'Z2'], ['NSB', 'Z3'],
    ['TMT', 'Z4'], ['MJN', 'TMT'], ['DGS', 'MRV'],
  ];
 
  return paires.map(([src, dst]) => {
    const comp = g.comparer(src, dst, 'dist_km');
    return {
      trajet: `${g.getNoeud(src)?.nom} → ${g.getNoeud(dst)?.nom}`,
      coutOptimal: comp.optimise.coutTotal,
      iterationsBaseline: comp.baseline.iterations,
      iterationsOptimise: comp.optimise.iterations,
      tempsBaseline_ms: comp.baseline.tempsMs,
      tempsOptimise_ms: comp.optimise.tempsMs,
      gainTemp: comp.gainTemps,
      cheminSteps: comp.optimise.chemin.length,
    };
  });
}
 
// ─────────────────────────────────────────
// Exécuteur principal
// ─────────────────────────────────────────
export function runAllTests() {
  const debut = performance.now();
 
  const suites = [
    { nom: 'Min-Heap',         tests: testMinHeap()  },
    { nom: 'Graphe Maritime',  tests: testGraphe()   },
    { nom: 'Dijkstra',         tests: testDijkstra() },
    { nom: 'KMP Recherche',    tests: testKMP()      },
    { nom: 'Trie + Hachage',   tests: testTrie()     },
  ];
 
  let total = 0, reussis = 0;
  for (const suite of suites) {
    for (const t of suite.tests) {
      total++;
      if (t.reussi) reussis++;
    }
  }
 
  const benchmark = benchmarkComparaison();
  const duree = parseFloat((performance.now() - debut).toFixed(2));
 
  return {
    suites,
    resume: { total, reussis, echecs: total - reussis, dureeMs: duree },
    benchmark,
  };
}