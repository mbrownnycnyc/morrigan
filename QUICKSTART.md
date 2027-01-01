# Morrigan QUICKSTART — deploy ANTEX + GTFO + ARTREKHA with an agent

This is the deployment entry point for an **LLM coding agent** (e.g. Claude Code) whose working directory is
`./morrigan/` with the three repositories checked out beneath it:

```
morrigan/
  .claude/agents/      <- morrigan-deployment-operator.md (the operator persona; it runs the sequence)
  QUICKSTART.md        <- this file
  artrekha/            <- Red: governed ARTEX fleet + evaluation harness
  antex/               <- Blue: inline L7 deception that fronts the protected service
  gtfo/                <- Purple: out-of-band containment / blocklist orchestrator
```

The agent drives the whole deployment with the operator in the loop. **No real network or identity
values live in these repositories.** Everything specific to your environment is collected by the
interview skills at run time and written only into **build-time IaC** you keep private — never
committed to the public repos.

> Prerequisites: Docker (on this machine or on the host you deploy to), git, Node 26, `openssl`, and an agent with the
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

That is the only prompt you need. The agent works through this sequence, invoking each
skill itself:

1. **Discover** the environment: `analyze-service-architecture`
2. **Choose the delivery path:** your existing IaC or CI/CD, or a direct deployment
3. **Scope Blue**, what you are protecting: `antex-protected-services`
4. **Scope Purple**, the perimeter: `gtfo-firewall-integration`
5. **Scope Red**, the engagement: `artrekha-engagement-scope`
6. **Configure** each service
7. **Generate and apply** the IaC
8. **Verify** the result
9. **Write the rollback plan** for this deployment: `morrigan-rollback`

Every question, follow-up, challenge and confirmation reaches you through `AskUserQuestion`. To give a
value that is not among the options, such as an address, choose "Other" and type it. Never type a
password, token or key there; the agent asks where the secret is kept instead.

### Notes on the sequence
Background on what the agent does at each point, and what it will ask you for. These are not commands
to run yourself.

#### Discover
Discovery is read-only. It inventories what is reachable (containers, existing consoles,
infrastructure code, CI/CD, candidate targets) and reports which controls apply, which are excluded,
which sensors are missing, and what blocks a deployment. The later steps build on this report.

#### Choose the delivery path
The agent always asks whether to integrate with IaC patterns and CI/CD workflows you already have, even
if discovery finds none. If you do, it follows your conventions and proposes the change through your
normal review. Deploying straight to a Docker host or another host remains an option.

#### Scope Blue (ANTEX)
For each service ANTEX will front, you are asked for its name, upstream address and port, protocol,
fronted paths, companion auth service, and the legitimate clients, monitors and crawlers to allowlist.
ANTEX fronts HTTP, SSH/SFTP, RDP, SMTP, IMAP and SIP. Databases, Redis, SMB, MQTT, Telnet and FTP have no
reason to face the internet: close them, and put a decoy on the port if you want one.
The result is an ANTEX protected-services scope.

#### Scope Purple (GTFO)
You are asked for the firewall type (pfSense native, REST API, nftables or Cloudflare), how it polls
GTFO's blocklist feed, the management CIDRs that must never be fenced (the RFC1918 safe set), the
interfaces, and where the feed credentials are kept. The result is the firewall-side integration
config/IaC stub.

