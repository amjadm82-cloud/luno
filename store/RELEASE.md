# MynaLingua – Release mit 1 Knopf

## So startest du ein Release
1. «Was ist neu» anpassen (optional): `store/whats-new-de.txt` und `store/whats-new-en.txt` (je max. 500 Zeichen).
2. GitHub → Repository **luno** → **Actions** → links **Release** → **Run workflow**.
3. **Versionsnummer** eingeben (z. B. `1.0.1`) oder leer lassen (= automatisch +0.0.1).
4. **Google Play Status**: `draft`, solange die App bei Google noch nie manuell freigegeben wurde; danach `completed`.
5. **Run workflow** klicken. Dauer ca. 20–40 Minuten.
6. Am Ende zeigt die Zusammenfassung: Version, Build-Nummer, TestFlight / Google Play / Webseite = ok, übersprungen oder Fehler.

Der Workflow macht automatisch:
- Version überall setzen (App, iPhone, Android); Build-Nummer = Lauf-Nummer
- iPhone bauen, signieren, zu **TestFlight** hochladen (mit «Was ist neu»)
- Android-AAB signieren, zu **Google Play → Interner Test** hochladen (mit «Was ist neu»)
- **mynalingua.com** aktualisieren, falls `site-upload/` seit dem letzten Release geändert wurde
- Tag `vX.Y.Z` und GitHub-Release mit deutscher Änderungsliste

Fehlt ein Secret, läuft der Rest trotzdem durch (Test-Build) – mit gelber Warnung.

## Benötigte Secrets (GitHub → Settings → Secrets and variables → Actions)
| Secret | Wofür | Woher |
|---|---|---|
| `MYNA_FIREBASE_JSON` | Firebase-Web-Konfiguration (apiKey, appId …) | Firebase → Projekteinstellungen → Web-App → Konfiguration |
| `MYNA_REVENUECAT_JSON` | `{"ios":"appl_…","android":"goog_…","web":"rcb_…"}` | RevenueCat → Apps → Public API keys |
| `GOOGLE_SERVICE_INFO_PLIST` | Inhalt von GoogleService-Info.plist | Firebase → iOS-App |
| `GOOGLE_SERVICES_JSON` | Inhalt von google-services.json | Firebase → Android-App |
| `ASC_API_KEY_P8`, `ASC_KEY_ID`, `ASC_ISSUER_ID` | Upload zu TestFlight | App Store Connect → Benutzer und Zugriff → Integrationen → API-Schlüssel (Rolle App-Manager) |
| `APPLE_TEAM_ID` | optional, Standard XBTG48D5VW | – |
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | Android signieren | eigener Upload-Keystore (gut aufbewahren!) |
| `PLAY_SERVICE_ACCOUNT_JSON` | Upload zu Google Play | Google Cloud → Dienstkonto → JSON-Schlüssel; in Play Console → Nutzer und Berechtigungen einladen (Releases verwalten) |
| `MYNA_SITE_TOKEN` | Webseite aktualisieren | GitHub → Settings → Developer settings → Fine-grained token, nur Repository **mynalingua**, «Contents: Read and write» |
| `MYNA_CONFIG_JSON` | Alternative: alles in einem | nur falls die Einzel-Secrets nicht genutzt werden |

## Danach klicken
**Apple**
1. App Store Connect → MynaLingua → TestFlight: Build erscheint nach ca. 10–30 Min. Auf dem iPhone mit TestFlight testen.
2. Reiter **App Store** → Version (z. B. 1.0.1) → **Build** auswählen → **Zur Prüfung einreichen**.
3. Beim ersten Mal: Abos (monatlich/jährlich) zur selben Prüfung hinzufügen.

**Google**
1. Play Console → MynaLingua → Testen → **Interner Test**.
2. Bei `draft`: **Release bearbeiten → Überprüfen → Einführung starten**.
3. Für die Öffentlichkeit: Release **auf Produktion übertragen** → zur Prüfung senden.
4. Beim allerersten Mal muss das AAB einmal **manuell** in der Play Console hochgeladen werden (Google-Regel); danach funktioniert der automatische Upload.

**Webseite**: nichts zu tun – wird automatisch veröffentlicht (sonst Zip `site-upload` von Hand hochladen).

## Test-Builds
`ios.yml` und `android.yml` laufen bei jedem Push nur als Prüf-Build, ohne Upload.
