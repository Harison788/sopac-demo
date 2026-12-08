// Couche de démonstration : reproduit les réponses de l'API SOPAC
// afin que l'application puisse tourner en ligne (GitHub Pages) sans backend.
// Les données sont réalistes et persistées dans le localStorage du navigateur.

const API_RE = /^https?:\/\/localhost:5000\/api/;
const STORE_KEY = "sopac_demo_captures";

const PRIX = {
  "Thon Jaune": 12000,
  "Thon Rouge": 18000,
  Capitaine: 8000,
  "Mérou": 15000,
  "Mérou Géant": 17000,
  Espadon: 20000,
  Marlins: 22000,
  Barracuda: 11000,
  Dorade: 9000,
  "Mahi-mahi": 10000,
  Bonite: 7000,
  Wahoo: 13000,
  "Crevette Rose": 45000,
  "Crevette Géante": 52000,
  "Crabe de Mangrove": 25000,
  Langouste: 60000,
  Poulpe: 10000,
  Calamar: 12000,
  Tilapia: 6000,
  Carpe: 5500,
  Anguille: 14000,
  Voilier: 21000,
  Vivaneau: 12500,
};

const ZONES = [
  { id: 1, nom: "Baie de Mahajanga", region: "Boeny", lat: -15.72, lng: 46.32, profMin: 5, profMax: 30, statut: "Ouverte", especes: ["Thon Jaune", "Dorade", "Capitaine", "Barracuda"], description: "Zone très productive de la côte nord-ouest, riche en espèces pélagiques côtières. L'une des plus importantes pour la pêche artisanale malgache." },
  { id: 2, nom: "Côte de Toliara", region: "Atsimo-Andrefana", lat: -23.35, lng: 43.67, profMin: 2, profMax: 20, statut: "Ouverte", especes: ["Mérou", "Barracuda", "Langouste", "Poulpe"], description: "Zone récifale du sud-ouest réputée pour ses langoustes et ses mérous. Le récif de Toliara est parmi les plus riches de Madagascar." },
  { id: 3, nom: "Nosy Be – Est", region: "Diana", lat: -13.33, lng: 48.28, profMin: 10, profMax: 50, statut: "Restreinte", especes: ["Marlins", "Thon Rouge", "Espadon", "Voilier"], description: "Zone hauturière au large de Nosy Be, fréquentée par les grands pélagiques et la pêche sportive." },
  { id: 4, nom: "Baie d'Antongil", region: "Analanjirofo", lat: -15.5, lng: 49.85, profMin: 3, profMax: 25, statut: "Ouverte", especes: ["Crevette Rose", "Capitaine", "Tilapia", "Crabe de Mangrove"], description: "Vaste baie de l'est, nurserie majeure pour les crevettes et les crabes de mangrove." },
  { id: 5, nom: "Côte Sainte-Marie", region: "Analanjirofo", lat: -17.09, lng: 49.82, profMin: 5, profMax: 40, statut: "Ouverte", especes: ["Wahoo", "Dorade", "Thon Jaune", "Espadon"], description: "Couloir migratoire des baleines et zone de pêche pélagique au large de l'île Sainte-Marie." },
  { id: 6, nom: "Delta du Betsiboka", region: "Boeny", lat: -15.95, lng: 46.35, profMin: 1, profMax: 12, statut: "Restreinte", especes: ["Crevette Géante", "Carpe", "Anguille", "Crabe de Mangrove"], description: "Estuaire vaseux à forte productivité, essentiel pour les espèces d'eau saumâtre." },
  { id: 7, nom: "Cap Saint-André", region: "Melaky", lat: -16.18, lng: 44.46, profMin: 8, profMax: 45, statut: "Ouverte", especes: ["Poulpe", "Langouste", "Vivaneau", "Mérou Géant"], description: "Fonds rocheux et récifs du canal du Mozambique, riches en invertébrés et poissons de récif." },
  { id: 8, nom: "Morondava", region: "Menabe", lat: -20.28, lng: 44.28, profMin: 2, profMax: 22, statut: "Ouverte", especes: ["Calamar", "Poulpe", "Bonite", "Barracuda"], description: "Zone côtière de l'ouest, active pour la pêche au calamar et au poulpe." },
];

