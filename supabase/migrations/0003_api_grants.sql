grant usage on schema public to anon, authenticated;

grant select on public.plans, public.subscription_features,
  public.testimonials, public.faqs, public.posts
  to anon, authenticated;

grant select, insert, update, delete on public.platform_admins,
  public.organizations, public.feature_flags, public.patients,
  public.leads, public.appointments, public.clinical_notes,
  public.questionnaire_responses, public.clinical_reports,
  public.diagnoses, public.payments, public.consents
  to authenticated;

grant execute on function public.my_account() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.activate_plan(text, text) to authenticated;
grant execute on function public.submit_lead(text, text, text, text, text, boolean)
  to anon, authenticated;
