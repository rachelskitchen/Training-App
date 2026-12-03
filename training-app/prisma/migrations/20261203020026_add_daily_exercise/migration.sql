-- CreateTable
CREATE TABLE "DailyExercise" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleEs" TEXT NOT NULL,
    "bodyEn" TEXT NOT NULL,
    "bodyEs" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyExercise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyExerciseCompletion" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "dailyExerciseId" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyExerciseCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DailyExercise_date_key" ON "DailyExercise"("date");

-- CreateIndex
CREATE UNIQUE INDEX "DailyExerciseCompletion_employeeId_dailyExerciseId_key" ON "DailyExerciseCompletion"("employeeId", "dailyExerciseId");

-- AddForeignKey
ALTER TABLE "DailyExerciseCompletion" ADD CONSTRAINT "DailyExerciseCompletion_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyExerciseCompletion" ADD CONSTRAINT "DailyExerciseCompletion_dailyExerciseId_fkey" FOREIGN KEY ("dailyExerciseId") REFERENCES "DailyExercise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
