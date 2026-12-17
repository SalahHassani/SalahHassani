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
  repo: 'M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8Z',
};

function statsCard(name, rows, ringValue, ringLabel) {
  const lines = rows
    .map(([icon, label, value], i) => {
      const y = 60 + i * 26;
      return `<g transform="translate(25,${y})">
  <svg viewBox="0 0 16 16" width="16" height="16" y="-12"><path fill="${ICON}" d="${ICONS[icon]}"/></svg>
  <text x="25" style="${FONT};font-weight:600;font-size:14px" fill="${TEXT}">${esc(label)}</text>
  <text x="230" style="${FONT};font-weight:700;font-size:14px" fill="${TEXT}">${esc(value)}</text>
</g>`;
    })
    .join('\n');
  const r = 40;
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
<g transform="translate(375,100)">
  <circle r="${r}" fill="none" stroke="#8250DF" stroke-opacity=".2" stroke-width="6"/>
  <circle class="ring" r="${r}" fill="none" stroke="#8250DF" stroke-width="6" stroke-linecap="round" transform="rotate(-90)"/>
  <text text-anchor="middle" y="4" style="${FONT};font-weight:800;font-size:22px" fill="${TEXT}">${esc(ringValue)}</text>
  <text text-anchor="middle" y="22" style="${FONT};font-weight:500;font-size:10px" fill="${TEXT}">${esc(ringLabel)}</text>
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
};
