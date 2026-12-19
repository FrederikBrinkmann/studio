import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impressum",
};

const osmUrl =
  "https://www.openstreetmap.org/?mlat=54.335115&mlon=10.140593#map=17/54.335115/10.140593";

export default function Impressum() {
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="mb-4 text-3xl font-bold">Impressum</h1>
      <div className="legal-text">
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          Martin Brucker &amp; Frederik Brinkmann
          <br />
          Feldstraße 38
          <br />
          24105 Kiel
        </p>
        <p>
          <a href={osmUrl} target="_blank" rel="noopener noreferrer">
            Auf OpenStreetMap anzeigen
          </a>
        </p>

        <h2>Kontakt</h2>
        <p>
          Telefon: <a href="tel:+4943167937060">+49 431 67937060</a>
          <br />
          E-Mail:{" "}
          <a href="mailto:martinmartin@raum5.tech">martinmartin@raum5.tech</a>
          <br />
          E-Mail:{" "}
          <a href="mailto:fredfred@raum5.tech">fredfred@raum5.tech</a>
        </p>

        <h2>Haftung für Inhalte</h2>
        <p>
          Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte
          auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach
          §§ 8 bis 10 DDG sind wir jedoch nicht verpflichtet, übermittelte oder
          gespeicherte fremde Informationen zu überwachen oder nach Umständen zu
          forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
          Verpflichtungen zur Entfernung oder Sperrung der Nutzung von
          Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt.
          Sobald uns eine konkrete Rechtsverletzung bekannt wird, entfernen wir
          die betreffenden Inhalte umgehend.
        </p>

        <h2>Haftung für Links</h2>
        <p>
          Diese Website enthält Links zu externen Websites Dritter, auf deren
          Inhalte wir keinen Einfluss haben. Für diese fremden Inhalte ist stets
          der jeweilige Anbieter oder Betreiber der verlinkten Seiten
          verantwortlich. Sobald uns Rechtsverletzungen bekannt werden,
          entfernen wir derartige Links umgehend.
        </p>

        <p className="mt-10 text-sm text-muted-foreground">
          Stand: Dezember 2026
        </p>
      </div>
    </main>
  );
}
