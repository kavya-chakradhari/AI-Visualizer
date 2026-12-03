/**
 * Semantic type detection module: infer column types and semantic categories.
 * Scaffolding stub. Logic to be implemented.
 */
import type { FieldSemanticType } from "../types/index.js";

export interface SemanticDetector {
  detectType(sampleValues: unknown[]): FieldSemanticType;
}

export const semanticDetectorStub: SemanticDetector = {
  detectType: () => "unknown",
};
