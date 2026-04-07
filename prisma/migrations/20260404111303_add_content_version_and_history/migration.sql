-- AlterTable
ALTER TABLE `page_contents` ADD COLUMN `contentVersion` INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE `page_content_history` (
    `id` VARCHAR(191) NOT NULL,
    `pageKey` VARCHAR(100) NOT NULL,
    `sectionKey` VARCHAR(100) NOT NULL,
    `content` JSON NOT NULL,
    `version` INTEGER NOT NULL,
    `actorId` VARCHAR(50) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `page_content_history_pageKey_createdAt_idx`(`pageKey`, `createdAt`),
    INDEX `page_content_history_actorId_idx`(`actorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
