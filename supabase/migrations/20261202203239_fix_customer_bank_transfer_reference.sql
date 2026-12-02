create or replace function public.submit_payment_reference(p_order_number text, p_reference text)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_order_id bigint;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if nullif(trim(coalesce(p_reference, '')), '') is null then
    raise exception 'Veuillez saisir la référence du virement.';
  end if;

  select id
    into v_order_id
  from public.wp_orders
  where order_number = trim(coalesce(p_order_number, ''))
    and customer_id = auth.uid()
    and status in ('awaiting_payment', 'confirmed')
  for update;

  if v_order_id is null then
    raise exception 'Commande introuvable ou accès non autorisé.';
  end if;

  update public.wp_orders
     set payment_reference = trim(p_reference),
         payment_reference_submitted_at = now(),
         updated_at = now()
   where id = v_order_id
     and payment_reference is null;

  if not found then
    raise exception 'Une référence a déjà été communiquée.';
  end if;

  return 'Référence enregistrée. En attente de vérification.';
end;
$function$;

revoke all on function public.submit_payment_reference(text, text) from public;
revoke all on function public.submit_payment_reference(text, text) from anon;
grant execute on function public.submit_payment_reference(text, text) to authenticated;
