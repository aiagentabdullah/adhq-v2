-- Security hardening for the existing ADHQ workflow RPCs.
-- The first-organization bootstrap is no longer needed: the production organization
-- already exists. Removing its authenticated RPC grant prevents later users from
-- invoking a SECURITY DEFINER provisioning function.
REVOKE EXECUTE ON FUNCTION public.hq_bootstrap_first_org(text, text)
  FROM PUBLIC, anon, authenticated;

-- Resolve the organization and authorize the caller BEFORE any write.
-- This keeps SECURITY DEFINER execution safe even if a caller supplies forged
-- workflow/lease identifiers. search_path remains empty and all app objects
-- are schema-qualified.
CREATE OR REPLACE FUNCTION public.hq_workflow_plan(
  p_workflow_id uuid,
  p_owner uuid,
  p_fence bigint,
  p_plan jsonb,
  p_agents jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v public.hq_workflows;
  v_org uuid;
BEGIN
  SELECT organization_id
    INTO v_org
    FROM public.hq_workflows
   WHERE id = p_workflow_id;

  PERFORM hq_private.assert_admin(v_org);

  IF jsonb_typeof(coalesce(p_agents, '[]'::jsonb)) <> 'array' THEN
    RAISE EXCEPTION 'invalid_agents' USING errcode = '22023';
  END IF;

  UPDATE public.hq_workflows
     SET plan = p_plan,
         selected_agents = coalesce(p_agents, '[]'::jsonb),
         updated_at = now()
   WHERE id = p_workflow_id
     AND lease_owner = p_owner
     AND fencing_token = p_fence
     AND lease_expires_at > clock_timestamp()
  RETURNING * INTO v;

  IF v.id IS NULL THEN
    RAISE EXCEPTION 'stale_lease' USING errcode = '40001';
  END IF;

  PERFORM public.hq_v2_append_event(
    v.id,
    'workflow.planned',
    jsonb_build_object('agents', p_plan->'agents')
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.hq_workflow_request_approval(
  p_workflow_id uuid,
  p_owner uuid,
  p_fence bigint,
  p_plan jsonb,
  p_agents jsonb
)
RETURNS public.hq_workflows
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v public.hq_workflows;
  v_org uuid;
BEGIN
  SELECT organization_id
    INTO v_org
    FROM public.hq_workflows
   WHERE id = p_workflow_id;

  PERFORM hq_private.assert_admin(v_org);

  IF jsonb_typeof(coalesce(p_agents, '[]'::jsonb)) <> 'array' THEN
    RAISE EXCEPTION 'invalid_agents' USING errcode = '22023';
  END IF;

  UPDATE public.hq_workflows
     SET plan = p_plan,
         selected_agents = coalesce(p_agents, '[]'::jsonb),
         approval_status = 'pending',
         execution_status = 'awaiting_approval',
         lease_owner = NULL,
         lease_expires_at = NULL,
         updated_at = now()
   WHERE id = p_workflow_id
     AND lease_owner = p_owner
     AND fencing_token = p_fence
     AND lease_expires_at > clock_timestamp()
  RETURNING * INTO v;

  IF v.id IS NULL THEN
    RAISE EXCEPTION 'stale_lease' USING errcode = '40001';
  END IF;

  PERFORM public.hq_v2_append_event(
    v.id,
    'approval.requested',
    jsonb_build_object('reason', p_plan->>'reason')
  );

  RETURN v;
END;
$function$;
