import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AudioChunks1796098017994 implements MigrationInterface {
    name = 'AudioChunks1796098017994';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE "audio_chunks" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "sermon_id" uuid NOT NULL, "index" integer NOT NULL, "storage_key" text NOT NULL, "content_type" text NOT NULL, "size_bytes" integer NOT NULL, "duration_ms" integer, "uploaded_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_3fec9f460b85c50c4781faa5f90" PRIMARY KEY ("id"))`,
        );
        await queryRunner.query(`CREATE UNIQUE INDEX "audio_chunks_sermon_id_index_unique" ON "audio_chunks"  ("sermon_id", "index") `);
        await queryRunner.query(`ALTER TABLE "sermons" ADD "client_id" text`);
        await queryRunner.query(`CREATE UNIQUE INDEX "sermons_user_client_id_unique" ON "sermons"  ("user_id", "client_id") WHERE "client_id" IS NOT NULL`);
        await queryRunner.query(
            `ALTER TABLE "audio_chunks" ADD CONSTRAINT "FK_c42877696d5df566ca1f616c7b9" FOREIGN KEY ("sermon_id") REFERENCES "sermons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "audio_chunks" DROP CONSTRAINT "FK_c42877696d5df566ca1f616c7b9"`);
        await queryRunner.query(`DROP INDEX "public"."sermons_user_client_id_unique"`);
        await queryRunner.query(`ALTER TABLE "sermons" DROP COLUMN "client_id"`);
        await queryRunner.query(`DROP INDEX "public"."audio_chunks_sermon_id_index_unique"`);
        await queryRunner.query(`DROP TABLE "audio_chunks"`);
    }
}
