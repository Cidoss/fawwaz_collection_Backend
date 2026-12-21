-- CreateEnum
CREATE TYPE "AiRecommendationStatus" AS ENUM ('MENUNGGU', 'DISETUJUI', 'DITOLAK');

-- CreateEnum
CREATE TYPE "AiRecommendationSource" AS ENUM ('AI', 'FALLBACK');

-- CreateTable
CREATE TABLE "ai_recommendations" (
    "id" TEXT NOT NULL,
    "dayKey" TEXT NOT NULL,
    "brief" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "source" "AiRecommendationSource" NOT NULL,
    "status" "AiRecommendationStatus" NOT NULL DEFAULT 'MENUNGGU',
    "createdByName" TEXT NOT NULL,
    "decidedByName" TEXT,
    "decidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_recommendations_dayKey_idx" ON "ai_recommendations"("dayKey");
