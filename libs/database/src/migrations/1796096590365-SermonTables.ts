import type { MigrationInterface, QueryRunner } from 'typeorm';

export class SermonTables1796096590365 implements MigrationInterface {
    name = 'SermonTables1796096590365';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TYPE "public"."sermon_status" AS ENUM('recording', 'uploading', 'transcribing', 'extracting', 'summarizing', 'ready', 'failed')`,
        );
        await queryRunner.query(
            `CREATE TABLE "sermons" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "title" text, "preacher" text, "church" text, "series" text, "main_passage" text, "recorded_at" TIMESTAMP WITH TIME ZONE NOT NULL, "duration_ms" integer, "status" "public"."sermon_status" NOT NULL DEFAULT 'recording', "failed_step" text, "error_code" text, "summary" text, "summary_ai" text, "audio_key" text, "transcript" jsonb, "sermon_start_ms" integer, "sermon_end_ms" integer, "search_vector" tsvector, "processing_attempts" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_d3d275c27b2e49af1f3a30627c2" PRIMARY KEY ("id"))`,
        );
        await queryRunner.query(`CREATE INDEX "sermons_user_recorded_at_idx" ON "sermons" ("user_id", "recorded_at" DESC)`);
        await queryRunner.query(`CREATE INDEX "sermons_search_vector_idx" ON "sermons" USING GIN ("search_vector")`);
        await queryRunner.query(
            `CREATE TABLE "sermon_marks" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "sermon_id" uuid NOT NULL, "user_id" uuid NOT NULL, "at_ms" integer NOT NULL, "note" text, CONSTRAINT "PK_efa64d485c62002286071b14286" PRIMARY KEY ("id"))`,
        );
        await queryRunner.query(`CREATE INDEX "sermon_marks_sermon_id_idx" ON "sermon_marks"  ("sermon_id") `);
        await queryRunner.query(
            `CREATE TABLE "sermon_points" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "sermon_id" uuid NOT NULL, "user_id" uuid NOT NULL, "position" integer NOT NULL, "text" text NOT NULL, "ai_text" text, "highlights" jsonb NOT NULL DEFAULT '[]', "start_ms" integer, "verse_refs" text array NOT NULL DEFAULT '{}', "edited_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_fe3122d27e805cd8983df2a2d6e" PRIMARY KEY ("id"))`,
        );
        await queryRunner.query(`CREATE INDEX "sermon_points_sermon_id_idx" ON "sermon_points"  ("sermon_id") `);
        await queryRunner.query(
            `CREATE TABLE "sermon_quotes" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "sermon_id" uuid NOT NULL, "user_id" uuid NOT NULL, "text" text NOT NULL, "start_ms" integer, "marked_by_user" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_11aae9addbc27c468e88ff245b0" PRIMARY KEY ("id"))`,
        );
        await queryRunner.query(`CREATE INDEX "sermon_quotes_sermon_id_idx" ON "sermon_quotes"  ("sermon_id") `);
        await queryRunner.query(
            `CREATE TABLE "sermon_takeaways" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "sermon_id" uuid NOT NULL, "user_id" uuid NOT NULL, "text" text NOT NULL, "done" boolean NOT NULL DEFAULT false, "position" integer NOT NULL, CONSTRAINT "PK_38a641f17e4c99d406036b801b4" PRIMARY KEY ("id"))`,
        );
        await queryRunner.query(`CREATE INDEX "sermon_takeaways_sermon_id_idx" ON "sermon_takeaways"  ("sermon_id") `);
        await queryRunner.query(
            `CREATE TABLE "sermon_verses" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "sermon_id" uuid NOT NULL, "user_id" uuid NOT NULL, "ref" text NOT NULL, "book" text NOT NULL, "chapter" integer NOT NULL, "display" text NOT NULL, "start_ms" integer, "end_ms" integer, "position" integer NOT NULL, CONSTRAINT "PK_fabdc8e44ef53d8f19f08bf54a6" PRIMARY KEY ("id"))`,
        );
        await queryRunner.query(`CREATE INDEX "sermon_verses_user_book_chapter_idx" ON "sermon_verses"  ("user_id", "book", "chapter") `);
        await queryRunner.query(`CREATE INDEX "sermon_verses_sermon_id_idx" ON "sermon_verses"  ("sermon_id") `);
        await queryRunner.query(
            `ALTER TABLE "sermons" ADD CONSTRAINT "FK_26ed618841c929234a26d1eeda9" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_marks" ADD CONSTRAINT "FK_c4cb8e51a43088fed83477a1138" FOREIGN KEY ("sermon_id") REFERENCES "sermons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_marks" ADD CONSTRAINT "FK_cefa1ecf0edceae56abc6a3921d" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_points" ADD CONSTRAINT "FK_e72e502278f581a03896fc03635" FOREIGN KEY ("sermon_id") REFERENCES "sermons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_points" ADD CONSTRAINT "FK_4c4d9e57e9d1bd30e7e9b610e11" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_quotes" ADD CONSTRAINT "FK_c787962137401fd3ef017a3fbe0" FOREIGN KEY ("sermon_id") REFERENCES "sermons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_quotes" ADD CONSTRAINT "FK_7e32b08d033aab1b4ccf34eabc0" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_takeaways" ADD CONSTRAINT "FK_c5e115a6bc288ca85db957ba0de" FOREIGN KEY ("sermon_id") REFERENCES "sermons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_takeaways" ADD CONSTRAINT "FK_e1b5eae54c829a3af3f29cd600b" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_verses" ADD CONSTRAINT "FK_dc757981505990f9793f9d71f43" FOREIGN KEY ("sermon_id") REFERENCES "sermons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE "sermon_verses" ADD CONSTRAINT "FK_eb543accb3fc02a0aa4c0681962" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sermon_verses" DROP CONSTRAINT "FK_eb543accb3fc02a0aa4c0681962"`);
        await queryRunner.query(`ALTER TABLE "sermon_verses" DROP CONSTRAINT "FK_dc757981505990f9793f9d71f43"`);
        await queryRunner.query(`ALTER TABLE "sermon_takeaways" DROP CONSTRAINT "FK_e1b5eae54c829a3af3f29cd600b"`);
        await queryRunner.query(`ALTER TABLE "sermon_takeaways" DROP CONSTRAINT "FK_c5e115a6bc288ca85db957ba0de"`);
        await queryRunner.query(`ALTER TABLE "sermon_quotes" DROP CONSTRAINT "FK_7e32b08d033aab1b4ccf34eabc0"`);
        await queryRunner.query(`ALTER TABLE "sermon_quotes" DROP CONSTRAINT "FK_c787962137401fd3ef017a3fbe0"`);
        await queryRunner.query(`ALTER TABLE "sermon_points" DROP CONSTRAINT "FK_4c4d9e57e9d1bd30e7e9b610e11"`);
        await queryRunner.query(`ALTER TABLE "sermon_points" DROP CONSTRAINT "FK_e72e502278f581a03896fc03635"`);
        await queryRunner.query(`ALTER TABLE "sermon_marks" DROP CONSTRAINT "FK_cefa1ecf0edceae56abc6a3921d"`);
        await queryRunner.query(`ALTER TABLE "sermon_marks" DROP CONSTRAINT "FK_c4cb8e51a43088fed83477a1138"`);
        await queryRunner.query(`ALTER TABLE "sermons" DROP CONSTRAINT "FK_26ed618841c929234a26d1eeda9"`);
        await queryRunner.query(`DROP INDEX "public"."sermon_verses_sermon_id_idx"`);
        await queryRunner.query(`DROP INDEX "public"."sermon_verses_user_book_chapter_idx"`);
        await queryRunner.query(`DROP TABLE "sermon_verses"`);
        await queryRunner.query(`DROP INDEX "public"."sermon_takeaways_sermon_id_idx"`);
        await queryRunner.query(`DROP TABLE "sermon_takeaways"`);
        await queryRunner.query(`DROP INDEX "public"."sermon_quotes_sermon_id_idx"`);
        await queryRunner.query(`DROP TABLE "sermon_quotes"`);
        await queryRunner.query(`DROP INDEX "public"."sermon_points_sermon_id_idx"`);
        await queryRunner.query(`DROP TABLE "sermon_points"`);
        await queryRunner.query(`DROP INDEX "public"."sermon_marks_sermon_id_idx"`);
        await queryRunner.query(`DROP TABLE "sermon_marks"`);
        await queryRunner.query(`DROP INDEX "public"."sermons_search_vector_idx"`);
        await queryRunner.query(`DROP INDEX "public"."sermons_user_recorded_at_idx"`);
        await queryRunner.query(`DROP TABLE "sermons"`);
        await queryRunner.query(`DROP TYPE "public"."sermon_status"`);
    }
}
