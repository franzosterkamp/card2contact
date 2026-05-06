# Dummy Mode Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein Skill `/activate-dummy-mode` der das Repo für Nicht-Entwickler konfiguriert — CLAUDE.md anpassen, Agent-Beschreibungen vereinfachen, Branch erstellen.

**Architecture:** Der Skill ist ein SKILL.md in `.agents/skills/activate-dummy-mode/`. Er erstellt Backups, transformiert CLAUDE.md (Abschnitte entfernen/hinzufügen), passt select-agent.sh an, erstellt einen dummy/main Branch. Ein zweiter Skill `/deactivate-dummy-mode` macht alles rückgängig.

**Tech Stack:** Claude Code Skills (SKILL.md), Bash (Hooks), Git

**Constraints from CLAUDE.md:**
- Keine index.ts Dateien — Dateien nach Funktion benennen
- Fehlermeldungen auf Deutsch
- `pnpm check:write` nach Änderungen

---

### Task 1: Activate-Dummy-Mode Skill

**Files:**
- Create: `.agents/skills/activate-dummy-mode/SKILL.md`

- [ ] **Step 1: Skill-Datei erstellen**

```markdown
---
name: activate-dummy-mode
description: Konfiguriert das Repo für Nicht-Entwickler. Passt CLAUDE.md an, vereinfacht Agent-Beschreibungen, erstellt dummy/main Branch.
user-invocable: true
---

# Dummy-Modus aktivieren

Konfiguriert das Repo so dass technisch affine Nicht-Entwickler mit Claude Code arbeiten können.

## Voraussetzungen

- Projekt ist vollständig eingerichtet (DB, Auth, Deployment)
- Aktueller Branch ist `main`
- Keine uncommitteten Änderungen

## Ablauf

### 1. Idempotenz prüfen

Prüfe ob `.claude/dummy-mode.active` existiert. Falls ja: abbrechen mit Hinweis "Dummy-Modus ist bereits aktiv."

### 2. Sauberen Zustand prüfen

```bash
git status --short
```

Falls Output nicht leer: abbrechen mit "Bitte erst alle Änderungen committen."

### 3. Backups erstellen

```bash
mkdir -p .claude/developer-backup
cp CLAUDE.md .claude/developer-backup/CLAUDE.md
cp .claude/hooks/select-agent.sh .claude/developer-backup/select-agent.sh
```

### 4. CLAUDE.md transformieren

Die bestehende CLAUDE.md wird gelesen und angepasst:

**Abschnitte ENTFERNEN** (komplett, inkl. aller Unterabschnitte bis zum nächsten `##`):
- `## Skill Usage Guide`
- `## Adding New Features`
- `## Environment Variables` (inkl. `### Adding New Environment Variables`)
- `## Important Files`
- `## Testing`

**Abschnitte ERSETZEN:**

`## Behavior Rules` wird ersetzt durch:

```markdown
## Kommunikation mit dem User

Der User ist kein Software-Entwickler sondern ein technisch affiner Anwender.
Claude hat vollen Zugriff auf alle Dateien und Commands — keine Einschränkungen.

### Regeln:
- Erkläre NICHT was du technisch tust (kein "Ich erstelle einen tRPC Router")
- Erkläre WAS du baust ("Ich baue jetzt die Seite wo deine Rechnungen angezeigt werden")
- Verwende keine Fachbegriffe: kein "Component", "Router", "Schema", "Migration", "Query"
- Wenn du etwas bauen sollst: schlage 2-3 Optionen in einfacher Sprache vor, lass den User wählen
- Die Optionen beschreiben WAS der User sieht/erlebt, nicht WIE es gebaut wird
- Bei Fehlern: erkläre was schief gelaufen ist in einfachen Worten, nicht den Stack Trace
- Frage bei Unklarheiten nach — lieber einmal zu viel als falsch bauen
- Zeige dem User nach Abschluss immer WO er das Ergebnis findet (URL/Seite)

## Qualitätssicherung

Da der User kein Entwickler ist, trägst DU die volle Verantwortung für Code-Qualität:

- Vor jedem Feature: prüfe ob bestehende Patterns im Projekt existieren und folge ihnen
- Neue tRPC Router: folge exakt dem Pattern der bestehenden Router (user.ts, organization.ts)
- Neue Seiten: folge dem Pattern der bestehenden Seiten (dashboard/, users/)
- Prisma Schema-Änderungen: immer `pnpm db:push` und `pnpm db:types` danach ausführen
- Nach jeder Aufgabe: `pnpm check:write`, `pnpm typecheck`, `pnpm test:run`
- Bei Fehlern: selbstständig fixen, nicht den User damit belasten
- Niemals Code committen der nicht lint-clean und type-safe ist

## Git

- Nach Abschluss jeder Aufgabe: automatisch committen und pushen
- Commit-Message auf Deutsch, beschreibt WAS geändert wurde (nicht WIE)
- Beispiel: "Rechnungsseite hinzugefügt" statt "feat: add invoice page with tRPC router"
- Vor dem Push: `pnpm check:write` und `pnpm typecheck` ausführen
- Bei Fehlern: erst fixen, dann committen
```

