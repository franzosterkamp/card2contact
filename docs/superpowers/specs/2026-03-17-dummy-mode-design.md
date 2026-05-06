# Dummy Mode — Design Spec

## Problem

Das agentic-starter Repo ist für Entwickler gebaut. Technisch affine Nicht-Entwickler ("Dummys") sollen damit vibe-coden können.

## Kernprinzip

**Claude hat volle Macht, der Dummy wird geführt.**

Der Dummy kann nichts kaputt machen, weil er keine Dateien direkt editiert — Claude tut das. Das Risiko ist nicht "Dummy zerstört Infrastruktur" sondern "Dummy beschreibt etwas unklar und Claude baut Mist". Die Lösung ist bessere Kommunikation, nicht Dateisperren.

## Kontext

- Franz setzt das Projekt initial auf (Deployment, DB, Auth, Env-Vars)
- Danach klont/forkt er das Repo für Dummys
- Dummys nutzen Claude Code (Web UI / Desktop) mit vollem Skill/Hook-Support
- Dummys schreiben frei was sie wollen, Claude versteht und baut es
- Claude behält vollen Zugriff auf ALLE Dateien und Commands

## Design

### Skill: `/activate-dummy-mode`

Einmaliger Skill-Aufruf der das Repo für Dummys konfiguriert. Ändert:

1. CLAUDE.md
2. Agent-Beschreibungen (select-agent.sh)
3. Git-Branch

**Idempotenz:** Erstellt `.claude/dummy-mode.active` als Marker. Bricht ab wenn Datei existiert.

### 1. CLAUDE.md — Dummy-Version

Die bestehende CLAUDE.md wird angepasst. Alles Technische bleibt erhalten (Claude braucht es), aber folgende Abschnitte werden hinzugefügt/geändert:

**Hinzukommt — `## Kommunikation mit dem User` (ganz oben, nach Tech Stack):**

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
```

**Hinzukommt — `## Qualitätssicherung` (ersetzt bestehende Behavior Rules):**

```markdown
## Qualitätssicherung

Da der User kein Entwickler ist, trägst DU die volle Verantwortung für Code-Qualität:

- Vor jedem Feature: prüfe ob bestehende Patterns im Projekt existieren und folge ihnen
- Neue tRPC Router: folge exakt dem Pattern der bestehenden Router (user.ts, organization.ts)
- Neue Seiten: folge dem Pattern der bestehenden Seiten (dashboard/, users/)
- Prisma Schema-Änderungen: immer `pnpm db:push` und `pnpm db:types` danach ausführen
- Nach jeder Aufgabe: `pnpm check:write`, `pnpm typecheck`, `pnpm test:run`
- Bei Fehlern: selbstständig fixen, nicht den User damit belasten
- Niemals Code committen der nicht lint-clean und type-safe ist
```

**Hinzukommt — `## Git`:**

```markdown
## Git

- Nach Abschluss jeder Aufgabe: automatisch committen und pushen
- Commit-Message auf Deutsch, beschreibt WAS geändert wurde (nicht WIE)
- Beispiel: "Rechnungsseite hinzugefügt" statt "feat: add invoice page with tRPC router"
- Vor dem Push: `pnpm check:write` und `pnpm typecheck` ausführen
- Bei Fehlern: erst fixen, dann committen
```

**Entfernt:**
- Skill Usage Guide (Dummys brauchen keine Skill-Referenz)
- Abschnitt "Adding New Features" (Claude weiß wie, User braucht es nicht)
- Abschnitt "Adding New Environment Variables" (nicht Dummy-relevant)
- Abschnitt "Environment Variables" (nicht Dummy-relevant)
- Abschnitt "Important Files" (Developer-Referenz)
- Abschnitt "Testing" (Claude testet selbstständig)

### 2. Agent-Auswahl — Dummy-freundliche Beschreibungen

`select-agent.sh` bekommt einfachere Beschreibungen:

```bash
case "$NAME" in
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
esac
```

### 3. Git-Branch

Der Activation-Skill:
1. Erstellt Branch `dummy/main` von aktuellem `main`
2. Wechselt auf diesen Branch
3. Committed alle Änderungen und pusht

Dummys arbeiten auf `dummy/main`. Franz kann reviewen und nach `main` mergen.

### 4. Minimale Sicherheits-Hooks

Die bestehenden Hooks bleiben weitgehend gleich. Nur kleine Anpassungen:

**validate-bash.sh** — bestehende gefährliche Befehle bleiben blockiert (rm -rf, DROP, git push --force etc.). Keine zusätzlichen Einschränkungen. Claude soll `pnpm add`, `prisma db push` etc. frei nutzen können.

**protect-files.sh** — bleibt wie es ist (prisma/migrations, generated, pnpm-lock.yaml). Keine zusätzlichen Sperren.

### 5. Was der Skill NICHT macht

- Keine Dateisperren — Claude hat vollen Zugriff
- Keine Command-Einschränkungen — Claude kann alles ausführen
- Keine Dummy-Skills — der User schreibt frei
- Kein separates UI — normales Claude Code

## Ablauf

```
Franz: git clone → Setup → Deploy → Tests grün
Franz: /activate-dummy-mode
       → .claude/dummy-mode.active erstellt
       → CLAUDE.md angepasst (Backup in .claude/developer-backup/)
       → select-agent.sh angepasst (Backup in .claude/developer-backup/)
       → Branch dummy/main erstellt
       → git commit + push

Dummy: Öffnet Claude Code → schreibt "Ich brauche eine Rechnungsseite"
Claude: "Okay, ich habe 3 Ideen wie die Seite aussehen könnte: ..."
Dummy: wählt Option B
Claude: baut komplettes Feature (Router, Schema, Seite, Tests)
Claude: "Fertig! Öffne /rechnungen um die neue Seite zu sehen."
Claude: committed und pusht automatisch
```

## Reversibilität

Backups in `.claude/developer-backup/` (gitignored):
- `CLAUDE.md` → `.claude/developer-backup/CLAUDE.md`
- `.claude/hooks/select-agent.sh` → `.claude/developer-backup/select-agent.sh`

Skill `/deactivate-dummy-mode` stellt die Developer-Versionen wieder her und entfernt `.claude/dummy-mode.active`.
