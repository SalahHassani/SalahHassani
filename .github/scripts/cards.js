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
    userContestRanking(username: $u) { rating attendedContestsCount topPercentage }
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
  const contest = d.userContestRanking && d.userContestRanking.attendedContestsCount ? d.userContestRanking : null;
  const badges = (d.matchedUser.badges || []).slice().sort((a, b) => String(b.creationDate).localeCompare(String(a.creationDate)));
  const cal = d.matchedUser.userCalendar || {};
  const ranking = d.matchedUser.profile.ranking;

  const BG = '#1A1A1A', PANEL = '#282828', MUTED = '#9CA3AF', WHITE = '#EFF1F6';
  const F = FONT;
  const top = contest ? 112 : 0;
  const H = top + 200;

  // Ring: 270 degree arc split by difficulty
  const R = 58, cx = 110, cy = top + 105;
  const pt = (a) => [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  const arc = (a0, a1, color, w) => {
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  const A0 = Math.PI * 0.75, SPAN = Math.PI * 1.5, GAP = 0.06;
  let segs = '', a = A0;
  for (const k of ['Easy', 'Medium', 'Hard']) {
    const share = (totals[k] || 0) / allTotal;
    const s0 = a + GAP / 2, s1 = a + share * SPAN - GAP / 2;
    segs += arc(s0, s1, DIFF[k] + '33', 5);
    const done = (solved[k] || 0) / (totals[k] || 1);
    if (solved[k]) segs += arc(s0, Math.max(s0 + 0.04, s0 + (s1 - s0) * done), DIFF[k], 5);
    a += share * SPAN;
  }

  const boxes = ['Easy', 'Medium', 'Hard'].map((k, i) => {
    const y = top + 30 + i * 52;
    const label = k === 'Medium' ? 'Med.' : k;
    return `<rect x="215" y="${y}" width="105" height="44" rx="8" fill="#333333"/>
<text x="267.5" y="${y + 18}" text-anchor="middle" style="${F};font-weight:600;font-size:12px" fill="${DIFF[k]}">${label}</text>
<text x="267.5" y="${y + 35}" text-anchor="middle" style="${F};font-weight:600;font-size:12px" fill="${WHITE}">${solved[k] || 0}/${totals[k] || 0}</text>`;
  }).join('\n');

  const badgeList = badges.slice(0, 3).map((b, i) => {
    const x = 400 + i * 56;
    return `<g transform="translate(${x},${top + 92})"><path d="M0 -22 L19 -11 L19 11 L0 22 L-19 11 L-19 -11 Z" fill="#3E3E3E" stroke="#FFA116" stroke-width="2"/><text y="5" text-anchor="middle" style="${F};font-weight:700;font-size:13px" fill="#FFA116">★</text></g>`;
  }).join('');
  const recent = badges[0] ? badges[0].displayName : 'No badges yet';

  const contestPanel = contest ? `<rect x="10" y="10" width="780" height="92" rx="10" fill="${PANEL}"/>
<text x="30" y="36" style="${F};font-size:12px" fill="${MUTED}">Contest Rating</text>
<text x="30" y="66" style="${F};font-weight:700;font-size:26px" fill="${WHITE}">${Math.round(contest.rating).toLocaleString('en-US')}</text>
<text x="230" y="36" style="${F};font-size:12px" fill="${MUTED}">Attended</text>
<text x="230" y="66" style="${F};font-weight:700;font-size:20px" fill="${WHITE}">${contest.attendedContestsCount}</text>
<text x="400" y="36" style="${F};font-size:12px" fill="${MUTED}">Top</text>
<text x="400" y="66" style="${F};font-weight:700;font-size:20px" fill="${WHITE}">${contest.topPercentage}%</text>` : '';

  const facts = [
    ranking ? `Rank ${Number(ranking).toLocaleString('en-US')}` : null,
    cal.totalActiveDays ? `${cal.totalActiveDays} active days` : null,
    cal.streak ? `Max streak ${cal.streak}` : null,
  ].filter(Boolean).join('  ·  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${H}" viewBox="0 0 800 ${H}">
<rect width="800" height="${H}" rx="12" fill="${BG}"/>
${contestPanel}
<rect x="10" y="${top + 10}" width="330" height="180" rx="10" fill="${PANEL}"/>
${segs}
<text x="${cx}" y="${cy + 2}" text-anchor="middle" style="${F};font-weight:700;font-size:30px" fill="${WHITE}">${all}<tspan style="font-size:13px;font-weight:500" fill="${MUTED}">/${allTotal}</tspan></text>
<text x="${cx}" y="${cy + 24}" text-anchor="middle" style="${F};font-size:13px" fill="#2CBB5D">✓ Solved</text>
<text x="${cx}" y="${cy + 72}" text-anchor="middle" style="${F};font-size:11px" fill="${MUTED}">LeetCode @${LC_USER}</text>
${boxes}
<rect x="350" y="${top + 10}" width="440" height="180" rx="10" fill="${PANEL}"/>
<text x="370" y="${top + 36}" style="${F};font-size:12px" fill="${MUTED}">Badges</text>
<text x="370" y="${top + 62}" style="${F};font-weight:700;font-size:22px" fill="${WHITE}">${badges.length}</text>
${badgeList}
<text x="370" y="${top + 140}" style="${F};font-size:11px" fill="${MUTED}">Most Recent Badge</text>
<text x="370" y="${top + 160}" style="${F};font-weight:600;font-size:14px" fill="${WHITE}">${esc(recent)}</text>
<text x="770" y="${top + 178}" text-anchor="end" style="${F};font-size:11px" fill="${MUTED}">${esc(facts)}</text>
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
  await writeLeetCode(github, context);
};
