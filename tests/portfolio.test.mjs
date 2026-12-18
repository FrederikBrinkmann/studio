import assert from 'node:assert/strict';
import { test } from 'node:test';

test('homepage presents the portfolio and keeps its contact actions', async () => {
  const response = await fetch('http://127.0.0.1:3000/');
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /Portfolio &amp; Use Cases/);
  assert.match(html, /Ein Prototyp für Catering und digitale Bestellungen\./);
  assert.doesNotMatch(html, /In Vorbereitung|Das Webangebot wird vorbereitet/);
  assert.match(html, /Vorschau · nur Testdaten/);
  assert.match(html, /href="https:\/\/raum5\.tech\/dons\/"[^>]*>Don&#x27;s Café: Prototyp öffnen/);
  assert.match(html, /href="https:\/\/raum5\.tech\/rechnungen\/"/);
  assert.match(html, /Die Vorschau ist zugriffsbeschränkt\./);
  assert.match(html, /RAUM5 Rechnung: zugriffsbeschränkte Vorschau/);
  assert.match(html, /Prozessoptimierung im Gesundheitssektor/);
  assert.match(html, /href="#cases"[^>]*>Portfolio ansehen/);
  assert.match(html, /href="#contact"[^>]*>Projekt anfragen/);
  assert.match(html, /href="#contact"[^>]*>Intro-Call buchen/);
  assert.match(html, /privaten RAUM5-Matrix-Kontaktraum/);
  assert.match(html, /nicht Ende-zu-Ende-verschlüsselt/);
});
