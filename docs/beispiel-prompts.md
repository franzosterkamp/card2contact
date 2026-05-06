# Beispiel-Prompts

Fertige Vorlagen fuer wiederkehrende Aufgabentypen. Jeder Block enthaelt:

- **Ziel** — was am Ende rauskommt
- **Vorlage** — den eigentlichen Prompt zum Kopieren und Anpassen
- **Empfohlener Agent** — wer die Aufgabe uebernehmen sollte
- **Fallstricke** — typische Stolpersteine, die im Voraus mitgedacht gehoeren

Vor jeder Aufgabe gerne `/neue-aufgabe` nutzen — das fragt strukturiert nach Ziel/Ort/IST/SOLL und schlaegt am Ende automatisch den passenden Agenten vor.

---

## 1. Neues Feld in einer Tabelle anzeigen

**Ziel** — Eine bestehende Tabelle (z. B. Benutzer, Organisationen, Projekte) bekommt eine zusaetzliche Spalte mit einem Wert aus der Datenbank.

**Vorlage**

> Auf der Seite **"[Seite]"** soll die Tabelle eine zusaetzliche Spalte **"[Spaltentitel]"** bekommen.
> Der Wert kommt aus dem Feld **`[Feldname im Datenmodell]`** des Eintrags.
> Position: **[ganz rechts / nach Spalte X / vor Spalte Y]**.
> Sortierbar: **[ja / nein]**. Filterbar: **[ja / nein]**.
> Format: **[Text / Zahl / Datum / Status-Badge / ...]**.
>
> Analog zur Spalte **"[bestehende aehnliche Spalte]"** in derselben Tabelle.

**Empfohlener Agent** — `frontend-component-builder` (wenn das Feld schon im Backend existiert) oder `fullstack-dev` (wenn es im Backend noch ergaenzt werden muss).

**Fallstricke**

- Existiert das Feld bereits im Datenmodell? Falls nicht, wird auch eine Migration noetig — sag das im Prompt.
- Bei Status-Spalten: Soll es ein farbiges Badge sein? Welche Werte gibt es?
- Sortier-/Filter-Spalten wirken sich auf URL-Parameter aus (`nuqs`) — bitte nur ergaenzen, wenn wirklich gebraucht.

---

## 2. Neues Feld in einem Formular hinzufuegen

**Ziel** — In einem Erstellen-/Bearbeiten-Modal kommt ein zusaetzliches Eingabefeld hinzu.

**Vorlage**

> Im Modal **"[Modal-Titel, z. B. Benutzer bearbeiten]"** soll ein neues Feld **"[Feld-Label]"** ergaenzt werden.
> Typ: **[Text / Zahl / Auswahl / Datum / Mehrfachauswahl / Toggle]**.
> Pflichtfeld: **[ja / nein]**. Standardwert: **[...]**.
> Position im Formular: **[nach Feld X / am Ende des Abschnitts Y]**.
> Speicherort in der Datenbank: **[Tabelle.Feld]** (falls schon klar — sonst frei lassen, Claude soll vorschlagen).

**Empfohlener Agent** — `fullstack-dev` (Formular + tRPC + ggf. Migration in einem Rutsch).

**Fallstricke**

- Validierung: was sind ungueltige Werte? Mindestlaenge, Format, Wertebereich?
- Bei Auswahlfeldern: kommt die Liste aus den Stammdaten oder ist sie hartkodiert?
- Bestehende Datensaetze: muessen die fuer das neue Feld einen Wert bekommen, oder darf es leer bleiben?

---

## 3. Label / Text in der Oberflaeche aendern

**Ziel** — Eine sichtbare Beschriftung, ein Button-Text oder eine Ueberschrift wird umbenannt.

**Vorlage**

> Der Text **"[alter Text]"** auf der Seite **"[Seite oder Stelle]"** soll geaendert werden zu **"[neuer Text]"**.
> Falls der Text an mehreren Stellen verwendet wird, bitte alle Vorkommen aktualisieren.

**Empfohlener Agent** — **Kein Agent**, das macht Claude direkt.

**Fallstricke**

- Bei Buttons: ist der neue Text deutlich laenger? Layout-Auswirkung im Mobile-View pruefen.

---

## 4. Neue Seite anlegen

**Ziel** — Eine zusaetzliche Seite im geschuetzten Bereich (Sidebar-Navigation), z. B. eine neue Uebersichts-/Detail-Ansicht.

**Vorlage**

> Lege eine neue Seite **"[Titel]"** unter dem Pfad **`/[pfad]`** an.
> Sichtbar in der Sidebar unter dem Abschnitt **"[Sidebar-Bereich]"**, nur fuer **[alle / Admins / Superadmins]**.
> Inhalt: **[kurze Beschreibung — Tabelle, Detailansicht, Formular, Dashboard ...]**.
> Daten kommen aus **[tRPC-Router / neue Datenquelle / ...]**.
> Layout analog zu **[bestehende Seite, z. B. "Benutzer-Uebersicht"]**.

**Empfohlener Agent** — `frontend-component-builder` (wenn Daten schon vorhanden) oder `fullstack-dev` (neuer tRPC-Router noetig).

**Fallstricke**

