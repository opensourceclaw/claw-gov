import type { Action, ValidationResult, Intent, AlignedIntent, SovereigntyCheck } from "./models.js";
import type { IntentConfig } from "./config.js";
export declare const KEYWORD_PATTERNS: Array<[RegExp, string, number]>;
export declare const TYPE_PRIORITY: Record<string, number>;
export declare const SUFFIX_PATTERNS: RegExp;
export declare function extractTarget(userInput: string, _actionType: string): string;
export declare function classifyByKeywords(userInput: string): Array<[string, number]>;
export declare function captureIntent(userInput: string, context?: Record<string, unknown> | null): Intent;
export declare function validateIntent(intent: Intent, config?: IntentConfig): string[];
export declare function alignWithContext(intent: Intent, context?: Record<string, unknown> | null): AlignedIntent;
export declare function checkSovereignty(intent: Intent, config?: IntentConfig): SovereigntyCheck;
export declare function process(userInput: string, context?: Record<string, unknown> | null): Intent;
export declare class IntentAlignment {
    private config;
    constructor(config?: IntentConfig);
    getConfig(): IntentConfig;
    setConfig(config: Partial<IntentConfig>): void;
    classifyByKeywords(userInput: string): Array<[string, number]>;
    extractTarget(userInput: string, actionType: string): string;
    captureIntent(userInput: string, context?: Record<string, unknown> | null): Intent;
    validateIntent(intent: Intent): string[];
    alignWithContext(intent: Intent, context?: Record<string, unknown> | null): AlignedIntent;
    checkSovereignty(intent: Intent): SovereigntyCheck;
    process(userInput: string, context?: Record<string, unknown> | null): Intent;
}
export declare function checkIntentAlignment(action: Action): ValidationResult;
