CREATE TABLE "ContentRevisionMedia" (
  "revisionId" UUID NOT NULL REFERENCES "ContentRevision"("id") ON DELETE CASCADE,
  "mediaId" UUID NOT NULL REFERENCES "MediaAsset"("id") ON DELETE RESTRICT,
  PRIMARY KEY ("revisionId", "mediaId")
);
CREATE INDEX "ContentRevisionMedia_mediaId_idx" ON "ContentRevisionMedia"("mediaId");
