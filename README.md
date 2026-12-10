# Orbita Live — Osservatorio satellitare

Sito web statico e dinamico dedicato al tracciamento in tempo reale della Stazione Spaziale Internazionale (ISS) e alla consultazione di un archivio strutturato sui principali satelliti operativi e sulle fasce orbitali.

* **Sito pubblicato (GitHub Pages):** https://mbrun-droid.github.io/orbita-live/
* **Contesto:** Progetto d'esame Ipermedia e AI

---

## Pagine e funzionalità

* **`index.html` (Live ISS):** telemetria in diretta della ISS (latitudine, longitudine, altitudine, velocità, visibilità e orario di aggiornamento) interrogata ogni 3 secondi tramite API esterna, con movimento fluido interpolato (`requestAnimationFrame`) su mappa interattiva scura **Leaflet** e zoom da trackpad.
* **`satelliti.html` (Catalogo satelliti):** catalogo dinamico collegato a **Supabase** con filtri combinabili per fascia orbitale (**LEO, MEO, GEO**), tipologia di missione e ricerca testuale, con gestione degli stati di caricamento, dati, assenza di risultati ed errore.
* **`orbite.html` (Orbite e galleria):** schede comparative delle 3 fasce orbitali caricate da **Supabase** (con conteggio relazionale dei satelliti associati) e galleria fotografica **Swiper.js** controllata da un cursore scorrevole magnetico in stile *Liquid Glass* accessibile anche da tastiera.

---

## Identità visiva

Interfaccia sviluppata a partire dal moodboard di progetto (`progettazione/moodboard.pdf`):

* Sfondo scorrevole dal nero assoluto in alto fino a un bagliore atmosferico blu/bianco in basso (effetto luce terrestre vista dalla ISS), abbinato a un grain fotografico in modalità `overlay` e a un reticolo tecnico bianco di ispirazione industriale.
* Superfici traslucide **Liquid Glass** neutre per le schede e pulsanti a pillola con riflessi speculari, grain interno e sfumature fredde ispirate allo spazio.
* Tipografia unica **Inter** (Google Fonts) con gerarchia minimale e alto contrasto.

---

## Struttura del repository

* `index.html`, `satelliti.html`, `orbite.html` — Pagine principali del sito
* `style.css` — Foglio di stile condiviso e layout responsive
* `live.js` — Chiamata API ISS, mappa Leaflet e animazione continua del marker
* `database.js` — Configurazione client Supabase (solo chiave pubblica) e funzioni comuni
* `satelliti.js` — Query relazionale, filtri dinamici e rendering del catalogo
* `orbite.js` — Caricamento fasce orbitali, galleria Swiper.js e cursore magnetico
* `assets/` — 11 immagini ufficiali di orbite e satelliti (NASA / ESA)
* `dati/SCHEMA.md` — Documentazione dello schema relazionale PostgreSQL e delle policy RLS
* `progettazione/moodboard.pdf` — Tavola dei riferimenti visivi
* `progettazione/resoconto-ai.md` — Resoconto delle sessioni di lavoro con l'AI e risoluzione dei problemi

---

## Tecnologie e fonti dati

* **Frontend:** HTML5 semantico, CSS3, JavaScript (ES6+)
* **Database:** Supabase (PostgreSQL con Row Level Security attiva in sola lettura pubblica)
* **Librerie (CDN):** Leaflet 1.9.4, Swiper 11, `@supabase/supabase-js` v2
* **API esterna:** Where The ISS At? API (`https://api.wheretheiss.at/v1/satellites/25544` — dati orbitali TLE di pubblico dominio)
* **Mappe:** OpenStreetMap (licenza ODbL)
* **Immagini:** NASA Image and Video Library (Public Domain) ed ESA — European Space Agency / EUMETSAT (CC BY-SA 3.0 IGO), accreditate su ogni scheda e didascalia.