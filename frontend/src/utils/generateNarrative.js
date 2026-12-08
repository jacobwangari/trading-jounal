// Turns a structured entry into a readable paragraph for the detail page.
// Deterministic template text built only from fields you logged - it never
// invents details, and it skips any sentence whose data you didn't record.

const num = (v) => typeof v === 'number' && Number.isFinite(v);
const price = (v) => (num(v) ? String(+v.toFixed(5)) : null);
const rText = (r) => (num(r) ? `${r >= 0 ? '+' : ''}${r.toFixed(2)}R` : null);
const list = (items) => {
  if (!items || !items.length) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
};
const sentence = (t) => (/[.!?"]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);
const lc = (s) => (s ? s.toLowerCase() : s);

export function generateNarrative(entry) {
  if (!entry) return '';
  const out = [];

  const dateStr = entry.date
    ? new Date(entry.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    : 'an unspecified date';
  out.push(
    `On ${entry.dayOfWeek || 'an unrecorded day'}, ${dateStr}, ${entry.pair || 'the instrument'} was journaled during the ${entry.session || 'unspecified'} session` +
    (entry.htfBias ? ` with a ${lc(entry.htfBias)} daily bias.` : '.')
  );
  if (entry.thesis) out.push(`The pre-session thesis was: "${entry.thesis.trim()}".`);

  // ---- day flags
  const ctx = entry.context || {};
  const flags = [];
  if (ctx.eiaDay) flags.push('an EIA report day');
  if (ctx.newsDay) flags.push('a high-impact news day');
  if (ctx.lowLiquidity) flags.push('a low-liquidity day');
  if (flags.length) out.push(`It was ${list(flags)}${ctx.newsNote ? ` (${ctx.newsNote})` : ''}.`);

  // ---- narrative
  const nar = entry.narrative || {};
  if (nar.biasBasis) out.push(sentence(`The bias was based on: ${nar.biasBasis}`));
  if (nar.sweptLevels?.length) out.push(`Before the gap formed, price had taken ${list(nar.sweptLevels)}.`);
  if (nar.aligned === true) out.push('The gap agreed with that narrative.');
  if (nar.aligned === false) out.push('The gap went against that narrative.');

  // ---- the gap
  const g = entry.fpfvg || {};
  if (g.window || num(g.top) || g.direction) {
    const dirWord = g.direction === 'Bull' ? 'bullish ' : g.direction === 'Bear' ? 'bearish ' : '';
    let s = `The ${g.window ? `${g.window} ` : ''}FPFVG was a ${dirWord}gap`;
    if (num(g.top) && num(g.bottom)) s += ` between ${price(g.bottom)} and ${price(g.top)} (size ${price(g.size)})`;
    if (g.candle1Time) s += `, starting from the ${g.candle1Time} NY candle`;
    out.push(`${s}.`);
    if (g.status === 'Not retested') out.push('Price never returned to it.');
    if (g.status === 'Retested - held') out.push(`Price returned to it${g.firstReturnTime ? ` at ${g.firstReturnTime} NY` : ''} and the gap held.`);
    if (g.status === 'Retested - inverted') {
      out.push(`Price returned to it${g.firstReturnTime ? ` at ${g.firstReturnTime} NY` : ''} and closed through it${g.invertedTime ? ` at ${g.invertedTime} NY` : ''}, turning it into an IFVG.`);
    }
    if (g.referencedLater === 'Yes') out.push('Price kept using the gap as a reference later in the day.');
    if (g.referencedLater === 'No') out.push('The gap was not referenced again later in the day.');
  }

  // ---- no-trade day ends here
  if (entry.outcome === 'No Trade') {
    out.push(entry.noTradeReason ? `No trade was taken: ${lc(entry.noTradeReason)}.` : 'No trade was taken.');
    if (entry.lesson) out.push(sentence(`Lesson: ${entry.lesson}`));
    if (entry.notes) out.push(sentence(entry.notes));
    return out.join(' ');
  }

  // ---- the trade
  const t = entry.trade || {};
  if (t.kind || t.numberOfDay) {
    out.push(
      `This was ${t.numberOfDay ? `trade ${t.numberOfDay} of the day` : 'a logged trade'}, ${t.kind === 'IFVG' ? 'an IFVG trade' : 'an FPFVG trade'}` +
      (t.backedByOtherModel ? `, backed by ${t.otherModel || 'another model'}.` : '.')
    );
  }
  if (t.kind === 'IFVG' && nar.flipReason) out.push(sentence(`The opposite-bias narrative was: ${nar.flipReason}`));

  const liq = entry.liquidity || {};
  if (liq.levelSwept) {
    const when = liq.sweepTime ? ` at ${liq.sweepTime} NY` : '';
    const yn = (v, yes, no, unk) => (v === true ? yes : v === false ? no : unk);
    out.push(
      `Price swept ${liq.levelSwept}${when}, ${yn(liq.judasSwingPresent, 'confirmed by a Judas Swing', 'without a clear Judas Swing', 'with the Judas Swing unrecorded')}, ` +
      `followed by ${yn(liq.displacementPresent, 'aggressive displacement', 'weak or absent displacement', 'displacement left unrecorded')} ` +
      `and ${yn(liq.structureBreakConfirmed, 'a confirmed structure break', 'no confirmed structure break', 'an unrecorded structure-break status')}.`
    );
  }

  const zone = entry.entryZone || {};
  const zoneName = { FVG: 'an FVG', 'Order Block': 'an Order Block', Both: 'both an FVG and an Order Block' }[zone.type];
  if (zoneName) {
    out.push(`The entry zone was ${zoneName}${zone.midpointReaction ? `, with this reaction at the midpoint: ${lc(zone.midpointReaction)}` : ''}${zone.trigger ? `. Trigger: ${zone.trigger}` : ''}.`);
  }

  const ex = entry.execution || {};
  if (ex.direction) {
    let s = `Entered ${lc(ex.direction)}${num(ex.entryPrice) ? ` at ${price(ex.entryPrice)}` : ''}${ex.entryTime ? ` at ${ex.entryTime} NY` : ''}`;
    if (num(ex.entryPositionPct)) {
      s += ex.entryInsideGap
        ? `, ${Math.round(ex.entryPositionPct)}% of the way up the gap (quadrant ${ex.entryQuadrant})`
        : ', OUTSIDE the gap';
    }
    out.push(`${s}.`);

    if (num(ex.stopPrice)) {
      out.push(`The stop was at ${price(ex.stopPrice)}${ex.stopType ? ` (${lc(ex.stopType)})` : ''}${num(ex.stopDistance) ? `, ${price(ex.stopDistance)} away` : ''}${num(ex.positionSize) ? `, on ${ex.positionSize} lots` : ''}.`);
    }
    const tg = entry.target || {};
    if (tg.kind || num(tg.price)) {
      out.push(
        `The target was ${tg.kind ? lc(tg.kind) : 'set'}${tg.level ? ` (${tg.level})` : ''}${num(tg.price) ? ` at ${price(tg.price)}` : ''}${num(ex.plannedRR) ? `, a planned ${ex.plannedRR}:1` : ''}.` +
        (tg.reached === true ? ' Price reached it.' : tg.reached === false ? ' Price did not reach it.' : '')
      );
    }
    if (num(ex.exitPrice) || ex.exitTime || entry.exitReason) {
      const hold = num(ex.holdMinutes) ? ` after ${ex.holdMinutes} minutes` : '';
      const cut = ex.closedBy1130 === true ? ', before the 11:30 cutoff' : ex.closedBy1130 === false ? ', AFTER the 11:30 cutoff' : '';
      out.push(`Exited${num(ex.exitPrice) ? ` at ${price(ex.exitPrice)}` : ''}${ex.exitTime ? ` at ${ex.exitTime} NY` : ''}${entry.exitReason ? ` (${lc(entry.exitReason)})` : ''}${hold}${cut}.`);
    }
    if (num(ex.mfe) || num(ex.mae)) {
      out.push(`Price ran ${rText(ex.mfe) || 'n/a'} in favour and ${rText(ex.mae) || 'n/a'} against the entry at its extremes.`);
    }
    if (ex.deviation) out.push(sentence(`Deviation from plan: ${ex.deviation}`));
  }

  let result = `Outcome: ${entry.outcome || 'unrecorded'}`;
  if (rText(ex.rMultiple)) result += ` at ${rText(ex.rMultiple)}`;
  if (num(ex.pnlKsh)) result += ` (KSh ${ex.pnlKsh >= 0 ? '+' : ''}${ex.pnlKsh})`;
  const tail = [
    entry.setupQuality ? `graded ${entry.setupQuality}/5 for setup quality` : null,
    entry.emotion ? `with a ${lc(entry.emotion)} state at entry` : null
  ].filter(Boolean);
  out.push(`${result}${tail.length ? `, ${tail.join(', ')}` : ''}.`);

  const rl = entry.rules || {};
  if (rl.followed === true) out.push('All rules were followed.');
  if (rl.followed === false) out.push(`Rules broken: ${rl.breaks?.length ? list(rl.breaks) : 'not specified'}.`);
  if (entry.lesson) out.push(sentence(`Lesson: ${entry.lesson}`));
  if (entry.notes) out.push(sentence(entry.notes));

  return out.join(' ');
}
