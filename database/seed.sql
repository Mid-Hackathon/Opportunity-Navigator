-- =====================================================================
-- Opportunity Navigator - seed data (22 real opportunities + requirements)
-- Researched 19 Dec 2026. Run AFTER schema.sql, in Supabase SQL Editor.
-- Safe to re-run: opportunities are upserted on source_url and the
-- requirements of these records are rebuilt each time.
--
-- NOTE: records marked "[Deadline not yet announced]" use the date
-- expected from previous years. Verify on the official site before
-- showing them to users. is_active = false means the call has closed.
-- =====================================================================

-- 1) Remove the 3 fake sample rows from schema.sql (requirements cascade)
delete from public.opportunities
where source_url in (
  'https://hec.gov.pk/sample-1',
  'https://www.chevening.org/sample-2',
  'https://example.com/sample-3'
);

-- 2) Opportunities
insert into public.opportunities
  (title, organization, category, description, eligibility_text, levels, fields,
   country, funding, deadline, apply_url, source_url, source_name, is_active)
values

('Chinese Government Scholarship 2027-28 (via HEC)', 'HEC / China Scholarship Council', 'scholarship',
 '61 fully funded seats for Pakistani and AJ&K students (25 Bachelors, 21 Masters, 15 PhD) at Chinese universities. Apply on BOTH the HEC portal and the CSC portal.',
 'Pakistani/AJ&K national with a valid HEC USAT or HAT score. Undergraduate applicants also need the CSCA assessment.',
 '{BS,MS,PhD}', '{All}', 'China', 'fully funded', '2027-01-05',
 'https://www.hec.gov.pk/english/HECAnnouncements/Pages/cgs.aspx',
 'https://www.hec.gov.pk/english/HECAnnouncements/Pages/cgs.aspx', 'HEC', true),

('HEC US-Pakistan Knowledge Corridor PhD Scholarship (Fall 2027)', 'HEC Pakistan', 'scholarship',
 'Fully funded direct PhD at QS top-100 US universities: full tuition, annual stipend of about USD 19,200 and USD 2,000 health insurance (figures vary by source and category, verify with HEC). Direct PhD only. Spring/Summer 2027 intake closed 30 Oct 2026.',
 'Pakistani/AJ&K national, 16 years of education, no second or third division at any stage, valid GRE General or HAT score.',
 '{PhD}', '{All}', 'United States', 'fully funded', '2027-03-30',
 'https://arynews.tv/hec-offers-phd-scholarships-in-us-top-100-universities',
 'https://arynews.tv/hec-offers-phd-scholarships-in-us-top-100-universities', 'HEC', true),

('Stipendium Hungaricum Scholarship 2027-28 (via HEC)', 'Hungarian Government / HEC', 'scholarship',
 'Hungarian government scholarship for Bachelors, Masters and PhD with tuition covered plus a monthly stipend. Apply on both the Hungarian portal and the HEC portal. [Deadline not yet announced: 15 Jan 2027 is expected based on previous years.]',
 'Pakistani/AJ&K citizen (dual nationals not eligible) with a valid HEC test score and a programme from the HEC-approved field list.',
 '{BS,MS,PhD}', '{All}', 'Hungary', 'tuition covered + monthly stipend', '2027-01-15',
 'https://www.hec.gov.pk/english/scholarshipsgrants/lao/SHSP/Pages/default.aspx',
 'https://www.hec.gov.pk/english/scholarshipsgrants/lao/SHSP/Pages/default.aspx', 'HEC', true),

('Turkiye Burslari (Turkiye Scholarships) 2027', 'Government of Turkiye', 'scholarship',
 'Turkish government scholarship covering tuition, housing, flight, insurance and a monthly stipend for Bachelors, Masters and PhD. [Deadline not yet announced: window expected 10 Jan to 20 Feb 2027.]',
 'Open to students of all nationalities. Bachelor applicants must be under 21 with at least 70 percent.',
 '{BS,MS,PhD}', '{All}', 'Turkiye', 'fully funded', '2027-02-20',
 'https://turkiyeburslari.gov.tr', 'https://turkiyeburslari.gov.tr', 'Turkiye Burslari', true),

