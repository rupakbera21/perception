-- Run after deploying the media function and the new dashboard.
-- Preserve original objects and history, retire the old direct-upload path.
drop policy if exists portfolio_media on storage.objects;
