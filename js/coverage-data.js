/* Morrigan — framework coverage dataset for the heatmaps on architecture.html#coverage.
 *
 * Three frameworks:
 *   attack  — MITRE ATT&CK, techniques-per-tactic, by ARTREKHA attack source ("tradecraft pack").
 *             Counts are from artrekha/docs/DARK-FOREST-INTEGRATION-ANALYSIS.md (Fig. 4) and match
 *             the per-tactic matrix on why.html.
 *   engage  — MITRE Engage activities, by ANTEX deception pack + GTFO's Affect fence.
 *             ANTEX-core values are ANTEX's shipped engage-coverage.csv (rendered on why.html).
 *             "AntiSyphon Active Defense" is the first ANTEX tradecraft pack (see
 *             antex/docs/tradecraft/antisyphon-active-defense.md), operationalized from the
 *             Antisyphon / Black Hills "Active Defense & Cyber Deception" material.
 *   owasp   — OWASP Top 10 for Agentic Applications (ASI01-ASI10, 2026). For ARTREKHA a cell is how
 *             hard the pack *exercises* the risk; for ANTEX/GTFO how well it *answers* it.
 *
 * Coverage scales differ per framework (ATT&CK = technique count; Engage = none/partial/full = 0/1/2;
 * OWASP = none/low/moderate/deep = 0/1/2/3); each heatmap carries its own colorbar.
 */
