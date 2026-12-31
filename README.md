<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo/morrigan-white.png">
    <img alt="Morrigan" src="assets/logo/morrigan.png" width="130">
  </picture>
</p>

<h1 align="center">Morrigan</h1>

<p align="center"><b>ARTREKHA · ANTEX · GTFO</b> — three cooperating defensive systems, one apparatus.</p>

---

**Morrigan** is the combination of three systems that defend a service through its whole
lifecycle — and the glue that ties their rationale together. It is named for the Celtic
triple war‑goddess: three aspects, one will. This repository is that glue: the public
architecture site, the deployment **[QUICKSTART](QUICKSTART.md)**, and the operator persona
(**[the Morrigan Deployment Operator persona](.claude/agents/morrigan-deployment-operator.md)**) an LLM coding agent adopts to stand the triad up as Infrastructure‑as‑Code.

The three systems live in their own repositories; Morrigan explains how they interlock and
scripts their deployment. It deliberately contains **no internal IPs, hostnames, or
credentials** — concrete addressing stays in the private build‑time IaC the agent generates.

## The three systems

| | System | Role |
|---|--------|------|
| <picture><source media="(prefers-color-scheme: dark)" srcset="assets/logo/antex-white.png"><img alt="ANTEX" src="assets/logo/antex.png" width="54"></picture> | **ANTEX** — Blue, inline | Layer‑7 deception that fronts the protected service and owns client state (normal / suspect / confirmed). Real clients get real answers; an adversary gets breadcrumbs, traps and shadow responses. |
| <picture><source media="(prefers-color-scheme: dark)" srcset="assets/logo/gtfo-white.png"><img alt="GTFO" src="assets/logo/gtfo.png" width="54"></picture> | **GTFO** — Purple, out‑of‑band | Governed Threat Fence Orchestrator. Never inline. On an ANTEX *contain* verdict it opens a reversible network fence and publishes a blocklist the perimeter reads, and turns telemetry into reusable attacker profiles. |
| <picture><source media="(prefers-color-scheme: dark)" srcset="assets/logo/artrekha-white.png"><img alt="ARTREKHA" src="assets/logo/artrekha.png" width="54"></picture> | **ARTREKHA** — Red, governed | The governed fleet and evaluation harness that drives **ARTEX**, the attack agent, under a two‑person‑signed scope. It exercises the defense continuously against a real, learning adversary — on a leash. |

## The threat it answers

The adversary is not a person with a scanner. It is an **agentic offensive framework (AOF)** — an
autonomous, LLM‑driven attack harness given a target and a one‑line goal that then enumerates,
exploits and pivots on its own. Morrigan answers it with a **four‑pronged premise**: external
attack‑surface control, vulnerability management, incident response, and deception — four
elevations of one defensive lifecycle. See the site for the full argument.

## Deploy it

Morrigan is deployed by an LLM coding agent following **[QUICKSTART.md](QUICKSTART.md)**, with the
three repos checked out beneath it:

```sh
git clone <morrigan-repo-url> morrigan
cd morrigan
./bootstrap.sh            # clones artrekha/ antex/ gtfo/ beside this file
# internal mirror instead of the GitHub default:
#   MORRIGAN_REMOTE_BASE=https://<your-gitlab-host>/<group> ./bootstrap.sh
```

Then open your agent with `morrigan/` as its working directory and give it this prompt, exactly:

```
invoke morrigan-deployment-operator in this agent, not a subagent
```

The persona (`.claude/agents/morrigan-deployment-operator.md`) must run in the main session, because a
subagent cannot ask you questions; see [QUICKSTART step 0](QUICKSTART.md#0-get-the-workspace).

Each product repo ships the skills (`.claude/skills/`) and first‑class Terraform IaC the
QUICKSTART drives. TLS is on by default — every console self‑signs on first run.

## The architecture site

Plain HTML + one stylesheet (`css/site.css`) and inline SVG diagrams — no build step, serves
as‑is from any static host (GitHub Pages included; `.nojekyll` keeps every file verbatim).

| Page | Contents |
|------|----------|
| `index.html` | Intro, elevator pitch, the threat and the four‑prong premise at a glance |
| `threat-landscape.html` | The *threat* — what an AOF is, the mapped frameworks, real campaigns, and how the triad answers each property |
| `four-prongs.html` | The *what* — the four‑pronged framework and how the prongs relate |
| `architecture.html` | The *how* — components of each system, topology, one attack end to end |

### Local preview

```sh
python3 -m http.server -d . 8000
# open http://localhost:8000
```

---

## Contributing

Contributions are welcome on GitHub &mdash; open an issue or a pull request. See **[CONTRIB.md](CONTRIB.md)**.

## License

Released under the **[WTFPL](LICENSE)** (Do What The Fuck You Want To Public License, Version 2).
