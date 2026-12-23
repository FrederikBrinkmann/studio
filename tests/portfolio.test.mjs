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
  assert.match(html, /Die öffentliche Vorschau ist nur für Testdaten gedacht\./);
  assert.match(html, /RAUM5 Rechnung: Vorschau öffnen/);
  assert.doesNotMatch(html, /zugriffsbeschränkt/);
  assert.match(html, /LLM-Adapter-Pipeline/);
  assert.match(html, /href="https:\/\/raum5\.tech\/inbound\/"[^>]*>Inbound Lab ansehen/);
  assert.doesNotMatch(html, /github\.com\/FrederikBrinkmann\/LLM-Adapter-Pipeline/);
  assert.match(html, /Prozessoptimierung im Gesundheitssektor/);
  assert.match(html, /href="#cases"[^>]*>Portfolio ansehen/);
  assert.match(html, /href="#contact"[^>]*>Projekt anfragen/);
  assert.match(html, /href="#contact"[^>]*>Intro-Call buchen/);
  assert.doesNotMatch(html, /privaten RAUM5-Matrix-Kontaktraum|Ende-zu-Ende-verschlüsselt/);
  assert.match(html, /Das Kontaktformular ist derzeit nicht verfügbar\. Nachrichten werden nicht angenommen\./);
  assert.match(html, /href="\/datenschutz"[^>]*>Datenschutz/);
});

const THIRD_PARTY = /fonts\.googleapis\.com|fonts\.gstatic\.com|openstreetmap\.org\/export|google\.[a-z.]+\/maps|maps\.google|<iframe/i;

async function page(path) {
  const response = await fetch(`http://127.0.0.1:3000${path}`);
  return { status: response.status, html: await response.text() };
}

test('every route renders the legal footer and loads no third-party resources', async () => {
  for (const [path, status] of [
    ['/', 200],
    ['/impressum', 200],
    ['/datenschutz', 200],
    ['/diese-seite-gibt-es-nicht', 404],
  ]) {
    const { status: actual, html } = await page(path);
    assert.equal(actual, status, path);
    assert.match(html, /<footer/, `${path}: footer missing`);
    assert.match(html, /href="\/impressum"[^>]*>Impressum/, `${path}: Impressum link missing`);
    assert.match(html, /href="\/datenschutz"[^>]*>Datenschutz/, `${path}: Datenschutz link missing`);
    assert.doesNotMatch(html, THIRD_PARTY, `${path}: third-party resource found`);
    assert.match(html, /\/_next\/static\/media\/[^"]+\.woff2/, `${path}: self-hosted font missing`);
  }
});

test('impressum names the provider without embedding a map', async () => {
  const { html } = await page('/impressum');
  assert.match(html, /Angaben gemäß § 5 DDG/);
  assert.match(html, /Feldstraße 38/);
  assert.match(html, /\+49 431 67937060/);
  assert.match(
    html,
    /href="https:\/\/www\.openstreetmap\.org\/\?[^"]*"[^>]*rel="noopener noreferrer"[^>]*>Auf OpenStreetMap anzeigen/,
  );
  assert.match(html, /Stand: Dezember 2026/);
});

test('datenschutz is complete and has no open placeholders', async () => {
  const { html } = await page('/datenschutz');
  assert.doesNotMatch(html, /noch zu prüfen|keine Zugriffsliste/i);
  assert.match(html, /14 Tagen/);
  assert.match(html, /Widerspruchsrecht nach Art\. 21 DSGVO/);
  assert.match(html, /Unabhängiges Landeszentrum für Datenschutz Schleswig-Holstein/);
  assert.match(html, /href="\/rechnungen\/datenschutz"/);
  assert.match(html, /Webanalyse mit Umami/);
  assert.match(html, /Plus Five Five, Inc\./);
  assert.match(html, /EU-US Data Privacy Framework/);
  assert.doesNotMatch(html, /Matrix/);
  assert.match(html, /Stand: 23\. Dezember 2026/);
});

test('contact form links the privacy notice', async () => {
  const { html } = await page('/');
  assert.match(html, /href="\/datenschutz"[^>]*>Datenschutzerklärung/);
});
