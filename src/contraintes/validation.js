export function distanceLevenshtein(a, b) {
  const na = a.length;
  const nb = b.length;

  // Matrice de programmation dynamique
  const dp = Array.from({ length: na + 1 }, (_, i) =>
    Array.from({ length: nb + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= na; i++) {
    for (let j = 1; j <= nb; j++) {
      if (a[i - 1].toLowerCase() === b[j - 1].toLowerCase()) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],     // suppression
          dp[i][j - 1],     // insertion
          dp[i - 1][j - 1]  // substitution
        );
      }
    }
  }
  return dp[na][nb];
}

const ESPECES_REFERENCE = [
  'Thon', 'Dorade', 'Capitaine', 'Mérou', 'Barracuda',
  'Langouste', 'Crevette', 'Marlins', 'Espadon', 'Tilapia',
  'Mahi-mahi', 'Sole', 'Daurade', 'Sardine', 'Anchois',
];

/**
 * Corriger une espèce mal orthographiée via Levenshtein
 * @param {string} saisie
 * @returns {{ corrigee: string, confiance: number, modifie: boolean }}
 */
export function corrigerEspece(saisie) {
  if (!saisie) return { corrigee: '', confiance: 0, modifie: false };

  // Correspondance exacte (insensible casse)
  const exacte = ESPECES_REFERENCE.find(e => e.toLowerCase() === saisie.toLowerCase());
  if (exacte) return { corrigee: exacte, confiance: 1.0, modifie: exacte !== saisie };

  // Recherche du plus proche par Levenshtein
  let meilleure = null;
  let minDist   = Infinity;

  for (const ref of ESPECES_REFERENCE) {
    const dist = distanceLevenshtein(saisie, ref);
    if (dist < minDist) {
      minDist   = dist;
      meilleure = ref;
    }
  }

  // Seuil : accepter seulement si distance ≤ 3 (tolérance orthographe)
  const maxLen  = Math.max(saisie.length, meilleure?.length || 1);
  const confiance = Math.max(0, 1 - minDist / maxLen);
  const acceptable = minDist <= 3;

  return {
    corrigee:  acceptable ? meilleure : saisie,
    confiance: parseFloat(confiance.toFixed(2)),
    modifie:   acceptable && meilleure !== saisie,
    distance:  minDist,
  };
}

// ─────────────────────────────────────────
// ALGORITHME : Z-score pour anomalies
// Détecte les valeurs aberrantes (outliers)
// Complexité : O(n)
// ─────────────────────────────────────────

/**
 * Calculer la moyenne et l'écart-type d'un tableau
 */
function stats(valeurs) {
  const n    = valeurs.length;
  if (n === 0) return { moy: 0, std: 0 };
  const moy  = valeurs.reduce((s, v) => s + v, 0) / n;
  const std  = Math.sqrt(valeurs.reduce((s, v) => s + (v - moy) ** 2, 0) / n);
  return { moy, std };
}

/**
 * Détecter les captures aberrantes par Z-score
 * |z| > 3 → valeur aberrante (règle 3-sigma)
 * @param {object[]} captures — liste de captures
 * @param {string}   champ    — 'poids' | 'quantite' | 'prix'
 * @returns {object[]} captures annotées avec { _zscore, _aberrant }
 */
export function detecterAberrantes(captures, champ = 'poids') {
  const valeurs = captures.map(c => c[champ] || 0).filter(v => v > 0);
  const { moy, std } = stats(valeurs);

  return captures.map(c => {
    const v = c[champ] || 0;
    const z = std > 0 ? Math.abs((v - moy) / std) : 0;
    return {
      ...c,
      _zscore:   parseFloat(z.toFixed(2)),
      _aberrant: z > 3,
      _suspect:  z > 2 && z <= 3,
    };
  });
}

// ─────────────────────────────────────────
// ALGORITHME : Déduplication par hachage
// Complexité : O(n)
// ─────────────────────────────────────────

/**
 * Générer une empreinte unique d'une capture
 * pour détecter les doublons de saisie
 */
function empreinte(capture) {
  return `${capture.espece?.toLowerCase()}_${capture.date}_${capture.zone?.toLowerCase()}_${capture.quantite}`;
}

/**
 * Supprimer les doublons d'un tableau de captures
 * @param {object[]} captures
 * @returns {{ uniques: object[], doublons: object[] }}
 */
export function dedupliquer(captures) {
  const vus    = new Set();
  const uniques = [];
  const doublons = [];

  for (const c of captures) {
    const cle = empreinte(c);
    if (vus.has(cle)) {
      doublons.push(c);
    } else {
      vus.add(cle);
      uniques.push(c);
    }
  }

  return { uniques, doublons };
}

