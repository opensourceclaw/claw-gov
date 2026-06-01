# claw-gov

[![Version](https://img.shields.io/badge/Version-5.2.0-blue.svg)](https://github.com/opensourceclaw/claw-gov)
[![License](https://img.shields.io/badge/License-Apache%202.0-green.svg)](https://opensource.org/licenses/Apache-2.0)

Six-Layer Cognitive Governance Framework for OpenClaw.


## Architecture

- **Layer 1**: Intent Alignment
- **Layer 2**: Value Constraints
- **Layer 3**: Safety Boundaries
- **Layer 4**: Learning Governance
- **Layer 5**: Self-Reflection
- **Layer 6**: Ethics & Compliance

## Installation

```bash
pip install claw-gov
```

With optional dependencies:

```bash
pip install claw-gov[memory]    # claw-mem integration
pip install claw-gov[learning]  # claw-rl integration
pip install claw-gov[full]      # all optional deps
```

## Usage

```python
from claw_gov import CognitiveGovernance, GovernanceConfig

config = GovernanceConfig()
gov = CognitiveGovernance(config)
result = gov.govern(action, context)
```

## License

Apache-2.0
