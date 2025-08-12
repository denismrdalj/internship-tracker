-- CreateEnum
CREATE TYPE "public"."Progress" AS ENUM ('DONE', 'STUCK', 'IN_PROGRESS');

-- AlterTable
ALTER TABLE "public"."Submission" ADD COLUMN     "problems" TEXT,
ADD COLUMN     "progress" "public"."Progress" NOT NULL DEFAULT 'IN_PROGRESS',
ADD COLUMN     "workDone" TEXT;
