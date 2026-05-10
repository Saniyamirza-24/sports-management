-- AlterTable
ALTER TABLE "Registration" ADD COLUMN     "collegeName" TEXT,
ADD COLUMN     "contactEmail" TEXT,
ADD COLUMN     "contactPhone" TEXT,
ADD COLUMN     "players" JSONB;
