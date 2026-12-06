-- CreateTable
CREATE TABLE "Translation" (
    "key" TEXT NOT NULL,
    "lang" VARCHAR(15) NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "Translation_pkey" PRIMARY KEY ("key","lang")
);
