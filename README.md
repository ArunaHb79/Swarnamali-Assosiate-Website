# Swarnamali Assosiate Website

This project is a responsive static landing page for **Swarnamali Assosiate**, a construction company in Sri Lanka. It is built with vanilla HTML, CSS, and JavaScript and includes local JSON-driven sections for featured projects, testimonials, and gallery content.

## Project files

- `index.html` - Landing-page structure and static section shells
- `styles.css` - Visual system, responsive layout, and animation styling
- `script.js` - Mobile navigation, form handling, JSON loading, and testimonial rotation
- `data/projects.json` - Local project card content
- `data/testimonials.json` - Local testimonial content
- `data/gallery.json` - Local gallery content
- `assets/images/` - Local demo placeholder artwork for hero, project, and gallery sections

## Run locally

The site should be served from a local server so the browser can fetch the bundled JSON files.

Example with the existing PHP task in this workspace:

```bash
php -S localhost:5500 -t .
```

Alternative with Python:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

## What changed

- Reworked the page into a fuller landing experience with hero, services, process, project, gallery, testimonial, and contact sections.
- Added animated reveal behavior and rotating testimonial cards.
- Switched projects, testimonials, and gallery items to local JSON files rendered in the browser.
- Preserved and improved the mobile menu and contact form interaction.
- Added local demo image placeholders so the project remains fully static and self-contained.

## Notes

- Contact details, project entries, and testimonials are demo content and should be replaced with approved company information.
- The images in `assets/images/` are local placeholders intended to stand in for future stock photography or real project imagery.
