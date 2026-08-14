/**
 * Maps secret-manager style env keys (e.g. AUTH0_CLIENT_ID_MYC_SIT) to runtime names.
 * Called once at config load time after dotenv files are applied.
 */
const ALIAS_PAIRS: Array<{ target: string; suffix: string }> = [
  { target: "AUTH0_CLIENT_ID", suffix: "AUTH0_REGISTRATION_CLIENT_ID" },
  { target: "AUTH0_CLIENT_SECRET", suffix: "AUTH0_REGISTRATION_CLIENT_SECRET" },
  { target: "CODA_CLIENT_ID", suffix: "CODA_CLIENT_ID" },
  { target: "CODA_CLIENT_SECRET", suffix: "CODA_CLIENT_SECRET" },
];

function resolveEnvKey(baseName: string): string | undefined {
  if (process.env[baseName]) {
    return baseName;
  }

  const testEnv = (process.env.TEST_ENV ?? "sit").toUpperCase();
  const candidates = [
    `${baseName}_MYC_${testEnv}`,
    `${baseName}_${testEnv}`,
    `AUTH0_REGISTRATION_${baseName.replace("AUTH0_", "")}_MYC_${testEnv}`,
  ];

  for (const candidate of candidates) {
    if (process.env[candidate]) {
      return candidate;
    }
  }

  return undefined;
}

export function applyPbcEnvAliases(): void {
  for (const { target, suffix } of ALIAS_PAIRS) {
    if (process.env[target]) {
      continue;
    }
    const sourceKey = resolveEnvKey(suffix) ?? resolveEnvKey(target);
    if (sourceKey && process.env[sourceKey]) {
      process.env[target] = process.env[sourceKey];
    }
  }
}
