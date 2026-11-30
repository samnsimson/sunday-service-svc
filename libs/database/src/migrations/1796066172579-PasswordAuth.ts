import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PasswordAuth1796066172579 implements MigrationInterface {
    name = 'PasswordAuth1796066172579';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "password_hash" text`);
        await queryRunner.query(`ALTER TABLE "email_otps" ADD "purpose" text NOT NULL DEFAULT 'sign_in'`);
        await queryRunner.query(
            `ALTER TABLE "email_otps" ADD CONSTRAINT "email_otps_purpose_check" CHECK ("purpose" IN ('sign_in', 'verify_email', 'reset_password'))`,
        );
        await queryRunner.query(`DROP INDEX "public"."email_otps_email_created_at_idx"`);
        await queryRunner.query(`CREATE INDEX "email_otps_email_purpose_created_at_idx" ON "email_otps"  ("email", "purpose", "created_at") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."email_otps_email_purpose_created_at_idx"`);
        await queryRunner.query(`CREATE INDEX "email_otps_email_created_at_idx" ON "email_otps"  ("email", "created_at") `);
        await queryRunner.query(`ALTER TABLE "email_otps" DROP CONSTRAINT "email_otps_purpose_check"`);
        await queryRunner.query(`ALTER TABLE "email_otps" DROP COLUMN "purpose"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password_hash"`);
    }
}
