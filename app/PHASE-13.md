# Phase 13 — Invitation readability, gift delivery, and guestbook
- The original Phase 13 scale (35vw, body 18–26px) was influenced by a zoomed reference. Normalized in Phase 14: desktop 27vw bounded 360–520px, tablet 46vw bounded 360–420px, mobile full width. Body 16–18px, supporting labels 13–15px, form inputs at least 16px. Verified 320, 390, 768, 1025, 1440, 1920 CSS px, with no document or tested text overflow.
- Removed only the dress-code color palette; retained the dress-code request.
- Added Arista Kost delivery address, map link and address copy action inside the gift envelope.
- Public guestbook displays opted-in name, attendance, timestamp (Asia/Jakarta), and message; 10 entries per page. All guest content is rendered as text.
- Existing RSVP data is not exposed. Before enabling public wishes, apply `supabase/migrations/202612180002_public_wedding_wishes.sql` in the Supabase SQL Editor and test with a consenting guest. No existing records are modified beyond adding a column defaulting to false.
- Music: the user-supplied recording is stored at `public/assets/audio/video-games.mp3` and configured as the default audio source. Override with `VITE_WEDDING_AUDIO_URL` if needed. Music starts on the opening click where browser policy permits, with play/pause and loop. Confirm permission to distribute the recording before public deployment.
