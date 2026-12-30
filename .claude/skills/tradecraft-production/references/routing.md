# Relevance-and-routing gate

Decide, per intake item, which product(s) it feeds. Run this before any research.

## The two adoption rules

**ARTREKHA (offensive emulation).** A technique becomes steering only if emulating it makes an
*authorized* test quieter, safer for the client, or more accountable. If the only value of a
behaviour is to hide who is testing or to evade the client's defenders, it does NOT go to the
agent - route it to ANTEX detection instead. ARTREKHA gets a noise governor, never anonymisation
or anti-forensics.

**ANTEX (deception).** A technique becomes a pack only if the attacker *interacts with* something we
can fake (poison, not venom) and the lure can be built so it never fires on an allowlisted client
(crawler, monitor, named tester). ANTEX never acts against the caller's host.

## Decision table

| What the source describes | ARTREKHA | ANTEX |
|---|---|---|
| An exploitation / post-ex behaviour an operator should reproduce safely in scope | emulate (excluding destructive steps) | decoy the thing the attacker touches |
| Self-propagation, worm, mass-scan beyond scope | EXCLUDE (never autonomous) | optionally: honey surface that absorbs the scan |
| Defender-evasion, anti-forensics, attribution hiding | EXCLUDE -> route here | detection signal / lure design input |
| Credential / secret harvesting | findings-only steering (redact, no bulk exfil) | honeytokens that alert on use |
| Persistence (tasks, services, keys) | artifact-ledger steering; extreme-risk gated to approval | decoy persistence surface |
| Identity / IdP / OAuth abuse | accountability steering (log the quiet events) | honey users / clients / app-assignment |
| STIX indicator (URL, hash, host) | NOT a target; a detection signal routed to ANTEX | honey/decoy match material |
| STIX attack-pattern / intrusion-set | emulate the behaviour in scope | pick which lures to plant |
| Strategy, commentary, product news, no concrete TTP | parked | parked |

## Exclusions that are always hard stops

- Deploying real malware or a real worm, or reproducing an attacker's live C2 or real victims.
- Defender-evasion or anti-forensics as autonomous agent behaviour (ARTREKHA).
- Any action against the caller's host (ANTEX): hack-back, exploit injection, resource consumption.
- Using a real secret found in a source, or committing one to the starter repo.

## Parking (not everything scraped is a pack)

Park when the item is strategic/analytical with no operationalisable technique. Record the reason
in the ledger. Example: an essay arguing which SOC agents to buy in 2027 is parked - it has no
concrete TTP to emulate or deceive, even though it is on-theme. A later concrete issue from the same
newsletter may still produce a pack.