You are also asked about **detections**. GTFO manages the rules (versions, tests, a second person's approval) and pushes them to the
system that reads your logs: the bundled Loki, your own Loki, or Elastic. Have these answers ready:
- Which logs already reach that system? ANTEX sends its own events, but only about suspected clients. Rules about all visitors need the
  access log of your front proxy; rules about sign-ins, cloud accounts and servers need those logs (Entra ID, AWS, Azure, Google Cloud, hosts).
- Who receives an alert, and how?
- How long are logs kept, and may visitor addresses be stored?
- Which frameworks do you report against? Rules are mapped to ATT&CK, D3FEND, the AWS, Azure and Google Cloud security pillars, the
  Microsoft cloud security benchmark (Entra ID), CIS v8.1 and NYDFS Part 500. The mapping shows support, not compliance.

#### Scope Red (ARTREKHA)
You are asked for the authorized target endpoints/CIDRs, allowed techniques, time window / TTL, egress
mode, and the operator and approver. The result feeds ARTREKHA's scope wizard. Scopes require
**two-person signing**: the drafter never signs, so have a second person available.

#### Configure
The agent walks each service's first-run wizard using the scopes. **TLS is on by default:** each
console generates its own self-signed certificate on first start and serves HTTPS out of the box. To
use your own CA-issued certificate, set `<SVC>_TLS_CERT` and `<SVC>_TLS_KEY`; to run plain HTTP behind
a terminating reverse proxy, set `<SVC>_TLS_DISABLE=1` (and `<SVC>_TLS_COOKIE`/`GTFO_COOKIE_SECURE` as
documented).

#### Generate and apply the IaC
Each repo ships a first-class Terraform module:
- `artrekha/deploy/iac/terraform/` — ARTREKHA plus the **ARTEX cells** (egress gateway + ARTEX,
  optional HexStrike kit).
- `antex/deploy/iac/terraform/docker/` — ANTEX (multi-role; shared data volume).
- `gtfo/deploy/iac/terraform/docker/` — GTFO (console + loki).

The agent fills in the values for your environment (for Terraform, a `terraform.tfvars` made from the
checked-in `terraform.tfvars.example`) and applies them through the delivery path you chose. Filled
values and secrets stay in a **private** location, such as your deploy repo or secret store; real
addressing never goes into these repos. The Docker modules must run on the machine that hosts the
Docker engine, or on a CI runner there. Docker Compose is a supported alternative. No NixOS module
ships in these repos; the agent can write one in your private configuration.

#### Verify
The deployment is done when:
- All three consoles answer over **HTTPS**.
- ANTEX fronts the protected service, and a normal client still gets the real application.
- GTFO's blocklist feed is reachable and the perimeter polls it.
- ANTEX's events arrive in the log store, each agreed log source shows events in GTFO under Detections, and one approved rule
  fires on a test request and reaches the person who should get it.
- ANTEX shows no **simulator not ready** entry, or you have the steps in section 1 for each one.
- The purple-team loop completes once: an ARTREKHA cell reaches the ANTEX test path → ANTEX detects and
  classifies → GTFO opens a fence and publishes the blocklist → release.

#### Write the rollback plan
From your first answer, a project hook (`.claude/settings.json`) records every question and answer, and
the agent records each change with its undo. When the deployment is verified, it turns that record into
a `ROLLBACK.md` specific to your environment.

The record holds your real addresses, so it is kept outside this repo, in `~/.local/state/morrigan/`
(set `MORRIGAN_STATE_DIR` before starting your agent to move it). Keep it as long as the deployment
exists, and back it up with your private IaC. If your agent asks whether to trust this folder, the hook
runs only once you accept.

## 1. What to do next (only if needed)
Skip this section if ANTEX fronts only HTTP services, or if its console shows no **simulator not ready**
entry.

For SSH, RDP, mail and SIP, ANTEX builds a simulator that behaves like *your* server. It questions the real
service by itself, but it also has to see once how that service reacts to an attack. You provide that with
one run of the ARTREKHA you control. Until then ANTEX disconnects confirmed attackers instead of deceiving
them. Normal users are not affected either way.

For each service the console lists:

1. **Open a calibration window.** Add this to the service in the ANTEX policy, and have a second person sign
   it. Use the single address your ARTREKHA cell attacks from, and a window of a few hours:
   ```yaml
   calibration: { cidrs: ["198.51.100.20/32"], until: "2027-01-31T18:00:00Z" }
   ```
2. **Scope the run.** In ARTREKHA, sign a scope for the ANTEX edge address and that service's port only, for
   example `tcp/22`. Target the edge, not the real server behind it. The
   edge passes this run on to the real service, so choose a quiet time and harmless techniques.
3. **Run it once.** ANTEX needs at least three connections, and for SSH a refused login. It does not count
   this attack against the address.
4. **Check.** The console entry disappears, and the edge log says `simulator ready`.
5. **Close the window.** Remove `calibration` from the policy, or let it expire. While it is open, ANTEX
   ignores attacks from that address.

ANTEX asks again only if its stored data is deleted.

Or give your agent this prompt: `calibrate the ANTEX simulators that are not ready`.

## 2. Roll back (clean teardown)
Open your agent in `morrigan/` and run:

```
/morrigan-rollback
```

It works for a finished deployment or one abandoned partway. The agent reads the record, compares it with
what is really there, shows you the plan, and asks before it changes anything or deletes data. It then
undoes each change the way it was delivered: `terraform destroy`, `docker compose down`, or a revert
through your pipeline. The protected service itself is untouched.

---

### Non-negotiables the agent enforces
- Real network/identity values go **only** into private build-time IaC, never into these repos.
- Red actions run only against **authorized** targets, under a two-person-signed scope, time-boxed.
- Containment (GTFO) is out-of-band and reversible; it never sits in the live request path.
- A `normal` client always gets the real service; nobody tests the edge from their own machine.
