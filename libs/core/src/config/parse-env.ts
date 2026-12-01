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

export class Env {
    private static readonly TRUE_VALUES = ['true', '1', 'yes', 'on'];
    private static readonly FALSE_VALUES = ['false', '0', 'no', 'off'];

    static parse<T extends object>(namespace: string, schema: ClassConstructor<T>, source: Record<string, unknown> = process.env): T {
        const env = plainToInstance(schema, Env.withoutBlanks(source), { exposeDefaultValues: true });
        const errors = validateSync(env, { forbidUnknownValues: false, stopAtFirstError: true });
        if (errors.length) throw new EnvValidationError(namespace, Env.describe(errors));
        return env;
    }

    static toInt(): PropertyDecorator {
        return Transform(({ value }) => (typeof value === 'string' && /^-?\d+$/.test(value.trim()) ? Number(value) : value));
    }

    static toBool(): PropertyDecorator {
        return Transform(({ value }) => (typeof value === 'string' ? Env.parseBool(value) : value));
    }

    static toList(): PropertyDecorator {
        return Transform(({ value }) => (typeof value === 'string' ? Env.splitList(value) : (value ?? [])));
    }

    private static withoutBlanks(source: Record<string, unknown>): Record<string, unknown> {
        const present: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(source)) {
            if (typeof value === 'string' && value.trim() === '') continue;
            present[key] = value;
        }
        return present;
    }

    private static describe(errors: ValidationError[]): string[] {
        const problems: string[] = [];
        for (const error of errors) {
            for (const message of Object.values(error.constraints ?? {})) {
                problems.push(message.startsWith(error.property) ? message : `${error.property}: ${message}`);
            }
        }
        return problems;
    }

    private static parseBool(value: string): boolean | string {
        const normalised = value.trim().toLowerCase();
        if (Env.TRUE_VALUES.includes(normalised)) return true;
        if (Env.FALSE_VALUES.includes(normalised)) return false;
        return value;
    }

    private static splitList(value: string): string[] {
        const items: string[] = [];
        for (const raw of value.split(',')) {
            const item = raw.trim();
            if (item) items.push(item);
        }
        return items;
    }
}
