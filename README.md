# claw-gov

<div align="center">

**Six-Layer Cognitive Governance for Agent**

*Keep AI Agents Safe, Aligned, and Accountable*

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Version](https://img.shields.io/badge/Version-7.7.0-blue.svg)](https://github.com/opensourceclaw/claw-gov)
[![CI](https://github.com/opensourceclaw/claw-gov/actions/workflows/ci.yml/badge.svg)](https://github.com/opensourceclaw/claw-gov/actions/workflows/ci.yml)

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
| **Human-in-the-Loop** | Escalate ambiguous or high-risk decisions to a human via `HumanLoop` |
| **Audit Trail** | Append-only audit log with anomaly detection and compliance checks |
| **Plugin Native** | TypeScript OpenClaw plugin — no external services, runs in-process |

### Why claw-gov?

Autonomous agents act fast — too fast for a human to review each step. claw-gov adds a governance gate that is:

- **Composable**: Run the full L1-L6 pipeline, or call individual layer checks directly
- **Policy-Driven**: Rules come from a constitutional policy engine, not hardcoded logic
- **Transparent**: Every decision records which layers ran and why an action was approved or rejected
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

claw-gov exposes its governance pipeline to OpenClaw through a set of capability tools:

| Tool | Purpose |
|------|---------|
| `gov_check_permission` | Validate an action against the L1-L6 pipeline |
| `gov_audit` | Record actions to the append-only audit log |
| `gov_git_commit_intercept` | Intercept and govern git commits |
| `gov_test_stage_enforce` | Enforce governance at the test stage |
| `gov_release_stage_enforce` | Enforce governance at the release stage |

---

## Installation

### Prerequisites

- **Node.js**: 18 or higher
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

add to your OpenClaw configuration:

```json
{
  "plugins": {
    "allow": ["opensourceclaw-claw-gov"]
  }
}
```

### Verify Installation

```bash
# Run tests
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

const outcome = governCheck('git commit -m "release v7.7.0"', { stage: 'release' });
// => { passed: boolean, violations: string[], layers: string[], timestamp: string }
```

### OpenClaw Integration

claw-gov registers its governance tools automatically as an OpenClaw plugin, so OpenClaw can call `gov_check_permission` and `gov_audit` at runtime.

---

## Testing

```bash
# Run all tests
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
