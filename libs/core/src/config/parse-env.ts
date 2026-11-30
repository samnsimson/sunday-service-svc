import { z } from 'zod';

export class EnvValidationError extends Error {
    constructor(
        readonly namespace: string,
        readonly issues: z.core.$ZodIssue[],
    ) {
        // Only variable names and messages: never echo the values, they may be secrets.
        super(
            `Invalid environment configuration (${namespace}):\n${issues.map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`).join('\n')}`,
        );
        this.name = 'EnvValidationError';
    }
}

/**
 * Parses the env vars one config domain needs. Called inside each `registerAs` factory,
 * so a missing or malformed variable fails boot with the variable's name.
 */
export function parseEnv<T extends z.ZodType>(namespace: string, schema: T, source: Record<string, unknown> = process.env): z.output<T> {
    const result = schema.safeParse(source);
    if (!result.success) {
        throw new EnvValidationError(namespace, result.error.issues);
    }
    return result.data;
}

/** `a, b,c` → `['a', 'b', 'c']`. */
export const commaList = z
    .string()
    .default('')
    .transform((value) =>
        value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
    );