// ─────────────────────────────────────────
// PIPELINE COMPLET de validation/nettoyage
// ─────────────────────────────────────────

const POIDS_MAX_KG  = 500;   // impossible pour 1 sortie artisanale
const POIDS_MIN_KG  = 0.1;
const QTE_MAX       = 5000;

/**
 * Valider et nettoyer une capture individuelle
 * @param {object} capture
 * @returns {{ valide: boolean, capture: object, erreurs: string[], corrections: string[] }}
 */
export function validerCapture(capture) {
  const erreurs     = [];
  const corrections = [];
  let c = { ...capture };

  // 1. Champs obligatoires
  if (!c.espece)    erreurs.push('Espèce manquante');
  if (!c.zone)      erreurs.push('Zone manquante');
  if (!c.quantite)  erreurs.push('Quantité manquante');

  // 2. Correction orthographique espèce (Levenshtein)
  if (c.espece) {
    const corr = corrigerEspece(c.espece);
    if (corr.modifie) {
      corrections.push(`Espèce corrigée : "${c.espece}" → "${corr.corrigee}" (confiance: ${Math.round(corr.confiance * 100)}%)`);
      c.espece = corr.corrigee;
    }
    if (corr.confiance < 0.5) {
      erreurs.push(`Espèce inconnue : "${c.espece}" (aucune correspondance fiable)`);
    }
  }

  // 3. Validation poids
  if (c.poids !== undefined && c.poids !== '') {
    const p = parseFloat(c.poids);
    if (isNaN(p) || p < 0) {
      erreurs.push('Poids invalide (négatif ou non numérique)');
      c.poids = null;
    } else if (p > POIDS_MAX_KG) {
      erreurs.push(`Poids aberrant : ${p} kg > max ${POIDS_MAX_KG} kg`);
      c._aberrant_poids = true;
    } else if (p < POIDS_MIN_KG && p > 0) {
      corrections.push(`Poids très faible : ${p} kg — vérifier l'unité`);
    }
  }

  // 4. Validation quantité
  if (c.quantite) {
    const q = parseInt(c.quantite);
    if (isNaN(q) || q <= 0) {
      erreurs.push('Quantité invalide');
    } else if (q > QTE_MAX) {
      erreurs.push(`Quantité aberrante : ${q} > ${QTE_MAX}`);
    }
  }

  // 5. Validation date
  if (c.date) {
    const d = new Date(c.date);
    const maintenant = new Date();
    if (isNaN(d.getTime())) {
      erreurs.push('Date invalide');
      c.date = null;
    } else if (d > maintenant) {
      corrections.push('Date future détectée — remplacée par aujourd\'hui');
      c.date = maintenant.toISOString().split('T')[0];
    } else if (d < new Date('2000-01-01')) {
      erreurs.push('Date trop ancienne (avant 2000)');
    }
  }

  // 6. Nettoyer les chaînes (trim + normalisation casse)
  if (c.zone) c.zone = c.zone.trim();
  if (c.espece) c.espece = c.espece.charAt(0).toUpperCase() + c.espece.slice(1).toLowerCase();

  return {
    valide:     erreurs.length === 0,
    capture:    c,
    erreurs,
    corrections,
    score:      Math.max(0, 100 - erreurs.length * 25),
  };
}

/**
 * Pipeline complet sur un lot de captures
 */
export function nettoyerLot(captures) {
  const debut = performance.now();

  // Passe 1 : validation individuelle
  const valides   = [];
  const invalides = [];
  const toutesCorrections = [];

  for (const c of captures) {
    const res = validerCapture(c);
    toutesCorrections.push(...res.corrections);
    if (res.valide) valides.push(res.capture);
    else invalides.push({ ...res.capture, _erreurs: res.erreurs });
  }

  // Passe 2 : déduplication O(n)
  const { uniques, doublons } = dedupliquer(valides);

  // Passe 3 : détection aberrantes par Z-score O(n)
  const annotees = detecterAberrantes(uniques, 'poids');
  const aberrantes = annotees.filter(c => c._aberrant);

  return {
    total:       captures.length,
    valides:     uniques.length,
    invalides:   invalides.length,
    doublons:    doublons.length,
    aberrantes:  aberrantes.length,
    corrections: toutesCorrections.length,
    donnees:     annotees,
    details:     { invalides, doublons, toutesCorrections },
    tempsMs:     parseFloat((performance.now() - debut).toFixed(4)),
  };
}
