# Morrigan QUICKSTART — deploy ANTEX + GTFO + ARTREKHA with an agent

This is a stepped sequence for an **LLM coding agent** (e.g. Claude Code) whose working directory is
`./morrigan/` with the three repositories checked out beneath it:

```
morrigan/
  .claude/agents/      <- morrigan-deployment-operator.md (the operator persona; read it first)
  QUICKSTART.md        <- this file
  artrekha/            <- Red: governed ARTEX fleet + evaluation harness
  antex/               <- Blue: inline L7 deception that fronts the protected service
  gtfo/                <- Purple: out-of-band containment / blocklist orchestrator
```

The agent drives the whole deployment with the operator in the loop. **No real network or identity
values live in these repositories.** Everything specific to your environment is collected by the
interview skills at run time and written only into **build-time IaC** you keep private — never
committed to the public repos.

> Prerequisites: Docker (or a NixOS/Terraform target), git, Node 26, `openssl`, and an agent with the
> repos' bundled skills available (they live in each repo under `.claude/skills/`).

---

## 0. Get the workspace
Clone this repo and run the bootstrap; it checks the three product repos out beside this file (plain
clones — no submodules):

```sh
git clone <morrigan-repo-url> morrigan
cd morrigan
./bootstrap.sh                      # clones artrekha/ antex/ gtfo/ here
# internal mirror instead of the default GitHub base:
#   MORRIGAN_REMOTE_BASE=https://<your-gitlab-host>/<group> ./bootstrap.sh
```

Then open your agent with `morrigan/` as its working directory and give it this prompt, exactly:

```
invoke morrigan-deployment-operator in this agent, not a subagent
```

The wording matters. Claude Code spawns agents as subagents by default, and a subagent cannot
interview you: the `AskUserQuestion` tool is only available in the main session. The prompt above
makes the main session itself adopt the persona in
`.claude/agents/morrigan-deployment-operator.md`, so it can put its questions to you directly.

## 1. Discover the environment (read-only)
Run the **`analyze-service-architecture`** skill (shared by all three repos). It inventories what is
reachable — containers, any existing consoles, infrastructure code, candidate targets — and reports
which controls apply, which are excluded, which sensors are missing, and what blocks a deployment.
Nothing is changed. This report feeds every step below.

## 2. Scope the Blue side — what you are protecting (ANTEX)
Run **`antex-protected-services`**. It interviews you for each service ANTEX will front: name,
upstream address + port, protocol, which paths are fronted, the companion auth service, and the
allowlist of legitimate clients / monitors / crawlers. Output: an ANTEX protected-services scope.

## 3. Scope the Purple side — perimeter integration (GTFO)
Run **`gtfo-firewall-integration`**. It interviews you about the perimeter — firewall type (pfSense
native / REST API / nftables / Cloudflare), how it polls GTFO's blocklist feed, the management CIDRs
to never fence (the RFC1918 safe set), interfaces, and feed auth. Output: the firewall-side
integration config/IaC stub.

## 4. Scope the Red side — the engagement (ARTREKHA)
Run **`artrekha-engagement-scope`**. It interviews you to define an engagement: authorized target
endpoints/CIDRs, allowed techniques, time window / TTL, egress mode, and the operator + approver.
Output: the inputs to ARTREKHA's scope wizard. Scopes require **two-person signing** (the drafter
never signs).

## 5. Configure each service
The agent walks each service's first-run wizard using the scopes from steps 2-4.
**TLS is on by default:** each console generates its own self-signed certificate on first start and
serves HTTPS out of the box. To use your own CA-issued certificate instead, set `<SVC>_TLS_CERT` and
`<SVC>_TLS_KEY`; to run plain HTTP behind a terminating reverse proxy, set `<SVC>_TLS_DISABLE=1`
(and `<SVC>_TLS_COOKIE`/`GTFO_COOKIE_SECURE` as documented).

## 6. Generate and apply the IaC (all three services + the cells)
Each repo ships a first-class Terraform module; the agent fills a per-environment `terraform.tfvars`
(from the checked-in `terraform.tfvars.example`) for each:
- `artrekha/deploy/iac/terraform/` — ARTREKHA plus the **ARTEX cells** (egress gateway + ARTEX,
  optional HexStrike kit).
- `antex/deploy/iac/terraform/docker/` — ANTEX (multi-role; shared data volume).
- `gtfo/deploy/iac/terraform/docker/` — GTFO (console + loki).

Keep the filled tfvars/secrets in a **private** location (e.g. your deploy repo) — that is the only
place real addressing lives, never these repos. Apply with Terraform (Docker Compose and the NixOS
modules remain supported alternatives).

## 7. Verify
- All three consoles answer over **HTTPS**.
- ANTEX fronts the protected service; a normal client still gets the real application.
- GTFO's blocklist feed is reachable and the perimeter polls it.
- Drive the purple-team loop once as a smoke test: an ARTREKHA cell reaches the ANTEX test path →
  ANTEX detects and classifies → GTFO opens a fence and publishes the blocklist → release.

## 8. Teardown (clean)
Everything is declarative: `terraform destroy` (or `docker compose down -v`, or revert the NixOS
pin) removes the services and the cells cleanly. The protected service itself is untouched — the
apparatus is always additive.

---

### Non-negotiables the agent enforces
- Real network/identity values go **only** into private build-time IaC, never into these repos.
- Red actions run only against **authorized** targets, under a two-person-signed scope, time-boxed.
- Containment (GTFO) is out-of-band and reversible; it never sits in the live request path.
- A `normal` client always gets the real service; nobody tests the edge from their own machine.
