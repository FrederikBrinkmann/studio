import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
};

export default function Datenschutz() {
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="mb-4 text-3xl font-bold">Datenschutzerklärung</h1>
      <div className="legal-text">
        <p>
          Mit dieser Datenschutzerklärung informieren wir Sie gemäß Art. 13
          DSGVO darüber, welche personenbezogenen Daten wir beim Besuch der
          Website raum5.tech verarbeiten, zu welchen Zwecken und auf welcher
          Rechtsgrundlage dies geschieht und welche Rechte Sie haben.
        </p>

        <h2>1. Verantwortliche</h2>
        <p>
          Martin Brucker &amp; Frederik Brinkmann
          <br />
          Feldstraße 38
          <br />
          24105 Kiel
          <br />
          Telefon: <a href="tel:+4943167937060">+49 431 67937060</a>
          <br />
          E-Mail:{" "}
          <a href="mailto:martinmartin@raum5.tech">martinmartin@raum5.tech</a>
          <br />
          E-Mail:{" "}
          <a href="mailto:fredfred@raum5.tech">fredfred@raum5.tech</a>
        </p>
        <p>
          Weitere Angaben finden Sie im{" "}
          <Link href="/impressum">Impressum</Link>.
        </p>

        <h2>2. Hosting und Empfänger</h2>
        <p>
          Wir betreiben diese Website auf eigener Infrastruktur in unserem Büro
          in Kiel. Für den Betrieb der Website setzen wir keine
          Auftragsverarbeiter ein. Eine Ausnahme bildet das Kontaktformular:
          Nachrichten, die Sie uns darüber senden, stellen wir mithilfe des
          E-Mail-Versanddienstes Resend zu, den wir als Auftragsverarbeiter
          einsetzen; dabei werden Daten in die USA übermittelt (Einzelheiten
          in Abschnitt 4). Im Übrigen geben wir die bei der Nutzung der
          Website anfallenden Daten nicht an Dritte weiter, es sei denn, wir
          sind gesetzlich dazu verpflichtet, und übermitteln sie nicht in
          Drittländer außerhalb der EU bzw. des EWR.
        </p>

        <h2>3. Aufruf der Website und Server-Logdateien</h2>
        <p>
          Beim Aufruf der Website überträgt Ihr Browser technisch notwendige
          Verbindungsdaten, insbesondere Ihre IP-Adresse, damit die
          angeforderten Inhalte an Ihr Gerät ausgeliefert werden können.
          Unsere Website ist über einen vorgeschalteten Webserver (nginx als
          Reverse Proxy) erreichbar. Dieser protokolliert jeden Abruf in einer
          Zugriffsprotokolldatei mit folgenden Angaben:
        </p>
        <ul>
          <li>
            gekürzte IP-Adresse (bei IPv4 wird das letzte Oktett, bei IPv6
            werden die letzten 80 Bit auf null gesetzt),
          </li>
          <li>Datum und Uhrzeit des Abrufs,</li>
          <li>
            abgerufene Adresse (URL) sowie HTTP-Statuscode und übertragene
            Datenmenge,
          </li>
          <li>Referrer (die zuvor besuchte Seite, sofern übermittelt),</li>
          <li>User-Agent (Browser und Betriebssystem).</li>
        </ul>
        <p>
          Darüber hinaus schreibt der Webserver bei technischen Fehlern oder
          bei der Abwehr übermäßig vieler Anfragen Einträge in ein
          Fehlerprotokoll, die Ihre IP-Adresse enthalten können.
        </p>
        <p>
          Zweck dieser Verarbeitung ist die Auslieferung der Website, die
          Gewährleistung ihres stabilen und sicheren Betriebs sowie die
          Erkennung und Abwehr von Missbrauch und Angriffen. Rechtsgrundlage
          ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt in
          diesen Zwecken. Zugriffs- und Fehlerprotokolle werden spätestens nach
          14 Tagen gelöscht.
        </p>

        <h2>4. Kontaktformular</h2>
        <p>
          Über das Kontaktformular auf unserer Startseite können Sie uns eine
          Nachricht senden. Dabei verarbeiten wir die von Ihnen eingegebenen
          Angaben: Name, Unternehmen, E-Mail-Adresse und Nachricht (jeweils
          Pflichtangaben) sowie gegebenenfalls Ihren Wunsch nach einem
          Intro-Call. Wird das Formular als nicht verfügbar angezeigt, nimmt es
          keine Nachrichten an.
        </p>
        <p>
          Ihre Angaben werden verschlüsselt (HTTPS) an unseren Webserver in
          Kiel übermittelt. Ein lokaler Weiterleitungsdienst auf diesem Server
          prüft die Angaben erneut und stellt sie als E-Mail an unsere
          Postfächer{" "}
          <a href="mailto:martinmartin@raum5.tech">martinmartin@raum5.tech</a>{" "}
          und <a href="mailto:fredfred@raum5.tech">fredfred@raum5.tech</a> zu.
          Ihre E-Mail-Adresse tragen wir dabei als Antwortadresse ein, damit wir
          Ihnen direkt antworten können. Die E-Mail ist nicht
          Ende-zu-Ende-verschlüsselt; die Übertragung zwischen den beteiligten
          Servern erfolgt verschlüsselt, soweit diese das unterstützen. Der
          Weiterleitungsdienst speichert den Inhalt Ihrer Nachricht nicht; er
          protokolliert nur eine zufällige Anfrage-Kennung, den Zustellstatus
          und die Kennung der E-Mail beim Versanddienst und hält diese Kennung
          zusammen mit einem Prüfwert höchstens 24 Stunden im Arbeitsspeicher,
          um doppelte Zustellungen zu vermeiden.
        </p>
        <p>
          Für den Versand der E-Mails setzen wir den Dienst Resend der Plus Five
          Five, Inc., 2261 Market Street #5039, San Francisco, CA 94114, USA,
          als Auftragsverarbeiter (Art. 28 DSGVO) ein. Unser Server übermittelt
          Ihre Angaben dazu an die Programmierschnittstelle von Resend; Resend
          verarbeitet Daten nach eigenen Angaben überwiegend in den USA. Der
          Versand der E-Mails für unsere Domain raum5.tech erfolgt über die von
          Resend als Unterauftragsverarbeiter eingesetzte Infrastruktur von
          Amazon Web Services (Amazon SES) in der Region Irland (eu-west-1).
        </p>
        <p>
          Für die Übermittlung in die USA stützen wir uns auf den
          Angemessenheitsbeschluss der Europäischen Kommission zum
          EU-US Data Privacy Framework (Art. 45 DSGVO), unter dem Resend nach
          eigenen Angaben zertifiziert ist. Zusätzlich sieht der
          Auftragsverarbeitungsvertrag von Resend für Übermittlungen aus der EU
          die Standardvertragsklauseln der Europäischen Kommission vor (Art. 46
          Abs. 2 lit. c DSGVO).
        </p>
        <p>
          Die Verarbeitung erfolgt zur Bearbeitung Ihrer Anfrage auf Grundlage
          von Art. 6 Abs. 1 lit. b DSGVO, soweit Ihre Anfrage auf den Abschluss
          eines Vertrags oder auf vorvertragliche Maßnahmen gerichtet ist,
          ansonsten auf Grundlage unseres berechtigten Interesses an der
          Beantwortung von Anfragen (Art. 6 Abs. 1 lit. f DSGVO).
        </p>
        <p>
          Die E-Mail mit Ihrer Anfrage bewahren wir in unseren Postfächern auf,
          bis Ihre Anfrage abschließend bearbeitet ist; für die anschließende
          Löschung und etwaige gesetzliche Aufbewahrungspflichten gilt
          Abschnitt 5 entsprechend. Resend speichert die versandten E-Mails und
          zugehörige Versand- und Zustelldaten nach seinen eigenen
          Bedingungen.
        </p>
        <h3>Schutz vor Missbrauch</h3>
        <p>
          Um das Formular vor massenhaften Einsendungen zu schützen, begrenzen
          wir die Anzahl der Übermittlungen je Absender. Dazu bildet die
          Anwendung aus Ihrer IP-Adresse einen pseudonymen Hashwert (HMAC mit
          einem zufälligen Schlüssel, der nur im Arbeitsspeicher des laufenden
          Prozesses existiert). Dieser Wert wird ausschließlich im
          Arbeitsspeicher gehalten, nicht dauerhaft gespeichert und nach
          höchstens 15 Minuten, spätestens bei einem Neustart der Anwendung,
          gelöscht. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser
          berechtigtes Interesse ist die Verhinderung von Missbrauch.
        </p>

        <h2>5. Kontakt per E-Mail oder Telefon</h2>
        <p>
          Wenn Sie uns per E-Mail oder Telefon kontaktieren, verarbeiten wir
          die von Ihnen mitgeteilten Daten (insbesondere Name,
          Kontaktdaten und Inhalt Ihrer Anfrage), um Ihre Anfrage zu
          bearbeiten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit
          Ihre Anfrage auf den Abschluss eines Vertrags oder auf
          vorvertragliche Maßnahmen gerichtet ist, ansonsten Art. 6 Abs. 1
          lit. f DSGVO (berechtigtes Interesse an der Beantwortung von
          Anfragen).
        </p>
        <p>
          Wir löschen Ihre Anfrage, sobald sie abschließend bearbeitet ist,
          sofern keine gesetzlichen Aufbewahrungspflichten entgegenstehen.
          Unterliegt die Korrespondenz handels- oder steuerrechtlichen
          Aufbewahrungspflichten (§ 147 AO, § 257 HGB), bewahren wir sie für
          die dort vorgeschriebene Dauer von sechs bzw. zehn Jahren auf und
          löschen sie anschließend.
        </p>

        <h2>6. Webanalyse mit Umami</h2>
        <p>
          Um zu verstehen, welche Inhalte unserer Website genutzt werden und
          woher Besucher kommen, setzen wir die Open-Source-Software Umami zur
          Reichweitenmessung ein. Umami betreiben wir selbst auf unserem eigenen
          Server in Kiel; ein Drittanbieter ist nicht beteiligt, und eine
          Übermittlung in Drittländer findet nicht statt. Die Instanz ist so
          eingestellt, dass sie keine Verbindungen zu externen Diensten aufbaut
          und keine Nutzungsdaten an den Hersteller der Software übermittelt.
        </p>
        <p>
          Das Analyse-Skript wird von derselben Domain wie die Website geladen
          (/u/script.js) und übermittelt Seitenaufrufe an dieselbe Domain
          (/u/api/send), von wo sie an unsere Umami-Instanz weitergeleitet
          werden. Je Seitenaufruf werden dabei folgende Angaben verarbeitet:
        </p>
        <ul>
          <li>
            aufgerufener Seitenpfad (ohne URL-Parameter und ohne Sprungmarke)
            und Seitentitel,
          </li>
          <li>Referrer (die Website, von der Sie zu uns gelangt sind),</li>
          <li>Browser, Betriebssystem, Gerätetyp und Bildschirmgröße,</li>
          <li>Spracheinstellung des Browsers,</li>
          <li>
            aus der IP-Adresse abgeleitete Angaben zu Land, Region und Stadt.
          </li>
        </ul>
        <p>
          Ihre IP-Adresse wird von Umami nicht gespeichert. Um Seitenaufrufe
          innerhalb eines Tages einem Besuch zuordnen zu können, bildet Umami
          eine pseudonyme Sitzungskennung als Hashwert aus Website-Kennung,
          IP-Adresse, User-Agent und einem geheimen Salt, der täglich wechselt.
          Nach dem Wechsel können Ihre Besuche nicht mehr tagesübergreifend
          miteinander verknüpft werden. Umami setzt keine Cookies und speichert
          keine Daten in Ihrem Browser; das Skript prüft lediglich, ob im Local
          Storage Ihres Browsers ein Opt-out-Eintrag („umami.disabled“)
          vorhanden ist. Ist in Ihrem Browser die Einstellung „Do Not Track“
          aktiviert, werden keine Daten übermittelt.
        </p>
        <p>
          Wir werten die Daten ausschließlich zusammengefasst zu statistischen
          Zwecken aus, etwa welche Seiten genutzt werden und über welche
          Websites Besucher zu uns gelangen. Wir nutzen sie nicht, um Personen
          zu identifizieren, bilden keine Profile, verwenden sie nicht für
          Werbe- oder Marketingzwecke und geben sie nicht weiter. Zugriff auf
          die Statistiken haben nur Mitarbeitende von RAUM5 nach Anmeldung mit
          Mehr-Faktor-Authentifizierung. Die Rohdaten der einzelnen
          Seitenaufrufe werden nach 13 Monaten automatisch gelöscht.
        </p>
        <p>
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes
          Interesse liegt in der Reichweitenmessung sowie der bedarfsgerechten
          Gestaltung und Verbesserung unseres Angebots. Sie können dieser
          Verarbeitung jederzeit widersprechen (Art. 21 DSGVO), etwa indem Sie
          in Ihrem Browser „Do Not Track“ aktivieren oder uns über die in
          Abschnitt 1 genannten Kontaktdaten benachrichtigen.
        </p>

        <h2>7. Cookies, lokale Speicherung und Drittinhalte</h2>
        <p>
          Diese Website setzt keine Cookies und legt keine Daten im lokalen
          Speicher Ihres Browsers ab (z. B. Local Storage oder Session
          Storage); wir verwenden keine Cookies oder vergleichbaren
          Technologien, die Informationen auf Ihrem Endgerät speichern. Zur
          selbst betriebenen Reichweitenmessung mit Umami siehe Abschnitt 6;
          darüber hinaus verwenden wir keine Analyse- oder Tracking-Werkzeuge
          und keine Werbedienste. Ein Cookie-Banner verwenden wir nicht. Für
          RAUM5 Rechnung gelten die gesonderten Hinweise in Abschnitt 9.
        </p>
        <p>
          Wir binden keine Inhalte von Drittanbietern ein. Insbesondere werden
          Schriftarten von unserem eigenen Server ausgeliefert; beim Aufruf der
          Website werden keine Verbindungen zu Google Fonts, Kartendiensten
          oder anderen Drittanbietern aufgebaut. Auf der Impressumsseite
          verweisen wir lediglich mit einem einfachen Link auf OpenStreetMap;
          erst wenn Sie diesem Link folgen, wird die Website von OpenStreetMap
          aufgerufen.
        </p>

        <h2>8. Externe Links</h2>
        <p>
          Diese Website enthält Links zu anderen Websites. Beim Öffnen eines
          solchen Links verlassen Sie unsere Website; für die Verarbeitung
          Ihrer Daten gelten dann die Datenschutzhinweise des jeweiligen
          Anbieters.
        </p>

        <h2>9. RAUM5 Rechnung</h2>
        <p>
          Für unseren Dienst RAUM5 Rechnung unter raum5.tech/rechnungen gelten
          ergänzend die{" "}
          <a href="/rechnungen/datenschutz">
            Datenschutzhinweise zu RAUM5 Rechnung
          </a>
          .
        </p>

        <h2>10. Pflicht zur Bereitstellung, automatisierte Entscheidungen</h2>
        <p>
          Die Bereitstellung personenbezogener Daten ist weder gesetzlich noch
          vertraglich vorgeschrieben. Ohne die Übertragung Ihrer IP-Adresse
          kann die Website jedoch technisch nicht ausgeliefert werden. Wenn Sie
          uns kontaktieren, benötigen wir Ihre Kontaktdaten, um Ihre Anfrage
          beantworten zu können. Eine automatisierte Entscheidungsfindung
          einschließlich Profiling im Sinne von Art. 22 DSGVO findet nicht
          statt.
        </p>

        <h2>11. Ihre Rechte</h2>
        <p>
          Sie haben gegenüber uns unter den jeweiligen gesetzlichen
          Voraussetzungen folgende Rechte hinsichtlich der Sie betreffenden
          personenbezogenen Daten:
        </p>
        <ul>
          <li>Recht auf Auskunft (Art. 15 DSGVO),</li>
          <li>Recht auf Berichtigung (Art. 16 DSGVO),</li>
          <li>Recht auf Löschung (Art. 17 DSGVO),</li>
          <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
          <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO),</li>
          <li>Recht auf Widerspruch gegen die Verarbeitung (Art. 21 DSGVO).</li>
        </ul>
        <p>
          Zur Ausübung Ihrer Rechte genügt eine formlose Nachricht an die oben
          genannten Kontaktdaten.
        </p>

        <div className="mb-4 rounded-md border border-primary/50 p-4">
          <h3 className="!mt-0">Widerspruchsrecht nach Art. 21 DSGVO</h3>
          <p className="!mb-0 font-medium">
            Soweit wir Ihre personenbezogenen Daten auf Grundlage von Art. 6
            Abs. 1 lit. f DSGVO (berechtigte Interessen) verarbeiten, haben Sie
            das Recht, aus Gründen, die sich aus Ihrer besonderen Situation
            ergeben, jederzeit gegen diese Verarbeitung Widerspruch einzulegen.
            Wir verarbeiten Ihre Daten dann nicht mehr, es sei denn, wir können
            zwingende schutzwürdige Gründe für die Verarbeitung nachweisen, die
            Ihre Interessen, Rechte und Freiheiten überwiegen, oder die
            Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung
            von Rechtsansprüchen.
          </p>
        </div>

        <h3>Beschwerderecht bei einer Aufsichtsbehörde</h3>
        <p>
          Sie haben das Recht, sich bei einer Datenschutzaufsichtsbehörde über
          die Verarbeitung Ihrer personenbezogenen Daten zu beschweren
          (Art. 77 DSGVO). Die für uns zuständige Aufsichtsbehörde ist:
        </p>
        <p>
          Unabhängiges Landeszentrum für Datenschutz Schleswig-Holstein (ULD)
          <br />
          Holstenstraße 98
          <br />
          24103 Kiel
        </p>

        <p className="mt-10 text-sm text-muted-foreground">
          Stand: 23. Dezember 2026
        </p>
      </div>
    </main>
  );
}
