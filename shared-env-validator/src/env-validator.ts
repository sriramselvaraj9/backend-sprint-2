/**
 * Types and interfaces for environment validation
 */
export type EnvObject = Record<string, string | undefined>;

export interface ValidationResult {
  valid: boolean;
  missing: string[];
}

export const requiredEnvVars: string[] = [
  "NEXT_PUBLIC_API_URL",
  "NEXT_PUBLIC_FILM_UI_URL",
  "NODE_ENV",
];

/**
 * Validates that all required environment variables are defined and non-empty.
 *
 * @param env - The environment object to validate (e.g. process.env or any key-value record)
 * @param required - The list of required environment variable names (defaults to requiredEnvVars)
 * @returns An object containing `valid` (boolean) and `missing` (list of missing variable names)
 */
export function checkEnvVariables(
  env: EnvObject = {},
  required: string[] = requiredEnvVars
): ValidationResult {
  const missing = required.filter(
    (envVar) => !env[envVar] || !env[envVar]!.trim()
  );

  if (missing.length > 0) {
    console.error("Error: The following required environment variables are missing:");
    for (const variable of missing) {
      console.error(`- ${variable}`);
    }
    return { valid: false, missing };
  } else {
    console.log("All required environment variables are present.");
    return { valid: true, missing: [] };
  }
}

export const validateEnvironment = checkEnvVariables;
