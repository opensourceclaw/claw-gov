# claw-gov API Reference

## Core Governance APIs

### EthicsCompliance
```typescript
checkCompliance(action: AgentAction): ComplianceResult
validateEthics(decision: Decision): EthicsReport
auditTrail(sessionId: string): AuditRecord[]
```

### CognitiveGovernance
```typescript
evaluateAction(context: Context, action: Action): GovernanceResult
getPolicies(): Policy[]
updatePolicy(policyId: string, updates: Partial<Policy>): Policy
```

### ConstitutionStore
```typescript
getPrinciple(id: string): Principle
getAllPrinciples(): Principle[]
addPrinciple(principle: Principle): void
validateAgainstConstitution(action: Action): ValidationResult
```

### Usage Example
```typescript
import { EthicsCompliance, CognitiveGovernance } from 'claw-gov';

const governance = new CognitiveGovernance();
const result = governance.evaluateAction(context, proposedAction);
if (result.approved) {
  // proceed with action
}
```
