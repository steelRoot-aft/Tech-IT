/*
  Warnings:

  - A unique constraint covering the columns `[product_id,video_id]` on the table `video_candidate` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `last_seen_at` to the `video_candidate` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `video_candidate` ADD COLUMN `last_seen_at` DATETIME(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `video_candidate_product_id_video_id_key` ON `video_candidate`(`product_id`, `video_id`);
