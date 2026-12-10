/* Politik-Hauptportal: Zusatzwertung für einen redaktionell abgegrenzten Pressekonferenz-Abschnitt. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./faktenindex.js'));
  else root.FactConference = factory(root.FactIndex);
})(typeof self !== 'undefined' ? self : this, function (index) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function validate(meta, data) {
    const p = meta?.pressConference;
    if (p === undefined) return null;
    const duration = data?.scope?.durationSeconds;
    if (!p || typeof p !== 'object' || !Number.isInteger(p.startSeconds) || !Number.isInteger(p.endSeconds) ||
        p.startSeconds < 0 || p.endSeconds <= p.startSeconds || !Number.isFinite(duration) || p.endSeconds > duration ||
        typeof p.label !== 'string' || !p.label.trim() || !Array.isArray(p.speakerIds) || !p.speakerIds.length) {
      return 'pressConference braucht einen gültigen Zeitabschnitt, eine Bezeichnung und mindestens eine Sprecher-ID.';
    }
    const named = new Set((data.speakers || []).filter(s => typeof s.name === 'string' && s.name.trim()).map(s => s.id));
    if (new Set(p.speakerIds).size !== p.speakerIds.length || p.speakerIds.some(id => !named.has(id))) {
      return 'pressConference.speakerIds müssen eindeutig und im Prüfdatenbestand namentlich erfasst sein.';
    }
    return null;
  }

  /* Nur eigene, einer benannten Person zugeordnete Behauptungen im Abschnitt. Rückfragen/Zitate zählen nicht. */
  function matches(claim, p) {
    if (!p) return [];
    return (claim.occurrences || []).filter(o => {
      const who = o.attributionStatus === 'Bestätigt' ? o.speakerId :
        o.attributionStatus === 'Plausibel' ? o.candidateSpeakerId : null;
      return who && p.speakerIds.includes(who) &&
        o.startSeconds >= p.startSeconds && o.startSeconds < p.endSeconds &&
        o.role === 'Behauptung' && ['Bestätigt', 'Plausibel'].includes(o.roleStatus);
    });
  }
  function report(meta, data) {
    const p = meta?.pressConference;
    if (!p || !data || validate(meta, data)) return null;
    const speakers = new Map((data.speakers || []).map(s => [s.id, s.name]));
    const items = (data.claims || []).flatMap(claim => {
      const occurrences = matches(claim, p);
      if (!occurrences.length) return [];
      const names = [...new Set(occurrences.map(o => speakers.get(o.speakerId && o.attributionStatus === 'Bestätigt' ? o.speakerId : o.candidateSpeakerId)))];
      return [{ claim, names, occurrences }];
    });
    /* Die Zurechnung im Original bleibt erhalten. Nur die Auswertungskopie enthält die Aussagen als eigene
       Aussagen des Pressekonferenz-Abschnitts. Bei eigener Wiederholung in beiden Abschnitten je einmal. */
    const projected = items.map(({ claim, occurrences }) => ({ ...claim, occurrences, attribution: undefined }));
    const rating = index.rate({ claims: projected, scope: { durationSeconds: p.endSeconds - p.startSeconds } }, null);
    return { label: p.label, items, rating };
  }
  function render(meta, data, videoId) {
    const r = report(meta, data);
    if (!r) return '';
    const n = r.rating, channel = meta.channel || 'der übertragende Sender';
    const item = ({ claim, names, occurrences }) => `<li><strong>${esc(names.join(' / '))}:</strong> <a href="#/video/${esc(videoId)}/aussage/${esc(claim.id)}">${esc(claim.description)}</a> <span class="badge plain">${esc(claim.verdict || (claim.status === 'Offen' ? 'Noch nicht geprüft' : claim.status))}</span>${occurrences.some(o => o.attributionStatus !== 'Bestätigt') ? ' <span class="small muted">(Sprecherzuordnung plausibel)</span>' : ''}</li>`;
    return `<section class="section prose-plain" aria-labelledby="pressekonferenz-auswertung">
      <h2 id="pressekonferenz-auswertung">Pressekonferenz: ${esc(r.label)}</h2>
      <p>Hier werden die Aussagen der am Podium erfassten Sprecher geprüft. Ihre Aussagen zählen nicht gegen ${esc(channel)}, wenn der Sender sie nur überträgt. Fragen aus dem Pressepublikum bleiben davon getrennt.</p>
      <div class="ampel ampel-${esc(n.key)} ampel-big" data-conference-ampel="${esc(n.key)}">
        <span class="ampel-lights" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="ampel-text"><strong class="ampel-title">Ampel der Pressekonferenz: ${esc(n.name)}</strong>
        <span class="ampel-sub">${esc(n.label)} · ${n.indexed} bewertete Tatsachenbehauptungen · Prüfabdeckung ${esc(index.percent(n.coverage))}</span></span>
      </div>
      <p class="small">${esc(n.reason)} Die Ampel gilt nur für die erfassten Aussagen dieses Abschnitts, nicht für Personen oder die Partei insgesamt.</p>
      ${r.items.length ? `<details class="fi-details"><summary>Aussagen der Pressekonferenz nachlesen (${r.items.length})</summary><ul>${r.items.map(item).join('')}</ul></details>` : ''}
    </section>`;
  }
  return { validate, matches, report, render };
});