('Erasmus Mundus GEM Scholarship 2027-2029', 'European Union (Erasmus+)', 'scholarship',
 'Fully funded two-year Masters in Europe with a monthly allowance of EUR 1,400 for up to 24 months. Deadline 15 Jan 2027 at 23:59 CET.',
 'Open to international applicants including Pakistanis. Apply directly through the programme website.',
 '{MS}', '{}', 'Multiple (Europe)', 'fully funded', '2027-01-15',
 'https://bloompakistan.com/?p=177503', 'https://bloompakistan.com/?p=177503', 'Erasmus Mundus', true),

('Erasmus Mundus CLMCE Scholarship 2027', 'European Union (Erasmus+)', 'scholarship',
 'Fully funded two-year Masters in Europe with a monthly stipend of EUR 1,400. Each Erasmus Mundus programme sets its own deadline.',
 'Open to Pakistani and other international applicants. Check the programme page for degree and language requirements.',
 '{MS}', '{}', 'Multiple (Europe)', 'fully funded', '2027-01-22',
 'https://bloompakistan.com/erasmus-mundus-announces-clmce-scholarship-with-e1400-monthly-stipend/',
 'https://bloompakistan.com/erasmus-mundus-announces-clmce-scholarship-with-e1400-monthly-stipend/', 'Erasmus Mundus', true),

('DAAD EPOS Scholarship - Heidelberg University 2027-28', 'DAAD', 'scholarship',
 'DAAD EPOS Masters scholarship for development-related postgraduate study in Germany with a stipend of EUR 992 per month. Each EPOS course sets its own deadline.',
 'Graduates from eligible developing countries (Pakistan qualifies). Work experience is usually expected.',
 '{MS}', '{}', 'Germany', 'EUR 992 per month + insurance support', '2027-03-31',
 'https://bloompakistan.com/?p=185744', 'https://bloompakistan.com/?p=185744', 'DAAD', true),

('Karolinska Institutet Global Masters Scholarship 2027', 'Karolinska Institutet', 'scholarship',
 'Scholarship for English-taught Masters at KI in Sweden. Two stages: apply to the programme by 15 Jan 2027 (documents by 1 Feb), then apply for the scholarship between 8 and 24 Feb 2027. Results in April 2027. Check source for exact coverage.',
 'International students including Pakistanis who apply for a KI Masters programme for Autumn 2027.',
 '{MS}', '{}', 'Sweden', 'scholarship (see source for coverage)', '2027-01-15',
 'https://www.universityadmissions.se/', 'https://bloompakistan.com/?p=193280', 'Karolinska Institutet', true),

('Doha Institute Scholarships 2027', 'Doha Institute for Graduate Studies', 'scholarship',
 'Masters scholarships at the Doha Institute in Qatar. Applications opened 1 Sep 2026. Check source for coverage and eligible programmes.',
 'Open to all nationalities.',
 '{MS}', '{}', 'Qatar', 'scholarship (see source for coverage)', '2027-01-15',
 'https://bloompakistan.com/?p=189921', 'https://bloompakistan.com/?p=189921', 'Doha Institute', true),

('Chinese Government Scholarship Type B - CUMT 2027-28', 'China University of Mining and Technology', 'scholarship',
 'High-Level Postgraduate Programme: fully funded Masters and PhD in English or Chinese-taught programmes. Covers tuition, accommodation, monthly stipend and medical insurance.',
 'International students applying directly to the university (CSC Type B, agency number 10290).',
 '{MS,PhD}', '{}', 'China', 'fully funded', '2027-03-01',
 'https://bloompakistan.com/pakistani-students-can-apply-for-chinas-fully-funded-postgraduate-scholarships-2027/',
 'https://bloompakistan.com/pakistani-students-can-apply-for-chinas-fully-funded-postgraduate-scholarships-2027/', 'CSC', true),

