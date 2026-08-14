/**
 * Centralized Test User SSO IDs
 *
 * Single source of truth for all test user identities used in Clearity tests.
 * Located in shared/ so it can be reused across API and UI tests.
 *
 * Each user has a specific coverage profile - update this file when
 * test users are added, removed, or their coverage changes.
 */

/** Shared users with multiple coverage types - defined once to avoid duplication */
const SHARED_SSO = {
  HARRY_HOGAN: "14lettersid" as const,
  HARLAN_JASPER: "14lettersid" as const,
  SHERRI_GENER: "11lettersid" as const,
  SUSIE_SUNBONNET: "18lettersid" as const,
  SIM_JONJONES: "12lettersid" as const,
  SIM_SAMANTHA: "18lettersid" as const,
} as const;

export const TestUsers = {
  /** Users with active Dental + Pharmacy coverage */
  Dental: {
    /** Standard dental+pharmacy user - Brimfield, MA */
    SHERRI_GENER: SHARED_SSO.SHERRI_GENER,
    /** Dental user - Los Angeles, CA / Brimfield, MA (multiple locations) */
    TKARMEN_GODEJA: "13lettersid",
    /** Dental+pharmacy user - procedure & name searches */
    MOFDWXY_33: "9lettersid",
  },
} as const;
