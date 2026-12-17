// Draws two profile cards (GitHub stats and most used languages) as SVG files in dist/.
// Runs inside actions/github-script, so `github` and `context` come from the workflow.
const fs = require('fs');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n));

const FONT = "font-family:'Segoe UI',Ubuntu,'Helvetica Neue',Sans-Serif";
const TITLE = '#8250DF';
const TEXT = '#434D58';
const ICON = '#E5466B';

// Octicons (MIT), 16x16
const ICONS = {
  star: 'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z',
  commit: 'M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z',
  pr: 'M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354Z',
  issue: 'M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z',
  pulse: 'M6 2c.306 0 .582.187.696.471L10 10.731l1.304-3.26A.751.751 0 0 1 12 7h3.25a.75.75 0 0 1 0 1.5h-2.742l-1.812 4.528a.751.751 0 0 1-1.392 0L6 4.77 4.696 8.03A.75.75 0 0 1 4 8.5H.75a.75.75 0 0 1 0-1.5h2.742l1.812-4.529A.751.751 0 0 1 6 2Z',
  github: 'M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z',
  repo: 'M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8Z',
};

function statsCard(name, rows, ringValue, ringLabel) {
  const lines = rows
    .map(([icon, label, value], i) => {
      const y = 66 + i * 27;
      return `<g transform="translate(25,${y})">
  <svg viewBox="0 0 16 16" width="16" height="16" y="-12"><path fill="${ICON}" d="${ICONS[icon]}"/></svg>
  <text x="25" style="${FONT};font-weight:600;font-size:14px" fill="${TEXT}">${esc(label)}</text>
  <text x="230" style="${FONT};font-weight:700;font-size:14px" fill="${TEXT}">${esc(value)}</text>
</g>`;
    })
    .join('\n');
  const r = 34;
  const c = 2 * Math.PI * r;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="467" height="195" viewBox="0 0 467 195">
<style>
  .ring{stroke-dasharray:${c.toFixed(1)};stroke-dashoffset:${c.toFixed(1)};animation:fill 1.2s ease-out forwards}
  @keyframes fill{to{stroke-dashoffset:${(c * 0.2).toFixed(1)}}}
  .row{opacity:0;animation:in .4s ease-out forwards}
</style>
<rect x="0.5" y="0.5" rx="4.5" width="466" height="99%" fill="#FFFEFE" stroke="#E4E2E2"/>
<text x="25" y="35" style="${FONT};font-weight:600;font-size:18px" fill="${TITLE}">${esc(name)}'s GitHub Stats</text>
${lines}
<g transform="translate(375,104)">
  <circle r="${r}" fill="none" stroke="#8250DF" stroke-opacity=".2" stroke-width="6"/>
  <circle class="ring" r="${r}" fill="none" stroke="#8250DF" stroke-width="6" stroke-linecap="round" transform="rotate(-90)"/>
  <text text-anchor="middle" y="-46" style="${FONT};font-weight:800;font-size:20px" fill="${TEXT}">${esc(ringValue)}</text>
  <svg viewBox="0 0 16 16" width="46" height="46" x="-23" y="-23"><path fill="#333333" d="${ICONS.github}"/></svg>
  <text text-anchor="middle" y="56" style="${FONT};font-weight:500;font-size:11px" fill="${TEXT}">${esc(ringLabel)}</text>
</g>
</svg>`;
}

function languagesCard(langs) {
  const total = langs.reduce((s, l) => s + l.count, 0);
  let x = 0;
  const barWidth = 300;
  const bar = langs
    .map((l) => {
      const w = (l.count / total) * barWidth;
      const seg = `<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="8" fill="${l.color}"/>`;
      x += w;
      return seg;
    })
    .join('');
  const legend = langs
    .map((l, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const pct = ((l.count / total) * 100).toFixed(1);
      return `<g transform="translate(${col * 150},${row * 25})">
  <circle cx="5" cy="6" r="5" fill="${l.color}"/>
  <text x="15" y="10" style="${FONT};font-weight:400;font-size:11px" fill="${TEXT}">${esc(l.name)} ${pct}%</text>
</g>`;
    })
    .join('\n');
  const height = 90 + Math.ceil(langs.length / 2) * 25;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="350" height="${height}" viewBox="0 0 350 ${height}">
<rect x="0.5" y="0.5" rx="4.5" width="349" height="${height - 1}" fill="#FFFEFE" stroke="#E4E2E2"/>
<text x="25" y="35" style="${FONT};font-weight:600;font-size:18px" fill="${TITLE}">Most Used Languages</text>
<text x="25" y="52" style="${FONT};font-weight:400;font-size:10px" fill="#8B949E">by number of repositories</text>
<svg x="25" y="62" width="${barWidth}" height="8"><mask id="m"><rect width="${barWidth}" height="8" rx="4" fill="#fff"/></mask><g mask="url(#m)">${bar}</g></svg>
<g transform="translate(25,84)">
${legend}
</g>
</svg>`;
}



