-- AlterTable
ALTER TABLE `site_settings` ADD COLUMN `version` INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE `site_setting_history` (
    `id` VARCHAR(191) NOT NULL,
    `settingKey` VARCHAR(100) NOT NULL,
    `previousValue` JSON NOT NULL,
    `newValue` JSON NOT NULL,
    `actorId` VARCHAR(50) NOT NULL,
    `actorRole` VARCHAR(20) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `site_setting_history_settingKey_idx`(`settingKey`),
    INDEX `site_setting_history_actorId_idx`(`actorId`),
    INDEX `site_setting_history_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
