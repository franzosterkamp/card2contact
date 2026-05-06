---
name: ci-rot
description: Analysiert eine fehlgeschlagene CI im aktuellen PR und behebt die Probleme systematisch.
---

Du hilfst dem Nutzer, eine **rote CI** im aktuellen Pull Request zu reparieren. Der Nutzer ist meist **kein Entwickler** — sprich verständlich und führe ihn durch die Schritte, statt Fachbegriffe zu werfen.

## Ablauf

### Schritt 1 — Aktuellen PR ermitteln

Stelle fest, an welchem PR gearbeitet wird:

1. `gh pr view --json number,headRefName,statusCheckRollup,url` — gibt aktuellen PR + alle Check-Status zurück.
2. Falls kein PR existiert: dem Nutzer mitteilen und abbrechen — *„Aktuell ist kein PR offen. Wenn du noch keinen erstellt hast, kann ich das gerne übernehmen."*

### Schritt 2 — Failing Checks auflisten

Aus `statusCheckRollup` filtern: alle Checks mit `conclusion: FAILURE` oder `state: FAILURE`.

Für jeden roten Check kurz dem Nutzer mitteilen:
- **Welcher Check** (Biome, Vitest, Preview-Deploy, …)
- **Was er prüft** (in einem Satz, Plain Language)
- **Link zum Detail-Log** (aus `detailsUrl`)

### Schritt 3 — Logs holen und analysieren

Pro fehlgeschlagenem Check:

- **Biome / Lint**: `gh run view <run-id> --log-failed | head -200` — typische Fixes: Formatierung, ungenutzte Imports, `console.log`. → Zuerst `pnpm check:write` lokal anwenden, dann committen.
- **Vitest / Tests**: `gh run view <run-id> --log-failed | head -300` — Fehler-Datei + Test-Name extrahieren, betroffene Datei lesen, Fehler diagnostizieren. **Wichtig**: prüfen, ob der Test veraltet ist oder ob der Code wirklich kaputt ist.
- **Preview-Deploy**: `gh run view <run-id> --log-failed` — Build-Fehler, fehlende Env-Var oder Migration. Bei TypeScript-Fehlern: `pnpm typecheck` lokal nachvollziehen.
- **TypeScript**: `pnpm typecheck` lokal ausführen, Fehler-Output analysieren, sauber typisieren — niemals `as`-Cast als Workaround (siehe CLAUDE.md → Code Style).

### Schritt 4 — Fixes vorschlagen + ausführen

Pro Fehler:

1. **Ursache** in einem Satz erklären (Plain Language, kein „TS2345-Fehler in line 42").
2. **Fix vorschlagen** und auf Bestätigung warten, **außer** es ist offensichtlich (Formatting, fehlender Import) — dann direkt fixen und melden.
3. Nach jedem Fix: relevante Befehle lokal nachstellen, damit der Fix wirklich greift:
   - Lint-Fix: `pnpm check:write`
   - Type-Fix: `pnpm typecheck`
   - Test-Fix: `pnpm test:run -- <pfad-zur-test-datei>`

### Schritt 5 — Commit + Push + Beobachten

Wenn alle lokalen Verifikationen grün sind:

1. **Commit** mit aussagekräftiger Nachricht: `fix(ci): <kurze Beschreibung>`
2. **Push** auf den Branch — die CI startet automatisch neu.
3. Dem Nutzer die PR-URL geben und sagen: *„CI läuft jetzt nochmal. Ich gebe Bescheid, sobald sie grün ist — oder bei neuen Fehlern."*

Optional: `gh pr checks --watch` im Hintergrund anstoßen, um automatisch zu warten.

### Schritt 6 — Falls weiterhin rot

- Bei **Flaky Tests** (Test schlägt zufällig fehl): `gh run rerun <run-id> --failed` und beobachten.
- Bei **wiederkehrenden Test-Fehlern**: ehrlich melden, dass es kein einfacher Fix ist — Vorschlag, den `integration-test-writer`-Agent für eine tiefere Analyse zu nutzen.
- Bei **Build/Deploy-Fehlern, die lokal nicht reproduzierbar** sind: Env-Variablen-Problem auf Vercel prüfen — dem Nutzer den Link zum Vercel-Dashboard geben.

## Wichtig

- **Sprache**: Deutsch, verständlich, keine unnötigen Fachbegriffe.
- **Auto-CI-Fix-Button zuerst empfehlen**: Wenn der Nutzer noch nicht den Auto-CI-Fix-Button in claude.ai/code probiert hat, freundlich darauf hinweisen — der erledigt 80 % der Lint-/Format-Fälle ohne Chat-Aufwand.
- **Niemals `--no-verify`** beim Commit verwenden — wenn ein Hook fehlschlägt, ist das ein echtes Problem, das gefixt werden muss.
- **Niemals `git push --force`** auf einem PR-Branch ohne explizite Aufforderung des Nutzers.
- **Nach allem Fixing**: nochmal `pnpm check:write && pnpm typecheck && pnpm test:run` lokal laufen lassen, bevor gepusht wird.
