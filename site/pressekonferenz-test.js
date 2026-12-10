'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const conf = require('./pressekonferenz.js');
const index = require('./faktenindex.js');
const base = '../faktenchecks/jnmFdSYPBeo/';
const meta = require(base + 'video.json');
const data = require(base + 'strukturiert/aussagen.json');

test('AfD-Pressekonferenz und BILD berechnen unabhängige Ampeln ohne Änderung der Quelldaten', () => {
  const snapshot = JSON.stringify(data);
  const publisher = index.rate(data, meta);
  const r = conf.report(meta, data);
  assert.equal(publisher.indexed, 8);
  assert.equal(r.rating.indexed, 21);
  assert.equal(r.rating.pending, 9);
  assert.equal(r.rating.key, 'vorlaeufig');
  assert.equal(r.rating.minIndexed, publisher.minIndexed);
  const pick = id => r.items.find(x => x.claim.id.endsWith(id));
  assert.deepEqual(pick('A0012').names, ['Alice Weidel']);
  assert.equal(pick('A0012').claim.verdict, 'Widerlegt');
  assert.equal(publisher.contributions.some(c => c.id.endsWith('A0012')), false);
  assert.equal(publisher.contributions.some(c => c.id.endsWith('A0001')), true);
  assert.deepEqual(pick('A0001').names, ['Tino Chrupalla','Alice Weidel']);
  for (const id of ['A0002','A0026','A0027','A0041','A0046','A0047','A0048']) assert.equal(pick(id), undefined, id);
  assert.equal(JSON.stringify(data), snapshot);
  const html = conf.render(meta, data, meta.videoId);
  assert.match(html, /Pressekonferenz: AfD mit Alice Weidel und Tino Chrupalla/);
  assert.match(html, /Ampel der Pressekonferenz: Grau/);
  assert.match(html, /A0012">[^<]+<\/a> <span class="badge plain">Widerlegt/);
  assert.match(html, /nicht gegen BILD/);
});

test('Grenzen, Sprecher und Aussagerollen strikt auf eigenen Beitrag abgrenzen', () => {
  const p = meta.pressConference;
  const item = (startSeconds, fields = {}) => ({ startSeconds, candidateSpeakerId: 'SP01', attributionStatus: 'Plausibel', role: 'Behauptung', roleStatus: 'Plausibel', ...fields });
  const a = item(p.startSeconds);
  const b = item(p.endSeconds - 1, { attributionStatus: 'Bestätigt', speakerId: 'SP02', candidateSpeakerId: 'SP04' });
  assert.deepEqual(conf.matches({ occurrences: [
    item(p.startSeconds - 1), a, b, item(p.endSeconds),
    item(500, { candidateSpeakerId:'SP04' }), item(501, { attributionStatus:'Ungeklärt' }),
    item(502, { roleStatus:'Ungeklärt' }), item(503, { role:'Rückfrage' }),
    item(504, { role:'Fremdbezug' }), item(505, { role:'Zurückweisung' }),
  ] }, p), [a,b]);
});

test('fehlende Metadaten bleiben neutral; ungültige Zuordnungen werden nicht dargestellt', () => {
  assert.equal(conf.validate(meta, data), null);
  assert.equal(conf.render({}, data, 'x'), '');
  for (const override of [{ startSeconds: -1 }, { endSeconds: 10000 }, { label: ' ' }, { speakerIds:['SP04'] }, { speakerIds:['SP02','SP02'] }]) {
    const m = { ...meta, pressConference: { ...meta.pressConference, ...override } };
    assert.ok(conf.validate(m,data));
    assert.equal(conf.report(m,data), null);
  }
  assert.doesNotMatch(conf.render({...meta, channel:'<script>'},data,meta.videoId), /<script>/);
});
