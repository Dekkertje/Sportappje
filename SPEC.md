# LouiMoves – uitwerking

Persoonlijk trainingslogboek (web-app/PWA) voor telefoon in de sportschool en pc om terug te kijken.
Uitwerking van 30 nov 2026, met de beslissingen uit het gesprek erbij.

## Beslissingen (30 nov 2026)

- **Naam:** LouiMoves
- **Accentkleur:** rustig lichtblauw (#8CC8EE) op koel donkergrijs, donker thema als standaard (5 dec 2026; was oranje #FF6B2C)
- **Inloggen v1:** e-mail + wachtwoord én Google (Supabase Auth, Google OAuth-client nodig)
- **Gebruikers:** kleine vaste groep → Supabase free tier + Vercel hobby
- **Aanpak:** eerst klikbaar ontwerp (`prototype/louimoves-prototype.html`), daarna werkende v1
- **Stack v1 (voorstel):** Next.js 16 + Supabase + Tailwind 4, zelfde als portfolio-app
- Open: klopt de startlijst met apparaten van de sportschool?

## Opbouw v1 (5 dec 2026)

- De weergave van het prototype is overgenomen als module (`lib/engine/louimoves.js`) binnen Next.js; zo werkt alles uit het ontwerp meteen. Schermen kunnen later één voor één naar React-componenten.
- Alles draait in de browser met de Supabase-client; RLS zorgt dat iedereen alleen eigen rijen ziet. Geen eigen API nodig (komt pas bij Garmin).
- **Tabellen:** `profiles` (weekdoel, pauzeweken, instellingen als jsonb), `library_items`, `workouts` (items met sets als jsonb in de training), `templates`, `body_measurements`. Sets als jsonb houdt opslaan simpel; grafieken worden toch in de app berekend.
- **Offline:** elke wijziging staat direct in localStorage en gaat daarna naar Supabase (alleen verschillen). Lukt dat niet, dan opnieuw na 15 s of zodra er weer verbinding is. Bij gelijktijdig wijzigen op twee apparaten wint de laatste.
- **Feedback 6 dec 2026:** rustklok en rusttijden eruit (de app is alleen om vast te leggen wat je deed); stair climber zonder km (minuten, kcal, niveau; progressie op niveau × minuten); waarden in de stepper ook te typen (komma mag, tijd als 1:30); niet in- of uitzoomen op de telefoon; elk item altijd in- en uitklapbaar, ook als het niet is afgevinkt.
- **Feedback 9 dec 2026:** stair climber alleen minuten en niveau, loopband zonder kcal (km, minuten, snelheid, hoogte). Lichaam: gewicht, buikomtrek en bovenbeenomtrek elk apart invoeren en typen; de grafiek toont per week het gemiddelde. Nieuw apparaat Lower back machine (zittend, rug naar achteren drukken), ook toegevoegd bij bestaande gebruikers. Database: kolom `thigh` (migratie 20261209000000).
- **Lichaam, metingen in het verleden (9 dec 2026):** datumveld bij het invoeren (niet in de toekomst), voor gewicht, buik en bovenbeen. Een bestaande meting op die datum wordt herkend en bijgewerkt. Lijst met de laatste metingen per soort, met verwijderen (en ongedaan maken).
- **Prestaties (7 dec 2026):** 37 niveaus in 7 reeksen (trainingen, weekdoel op rij, records, totaal getild, sets, cardio-minuten, schema gevolgd; brons t/m legende) plus 6 bijzondere (vroege vogel, avondmens, allrounder, comeback, boven verwachting, meetlint). Berekend uit de trainingen, niet apart opgeslagen; alleen welke al gemeld zijn staat in `settings.ach`. Melding met "Bekijk" zodra je er een haalt, nieuwe prestaties in het afsluitscherm, kaart in het overzicht met de drie die het dichtstbij zijn, en een overzicht van alles. Bestaande gebruikers krijgen wat ze al hadden zonder melding.
- **Onboarding:** bij de eerste keer inloggen 5 korte stappen: welkom, weekdoel en vaste dagen (de drie startschema's worden over die dagen verdeeld), welke apparaten de sportschool heeft (de rest wordt verborgen), kleur, en hoe je logt. Overslaan kan; opnieuw bekijken via Instellingen → Account → Rondleiding. Opgeslagen als `settings.onboarded`.
- Nog niet in v1: Garmin-koppeling, meldingen, CSV-import, account verwijderen vanuit de app, service worker (installeren werkt wel, openen zonder bereik nog niet).

## Uitgangspunten

- Loggen tussen twee sets binnen 10 seconden, met één hand
- Weinig typen: kiezen uit lijst, gewicht (kg) en reps met plus/min
- Meerdere gebruikers, eigen data (RLS in de database)
- Donker, rustig, grote cijfers, één accentkleur
- Eén codebasis, installeerbaar als PWA
- Dagweergave werkt bij zwak bereik: sets lokaal bewaren, daarna synchroniseren

## Kernfuncties v1

- **Kalender:** maandoverzicht, dagen met training gemarkeerd, vandaag één tik weg
- **Dag:** lijst items (apparaat, dumbbell of losse oefening), sets met gewicht + reps (of tijd); nieuwe set neemt vorige als startwaarde; notitie per item en per dag; vorige waarde licht grijs; PR-markering
- **Lichaamsafbeelding:** voor- en achteraanzicht, getrainde spiergroepen kleuren op (dag en periode)
- **Bibliotheek:** startlijst per nieuwe gebruiker, eigen items toevoegen, hernoemen, verbergen
- **Overzicht:** trainingen per week/maand, weekdoel + streak, progressie per item (zwaarste gewicht, geschat 1RM = gewicht × (1 + reps/30), volume), spiergroepen over periode
- **Afvinken per item:** een afgevinkt item klapt in tot één regel met de sets, met een teller "x/y afgevinkt"; als alles is afgevinkt stelt de app voor om de training af te ronden
- **Vaste notitie per apparaat/oefening:** bijvoorbeeld de stoelstand. Staat bovenaan het item bij elke training, te wijzigen in het item, in de uitleg en in de bibliotheek. Los daarvan blijft er een notitie per training.
- **Uitleg per standaardoefening:** een bewegend figuur (eigen SVG-animatie, zijaanzicht), 3 stappen, een "let op"-punt en de spiergroepen. Te openen via het i-knopje in het item en in de bibliotheek. Eigen items hebben geen animatie. Voor de echte app de figuren verfijnen of laten tekenen; free-exercise-db is een optie, maar de licentie van de foto's is onduidelijk.
- **Schema's (5 dec 2026, naar v1 gehaald):** een schema is een naam, een geordende lijst oefeningen en optioneel vaste weekdagen. Beheren in de bibliotheek (nieuw, bewerken, volgorde, verwijderen met ongedaan maken) of een training opslaan als schema. Op een lege dag staan de schema's als knoppen klaar; het schema van die weekdag staat bovenaan en is gemarkeerd. Toepassen zet de oefeningen zonder sets klaar, de voorstellen voor gewicht komen uit de vorige keer. Bij een dag met oefeningen kan een schema worden toegevoegd; dubbele oefeningen worden overgeslagen. De dag toont dan de schemanaam.
- **Kopiëren naar vandaag** (of andere dag), inclusief sets en gewichten
- **CSV-export**

### Toegevoegd aan v1 (30 nov 2026)

- **Rustklok:** start automatisch na een set, standaardtijd in instellingen, per apparaat aan te passen (45/60/90/120/180 s), +15 s en overslaan, trilling als de tijd om is
- **Cardio als vierde soort:** loopband, crosstrainer, hometrainer, roeitrainer, trapmachine; log minuten, km en kcal; progressie op afstand, snelheid en tijd. Daarnaast de stand van het apparaat: loopband snelheid (km/u, stap 0,5) en hoogte (%, stap 0,5), stair climber niveau. Wordt de volgende keer overgenomen als startwaarde.
- **Startwaarde = vorige keer (5 dec 2026):** komt een oefening op een andere dag terug, dan staat de eerste set al ingevuld met gewicht en reps van de eerste werkset van vorige keer (cardio: laatste sessie, inclusief stand). Aan te passen met plus/min. Het voorstel hieronder staat er als tip boven, met een knop "Neem over".
- **Voorstel voor de volgende keer** (dubbele progressie): repbereik per item (standaard 8–10). Alle werksets op de bovengrens gehaald → +1 stap gewicht (2,5 kg apparaat, 2 kg dumbbell), terug naar de ondergrens. Anders hetzelfde gewicht, 1 rep meer. Tijd: +5 s, lichaamsgewicht: +1 rep, cardio: +0,25 km
- **Opwarmset:** vlag per set; telt niet mee voor records, volume, spiergroepen en vergelijking met vorige keer
- **Training afronden:** start- en eindtijd per training (start automatisch bij eerste set), afsluitscherm met duur, werksets, volume, nieuwe records en stand van het weekdoel
- **Scherm aan houden** tijdens een lopende training (Screen Wake Lock API), uit te zetten in instellingen
- **Ongedaan maken** (5 s) in plaats van een bevestigingsvraag bij verwijderen

### Ook in het prototype (gepland voor v1.5)

- **Herstel per spiergroep:** lichaamsafbeelding naar dagen sinds laatst getraind
- **Lichaam:** gewicht en buikomtrek met grafiek; progressiefoto's (privé) later
- **Herinneringen:** web-push op gekozen trainingsdagen en tijdstip, op zondag een melding over het weekdoel (hergebruik web-push uit portfolio-app)
- **Pauzeweek:** week markeren als ziek/vakantie, telt niet mee voor de streak
- **Supersets:** items koppelen; na een set direct door naar het volgende item, rust pas na het laatste
- **Import:** CSV uit Strong of Hevy
- **Instellingen-scherm:** kleur, training, herinneringen, Garmin, gegevens (export/import), account
- **Eigen accentkleur (5 dec 2026):** 8 vaste kleuren (lichtblauw standaard, mint, groen, zand, oranje, roze, lavendel, wit) of een eigen kleur via een kleurkiezer. Zachte en lijnvarianten en de tekstkleur op knoppen worden afgeleid; bij een te donkere kleur verschijnt een waarschuwing. Per gebruiker opgeslagen (Instellingen: `accentkleur`). Een licht thema is nog niet gemaakt.

### Garmin

- **Hoe:** Garmin heeft sinds oktober 2026 een persoonlijke API. Elke gebruiker maakt in Garmin Connect zelf een token aan, zonder goedkeuring. Die geeft alleen leestoegang. De exacte stappen en velden nog nalopen in de documentatie.
- **Wat we ophalen:** activiteiten, met per training gemiddelde en maximale hartslag en calorieën (gekoppeld op datum en tijd); cardio-activiteiten van het horloge (hardlopen, fietsen) als training in de kalender
- **Alternatief:** .FIT-bestand uploaden
- **Niet mogelijk:** trainingen naar het horloge sturen. Daarvoor is de Training API nodig, en die is alleen voor goedgekeurde bedrijven; nieuwe aanvragen liggen op dit moment stil. Of sets met reps en gewicht uit Garmin-krachttrainingen beschikbaar zijn, is niet bevestigd.
- Token versleuteld opslaan, alleen server-side gebruiken (Supabase Edge Function of Next.js route)

### Datamodel-aanvullingen

- Bibliotheekitem: soort ook `cardio`; `rusttijd` (s, leeg = standaard); `rep_bovengrens` (standaard 10)
- Training: `start`, `eind`, `garmin_hr_gem`, `garmin_hr_max`, `garmin_kcal`
- Trainingsitem: `superset_groep` (leeg of id)
- Set: `opwarm` (ja/nee); voor cardio `minuten`, `afstand_km`, `kcal`, en per apparaat `snelheid_kmu`, `hoogte_pct`, `niveau` (welke standen een apparaat heeft, staat bij het bibliotheekitem)
- Nieuw: Lichaamsmeting (gebruiker, datum, gewicht, buikomtrek), Pauzeweek (gebruiker, weekstart), Instellingen (rusttijd, scherm aan, herinneringen, Garmin-token)

### Bewust niet

- **Voeding en calorieën tellen:** een ander product, maakt de app druk. Voor wie dat wil: MyFitnessPal of Garmin zelf.
- **Apple Health / Google Fit:** kan niet vanuit een PWA

## Later (v2)

Standaardsets per oefening in een schema, delen/vergelijken met vrienden, foto's per apparaat, Apple-login.

## Startlijst

| Naam | Soort | Spiergroepen |
|---|---|---|
| Chest press | Apparaat | Borst, triceps, schouders |
| Pec deck | Apparaat | Borst |
| Shoulder press | Apparaat | Schouders, triceps |
| Lat pulldown | Apparaat | Rug, biceps |
| Seated row | Apparaat | Rug, biceps |
| Back extension | Apparaat | Onderrug, billen |
| Leg press | Apparaat | Benen, billen |
| Leg extension | Apparaat | Bovenbenen voor |
| Leg curl | Apparaat | Bovenbenen achter |
| Calf raise | Apparaat | Kuiten |
| Abductor | Apparaat | Billen |
| Adductor | Apparaat | Binnenkant bovenbeen |
| Ab crunch machine | Apparaat | Buik |
| Biceps curl machine | Apparaat | Biceps |
| Triceps extension machine | Apparaat | Triceps |
| Cable station | Apparaat | Rug, borst, armen |
| Dumbbell bench press | Dumbbell | Borst, triceps, schouders |
| Dumbbell shoulder press | Dumbbell | Schouders, triceps |
| Dumbbell curl | Dumbbell | Biceps |
| Lateral raise | Dumbbell | Schouders |
| Dumbbell row | Dumbbell | Rug, biceps |
| Dumbbell lunge | Dumbbell | Benen, billen |
| Goblet squat | Dumbbell | Benen, billen |
| Push-ups, Plank (tijd), Crunches, Pull-ups | Oefening | |
| Treadmill, Cross trainer, Exercise bike, Rowing machine, Stair climber | Cardio | |

Oefeningnamen staan in het Engels, zoals in de sportschool. De rest van de app is Nederlands.

## Schermen

| Scherm | Telefoon | Pc |
|---|---|---|
| Kalender | Onderste tabbalk, volle breedte | Zijbalk links, kalender naast de dag |
| Dag | Eigen scherm, grote duimknoppen | Rechts van de kalender |
| Overzicht | Gestapeld | Grafieken naast elkaar |
| Bibliotheek | Lijst met zoekveld | Tabel, bewerken ter plekke |

Knoppen minimaal 44 px, sans-serif met grote cijfers, afgeronde kaarten, veel ruimte.

## Datamodel

| Onderdeel | Velden |
|---|---|
| Gebruiker | e-mail, naam, weekdoel |
| Bibliotheekitem | gebruiker, naam, soort (apparaat/dumbbell/oefening), spiergroepen, modus (reps/tijd), notitie, verborgen |
| Training | gebruiker, datum, notitie, optioneel sjabloon |
| Trainingsitem | training, bibliotheekitem, volgorde, notitie |
| Set | trainingsitem, volgorde, gewicht (kg), reps (of seconden bij tijd) |
| Schema | gebruiker, naam, vaste weekdagen (lijst, optioneel) |
| Schema-oefening | schema, bibliotheekitem, volgorde |

Training krijgt ook `schema` (optioneel, het schema waarmee de dag begonnen is).

Grafieken en spiergroepen worden berekend uit sets, niet apart opgeslagen.
