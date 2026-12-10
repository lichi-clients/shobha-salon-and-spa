# Shobha Salon & Spa — Puri — website + admin panel

Salon and spa at IMT, Pharmacy College Square, Kesaba Nagar, Puri, Odisha 752002 (owner: Sobhangini Mahapatra).
Node 20 · Express 5 · SQLite (better-sqlite3) · EJS templates. No build step.

## Run locally

```bash
npm install
npm start            # http://localhost:3000   admin: http://localhost:3000/admin
```

Default admin login: **admin / shobha@123** — change it after the first login (Admin → Change password),
or set `ADMIN_USER` / `ADMIN_PASSWORD` before the first start.
Data lives in `data/shobha.db` (set `DATA_DIR` to move it). Uploaded photos and videos go to `public/uploads/`.

## What's included

**Website**
- Home page:
  - Deep spa-green, terracotta and gold hero. No photos were supplied, so it shows a "spa menu" card with the logo and
    top services; once a hero photo is uploaded (Admin → Website content), the photo collage appears instead.
  - Google rating card (4.9 from 13 reviews).
  - "Book in a minute" bar, service groups and most-booked services.
  - Meet the owner, gallery, Google reviews, visit us with a map, and a call-to-action banner.
- Services & Prices: 10 services in 4 groups (Hair, Skin & Face, Spa & Body, Makeup), each with its own page.
- About page and offers page.
- Gallery: hidden from the menu, footer and sitemap until the first photo or video is added in the admin.
- Academy: hidden from the menu, footer and sitemap until a course is added in the admin.
- Book an Appointment:
  - Live free time slots (1 client per slot, 10 AM–8 PM, changeable in the admin).
  - At the salon or at home / venue.
  - General questions.
  - Spam trap and rate limit.
- WhatsApp and call buttons everywhere, plus a sticky bottom bar on mobile.
- SEO: page titles and descriptions, BeautySalon structured data, sitemap.xml and robots.txt.

**Admin panel (`/admin`)**
- Dashboard: today, tomorrow, new requests and the status pipeline.
- Appointments:
  - Filters, day diary, search, CSV export and adding phone bookings.
  - Clash warnings when a slot is double-booked.
  - Status, price, advance, assigned artist and private notes.
  - One-tap WhatsApp messages: reply, confirmation and reminder.
- Edit everything on the site: services and prices, offers, team, gallery, videos, reviews, courses,
  and website content (phone, address, hours, booking times, hero text and photos, about text, rating, social links, announcement).

## To confirm with the client

1. **Logo.** The round green-and-gold "S" logo is a placeholder. Ask for their logo file, if they have one.
2. **Photos.** No photos were supplied. Ask for photos of the salon (inside and front), the spa room, their work
   (haircuts, clean-ups, makeup) and of Sobhangini, plus permission from any clients shown. Upload a hero photo in
   Admin → Website content and photos in Admin → Gallery; the Gallery page then appears automatically.
3. **Prices** for every service. All show "Ask for price" now.
4. **Service list.** Built from the Google review tags (haircut, clean up, relaxing experience), the reviews (eyebrows,
   threading, skin-friendly products) and the "Salon & Spa" name. Confirm the spa services (body massage, body polishing),
   bridal / party makeup and hair colour / smoothing, and add anything missing.
5. **Opening hours and weekly holiday.** The listing on mybusinessworld.in shows a generic template (Mon–Fri 9–6, Sat 10–4,
   Sun closed) that may not be real. Booking defaults to 10 AM–8 PM every day, 1 client per slot.
6. **WhatsApp number.** The site uses 88951 40899 for both calls and WhatsApp. Confirm WhatsApp is on that number.
7. **Ladies only?** All reviewers praise "her" and the service, and the site does not say ladies-only. Confirm whether men are served.
8. **Home / venue makeup** is offered on the booking form. Confirm or switch it off (Admin → Website content).
9. **Instagram.** The lead only had a generic Instagram "popular" page, and the Zenoti link (shobha.zenoti.com) belongs to an
   unrelated US salon brand (Washington, DC). Neither is used. Add their own Instagram / Facebook in Admin → Website content.
10. **Map pin.** The lead's Google link is a search result, so the site uses a Google Maps search for
    "Shobha Salon and Spa Kesaba Nagar Puri". Replace it with the salon's own Maps share link.
11. **Reviews.** 5 genuine Google reviews are shown (4.9 from 13). One was cut off by Google and ends with "…".
    Star-only reviews and a 4★ review mentioning a too-short haircut were left out; add or remove reviews in Admin → Reviews.

## Deploying on Vercel

Set the environment variables `SESSION_SECRET` (a long random string), `ADMIN_PASSWORD` and `NODE_ENV=production`.

**Note:** Vercel's file system is temporary. Appointments, admin edits and uploads are stored in `/tmp` and **will be lost**
when the server restarts. For real use, host it on a VPS or Render/Railway with a persistent disk, or move the
database to a hosted service (e.g. Turso) and uploads to cloud storage.
