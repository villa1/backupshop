-- ══════════════════════════════════════════════════════════════
-- Enforce APPEND-ONLY on page_content_history (audit trail)
-- ══════════════════════════════════════════════════════════════
-- page_content_history is an immutable audit log.
-- Only INSERT is allowed. UPDATE and DELETE are blocked at the
-- database level via triggers, preventing any code path — Prisma,
-- raw SQL, scripts, or future devs — from tampering with history.

CREATE TRIGGER prevent_update_page_content_history
BEFORE UPDATE ON `page_content_history`
FOR EACH ROW
  SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'DENIED: page_content_history is append-only. UPDATE is not allowed on audit records.';

CREATE TRIGGER prevent_delete_page_content_history
BEFORE DELETE ON `page_content_history`
FOR EACH ROW
  SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'DENIED: page_content_history is append-only. DELETE is not allowed on audit records.';