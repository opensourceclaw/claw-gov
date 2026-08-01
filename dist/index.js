"use strict";
// claw-gov v7.0.0 — Public API
Object.defineProperty(exports, "__esModule", { value: true });
exports.GovernanceCapability = exports.defaultPhase3Config = exports.defaultEthicsConfig = exports.defaultReflectionConfig = exports.defaultLearningConfig = exports.defaultValueConfig = exports.defaultSafetyConfig = exports.defaultIntentConfig = exports.defaultGovernanceConfig = exports.createViolation = exports.createIntent = exports.createGovernanceResult = exports.createAction = exports.EthicsCompliance = exports.checkEthicsCompliance = exports.SelfReflection = exports.checkSelfReflection = exports.LearningGovernance = exports.checkLearningGovernance = exports.SafetyBoundaries = exports.checkSafetyBoundaries = exports.ValueConstraints = exports.checkValueConstraints = exports.IntentAlignment = exports.checkIntentAlignment = exports.createGovernance = exports.governTrace = exports.governCheck = exports.CognitiveGovernance = exports.governAction = exports.HumanLoop = exports.InfoFlowControl = exports.ActionValidator = exports.InputGuardrail = exports.ComplianceChecker = exports.AnomalyDetector = exports.AuditLog = exports.RuleValidator = exports.parseConstitution = void 0;
// Constitution & Audit (v5.4.0)
var constitution_1 = require("./constitution");
Object.defineProperty(exports, "parseConstitution", { enumerable: true, get: function () { return constitution_1.parseConstitution; } });
Object.defineProperty(exports, "RuleValidator", { enumerable: true, get: function () { return constitution_1.RuleValidator; } });
var audit_1 = require("./audit");
Object.defineProperty(exports, "AuditLog", { enumerable: true, get: function () { return audit_1.AuditLog; } });
Object.defineProperty(exports, "AnomalyDetector", { enumerable: true, get: function () { return audit_1.AnomalyDetector; } });
Object.defineProperty(exports, "ComplianceChecker", { enumerable: true, get: function () { return audit_1.ComplianceChecker; } });
// Hooks (v5.3.0)
var hooks_1 = require("./hooks");
Object.defineProperty(exports, "InputGuardrail", { enumerable: true, get: function () { return hooks_1.InputGuardrail; } });
Object.defineProperty(exports, "ActionValidator", { enumerable: true, get: function () { return hooks_1.ActionValidator; } });
Object.defineProperty(exports, "InfoFlowControl", { enumerable: true, get: function () { return hooks_1.InfoFlowControl; } });
Object.defineProperty(exports, "HumanLoop", { enumerable: true, get: function () { return hooks_1.HumanLoop; } });
// Orchestrator
var cognitive_governance_1 = require("./cognitive_governance");
Object.defineProperty(exports, "governAction", { enumerable: true, get: function () { return cognitive_governance_1.governAction; } });
Object.defineProperty(exports, "CognitiveGovernance", { enumerable: true, get: function () { return cognitive_governance_1.CognitiveGovernance; } });
// Bridge utilities
var bridge_1 = require("./bridge");
Object.defineProperty(exports, "governCheck", { enumerable: true, get: function () { return bridge_1.governCheck; } });
Object.defineProperty(exports, "governTrace", { enumerable: true, get: function () { return bridge_1.governTrace; } });
Object.defineProperty(exports, "createGovernance", { enumerable: true, get: function () { return bridge_1.createGovernance; } });
// Individual layer check functions (backward compat)
var intent_alignment_1 = require("./intent_alignment");
Object.defineProperty(exports, "checkIntentAlignment", { enumerable: true, get: function () { return intent_alignment_1.checkIntentAlignment; } });
Object.defineProperty(exports, "IntentAlignment", { enumerable: true, get: function () { return intent_alignment_1.IntentAlignment; } });
var value_constraints_1 = require("./value_constraints");
Object.defineProperty(exports, "checkValueConstraints", { enumerable: true, get: function () { return value_constraints_1.checkValueConstraints; } });
Object.defineProperty(exports, "ValueConstraints", { enumerable: true, get: function () { return value_constraints_1.ValueConstraints; } });
var safety_boundaries_1 = require("./safety_boundaries");
Object.defineProperty(exports, "checkSafetyBoundaries", { enumerable: true, get: function () { return safety_boundaries_1.checkSafetyBoundaries; } });
Object.defineProperty(exports, "SafetyBoundaries", { enumerable: true, get: function () { return safety_boundaries_1.SafetyBoundaries; } });
var learning_governance_1 = require("./learning_governance");
Object.defineProperty(exports, "checkLearningGovernance", { enumerable: true, get: function () { return learning_governance_1.checkLearningGovernance; } });
Object.defineProperty(exports, "LearningGovernance", { enumerable: true, get: function () { return learning_governance_1.LearningGovernance; } });
var self_reflection_1 = require("./self_reflection");
Object.defineProperty(exports, "checkSelfReflection", { enumerable: true, get: function () { return self_reflection_1.checkSelfReflection; } });
Object.defineProperty(exports, "SelfReflection", { enumerable: true, get: function () { return self_reflection_1.SelfReflection; } });
var ethics_compliance_1 = require("./ethics_compliance");
Object.defineProperty(exports, "checkEthicsCompliance", { enumerable: true, get: function () { return ethics_compliance_1.checkEthicsCompliance; } });
Object.defineProperty(exports, "EthicsCompliance", { enumerable: true, get: function () { return ethics_compliance_1.EthicsCompliance; } });
// Models
var models_1 = require("./models");
Object.defineProperty(exports, "createAction", { enumerable: true, get: function () { return models_1.createAction; } });
Object.defineProperty(exports, "createGovernanceResult", { enumerable: true, get: function () { return models_1.createGovernanceResult; } });
Object.defineProperty(exports, "createIntent", { enumerable: true, get: function () { return models_1.createIntent; } });
Object.defineProperty(exports, "createViolation", { enumerable: true, get: function () { return models_1.createViolation; } });
// Config
var config_1 = require("./config");
Object.defineProperty(exports, "defaultGovernanceConfig", { enumerable: true, get: function () { return config_1.defaultGovernanceConfig; } });
Object.defineProperty(exports, "defaultIntentConfig", { enumerable: true, get: function () { return config_1.defaultIntentConfig; } });
Object.defineProperty(exports, "defaultSafetyConfig", { enumerable: true, get: function () { return config_1.defaultSafetyConfig; } });
Object.defineProperty(exports, "defaultValueConfig", { enumerable: true, get: function () { return config_1.defaultValueConfig; } });
Object.defineProperty(exports, "defaultLearningConfig", { enumerable: true, get: function () { return config_1.defaultLearningConfig; } });
Object.defineProperty(exports, "defaultReflectionConfig", { enumerable: true, get: function () { return config_1.defaultReflectionConfig; } });
Object.defineProperty(exports, "defaultEthicsConfig", { enumerable: true, get: function () { return config_1.defaultEthicsConfig; } });
Object.defineProperty(exports, "defaultPhase3Config", { enumerable: true, get: function () { return config_1.defaultPhase3Config; } });
// v7.0.0: Capability Layer
var index_1 = require("./capability/index");
Object.defineProperty(exports, "GovernanceCapability", { enumerable: true, get: function () { return index_1.GovernanceCapability; } });
