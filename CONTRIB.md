# Contributing to Morrigan

Morrigan is the umbrella repository for the ARTREKHA / ANTEX / GTFO apparatus: the public architecture
site, the deployment **QUICKSTART**, the apparatus and strategy papers, and the operator persona an
LLM coding agent adopts to stand the triad up as Infrastructure-as-Code. The three systems live in
their own repositories; this repo is the glue that explains how they interlock.

> **Where to contribute:** this project's public home is **GitHub**. Open an issue or a pull request
> here, against the `master` branch. This guide is written for the GitHub workflow. System-specific
> changes belong in the system's own repository (ARTREKHA, ANTEX or GTFO), not here.

## Ground rules

1. **No internal specifics, ever.** This repository deliberately carries no internal IPs, hostnames,
   machine names, organization names or credentials; concrete addressing stays in the private
   build-time IaC the operator persona generates. Keep it that way. Every example value must be a
   documentation placeholder (`example.lan`, RFC 5737 ranges such as `192.0.2.0/24`, generic
   personas). Protected and matter-of-fact example services (for instance, fronting a Matrix server)
   are illustrative examples, not product requirements.
2. **ASCII only** in text, code and scripts (no emoji or typographic punctuation).
3. **The site is static.** The pages are plain HTML, CSS and inline SVG with no build step; preview
   with a static file server. Keep each page self-contained and dependency-free.
4. **The site and the papers state claims that must be true.** If you change an architectural claim,
   change the page or paper that states it; do not let the glue drift from the systems it describes.

## Preview the site

```sh
python3 -m http.server -d . 8000
# open http://localhost:8000
```

The papers under `paper/` are authored as HTML and rendered to PDF; keep the two in step when you
change one.

## Where things live

- `*.html` &mdash; the architecture site; `assets/` &mdash; logos and shared CSS.
- `QUICKSTART.md` &mdash; the deployment entry point; `paper/` &mdash; the apparatus and strategy papers.
- `.claude/agents/` &mdash; the Morrigan Deployment Operator persona; `.claude/skills/` &mdash; the
  tradecraft-production, pattern and `morrigan-rollback` skills; `.claude/hooks/` &mdash; the deployment
  ledger script, wired up in `.claude/settings.json`.
- The three systems are **separate repositories**. The bootstrap script clones them in beside this one;
  they are gitignored here and must never be committed into this repo.

## Pull requests

- Fork the repository (or, if you have write access, work on a topic branch), then open a pull
  request against `master`.
- Keep commits small, with a message that says *why*.
- Preview any page you change locally before opening the PR.
- Commit only what you changed; never commit the bootstrapped product repos, local notes, build
  scratch or editor cruft (all gitignored).
- Say in the PR description what you could not verify.
