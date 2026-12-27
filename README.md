# claw-gov

<div align="center">

**Six-Layer Cognitive Governance for Agent**

*Keep AI Agents Safe, Aligned, and Accountable*

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Version](https://img.shields.io/badge/Version-7.9.0-blue.svg)](https://github.com/opensourceclaw/claw-gov/releases/tag/v7.9.0)
[![CI](https://img.shields.io/badge/CI-ci.yml-blue.svg)](https://github.com/opensourceclaw/claw-gov/actions/workflows/ci.yml)

</div>

---

## Project Overview

claw-gov is a **six-layer cognitive governance framework** for Agent. It sits between an agent's intent and its actions, evaluating every decision against constitutional rules, safety boundaries, and ethical constraints before anything executes.

### Core Features

| Feature | Description |
|---------|-------------|
| **L1-L6 Governance Pipeline** | Intent Alignment → Value Constraints → Safety Boundaries → Learning Governance → Self-Reflection → Ethics & Compliance |
| **Rule-Based Constitution** | Enforce constitutional rules on every action with configurable conflict resolution |
| **Risk-Aware Safety** | Classify actions by risk (low / medium / high / critical) with approval gates at high & critical levels |
| **Governed Spawn Gate** | Runtime spawn governed as `spawn:<targetAgentId>` with actor-binding whitelist and default-deny (v7.8.0) |
| **Delegation Ledger** | Append-only delegation audit store: actor / target / granted scope / time, queryable by actor, target, outcome, repo identity (v7.8.0) |
| **Repository Identity Resolver** | Resolves a linked worktree to its main worktree via `git rev-parse --git-common-dir` + `git worktree list`; unresolvable identity fails closed (v7.8.0) |
| **Actor Normalization** | Case-insensitive `resolveRole()` accepts devclaw's lowercase executor faces (`friday`/`jarvis`/…); denial reasons use canonical roles (v7.8.1–7.8.2) |
| **Human-in-the-Loop** | Escalate ambiguous or high-risk decisions to a human via `HumanLoop` |
| **Audit Trail** | Append-only audit log with anomaly detection and compliance checks |
| **Plugin Native** | TypeScript OpenClaw plugin — no external services, runs in-process |

### Why claw-gov?

Autonomous agents act fast — too fast for a human to review each step. claw-gov adds a governance gate that is:

- **Composable**: Run the full L1-L6 pipeline, or call individual layer checks directly
- **Policy-Driven**: Rules come from a constitutional policy engine, not hardcoded logic
- **Fail-Closed**: Spawn targets outside the whitelist and unresolvable repository identity are denied by default
- **Transparent**: Every decision records which layers ran and why an action was approved or rejected; every governed write lands in the delegation ledger and audit trail
- **Lightweight**: Pure TypeScript, in-process, no infrastructure required

---

## The Six Layers

| Layer | Name | Responsibility |
|-------|------|----------------|
| **L1** | Intent Alignment | Validate that the requested action matches a valid intent type |
| **L2** | Value Constraints | Enforce constitutional rules and resolve value conflicts |
| **L3** | Safety Boundaries | Classify risk and gate high / critical-risk actions |
| **L4** | Learning Governance | Govern how the agent learns and adapts its behavior |
| **L5** | Self-Reflection | Review past actions for consistency and drift |
| **L6** | Ethics & Compliance | Check actions against ethical and compliance standards |

---

## What it governs

claw-gov exposes its governance pipeline to OpenClaw through a set of capability tools (`contracts.tools` in `openclaw.plugin.json`):

| Tool | Purpose |
|------|---------|
| `gov_check_permission` | Validate an action against the L1-L6 pipeline |
| `gov_audit` | Record actions to the append-only audit log |
| `gov_git_commit_intercept` | Intercept and govern git commits |
| `gov_test_stage_enforce` | Enforce governance at the test stage |
| `gov_release_stage_enforce` | Enforce governance at the release stage |

---

## Competitive Analysis

We compare claw-gov against the most widely adopted agent-guardrail frameworks: **NVIDIA NeMo Guardrails**, **Guardrails AI**, and **Microsoft Presidio**.

Note: these projects are primarily input/output guardrail or data-privacy layers; claw-gov is a full cognitive governance pipeline. This analysis highlights where a governance framework differs from a guardrail library.

### Comprehensive Comparison

| Dimension | claw-gov | NeMo Guardrails | Guardrails AI | Microsoft Presidio |
|----------|-----------|-----------------|---------------|--------------------|
| Primary Focus | Cognitive governance pipeline | Conversational guardrails (Colang) | Structural output validation | PII detection & redaction |
| Governance Depth | L1-L6 six layers | Rail-based topical/Canonical flows | Per-validator, per-call | Detect-anonymize pipeline |
| Risk Tiers | low/medium/high/critical + approval gates | Flow-level | Validator-level | Not applicable |
| Human-in-the-Loop | Built-in `HumanLoop` escalation | Possible via custom rails | Manual | Manual |
| Spawn / Delegation Governance | Whitelist + default-deny + ledger | Not applicable | Not applicable | Not applicable |
| Audit | Append-only audit log + delegation ledger | Rails traces | Validation logs | Anonymization logs |
| Runtime Integration | OpenClaw plugin (`onStartup`), pi agent adapter | Python/LLM app frameworks | Python SDK | Python SDK + containers |
| Language | Pure TypeScript, in-process | Python | Python | Python |

### Feature-by-Feature Analysis

#### 1. Governance Depth

| Aspect | claw-gov | Guardrail libraries |
|--------|----------|---------------------|
| Decision model | Six cognitive layers, each independently composable | Single-pass rails/validators |
| Policy source | Constitutional policy engine | Rail definitions / validator configs |
| Conflict resolution | Built-in value-conflict resolution | Not applicable |

**Analysis**: Guardrail libraries excel at boundary checks on text; claw-gov governs the decision itself — intent, values, risk, learning, reflection, ethics — before an action executes.

#### 2. Multi-Agent Governance

| Aspect | claw-gov | Guardrail libraries |
|--------|----------|---------------------|
| Spawn governance | `spawn:<targetAgentId>` whitelist, default-deny | Not applicable |
| Hard exclusions | `ArchitectAgent` / `ProductOwner` / `Releaser` / `System` can never be spawn targets | Not applicable |
| Delegation ledger | Append-only, queryable by actor/target/outcome/repo | Not applicable |
| Repository identity | Worktree-aware, fails closed | Not applicable |

**Analysis**: Multi-agent spawn and delegation governance is unique to claw-gov in this comparison set — guardrail libraries operate on text, not on agent-to-agent trust.

#### 3. Accountability

| Aspect | claw-gov | Guardrail libraries |
|--------|----------|---------------------|
| Audit trail | Append-only + anomaly detection + compliance checks | Framework-dependent |
| Provenance | Every governed write carries actor/action/time/source | Validator reports |
| Escalation | `HumanLoop` for ambiguous/high-risk | Manual |

**Analysis**: claw-gov treats accountability as a first-class feature rather than a side effect of logging.

### When to Choose Which

| Use Case | Recommended |
|----------|-------------|
| OpenClaw multi-agent fleets | claw-gov |
| Conversational topical guardrails | NeMo Guardrails |
| Structural output schema validation | Guardrails AI |
| PII detection and redaction | Microsoft Presidio |
| Governed release / test / commit stages | claw-gov |
| Constitutional policy + audit + human escalation | claw-gov |

### Summary

Guardrail libraries and claw-gov are complementary, not competing: guardrails police **text**, claw-gov governs **decisions**. In the claw-* family, claw-gov provides the governed-write gate that claw-mem (memory), claw-ctx (context), and claw-graph (system graph) plug into.

---

## Milestones and Progress

| Version | Date | Theme | Status |
|---------|------|-------|--------|
| v7.9.0 | 2026-11-30 | reload.turnHandover (#9) | Current |
| v7.8.2 | 2026-10-30 | PermissionMatrix actor normalization + `resolveRole` trim (Edith P3 batch) | |
| v7.8.1 | 2026-10-29 | Spawn-gate alias casing (case-insensitive devclaw faces) + `AuditLog.query()` fix | |
| v7.8.0 | 2026-10-28 | Spawn gate actor-binding + delegation ledger + repository identity resolver | |
| v7.7.3 | 2026-09-09 | Security closure (Dependabot sweep 30 → 0, dependency pins) | |
| v7.7.0 | 2026-08-22 | pi agent adapter (`pi_plugin/`) | |
| v7.0.0 | 2026-08-01 | Capability Layer (`IGovernanceCapability` for OpenClaw Runtime) | |
| v5.2.0 | 2026-06-02 | Internal maintenance update | |
| v5.1.0 | 2026-05-31 | Plugin TS native bridge (Python subprocess → direct TypeScript) + full L1-L6 pipeline | |
| v0.1.1 | 2026-05-26 | Initial release (GovernanceGate, CognitiveGovernance core modules) | |

### Upcoming

- devclaw `before_tool_call` hook wiring + host-side ledger fields (cross-repo follow-up, noted in v7.8.0)
- Continued alias coverage for spawn-gate actor resolution

---

## Installation

### Prerequisites

- **Node.js**: 22 or higher
- **npm**: Latest version

### Quick Install

```bash
# Clone the repository
git clone https://github.com/opensourceclaw/claw-gov.git
cd claw-gov

# Install dependencies
npm install

# Build the project
npm run build
```

### As OpenClaw Plugin

**The plugin entry (`openclaw.plugin.json` → `./openclaw_plugin/index.ts`) points at the built plugin — run `npm run build` first. A bare git clone without a build cannot be loaded.**

`activation.onStartup: true` makes the plugin load at gateway startup; the five governance tools in `contracts.tools` register automatically.

The plugin **id** is `claw-gov` (from `openclaw.plugin.json`). The sanctioned enable path is the plugin CLI, which writes `plugins.entries.claw-gov.enabled: true` for you:

```bash
openclaw plugins install <claw-gov.tgz-or-dir> --force --accept-capabilities
```

If your config uses the exclusive `plugins.allow` list, the id to list is `claw-gov` (the manifest id — `openclaw plugins install` adds it automatically when an allow list already exists):

```json
{
  "plugins": {
    "allow": ["claw-gov"]
  }
}
```

Note: claw-gov is a **standalone (slot-less) plugin**. Slot keys (`plugins.slots.`) only exist for `memory` (claw-mem) and `contextEngine` (claw-ctx) — claw-gov is enabled by id instead, which is why its config expression differs from claw-mem's.

### As Pi Agent Plugin

claw-gov also ships a **pi agent** adapter (`pi_plugin/`, since v7.7.0). The governance tools are wrapped as pi agent `AgentTool` definitions with TypeBox schemas.

- **Peer dependency**: `@earendil-works/pi-agent-core >= 0.84.2`.

### Verify Installation

```bash
# Run all tests (full suite: 270 tests)
npm test

# Build for production
npm run build
```

---

## Architecture

```
+-------------------------------------------------------------+
|                      claw-gov                                |
+-------------------------------------------------------------+
|                                                              |
|   Action ──►  L1 Intent Alignment                            |
|                 ▼                                           |
|               L2 Value Constraints                          |
|                 ▼                                           |
|               L3 Safety Boundaries                          |
|                 ▼                                           |
|               L4 Learning Governance                        |
|                 ▼                                           |
|               L5 Self-Reflection                            |
|                 ▼                                           |
|               L6 Ethics & Compliance                        |
|                 ▼                                           |
|          approved / rejected + audit log                    |
|                                                              |
|   Spawn gate ──► whitelist / default-deny ──► ledger         |
|   Governed writes ──► schema → permission → invariant        |
|                       → conflict ──► audit trail             |
+-------------------------------------------------------------+
```

---

## Usage

### Basic API

```typescript
import { governAction } from '@opensourceclaw/claw-gov';

// One-shot governance check on an action
const result = governAction({
  action_type: 'execute',
  target: 'git push origin main',
  parameters: { branch: 'main' },
  context: { user: 'karen' },
  timestamp: new Date().toISOString(),
});

if (result.approved) {
  console.log('Action approved across all layers:', result.metadata.layers_executed);
} else {
  console.log('Action rejected:', result.violations);
}
```

### Orchestrator API

```typescript
import { CognitiveGovernance } from '@opensourceclaw/claw-gov';

const gov = new CognitiveGovernance();

const result = gov.governAction({
  action_type: 'modify',
  target: 'src/config.ts',
  parameters: { permission: 'write' },
  context: { user: 'jarvis' },
  timestamp: new Date().toISOString(),
});
```

### Simplified Bridge

```typescript
import { governCheck } from '@opensourceclaw/claw-gov';

const outcome = governCheck('git commit -m "release v7.8.2"', { stage: 'release' });
// => { passed: boolean, violations: string[], layers: string[], timestamp: string }
```

### OpenClaw Integration

claw-gov registers its governance tools automatically as an OpenClaw plugin (`activation.onStartup`), so OpenClaw can call `gov_check_permission` and `gov_audit` at runtime.

---

## Testing

```bash
# Run all tests (full suite: 270 tests)
npm test
```

Coverage is collected and uploaded to Codecov by [ci.yml](./.github/workflows/ci.yml).

---

## Contributing

We welcome contributions from the community!

### How to Contribute

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Community channels

- **GitHub Issues**: Report bugs and request features
- **Discussions**: Ask questions and share ideas

---

## License

claw-gov is licensed under the **Apache License 2.0**.

```
Copyright 2026 OpenSourceClaw Contributors

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

### Why Apache 2.0?

- **Permissive**: Allows commercial use and modifications
- **Safe**: Provides patent protections for contributors
- **Compatible**: Works well with other open source licenses
- **Industry Standard**: Used by Google, IBM, and other major projects

---

## Support

- **Issue Tracker**: [github.com/opensourceclaw/claw-gov/issues](https://github.com/opensourceclaw/claw-gov/issues)
- **Discussions**: [github.com/opensourceclaw/claw-gov/discussions](https://github.com/opensourceclaw/claw-gov/discussions)

---

<div align="center">

Made with love by the OpenSourceClaw Community

</div>
