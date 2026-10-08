// American odds are always written with a magnitude of at least 100: favorites
// as -X (risk X to win 100), underdogs as +X (risk 100 to win X). A price like
// +85 (win 85 per 100) is the same bet as -118, and -85 is the same as +118.
// Parlay tickets often print only the leg odds, so the combined price that the
// ticket parser works out can come back in the nonstandard form.
export default function normalizeOdds(odds) {
  const raw = String(odds ?? '').trim()
  const match = raw.match(/^([+-]?)(\d+(?:\.\d+)?)$/)
  if (!match) return raw

  const sign = match[1] === '-' ? -1 : 1
  const magnitude = Number(match[2])
  if (magnitude === 0) return raw

  const american = magnitude < 100 ? -sign * (10000 / magnitude) : sign * magnitude
  const rounded = Math.round(american)
  return rounded > 0 ? `+${rounded}` : String(rounded)
}