('Global Korea Scholarship for Graduate Degrees (GKS-G) 2027-28', 'NIIED / Government of Korea', 'scholarship',
 'Fully funded Masters (1 year Korean + 2 years) or PhD (1 + 3 years) in Korea. Apply through the Korean Embassy track or directly to a participating university. [Deadline not yet announced: the call is expected in Feb 2027, applications Feb to Mar.]',
 'Applicant and parents must not be Korean citizens. Scholars must reach TOPIK level 3 after the language year.',
 '{MS,PhD}', '{All}', 'South Korea', 'fully funded', null,
 'https://www.studyinkorea.go.kr', 'https://www.studycountry.com/gks-scholarship/', 'GKS', true),

('Fulbright Degree Program Pakistan (2027 cohort)', 'USEFP', 'scholarship',
 'Fully funded Masters and PhD study in the US (tuition, living stipend, insurance, airfare). The 2027 cycle closed on 1 Apr 2026. The previous cycle opened in Feb 2026, so watch USEFP for the next one.',
 'Pakistani citizen residing in Pakistan, all disciplines except clinical medicine.',
 '{MS,PhD}', '{All}', 'United States', 'fully funded', '2026-04-01',
 'https://usefp.org/scholarships/fulbright-degree.cfm',
 'https://usefp.org/scholarships/fulbright-degree.cfm', 'USEFP', false),

('Chevening Scholarship 2027-28', 'UK Government (FCDO)', 'scholarship',
 'One-year fully funded Masters at a UK university: tuition, living allowance and travel. The 2027-28 round closed on 6 Oct 2026. The next round normally opens in August.',
 'Citizen of Pakistan, at least 2 years of work experience, commitment to return home for 2 years.',
 '{MS}', '{All}', 'United Kingdom', 'fully funded', '2026-10-06',
 'https://www.chevening.org/scholarship/pakistan',
 'https://www.chevening.org/scholarship/pakistan', 'Chevening', false),

('Commonwealth Masters and PhD Scholarships 2027-28 (via HEC)', 'HEC / Commonwealth Scholarship Commission', 'scholarship',
 'Taught Masters and PhD at UK universities starting Sep/Oct 2027. The call closed on 20 Oct 2026. Nominations were expected Dec 2026 and results in July 2027.',
 'Pakistani/AJ&K nationals with a valid HAT-I to HAT-IV score.',
 '{MS,PhD}', '{All}', 'United Kingdom', 'fully funded', '2026-10-20',
 'https://www.hec.gov.pk/english/HECAnnouncements/Pages/CW-Scholarship.aspx',
 'https://www.hec.gov.pk/english/HECAnnouncements/Pages/CW-Scholarship.aspx', 'HEC', false),

('Google Summer of Code 2027', 'Google', 'internship',
 'Paid, remote open-source programme. Contributors work on a project with a mentoring organisation over the summer. Contributor applications run 15 to 30 Mar 2027 at 18:00 UTC.',
 'Aged 18 or over; a student or a beginner to open source (2 years or less).',
 '{}', '{CS,SE}', 'Remote (Global)', 'paid stipend', '2027-03-30',
 'https://summerofcode.withgoogle.com',
 'https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html', 'Google', true),

('Taiwan International Internship Program 2027 (Academia Sinica)', 'Academia Sinica / TIGP', 'exchange',
 'Paid two-month summer research internship at Academia Sinica or a partner university in Taiwan. Batches: May-Jun, Jun-Jul or Jul-Aug 2027. Applications opened 15 Dec 2026. Results in early April 2027.',
 'Overseas students, Pakistanis included. Available fields depend on the 2027 Host Mentor List.',
 '{}', '{}', 'Taiwan', 'paid stipend + airfare reimbursement', '2027-01-15',
 'https://gradualin.com/?p=2663', 'https://gradualin.com/?p=2663', 'TIGP', true),

