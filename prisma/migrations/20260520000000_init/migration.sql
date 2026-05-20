-- CreateEnum
CREATE TYPE "LineupType" AS ENUM ('SMOKE', 'MOLLY', 'FLASH', 'RECON', 'ONE_WAY', 'WALL', 'TRAP', 'ULTIMATE', 'CROSSHAIR', 'STRATEGY', 'OTHER');
CREATE TYPE "Side" AS ENUM ('ATTACK', 'DEFENSE', 'BOTH', 'UNKNOWN');
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD', 'UNKNOWN');
CREATE TYPE "VideoStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "AgentRole" AS ENUM ('CONTROLLER', 'DUELIST', 'INITIATOR', 'SENTINEL');

-- CreateTable
CREATE TABLE "agents" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "AgentRole" NOT NULL,
    "icon_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "agents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "maps" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "image_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "maps_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "creators" (
    "id" UUID NOT NULL,
    "youtube_channel_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "subscriber_count" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "creators_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "tags" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tags_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "lineup_videos" (
    "id" UUID NOT NULL,
    "youtube_video_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "thumbnail_url" TEXT NOT NULL,
    "embed_url" TEXT NOT NULL,
    "watch_url" TEXT NOT NULL,
    "duration_seconds" INTEGER,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "lineup_type" "LineupType" NOT NULL DEFAULT 'OTHER',
    "side" "Side" NOT NULL DEFAULT 'UNKNOWN',
    "difficulty" "Difficulty" NOT NULL DEFAULT 'UNKNOWN',
    "status" "VideoStatus" NOT NULL DEFAULT 'APPROVED',
    "classifier_score" DOUBLE PRECISION,
    "published_at" TIMESTAMP(3),
    "ingested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "agent_id" UUID,
    "map_id" UUID,
    "creator_id" UUID,
    CONSTRAINT "lineup_videos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "lineup_video_tags" (
    "lineup_video_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    CONSTRAINT "lineup_video_tags_pkey" PRIMARY KEY ("lineup_video_id","tag_id")
);

CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "favorites" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "lineup_video_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ingestion_logs" (
    "id" UUID NOT NULL,
    "keyword" TEXT NOT NULL,
    "videos_found" INTEGER NOT NULL DEFAULT 0,
    "videos_saved" INTEGER NOT NULL DEFAULT 0,
    "error_message" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),
    CONSTRAINT "ingestion_logs_pkey" PRIMARY KEY ("id")
);

-- Indexes & uniques
CREATE UNIQUE INDEX "agents_slug_key" ON "agents"("slug");
CREATE INDEX "agents_slug_idx" ON "agents"("slug");
CREATE UNIQUE INDEX "maps_slug_key" ON "maps"("slug");
CREATE INDEX "maps_slug_idx" ON "maps"("slug");
CREATE UNIQUE INDEX "creators_youtube_channel_id_key" ON "creators"("youtube_channel_id");
CREATE INDEX "creators_youtube_channel_id_idx" ON "creators"("youtube_channel_id");
CREATE UNIQUE INDEX "tags_slug_key" ON "tags"("slug");
CREATE UNIQUE INDEX "lineup_videos_youtube_video_id_key" ON "lineup_videos"("youtube_video_id");
CREATE INDEX "lineup_videos_agent_id_map_id_idx" ON "lineup_videos"("agent_id", "map_id");
CREATE INDEX "lineup_videos_lineup_type_idx" ON "lineup_videos"("lineup_type");
CREATE INDEX "lineup_videos_published_at_idx" ON "lineup_videos"("published_at" DESC);
CREATE INDEX "lineup_videos_view_count_idx" ON "lineup_videos"("view_count" DESC);
CREATE INDEX "lineup_videos_status_idx" ON "lineup_videos"("status");
CREATE INDEX "lineup_videos_ingested_at_idx" ON "lineup_videos"("ingested_at" DESC);
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "favorites_user_id_lineup_video_id_key" ON "favorites"("user_id", "lineup_video_id");
CREATE INDEX "favorites_user_id_idx" ON "favorites"("user_id");
CREATE INDEX "ingestion_logs_started_at_idx" ON "ingestion_logs"("started_at" DESC);

-- Foreign keys
ALTER TABLE "lineup_videos" ADD CONSTRAINT "lineup_videos_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "lineup_videos" ADD CONSTRAINT "lineup_videos_map_id_fkey" FOREIGN KEY ("map_id") REFERENCES "maps"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "lineup_videos" ADD CONSTRAINT "lineup_videos_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "creators"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "lineup_video_tags" ADD CONSTRAINT "lineup_video_tags_lineup_video_id_fkey" FOREIGN KEY ("lineup_video_id") REFERENCES "lineup_videos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lineup_video_tags" ADD CONSTRAINT "lineup_video_tags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_lineup_video_id_fkey" FOREIGN KEY ("lineup_video_id") REFERENCES "lineup_videos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
