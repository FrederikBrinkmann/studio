# Little Website Project 

We have our own Room now, so i thought we needed a seroius internet 

## Kontaktformular und SMTP

Das Kontaktformular benötigt zur **Laufzeit** `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASS` und `RECIPIENT_EMAIL_1`; `RECIPIENT_EMAIL_2` ist
optional. `SMTP_USER` ist die Absenderadresse und muss eine E-Mail-Adresse
sein. Port 465 verwendet implizites TLS, alle anderen Ports erzwingen STARTTLS
mit Zertifikatsprüfung. Fehlende oder ungültige Einstellungen und abgelehnte
Empfänger werden als Fehler gemeldet; bei teilweiser Zustellung kann ein
erneuter Versuch bereits erreichte Empfänger erneut anschreiben.

Für Compose wird eine **externe**, nicht im Repository oder Build-Kontext
liegende Env-Datei benötigt. `STUDIO_RUNTIME_ENV_FILE` bezeichnet ihren
absoluten Pfad. Compose 2.30.0 oder neuer liest sie mit `format: raw`:
Einträge im Format `NAME=Wert` ohne Anführungszeichen werden unverändert
übernommen, einschließlich `$`-Zeichen. Die Datei enthält ausschließlich
Runtime-Konfiguration, keine Build-Argumente. Docker-Administratoren können
Container-Umgebungsvariablen trotzdem lesen.

Vor einem Produktivtest muss ein Administrator:

1. Die bisherigen, möglicherweise offengelegten SMTP-Zugangsdaten beim Anbieter
   rotieren und den Zugang sowie Absender und Empfänger prüfen.
2. Die bestehende Server-Datei und ihre Kopien absichern und eine externe
   Runtime-Env-Datei mit den genannten Variablen anlegen; nur der für Compose
   zuständige Benutzer bzw. Administrator darf sie lesen (z. B. Modus `600`).
    Geheimnisse nicht in Git, Build-Argumente oder Logs schreiben. Im Env-File
    z. B. `SMTP_HOST=smtp.ionos.com` und `SMTP_PORT=587` setzen; die übrigen
    Werte stammen aus der administrativen Konfiguration.
3. Die Compose-Konfiguration mit dem bestehenden Deployment abgleichen
   (Image/Build, Port und Netzwerk) und die Datei über `env_file` einbinden.
   Die beiliegende Compose-Datei ist ein eigenständiges Beispiel und ersetzt
    nicht ungeprüft die bestehende Server-Konfiguration. Ein `environment`-Eintrag
    für dieselben Schlüssel überschreibt `env_file` und darf keine leeren oder
    veralteten Werte erzwingen. Den Dienst anschließend mit der neuen
    Runtime-Konfiguration neu erstellen. Für das eigenständige Beispiel lauten
    die Befehle:

    ```sh
    export STUDIO_RUNTIME_ENV_FILE=/absoluter/pfad/ausserhalb/des/build-kontexts
    docker compose --env-file /dev/null up -d --build --force-recreate
    ```

    Keine Ausgabe von `docker compose config` oder Container-Umgebungsvariablen
    veröffentlichen: sie kann Zugangsdaten enthalten.
4. Erst danach die TLS- und SMTP-Authentifizierung und mit ausdrücklich
   freigegebenen Empfängern die Zustellung testen. Ein früherer `EAUTH`-Fehler
   beweist keine erfolgreiche Anmeldung; der laufende Container hatte keine
   SMTP-Variablen.
