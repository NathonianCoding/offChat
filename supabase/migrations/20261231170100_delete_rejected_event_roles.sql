CREATE OR REPLACE FUNCTION public.delete_rejected_event_role()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  DELETE FROM public.event_role
  WHERE event_id = NEW.event_id
    AND user_id = NEW.user_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS delete_event_role_after_rejection
ON public.event_role;

CREATE TRIGGER delete_event_role_after_rejection
AFTER UPDATE OF invitation_status ON public.event_role
FOR EACH ROW
WHEN (NEW.invitation_status = 'REJECTED')
EXECUTE FUNCTION public.delete_rejected_event_role();