const ESPECES = [
  { nomScientifique: "Thunnus albacares", nomCommun: "Thon Jaune", famille: "Scombridae", occurrences: 428 },
  { nomScientifique: "Thunnus thynnus", nomCommun: "Thon Rouge", famille: "Scombridae", occurrences: 96 },
  { nomScientifique: "Lutjanus sebae", nomCommun: "Capitaine", famille: "Lutjanidae", occurrences: 312 },
  { nomScientifique: "Epinephelus marginatus", nomCommun: "Mérou", famille: "Serranidae", occurrences: 274 },
  { nomScientifique: "Epinephelus lanceolatus", nomCommun: "Mérou Géant", famille: "Serranidae", occurrences: 88 },
  { nomScientifique: "Xiphias gladius", nomCommun: "Espadon", famille: "Xiphiidae", occurrences: 143 },
  { nomScientifique: "Makaira nigricans", nomCommun: "Marlins", famille: "Istiophoridae", occurrences: 57 },
  { nomScientifique: "Sphyraena barracuda", nomCommun: "Barracuda", famille: "Sphyraenidae", occurrences: 361 },
  { nomScientifique: "Coryphaena hippurus", nomCommun: "Dorade", famille: "Coryphaenidae", occurrences: 289 },
  { nomScientifique: "Katsuwonus pelamis", nomCommun: "Bonite", famille: "Scombridae", occurrences: 207 },
  { nomScientifique: "Acanthocybium solandri", nomCommun: "Wahoo", famille: "Scombridae", occurrences: 118 },
  { nomScientifique: "Penaeus monodon", nomCommun: "Crevette Rose", famille: "Penaeidae", occurrences: 498 },
  { nomScientifique: "Panulirus penicillatus", nomCommun: "Langouste", famille: "Palinuridae", occurrences: 176 },
  { nomScientifique: "Octopus vulgaris", nomCommun: "Poulpe", famille: "Octopodidae", occurrences: 402 },
  { nomScientifique: "Loligo vulgaris", nomCommun: "Calamar", famille: "Loliginidae", occurrences: 233 },
  { nomScientifique: "Istiophorus platypterus", nomCommun: "Voilier", famille: "Istiophoridae", occurrences: 39 },
  { nomScientifique: "Lutjanus bohar", nomCommun: "Vivaneau", famille: "Lutjanidae", occurrences: 215 },
];

const CAPTURES_DEMO = [
  { id: 1, espece_nom: "Thon Jaune", zone_nom: "Baie de Mahajanga", poids: 12.5, quantite: 8, date_peche: "2026-05-12" },
  { id: 2, espece_nom: "Langouste", zone_nom: "Côte de Toliara", poids: 4.2, quantite: 15, date_peche: "2026-05-18" },
  { id: 3, espece_nom: "Crevette Rose", zone_nom: "Baie d'Antongil", poids: 9.8, quantite: 120, date_peche: "2026-06-03" },
  { id: 4, espece_nom: "Mérou", zone_nom: "Cap Saint-André", poids: 7.6, quantite: 6, date_peche: "2026-06-21" },
  { id: 5, espece_nom: "Espadon", zone_nom: "Nosy Be – Est", poids: 18.3, quantite: 3, date_peche: "2026-07-09" },
  { id: 6, espece_nom: "Capitaine", zone_nom: "Baie de Mahajanga", poids: 6.4, quantite: 10, date_peche: "2026-07-27" },
];

function chargement() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

function sauvegarde(list) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}

let captures = chargement() || CAPTURES_DEMO;
if (!chargement()) sauvegarde(captures);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function prix(espece) {
  return PRIX[espece] || 12000;
}

