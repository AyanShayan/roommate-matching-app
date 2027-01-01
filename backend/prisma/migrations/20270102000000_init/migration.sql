-- CreateEnum
CREATE TYPE "Role" AS ENUM ('student', 'administrator');

-- CreateEnum
CREATE TYPE "ConsentPurpose" AS ENUM ('service', 'research');

-- CreateEnum
CREATE TYPE "Chores" AS ENUM ('rota', 'split', 'each_own');

-- CreateEnum
CREATE TYPE "Conflict" AS ENUM ('talk', 'message', 'mediator');

-- CreateEnum
CREATE TYPE "ScoringMethod" AS ENUM ('model', 'rules');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'student',
    "blockedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsentRecord" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "purpose" "ConsentPurpose" NOT NULL,
    "textVersion" TEXT NOT NULL,
    "givenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "withdrawnAt" TIMESTAMP(3),

    CONSTRAINT "ConsentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentProfile" (
    "userId" UUID NOT NULL,
    "displayName" TEXT NOT NULL,
    "university" TEXT NOT NULL,
    "about" TEXT,
    "visible" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "StudentProfile_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "QuestionnaireResponse" (
    "userId" UUID NOT NULL,
    "bedtime" DECIMAL(65,30) NOT NULL,
    "wake" DECIMAL(65,30) NOT NULL,
    "cleanliness" INTEGER NOT NULL,
    "noise" INTEGER NOT NULL,
    "quietStudy" INTEGER NOT NULL,
    "guests" INTEGER NOT NULL,
    "smokes" BOOLEAN NOT NULL,
    "chores" "Chores" NOT NULL,
    "conflict" "Conflict" NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionnaireResponse_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "AccommodationPreference" (
    "userId" UUID NOT NULL,
    "city" TEXT NOT NULL,
    "budgetMin" INTEGER NOT NULL,
    "budgetMax" INTEGER NOT NULL,
    "acceptsSmoker" BOOLEAN NOT NULL,
    "cityMandatory" BOOLEAN NOT NULL,
    "budgetMandatory" BOOLEAN NOT NULL,
    "smokingMandatory" BOOLEAN NOT NULL,

    CONSTRAINT "AccommodationPreference_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "CompatibilityPrediction" (
    "id" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "candidateId" UUID NOT NULL,
    "score" DECIMAL(6,5) NOT NULL,
    "method" "ScoringMethod" NOT NULL,
    "modelVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompatibilityPrediction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "ConsentRecord_userId_purpose_idx" ON "ConsentRecord"("userId", "purpose");

-- CreateIndex
CREATE INDEX "CompatibilityPrediction_studentId_createdAt_idx" ON "CompatibilityPrediction"("studentId", "createdAt");

-- CreateIndex
CREATE INDEX "CompatibilityPrediction_candidateId_idx" ON "CompatibilityPrediction"("candidateId");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsentRecord" ADD CONSTRAINT "ConsentRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentProfile" ADD CONSTRAINT "StudentProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionnaireResponse" ADD CONSTRAINT "QuestionnaireResponse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccommodationPreference" ADD CONSTRAINT "AccommodationPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompatibilityPrediction" ADD CONSTRAINT "CompatibilityPrediction_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompatibilityPrediction" ADD CONSTRAINT "CompatibilityPrediction_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- NFR-08: the database itself refuses values outside the questionnaire.
-- Prisma cannot describe CHECK constraints, so they are written by hand.
ALTER TABLE "QuestionnaireResponse" ADD CONSTRAINT "answers_in_range" CHECK (
  "bedtime" BETWEEN 20 AND 28 AND "wake" BETWEEN 4 AND 14
  AND "cleanliness" BETWEEN 1 AND 5 AND "noise" BETWEEN 1 AND 5
  AND "quietStudy" BETWEEN 1 AND 5 AND "guests" BETWEEN 1 AND 5
);
ALTER TABLE "AccommodationPreference" ADD CONSTRAINT "budget_is_a_range" CHECK (
  "budgetMin" >= 0 AND "budgetMax" > 0 AND "budgetMin" <= "budgetMax"
);
ALTER TABLE "CompatibilityPrediction" ADD CONSTRAINT "score_in_range" CHECK ("score" BETWEEN 0 AND 1);