// ---------- Streak (from GitHub's own contribution calendar) ----------
function streakCard(days) {
  // days: [{date:'YYYY-MM-DD', count:n}] oldest first, ending today
  const total = days.reduce((t, d) => t + d.count, 0);
  let longest = 0, run = 0, lStart = null, lEnd = null, curStart = null;
  for (const d of days) {
    if (d.count > 0) { if (run === 0) curStart = d.date; run++; if (run > longest) { longest = run; lStart = curStart; lEnd = d.date; } }
    else run = 0;
  }
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--; // today not started yet: streak still counts until midnight
  let current = 0, cEnd = i >= 0 ? days[i].date : null, cStart = cEnd;
  while (i >= 0 && days[i].count > 0) { current++; cStart = days[i].date; i--; }
  const nice = (s) => s ? new Date(s + 'T00:00:00Z').toLocaleString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';
  const range = (a, b) => (a && b ? (a === b ? nice(a) : `${nice(a)} - ${nice(b)}`) : '');
  const BG = '#1A1B27', BLUE = '#70A5FD', PURPLE = '#BF91F3', TEAL = '#38BDAE';
  const col = (x, value, label, sub, color) => `<text x="${x}" y="92" text-anchor="middle" style="${FONT};font-weight:700;font-size:28px" fill="${color}">${value}</text>
<text x="${x}" y="130" text-anchor="middle" style="${FONT};font-size:14px" fill="${color}">${label}</text>
<text x="${x}" y="160" text-anchor="middle" style="${FONT};font-size:12px" fill="${TEAL}">${sub}</text>`;
  const r = 40, c = 2 * Math.PI * r;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="195" viewBox="0 0 495 195">
<rect width="495" height="195" rx="4.5" fill="${BG}"/>
<line x1="165" y1="28" x2="165" y2="170" stroke="#E4E2E2" stroke-opacity=".6"/>
<line x1="330" y1="28" x2="330" y2="170" stroke="#E4E2E2" stroke-opacity=".6"/>
${col(82.5, total, 'Total Contributions', 'Past year', BLUE)}
<g transform="translate(247.5,71)">
  <defs>
    <linearGradient id="fireRing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB703"/><stop offset=".5" stop-color="#FB8500"/><stop offset="1" stop-color="#E63946"/></linearGradient>
    <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E63946"/><stop offset=".55" stop-color="#FB8500"/><stop offset="1" stop-color="#FFD166"/></linearGradient>
  </defs>
  <circle r="${r}" fill="none" stroke="url(#fireRing)" stroke-width="5"/>
  <text y="10" text-anchor="middle" style="${FONT};font-weight:700;font-size:28px" fill="#FB8500">${current}</text>
  <path transform="translate(-16,-66) scale(2)" d="M8 0c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z" fill="url(#flame)" stroke="${BG}" stroke-width="1.5"/>
</g>
<text x="247.5" y="140" text-anchor="middle" style="${FONT};font-weight:700;font-size:14px" fill="#FB8500">Current Streak</text>
<text x="247.5" y="162" text-anchor="middle" style="${FONT};font-size:12px" fill="${TEAL}">${current ? range(cStart, cEnd) : 'Start one today'}</text>
${col(412.5, longest, 'Longest Streak', range(lStart, lEnd), BLUE)}
</svg>`;
}

// ---------- LeetCode ----------
const LC_USER = 'SHassani';
const DIFF = { Easy: '#00B8A3', Medium: '#FFC01E', Hard: '#EF4743' };

async function fetchLeetCode() {
  const query = `query($u: String!) {
    allQuestionsCount { difficulty count }
    matchedUser(username: $u) {
      profile { ranking }
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      userCalendar { streak totalActiveDays submissionCalendar }
      badges { displayName creationDate }
    }
    userContestRanking(username: $u) { rating attendedContestsCount topPercentage globalRanking totalParticipants }
    userContestRankingHistory(username: $u) { attended rating contest { startTime } }
  }`;
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `https://leetcode.com/u/${LC_USER}/`,
      'User-Agent': 'Mozilla/5.0 (profile-readme-card)',
    },
    body: JSON.stringify({ query, variables: { u: LC_USER } }),
  });
  if (!res.ok) throw new Error(`LeetCode HTTP ${res.status}`);
  const json = await res.json();
  if (!json.data || !json.data.matchedUser) throw new Error('LeetCode user not found');
  return json.data;
}

