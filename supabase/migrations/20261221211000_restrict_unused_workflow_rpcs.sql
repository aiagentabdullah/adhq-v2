-- These workflow RPCs are not called by the active frontend or deployed Edge Functions.
-- Keep them inaccessible to browser roles until a server-side orchestration endpoint
-- is implemented and reviewed. This prevents direct PostgREST invocation of
-- SECURITY DEFINER routines from authenticated/anonymous clients.
REVOKE EXECUTE ON FUNCTION public.hq_workflow_claim(uuid, uuid, integer)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_create(uuid, text, text)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_decide_approval(uuid, text, text)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_event(uuid, text, jsonb)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_finish(uuid, uuid, bigint, jsonb, text)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_plan(uuid, uuid, bigint, jsonb, jsonb)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_request_approval(uuid, uuid, bigint, jsonb, jsonb)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_step_claim(uuid, text, text, uuid, bigint, integer)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hq_workflow_step_finish(uuid, text, uuid, bigint, jsonb, text)
  FROM PUBLIC, anon, authenticated;
