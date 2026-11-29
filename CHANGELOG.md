# Changelog

All notable changes to MentorBridge. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/).

## [Unreleased]

## [0.4.0] - 2026-11-29

### Added
- Match score: suggestions pass filters first (the mentor has room, online or in person fits, same region for in person, a shared language) and get a score from 0 to 100 for sector (30), niche (15, half for a related niche), skills (15), shared topics with synonyms (15), shared free time (15) and how soon the internship starts (10). The weights are starting guesses. Migration 0015 adds sector, soft or hard skills, free time, meeting format, region, languages and, for mentors, how many students at the same time (default 2).
- Niches for ICT, healthcare and engineering (for example backend, nursing, mechanical) in the profiles and the score. Migration 0016.
- Students choose their mentor: the Matching page shows their top 3 mentors with photo, niches, score and reasons. The mentor accepts or declines; a match is active once both have accepted. Mentors can switch off being suggested. Every match keeps the score and reasons it was made with.
- Admin "Match quality" tab: matches grouped by score, with declines, sessions held, average rating and no-shows per group, to check and adjust the weights.
- Learn in the platform: a page per focus sector (ICT, healthcare, engineering) with niches, internship and learning tips, learning links (such as LeetCode for ICT) filtered by niche, and step-by-step guides you can tick off. A Guides page with the mentor guide and a walkthrough per role.
- A short first-time tour per role, which can be started again from Learn and Guides.
- Public sector pages on mentorbridge.nl: `/ict/`, `/healthcare/` and `/engineering/` (and in Dutch), linked from a new front page section and the footer.
- Waiting list answers (sector, skills, free time, hours) start the profile when that person creates an account. The admin Waiting list tab shows who already has an account and can show only people without one.
- Dashboard for students and mentors: alerts for match requests, a "Getting started" checklist, a card for their sector under Learn, and for mentors how many students they have out of their maximum.
- Profile: a completeness meter. On the welcome screen the optional questions fold into "Improve your matches", so sign-up stays short.
- Internship leads: mentors can send a lead straight into the conversation with their student. Each person can search 30 times an hour, to protect the Adzuna quota.
- Admin: supply and demand per sector and niche (students still looking against mentors with room), CSV export of matches with score and who proposed them, "waiting for" notes on proposed matches, and requests waiting more than 5 days under "needs attention".
- A "page not found" page, a crash screen with a reload button (for example after a new version goes live), a "Skip to content" link, and focus moves to the new page after navigation.
- Security headers on every API answer (no sniffing, no framing, no caching of personal data).
- `docs/matching.md` explains the filters, the score, who decides and how to tune the weights.
- A fresher look for the platform: page transitions, cards that rise in and lift on hover, shimmering loading placeholders, an animated menu line, a score meter and a new dashboard header. Nothing moves with "reduce motion" on.
- Internship leads for mentors and admins (`/internships`): recent internships in the Netherlands or Belgium by sector keywords and place, from the Adzuna job search API. Keywords per sector can be changed per search. Needs `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` on the server. Not shown to students: MentorBridge is not a job board.
- Messages works like a messenger: every group of messages shows the sender's photo, name and role (Student, Mentor, MentorBridge team); pictures (pick, paste or drag in; tap to enlarge); replies with a quote; emoji reactions; edit or delete your own message within an hour; "Sent" and "Seen"; "online now" and "typing…"; a "New messages" divider; older messages load as you scroll up, with "Jump to latest"; search in a conversation; clickable links; unread count in the browser tab; optional desktop notifications. Migration 0013.
- Report a message or a person from the conversation. The database stores a copy of the reported message. Admins get a Reports tab (resolve, team note, delete the message, stop the match, delete the account) and can delete any message.
- Session reviews: after a session, the student and the mentor each say whether it took place, rate it 1 to 5 and say what went well and what could be better. Both of them and the team can read the reviews. Admin overview shows the number, average and no-shows. Migration 0014.
- Company view on the platform: interns who shared their progress, their mentor, sessions held and planned, plan progress, the internship brief, and a message form to the team (for example about letting their own staff mentor).
- Students can share their progress with the company in their match, and stop sharing, on the Matching page. Until now there was no way to give this consent, so companies never saw anything.
- Admin dashboard (Dashboard for admins) with tabs: Overview (key numbers, what needs attention, sign-ups against the targets, sources, recent activity, upcoming sessions), Users (search, change role, confirm email, see answers, delete), Matches (create, suggestions by shared topics, change status or company, delete), Waiting list (filter, CSV export, remove) and Contact.
- "View as": admins can see the platform exactly as any student, mentor or company sees it. Changes are made by the admin's own account; messages are posted as "MentorBridge team".
- Admins can use Schedule and Messages for every match (migration 0012). Messages from the team are labelled "MentorBridge team".
- The landing form creates a MentorBridge account (first name, surname, email, password; company name for companies) and logs the person in on the platform, where they answer the profile questions. `POST /api/signup` creates the account without sending an email.
- Platform sign-up in fewer steps: choose student, mentor or company first, then first name, surname, email and password (with a show button). Landing links can preselect the role with `/login?role=mentor`. A "Back to the homepage" link on the login page.
- After sign-up a clear "Check your inbox" screen with a resend button, and new accounts go straight to a short welcome version of the profile questions. The dashboard shows "Finish your profile" until the main question is answered.
- MentorBridge email templates for confirming an account, resetting a password and changing an email (`supabase/templates/`). Their links go to the platform's own `/auth/confirm` page instead of the Supabase address. Setup in the README.
- The platform runs on mentorbridge.nl: log in at https://mentorbridge.nl/login instead of the `.vercel.app` address. The landing project forwards the app's paths to the client project (`landing/vercel.json`), and the app's files moved to `/app-assets/` so they don't clash with the landing's.
- One account per email: signing up again with a registered email says so (also when email confirmation is on, where Supabase otherwise pretends to succeed). Migration 0011 adds a case-insensitive unique email on profiles and keeps it in step with email changes.
- `npm run users` lists accounts; `npm run users -- delete <email>` and `npm run users -- make-admin <email>` delete an account (including its photo) or turn it into an admin. Needs the service-role key in `server/.env`.
- Keyword matching only uses accounts that are currently students or mentors.
- `<lastmod>` per page in the sitemap, taken from git history (left out when history isn't available).
- Waiting list with one page per segment: `/students/`, `/mentors/`, `/companies/`, plus a front page that sends visitors to the right one. All in English and Dutch.
- Waiting list fields per segment: name and sector for everyone (sector optional for mentors); age range, hours per month and availability for mentors; soft or hard skills and availability for students; role, size and how they'd use it for organizations.
- Consent checkbox on the form and a privacy statement at `/privacy/`, which also explains GoatCounter and the Google Analytics cookies (only after Accept).
- Every sign-up stores its UTM tags, referring site (host name only) and first page. Guide for tagging links in `docs/utm.md`.
- GoatCounter events per segment: `form-start-<segment>` and `signup-<segment>`.
- Mentor page aimed at "what to do after retirement"; organization page about keeping know-how when staff retire, internal use and white label on request.
- `npm run pilot-requests` shows the new fields and sign-ups per source.
- For search engines and link previews: absolute canonical and hreflang links, Open Graph and Twitter tags per page and language, structured data (Organization and WebSite) on the front page, `robots.txt`, and a sitemap generated from the page list.
- The `.vercel.app` addresses of the landing page redirect to https://mentorbridge.nl (301).
- Image slots for the front page cards and the mentor and organization heroes, filled from `docs/images-src/` with `npm run images -w landing` (uses sharp). Until a slot has its own image it shows a team photo or a placeholder. See `docs/images.md`.
- The mentor and companies pages have a 3-step photo slideshow, like the student page (Pexels photos).
- Photos on the three front page cards: a student, a mentor and a company (stock photos, sources in `docs/images.md`).
- New front page hero photo (two professionals at a table) and a sunset photo under "How MentorBridge works" (image slots `home-hero` and `how-it-works`).
- More movement on the landing site: the hero text and photo arrive one after another with a warm glow behind the photo, the underline draws itself, blocks fade up as they scroll into view, group cards lift with a light that follows the mouse, a gold line joins the "How it works" steps, the dark sections have a slow glow and the main buttons a light sweep. With "reduce motion" on, nothing moves.
- Link preview images in English and Dutch (`npm run og -w landing`), rendered from an HTML template.
- Photos load as WebP in three sizes, with the first photo on each page loaded first.
- The header and footer logo is a 112 px version (8 KB instead of 293 KB), with proper 32 px and 180 px favicons.

### Changed
- mentorbridge.nl forwards `/learn` (and its pages) and `/internships` to the platform, like the other app pages (`landing/vercel.json`). Without this they would give a 404 on the live site.
- Automatic matching after saving a profile is gone. Before, every shared topic created an active match, so a student could get several mentors and a mentor any number of students. Now students choose from their suggestions, and the team can still match by hand.
- Privacy fix (migration 0014): companies could read the profiles of the student and mentor in their matches without the student's consent. They now need the same consent as for the match.
- The privacy statement covers pictures, editing and deleting messages, reports, session reviews, online and typing status, and what a company sees.
- Account creation no longer sends a confirmation email, which avoids Supabase's limit of a few emails an hour ("too many attempts"). Email addresses are therefore not verified; turn verification back on after setting up custom SMTP.
- Links to a section with a form (Find a mentor, Sign up free, Contact) scroll to the form itself instead of the section heading.
- The header's "Sign up free" on the front page and privacy page opens account creation directly.
- The privacy statement covers accounts, matches and messages, including that the team can read and write in conversations.
- Text on dark red (own chat messages, unread badges, the selected calendar day) is light again: the colour it used was never defined, so it showed dark text on dark red (1.7:1).
- The call to action is no longer "Join the waiting list": "Sign up free" in the header, "Find a mentor" for students, "Become a mentor" for mentors and "Sign up your company" for companies. The header button now sits left of "Log in". The form itself still explains that people join the waiting list.
- Profile questions: matching questions first, photo and introduction last as optional, "(optional)" on fields that aren't needed. Mentors pick topics from the same list students choose from, instead of typing keywords, so matches don't depend on spelling, and choose their time per month from a list.
- Error messages in the platform are plain sentences; technical database or Supabase messages are never shown.
- Two Dutch page descriptions were shortened to stay under 160 characters, and the last untranslated texts on the mentor page now have Dutch versions.
- MentorBridge is free for everybody during the first version; the "organizations pay" copy is gone.
- Mentors are described as experienced professionals with some free time next to their job (part-time and freelance too), not retirees. The mentor page targets "become a mentor next to your job".
- The same email can sign up only once per segment (migration 0006 removes earlier duplicates, keeping the oldest).
- Shared page parts (head, header, footer, form, contact) live in `landing/partials/`.
- Copy review for consistency: the front page headline says what MentorBridge is ("Experienced mentors for student interns."); the student page says find and prepare in its intro, like its title, and "Free for students"; the companies page points match its three options.
- The student follow-up has three questions; "What would help you most?" is gone because the form already asks what students want help with.
- Migration 0007: mentor age ranges for all working ages (under 30 to 60 or older) and a "A mentor for our interns" option for companies.
- The third group is called "companies" instead of "organizations" ("bedrijven" in Dutch): menu, cards, the companies page, the form and the API messages.
- The header button says "Join the waiting list", and "Sign up" on phones so it doesn't cover the logo.
- Beige design: cream page, header, footer and cards instead of white and dark bands. Dark sections are now red boxes on the beige page (the waiting list box in a darker red), with red buttons and accents, and gold for small labels and numbers inside the boxes. The app preview on the student page keeps the platform's own colours.
- Field and choice borders are darker, so they reach 3:1 contrast (WCAG 1.4.11).
- Page titles of at most 60 characters and descriptions of 140-160, built around what people search for. Section headings say what the section is about, for example "Questions and answers".
- The platform app asks search engines not to index it.
- Headings and the MentorBridge wordmark (header, footer, link previews) use Fraunces, a serif; body text and buttons stay Barlow. Both fonts are self-hosted, so the pages make no requests to Google. Anton, which wasn't used, is gone.

## [0.3.4] - 2026-11-06

### Removed
- The mentor survey line under the hero button.

## [0.3.3] - 2026-11-06

### Added
- Social proof under the hero button: "36 of the 38 professionals we asked would consider mentoring a student." (mentor survey, October 2026).

### Changed
- The three hero points each have their own dot, so they wrap cleanly on small screens.

## [0.3.2] - 2026-11-06

### Fixed
- The API accepts several landing page URLs in `LANDING_ORIGIN` (and client URLs in `CLIENT_ORIGIN`), separated by commas, so the forms work on every address Vercel gives the landing page.

## [0.3.1] - 2026-11-06

### Changed
- Shorter hero text: "A professional from your field helps you land your internship."
- Shorter B headline in the A/B test: "Find your internship with a mentor."

### Fixed
- The landing page now lists its own build tools (Vite, Tailwind), so it builds on its own.
- Landing page and main README match the current setup (migrations 0001 to 0005, analytics, A/B test).

### Removed
- Unused Dutch translations.

## [0.3.0] - 2026-11-05

### Landing page
- Hero slideshow uses the team's own photos: you sign up, your mentor helps you in, you start your internship.
- Benefits rewritten as a finished story: a better chance of landing your internship.
- Footer links to LinkedIn.
- Cleaner, calmer design: decorative shapes, labels, scroll animations, repeated numbers and the research section removed.
- Captions on the slideshow have a stronger dark fade, so the text is easier to read.

### Platform app
- Reset a forgotten password by email, and change your password on the account page.
- Clearer login errors, and a button to resend the confirmation email.
- Accessibility: main landmark on the login and reset pages; the log in / create account switch uses toggle buttons.

### Removed
- The old survey page in the repository root.
- Unused dependencies and CSS.

## [0.2.1] - 2026-11-05

### Changed

- Footer links to Instagram (@mentorbridgenl); placeholder LinkedIn and TikTok links removed.

## [0.2.0] - 2026-11-05

### Landing page
- New hero: "Find your match." with a three-slide illustrated slideshow (sign up, match, meet), 4 seconds per slide, with pause and dots.
- Dutch version at /nl/ with an EN | NL switch that remembers the visitor's choice.
- A/B test of the hero headline; every sign-up stores the variant it saw.
- "Without a mentor" vs "With MentorBridge" section, team section, contact form, shorter texts.
- New arch logo, deep wine colours, dark header with a log in button, section highlighting and a phone menu.
- Google Analytics 4 and Tag Manager, loaded only after cookie consent; sign-ups are sent as sign_up events.
- Contact email removed from the page; questions go through the contact form.

### Platform app
- New logo, simple dashboard and account page with log out.

### API and database
- POST /api/contact for the contact form.
- Sign-ups store the A/B variant.
- Migration 0005: variant column and contact_messages table.

## [0.1.1] - 2026-11-03

### Fixed

- Vercel builds of the landing page and platform app: install dependencies from the repository root, so build tools like Vite are available in the monorepo.

## [0.1.0] - 2026-11-03

First release: the validation landing page for students, the API that stores sign-ups, and the foundation of the platform app.

### Landing page

- One-page site aimed at students looking for an internship, with student sign-up as the main goal.
- Sign-up form for students, mentors and organizations (organization = free pilot request).
- Four optional follow-up questions for students after signing up: internship place, applications sent, help wanted, when they need one.
- Hero illustration of how the service works, problem figure, what your mentor helps with, how it works, platform preview, research-based social proof, FAQ and footer with contact email.
- MentorBridge logo and app icon, colours matched to the logo, light and accessible design (WCAG AA contrast, keyboard navigation, reduced motion).
- Visitor counting with GoatCounter (code still to be filled in).

### API

- `POST /api/pilot-requests` with validation, honeypot spam protection and no tracking data.
- `PATCH /api/pilot-requests/:id/answers` for the follow-up answers, once per sign-up and within an hour.
- CORS limited to the platform app and landing page in production.
- `npm run pilot-requests` lists sign-ups, totals per role and answer counts.
- Auth routes (`/api/me`) and admin matching (`/api/admin`) for the platform app.

### Platform app

- Login and sign-up with Supabase Auth, roles for students, organizations and mentors.
- Dashboard, intake profile per role and an admin page for manual matching.

### Database

- Migrations 0001 to 0004: profiles, intake, matches, consent, plan, sessions, messages, feedback, pilot requests and student answers, all with row level security.

### Development and deployment

- Dockerfiles for the API, platform app and landing page, and a compose file for the whole stack.
- Vercel configuration for all three parts.
- Supabase CLI config, local seed data and `db:*` scripts.
- `npm run setup` and `npm run doctor` for checking a setup.
- GitHub Actions CI: lint, tests, builds and Docker images.

### Not yet included

- Screens for the preparation plan, sessions, messages, consent and feedback (the database tables and access rules exist).
- Social media links and the GoatCounter code on the landing page.

[0.2.1]: https://github.com/samuelrooke/MentorBridge/releases/tag/v0.2.1
[0.2.0]: https://github.com/samuelrooke/MentorBridge/releases/tag/v0.2.0
[0.1.1]: https://github.com/samuelrooke/MentorBridge/releases/tag/v0.1.1
[0.1.0]: https://github.com/samuelrooke/MentorBridge/releases/tag/v0.1.0