('UNESCO Internship 2027', 'UNESCO', 'internship',
 'Internship of 1 to 6 months at UNESCO. No formal English test score is listed as a requirement. Apply only through the official UNESCO website, never pay a fee.',
 'Candidates must be at least 20 years old.',
 '{}', '{All}', 'Various', null, '2026-12-31',
 'https://www.unesco.org/en/internships',
 'https://bloompakistan.com/pakistani-students-can-apply-for-unesco-internship-2027/', 'UNESCO', true),

('UNICEF Internship Programme 2027', 'UNICEF', 'internship',
 'Paid internships of 6 to 26 weeks, full or part time, on-site or remote depending on the vacancy. Vacancies are advertised throughout the year.',
 'Undergraduate, graduate and PhD students and recent graduates.',
 '{BS,MS,PhD}', '{All}', 'Various', 'paid', null,
 'https://www.unicef.org/careers/internships',
 'https://thepakistanconnect.com/unicef-internship-programme-2027/', 'UNICEF', true),

('UNHCR Internship Programme 2027', 'UNHCR', 'internship',
 'Paid internships of 2 to 6 months in countries worldwide. You can apply throughout the year with no application fee.',
 'Undergraduate and graduate students and recent graduates of all nationalities.',
 '{BS,MS}', '{All}', 'Various', 'paid', null,
 'https://www.unhcr.org/careers',
 'https://bloompakistan.com/unhcr-announces-paid-internships-for-students-and-graduates-worldwide/', 'UNHCR', true),

('UN Women Internship Programme 2026-27', 'UN Women', 'internship',
 'Paid internships on gender equality and womens empowerment projects. The deadline is set in each vacancy announcement.',
 'Bachelors (final year only), Masters and PhD students, and recent graduates.',
 '{BS,MS,PhD}', '{All}', 'Various', 'paid', null,
 'https://www.unwomen.org/en/about-us/employment/internship-programme',
 'https://bloompakistan.com/un-women-announces-paid-internship-opportunity-for-pakistani-students/', 'UN Women', true),

('Bayer Pakistan Summer Internship 2027', 'Bayer Pakistan', 'internship',
 'Summer internship across healthcare and agriculture. Applications for the 2027 intake open in Q2 2027. Send your resume to pk-recruitment@bayer.com with Summer Internship in the subject line.',
 'Students of MBA, BBA, Pharm D, MSc, BSc, Computer Sciences or ACCA, from 6th semester (2.5 years completed).',
 '{BS,MS}', '{Business,Pharmacy,CS,Finance}', 'Pakistan', null, null,
 'mailto:pk-recruitment@bayer.com',
 'https://www.bayer.com/en/pakistan/career/bayer-pakistan-summer-internship', 'Bayer', true),

('PEEF Scholarship for Masters Students 2026-27', 'Punjab Educational Endowment Fund', 'scholarship',
 'Punjab provincial scholarship for Masters level students. Details are thin in the source, so verify eligibility and amount on the official PEEF website.',
 'See official PEEF announcement.',
 '{MS}', '{All}', 'Pakistan', null, '2027-01-01',
 null,
 'https://www.pakadmissions.com/scholarships-in-pakistan#peef', 'PEEF', true)

on conflict (source_url) do update set
  title = excluded.title,
  organization = excluded.organization,
  category = excluded.category,
  description = excluded.description,
  eligibility_text = excluded.eligibility_text,
  levels = excluded.levels,
  fields = excluded.fields,
  country = excluded.country,
  funding = excluded.funding,
  deadline = excluded.deadline,
  apply_url = excluded.apply_url,
  source_name = excluded.source_name,
  is_active = excluded.is_active;

-- 3) Requirements (used by P3 Eligibility Checker and P5 Gap Analyzer)
drop table if exists seed_reqs;
create temp table seed_reqs (
  source_url text, req_type text, req_value text, description text, is_mandatory boolean
);

