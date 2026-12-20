// Fetches the last year of contributions. Each day becomes one brick, shaded by how busy it was.
import { writeFileSync } from 'node:fs';
import { render } from './render.mjs';

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{weekday contributionLevel}}}}}}`;
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
  body: JSON.stringify({ query, variables: { login: process.env.GITHUB_REPOSITORY_OWNER } }),
});
const { data, errors } = await res.json();
if (!data?.user) throw new Error(`GitHub API: ${JSON.stringify(errors ?? res.status)}`);
const weeks = data.user.contributionsCollection.contributionCalendar.weeks.slice(-53).map((w) => {
  const days = Array(7).fill(0);
  for (const d of w.contributionDays) days[d.weekday] = LEVEL[d.contributionLevel];
  return days;
});
writeFileSync(new URL('./wall.json', import.meta.url), JSON.stringify({ weeks }) + '\n');
render();
