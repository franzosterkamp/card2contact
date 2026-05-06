# Entwicklungs-Workflow

Kurzueberblick fuer alle, die am Projekt entwickeln. Entwicklung laeuft **ausschliesslich ueber [claude.ai/code](https://claude.ai/code)** — kein lokales Setup noetig.

> **Neu hier?** Die wichtigsten Begleiter stehen in [`glossar.md`](./glossar.md) (Begriffe) und [`beispiel-prompts.md`](./beispiel-prompts.md) (fertige Prompt-Vorlagen). Fuer eine neue Aufgabe empfiehlt sich der Slash-Command [`/neue-aufgabe`](#slash-commands-im-projekt) — der fragt alles Noetige strukturiert ab.

## Ablauf

```mermaid
flowchart TB
    subgraph Row1 [" "]
        direction LR
        A[Task in claude.ai/code<br/>beschreiben]:::dev
        B[Claude legt Branch an,<br/>committed, pusht]:::dev
        C[Pull Request<br/>gegen main]:::pr

        subgraph CI [Automatische Checks]
            direction TB
            C1[Biome<br/>Linting]:::ci
            C2[Vitest<br/>Tests]:::ci
            C3[Preview-Deploy]:::ci
        end

        F[Review-Skills<br/>anwenden]:::review
        A --> B --> C --> CI --> F
    end

    subgraph Row2 [" "]
        direction LR
        G[Merge in main]:::merge
        S["Staging-Deploy<br/>{{STAGING_URL}}<br/><i>Abnahme durch Stakeholder</i>"]:::staging
        H[GitHub Release<br/>erstellen]:::release
        I[Production-Deploy]:::prod
        G -->|automatisch| S --> H -->|erst jetzt laeuft Prod| I
    end

    F --> G

    classDef dev fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef pr fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef ci fill:#fed7aa,stroke:#ea580c,color:#7c2d12
    classDef review fill:#fef08a,stroke:#ca8a04,color:#713f12
    classDef merge fill:#bbf7d0,stroke:#16a34a,color:#14532d
    classDef staging fill:#a7f3d0,stroke:#059669,color:#064e3b
    classDef release fill:#6ee7b7,stroke:#047857,color:#022c22
    classDef prod fill:#86efac,stroke:#15803d,color:#052e16
    style CI fill:#fff7ed,stroke:#ea580c,stroke-width:2px
    style Row1 fill:transparent,stroke:transparent
    style Row2 fill:transparent,stroke:transparent
```

Die wichtigsten nicht-offensichtlichen Punkte:

- **Preview-Deploy pro PR** — Jeder Pull Request bekommt automatisch eine eigene Live-Version mit eigener Neon-Datenbank (Branch der Produktions-DB). Die URL folgt dem Muster `pr-<N>-{{PROJECT_NAME}}.vercel.app`, wobei `<N>` die Nummer des Pull Requests ist (z. B. PR #42 -> `pr-42-{{PROJECT_NAME}}.vercel.app`). Die genaue URL wird automatisch als Kommentar in den PR gepostet, sobald der Deploy fertig ist.
- **Merge auf `main` deployt automatisch auf Staging** — erreichbar unter {{STAGING_URL}}. Gedacht fuer Abnahmen und Tests durch Stakeholder.
- **Produktion startet erst mit einem GitHub Release** — nicht automatisch bei Merge auf `main`.

<details>
<summary><strong>Schritt fuer Schritt — was an jeder Station passiert</strong> (zum Ausklappen)</summary>

<br>

1. **Task in claude.ai/code beschreiben** — Du oeffnest claude.ai/code und beschreibst in natuerlicher Sprache, was entwickelt werden soll (z. B. *"Fuege der Benutzer-Tabelle eine Spalte fuer den Status hinzu"*). Claude liest den aktuellen Stand von `main`, die `CLAUDE.md` und die relevanten Code-Dateien.

2. **Claude legt Branch an, committed, pusht** — Claude erstellt selbststaendig einen Feature-Branch von `main`, macht die Aenderungen in nachvollziehbaren Commits und pusht den Branch nach GitHub. Du brauchst lokal nichts einzurichten.

3. **Pull Request gegen main** — Claude oeffnet einen PR mit Zusammenfassung und Test-Plan. Damit starten automatisch die CI-Checks (siehe naechster Punkt) und der Preview-Deploy.

4. **Automatische Checks** — Drei Pipelines laufen parallel:
   - **Biome** (`checks.yml`) prueft Formatierung und Linting — blockiert den Merge, wenn rot.
   - **Vitest** (`test.yml`) fuehrt alle Unit-Tests aus — blockiert den Merge, wenn rot.
   - **Preview-Deploy** (`preview.yml`) legt einen isolierten Neon-Datenbank-Branch an und deployt die App auf eine PR-spezifische URL (`pr-<N>-{{PROJECT_NAME}}.vercel.app`). Diese URL erscheint automatisch als Kommentar im PR.

5. **Review-Skills anwenden** — Bevor gemergt wird, laesst man Claude den PR fachlich reviewen. Empfohlene Reihenfolge: `/lint-fix` (falls CI rot) -> `/simplify` (raeumt auf) -> `/review` (Senior-Engineer-Blick). Bei sensitiven Aenderungen zusaetzlich `/security-review`. Gefundene Punkte werden als neue Commits am selben Branch behoben — CI laeuft dann automatisch erneut.

6. **Merge in main** — Wenn alle Checks gruen sind, die Preview geprueft wurde und der Review nichts mehr findet, wird der PR in `main` gemergt. Der Feature-Branch wird dabei geloescht, der Preview-Deploy und der Neon-DB-Branch werden automatisch aufgeraeumt.

7. **Staging-Deploy** — Der Merge auf `main` triggert automatisch einen Deploy auf {{STAGING_URL}}. Staging enthaelt den aktuellen Entwicklungsstand und ist der Ort, an dem Stakeholder Features abnehmen. **Erst wenn Staging vollstaendig geprueft ist**, geht es in Produktion.

8. **GitHub Release erstellen** — Nach erfolgreicher Staging-Abnahme erstellt man auf GitHub ein neues Release: neuen Tag vergeben (z. B. `v1.4.2`), Release-Notes schreiben (Zusammenfassung der Aenderungen seit dem letzten Release), "Publish release" klicken. Damit startet `deploy-production.yml`.

9. **Production-Deploy** — Der Release-Workflow fuehrt die DB-Migrationen aus und deployt nach Vercel in die Region `fra1` (Frankfurt). Rollback bei Problemen: `deploy-production.yml` manuell mit einem aelteren Tag triggern — Option `SKIP_MIGRATIONS=true` nutzen, wenn die Migration Teil des Problems ist.

</details>

## Grundregeln

- Nur ueber Feature-Branch + PR arbeiten, nie direkt auf `main`
- Preview-URL aus dem PR-Kommentar testen, bevor gemergt wird
- **Staging ausfuehrlich testen**, bevor ein Production-Release angestossen wird — Release-Notes erst schreiben, wenn Staging geprueft ist
- Produktion deployt erst nach einem **GitHub Release**, nicht bei Merge auf `main`


## Benutzerrollen im System

Die App kennt drei Rollen mit unterschiedlichen Rechten. **Bei jeder Feature-Beschreibung immer angeben, welche Rolle(n) das Feature nutzen duerfen** — sonst kann Claude die Zugriffslogik nicht korrekt umsetzen.

| Rolle | Wer ist das? | Was darf diese Rolle? |
|---|---|---|
| **Superadmin** | Globaler Administrator ueber alle Organisationen hinweg. Wird direkt am Benutzer gesetzt (Feld `role` = `superadmin`). | Alles: Organisationen anlegen/verwalten, Benutzer erstellen, Stammdaten pflegen, Zugriffsrechte vergeben, sich als andere Benutzer ausgeben. Sieht Daten aller Organisationen. |
| **Admin** | Administrator innerhalb einer einzelnen Organisation. Wird ueber die Mitgliedschaft gesetzt (`Member.role` = `admin`). | Benutzer der eigenen Organisation verwalten, Projekte und Entitaeten anlegen und bearbeiten, Stammdaten pflegen. Sieht nur Daten der eigenen Organisation. |
| **User** | Normaler Benutzer innerhalb einer Organisation (`Member.role` = `member`). | Daten ansehen und bearbeiten, die ihm zugewiesen sind. Kann je nach Konfiguration eingeschraenkten Zugriff auf bestimmte Entitaeten haben (ueber Zugriffsrechte). Kein Zugriff auf Benutzerverwaltung oder Stammdaten. |

**Beispiele fuer gute Rollenbeschreibung im Prompt:**

- "Nur Superadmins sollen Stammdaten anlegen und loeschen koennen."
- "Admins und Superadmins koennen Benutzer einladen, normale User nicht."
- "Jeder eingeloggte Benutzer soll die Dashboard-Seite sehen koennen."
- *(Schlecht)* "Fuege eine Loeschfunktion hinzu." — Unklar, wer loeschen darf.

## Arbeiten mit Claude

Das Ergebnis haengt stark davon ab, **wie man fragt** — und welche Werkzeuge man passend einsetzt. Dieser Abschnitt buendelt die wichtigsten Hebel: allgemeine Tipps fuer gute Prompts, die verfuegbaren spezialisierten Agenten und die Review-Skills fuer das Ende einer Feature-Entwicklung.

#### 1. Aufgaben und Probleme moeglichst genau beschreiben

Je konkreter die Beschreibung, desto zielsicherer arbeitet Claude. Das heisst:

- **Was soll am Ende passieren?** (Ziel, nicht der Loesungsweg)
- **Wo ist das Problem?** (Seite, Komponente, Knopf, Funktion)
- **Was passiert gerade, und was soll stattdessen passieren?**
- **Bei Fehlermeldungen:** den genauen Text mitschicken

Vergleich:
- *(Schlecht)* Vage: *"Das Speichern funktioniert nicht."*
- *(Gut)* Konkret: *"Wenn ich auf der Benutzer-Seite ein Feld aendere und auf 'Speichern' klicke, kommt die Meldung 'Internal Server Error'. Der Wert landet nicht in der Datenbank."*

#### 2. Screenshots bei Oberflaechen-Themen

Bei Darstellungsfehlern, Layout-Problemen oder Design-Aenderungen sagt ein Screenshot mehr als lange Beschreibungen. Konkret hilft:

- Screenshot vom **IST-Zustand** (was man gerade sieht)
- Screenshot oder Skizze vom **SOLL-Zustand** (wie es aussehen soll) — gerne auch aus einer anderen Software, wenn man etwas Aehnliches gesehen hat
- Bei Bugs: Screenshot mit Markierung (Pfeil, Kreis), wo genau das Problem sichtbar ist

Screenshots kann man in claude.ai/code direkt in den Chat ziehen oder einfuegen (Strg+V).

#### 3. Bei grossen Features: Plan-Mode nutzen

claude.ai/code hat einen **Plan-Mode**. Ist er aktiv, schreibt Claude zuerst einen Plan — welche Dateien geaendert werden, welche Schritte noetig sind — **bevor** tatsaechlich Code geschrieben wird.

- Man kann den Plan lesen, Fragen stellen, Dinge ergaenzen oder streichen
- Erst nach Freigabe legt Claude los
- Verhindert, dass Claude in die falsche Richtung startet — besonders wertvoll bei groesseren oder unklaren Aufgaben

Faustregel: **Kleiner Bugfix oder einfache Aenderung -> direkt losarbeiten. Groesseres Feature, unklare Anforderungen oder mehrere Dateien betroffen -> erst Plan-Mode.**

#### 4. Grosse Aufgaben in kleine Happen teilen

Besser **drei kleine PRs** als ein riesiger. Gruende:

- Jeder PR ist leichter zu reviewen und zu testen
- Fehler sind schneller eingegrenzt
- Bei Problemen muss man nicht alles verwerfen

Beispiel: Statt *"Baue die komplette Berichts-Funktion"* lieber:
1. PR 1: Datenstruktur und Backend-Logik
2. PR 2: Uebersichtsseite mit Tabelle
3. PR 3: Detailansicht und Export

#### 5. Auf bestehende Stellen im Projekt verweisen

Saetze wie *"genauso wie in der Benutzer-Tabelle"* oder *"nutze das Pattern aus dem Projekte-Modal"* helfen Claude, vorhandene Loesungen zu uebernehmen. Das spart Erklaerung und sorgt dafuer, dass das Ergebnis sich konsistent in den Rest der App einfuegt.

#### 6. Explizit sagen, was NICHT angefasst werden soll

Wenn man nur an einer Stelle etwas aendern will, am besten direkt mitschreiben:

> *"Aendere nur die Tabelle auf der Benutzer-Seite. Das Filter-Panel und die Sidebar bleiben wie sie sind."*

Verhindert unerwuenschte Nebenwirkungen und macht den Review spaeter einfacher.

#### 7. Bei unklaren Anforderungen: Rueckfragen einfordern

Einfach im Prompt dazuschreiben: *"Stelle mir zuerst Fragen, falls etwas unklar ist."* Claude fragt dann nach, statt zu raten. Besonders nuetzlich bei komplexen Features, bei denen mehrere Herangehensweisen denkbar sind.

#### 8. Iterativ arbeiten — konkretes Feedback geben

Wenn das erste Ergebnis nicht ganz passt: **nicht von vorne anfangen**, sondern konkret sagen, was anders werden soll:

> *"Der Speichern-Button soll nicht links, sondern rechts neben dem Abbrechen-Button stehen."*

Claude passt dann gezielt an — das ist schneller und praeziser als ein neuer Anlauf. Wenn allerdings die ganze Richtung nicht stimmt (z. B. komplett falscher Ansatz oder falsche Stelle), lieber eine neue Konversation starten statt endlos korrigieren.

### Spezialisierte Agenten

Agenten sind so etwas wie **"interne Experten"**, die Claude fuer bestimmte Arten von Aufgaben aufruft. Jeder Agent hat einen Schwerpunkt und kennt sich in seinem Bereich besonders gut aus.

Am einfachsten waehlt man einen Agenten ueber den Slash-Command [`/neue-aufgabe`](#slash-commands-im-projekt) — dieser fragt strukturiert nach Ziel, Ort und Umfang, prueft bei groesseren Aufgaben kurz den betroffenen Code und waehlt dann selbstaendig den passenden Agenten (oder keinen, wenn die Aufgabe klein genug ist). Man kann im Prompt aber auch jederzeit direkt einen anfragen (*"Nutze den backend-engineer Agenten"*).

Vier Agenten stehen bereit:

| Agent | Wann verwenden? | Typisches Beispiel |
|---|---|---|
| **`backend-engineer`** | Wenn es um Dinge "hinter den Kulissen" geht: Daten speichern, Berechnungen, Benutzerrechte, Schnittstellen zu anderen Systemen — also alles, was man als Nutzer nicht direkt sieht, aber was die App im Hintergrund kann. | *"Fuege ein Feld 'Abteilung' zum Benutzer hinzu und speichere es."* |
| **`frontend-component-builder`** | Wenn es um Sichtbares geht: neue Seiten, Tabellen, Buttons, Formulare, Layout, Design-Anpassungen — alles, was der Nutzer am Bildschirm sieht. | *"Baue eine neue Uebersichtsseite fuer Berichte mit Tabelle und Filter."* |
| **`fullstack-dev`** | Fuer kleinere Aufgaben, die **beides zugleich** brauchen — sowohl das Sichtbare als auch die Logik dahinter. | *"Benutzer soll das Firmenlogo hochladen und in der Sidebar sehen koennen."* |
| **`integration-test-writer`** | Wenn sichergestellt werden soll, dass ein Feature dauerhaft funktioniert — schreibt automatische Tests, die bei jeder Aenderung pruefen, ob noch alles laeuft. | *"Schreibe Tests fuer die neue Benutzer-Tabelle."* |

**Faustregel:**
- Etwas ist **nur sichtbar/optisch** anzupassen? -> `frontend-component-builder`
- Etwas muss **gespeichert/berechnet/geprueft** werden, ohne dass man es visuell merkt? -> `backend-engineer`
- **Kleine Aufgabe**, die beides beruehrt? -> `fullstack-dev`
- **Absicherung** durch automatische Tests? -> `integration-test-writer`

### Slash-Commands im Projekt

Neben den globalen Skills gibt es zwei **projektspezifische Slash-Commands**, die fuer die haeufigsten Situationen da sind:

| Command | Wann nutzen | Was passiert |
|---|---|---|
| `/neue-aufgabe` | Am Anfang einer neuen Aufgabe | Claude fragt strukturiert Ziel, Ort, IST/SOLL und Groesse ab, fasst alles zusammen, prueft bei groesseren Aufgaben kurz den betroffenen Code und waehlt dann selbstaendig den passenden Agenten (oder keinen). |
| `/ci-rot` | Wenn die CI im PR rot ist | Claude liest die fehlgeschlagenen Checks, analysiert die Logs, schlaegt Fixes vor und committet sie auf dem aktuellen Branch. Davor gerne erst den **Auto-CI-Fix-Button** probieren — der erledigt 80 % der Lint-Faelle ohne Chat-Aufwand. |

### Review-Skills am Ende einer Feature-Entwicklung

Slash-Commands, die man nach dem Implementieren und vor dem Merge laufen laesst:

| Skill | Wann nutzen |
|---|---|
| `/review` | Finaler Code-Review — Claude schaut wie ein Senior-Engineer drueber |
| `/security-review` | Prueft auf Sicherheitsprobleme (XSS, SQL-Injection, Auth-Luecken) |
| `/simplify` | Findet Vereinfachungen — Duplikate, unnoetige Komplexitaet, Wiederverwendung |
| `/lint-fix` | Fuehrt Biome + TypeScript aus und fixt gefundene Fehler |

**Empfohlene Reihenfolge am Ende jedes Features:**

1. `/lint-fix` — stellt sicher, dass CI gruen wird
2. `/simplify` — raeumt auf
3. `/review` (bei sensitiven Aenderungen zusaetzlich `/security-review`)
4. Erst dann den PR zum Merge freigeben

> **Bonus: Auto-CI-Fix-Button in claude.ai/code** — direkt am PR gibt es einen Button, der bei roter CI automatisch die wichtigsten Reparaturen erledigt (Lint-Fixes, Formatting, einfache Typ-Fehler). Bei rotem CI erst diesen Button nutzen, bevor man selbst eingreift.

### Nach Datenbankaenderungen

Wenn eine Aufgabe das Datenmodell beruehrt hat (neues Feld, neue Tabelle, geaenderter Typ), kurz nachfragen:

> *"Hast du eine Migration erstellt?"*

Claude macht das normalerweise automatisch — aber eine kurze Rueckfrage stellt sicher, dass nichts vergessen wurde und die Aenderung auch in der Datenbank ankommt.

## Infrastruktur

Zwei externe Dienste machen den kompletten Ablauf moeglich — beide laufen automatisch im Hintergrund und muessen im Alltag nicht manuell bedient werden:

- **[Vercel](https://vercel.com/) — Hosting fuer die App.** Vercel nimmt jeden Commit entgegen, baut die Anwendung und stellt sie unter einer URL bereit. So entstehen die Preview-URLs pro PR, die Staging-Umgebung und die Produktion (Region `fra1`, Frankfurt). Im Vercel-Dashboard sieht man Deploy-Status und Build-Logs und kann Deployments im Notfall manuell zurueckrollen.
- **[Neon](https://neon.tech/) — Datenbank (PostgreSQL).** Neon stellt die PostgreSQL-Datenbank bereit. Besonderheit: Neon kann pro PR in Sekunden eine **eigene Kopie der Datenbank** als Branch anlegen — wie ein Git-Branch, aber fuer Daten. Dadurch testet jeder PR mit echten Strukturen, ohne Produktionsdaten zu gefaehrden. Nach dem Schliessen des PRs wird der DB-Branch automatisch wieder aufgeraeumt.

Kurz gesagt: **Vercel hostet den Code, Neon hostet die Daten** — und beide zusammen sorgen dafuer, dass Preview, Staging und Produktion sauber voneinander getrennt sind.

## Technologien

Die wichtigsten Bibliotheken und Tools, aus denen die App gebaut ist — jeweils mit einer kurzen Erklaerung, was das Paket macht, und Link zur offiziellen Seite.

### Framework & Rendering

| Paket | Was ist das? | Link |
|---|---|---|
| **Next.js 16** | Das Web-Framework, auf dem die gesamte App laeuft — kuemmert sich um Seiten, Routing und Server-Logik. | [nextjs.org](https://nextjs.org/) |
| **React 19** | Die Bibliothek, mit der die Benutzeroberflaeche aus einzelnen Komponenten zusammengesetzt wird. | [react.dev](https://react.dev/) |

### Styling & UI

| Paket | Was ist das? | Link |
|---|---|---|
| **Tailwind CSS 4** | Styling direkt im HTML ueber Klassen — statt separater CSS-Dateien. | [tailwindcss.com](https://tailwindcss.com/) |
| **shadcn/ui** | Sammlung fertiger, anpassbarer UI-Bausteine (Buttons, Tabellen, Modals, Formulare). | [ui.shadcn.com](https://ui.shadcn.com/) |
| **Framer Motion** | Bibliothek fuer Animationen und fluessige Uebergaenge. | [motion.dev](https://motion.dev/) |
| **Lucide** | Icon-Set, aus dem die App ihre Symbole bezieht. | [lucide.dev](https://lucide.dev/) |

### API & Daten

| Paket | Was ist das? | Link |
|---|---|---|
| **tRPC 11** | Typsichere Verbindung zwischen Frontend und Backend — man ruft Backend-Funktionen auf, als waeren sie lokale Funktionen. | [trpc.io](https://trpc.io/) |
| **Prisma 7** | Datenbank-Zugriff ueber TypeScript — uebersetzt Code in SQL-Abfragen. | [prisma.io](https://www.prisma.io/) |
| **TanStack Query** | Verwaltet Daten vom Server im Frontend (Caching, Loading-States, automatisches Nachladen). | [tanstack.com/query](https://tanstack.com/query) |
| **Zod** | Prueft Eingabedaten auf Korrektheit (z. B. "ist das eine gueltige Email?"). | [zod.dev](https://zod.dev/) |
| **nuqs** | Speichert Filter und Suchbegriffe in der URL, damit Links teilbar bleiben. | [nuqs.47ng.com](https://nuqs.47ng.com/) |

### Auth

| Paket | Was ist das? | Link |
|---|---|---|
| **Better Auth 1.5** | Benutzer-Anmeldung und Rechteverwaltung (Email/Passwort, Sessions, Rollen). | [better-auth.com](https://www.better-auth.com/) |

### Formulare

| Paket | Was ist das? | Link |
|---|---|---|
| **React Hook Form** | Hilft beim Bauen von Formularen mit wenig Aufwand und guter Performance. | [react-hook-form.com](https://react-hook-form.com/) |

### Testing & Qualitaet

| Paket | Was ist das? | Link |
|---|---|---|
| **Vitest** | Fuehrt automatische Tests aus, die pruefen ob der Code korrekt funktioniert. | [vitest.dev](https://vitest.dev/) |
| **React Testing Library** | Testet UI-Komponenten aus Nutzersicht (klickt Buttons, fuellt Formulare aus). | [testing-library.com](https://testing-library.com/) |
| **Biome 2** | Prueft und formatiert den Code automatisch nach einheitlichem Stil (ersetzt ESLint + Prettier). | [biomejs.dev](https://biomejs.dev/) |

### Infrastruktur-Dienste

| Paket/Dienst | Was ist das? | Link |
|---|---|---|
| **Vercel** | Hosting-Plattform — baut und veroeffentlicht die App bei jedem Commit. | [vercel.com](https://vercel.com/) |
| **Neon** | Serverloses PostgreSQL mit Branching pro PR. | [neon.tech](https://neon.tech/) |

## Weiterfuehrende Dokumente

- [`glossar.md`](./glossar.md) — Kurze Erklaerungen fuer Begriffe wie PR, Branch, CI, Merge, Deploy, Migration
- [`beispiel-prompts.md`](./beispiel-prompts.md) — Fertige Prompt-Vorlagen fuer wiederkehrende Aufgabentypen
- [`CLAUDE.md`](../CLAUDE.md) — Projekt-Kontext und Konventionen (primaer fuer Claude, weniger fuer Menschen)
