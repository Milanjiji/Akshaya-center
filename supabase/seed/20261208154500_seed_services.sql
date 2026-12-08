-- ============================================================================
-- Akshaya Centre: Seed Categories, Services & Required Documents
-- Run ONCE in Supabase Dashboard -> SQL Editor AFTER 20261208154000_services_applications.sql.
-- All fee amounts are SAMPLE values — update them in /admin/services.
-- ============================================================================

-- 1. Categories
insert into public.categories (slug, name_en, name_ml, icon, sort_order, is_active)
values
  ('certificates', 'Certificates', 'സർട്ടിഫിക്കറ്റുകൾ', 'FileText', 1, true),
  ('aadhaar-pan', 'Aadhaar & PAN', 'ആധാർ & പാൻ', 'IdCard', 2, true),
  ('bill-payments', 'Bill Payments', 'ബിൽ പേയ്മെന്റ്', 'Zap', 3, true),
  ('welfare-pension', 'Welfare & Pension', 'ക്ഷേമ & പെൻഷൻ', 'HeartHandshake', 4, true),
  ('education-scholarships', 'Education & Scholarships', 'വിദ്യാഭ്യാസം & സ്കോളർഷിപ്പ്', 'GraduationCap', 5, true),
  ('travel-other', 'Travel & Other', 'യാത്ര & മറ്റുള്ളവ', 'Globe', 6, true)
on conflict (slug) do nothing;

-- 2. Services + Required Documents
do $$
declare
  v_cat_cert uuid;
  v_cat_id uuid;
  v_cat_bill uuid;
  v_cat_welfare uuid;
  v_cat_edu uuid;
  v_cat_other uuid;
  v_srv uuid;
