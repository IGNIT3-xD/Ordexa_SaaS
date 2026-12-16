-- CreateTable
CREATE TABLE "messenger_contacts" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "psid" TEXT NOT NULL,
    "name" TEXT,
    "lastMessage" TEXT,
    "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "messenger_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "messenger_contacts_businessId_lastMessageAt_idx" ON "messenger_contacts"("businessId", "lastMessageAt");

-- CreateIndex
CREATE UNIQUE INDEX "messenger_contacts_businessId_psid_key" ON "messenger_contacts"("businessId", "psid");

-- AddForeignKey
ALTER TABLE "messenger_contacts" ADD CONSTRAINT "messenger_contacts_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