function donnees() {
  const totalPoids = captures.reduce((s, c) => s + (Number(c.poids) || 0), 0);
  const totalQuantite = captures.reduce((s, c) => s + (Number(c.quantite) || 0), 0);
  const totalRevenus = captures.reduce((s, c) => s + (Number(c.poids) || 0) * prix(c.espece_nom), 0);

  const parEspeceMap = {};
  const parZoneMap = {};
  const parMoisMap = {};

  captures.forEach((c) => {
    const p = Number(c.poids) || 0;
    const q = Number(c.quantite) || 0;
    const r = p * prix(c.espece_nom);

    const le = parEspeceMap[c.espece_nom] || { nom: c.espece_nom, poids: 0, revenus: 0 };
    le.poids += p; le.revenus += r; parEspeceMap[c.espece_nom] = le;

    const lz = parZoneMap[c.zone_nom] || { zone: c.zone_nom, sorties: 0, poids: 0 };
    lz.sorties += 1; lz.poids += p; parZoneMap[c.zone_nom] = lz;

    if (c.date_peche) {
      const d = new Date(c.date_peche);
      const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const lm = parMoisMap[cle] || { mois: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, sorties: 0, poids: 0, quantite: 0, revenus: 0 };
      lm.sorties += 1; lm.poids += p; lm.quantite += q; lm.revenus += r; parMoisMap[cle] = lm;
    }
  });

  const parEspece = Object.values(parEspeceMap)
    .map((e) => ({ ...e, poids: Math.round(e.poids * 10) / 10, revenus: Math.round(e.revenus) }))
    .sort((a, b) => b.poids - a.poids);

  const especePrincipale = parEspece.length ? parEspece[0].nom : null;

  const parMois = Object.keys(parMoisMap).sort().map((k) => {
    const m = parMoisMap[k];
    return {
      mois: m.mois,
      sorties: m.sorties,
      poids: Math.round(m.poids * 10) / 10,
      quantite: m.quantite,
      revenus: Math.round(m.revenus),
    };
  });

  return {
    succes: true,
    globaux: {
      totalPoids: Math.round(totalPoids * 10) / 10,
      totalSorties: captures.length,
      totalRevenus: Math.round(totalRevenus),
      totalQuantite,
      especePrincipale,
      nbMoisActifs: Object.keys(parMoisMap).length,
    },
    parEspece,
    parZone: Object.values(parZoneMap)
      .map((z) => ({ ...z, poids: Math.round(z.poids * 10) / 10 }))
      .sort((a, b) => b.poids - a.poids),
    parMois,
  };
}

function resultatsRecherche() {
  const zones = ZONES.map((z) => ({
    type: "zone",
    id: z.id,
    titre: z.nom,
    desc: z.description,
    tags: [z.region, z.statut, ...z.especes.slice(0, 2)],
    lat: z.lat,
    lng: z.lng,
  }));

  const especes = ESPECES.map((e, i) => ({
    type: "espece",
    id: 1000 + i,
    titre: e.nomCommun,
    desc: `Espèce ${e.famille} — observée dans les eaux malgaches.`,
    tags: [e.nomScientifique, e.famille],
    lat: null,
    lng: null,
  }));

  return [...zones, ...especes];
}

function filtrer(items, q, type) {
  const terme = (q || "").toLowerCase().trim();
  return items.filter((it) => {
    if (type && type !== "all" && it.type !== type) return false;
    if (!terme) return true;
    return (
      it.titre.toLowerCase().includes(terme) ||
      (it.desc || "").toLowerCase().includes(terme) ||
      (it.tags || []).some((t) => String(t).toLowerCase().includes(terme))
    );
  });
}

