/*
  Warnings:

  - You are about to drop the `Product` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `video_candidate` DROP FOREIGN KEY `video_candidate_product_id_fkey`;

-- DropIndex
DROP INDEX `video_candidate_product_id_fkey` ON `video_candidate`;

-- DropTable
DROP TABLE `Product`;

-- CreateTable
CREATE TABLE `product` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `youtube_url` VARCHAR(191) NULL,
    `youtube_video_id` VARCHAR(191) NULL,
    `youtube_found_at` DATETIME(3) NULL,
    `ai_verified` BOOLEAN NULL DEFAULT false,
    `ai_accuracy` DOUBLE NULL,
    `ai_explanation` VARCHAR(191) NULL,
    `updated_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `product_youtube_video_id_key`(`youtube_video_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `video_candidate` ADD CONSTRAINT `video_candidate_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
