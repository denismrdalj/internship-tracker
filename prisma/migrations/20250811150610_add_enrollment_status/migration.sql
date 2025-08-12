-- CreateEnum
CREATE TYPE "public"."EnrollmentStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "public"."InternshipEnrollment" ADD COLUMN     "status" "public"."EnrollmentStatus" NOT NULL DEFAULT 'PENDING';