insert into seed_reqs values
-- Chinese Government Scholarship via HEC
('https://www.hec.gov.pk/english/HECAnnouncements/Pages/cgs.aspx','nationality','Pakistani / AJ&K','Must be a Pakistani or AJ&K national',true),
('https://www.hec.gov.pk/english/HECAnnouncements/Pages/cgs.aspx','document','HEC USAT or HAT score','Valid HEC USAT or HAT test score',true),
('https://www.hec.gov.pk/english/HECAnnouncements/Pages/cgs.aspx','document','CSCA','China Scholastic Competency Assessment (undergraduate applicants only)',true),
('https://www.hec.gov.pk/english/HECAnnouncements/Pages/cgs.aspx','other','Two portals','Apply on both the HEC portal and the CSC portal',true),
-- HEC US PhD
('https://arynews.tv/hec-offers-phd-scholarships-in-us-top-100-universities','nationality','Pakistani / AJ&K','Pakistani or AJ&K national',true),
('https://arynews.tv/hec-offers-phd-scholarships-in-us-top-100-universities','degree_level','16 years','At least 16 years of education (4-year bachelors)',true),
('https://arynews.tv/hec-offers-phd-scholarships-in-us-top-100-universities','other','No 2nd/3rd division','No second or third division at any stage of education',true),
('https://arynews.tv/hec-offers-phd-scholarships-in-us-top-100-universities','document','GRE General or HAT','Valid GRE General Test or HAT score',true),
('https://arynews.tv/hec-offers-phd-scholarships-in-us-top-100-universities','other','Direct PhD only','Masters-leading-to-PhD programmes are not eligible',true),
-- Stipendium Hungaricum
('https://www.hec.gov.pk/english/scholarshipsgrants/lao/SHSP/Pages/default.aspx','nationality','Pakistani / AJ&K','Pakistani or AJ&K citizen, dual nationals not eligible',true),
('https://www.hec.gov.pk/english/scholarshipsgrants/lao/SHSP/Pages/default.aspx','document','HEC HAT/USAT score','Valid HEC test score',true),
('https://www.hec.gov.pk/english/scholarshipsgrants/lao/SHSP/Pages/default.aspx','other','Two portals','Apply on both the Hungarian portal and the HEC portal',true),
-- Turkiye Burslari
('https://turkiyeburslari.gov.tr','max_age','21','Bachelor applicants must be under 21',false),
('https://turkiyeburslari.gov.tr','other','70 percent','Minimum 70 percent academic score (bachelor applicants)',false),
-- Erasmus Mundus
('https://bloompakistan.com/?p=177503','other','Direct application','Apply through the programme website before 15 Jan 2027, 23:59 CET',true),
('https://bloompakistan.com/erasmus-mundus-announces-clmce-scholarship-with-e1400-monthly-stipend/','other','Direct application','Apply through the programme website before the deadline',true),
-- DAAD EPOS Heidelberg
('https://bloompakistan.com/?p=185744','nationality','Eligible developing country','Citizen of an eligible developing country (Pakistan qualifies)',true),
('https://bloompakistan.com/?p=185744','experience','Work experience','Professional work experience (usually expected for DAAD EPOS)',false),
-- Karolinska
('https://bloompakistan.com/?p=193280','other','Two-stage process','Apply to the KI Masters programme first, then for the scholarship (8-24 Feb 2027)',true),
-- CUMT
('https://bloompakistan.com/pakistani-students-can-apply-for-chinas-fully-funded-postgraduate-scholarships-2027/','other','CSC Type B, agency 10290','Apply on the CSC portal as Type B with agency number 10290',true),
-- GKS-G
('https://www.studycountry.com/gks-scholarship/','nationality','Non-Korean','Applicant and parents must not be Korean citizens',true),
('https://www.studycountry.com/gks-scholarship/','language','TOPIK level 3','Reach TOPIK level 3 after the one-year Korean language programme',true),
-- Fulbright
('https://usefp.org/scholarships/fulbright-degree.cfm','nationality','Pakistani','Pakistani citizen residing in Pakistan',true),
('https://usefp.org/scholarships/fulbright-degree.cfm','degree_level','4-year bachelors','Masters: 4-year bachelors. PhD: Masters/MPhil (18 years)',true),
('https://usefp.org/scholarships/fulbright-degree.cfm','field_of_study','All except clinical medicine','Any discipline except clinical medicine',true),
('https://usefp.org/scholarships/fulbright-degree.cfm','document','GRE General Test','GRE General Test (check USEFP for minimum scores)',true),
-- Chevening
('https://www.chevening.org/scholarship/pakistan','nationality','Pakistani','Citizen of Pakistan',true),
('https://www.chevening.org/scholarship/pakistan','experience','2 years','At least 2 years (2,800 hours) of work experience',true),
('https://www.chevening.org/scholarship/pakistan','other','Return home','Commit to return home for at least 2 years after the scholarship',true),
('https://www.chevening.org/scholarship/pakistan','document','UK offer','Unconditional offer from an eligible UK university by 9 July 2027',true),
-- Commonwealth
('https://www.hec.gov.pk/english/HECAnnouncements/Pages/CW-Scholarship.aspx','nationality','Pakistani / AJ&K','Pakistani or AJ&K national',true),
('https://www.hec.gov.pk/english/HECAnnouncements/Pages/CW-Scholarship.aspx','document','HAT-I to HAT-IV','Valid HAT-I, II, III or IV score (HAT for Pakistani university admission not accepted)',true),
('https://www.hec.gov.pk/english/HECAnnouncements/Pages/CW-Scholarship.aspx','other','Two portals','Apply on both the Commonwealth portal and the HEC portal',true),
-- GSoC
('https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html','other','18+','Must be 18 or older at registration',true),
('https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html','other','Student or beginner','Student or beginner to open source (2 years or less)',true),
('https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html','skill','Programming','Some programming experience',true),
('https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html','document','Project proposal','Written project proposal submitted to a mentoring organisation',true),
-- TIIP
('https://gradualin.com/?p=2663','document','2 recommendation letters','Two recommendation letters uploaded by referees before the deadline',true),
('https://gradualin.com/?p=2663','other','Host Mentor List','Your field must appear on the 2027 Host Mentor List',true),
-- UNESCO
('https://bloompakistan.com/pakistani-students-can-apply-for-unesco-internship-2027/','other','20+','Must be at least 20 years old',true),
-- UNICEF
('https://thepakistanconnect.com/unicef-internship-programme-2027/','other','Student or recent graduate','Enrolled undergraduate, graduate or PhD student, or recent graduate',true),
-- UNHCR
('https://bloompakistan.com/unhcr-announces-paid-internships-for-students-and-graduates-worldwide/','other','Student or recent graduate','Undergraduate or graduate student, or recent graduate',true),
-- UN Women
('https://bloompakistan.com/un-women-announces-paid-internship-opportunity-for-pakistani-students/','degree_level','Final-year bachelors','Bachelors students must be in their final year',true),
-- Bayer
('https://www.bayer.com/en/pakistan/career/bayer-pakistan-summer-internship','degree_level','6th semester','Currently studying MBA, BBA, Pharm D, MSc, BSc, CS or ACCA, from 6th semester (2.5 years completed)',true),
('https://www.bayer.com/en/pakistan/career/bayer-pakistan-summer-internship','document','Resume by email','Email resume to pk-recruitment@bayer.com with Summer Internship in the subject',true);

-- Rebuild requirements for these records (keeps re-runs duplicate-free)
delete from public.opportunity_requirements
where opportunity_id in (
  select o.id from public.opportunities o
  where o.source_url in (select distinct source_url from seed_reqs)
);

insert into public.opportunity_requirements (opportunity_id, req_type, req_value, description, is_mandatory)
select o.id, r.req_type, r.req_value, r.description, r.is_mandatory
from seed_reqs r
join public.opportunities o on o.source_url = r.source_url;

drop table seed_reqs;
