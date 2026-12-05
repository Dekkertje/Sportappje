# LouiMoves

Persoonlijk trainingslogboek voor de sportschool. Next.js 16 + Supabase, installeerbaar als PWA.
De uitwerking staat in [SPEC.md](SPEC.md), het klikbare ontwerp in [prototype/](prototype/).

## Opzetten

1. **Database.** Open in Supabase de SQL Editor en voer [supabase/migrations/20261205000000_init.sql](supabase/migrations/20261205000000_init.sql) uit. Dat maakt de tabellen en zet RLS aan, zodat iedereen alleen zijn eigen gegevens ziet.
2. **Sleutels.** Kopieer `.env.example` naar `.env.local` en vul de waarden in uit Supabase → Project Settings → API (Project URL en de publishable key; de oude anon key onder NEXT_PUBLIC_SUPABASE_ANON_KEY werkt ook).
3. **Starten.**
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000 en maak een account aan.

## Inloggen

- **E-mail:** werkt meteen. Supabase stuurt standaard een bevestigingsmail; zet dat uit onder Authentication → Sign In / Providers → Email → *Confirm email* als je dat niet wilt.
- **Google:** maak in Google Cloud een OAuth-client (type *Web application*) met als redirect-URI `https://<project>.supabase.co/auth/v1/callback`. Zet client-id en secret in Supabase onder Authentication → Sign In / Providers → Google.
- **Redirects:** zet onder Authentication → URL Configuration de *Site URL* op je productie-adres en voeg `http://localhost:3000` toe aan de *Redirect URLs*.
- **Kleine vaste groep:** zet *Allow new users to sign up* uit en nodig mensen uit via Authentication → Users → Invite.

## Hoe het in elkaar zit

| Onderdeel | Bestand |
|---|---|
| Weergave en logica (uit het prototype) | [lib/engine/louimoves.js](lib/engine/louimoves.js) |
| Opslag: verschillen naar Supabase, lokale kopie voor offline | [lib/sync.ts](lib/sync.ts) |
| App-schil: sessie, laden, uitloggen | [app/louimoves-app.tsx](app/louimoves-app.tsx) |
| Inloggen | [app/login/](app/login/) |
| Stijl | [app/louimoves.css](app/louimoves.css) |

Elke wijziging wordt direct lokaal bewaard en na 0,7 s naar Supabase gestuurd (alleen wat veranderd is). Zonder bereik blijft alles lokaal staan; zodra er weer verbinding is, gaat het alsnog mee.