- Plan-Mode aktivieren — neue Seiten betreffen Routing, Sidebar, Berechtigungen und meist mehrere Komponenten.
- Berechtigungen klar definieren: nicht jede Seite ist fuer alle Rollen sichtbar.
- Empty-/Loading-/Error-States nicht vergessen — Tabellen ohne Daten brauchen `QueryEmpty`, Fehler `QueryError` (siehe CLAUDE.md).

---

## 5. Filter zu einer bestehenden Tabelle hinzufuegen

**Ziel** — Auf einer Listenseite kommt ein zusaetzlicher Filter (z. B. Status, Datumsbereich, Organisation) im Filter-Panel hinzu.

**Vorlage**

> Auf der Seite **"[Seite]"** soll das Filter-Panel um einen Filter **"[Filter-Name]"** erweitert werden.
> Filtertyp: **[Auswahl-Liste / Mehrfachauswahl / Datumsbereich / Suchfeld / Toggle]**.
> Werte kommen aus **[Stammdaten / Liste hartkodiert: A, B, C / freier Text]**.
> Filter soll in der URL stehen, damit der gefilterte Stand teilbar ist (nuqs).
> Standardwert: **[kein Filter aktiv / Wert X]**.

**Empfohlener Agent** — `fullstack-dev` (Frontend-Filter + Backend-Query-Anpassung).

**Fallstricke**

- Wirkt der Filter zusaetzlich zu bestehenden Filtern (UND) oder ersetzt er einen?
- Kombination mit Pagination: nach Filter-Aenderung auf Seite 1 zurueckspringen.
- Performance: muss das Datenbank-Query einen Index bekommen? (Bei grossen Datenmengen relevant.)

---

## 6. Zugriffsrecht / Berechtigung fuer eine Aktion aendern

**Ziel** — Eine Funktion (Button, Menue-Eintrag, ganze Seite) soll fuer eine andere Rolle sichtbar oder nutzbar sein.

**Vorlage**

> Die Aktion **"[Aktions-Name, z. B. Projekt loeschen]"** auf der Seite **"[Seite]"** ist aktuell fuer **[bisherige Rolle]** verfuegbar.
> Sie soll kuenftig **[zusaetzlich fuer / nur fuer / nicht mehr fuer]** **[neue Rolle: user / admin / superadmin]** verfuegbar sein.
> Die Berechtigungspruefung soll sowohl im Frontend (Button ein-/ausblenden) als auch im Backend (tRPC-Procedure) passieren.

**Empfohlener Agent** — `backend-engineer` (Berechtigungslogik) oder `fullstack-dev` (wenn UI mit angepasst wird).

**Fallstricke**

- **Frontend allein reicht nicht** — die Backend-Procedure muss die Rechtepruefung enthalten, sonst kann jeder mit Browser-Konsole die Aktion ausloesen.
- Sind Tests betroffen? `integration-test-writer` im Anschluss aufrufen, damit die geaenderte Berechtigung getestet wird.
- Bestehende Daten: aendert sich die Sichtbarkeit alter Eintraege?

---

## 7. Tests fuer ein bestehendes Feature schreiben

**Ziel** — Fuer eine vorhandene Komponente / einen tRPC-Router werden automatische Tests ergaenzt.

**Vorlage**

> Schreibe Tests fuer **[Komponente / Router-Name, z. B. `UsersTable` oder `project`-Router]**.
> Schwerpunkt: **[Standard-Verhalten / Fehlerfaelle / Zugriffsrechte / spezifischer Bug, der gerade gefixt wurde]**.
> Falls der Test ein bestimmtes Szenario abdecken soll, hier beschreiben: **[...]**.

**Empfohlener Agent** — `integration-test-writer`.

**Fallstricke**

- Nicht zu viel mocken — der Agent folgt dem Prinzip "minimal mocking, maximal confidence" (siehe seine Memory).
- Wenn Tests fehlschlagen, ist nicht automatisch das Feature kaputt — erst Fehlermeldung lesen, dann analysieren.

---

## 8. Bug fixen mit unklarer Ursache

**Ziel** — Etwas funktioniert nicht wie erwartet, die Ursache ist nicht offensichtlich.

**Vorlage**

> **Symptom**: Auf der Seite **"[Seite]"** passiert Folgendes: **[was schiefgeht — moeglichst exakt]**.
> **Erwartet haette ich**: **[was eigentlich passieren sollte]**.
> **Reproduktion**: **[Schritt 1, Schritt 2, Schritt 3, Ergebnis]**.
> **Fehlermeldung** (falls vorhanden): **[Text aus der Browser-Konsole / Server-Log / dem PR-Build]**.
> **Screenshot**: [an den Chat anhaengen, falls visueller Bug].
>
> Bitte zuerst Ursache analysieren und Hypothese erklaeren, bevor du anfaengst zu fixen.

**Empfohlener Agent** — meistens **kein Agent** fuer die Analyse; nach geklaerter Ursache passenden Agenten waehlen.

**Fallstricke**

- Erst Ursache verstehen, dann fixen — sonst werden nur Symptome bekaempft.
- Bei nicht reproduzierbaren Bugs: Plan-Mode hilft, weil mehrere Hypothesen erst geprueft werden.
- Nach dem Fix: Test schreiben (`integration-test-writer`), damit der Bug nicht zurueckkommt.

---

## Weiterfuehrend

- [`development-workflow.md`](./development-workflow.md) — Tipps fuer gute Prompts
- [`glossar.md`](./glossar.md) — Begriffserklaerungen