begin
  select id into v_cat_cert from public.categories where slug = 'certificates';
  select id into v_cat_id from public.categories where slug = 'aadhaar-pan';
  select id into v_cat_bill from public.categories where slug = 'bill-payments';
  select id into v_cat_welfare from public.categories where slug = 'welfare-pension';
  select id into v_cat_edu from public.categories where slug = 'education-scholarships';
  select id into v_cat_other from public.categories where slug = 'travel-other';

  -- Income Certificate
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_cert, 'income-certificate', 'Income Certificate', 'വരുമാന സർട്ടിഫിക്കറ്റ്',
    'e-District income certificate for scholarships, welfare and official use.',
    'സ്കോളർഷിപ്പ്, ക്ഷേമ പദ്ധതികൾ, ഔദ്യോഗിക ആവശ്യങ്ങൾ എന്നിവയ്ക്കുള്ള ഇ-ഡിസ്ട്രിക്റ്റ് അപേക്ഷ.',
    'Apply for an official Income Certificate issued by the Village/Taluk office via Kerala e-District.',
    'കേരള ഇ-ഡിസ്ട്രിക്റ്റ് വഴി വില്ലേജ്/താലൂക്ക് ഓഫീസിൽ നിന്ന് നൽകുന്ന ഔദ്യോഗിക വരുമാന സർട്ടിഫിക്കറ്റിന് അപേക്ഷിക്കാം.',
    '3–5 working days', 45, 35, 'Sample fee — includes statutory portal charges & scanning.',
    '[{"id":"fld-inc-1","label_en":"Annual Family Income (INR)","label_ml":"കുടുംബ വാർഷിക വരുമാനം (രൂപ)","type":"number","is_required":true},{"id":"fld-inc-2","label_en":"Purpose of Certificate","label_ml":"സർട്ടിഫിക്കറ്റ് ആവശ്യമുള്ള കാര്യം","type":"select","options":["Scholarship","Welfare Pension","Education Admission","Other"],"is_required":true}]'::jsonb,
    true, true, 1
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Aadhaar Card', 'ആധാർ കാർഡ്', 'Front and back side of applicant Aadhaar', true, array['pdf','jpg','png'], 2, 1),
      (v_srv, 'Ration Card', 'റേഷൻ കാർഡ്', 'All pages showing family members', true, array['pdf','jpg','png'], 3, 2),
      (v_srv, 'Income / Salary Proof', 'വരുമാന തെളിവ്', 'Salary certificate or self-declaration', false, array['pdf','jpg'], 2, 3);
  end if;

  -- Caste Certificate
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_cert, 'caste-certificate', 'Caste Certificate', 'ജാതി സർട്ടിഫിക്കറ്റ്',
    'Community and caste verification through village & taluk offices.',
    'വില്ലേജ്, താലൂക്ക് ഓഫീസുകൾ വഴിയുള്ള ജാതി സ്ഥിരീകരണ അപേക്ഷ.',
    'Official Caste/Community Certificate application processed through e-District Kerala.',
    'സ്കൂൾ, മാതാപിതാക്കളുടെ രേഖകൾ സഹിതം ഇ-ഡിസ്ട്രിക്റ്റ് വഴി ജാതി സർട്ടിഫിക്കറ്റിന് അപേക്ഷിക്കാം.',
    '5–7 working days', 45, 35, 'Sample fee — exact charge confirmed at counter.',
    '[{"id":"fld-cas-1","label_en":"Caste / Community Name","label_ml":"ജാതി / സമുദായം","type":"text","is_required":true}]'::jsonb,
    true, true, 2
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'SSLC / School Admission Register', 'എസ്.എസ്.എൽ.സി / സ്കൂൾ രേഖ', 'Showing caste/community entry', true, array['pdf','jpg','png'], 2, 1),
      (v_srv, 'Aadhaar Card', 'ആധാർ കാർഡ്', 'Front and back side', true, array['pdf','jpg','png'], 2, 2);
  end if;

  -- Nativity Certificate
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_cert, 'nativity-certificate', 'Nativity Certificate', 'നേറ്റിവിറ്റി സർട്ടിഫിക്കറ്റ്',
    'Proof of birth and permanent residence in Kerala.',
    'കേരളത്തിലെ ജനനവും സ്ഥിരതാമസവും തെളിയിക്കുന്ന സർട്ടിഫിക്കറ്റ്.',
    'Apply for a Kerala Nativity Certificate required for state admissions and PSC verification.',
    'സംസ്ഥാന അഡ്മിഷൻ, പി.എസ്.സി പരിശോധന എന്നിവയ്ക്കാവശ്യമായ നേറ്റിവിറ്റി സർട്ടിഫിക്കറ്റ് അപേക്ഷ.',
    '3–5 working days', 45, 35, 'Sample fee — includes scanning & portal submission.',
    '[{"id":"fld-nat-1","label_en":"Place of Birth","label_ml":"ജനന സ്ഥലം","type":"text","is_required":true}]'::jsonb,
    true, true, 3
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Birth Certificate / SSLC', 'ജനന സർട്ടിഫിക്കറ്റ് / SSLC', 'Clear copy showing place of birth', true, array['pdf','jpg','png'], 2, 1),
      (v_srv, 'Ration Card', 'റേഷൻ കാർഡ്', 'Current residential proof', true, array['pdf','jpg','png'], 3, 2);
  end if;

  -- Residence Certificate
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_cert, 'residence-certificate', 'Residence Certificate', 'താമസ സർട്ടിഫിക്കറ്റ്',
    'Official proof of current residence from local body / village office.',
    'തദ്ദേശ സ്വയംഭരണ / വില്ലേജ് ഓഫീസിൽ നിന്നുള്ള താമസ സർട്ടിഫിക്കറ്റ്.',
    'Required for school admissions, utility connections, and banking KYC.',
    'സ്കൂൾ അഡ്മിഷൻ, ബാങ്ക് കെ.വൈ.സി എന്നിവയ്ക്കുള്ള ഔദ്യോഗിക താമസ സർട്ടിഫിക്കറ്റ്.',
    '3–5 working days', 40, 35, 'Sample fee — varies by local body.',
    '[{"id":"fld-res-1","label_en":"Years at Current Address","label_ml":"നിലവിലെ വിലാസത്തിൽ താമസിക്കുന്ന വർഷങ്ങൾ","type":"number","is_required":true}]'::jsonb,
    true, false, 4
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Ration Card / Property Tax Receipt', 'റേഷൻ കാർഡ് / കെട്ടിട നികുതി രസീത്', 'Latest receipt or ration card copy', true, array['pdf','jpg','png'], 2, 1);
  end if;

  -- Aadhaar Update
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_id, 'aadhaar-update', 'Aadhaar Update', 'ആധാർ പുതുക്കൽ',
    'Address, mobile number linkage and demographic correction help.',
    'വിലാസം, മൊബൈൽ നമ്പർ, പേര് എന്നിവ തിരുത്തുന്നതിനുള്ള സഹായം.',
    'Guided Aadhaar demographic and address update with document scanning.',
    'ആധാർ വിലാസവും വിവരങ്ങളും പുതുക്കുന്നതിനും URN രസീത് ലഭിക്കുന്നതിനുമുള്ള സഹായം.',
    '5–10 working days', 50, 30, 'Sample UIDAI update fee + service charge.',
    '[{"id":"fld-aad-1","label_en":"Update Type","label_ml":"പുതുക്കേണ്ട വിവരം","type":"select","options":["Address Update","Name Correction","Date of Birth","Document Update"],"is_required":true}]'::jsonb,
    true, true, 5
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Existing Aadhaar Card', 'നിലവിലെ ആധാർ കാർഡ്', 'Clear copy of front and back', true, array['pdf','jpg','png'], 2, 1),
      (v_srv, 'Proof of Address', 'വിലാസം തെളിയിക്കുന്ന രേഖ', 'Ration Card, Voter ID, Passport or Bank Passbook', true, array['pdf','jpg'], 2, 2);
  end if;

  -- PAN Card Application
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_id, 'pan-card-application', 'PAN Card Application', 'പാൻ കാർഡ് അപേക്ഷ',
    'New PAN application, correction or Aadhaar-PAN linking.',
    'പുതിയ പാൻ അപേക്ഷ, തിരുത്തൽ, ആധാർ-പാൻ ലിങ്കിംഗ്.',
    'Complete NSDL/UTIITSL PAN card application or correction with acknowledgement number.',
    'പുതിയ പാൻ കാർഡ് അപേക്ഷയും തിരുത്തലുകളും ഉടനടി അക്നോളജ്മെന്റ് നമ്പറോടെ ചെയ്തു നൽകുന്നു.',
    '7–14 working days', 107, 93, 'Sample fee — includes physical PAN card dispatch.',
    '[{"id":"fld-pan-1","label_en":"Application Type","label_ml":"അപേക്ഷയുടെ തരം","type":"select","options":["New PAN Card","Name / DOB Correction","Reprint Lost PAN"],"is_required":true}]'::jsonb,
    true, true, 6
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Aadhaar Card', 'ആധാർ കാർഡ്', 'With mobile number linked', true, array['pdf','jpg','png'], 2, 1),
      (v_srv, 'Passport Photo', 'പാസ്പോർട്ട് ഫോട്ടോ', 'Recent colour photograph', true, array['jpg','png'], 1, 2);
  end if;

  -- KSEB Bill Payment
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_bill, 'kseb-bill-payment', 'KSEB Bill Payment', 'കെ.എസ്.ഇ.ബി ബിൽ പേയ്മെന്റ്',
    'Instant electricity bill payment with printed receipt.',
    'രസീതോടു കൂടി ഉടനടി വൈദ്യുതി ബിൽ അടയ്ക്കാം.',
    'Pay KSEB domestic or commercial electricity bills with instant confirmation.',
    'ഗാർഹിക-വാണിജ്യ വൈദ്യുതി ബില്ലുകൾ ഉടനടി രസീതോടെ അടയ്ക്കാവുന്നതാണ്.',
    'Instant', 0, 15, 'Sample service charge only (bill amount paid separately).',
    '[{"id":"fld-kseb-1","label_en":"13-Digit Consumer Number","label_ml":"13-അക്ക കൺസ്യൂമർ നമ്പർ","type":"text","is_required":true}]'::jsonb,
    true, true, 7
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Previous KSEB Bill', 'മുൻ കെ.എസ്.ഇ.ബി ബിൽ', 'Optional photo showing Consumer Number', false, array['pdf','jpg','png'], 2, 1);
  end if;

  -- Scholarship Application
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_edu, 'scholarship-application', 'Scholarship Application', 'സ്കോളർഷിപ്പ് അപേക്ഷ',
    'State and central student scholarship form filing and renewal.',
    'സംസ്ഥാന-കേന്ദ്ര വിദ്യാർത്ഥി സ്കോളർഷിപ്പ് അപേക്ഷയും പുതുക്കലും.',
    'Assistance for e-Grantz, NSP, Minority, and Post-Matric student scholarships.',
    'ഇ-ഗ്രാന്റ്സ്, എൻ.എസ്.പി, മൈനോറിറ്റി സ്കോളർഷിപ്പ് അപേക്ഷകൾക്കും പുതുക്കലിനുമുള്ള സഹായം.',
    'Same day filing', 0, 60, 'Sample service fee — includes multi-document scanning.',
    '[{"id":"fld-sch-1","label_en":"Institution Name","label_ml":"സ്ഥാപനത്തിന്റെ പേര്","type":"text","is_required":true},{"id":"fld-sch-2","label_en":"Course / Class","label_ml":"കോഴ്സ് / ക്ലാസ്","type":"text","is_required":true}]'::jsonb,
    true, true, 8
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Mark List', 'മാർക്ക് ലിസ്റ്റ്', 'Previous academic year mark sheet', true, array['pdf','jpg'], 2, 1),
      (v_srv, 'Bank Passbook Front Page', 'ബാങ്ക് പാസ്ബുക്ക്', 'Account in student name', true, array['pdf','jpg','png'], 2, 2);
  end if;

  -- Welfare Pension Application
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_welfare, 'welfare-pension-application', 'Welfare Pension Application', 'ക്ഷേമ പെൻഷൻ അപേക്ഷ',
    'Social security, elderly and welfare pension registration & e-KYC.',
    'സാമൂഹ്യ സുരക്ഷാ, വാർദ്ധക്യ, ക്ഷേമ പെൻഷൻ രജിസ്ട്രേഷൻ & ഇ-കെവൈസി.',
    'Apply for Kerala Social Security Pensions and complete annual biometric mustering.',
    'വാർദ്ധക്യ, വിധവ, ഭിന്നശേഷി പെൻഷൻ അപേക്ഷകളും വാർഷിക ബയോമെട്രിക് മസ്റ്ററിംഗും.',
    '7–15 working days', 0, 50, 'Sample service fee for filing & verification.',
    '[{"id":"fld-pen-1","label_en":"Pension Category","label_ml":"പെൻഷൻ വിഭാഗം","type":"select","options":["Old Age Pension","Widow Pension","Disability Pension","Agricultural Labour"],"is_required":true}]'::jsonb,
    true, true, 9
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Aadhaar Card', 'ആധാർ കാർഡ്', 'Applicant Aadhaar', true, array['pdf','jpg','png'], 2, 1),
      (v_srv, 'Age Proof', 'വയസ്സ് തെളിയിക്കുന്ന രേഖ', 'Voter ID, School record or Birth Certificate', true, array['pdf','jpg'], 2, 2);
  end if;

  -- Passport Application Assistance
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_other, 'passport-application-assistance', 'Passport Application Assistance', 'പാസ്പോർട്ട് അപേക്ഷാ സഹായം',
    'Fresh passport, renewal & PSK appointment slot booking.',
    'പുതിയ പാസ്പോർട്ട്, പുതുക്കൽ, PSK അപ്പോയിന്റ്മെന്റ് ബുക്കിംഗ്.',
    'End-to-end Passport Seva online form filling and PSK slot scheduling.',
    'പാസ്പോർട്ട് സേവാ ഓൺലൈൻ അപേക്ഷയും PSK സ്ലോട്ട് ബുക്കിംഗും.',
    'Slot based', 1500, 150, 'Sample normal 36-page fee + service charge.',
    '[{"id":"fld-pas-1","label_en":"Preferred PSK Location","label_ml":"അടുത്തുള്ള PSK കേന്ദ്രം","type":"text","is_required":true}]'::jsonb,
    true, false, 10
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Aadhaar Card', 'ആധാർ കാർഡ്', 'Current address proof', true, array['pdf','jpg','png'], 2, 1),
      (v_srv, 'SSLC / Birth Certificate', 'SSLC / ജനന സർട്ടിഫിക്കറ്റ്', 'Date of birth & ECNR proof', true, array['pdf','jpg'], 2, 2);
  end if;

  -- Ration Card Update
  v_srv := null;
  insert into public.services (category_id, slug, name_en, name_ml, short_description_en, short_description_ml, full_description_en, full_description_ml, processing_time, government_fee, service_charge, fee_note, extra_fields, is_active, is_popular, sort_order)
  values (
    v_cat_welfare, 'ration-card-update', 'Ration Card Update', 'റേഷൻ കാർഡ് പുതുക്കൽ',
    'Add/remove member, address change or card transfer.',
    'അംഗങ്ങളെ ചേർക്കൽ/ഒഴിവാക്കൽ, വിലാസം മാറ്റൽ, കാർഡ് ട്രാൻസ്ഫർ.',
    'Civil Supplies Kerala online application for member addition, deletion, or category change.',
    'സിവിൽ സപ്ലൈസ് പോർട്ടൽ വഴി റേഷൻ കാർഡ് തിരുത്തലുകൾക്കും അംഗങ്ങളെ ചേർക്കാനുമുള്ള അപേക്ഷ.',
    '7–10 working days', 25, 40, 'Sample fee — includes scanning & submission.',
    '[{"id":"fld-rat-1","label_en":"Ration Card Number","label_ml":"റേഷൻ കാർഡ് നമ്പർ","type":"text","is_required":true}]'::jsonb,
    true, false, 11
  ) on conflict (slug) do nothing returning id into v_srv;
  if v_srv is not null then
    insert into public.service_documents (service_id, name_en, name_ml, description, is_mandatory, accepted_formats, max_size_mb, sort_order) values
      (v_srv, 'Existing Ration Card', 'നിലവിലെ റേഷൻ കാർഡ്', 'All pages', true, array['pdf','jpg'], 3, 1);
  end if;
end $$;
