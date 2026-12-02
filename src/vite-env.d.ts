/// <reference types="vite/client" />

type PatternPiece = { name: string; quantity: string; cut: string; notes: string };
type PatternPlan = {
  garment: string;
  summary: string;
  difficulty: string;
  confidence: number;
  pieces: PatternPiece[];
  materials: string[];
  steps: string[];
  assumptions: string[];
  warnings: string[];
};

type UiMessage = { type: 'INSERT_PLAN'; plan: PatternPlan } | { type: 'CLOSE' };
