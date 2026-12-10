# Schema del database — Orbita Live

Il sito **Orbita Live** utilizza un database relazionale PostgreSQL ospitato su **Supabase** per gestire dinamicamente il catalogo dei satelliti e le informazioni sulle fasce orbitali.

---

## 1. Architettura relazionale

Il database è composto da **due tabelle** collegate da una relazione **uno-a-molti (1:N)**:

* Una fascia orbitale (`orbite`) può ospitare più satelliti (`satelliti`).
* Ogni satellite appartiene obbligatoriamente a una sola fascia orbitale tramite la chiave esterna **`orbita_id`**.
* Il vincolo **`ON DELETE RESTRICT`** impedisce l'eliminazione di una fascia orbitale finché esistono satelliti collegati ad essa, preservando l'integrità referenziale.

> **Relazione:** `orbite.id` (PK, 1) ───────< `satelliti.orbita_id` (FK, N)

---

## 2. Tabella `orbite`

Contiene le caratteristiche fisiche e descrittive delle **3 fasce orbitali principali** (LEO, MEO, GEO).

| Colonna | Tipo SQL | Vincoli | Descrizione |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `GENERATED ALWAYS AS IDENTITY` | Identificativo univoco automatico della fascia orbitale |
| `codice` | `TEXT` | `NOT NULL`, `UNIQUE` | Codice abbreviato dell'orbita (`LEO`, `MEO`, `GEO`) |
| `nome` | `TEXT` | `NOT NULL` | Denominazione completa in italiano |
| `altitudine_km` | `TEXT` | `NOT NULL` | Intervallo di altitudine in chilometri |
| `periodo_orbitale` | `TEXT` | `NOT NULL` | Tempo medio di rivoluzione attorno alla Terra |
| `utilizzo_principale` | `TEXT` | `NOT NULL` | Ambiti operativi tipici della fascia |
| `descrizione` | `TEXT` | `NOT NULL` | Testo esplicativo mostrato nella pagina `orbite.html` |
| `immagine` | `TEXT` | — | Percorso relativo del file immagine in `assets/` |
| `immagine_alt` | `TEXT` | — | Testo alternativo descrittivo per l'accessibilità |
| `fonte_immagine` | `TEXT` | — | Ente o archivio di provenienza dell'immagine |
| `licenza_immagine` | `TEXT` | — | Licenza d'uso dell'immagine |

---

## 3. Tabella `satelliti`

Contiene gli **8 satelliti operativi** visualizzati e filtrabili in `satelliti.html`, nonché le relative immagini nella galleria di `orbite.html`.

| Colonna | Tipo SQL | Vincoli | Descrizione |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `GENERATED ALWAYS AS IDENTITY` | Identificativo univoco automatico del satellite |
| `nome` | `TEXT` | `NOT NULL` | Nome ufficiale del satellite o della stazione |
| `agenzia` | `TEXT` | `NOT NULL` | Agenzie spaziali o enti responsabili |
| `anno_lancio` | `INTEGER` | `NOT NULL` | Anno di messa in orbita (usato per l'ordinamento cronologico) |
| `stato` | `TEXT` | `NOT NULL` | Stato operativo attuale (es. `Operativo`) |
| `missione` | `TEXT` | `NOT NULL` | Categoria di missione usata nel menu a tendina dei filtri |
| `altitudine_media_km` | `INTEGER` | `NOT NULL` | Altitudine media orbitale espressa in chilometri |
| `descrizione` | `TEXT` | `NOT NULL` | Descrizione sintetica della missione |
| `immagine` | `TEXT` | — | Percorso relativo del file immagine in `assets/` |
| `immagine_alt` | `TEXT` | — | Testo alternativo descrittivo per l'accessibilità |
| `fonte_immagine` | `TEXT` | — | Ente o archivio di provenienza dell'immagine |
| `licenza_immagine` | `TEXT` | — | Licenza d'uso dell'immagine |
| `orbita_id` | `BIGINT` | `NOT NULL`, `REFERENCES orbite(id) ON DELETE RESTRICT` | Chiave esterna verso la tabella `orbite` |

---

## 4. Sicurezza e accesso (Row Level Security)

Il sito è statico e pubblico su GitHub Pages; la connessione avviene esclusivamente tramite la chiave pubblica (`Publishable key` / `anon`) in `database.js`, senza esporre alcuna chiave `secret` o `service_role`.

* **RLS attivo** su entrambe le tabelle (`orbite` e `satelliti`).
* **Policy di sola lettura (`SELECT`):**
  * `Lettura pubblica orbite` (`USING (true)`)
  * `Lettura pubblica satelliti` (`USING (true)`)
* **Operazioni di scrittura bloccate:** `INSERT`, `UPDATE` e `DELETE` non sono autorizzati dal lato client pubblico.

---

## 5. Query utilizzate dal sito

* **`satelliti.js`:** recupera tutti i satelliti ordinati per `anno_lancio` crescente con join relazionale sulla tabella `orbite` (`select('*, orbite (codice, nome, altitudine_km)')`).
* **`orbite.js`:** esegue in parallelo (`Promise.all`) il caricamento delle 3 fasce orbitali e dei satelliti associati per calcolare il numero di satelliti per orbita e generare dinamicamente la galleria **Swiper.js**.

---

## 6. Dati esterni (non archiviati nel database)

La telemetria in tempo reale della Stazione Spaziale Internazionale (`index.html` / `live.js`) non è memorizzata in Supabase, ma viene interrogata ogni 3 secondi dall'API pubblica **Where The ISS At?** (`https://api.wheretheiss.at/v1/satellites/25544`), basata su dati orbitali TLE di pubblico dominio.