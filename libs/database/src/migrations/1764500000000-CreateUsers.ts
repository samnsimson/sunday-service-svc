import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1764500000000 implements MigrationInterface {
    name = 'CreateUsers1764500000000';

    async up(queryRunner: QueryRunner): Promise<void> {
        // gen_random_uuid() is built into Postgres 13+; citext backs case-insensitive emails.
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS citext`);
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "email" citext,
                "email_verified_at" TIMESTAMP WITH TIME ZONE,
                "display_name" text,
                "church" text,
                "default_preacher" text,
                "translation" text NOT NULL DEFAULT 'KJV',
                "delete_audio_after_ready" boolean NOT NULL DEFAULT false,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "users_translation_check" CHECK ("translation" IN ('KJV', 'WEB')),
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "users"`);
        // citext is left installed: other databases objects may use it.
    }
}
