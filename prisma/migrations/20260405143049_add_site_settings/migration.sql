-- AlterTable
ALTER TABLE `order_timeline` ADD COLUMN `changedBy` VARCHAR(100) NULL,
    ADD COLUMN `fromStatus` VARCHAR(30) NULL;

-- CreateTable
CREATE TABLE `order_event_outbox` (
    `id` VARCHAR(191) NOT NULL,
    `idempotencyKey` VARCHAR(120) NOT NULL,
    `eventType` VARCHAR(30) NOT NULL,
    `payload` JSON NOT NULL,
    `processed` BOOLEAN NOT NULL DEFAULT false,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `lastError` TEXT NULL,
    `lockedAt` DATETIME(3) NULL,
    `lockedBy` VARCHAR(100) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `processedAt` DATETIME(3) NULL,
    `orderId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `order_event_outbox_idempotencyKey_key`(`idempotencyKey`),
    INDEX `order_event_outbox_processed_lockedAt_createdAt_idx`(`processed`, `lockedAt`, `createdAt`),
    INDEX `order_event_outbox_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `processed_events` (
    `idempotencyKey` VARCHAR(120) NOT NULL,
    `eventType` VARCHAR(30) NOT NULL,
    `executedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`idempotencyKey`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `site_settings` (
    `key` VARCHAR(100) NOT NULL,
    `value` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `order_timeline_orderId_createdAt_idx` ON `order_timeline`(`orderId`, `createdAt`);

-- AddForeignKey
ALTER TABLE `order_event_outbox` ADD CONSTRAINT `order_event_outbox_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
