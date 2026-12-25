const timestamp = /\[(\d{1,4}):([0-5]?\d)(?:[.:](\d{1,3}))?\]/g;

export function partyLyrics(plain, synced) {
  const bounded = (value) => typeof value === "string" ? value.slice(0, 24000).trim() : "";
  const text = bounded(plain);
  const lrc = bounded(synced) || text;
  const offset = Number(lrc.match(/^\s*\[offset:\s*([+-]?\d{1,8})\s*\]/im)?.[1]) || 0;
  const lines = [];
  for (const row of lrc.split(/\r?\n/)) {
    const words = row.replace(timestamp, "").replace(/<\d{1,4}:[0-5]?\d(?:[.:]\d{1,3})?>/g, "").trim();
    for (const [, minutes, seconds, fraction] of row.matchAll(timestamp)) {
      const at = Number(minutes) * 60 + Number(seconds) + Number(`0.${fraction || 0}`) + offset / 1000;
      lines.push({ at: Math.max(0, at), text: words });
      if (lines.length >= 500) break;
    }
    if (lines.length >= 500) break;
  }
  return lines.some((line) => line.text)
    ? { lines: lines.sort((a, b) => a.at - b.at), text: "" }
    : { lines: [], text: text.replace(/^\s*\[[\w-]+:[^\]]*\]\s*$/gm, "").trim() };
}
