import assert from 'node:assert/strict';
import { test } from 'node:test';

test('homepage presents the portfolio and keeps its contact actions', async () => {
  const response = await fetch('http://127.0.0.1:3000/');
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /Portfolio &amp; Use Cases/);
  assert.match(html, /In Vorbereitung/);
  assert.match(html, /Vorschau · nur Testdaten/);
  assert.match(html, /href="https:\/\/www\.instagram\.com\/dons\.cafe\.bistro\/\?hl=en"/);
  assert.match(html, /href="https:\/\/raum5\.tech\/rechnungen\/"/);
  assert.doesNotMatch(html, /href="https:\/\/raum5\.tech\/dons/);
  assert.match(html, /Prozessoptimierung im Gesundheitssektor/);
  assert.match(html, /href="#cases"[^>]*>Portfolio ansehen/);
  assert.match(html, /href="#contact"[^>]*>Projekt anfragen/);
  assert.match(html, /href="#contact"[^>]*>Intro-Call buchen/);
});
