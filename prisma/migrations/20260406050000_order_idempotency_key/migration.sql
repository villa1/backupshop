-- Add idempotency key to orders for Stripe-style deduplication
ALTER TABLE `orders` ADD COLUMN `idempotencyKey` VARCHAR(64) NULL;

-- Unique constraint: same user + same intention key = same order
-- MySQL treats NULL as "not equal" in unique constraints, so existing rows with NULL are fine
CREATE UNIQUE INDEX `orders_userId_idempotencyKey_key` ON `orders`(`userId`, `idempotencyKey`);
