// Flattens entries into one CSV row each: every recorded field, one column.
// Works on lean documents, so every access is optional-chained.

const COLUMNS = [
  ['date', (e) => (e.date ? new Date(e.date).toISOString().slice(0, 10) : '')],
  ['day_of_week', (e) => e.dayOfWeek],
  ['pair', (e) => e.pair],
  ['session', (e) => e.session],
  ['daily_bias', (e) => e.htfBias],
  ['thesis', (e) => e.thesis],
  ['eia_day', (e) => e.context?.eiaDay],
  ['news_day', (e) => e.context?.newsDay],
  ['low_liquidity', (e) => e.context?.lowLiquidity],
  ['news_note', (e) => e.context?.newsNote],

  ['bias_basis', (e) => e.narrative?.biasBasis],
  ['levels_swept_before', (e) => (e.narrative?.sweptLevels || []).join(' | ')],
  ['narrative_aligned', (e) => e.narrative?.aligned],
  ['flip_reason', (e) => e.narrative?.flipReason],
  ['lvl_pdh', (e) => e.levels?.pdh], ['lvl_pdl', (e) => e.levels?.pdl],
  ['lvl_lon_h', (e) => e.levels?.lonH], ['lvl_lon_l', (e) => e.levels?.lonL],
  ['lvl_pre_h', (e) => e.levels?.preH], ['lvl_pre_l', (e) => e.levels?.preL],
  ['lvl_asia_h', (e) => e.levels?.asiaH], ['lvl_asia_l', (e) => e.levels?.asiaL],

  ['gap_window', (e) => e.fpfvg?.window],
  ['gap_direction', (e) => e.fpfvg?.direction],
  ['gap_top', (e) => e.fpfvg?.top],
  ['gap_bottom', (e) => e.fpfvg?.bottom],
  ['gap_mid', (e) => e.fpfvg?.mid],
  ['gap_size', (e) => e.fpfvg?.size],
  ['candle1_time', (e) => e.fpfvg?.candle1Time],
  ['candle1_high', (e) => e.fpfvg?.candle1High],
  ['candle1_low', (e) => e.fpfvg?.candle1Low],
  ['candle1_range', (e) => e.fpfvg?.candle1Range],
  ['gap_status', (e) => e.fpfvg?.status],
  ['first_return_time', (e) => e.fpfvg?.firstReturnTime],
  ['inverted_time', (e) => e.fpfvg?.invertedTime],
  ['gap_referenced_later', (e) => e.fpfvg?.referencedLater],

  ['level_swept', (e) => e.liquidity?.levelSwept],
  ['sweep_time_ny', (e) => e.liquidity?.sweepTime],
  ['judas_swing', (e) => e.liquidity?.judasSwingPresent],
  ['displacement', (e) => e.liquidity?.displacementPresent],
  ['structure_break', (e) => e.liquidity?.structureBreakConfirmed],
  ['zone_type', (e) => e.entryZone?.type],
  ['midpoint_reaction', (e) => e.entryZone?.midpointReaction],
  ['entry_trigger', (e) => e.entryZone?.trigger],

  ['trade_kind', (e) => e.trade?.kind],
  ['trade_number_of_day', (e) => e.trade?.numberOfDay],
  ['backed_by_other_model', (e) => e.trade?.backedByOtherModel],
  ['other_model', (e) => e.trade?.otherModel],

  ['direction', (e) => e.execution?.direction],
  ['entry_time_ny', (e) => e.execution?.entryTime],
  ['entry_price', (e) => e.execution?.entryPrice],
  ['entry_position_pct_in_gap', (e) => e.execution?.entryPositionPct],
  ['entry_quadrant', (e) => e.execution?.entryQuadrant],
  ['entry_inside_gap', (e) => e.execution?.entryInsideGap],
  ['stop_type', (e) => e.execution?.stopType],
  ['stop_price', (e) => e.execution?.stopPrice],
  ['stop_distance', (e) => e.execution?.stopDistance],
  ['exit_time_ny', (e) => e.execution?.exitTime],
  ['exit_price', (e) => e.execution?.exitPrice],
  ['hold_minutes', (e) => e.execution?.holdMinutes],
  ['closed_by_1130', (e) => e.execution?.closedBy1130],
  ['lots', (e) => e.execution?.positionSize],
  ['spread', (e) => e.execution?.spread],
  ['commission', (e) => e.execution?.commission],
  ['pnl_ksh', (e) => e.execution?.pnlKsh],
  ['best_price', (e) => e.execution?.bestPrice],
  ['worst_price', (e) => e.execution?.worstPrice],
  ['mfe_r', (e) => e.execution?.mfe],
  ['mae_r', (e) => e.execution?.mae],
  ['r_multiple', (e) => e.execution?.rMultiple],
  ['planned_rr', (e) => e.execution?.plannedRR],
  ['deviation', (e) => e.execution?.deviation],

  ['target_kind', (e) => e.target?.kind],
  ['target_level', (e) => e.target?.level],
  ['target_price', (e) => e.target?.price],
  ['target_reached', (e) => e.target?.reached],
  ['exit_reason', (e) => e.exitReason],

  ['outcome', (e) => e.outcome],
  ['no_trade_reason', (e) => e.noTradeReason],
  ['emotion', (e) => e.emotion],
  ['setup_quality', (e) => e.setupQuality],
  ['followed_rules', (e) => e.rules?.followed],
  ['rule_breaks', (e) => (e.rules?.breaks || []).join(' | ')],
  ['lesson', (e) => e.lesson],
  ['notes', (e) => e.notes],
  ['tags', (e) => (e.tags || []).join(' | ')],
  ['screenshot_count', (e) => (e.screenshots || []).length],
  ['logged_at', (e) => (e.createdAt ? new Date(e.createdAt).toISOString() : '')]
];

export function csvCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  let s = String(value);
  // Spreadsheet formula injection guard: text that starts with = + - @ would be
  // executed by Excel/Sheets, so prefix it with an apostrophe.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function entriesToCsv(entries) {
  const header = COLUMNS.map(([name]) => name).join(',');
  const rows = entries.map((e) => COLUMNS.map(([, get]) => csvCell(get(e))).join(','));
  return '\uFEFF' + [header, ...rows].join('\r\n') + '\r\n'; // BOM so Excel reads UTF-8
}

export const CSV_COLUMN_COUNT = COLUMNS.length;
