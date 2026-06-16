-- Revoke EXECUTE on trigger-only SECURITY DEFINER functions so they are not
-- callable via the public PostgREST RPC surface. These run only as triggers.
-- is_staff() and is_manager() are intentionally left executable: RLS policies
-- call them, so authenticated users must be able to evaluate them.

revoke execute on function public.auto_confirm_email() from public, anon, authenticated;
revoke execute on function public.award_loyalty() from public, anon, authenticated;
revoke execute on function public.create_delivery_on_assign() from public, anon, authenticated;
revoke execute on function public.enforce_single_default_address() from public, anon, authenticated;
revoke execute on function public.guard_role_change() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.log_order_status_change() from public, anon, authenticated;
revoke execute on function public.sync_delivery() from public, anon, authenticated;
