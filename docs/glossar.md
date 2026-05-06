# Glossar

Kurze Erklaerungen fuer Begriffe, die in der Entwicklung mit Claude auftauchen. Sortiert alphabetisch.

## Branch

Eine eigene Arbeitskopie des Projekts, in der man Aenderungen macht, **ohne** das Haupt-Projekt (`main`) zu veraendern. Jede neue Aufgabe bekommt ihren eigenen Branch. Wird am Ende per Pull Request in `main` zusammengefuehrt.

## Build

Der Prozess, in dem aus dem geschriebenen Code eine lauffaehige Anwendung erzeugt wird. Laeuft automatisch bei jedem Commit in Vercel. Ein fehlgeschlagener Build bedeutet: die Aenderung hat einen Fehler, der verhindert, dass die App ueberhaupt startet.

## CI (Continuous Integration)

Automatische Pruefungen, die bei jedem Pull Request laufen. Typisch drei Stueck: **Biome** (Formatierung), **Vitest** (Tests) und **Preview-Deploy**. Sind alle gruen, darf gemergt werden.

## Claude Code

Die Entwicklungsumgebung auf [claude.ai/code](https://claude.ai/code), in der man Claude Aufgaben gibt. Claude liest den Code, aendert Dateien, commitet und pusht — alles ohne lokales Setup.

## Commit

Ein gespeicherter Zwischenstand im Branch, mit einer kurzen Beschreibung ("Feld X hinzugefuegt"). Mehrere Commits bilden zusammen einen Pull Request.

## Deploy / Deployment

Das Veroeffentlichen der App — also Code aus dem Repository in eine laufende Version verwandeln, die man im Browser aufrufen kann. Drei Arten: **Preview-Deploy** (pro PR), **Staging-Deploy** (nach Merge auf main), **Production-Deploy** (nach GitHub Release).

## Environment (Env) Variable

Eine Einstellung, die ausserhalb des Codes gespeichert wird — z. B. der Datenbank-Zugang oder API-Keys. Unterschiedlich fuer Entwicklung, Staging und Produktion.

## Feature-Branch

Ein Branch, der fuer **eine** neue Funktion oder einen Fix angelegt wird. Wird nach dem Merge geloescht. Wir arbeiten **nie** direkt auf `main`, immer auf einem Feature-Branch.

## Hook

Ein Skript, das bei einem bestimmten Ereignis automatisch laeuft. Z. B. der **Agent-Auswahl-Hook** (vor jedem Prompt) und der **Biome-Hook** (nach jedem Datei-Edit, raeumt Formatierung auf).

## Lint / Linting

Automatische Pruefung des Codes auf einheitlichen Stil und kleine Fehler. Uebernimmt **Biome**. Wenn Biome rot ist, muss man es beheben, bevor gemergt wird — meistens reicht `pnpm check:write` oder der Skill `/lint-fix`.

## Main

Der Hauptbranch des Projekts. Enthaelt immer den Stand, der auf Staging laeuft. Darf nur ueber Pull Requests geaendert werden — nicht direkt.

## Merge

Das Zusammenfuehren eines Feature-Branches in `main`. Passiert, wenn alle Checks gruen sind und der Review durch ist. Loest dann automatisch den **Staging-Deploy** aus.

## Migration

Eine Aenderung am Datenbank-Schema (z. B. neues Feld in einer Tabelle). Migrations werden automatisch erstellt, sobald Claude `prisma/schema.prisma` aendert. Auf Produktion werden sie beim Release-Deploy ausgefuehrt.

## Neon

Die Datenbank. Besonderheit: legt fuer **jeden Pull Request** eine eigene Kopie ("Branch") der Produktionsdatenbank an, damit Tests realistische Daten haben, ohne Produktion zu gefaehrden. Nach dem Merge wird die Kopie wieder aufgeraeumt.

## PR (Pull Request)

Ein "Vorschlag zum Zusammenfuehren": Claude bittet GitHub, die Aenderungen aus dem Feature-Branch in `main` zu uebernehmen. Im PR laufen die CI-Checks, erscheint die Preview-URL und findet der Review statt.

## Plan-Mode

Ein Modus in claude.ai/code, in dem Claude **zuerst einen Plan schreibt**, bevor Code geaendert wird. Gut bei groesseren Aufgaben oder wenn unklar ist, wie die Loesung aussehen soll. Man kann den Plan lesen und anpassen, bevor Claude loslegt.

## Preview / Preview-Deploy

Eine Live-Version der App fuer einen einzelnen Pull Request. URL-Muster: `pr-<Nummer>-{{PROJECT_NAME}}.vercel.app`. Wird im PR als Kommentar automatisch gepostet. Ideal, um die Aenderung im Browser zu pruefen, bevor gemergt wird.

## Production / Prod

Die echte, oeffentliche Version der App — das, was die Endnutzer sehen. Wird **nur ueber ein GitHub Release** aktualisiert, nicht automatisch.

## Prompt

Der Text, den man Claude gibt — also die Aufgabenbeschreibung oder Frage. Je konkreter der Prompt, desto besser das Ergebnis (siehe `docs/development-workflow.md#arbeiten-mit-claude`).

## Push

Das Hochladen des lokalen Branches auf GitHub, damit der PR gebaut werden kann. Macht Claude automatisch.

## Release

Ein markierter Stand auf GitHub (z. B. `v1.4.2`) mit Release-Notes. **Erst ein Release loest den Production-Deploy aus** — der Merge auf `main` allein reicht nicht.

## Repository (Repo)

Der Ordner, in dem der gesamte Code des Projekts lebt. Liegt auf GitHub, Claude arbeitet mit einer Kopie.

## RSC (React Server Component)

Eine Komponente, die auf dem Server gerendert wird, bevor sie an den Browser geschickt wird. Weniger Daten, schnellere Seiten. Muss man als Nicht-Entwickler nicht tief verstehen — Claude waehlt das automatisch richtig.

## Skill

Ein spezialisiertes Werkzeug, das Claude auf Kommando nutzt. Beispiele: `/lint-fix`, `/simplify`, `/review`, `/security-review`. Liste und Reihenfolge siehe `docs/development-workflow.md#review-skills-am-ende-einer-feature-entwicklung`.

## Staging

Eine Umgebung, die zwischen Entwicklung und Produktion liegt. Erreichbar unter {{STAGING_URL}}. Enthaelt den aktuellen `main`-Stand. Fuer Abnahmen durch Stakeholder, **bevor** Produktion aktualisiert wird.

## Tag

Eine Markierung auf einem bestimmten Commit — meistens eine Versionsnummer (z. B. `v1.4.2`). Ein Release basiert immer auf einem Tag.

## Test / Unit-Test

Automatisch ausgefuehrter Code, der prueft, ob eine Funktion oder Komponente korrekt arbeitet. Laeuft mit **Vitest**. Neue Tests schreibt der `integration-test-writer`-Agent.

## Typecheck / TypeScript-Check

Pruefung, ob alle Datentypen im Code zusammenpassen (z. B. "hier sollte eine Zahl stehen, nicht Text"). Laeuft mit `pnpm typecheck`. Claude fuehrt das nach groesseren Aenderungen automatisch aus.

## Vercel

Die Hosting-Plattform, auf der die App laeuft. Baut bei jedem Commit eine neue Version und stellt sie online. Verwaltet Preview-, Staging- und Production-URLs.

## Weiterfuehrend

- [`development-workflow.md`](./development-workflow.md) — der komplette Ablauf
- [`beispiel-prompts.md`](./beispiel-prompts.md) — Vorlagen fuer typische Aufgaben