function haversine(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function corps(init) {
  try {
    if (!init || !init.body) return {};
    if (typeof init.body === "string") return JSON.parse(init.body);
    return {};
  } catch {
    return {};
  }
}

function route(pathname, query, init, method) {
  // Auth
  if (pathname.startsWith("/auth/login") && method === "POST") {
    return json({
      succes: true,
      token: "demo-sopac-token",
      utilisateur: { id: 8, nom: "Rakoto", prenom: "Kanto", email: "kanto@demo.mg", role: "pecheur", port_base: "Mahajanga" },
    });
  }
  if (pathname.startsWith("/auth/register") && method === "POST") {
    return json({
      succes: true,
      token: "demo-sopac-token",
      utilisateur: { id: 9, nom: "Nouveau", prenom: "Pêcheur", email: "demo@demo.mg", role: "pecheur", port_base: "Mahajanga" },
    });
  }
  if (pathname.startsWith("/auth/me")) {
    return json({ succes: true, utilisateur: { id: 8, nom: "Rakoto", prenom: "Kanto", email: "kanto@demo.mg", role: "pecheur", port_base: "Mahajanga" } });
  }

  // Captures
  if (pathname === "/captures" && method === "GET") {
    return json({ succes: true, captures });
  }
  if (pathname === "/captures" && method === "POST") {
    return corps(init).then((body) => {
      const id = captures.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      const capture = {
        id,
        espece_nom: body.espece_nom || "Espèce inconnue",
        zone_nom: body.zone_nom || "Zone inconnue",
        poids: Number(body.poids) || 0,
        quantite: Number(body.quantite) || 0,
        date_peche: body.date_peche || new Date().toISOString().slice(0, 10),
      };
      captures = [capture, ...captures];
      sauvegarde(captures);
      return json({ succes: true, capture });
    });
  }
  const suppr = pathname.match(/^\/captures\/(\d+)$/);
  if (suppr && method === "DELETE") {
    const id = Number(suppr[1]);
    captures = captures.filter((c) => c.id !== id);
    sauvegarde(captures);
    return json({ succes: true });
  }

  // Données
  if (pathname === "/donnees") {
    return json(donnees());
  }

  // Recherche
  if (pathname === "/recherche") {
    const q = query.get("q");
    const type = query.get("type");
    return json({ succes: true, resultats: filtrer(resultatsRecherche(), q, type) });
  }
  const zoneEsp = pathname.match(/^\/recherche\/zone\/(\d+)\/especes$/);
  if (zoneEsp) {
    const zone = ZONES.find((z) => z.id === Number(zoneEsp[1]));
    const noms = zone ? zone.especes : ESPECES.slice(0, 4).map((e) => e.nomCommun);
    const especes = noms.map((nom) => {
      const e = ESPECES.find((x) => x.nomCommun === nom) || ESPECES[0];
      return { nomScientifique: e.nomScientifique, nomCommun: e.nomCommun, famille: e.famille, occurrences: e.occurrences };
    });
    return json({ succes: true, especes });
  }
  const espZones = pathname.match(/^\/recherche\/espece\/(.+)\/zones$/);
  if (espZones) {
    const occurrences = ZONES.slice(0, 6).map((z, i) => ({
      lat: z.lat + (i % 2 ? 0.12 : -0.09),
      lng: z.lng + (i % 2 ? -0.15 : 0.1),
      date: `2025-${String((i % 12) + 1).padStart(2, "0")}-1${i % 9}`,
      corpsEau: z.nom,
    }));
    return json({ succes: true, occurrences });
  }

  // Trajets
  if (pathname === "/trajets/calculer" && method === "POST") {
    return corps(init).then((body) => {
      const depart = body.depart || { nom: "Mahajanga", lat: -15.7167, lng: 46.3167 };
      const arrivee = body.arrivee || { nom: "Zone A1", lat: -15.8, lng: 46.4 };
      const distance = Math.round(haversine(depart, arrivee) * 1.15);
      const carburant = Math.round(distance * 0.35 * 10) / 10;
      const temps = Math.round((distance / 18) * 10) / 10;
      const long = distance > 200;
      return json({
        departNom: depart.nom,
        arriveeNom: arrivee.nom,
        distance,
        carburant,
        temps,
        securite: long ? "Prudence recommandée" : "Conditions favorables",
        meteo: long ? "Houle modérée" : "Mer calme",
        temp: long ? 26 : 28,
      });
    });
  }

  // Par défaut
  return json({ succes: true, message: "Démonstration SOPAC" });
}

const vraiFetch = window.fetch.bind(window);

window.fetch = (input, init = {}) => {
  const url = typeof input === "string" ? input : input && input.url;
  if (!url || !API_RE.test(url)) return vraiFetch(input, init);

  const method = (init.method || (typeof input !== "string" && input.method) || "GET").toUpperCase();
  const parsed = new URL(url);
  const pathname = parsed.pathname.replace(/^\/api/, "");
  const query = parsed.searchParams;

  try {
    return Promise.resolve(route(pathname, query, init, method));
  } catch (e) {
    return Promise.resolve(json({ succes: false, message: String(e) }, 500));
  }
};

// Compte de démonstration : l'application s'ouvre déjà connectée.
try {
  if (!localStorage.getItem("sopac_user")) {
    localStorage.setItem(
      "sopac_user",
      JSON.stringify({ id: 8, nom: "Rakoto", prenom: "Kanto", email: "kanto@demo.mg", role: "pecheur", port_base: "Mahajanga", token: "demo-sopac-token" })
    );
  }
} catch { /* ignore */ }
