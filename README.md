# Koding Tree 2.0

Spring Boot + Thymeleaf website for Koding Tree (green theme, 3D tree, admin console).

## Run it (Eclipse or terminal)
1. Install JDK 17 or newer.
2. Eclipse: File > Import > Maven > Existing Maven Projects > pick this folder. Wait for Maven to finish.
3. Run `KodingTreeApplication.java` as a Java Application (or `mvn spring-boot:run`).
4. Open http://localhost:8080

**No MySQL needed.** The site stores its data (H2 file database) and uploaded photos in `portable-data/`
inside this project. On the first run, data saved earlier in `<your user folder>/KodingTree/` is copied there.

**Moving to another laptop:** run the project once on the laptop that has your students, stop it, then zip
the whole project folder (including `portable-data/`). Keep that zip private: it also holds enquiry details.
Before replacing the project with a new version, copy `portable-data/` across.

To use MySQL instead, edit the `spring.datasource` lines in `application.properties`.

## Admin
- http://localhost:8080/login  (default `admin` / `ChangeMe123!`; change with `ADMIN_USERNAME` / `ADMIN_PASSWORD`)
- **Enquiries**: every "Book my slot" request lands here; mark them NEW / CONTACTED / CLOSED.
- **Courses**: edit course text and syllabus, hide or show a course.
- **Placements**: add, edit or delete placed students, with photo.

### Adding a placed student with photo
1. Log in, open **Placements** in the left menu.
2. Fill in name, role, company, package (for example `8 LPA`), choose a photo (JPG, PNG or WebP, up to 8 MB).
3. Tick **Show on home page** if the student should appear on the Home page too.
4. Click **Add placement**. New students appear first. Use **Edit** to change details or replace the photo, **Delete** to remove.

Photos are resized automatically and saved in the `portable-data/uploads/` folder (change location with `UPLOAD_DIR`).

## Trainers & Staff
Managed from the dashboard: log in and open **Trainers & Staff** in the left menu.
1. Fill in name, role, experience and previous companies (all optional except name), and choose a photo (JPG, PNG or WebP, up to 8 MB).
2. Choose **Show as**: *Trainer* appears in the "Expert Faculty" section on the Home page; *Staff* appears in "Our team" on the About page (only shown when at least one staff member exists).
3. Click **Add to website**. New people are added at the end. Use **Edit** to change details, replace the photo, change the **display order** (smaller number shows first), or untick **Visible on the website** to hide someone without deleting them.

The five original trainers are loaded into the database automatically the first time the app starts, so they can be edited like any other entry.
The founder profile on the About page (Mr. Sandeep) is still written directly in `about.html`.

## Placement highlights strip
The scrolling company names on the Home page are built from the companies of your active placements, so adding a placement with a new company adds it to the strip automatically.

## Logo
`src/main/resources/static/img/logo.png` (also used for the browser-tab icon in `favicon.png`).

## Content notes
Placement figures, trainer experience and marketing claims were taken from the public Koding Tree site and need
the institute's approval before publishing. Ms. Shwetha's role and experience are placeholders: edit them in Admin > Trainers & Staff.

## Logo-style 3D tree
- `static/js/tree3d.js` now draws a tree modelled on the Koding Tree logo: dark twisted trunk, flared roots and a round canopy of broad green leaves. It is used on the home hero, the "Your path" scroll section and in the header of every sub-page (light version).
- Edit the labels at the bottom of `tree3d.js`: `ROOT_LABELS` (below the roots) and `SKILL_LABELS` (on the leaves).