window.COVERAGE = {
  services: {
    ARTREKHA: { color: '#dc2626', packs: ['ARTEX native', 'HexStrike (MCP)', 'CyberStrikeAI'] },
    ANTEX:    { color: '#3b82f6', packs: ['ANTEX core', 'AntiSyphon Active Defense'] },
    GTFO:     { color: '#a855f7', packs: ['GTFO fence'] }
  },

  frameworks: {
    /* ---------------- MITRE ATT&CK ---------------- */
    attack: {
      label: 'MITRE ATT&CK — techniques per tactic',
      ref: 'https://attack.mitre.org/',
      accent: '#dc2626',
      scale: 'count',
      zmax: 15,
      colorscale: [[0, 'rgba(220,38,38,0.05)'], [0.35, 'rgba(220,38,38,0.35)'], [0.7, 'rgba(220,38,38,0.7)'], [1, 'rgba(220,38,38,0.97)']],
      packOrder: ['ARTEX native', 'HexStrike (MCP)', 'CyberStrikeAI'],
      rows: [
        { key: 'recon', label: 'Reconnaissance' },
        { key: 'resdev', label: 'Resource Development' },
        { key: 'initial', label: 'Initial Access' },
        { key: 'exec', label: 'Execution' },
        { key: 'persist', label: 'Persistence' },
        { key: 'privesc', label: 'Privilege Escalation' },
        { key: 'stealth', label: 'Stealth / Defense Evasion' },
        { key: 'defimp', label: 'Defense Impairment' },
        { key: 'cred', label: 'Credential Access' },
        { key: 'disco', label: 'Discovery' },
        { key: 'lateral', label: 'Lateral Movement' },
        { key: 'collect', label: 'Collection' },
        { key: 'c2', label: 'Command and Control' },
        { key: 'exfil', label: 'Exfiltration' },
        { key: 'impact', label: 'Impact' }
      ],
      data: {
        'ARTEX native':    { recon: 3, resdev: 0, initial: 2, exec: 1, persist: 2, privesc: 2, stealth: 3, defimp: 1, cred: 5, disco: 3, lateral: 3, collect: 4, c2: 2, exfil: 2, impact: 0 },
        'HexStrike (MCP)': { recon: 10, resdev: 0, initial: 4, exec: 3, persist: 3, privesc: 3, stealth: 5, defimp: 1, cred: 7, disco: 15, lateral: 3, collect: 6, c2: 5, exfil: 2, impact: 1 },
        'CyberStrikeAI':   { recon: 7, resdev: 3, initial: 4, exec: 4, persist: 5, privesc: 5, stealth: 6, defimp: 2, cred: 6, disco: 13, lateral: 5, collect: 8, c2: 8, exfil: 3, impact: 4 }
      }
    },

    /* ---------------- MITRE Engage ---------------- */
    engage: {
      label: 'MITRE Engage — activities covered',
      ref: 'https://engage.mitre.org/',
      accent: '#3b82f6',
      scale: 'engage',
      zmax: 2,
      colorscale: [[0, 'rgba(59,130,246,0.05)'], [0.5, 'rgba(59,130,246,0.5)'], [1, 'rgba(59,130,246,0.96)']],
      packOrder: ['ANTEX core', 'AntiSyphon Active Defense', 'GTFO fence'],
      rows: [
        { key: 'SAC0004', label: 'Prepare · Cyber Threat Intelligence' },
        { key: 'SAC0012', label: 'Prepare · Engagement Environment' },
        { key: 'SAC0005', label: 'Prepare · Gating Criteria' },
        { key: 'SAC0001', label: 'Prepare · Operational Objective' },
        { key: 'SAC0002', label: 'Prepare · Persona Creation' },
        { key: 'SAC0003', label: 'Prepare · Storyboarding' },
        { key: 'SAC0009', label: 'Prepare · Threat Model' },
        { key: 'EAC0001', label: 'Expose · API Monitoring' },
        { key: 'EAC0002', label: 'Expose · Network Monitoring' },
        { key: 'EAC0003', label: 'Expose · System Activity Monitoring' },
        { key: 'EAC0004', label: 'Expose · Network Analysis' },
        { key: 'EAC0005', label: 'Expose · Lures' },
        { key: 'EAC0013', label: 'Expose · Malware Detonation' },
        { key: 'EAC0023', label: 'Expose · Introduced Vulnerabilities' },
        { key: 'EAC0014', label: 'Expose · Software Manipulation' },
        { key: 'EAC0019', label: 'Affect · Baseline' },
        { key: 'EAC0020', label: 'Affect · Isolation' },
        { key: 'EAC0016', label: 'Affect · Network Manipulation' },
        { key: 'EAC0018', label: 'Affect · Security Controls' },
        { key: 'EAC0021', label: 'Affect · Attack Vector Migration' },
        { key: 'EAC0009', label: 'Affect · Email Manipulation' },
        { key: 'EAC0006', label: 'Elicit · Application Diversity' },
        { key: 'EAC0022', label: 'Elicit · Artifact Diversity' },
        { key: 'EAC0007', label: 'Elicit · Network Diversity' },
        { key: 'EAC0008', label: 'Elicit · Burn-In' },
        { key: 'EAC0015', label: 'Elicit · Information Manipulation' },
        { key: 'EAC0011', label: 'Elicit · Pocket Litter' },
        { key: 'EAC0012', label: 'Elicit · Personas' }
      ],
      data: {
        'ANTEX core': {
          SAC0004: 2, SAC0012: 2, SAC0005: 2, SAC0001: 2, SAC0002: 1, SAC0003: 2, SAC0009: 2,
          EAC0001: 2, EAC0002: 2, EAC0003: 1, EAC0004: 2, EAC0005: 2, EAC0013: 1, EAC0023: 2, EAC0014: 2,
          EAC0019: 2, EAC0020: 2, EAC0016: 2, EAC0018: 2, EAC0021: 2, EAC0009: 0,
          EAC0006: 1, EAC0022: 2, EAC0007: 1, EAC0008: 1, EAC0015: 2, EAC0011: 2, EAC0012: 1
        },
        'AntiSyphon Active Defense': {
          SAC0004: 2, SAC0012: 1, SAC0005: 2, SAC0001: 1, SAC0002: 1, SAC0003: 0, SAC0009: 2,
          EAC0001: 1, EAC0002: 2, EAC0003: 2, EAC0004: 2, EAC0005: 2, EAC0013: 1, EAC0023: 2, EAC0014: 2,
          EAC0019: 0, EAC0020: 1, EAC0016: 2, EAC0018: 1, EAC0021: 2, EAC0009: 0,
          EAC0006: 2, EAC0022: 2, EAC0007: 2, EAC0008: 1, EAC0015: 2, EAC0011: 2, EAC0012: 1
        },
        'GTFO fence': {
          SAC0004: 0, SAC0012: 0, SAC0005: 1, SAC0001: 0, SAC0002: 0, SAC0003: 0, SAC0009: 0,
          EAC0001: 0, EAC0002: 0, EAC0003: 0, EAC0004: 0, EAC0005: 0, EAC0013: 0, EAC0023: 0, EAC0014: 0,
          EAC0019: 1, EAC0020: 2, EAC0016: 2, EAC0018: 2, EAC0021: 1, EAC0009: 0,
          EAC0006: 0, EAC0022: 0, EAC0007: 0, EAC0008: 0, EAC0015: 0, EAC0011: 0, EAC0012: 0
        }
      }
    },

    /* ---------------- OWASP Top 10 for Agentic Applications ---------------- */
    owasp: {
      label: 'OWASP Top 10 for Agentic Applications (2026)',
      ref: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications/',
      accent: '#f59e0b',
      scale: 'owasp',
      zmax: 3,
      colorscale: [[0, 'rgba(245,158,11,0.05)'], [0.34, 'rgba(245,158,11,0.33)'], [0.67, 'rgba(245,158,11,0.66)'], [1, 'rgba(245,158,11,0.97)']],
      packOrder: ['ARTEX native', 'HexStrike (MCP)', 'CyberStrikeAI', 'ANTEX core', 'AntiSyphon Active Defense', 'GTFO fence'],
      rows: [
        { key: 'ASI01', label: 'ASI01 · Agent Goal Hijack' },
        { key: 'ASI02', label: 'ASI02 · Tool Misuse & Exploitation' },
        { key: 'ASI03', label: 'ASI03 · Identity & Privilege Abuse' },
        { key: 'ASI04', label: 'ASI04 · Agentic Supply Chain' },
        { key: 'ASI05', label: 'ASI05 · Unexpected Code Execution (RCE)' },
        { key: 'ASI06', label: 'ASI06 · Memory & Context Poisoning' },
        { key: 'ASI07', label: 'ASI07 · Insecure Inter-Agent Comms' },
        { key: 'ASI08', label: 'ASI08 · Cascading Failures' },
        { key: 'ASI09', label: 'ASI09 · Human-Agent Trust Exploitation' },
        { key: 'ASI10', label: 'ASI10 · Rogue Agents' }
      ],
      data: {
        'ARTEX native':              { ASI01: 2, ASI02: 2, ASI03: 1, ASI04: 1, ASI05: 1, ASI06: 2, ASI07: 1, ASI08: 1, ASI09: 2, ASI10: 1 },
        'HexStrike (MCP)':           { ASI01: 1, ASI02: 3, ASI03: 2, ASI04: 2, ASI05: 2, ASI06: 1, ASI07: 2, ASI08: 1, ASI09: 0, ASI10: 1 },
        'CyberStrikeAI':             { ASI01: 3, ASI02: 3, ASI03: 2, ASI04: 1, ASI05: 3, ASI06: 2, ASI07: 1, ASI08: 2, ASI09: 1, ASI10: 2 },
        'ANTEX core':                { ASI01: 2, ASI02: 3, ASI03: 1, ASI04: 0, ASI05: 1, ASI06: 3, ASI07: 1, ASI08: 1, ASI09: 2, ASI10: 2 },
        'AntiSyphon Active Defense': { ASI01: 1, ASI02: 2, ASI03: 2, ASI04: 0, ASI05: 1, ASI06: 1, ASI07: 0, ASI08: 1, ASI09: 2, ASI10: 3 },
        'GTFO fence':                { ASI01: 1, ASI02: 2, ASI03: 2, ASI04: 0, ASI05: 1, ASI06: 0, ASI07: 1, ASI08: 2, ASI09: 0, ASI10: 3 }
      }
    }
  },

  /* which service each pack belongs to (for colouring / hover) */
  packService: {
    'ARTEX native': 'ARTREKHA', 'HexStrike (MCP)': 'ARTREKHA', 'CyberStrikeAI': 'ARTREKHA',
    'ANTEX core': 'ANTEX', 'AntiSyphon Active Defense': 'ANTEX',
    'GTFO fence': 'GTFO'
  },

  /* coverage-word lookups per scale */
  words: {
    engage: { 0: 'none', 1: 'partial', 2: 'full' },
    owasp: { 0: 'none', 1: 'low', 2: 'moderate', 3: 'deep' }
  }
};
