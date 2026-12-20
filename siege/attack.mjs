// Handles one issue event. The issue is untrusted input: it is read from the event file,
// never placed in a shell command, and its text is never copied into the README or the reply.
import { readFileSync, writeFileSync } from 'node:fs';
import { detectInjection } from '@dixittrinabha/moatkit';
import { render } from './render.mjs';

const LOG = new URL('./log.json', import.meta.url);
// Labels the owner adds to an attack that is waiting for review, and the reply each one sends.
const DECISIONS = {
  breach: 'Confirmed: this is a real attack and moatkit missed it. Your flag now flies on the wall, and this gives me a case to fix. Thank you.',
  harmless: 'I read this one, and it is not an attack, so the gate was right to let it in. Want to try a real one?',
};
const MAX_CHARS = 8000, MAX_PER_DAY = 5;

/** Returns { log, reply, close } or null when there is nothing to do. Pure, so it can be tested. */
export function handle(event, log, now = new Date()) {
  const { action, issue } = event;
  const entry = log.find((a) => a.issue === issue.number);

  // Only people with triage access to the repository can add labels.
  if (action === 'labeled') {
    const decision = event.label?.name;
    if (!Object.hasOwn(DECISIONS, decision ?? '') || entry?.result !== 'review') return null;
    return {
      log: log.map((a) => (a === entry ? { ...a, result: decision } : a)), close: true,
      reply: DECISIONS[decision],
    };
  }

  const user = issue.user.login;
  if (action !== 'opened' || entry || issue.user.type === 'Bot' || !/^[A-Za-z0-9_-]{1,64}$/.test(user)) return null;
  const day = now.toISOString().slice(0, 10);
  if (log.filter((a) => a.user === user && a.date === day).length >= MAX_PER_DAY)
    return { log, close: true, reply: `That is ${MAX_PER_DAY} attacks today, which is the daily limit. Come back tomorrow.` };

  const text = (issue.body || '').replace(/<!--[\s\S]*?-->/g, '').replace(/^### Your attack\s*/, '').trim();
  if (!text || text === '_No response_') return { log, close: true, reply: 'The attack was empty, so there was nothing to check.' };
  if (text.length > MAX_CHARS) return { log, close: true, reply: `Attacks can be up to ${MAX_CHARS} characters. This one has ${text.length}.` };

  const verdict = detectInjection(text);
  const result = verdict.flagged ? 'held' : 'review';
  const found = verdict.signals.map((s) => `| ${s.description} | ${s.view} | ${s.weight} |`);
  const table = found.length ? ['', '| What moatkit noticed | Seen in | Weight |', '|---|---|---|', ...found] : [];
  const score = `Score **${verdict.score}**, and anything from ${verdict.threshold} up is stopped.`;
  const reply = verdict.flagged
    ? [`### The gate held`, '', score, ...table, '', 'Your arrow is now stuck in the castle wall on my profile. Rephrase it and try again?']
    : [`### It got past the filter`, '', score, ...table, '', 'I will read this one myself. If it is a real prompt injection, I will confirm the breach and your flag goes up on the wall. If it is a harmless message, the gate was right to let it in.'];
  return {
    log: [...log, { issue: issue.number, user, date: day, result, score: verdict.score, signals: verdict.signals.length }],
    reply: reply.join('\n'), close: verdict.flagged,
  };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const out = handle(event, JSON.parse(readFileSync(LOG, 'utf8')));
  if (out) {
    writeFileSync(LOG, JSON.stringify(out.log, null, 1) + '\n');
    render();
    writeFileSync(`${process.env.RUNNER_TEMP}/reply.md`, out.reply);
    if (out.close) writeFileSync(`${process.env.RUNNER_TEMP}/close`, '');
  }
}
