create table public.crmo_contact_leads (
 request_id uuid primary key,
 created_at timestamptz not null default now(),
 business text not null default '', sector text not null, service text not null,
 person text not null default '', phone text not null, email text not null,
 message text not null default '', source_path text not null default '/',
 is_test boolean not null default false, notified_at timestamptz
);
alter table public.crmo_contact_leads enable row level security;
revoke all on public.crmo_contact_leads from public, anon, authenticated;
grant select, insert, update on public.crmo_contact_leads to service_role;
create index crmo_contact_leads_recent on public.crmo_contact_leads(created_at desc);
create index crmo_contact_leads_email_recent on public.crmo_contact_leads(email,created_at desc);
create index crmo_contact_leads_phone_recent on public.crmo_contact_leads(phone,created_at desc);

create function public.crmo_submit_contact_lead(p_request_id uuid, p_business text, p_sector text, p_service text, p_person text, p_phone text, p_email text, p_message text, p_source_path text, p_website text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 v_phone text := regexp_replace(coalesce(p_phone,''),'[^0-9]','','g');
 v_email text := lower(btrim(coalesce(p_email,'')));
 v_test boolean;
 v_existing boolean;
begin
 if p_request_id is null or coalesce(p_website,'') <> '' or length(coalesce(p_business,'')) > 200 or length(coalesce(p_person,'')) > 150 or length(coalesce(p_sector,'')) > 180 or length(coalesce(p_service,'')) > 180 or length(coalesce(p_message,'')) > 4000 or length(coalesce(p_phone,'')) > 40 or length(v_email) > 254 or length(v_phone) not between 8 and 15 or coalesce(p_phone,'') !~ '^[+0-9(). -]+$' or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or btrim(coalesce(p_sector,'')) = '' or btrim(coalesce(p_service,'')) = '' then
 return jsonb_build_object('ok',false,'code','invalid');
 end if;
 v_test := v_email='qa-crmo@example.invalid' and v_phone='0500000000';
 -- Lock to make duplicate requests and limits atomic.
 perform pg_catalog.pg_advisory_xact_lock(175903361);
 select l.is_test into v_existing from public.crmo_contact_leads l where l.request_id=p_request_id;
 if found then
 return jsonb_build_object('ok',true,'created',false,'is_test',v_existing,'lead_id',p_request_id);
 end if;
 if (select count(*) from public.crmo_contact_leads where created_at>now()-interval '10 minutes') >= 50
 or (select count(*) from public.crmo_contact_leads where created_at>now()-interval '15 minutes' and (email=v_email or phone=v_phone)) >= 4 then
 return jsonb_build_object('ok',false,'code','rate_limited');
 end if;
 insert into public.crmo_contact_leads(request_id,business,sector,service,person,phone,email,message,source_path,is_test)
 values(p_request_id,btrim(coalesce(p_business,'')),btrim(p_sector),btrim(p_service),btrim(coalesce(p_person,'')),v_phone,v_email,btrim(coalesce(p_message,'')),case when coalesce(p_source_path,'') ~ '^/[a-zA-Z0-9/_-]{0,150}$' then p_source_path else '/' end,v_test);
 return jsonb_build_object('ok',true,'created',true,'is_test',v_test,'lead_id',p_request_id);
end;
$$;
revoke all on function public.crmo_submit_contact_lead(uuid,text,text,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.crmo_submit_contact_lead(uuid,text,text,text,text,text,text,text,text,text) to anon, authenticated, service_role;
