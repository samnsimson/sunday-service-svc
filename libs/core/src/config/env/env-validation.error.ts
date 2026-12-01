export class EnvValidationError extends Error {
    constructor(
        readonly namespace: string,
        readonly problems: string[],
    ) {
        super(`Invalid environment configuration (${namespace}):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
        this.name = 'EnvValidationError';
    }
}
