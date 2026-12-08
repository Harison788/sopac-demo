class SyncQueue {
  constructor() {
    this.queue = this._charger();
  }

  _charger() {
    try {
      const data = localStorage.getItem('sopac_sync_queue');
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  }

  _sauvegarder() {
    try {
      localStorage.setItem('sopac_sync_queue', JSON.stringify(this.queue));
    } catch { /* stockage plein — contrainte réaliste */ }
  }

  // Ajouter une opération en attente — O(1)
  enqueue(operation) {
    this.queue.push({
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...operation,
    });
    this._sauvegarder();
    console.log(`[SOPAC Offline] Opération mise en file : ${operation.type}`);
  }

  // Retirer la première opération — O(1)
  dequeue() {
    const op = this.queue.shift();
    this._sauvegarder();
    return op;
  }

  taille()   { return this.queue.length; }
  estVide()  { return this.queue.length === 0; }
  apercu()   { return [...this.queue]; }

  // Vider après sync réussie
  vider() {
    this.queue = [];
    this._sauvegarder();
  }
}

// ─────────────────────────────────────────
// Cache local (localStorage) — Cache-First
// ─────────────────────────────────────────
class CacheLocal {
  constructor(prefixe = 'sopac_cache') {
    this.prefixe = prefixe;
    this.TTL_MS  = 24 * 60 * 60 * 1000; // 24h TTL
  }

  set(cle, valeur) {
    try {
      const entree = { valeur, timestamp: Date.now(), ttl: this.TTL_MS };
      localStorage.setItem(`${this.prefixe}_${cle}`, JSON.stringify(entree));
      return true;
    } catch { return false; }
  }

  get(cle) {
    try {
      const raw = localStorage.getItem(`${this.prefixe}_${cle}`);
      if (!raw) return null;
      const entree = JSON.parse(raw);
      // Vérifier TTL
      if (Date.now() - entree.timestamp > entree.ttl) {
        this.supprimer(cle);
        return null;
      }
      return entree.valeur;
    } catch { return null; }
  }

  supprimer(cle) {
    try { localStorage.removeItem(`${this.prefixe}_${cle}`); } catch {}
  }

  ageMs(cle) {
    try {
      const raw = localStorage.getItem(`${this.prefixe}_${cle}`);
      if (!raw) return null;
      return Date.now() - JSON.parse(raw).timestamp;
    } catch { return null; }
  }

  toutesLesCles() {
    const cles = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(this.prefixe)) cles.push(k.replace(this.prefixe + '_', ''));
    }
    return cles;
  }
}

// ─────────────────────────────────────────
// Gestionnaire principal Offline
// ─────────────────────────────────────────
class GestionnaireOffline {
  constructor() {
    this.cache     = new CacheLocal();
    this.syncQueue = new SyncQueue();
    this.listeners = [];
    this._initEvenements();
  }

  _initEvenements() {
    if (typeof window === 'undefined') return;
    window.addEventListener('online',  () => this._onReconnexion());
    window.addEventListener('offline', () => this._onDeconnexion());
  }

  estEnLigne() {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  _onReconnexion() {
    console.log('[SOPAC] Reconnexion détectée — synchronisation...');
    this._notifierListeners({ type: 'online', queueSize: this.syncQueue.taille() });
    this._synchroniser();
  }

  _onDeconnexion() {
    console.log('[SOPAC] Connexion perdue — mode offline activé');
    this._notifierListeners({ type: 'offline' });
  }

  _notifierListeners(event) {
    this.listeners.forEach(fn => fn(event));
  }

  onChangement(fn) {
    this.listeners.push(fn);
    return () => { this.listeners = this.listeners.filter(l => l !== fn); };
  }

  // Simuler une sync (en prod : appel API)
  async _synchroniser() {
    const ops = this.syncQueue.apercu();
    if (ops.length === 0) return;
    console.log(`[SOPAC] Sync de ${ops.length} opération(s)...`);
    // Simuler délai réseau
    await new Promise(r => setTimeout(r, 500));
    this.syncQueue.vider();
    this._notifierListeners({ type: 'synced', count: ops.length });
  }

  // Enregistrer une capture offline
  sauvegarderCapture(capture) {
    const captures = this.cache.get('captures') || [];
    captures.unshift(capture);
    this.cache.set('captures', captures);

    if (!this.estEnLigne()) {
      this.syncQueue.enqueue({ type: 'CREATE_CAPTURE', data: capture });
    }
  }

  // Obtenir les captures (cache-first)
  obtenirCaptures(fallback = []) {
    return this.cache.get('captures') || fallback;
  }

  // Sauvegarder un trajet calculé
  sauvegarderTrajet(trajet) {
    const trajets = this.cache.get('trajets') || [];
    trajets.unshift({ ...trajet, cachedAt: new Date().toISOString() });
    this.cache.set('trajets', trajets.slice(0, 20)); // max 20
  }

  statut() {
    return {
      enligne:     this.estEnLigne(),
      queueSize:   this.syncQueue.taille(),
      cacheKeys:   this.cache.toutesLesCles(),
      pending:     this.syncQueue.apercu(),
    };
  }
}

export const offlineManager = new GestionnaireOffline();
