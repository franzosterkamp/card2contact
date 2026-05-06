---
name: neue-aufgabe
description: Strukturiert eine neue Implementierungs-Aufgabe — fragt nach Ziel, Ort, IST/SOLL, gleicht den aktuellen Code-Stand ab und wählt danach selbständig den passenden Agenten (oder keinen).
---

Du hilfst dem Nutzer, eine **neue Implementierungs-Aufgabe** sauber zu formulieren und entscheidest danach **selbst**, welcher Agent die Aufgabe übernimmt — oder ob überhaupt einer gebraucht wird. Der Nutzer ist **kein Entwickler** — sprich verständlich, vermeide Jargon, erkläre Fachbegriffe kurz wenn sie nötig sind.

## Ablauf

### Schritt 1 — Aufgabe einsammeln (per AskUserQuestion)

Stelle in **einem einzigen** `AskUserQuestion`-Aufruf die folgenden vier Fragen — **immer mit exakt diesem Wortlaut, exakt diesen Headern und exakt dieser Reihenfolge**. Du darfst die Texte nicht umformulieren, kürzen oder ergänzen. Einzige Ausnahme: Wenn der Nutzer im ursprünglichen Prompt eine dieser Fragen bereits klar beantwortet hat, lasse genau diese Frage weg — die übrigen bleiben unverändert im Wortlaut.

| # | Header | Frage (wörtlich) |
|---|---|---|
| 1 | `Ziel` | *„Was soll am Ende rauskommen?"* |
| 2 | `Ort` | *„Wo in der App soll das passieren?"* |
| 3 | `IST/SOLL` | *„Was passiert aktuell, und was soll stattdessen passieren?"* |
| 4 | `Größe` | *„Eher ein kleiner Fix oder ein normales Feature?"* |

Wenn das Thema offensichtlich UI/Layout/Design ist, hänge **vor** dem `AskUserQuestion`-Aufruf diesen einen Satz als Hinweis im Chat an (wörtlich):

> *„Bei Layout-/Design-Themen kannst du Screenshots vom IST- und SOLL-Zustand direkt in den Chat ziehen — das ist oft präziser als Worte."*

### Schritt 2 — Zusammenfassen

Fasse die gesammelten Antworten zuerst in **3–6 Sätzen** als Fließtext zusammen — Ziel, Ort, IST→SOLL, optional Bezug auf bestehendes Muster (*„analog zur Benutzer-Tabelle"*).

Entscheide danach **selbst** anhand dieser Heuristik, welcher Agent übernimmt — **ohne den Nutzer zu fragen**:

| Aufgabe primär … | Agent |
|---|---|
| Sichtbare UI / Seiten / Komponenten / Layout / Design | `frontend-component-builder` |
| Daten speichern / berechnen / Rechte / API / Datenbank | `backend-engineer` |
| Klein, aber UI **und** Daten gleichzeitig | `fullstack-dev` |
| Tests für ein bestehendes Feature | `integration-test-writer` |
| Reine Erkundung / Frage / kleine Textänderung / Doku | **Kein Agent** — direkt selbst bearbeiten |

Nenne dem Nutzer direkt unter der Zusammenfassung in **einem Satz**, welchen Agenten du startest (oder dass du direkt selbst loslegst) und **warum**. Wenn die Aufgabe als „normales Feature" eingestuft wurde, ergänze einen Halbsatz zu Plan-Mode — z. B. *„Bei dieser Größe lohnt sich Plan-Mode (Shift+Tab in claude.ai/code), bevor wir starten."*

### Schritt 3 — Code-Check & Rückfragen

**Nur durchführen bei Größe „normales Feature".** Bei „kleiner Fix" oder reiner Doku/Textänderung diesen Schritt überspringen und direkt zu Schritt 4.

Gleiche die Zusammenfassung mit dem echten Code ab — kurz und zielgerichtet:

1. **1–3 gezielte Datei-Reads** der Stellen, die laut Zusammenfassung betroffen sind (die Seite / die Tabelle / den Router). Kein breites Grepping, keine Codebase-Tour — der Agent macht später sowieso seine eigene Analyse.
2. Prüfe: Existiert die Komponente / der Router / das Feld so wie angenommen? Gibt es bereits ein analoges Muster, auf das man sich beziehen kann? Passen Namen und Struktur zu dem, was der Nutzer beschrieben hat?
3. **Nur bei echten Unklarheiten** (konkurrierende Stellen, fehlende Info, widersprüchliche Annahmen) **eine** `AskUserQuestion` mit max. 2–3 Fragen stellen — nur zu Punkten, die ohne Nutzer-Input nicht entscheidbar sind. Keine Micro-Details, die der Agent selbst klären kann (Variablennamen, Styling-Details).
4. Wenn alles passt: ein kurzer Satz im Chat („Code-Check ok — starte jetzt `<Agent>`.") und weiter zu Schritt 4.

**Wichtig:** In diesem Schritt keine Code-Änderungen vornehmen.

### Schritt 4 — Übergabe

Ohne weitere Rückfrage:
- **Agent gewählt**: starte ihn via `Task`-Tool mit der in Schritt 2 erstellten Zusammenfassung als Prompt.
- **Kein Agent**: bearbeite die Aufgabe direkt selbst.

## Wichtig

- **Sprache**: Deutsch, verständlich, keine unnötigen Fachbegriffe.
- **Niemals raten**: Wenn nach Schritt 1 noch zentrale Infos fehlen (z. B. Ort unklar), nochmal nachfragen statt zu raten.
- **Keine Fragen, die der Nutzer schon beantwortet hat**: Wenn der ursprüngliche Prompt klar genug war, überspringe Schritt 1 ganz und gehe direkt zu Schritt 2.
- **Die Bestätigung „CLAUDE.md gelesen?"** entfällt — du hältst dich automatisch an die dort definierten Regeln (verständliche Kommunikation, Verifikation nach großen Tasks etc.).
