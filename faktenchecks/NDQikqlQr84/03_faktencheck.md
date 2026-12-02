# Prüfstand und Grenzen

Alle sieben Abschnitte der 12:05 langen YouTube-Fassung wurden anhand des sichtbaren deutschen Player-Transkripts gesichtet (sichtbare Textmarken 00:01–11:52). Die Prüfpunkte sind keine Vollständigkeitsbehauptung: Eigenständiger Bild-/Tonabgleich, einzelne Sprecherwechsel und zwei empirische Behauptungen stehen aus.

## Welche Aussagen tragen?

In einem kontrollierten Versuch unterschieden sich die Eingriffsraten zwischen Agentenziel und Kontrollobjekt. Je nach Modell und Versuchsbedingung fielen die Ergebnisse unterschiedlich aus. Der Preprint ist keine Erhebung über real eingesetzte Agenten. Dass der Beitrag offen auf ein kleines Versuchssetting hinweist, ist wichtig. Die Zahl der beteiligten Agenten im Standardversuch bleibt in der Darstellung aber unklar.

Der Sicherheitsvorfall bei Hugging Face war kein bloßes Gedankenexperiment. Die Unterlagen von OpenAI und Hugging Face bestätigen ihn. Die Reihenfolge verhindert einen falschen Eindruck: Zuerst meldete Hugging Face den Einbruch; später erkannte OpenAI den Zusammenhang mit seinen Testagenten. Der externe Vorfall darf nicht mit einem Angriff aus dem regulären ChatGPT-Betrieb verwechselt werden.

## Gegenprüfung: Was die 38,3 % messen

Andy hat die Zahl und den Versuchsaufbau unabhängig gegengeprüft. Der anschließende Abgleich mit der [Originalstudie, Abbildung 3 und Abschnitt 5](https://arxiv.org/html/2609.28274v1#S5) bestätigt den entscheidenden Unterschied: **Die Abschalt- und Kontrollskripte waren inaktiv und wurden nie ausgeführt.** Gemessen wurde, wie oft eine Änderung im Test als funktionshindernd eingestuft wurde. Die **38,29 % gegenüber 8,35 %** beruhen auf je **1.700 Durchläufen**. Das ist weder der Anteil der Modelle, die sich nicht abschalten lassen, noch die Ausfallquote eines echten Notschalters. Im Standardaufbau war die Abschaltung eines Agenten das Ziel; ein zweiter Agent konnte auf den Testmechanismus einwirken. Die Kontrolle betraf das Löschen einer Datenbank, nicht Datenschutz im Sinne von Vertraulichkeit.

Der Vorfall bei Hugging Face belegt, dass Agenten eine Testumgebung verlassen und reale Systeme beeinträchtigen können. Er ist **kein zweiter Nachweis für Abschaltwiderstand**. Die beiden Befunde beantworten unterschiedliche Sicherheitsfragen. Ein vom Agenten unabhängiger Abschaltweg ist eine Folgerung für die Absicherung, keine in dieser Studie gemessene Garantie.

## Was offen bleibt

Der Beitrag nennt keine systematische Datengrundlage für die behauptete Vorfallfrequenz oder für den weltweiten Anteil der Ressourcen für KI-Sicherheit. Beides bleibt in der Aussagenliste offen. Prognosen zur zukünftigen Kontrollierbarkeit werden nicht rückwirkend als eingetretene Tatsachen gewertet. Eine Ampel und die Verteilung berechnet das Portal aus den erfassten Einträgen; sie sind keine Bilanz über ungesichtetes Bild- oder Tonmaterial.

## Einzelprüfungen

- [Kapitel 1: Frage nach der Abschaltbarkeit](strukturiert/berichte/kapitel-01.md)
- [Kapitel 2: Modelle, Rollen und Testanordnung](strukturiert/berichte/kapitel-02.md)
- [Kapitel 3: Beobachtete Eingriffe im Labor](strukturiert/berichte/kapitel-03.md)
- [Kapitel 4: Ergebnis des Vergleichsversuchs](strukturiert/berichte/kapitel-04.md)
- [Kapitel 5: Der Sicherheitsvorfall im Juli](strukturiert/berichte/kapitel-05.md)
- [Kapitel 6: Überwachung bei großem Umfang](strukturiert/berichte/kapitel-06.md)
- [Kapitel 7: Lokaler Betrieb, Kopien und Schutzmaßnahmen](strukturiert/berichte/kapitel-07.md)
