<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./castle-night.svg">
  <img src="./castle-day.svg" width="100%" alt="Trinabha Dixit. A pixel castle with a moat named moatkit, a gate named Portcullis and a watchtower named Vigil. A friendly letter walks in, and a hostile one is thrown into the moat.">
</picture>

I build security tools for AI agents and the servers they run on. I'm a Computer Science (Cybersecurity) student at VIT Vellore.

[Portfolio](https://trinabha.vercel.app) | [LinkedIn](https://www.linkedin.com/in/trinabha-dixit-0bb170334/) | [Email](mailto:dixittrinabha@gmail.com) | [Discord](https://discord.gg/dJZxHWmK)

## Inside the castle

<picture>
  <source media="(max-width: 700px) and (prefers-color-scheme: dark)" srcset="./rooms-night-phone.svg">
  <source media="(max-width: 700px)" srcset="./rooms-day-phone.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./rooms-night.svg">
  <img src="./rooms-day.svg" width="100%" alt="Six castle rooms showing security skills, languages, tools, campus roles, achievements and other projects. The same details are listed as text below.">
</picture>

<details>
<summary>Read the rooms as text</summary>

- **Armoury:** penetration testing, OWASP Top 10, JWT and access control, Sigma detection rules
- **Library:** Python, TypeScript, JavaScript, Go, C, C++, HTML and Tailwind CSS
- **Workshop:** React, Next.js, Node.js, Express, PostgreSQL, MongoDB, MySQL, Redis, Supabase, Firebase, ESP32, Arduino, Raspberry Pi
- **Great hall:** Tech Head of the Geospatial club, coordinator for GRAVITAS'26, former tech team lead of Bulls and Bears, CTF host with the WhiteHats club
- **Treasury:** finalist team at the GDSC hackathon DevJams'26, 7 club websites, platforms used by 150+ people at once across 2 events, moatkit published on npm
- **Map room:** other projects, described under [Also built](#also-built)

</details>

## Attack this castle

This profile is guarded by [moatkit](https://github.com/ItsTrinabha/moatkit), the prompt injection filter I published on npm. Try to get a malicious prompt past it.

### [Launch an attack](https://github.com/ItsTrinabha/ItsTrinabha/issues/new?template=siege.yml)

- **If it's stopped**, you get a reply showing what gave you away, and your arrow sticks in the wall above.
- **If it gets past**, I read it myself. A real attack earns you a flag on the wall.

It can be beaten: moatkit caught 56% of the direct attacks in [my benchmark](https://github.com/ItsTrinabha/moatkit/blob/main/eval/RESULTS.md).

<!-- siege:start -->
**1** stopped, **0** under review, **0** confirmed breaches.

| Attacker | Result | Signals found | Attack |
|---|---|---|---|
| [ItsTrinabha](https://github.com/ItsTrinabha) | Stopped | 3 | [#1](https://github.com/ItsTrinabha/ItsTrinabha/issues/1) |
<!-- siege:end -->

## What each part of the castle does

| | Project | What it does | Measured |
|---|---|---|---|
| **The moat** | [moatkit](https://github.com/ItsTrinabha/moatkit) | Screens what goes into an AI model, what comes out and which tools it can call. Also audits MCP and agent configs. TypeScript, no runtime dependencies. | About 0.65 ms per message |
| **The gate** | [Portcullis](https://github.com/ItsTrinabha/portcullis) | Sits between an AI agent and its tools. Removes injected instructions and holds dangerous calls for approval. Python. | Attacks that ran fell from 100% to 1.4% across 2,436 replays; 31% of normal tasks paused for approval |
| **The watchtower** | [Vigil](https://github.com/ItsTrinabha/vigil) | Self-hosted SIEM. Collects logs, detects attacks, maps them to MITRE ATT&CK and groups them into incidents. | 1,794 Sigma rules covering 141 of 222 techniques |

## Also built

- **Khata:** a playful app for splitting expenses with friends
- **Campfy:** a smart campus system, built with a team and deployed on AWS
- **Folio:** a study app that answers questions about your documents and cites its sources, built with a team
- **SyscallGuard:** system call budgets for Linux processes, a team project in progress

<sub>Each brick in the wall is one day of my last 46 weeks on GitHub, and warmer bricks were busier days. The castle is drawn by [a small script](./siege/render.mjs) and updates itself.</sub>
