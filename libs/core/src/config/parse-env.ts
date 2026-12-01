import { type ClassConstructor, plainToInstance, Transform } from 'class-transformer';
import { type ValidationError, validateSync } from 'class-validator';

export class EnvValidationError extends Error {
    constructor(
        readonly namespace: string,
        readonly problems: string[],
    ) {
        super(`Invalid environment configuration (${namespace}):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
        this.name = 'EnvValidationError';
    }
}

function describe(errors: ValidationError[]): string[] {
    return errors.flatMap((error) =>
        Object.values(error.constraints ?? {}).map((message) => (message.startsWith(error.property) ? message : `${error.property}: ${message}`)),
    );
}

export function parseEnv<T extends object>(namespace: string, schema: ClassConstructor<T>, source: Record<string, unknown> = process.env): T {
    const present = Object.fromEntries(Object.entries(source).filter(([, value]) => !(typeof value === 'string' && value.trim() === '')));
    const env = plainToInstance(schema, present, { exposeDefaultValues: true });
    const errors = validateSync(env, { forbidUnknownValues: false, stopAtFirstError: true });
    if (errors.length) throw new EnvValidationError(namespace, describe(errors));
    return env;
}

export const ToInt = () => {
    return Transform(({ value }) => {
        return typeof value === 'string' && /^-?\d+$/.test(value.trim()) ? Number(value) : value;
    });
};

export const ToBool = () => {
    return Transform(({ value }) => {
        if (typeof value !== 'string') return value;
        const normalised = value.trim().toLowerCase();
        if (['true', '1', 'yes', 'on'].includes(normalised)) return true;
        if (['false', '0', 'no', 'off'].includes(normalised)) return false;
        return value;
    });
};

function splitList(value: string): string[] {
    const items: string[] = [];
    for (const raw of value.split(',')) {
        const item = raw.trim();
        if (item) items.push(item);
    }
    return items;
}

export const ToList = () => Transform(({ value }) => (typeof value === 'string' ? splitList(value) : (value ?? [])));
