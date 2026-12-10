# Resoconto del lavoro con l'AI — Orbita Live

## Sessione 1 — 9 Dicembre
**Richieste e proposte:** Ho definito il tema del progetto d'esame (*Orbita Live*, tracciamento e archivio satelliti), l'architettura in 3 pagine (`index.html`, `satelliti.html`, `orbite.html`) e la scelta dell'API esterna (`wheretheiss.at`) abbinata alla libreria Leaflet via CDN. Ho poi chiesto supporto per configurare il repository GitHub, verificare il caricamento CORS su GitHub Pages e impostare l'identità visiva scura con movimento fluido della ISS e zoom da trackpad.

**Uso e modifiche:** Ho creato il repository pubblico `orbita-live` con GitHub Pages attivo e l'alberatura richiesta (`assets/`, `dati/SCHEMA.md`, `progettazione/resoconto-ai.md`, pagine HTML, `style.css`, `live.js`, `database.js`). Ho sostituito lo sfondo iniziale blu scuro con un tema nero a superfici traslucide (`backdrop-filter`), organizzato la griglia della telemetria su 3 colonne, aggiunto l'interpolazione continua del marker ISS con `requestAnimationFrame` e abilitato lo zoom sulla mappa via trackpad.

**Problemi e soluzioni:**
* **Tipo di spazio GitHub:** avevo inizialmente aperto un *GitHub Project* invece di un *Repository*; ho risolto creando il repository corretto e attivando GitHub Pages sul branch `main`.
* **Cartelle annidate in VS Code:** `dati` e `progettazione` erano state create dentro `assets`; le ho rimosse e ricreate nella radice del progetto.
* **Errore Git `user.name`/`user.email` e blocco `GH007`:** il primo push è stato rifiutato da GitHub per la protezione dell'email privata. Ho configurato l'indirizzo anonimo `@users.noreply.github.com` nel terminale e aggiornato il commit con `git commit --amend --reset-author --no-edit`.
* **Tasselli mappa CARTO bloccati (`API KEY REQUIRED`):** le tile di CARTO richiedevano una chiave API. Per non esporre chiavi segrete nel repository pubblico, ho sostituito il layer con OpenStreetMap (senza chiave) applicando un filtro CSS scuro su `.leaflet-tile-pane` e aggiornando i crediti in `index.html`.

**Verifica:** Controllato il sito pubblicato su `https://mbrun-droid.github.io/orbita-live/` dopo ogni sincronizzazione: assenza di errori CORS sull'API `wheretheiss.at`, visualizzazione corretta della mappa scura, scorrimento fluido del marker e zoom confinato alla mappa.

---

## Sessione 2 — 9–10 Dicembre
**Richieste e proposte:** Ho fornito il moodboard definitivo per allineare completamente il design del sito ai riferimenti grafici (stile *Liquid Glass*, reticolo industriale bianco, sfondo scuro con bagliore terrestre e grain fotografico, font unico `Inter`). Ho poi chiesto supporto passo dopo passo per creare il database relazionale su Supabase, sviluppare le pagine `satelliti.html` e `orbite.html`, sostituire le frecce della galleria con un cursore scorrevole magnetico in Liquid Glass, perfezionare i pulsanti con sfumature fredde e grain interno e redigere la documentazione tecnica del progetto.

**Uso e modifiche:**
* **Database Supabase:** creato il progetto `orbita-live` con le tabelle relazionali `orbite` (3 righe) e `satelliti` (8 righe), chiave esterna `orbita_id` (`ON DELETE RESTRICT`) e policy RLS di sola lettura pubblica.
* **Pagine dinamiche:** realizzati `database.js`, `satelliti.html` e `satelliti.js` (filtri per fascia orbitale, missione, ricerca testuale e gestione dei 4 stati), oltre a `orbite.html` e `orbite.js` con galleria **Swiper.js** e cursore magnetico personalizzato.
* **Identità visiva finale:** rifinito `style.css` con sfondo scorrevole dal nero puro (`#000000`) in alto fino al bagliore atmosferico blu/bianco in basso, grain fotografico in modalità `overlay`, superfici `.glass-surface` neutre e pulsanti a pillola in Liquid Glass con riflessi speculari, sfumature fredde spaziali e grain interno.
* **Documentazione:** compilati `dati/SCHEMA.md` e `README.md`, e corretto un refuso nel footer di `orbite.html` (*Archivio orbitale*).

**Problemi e soluzioni:**
* **Spaziatura superiore compressa:** la regola `.container` sovrascriveva il padding verticale di `main`. Risolto aumentando la specificità con `main.container`.
* **Errore di connessione Supabase:** l'ispezione DevTools ha rilevato il suffisso `/rest/v1/` incluso erroneamente in `SUPABASE_URL` e controlli `.includes()` sovrascritti con le credenziali reali. Risolto inserendo il solo URL radice del progetto e semplificando `getSupabaseClient()`.
* **Doppio messaggio di stato in `satelliti.html`:** cliccando sui filtri durante un errore di rete compariva anche il riquadro *Nessun satellite corrisponde*. Aggiunto il flag `caricamento