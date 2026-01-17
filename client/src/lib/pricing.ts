import { z } from "zod";

// Pricing Logic types
export const projectTypeEnum = z.enum(["web", "mobile", "design", "writing", "strategy", "other"]);
export const clientTypeEnum = z.enum(["startup", "corporate", "nonprofit", "personal"]);
export const urgencyEnum = z.enum(["low", "medium", "high"]);
export const experienceLevelEnum = z.enum(["junior", "mid", "senior"]);

export type PricingInputs = {
  baseRate: number;
  estimatedHours: number;
  safetyMargin: number; // Percentage 0-100
  scopeClarity: number; // 1-100
  urgency: z.infer<typeof urgencyEnum>;
  clientType: z.infer<typeof clientTypeEnum>;
  experienceLevel: z.infer<typeof experienceLevelEnum>;
};

export const multipliers = {
  urgency: {
    low: 1.0,
    medium: 1.1,
    high: 1.25,
  },
  clientType: {
    personal: 1.0,
    nonprofit: 0.9,
    startup: 1.15,
    corporate: 1.3,
  },
  experienceLevel: {
    junior: 1.0,
    mid: 1.2,
    senior: 1.5,
  },
};

export function calculatePrice(inputs: PricingInputs) {
  const {
    baseRate,
    estimatedHours,
    safetyMargin,
    scopeClarity,
    urgency,
    clientType,
    experienceLevel,
  } = inputs;

  // 1. Base Cost
  const baseCost = baseRate * estimatedHours;

  // 2. Safety Margin Buffer
  const withMargin = baseCost * (1 + safetyMargin / 100);

  // 3. Multipliers
  const urgencyMult = multipliers.urgency[urgency];
  const clientMult = multipliers.clientType[clientType];
  const experienceMult = multipliers.experienceLevel[experienceLevel];

  // 4. Scope Clarity Risk Factor (Lower clarity = higher risk buffer)
  // If clarity is 100%, buffer is 0. If clarity is 50%, buffer adds 25% cost.
  const clarityRiskFactor = (100 - scopeClarity) * 0.005; 
  const riskMultiplier = 1 + clarityRiskFactor;

  // 5. Total Calculation
  const recommendedPrice = withMargin * urgencyMult * clientMult * experienceMult * riskMultiplier;

  // 6. Confidence Range (+/- based on clarity)
  // Lower clarity widens the range
  const rangePercentage = 0.1 + ((100 - scopeClarity) / 100) * 0.15;
  const confidenceLow = recommendedPrice * (1 - rangePercentage);
  const confidenceHigh = recommendedPrice * (1 + rangePercentage);

  return {
    recommendedPrice: Math.round(recommendedPrice),
    confidenceLow: Math.round(confidenceLow),
    confidenceHigh: Math.round(confidenceHigh),
  };
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
