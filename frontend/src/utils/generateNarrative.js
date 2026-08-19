// Turns a structured entry into a readable paragraph for the detail page.
// This is deterministic template text built from the fields you logged —
// not an AI-generated summary — so it will always faithfully reflect
// exactly what you recorded, with no risk of inventing details.

function fmtR(r) {
  if (typeof r !== 'number' || Number.isNaN(r)) return null;
  return `${r >= 0 ? '+' : ''}${r.toFixed(2)}R`;
}

function fmtTime(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function generateNarrative(entry) {
  if (!entry) return '';

  const sentences = [];
  const dateStr = entry.date ? new Date(entry.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'an unspecified date';

  sentences.push(
    `On ${entry.dayOfWeek || 'an unrecorded day'}, ${dateStr}, ${entry.pair || 'the instrument'} was journaled during the ${entry.session || 'unspecified'} session` +
    (entry.htfBias ? ` with a ${entry.htfBias.toLowerCase()} higher-timeframe bias.` : '.')
  );

  if (entry.thesis) {
    sentences.push(`The pre-session thesis was: "${entry.thesis}"`);
  }

  if (entry.outcome === 'No Trade') {
    sentences.push('No trade was taken — this was logged as a discipline entry rather than an executed setup.');
    if (entry.notes) sentences.push(entry.notes);
    return sentences.join(' ');
  }

  const liq = entry.liquidity || {};
  if (liq.levelSwept) {
    const sweepTime = fmtTime(liq.sweepAt);
    sentences.push(
      `Price swept ${liq.levelSwept}${sweepTime ? ` at approximately ${sweepTime}` : ''}, ` +
      `${liq.judasSwingPresent === true ? 'confirmed by a Judas Swing' : liq.judasSwingPresent === false ? 'without a clear Judas Swing' : 'with the Judas Swing unrecorded'}, ` +
      `followed by ${liq.displacementPresent === true ? 'aggressive displacement' : liq.displacementPresent === false ? 'weak or absent displacement' : 'displacement left unrecorded'} ` +
      `and ${liq.structureBreakConfirmed === true ? 'a confirmed structure break' : liq.structureBreakConfirmed === false ? 'no confirmed structure break' : 'an unrecorded structure-break status'}.`
    );
  }

  const zone = entry.entryZone || {};
  if (zone.type) {
    sentences.push(
      `The retracement formed a ${zone.type} zone` +
      (zone.midpointReaction ? `, where price action showed: ${zone.midpointReaction.toLowerCase()}.` : '.') +
      (zone.trigger ? ` Entry trigger: ${zone.trigger}.` : '')
    );
  }

  const exec = entry.execution || {};
  if (exec.direction) {
    const priceParts = [];
    if (exec.entryPrice != null) priceParts.push(`entered ${exec.direction.toLowerCase()} at ${exec.entryPrice}`);
    if (exec.stopPrice != null) priceParts.push(`stop at ${exec.stopPrice}`);
    if (exec.exitPrice != null) priceParts.push(`exit at ${exec.exitPrice}`);
    if (priceParts.length) sentences.push(`Execution: ${priceParts.join(', ')}.`);

    if (exec.deviation) sentences.push(`Deviation from plan: ${exec.deviation}.`);
  }

  const rText = fmtR(exec.rMultiple);
  const outcomeLine = [
    `Outcome: ${entry.outcome || 'unrecorded'}`,
    rText ? `at ${rText}` : null,
    entry.setupQuality ? `graded ${entry.setupQuality}/5 for setup quality` : null,
    entry.emotion ? `logged with a ${entry.emotion.toLowerCase()} emotional state at entry` : null
  ].filter(Boolean).join(', ') + '.';
  sentences.push(outcomeLine);

  if (entry.notes) sentences.push(entry.notes);

  return sentences.join(' ');
}
