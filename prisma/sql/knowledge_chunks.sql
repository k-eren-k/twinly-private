-- Bir kez çalıştır: npx prisma db execute --file prisma/sql/knowledge_chunks.sql --schema prisma/schema.prisma
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS "KnowledgeChunk" (
    "blockId"    TEXT NOT NULL REFERENCES "KnowledgeBlock"("id") ON DELETE CASCADE,
    "idx"        INTEGER NOT NULL,
    "userId"     TEXT NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "embedding"  vector(768) NOT NULL,
    PRIMARY KEY ("blockId", "idx")
);

CREATE INDEX IF NOT EXISTS "KnowledgeChunk_userId_idx" ON "KnowledgeChunk" ("userId");