function leetcodeCard(d) {
  const totals = Object.fromEntries(d.allQuestionsCount.map((q) => [q.difficulty, q.count]));
  const solved = Object.fromEntries(d.matchedUser.submitStatsGlobal.acSubmissionNum.map((q) => [q.difficulty, q.count]));
  const all = solved.All || 0;
  const allTotal = totals.All || 1;
  const cr = d.userContestRanking && d.userContestRanking.attendedContestsCount ? d.userContestRanking : null;
  const hist = (d.userContestRankingHistory || []).filter((h) => h.attended);
  const badges = (d.matchedUser.badges || []).slice().sort((a, b) => String(b.creationDate).localeCompare(String(a.creationDate)));
  const cal = d.matchedUser.userCalendar || {};

  const BG = '#1A1A1A', PANEL = '#282828', MUTED = '#9CA3AF', WHITE = '#EFF1F6', F = FONT;
  const fmtN = (n) => Number(n).toLocaleString('en-US');
  const monthYear = (t) => new Date(t * 1000).toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

  // Block 1: contest rating
  const label = (x, y, t) => `<text x="${x}" y="${y}" style="${F};font-size:11px" fill="${MUTED}">${t}</text>`;
  const big = (x, y, t, size = 22) => `<text x="${x}" y="${y}" style="${F};font-weight:700;font-size:${size}px" fill="${WHITE}">${t}</text>`;
  let chart;
  if (hist.length >= 2) {
    const rs = hist.map((h) => h.rating), lo = Math.min(...rs) - 20, hi = Math.max(...rs) + 20;
    const pts = hist.map((h, i) => [30 + (i / (hist.length - 1)) * 420, 130 - ((h.rating - lo) / (hi - lo)) * 40]);
    chart = `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#FFA116" stroke-width="2"/>
<circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="3.5" fill="${WHITE}"/>
${label(30, 152, monthYear(hist[0].contest.startTime))}<text x="450" y="152" text-anchor="end" style="${F};font-size:11px" fill="${MUTED}">${monthYear(hist[hist.length - 1].contest.startTime)}</text>`;
  } else {
    chart = `<line x1="30" y1="115" x2="450" y2="115" stroke="#3E3E3E" stroke-width="2" stroke-dasharray="4 4"/>
<text x="240" y="143" text-anchor="middle" style="${F};font-size:11px" fill="${MUTED}">${cr ? 'Rating history appears after your second contest' : 'Join a LeetCode contest to start your rating'}</text>`;
  }
  const b1 = `<rect x="10" y="10" width="470" height="155" rx="10" fill="${PANEL}"/>
${label(30, 34, 'Contest Rating')}${big(30, 62, cr ? fmtN(Math.round(cr.rating)) : '—')}
${label(190, 34, 'Global Ranking')}<text x="190" y="60" style="${F};font-weight:600;font-size:14px" fill="${WHITE}">${cr && cr.globalRanking ? fmtN(cr.globalRanking) : '—'}<tspan fill="${MUTED}" style="font-size:11px">${cr && cr.totalParticipants ? '/' + fmtN(cr.totalParticipants) : ''}</tspan></text>
${label(350, 34, 'Attended')}<text x="350" y="60" style="${F};font-weight:600;font-size:14px" fill="${WHITE}">${cr ? cr.attendedContestsCount : 0}</text>
${chart}`;

  // Block 2: top percentage with a rating-distribution style histogram
  const shape = [2, 3, 5, 9, 16, 26, 38, 30, 22, 15, 10, 7, 5, 4, 3, 2, 2, 1, 1, 1];
  const top = cr ? cr.topPercentage : null;
  const hiIdx = top != null ? Math.min(shape.length - 1, Math.max(0, Math.round((1 - top / 100) * (shape.length - 1)))) : -1;
  const bars = shape.map((h, i) => {
    const bh = h * 2;
    return `<rect x="${510 + i * 13}" y="${150 - bh}" width="9" height="${bh}" rx="1.5" fill="${i === hiIdx ? '#FFA116' : '#3E3E3E'}"/>`;
  }).join('');
  const b2 = `<rect x="490" y="10" width="300" height="155" rx="10" fill="${PANEL}"/>
${label(510, 34, 'Top')}${big(510, 62, top != null ? `${top}%` : '—')}
${bars}`;

  // Block 3: solved ring split by difficulty
  const R = 56, cx = 115, cy = 270;
  const pt = (a) => [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  const arc = (a0, a1, color) => {
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
    return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
  };
  const A0 = Math.PI * 0.75, SPAN = Math.PI * 1.5, GAP = 0.06;
  let segs = '', a = A0;
  for (const k of ['Easy', 'Medium', 'Hard']) {
    const share = (totals[k] || 0) / allTotal;
    const s0 = a + GAP / 2, s1 = a + share * SPAN - GAP / 2;
    segs += arc(s0, s1, DIFF[k] + '33');
    if (solved[k]) segs += arc(s0, Math.max(s0 + 0.04, s0 + (s1 - s0) * (solved[k] / (totals[k] || 1))), DIFF[k]);
    a += share * SPAN;
  }
  const boxes = ['Easy', 'Medium', 'Hard'].map((k, i) => {
    const y = 195 + i * 52;
    return `<rect x="300" y="${y}" width="160" height="44" rx="8" fill="#333333"/>
<text x="380" y="${y + 18}" text-anchor="middle" style="${F};font-weight:600;font-size:12px" fill="${DIFF[k]}">${k === 'Medium' ? 'Med.' : k}</text>
<text x="380" y="${y + 35}" text-anchor="middle" style="${F};font-weight:600;font-size:12px" fill="${WHITE}">${solved[k] || 0}/${totals[k] || 0}</text>`;
  }).join('\n');
  const b3 = `<rect x="10" y="175" width="470" height="180" rx="10" fill="${PANEL}"/>
${segs}
<text x="${cx}" y="${cy + 2}" text-anchor="middle" style="${F};font-weight:700;font-size:30px" fill="${WHITE}">${all}<tspan style="font-size:13px;font-weight:500" fill="${MUTED}">/${allTotal}</tspan></text>
<text x="${cx}" y="${cy + 24}" text-anchor="middle" style="${F};font-size:13px" fill="#2CBB5D">✓ Solved</text>
<text x="${cx}" y="${cy + 70}" text-anchor="middle" style="${F};font-size:11px" fill="${MUTED}">${cal.totalActiveDays || 0} active days · max streak ${cal.streak || 0}</text>
${boxes}`;

  // Block 4: badges
  const hexes = badges.slice(0, 3).map((b, i) =>
    `<g transform="translate(${590 + i * 56},265)"><path d="M0 -22 L19 -11 L19 11 L0 22 L-19 11 L-19 -11 Z" fill="#3E3E3E" stroke="#FFA116" stroke-width="2"/><text y="5" text-anchor="middle" style="${F};font-weight:700;font-size:13px" fill="#FFA116">★</text></g>`).join('');
  const b4 = `<rect x="490" y="175" width="300" height="180" rx="10" fill="${PANEL}"/>
${label(510, 200, 'Badges')}${big(510, 228, badges.length)}
${hexes || `<g transform="translate(640,265)" opacity=".5"><path d="M0 -22 L19 -11 L19 11 L0 22 L-19 11 L-19 -11 Z" fill="none" stroke="#555" stroke-width="2" stroke-dasharray="4 3"/></g>`}
${label(510, 318, 'Most Recent Badge')}
<text x="510" y="338" style="${F};font-weight:600;font-size:14px" fill="${WHITE}">${esc(badges[0] ? badges[0].displayName : 'Your first badge is coming')}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="365" viewBox="0 0 800 365">
<rect width="800" height="365" rx="12" fill="${BG}"/>
${b1}
${b2}
${b3}
${b4}
</svg>`;
}

function leetcodeHeatmap(d) {
  const raw = (d.matchedUser.userCalendar || {}).submissionCalendar || '{}';
  const byDay = {};
  for (const [ts, n] of Object.entries(JSON.parse(raw))) {
    byDay[new Date(Number(ts) * 1000).toISOString().slice(0, 10)] = n;
  }
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay());
  const cells = [];
  let total = 0;
  for (let i = 0, day = new Date(start); day <= today; i++, day.setUTCDate(day.getUTCDate() + 1)) {
    const n = byDay[day.toISOString().slice(0, 10)] || 0;
    total += n;
    const color = n === 0 ? '#EBEDF0' : n < 2 ? '#FFE3B3' : n < 4 ? '#FFC46B' : n < 7 ? '#FFA116' : '#D97706';
    cells.push(`<rect x="${Math.floor(i / 7) * 14}" y="${(i % 7) * 14}" width="11" height="11" rx="2" fill="${color}"><title>${day.toISOString().slice(0, 10)}: ${n}</title></rect>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="150" viewBox="0 0 800 150">
<rect x="0.5" y="0.5" rx="4.5" width="799" height="149" fill="#FFFEFE" stroke="#E4E2E2"/>
<text x="25" y="30" style="${FONT};font-weight:600;font-size:14px" fill="${TEXT}">${total} LeetCode submissions in the past year</text>
<g transform="translate(25,42)">${cells.join('')}</g>
</svg>`;
}

async function writeLeetCode(github, context) {
  try {
    const d = await fetchLeetCode();
    fs.writeFileSync('dist/leetcode.svg', leetcodeCard(d));
    fs.writeFileSync('dist/leetcode-heatmap.svg', leetcodeHeatmap(d));
  } catch (err) {
    // Keep yesterday's cards if LeetCode can't be reached today.
    console.log(`LeetCode skipped: ${err.message}`);
    for (const f of ['leetcode.svg', 'leetcode-heatmap.svg']) {
      try {
        const { data } = await github.rest.repos.getContent({ owner: context.repo.owner, repo: context.repo.repo, path: f, ref: 'output' });
        fs.writeFileSync(`dist/${f}`, Buffer.from(data.content, 'base64'));
      } catch (_) { /* nothing to keep yet */ }
    }
  }
}

module.exports = async ({ github, context }) => {
  const login = context.repo.owner;
  const year = new Date().getUTCFullYear();
  const data = await github.graphql(
    `query($login: String!, $from: DateTime!) {
      user(login: $login) {
        name
        repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
          nodes { name stargazerCount primaryLanguage { name color } }
        }
        pullRequests { totalCount }
        issues { totalCount }
        repositoriesContributedTo(first: 1, contributionTypes: [COMMIT, PULL_REQUEST, ISSUE, REPOSITORY]) { totalCount }
        contributionsCollection(from: $from) {
          totalCommitContributions
          restrictedContributionsCount
          contributionCalendar { totalContributions }
        }
        lastYear: contributionsCollection {
          contributionCalendar { weeks { contributionDays { date contributionCount } } }
        }
      }
    }`,
    { login, from: `${year}-01-01T00:00:00Z` }
  );
  const u = data.user;
  const repos = u.repositories.nodes.filter((r) => r.name.toLowerCase() !== login.toLowerCase());
  const stars = repos.reduce((s, r) => s + r.stargazerCount, 0);
  const cc = u.contributionsCollection;

  const rows = [
    ['star', 'Total Stars Earned:', fmt(stars)],
    ['commit', `Total Commits (${year}):`, fmt(cc.totalCommitContributions + cc.restrictedContributionsCount)],
    ['pr', 'Total PRs:', fmt(u.pullRequests.totalCount)],
    ['issue', 'Total Issues:', fmt(u.issues.totalCount)],
    ['repo', 'Contributed to:', fmt(u.repositoriesContributedTo.totalCount)],
  ];

  const counts = {};
  for (const r of repos) {
    if (!r.primaryLanguage) continue;
    const { name, color } = r.primaryLanguage;
    counts[name] = counts[name] || { name, color: color || '#8B949E', count: 0 };
    counts[name].count += 1;
  }
  const langs = Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 8);

  fs.mkdirSync('dist', { recursive: true });
  const displayName = (u.name || login).split(' ').slice(0, 2).join(' ');
  fs.writeFileSync('dist/stats.svg', statsCard(displayName, rows, fmt(cc.contributionCalendar.totalContributions), `contributions ${year}`));
  fs.writeFileSync('dist/languages.svg', languagesCard(langs));
  const days = u.lastYear.contributionCalendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount }));
  fs.writeFileSync('dist/streak.svg', streakCard(days));
  await writeLeetCode(github, context);
};
