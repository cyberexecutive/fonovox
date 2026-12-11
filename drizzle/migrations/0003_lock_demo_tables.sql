DROP POLICY IF EXISTS demo_access ON public.demo_clients;
DROP POLICY IF EXISTS demo_access ON public.demo_appointments;
DROP POLICY IF EXISTS demo_access ON public.demo_services;
DROP POLICY IF EXISTS demo_access ON public.demo_finances;
DROP POLICY IF EXISTS demo_access ON public.demo_posts;
DROP POLICY IF EXISTS demo_access ON public.demo_settings;
DROP POLICY IF EXISTS demo_images_insert ON storage.objects;
DROP POLICY IF EXISTS demo_images_read ON storage.objects;
REVOKE EXECUTE ON FUNCTION public.demo_book(uuid,date,time,text,text,text) FROM public, anon, authenticated;