import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
};

export default function Datenschutz() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Datenschutzerklärung</h1>
      <div className="prose prose-invert">
        <p>
          Hier informieren wir Sie darüber, wie personenbezogene Daten bei der
          Nutzung dieser Website verarbeitet werden.
        </p>

        <h2>Verantwortliche</h2>
        <p>
          Martin Brucker &amp; Frederik Brinkmann
          <br />
          Feldstraße 38
          <br />
          24105 Kiel
          <br />
          E-Mail:{" "}
          <a href="mailto:martinmartin@raum5.tech">martinmartin@raum5.tech</a>
          <br />
          E-Mail:{" "}
          <a href="mailto:fredfred@raum5.tech">fredfred@raum5.tech</a>
        </p>

        <h2>Bereitstellung der Website</h2>
        <p>
          Wir betreiben die Website auf eigener Infrastruktur in unserem Büro.
          Beim Aufruf werden technisch notwendige Verbindungsdaten, insbesondere
          Ihre IP-Adresse, übertragen, damit die angeforderten Inhalte an Ihr
          Gerät ausgeliefert werden können. Die Anwendung selbst führt keine
          Zugriffsliste mit IP-Adressen. Ob und wie lange Daten auf anderen
          Infrastrukturkomponenten gespeichert werden, ist noch zu prüfen.
          Die Verarbeitung zur Bereitstellung und zum sicheren Betrieb erfolgt
          auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes
          Interesse ist der sichere Betrieb der Website.
        </p>

        <h2>Kontaktaufnahme</h2>
        <p>
          Wenn Sie das Kontaktformular nutzen, verarbeiten wir Ihren Namen, Ihr
          Unternehmen, Ihre E-Mail-Adresse, Ihre Nachricht und gegebenenfalls
          Ihren Wunsch nach einem Intro-Call zur Bearbeitung Ihrer Anfrage.
          Das Formular übermittelt die Angaben an unseren Server; dieser
          leitet sie über einen lokal zugriffsbeschränkten Relay an die
          Matrix-API und unseren privaten RAUM5-Kontaktraum auf dem
          konfigurierten Matrix-Homeserver weiter. Das Relay verschlüsselt die
          Nachricht vor dem Versand Ende-zu-Ende; wenn es die Verschlüsselung
          nicht bestätigen kann, wird die Anfrage nicht als zugestellt
          gemeldet. Das Relay verarbeitet die Angaben dazu vorübergehend im
          Arbeitsspeicher. Nur Mitglieder des Raums können die verschlüsselte
          Nachricht entschlüsseln. Anbieter, Serverstandort und mögliche
          Drittlandübermittlungen des Homeservers sowie die Speicherdauer der
          Nachrichten im Raum sind noch zu prüfen. Die Website speichert die
          Kontaktangaben nicht zusätzlich; zur Missbrauchsabwehr hält sie
          höchstens 15 Minuten eine mit einem flüchtigen Schlüssel
          pseudonymisierte Kennung der IP-Adresse im Arbeitsspeicher. Auch bei
          einer direkten E-Mail verarbeiten wir die von Ihnen übermittelten
          Daten zur Bearbeitung Ihrer Anfrage.
        </p>
        <p>
          Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO,
          soweit Ihre Anfrage auf einen Vertrag oder vorvertragliche Maßnahmen
          gerichtet ist, ansonsten auf Grundlage unseres berechtigten Interesses
          an der Bearbeitung von Anfragen nach Art. 6 Abs. 1 lit. f DSGVO. Die
          konkrete Speicherdauer für Anfragen und gegebenenfalls geltende
          Aufbewahrungspflichten sind noch zu prüfen.
        </p>

        <h2>Google Fonts</h2>
        <p>
          Diese Website lädt Schriftarten von Google Fonts. Dabei verbindet sich
          Ihr Browser mit Servern von Google und übermittelt insbesondere Ihre
          IP-Adresse und technische Anfragedaten. Anbieter ist Google Ireland
          Limited; eine Verarbeitung durch Google in Drittländern, insbesondere
          den USA, ist möglich. Die Einbindung dient einer einheitlichen
          Darstellung der Website und erfolgt auf Grundlage unseres berechtigten
          Interesses nach Art. 6 Abs. 1 lit. f DSGVO. Weitere Informationen
          finden Sie in der{" "}
          <a href="https://policies.google.com/privacy?hl=de">
            Datenschutzerklärung von Google
          </a>.
        </p>

        <h2>OpenStreetMap</h2>
        <p>
          Auf der Impressumsseite ist eine Karte von OpenStreetMap eingebunden.
          Beim Aufruf dieser Seite verbindet sich Ihr Browser mit
          openstreetmap.org und übermittelt insbesondere Ihre IP-Adresse und
          technische Anfragedaten. Die Einbindung dient der Darstellung unseres
          Standorts und erfolgt auf Grundlage unseres berechtigten Interesses
          nach Art. 6 Abs. 1 lit. f DSGVO. Weitere Informationen bietet die{" "}
          <a href="https://osmfoundation.org/wiki/Privacy_Policy">
            Datenschutzerklärung der OpenStreetMap Foundation
          </a>.
        </p>

        <h2>Externe Links</h2>
        <p>
          Beim Öffnen eines Links zu einer anderen Website gelten die
          Datenschutzhinweise des jeweiligen Anbieters.
        </p>

        <h2>Ihre Rechte</h2>
        <p>
          Sie haben unter den gesetzlichen Voraussetzungen das Recht auf
          Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und
          Datenübertragbarkeit sowie das Recht, einer Verarbeitung zu
          widersprechen. Eine erteilte Einwilligung können Sie jederzeit für die
          Zukunft widerrufen. Zudem haben Sie das Recht, sich bei einer
          Datenschutzaufsichtsbehörde zu beschweren. Für Anfragen zu Ihren
          Rechten wenden Sie sich bitte an die oben genannten Kontaktdaten.
        </p>
      </div>
    </div>
  );
}
