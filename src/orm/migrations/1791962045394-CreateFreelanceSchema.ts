import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFreelanceSchema1791962045394 implements MigrationInterface {
  name = 'CreateFreelanceSchema1791962045394';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "skills" (
                "name" character varying(64) NOT NULL,
                "description" character varying(512),
                CONSTRAINT "PK_81f05095507fd84aa2769b4a522" PRIMARY KEY ("name")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."bid_status" AS ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN')
        `);
    await queryRunner.query(`
            CREATE TABLE "task_bids" (
                "task_id" uuid NOT NULL,
                "executor_profile_login" character varying(64) NOT NULL,
                "proposal_text" character varying(4096) NOT NULL,
                "proposed_amount" numeric(12, 2) NOT NULL,
                "submitted_at" TIMESTAMP NOT NULL DEFAULT now(),
                "status" "public"."bid_status" NOT NULL DEFAULT 'PENDING',
                "decided_at" TIMESTAMP,
                CONSTRAINT "PK_e10a2db9adbb3996184a0984fea" PRIMARY KEY ("task_id", "executor_profile_login")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."task_status" AS ENUM('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
        `);
    await queryRunner.query(`
            CREATE TABLE "tasks" (
                "id" uuid NOT NULL DEFAULT uuidv7(),
                "customer_profile_login" character varying(64) NOT NULL,
                "title" character varying(256) NOT NULL,
                "description" character varying(4096) NOT NULL,
                "budget" numeric(12, 2) NOT NULL,
                "deadline" date NOT NULL,
                "status" "public"."task_status" NOT NULL DEFAULT 'OPEN',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "completed_at" TIMESTAMP,
                CONSTRAINT "PK_8d12ff38fcc62aaba2cab748772" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "reviews" (
                "id" uuid NOT NULL DEFAULT uuidv7(),
                "recipient_profile_login" character varying(64) NOT NULL,
                "author_profile_login" character varying(64) NOT NULL,
                "task_id" uuid NOT NULL,
                "rating" integer NOT NULL,
                "review_text" character varying(4096),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_aa3a26e7ce0d5a8a4e438673cbd" UNIQUE ("task_id", "author_profile_login"),
                CONSTRAINT "PK_231ae565c273ee700b283f15c1d" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."profile_type" AS ENUM('COMPANY', 'INDIVIDUAL')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."profile_status" AS ENUM('VERIFIED', 'UNVERIFIED')
        `);
    await queryRunner.query(`
            CREATE TABLE "profiles" (
                "user_login" character varying(64) NOT NULL,
                "alt_name" character varying(256),
                "name" character varying(512) NOT NULL,
                "type" "public"."profile_type" NOT NULL DEFAULT 'INDIVIDUAL',
                "description" character varying(4096),
                "country" character varying(128) NOT NULL,
                "status" "public"."profile_status" NOT NULL DEFAULT 'UNVERIFIED',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_a9ce14ff6fede360965dc1b9333" PRIMARY KEY ("user_login")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "task_skills" (
                "task_id" uuid NOT NULL,
                "skill_name" character varying(64) NOT NULL,
                CONSTRAINT "PK_3a8aaaaedb93583f50f5428e3d8" PRIMARY KEY ("task_id", "skill_name")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_898f332b047dc0ee6c9fbebf5a" ON "task_skills" ("task_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_28f72c1c40c44da90ec6e9cb35" ON "task_skills" ("skill_name")
        `);
    await queryRunner.query(`
            CREATE TABLE "profiles_skills" (
                "profile_login" character varying(64) NOT NULL,
                "skill_name" character varying(64) NOT NULL,
                CONSTRAINT "PK_a1c5da04efbabb2a2102531f6fd" PRIMARY KEY ("profile_login", "skill_name")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_8ed1b5bb6eaec0542c5d71ea2b" ON "profiles_skills" ("profile_login")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_829dccbbd6d8364d730fc2e890" ON "profiles_skills" ("skill_name")
        `);
    await queryRunner.query(`
            ALTER TABLE "task_bids"
            ADD CONSTRAINT "FK_c61744e2f604f0edf5ed556e687" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "task_bids"
            ADD CONSTRAINT "FK_9ceef291ec9bb98027899836b31" FOREIGN KEY ("executor_profile_login") REFERENCES "profiles"("user_login") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "tasks"
            ADD CONSTRAINT "FK_e8bed107b765703c9e29c146f4d" FOREIGN KEY ("customer_profile_login") REFERENCES "profiles"("user_login") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "reviews"
            ADD CONSTRAINT "FK_a1280372d09277c99506aa37e99" FOREIGN KEY ("recipient_profile_login") REFERENCES "profiles"("user_login") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "reviews"
            ADD CONSTRAINT "FK_af9bb6ac537ed31bd03b142c8a6" FOREIGN KEY ("author_profile_login") REFERENCES "profiles"("user_login") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "reviews"
            ADD CONSTRAINT "FK_510ad253ff1b78940cd5565a56e" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "task_skills"
            ADD CONSTRAINT "FK_898f332b047dc0ee6c9fbebf5a4" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "task_skills"
            ADD CONSTRAINT "FK_28f72c1c40c44da90ec6e9cb358" FOREIGN KEY ("skill_name") REFERENCES "skills"("name") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "profiles_skills"
            ADD CONSTRAINT "FK_8ed1b5bb6eaec0542c5d71ea2b7" FOREIGN KEY ("profile_login") REFERENCES "profiles"("user_login") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "profiles_skills"
            ADD CONSTRAINT "FK_829dccbbd6d8364d730fc2e8908" FOREIGN KEY ("skill_name") REFERENCES "skills"("name") ON DELETE CASCADE ON UPDATE CASCADE
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "profiles_skills" DROP CONSTRAINT "FK_829dccbbd6d8364d730fc2e8908"
        `);
    await queryRunner.query(`
            ALTER TABLE "profiles_skills" DROP CONSTRAINT "FK_8ed1b5bb6eaec0542c5d71ea2b7"
        `);
    await queryRunner.query(`
            ALTER TABLE "task_skills" DROP CONSTRAINT "FK_28f72c1c40c44da90ec6e9cb358"
        `);
    await queryRunner.query(`
            ALTER TABLE "task_skills" DROP CONSTRAINT "FK_898f332b047dc0ee6c9fbebf5a4"
        `);
    await queryRunner.query(`
            ALTER TABLE "reviews" DROP CONSTRAINT "FK_510ad253ff1b78940cd5565a56e"
        `);
    await queryRunner.query(`
            ALTER TABLE "reviews" DROP CONSTRAINT "FK_af9bb6ac537ed31bd03b142c8a6"
        `);
    await queryRunner.query(`
            ALTER TABLE "reviews" DROP CONSTRAINT "FK_a1280372d09277c99506aa37e99"
        `);
    await queryRunner.query(`
            ALTER TABLE "tasks" DROP CONSTRAINT "FK_e8bed107b765703c9e29c146f4d"
        `);
    await queryRunner.query(`
            ALTER TABLE "task_bids" DROP CONSTRAINT "FK_9ceef291ec9bb98027899836b31"
        `);
    await queryRunner.query(`
            ALTER TABLE "task_bids" DROP CONSTRAINT "FK_c61744e2f604f0edf5ed556e687"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_829dccbbd6d8364d730fc2e890"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_8ed1b5bb6eaec0542c5d71ea2b"
        `);
    await queryRunner.query(`
            DROP TABLE "profiles_skills"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_28f72c1c40c44da90ec6e9cb35"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_898f332b047dc0ee6c9fbebf5a"
        `);
    await queryRunner.query(`
            DROP TABLE "task_skills"
        `);
    await queryRunner.query(`
            DROP TABLE "profiles"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."profile_status"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."profile_type"
        `);
    await queryRunner.query(`
            DROP TABLE "reviews"
        `);
    await queryRunner.query(`
            DROP TABLE "tasks"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."task_status"
        `);
    await queryRunner.query(`
            DROP TABLE "task_bids"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bid_status"
        `);
    await queryRunner.query(`
            DROP TABLE "skills"
        `);
  }
}