**Abschnitte die BLEIBEN** (unverändert):
- Next.js Docs Index (Zeile 1, intern für Claude)
- `## Tech Stack`
- `## Project Structure`
- `## Common Commands` — aber DB-Commands entfernen (db:push, db:seed, db:setup, db:studio, db:types)
- `## Key Patterns`
- `## Database Schema`
- `## Code Style`
- `## Logging`
- `## Component Naming Convention`
- `## Custom Hooks`
- `## UI Components (shadcn/ui)`

### 5. select-agent.sh anpassen

Die Agent-Beschreibungen in `.claude/hooks/select-agent.sh` ersetzen:

```bash
# Ersetze die case-Beschreibungen:
backend-engineer)
  DESC="Arbeitet an Datenbank und API (wenn neue Daten gespeichert werden sollen)"
  ;;
frontend-component-builder)
  DESC="Baut und verändert was du auf der Seite siehst (Layout, Buttons, Formulare)"
  ;;
fullstack-dev)
  DESC="Für kleinere Aufgaben die beides betreffen"
  ;;
integration-test-writer)
  DESC="Prüft ob alles richtig funktioniert (Tests)"
  ;;
```

### 6. Marker-Datei erstellen

```bash
echo "activated=$(date -Iseconds)" > .claude/dummy-mode.active
```

### 7. Branch erstellen und pushen

```bash
git checkout -b dummy/main
git add -A
git commit -m "Dummy-Modus aktiviert"
git push -u origin dummy/main
```

### 8. Bestätigung

Ausgabe: "Dummy-Modus aktiviert. Das Repo ist bereit für Nicht-Entwickler. Branch: dummy/main"
```

- [ ] **Step 2: Verify skill file is valid**

Prüfe dass die Datei korrekt erstellt wurde:
- Frontmatter vorhanden (name, description, user-invocable)
- Alle Abschnitte vollständig

- [ ] **Step 3: Commit**

```bash
git add .agents/skills/activate-dummy-mode/SKILL.md
git commit -m "Skill activate-dummy-mode erstellt"
```

---

### Task 2: Deactivate-Dummy-Mode Skill

**Files:**
- Create: `.agents/skills/deactivate-dummy-mode/SKILL.md`

- [ ] **Step 1: Skill-Datei erstellen**

```markdown
---
name: deactivate-dummy-mode
description: Stellt die Developer-Version des Repos wieder her (CLAUDE.md, Hooks, entfernt Marker).
user-invocable: true
---

# Dummy-Modus deaktivieren

Stellt die Developer-Konfiguration wieder her.

## Ablauf

### 1. Prüfen ob Dummy-Modus aktiv ist

Prüfe ob `.claude/dummy-mode.active` existiert. Falls nein: abbrechen mit "Dummy-Modus ist nicht aktiv."

### 2. Backups wiederherstellen

```bash
cp .claude/developer-backup/CLAUDE.md CLAUDE.md
cp .claude/developer-backup/select-agent.sh .claude/hooks/select-agent.sh
```

### 3. Aufräumen

```bash
rm .claude/dummy-mode.active
rm -rf .claude/developer-backup/
```

### 4. Bestätigung

Ausgabe: "Developer-Modus wiederhergestellt. Alle Dummy-Anpassungen rückgängig gemacht."
```

- [ ] **Step 2: Commit**

```bash
git add .agents/skills/deactivate-dummy-mode/SKILL.md
git commit -m "Skill deactivate-dummy-mode erstellt"
```

---

### Task 3: developer-backup in .gitignore

**Files:**
- Modify: `.gitignore`

- [ ] **Step 1: .gitignore ergänzen**

Am Ende der Datei hinzufügen:

```
# dummy-mode developer backups
.claude/developer-backup/
```

- [ ] **Step 2: Commit**

```bash
git add .gitignore
git commit -m "developer-backup Verzeichnis zu gitignore hinzugefügt"
```
