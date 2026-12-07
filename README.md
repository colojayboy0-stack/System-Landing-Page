# Professional LMS Platform v8.1 (enhanced, free)

HTML + CSS + JavaScript front end, PHP + MySQL back end. Runs on XAMPP.

## What's new in v8.1
- **No subscriptions:** the Pricing section, the monthly/annual toggle and the plan finder are removed. Every course shows **Free**, and enrolling says **Enroll for free**.
- **Learning paths (replaces pricing):** three free career tracks (Software Developer, Business & Leadership, Creative & Marketing).
  - Each one is built automatically from your course catalog by category, with course, lesson and hour totals.
  - A goal picker ("I want to build software / grow in business / design and market") highlights the matching path.
- **New background system** that follows the violet theme:
  - a crown glow at the top and a glowing horizon arc behind the hero
  - soft depth orbs that move as you scroll
  - a fine dot grid and film grain
  - tinted section bands, with a gentle accent glow for each section
  - a fade behind the floating navbar
- The color drift as you scroll now stays violet and indigo, instead of shifting into pink and green.
- **Copy:** the FAQ, nav and footer no longer mention plans.
- **Upgrading from v8:** replace the files. Optionally, run `database/upgrade-free.sql` to set stored prices to 0.

## Fresh install on XAMPP (Windows)
1. Copy this whole folder to `C:\xampp\htdocs\professional-lms`
2. Open the XAMPP Control Panel and start **Apache** and **MySQL**.
3. Open http://localhost/phpmyadmin, click **Import**, choose `database/schema.sql`, then click **Go**.
   This creates the `professional_lms` database, all tables and 8 sample courses.
4. Check `api/inc/config.php`. The XAMPP defaults (user `root`, empty password) already work.
5. Open **http://localhost/professional-lms/**. Don't double-click the .html files, because PHP needs Apache.

## Upgrading from an older version (v4 to v7)
Your users and enrollments are kept. In phpMyAdmin, open the **SQL** tab and run these files in order:
1. `database/upgrade-course-details.sql` (skip if you already ran it for v5)
2. `database/upgrade-v8.sql` (adds lesson progress and course completion)

Then replace all the website files with the ones in this folder.

## Pages
| Page | What it does |
|---|---|
| `index.html` | Landing page: course catalog with detail pop-up, scroll-linked product tour, plan finder, demo request form |
| `register.html`, `login.html`, `reset.html` | Accounts (forgot/reset password included) |
| `dashboard.html` | Learner dashboard: Overview, My learning, Browse courses, Certificates, Settings |
| `learn.html?id=N` | Lesson player: curriculum, mark lessons complete, progress ring |
| `certificate.html?id=N` | Printable certificate (Download / Print PDF) after finishing every lesson |

## Editing courses and lessons
In phpMyAdmin, open `professional_lms`, then the `courses` table.
- In `modules`, put lesson titles separated by `|`. Each title becomes one lesson in the player.
- In `outcomes`, put "What you will learn" points separated by `|`.

## Password reset on XAMPP
XAMPP has no mail server, so reset links are written to `storage/reset-links.log`. Open that file and paste the link into the browser.
For real emails, set `mail_enabled` to true in `config.php` and configure PHP mail or SMTP.

## Security built in
- Passwords are hashed with bcrypt.
- Database queries use PDO prepared statements.
- Forms are protected by a CSRF token and an Origin check.
- Logins are rate-limited (5 failures per 15 minutes).
- Session cookies are secure.
- Reset tokens are single-use and expire.
- The private folders (`api/inc`, `storage`, `database`) are blocked by `.htaccess`.

## Before going live
- Set `'debug' => false` in `api/inc/config.php`, and use a dedicated MySQL user with a password instead of root.
- Use HTTPS.
- Replace the sample content: testimonials, prices, stats, integrations, contact details, course descriptions and lesson text.
- Add your real lesson videos and notes. The lesson player currently shows a placeholder.
- The newsletter box and the Google/Microsoft sign-in buttons are placeholders.

## File map
- `css/style.css` holds the base styles. On top of it:
  - `theme-aurora.css` is the theme.
  - `scroll-fx.css` and `enhance.css` add the landing-page animations.
  - `app.css` styles the dashboard, lesson player and certificate.
  - `auth.css` styles the login and register pages.
- `js/api.js` talks to the PHP back end. Each page has its own script:
  - `script.js`, `scroll-fx.js`, `theme-aurora.js` and `enhance.js` run the landing page.
  - `app-shell.js` and `dashboard.js` run the dashboard.
  - `learn.js` and `certificate.js` run the lesson player and certificate.
  - `auth.js` runs the login, register and reset pages.
- `api/*.php` contains the endpoints and `database/*.sql` the database scripts.
