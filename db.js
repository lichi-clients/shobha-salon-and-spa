// SQLite database: schema + first-run seed data for Shobha Salon & Spa — Pharmacy College Square, Kesaba Nagar, Puri.
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

// Vercel's filesystem is read-only except /tmp (and /tmp is wiped between instances).
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/shobha-data' : path.join(__dirname, 'data'));
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'shobha.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, category TEXT DEFAULT '', icon TEXT DEFAULT 'sparkle',
  summary TEXT DEFAULT '', description TEXT DEFAULT '', points TEXT DEFAULT '', price TEXT DEFAULT '', duration TEXT DEFAULT '',
  image TEXT DEFAULT '', is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, badge TEXT DEFAULT '', duration TEXT DEFAULT '',
  schedule TEXT DEFAULT '', summary TEXT DEFAULT '', description TEXT DEFAULT '', syllabus TEXT DEFAULT '', plan TEXT DEFAULT '',
  best_for TEXT DEFAULT '', fee TEXT DEFAULT '', certificate TEXT DEFAULT '', image TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS offers (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, badge TEXT DEFAULT '', price TEXT DEFAULT '', old_price TEXT DEFAULT '',
  details TEXT DEFAULT '', valid_till TEXT DEFAULT '', image TEXT DEFAULT '', active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS team (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, role TEXT DEFAULT '', bio TEXT DEFAULT '', specialties TEXT DEFAULT '',
  photo TEXT DEFAULT '', bookable INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY, image TEXT NOT NULL DEFAULT '', caption TEXT DEFAULT '', category TEXT DEFAULT 'Salon',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reels (
  id INTEGER PRIMARY KEY, title TEXT DEFAULT '', video TEXT NOT NULL DEFAULT '', poster TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, rating INTEGER DEFAULT 5, text TEXT NOT NULL, tag TEXT DEFAULT '', active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY, kind TEXT DEFAULT 'appointment', source TEXT DEFAULT 'website',
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT DEFAULT '',
  service TEXT DEFAULT '', course TEXT DEFAULT '', appt_date TEXT DEFAULT '', appt_time TEXT DEFAULT '',
  artist_pref TEXT DEFAULT '', people TEXT DEFAULT '', location TEXT DEFAULT '', address TEXT DEFAULT '', message TEXT DEFAULT '',
  status TEXT DEFAULT 'new', price_quoted TEXT DEFAULT '', advance TEXT DEFAULT '',
  artist_id INTEGER REFERENCES team(id) ON DELETE SET NULL, notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS appt_date_idx ON appointments (appt_date, appt_time);
`);

const DEFAULT_SETTINGS = {
  business_name: 'Shobha Salon & Spa',
  tagline: 'Salon & Spa at Pharmacy College Square, Kesaba Nagar, Puri',
  slogan: 'Hair, Skin & Spa Care in Puri',
  ladies_note: '4.9 ★ on Google · 13 reviews',
  hero_title: 'Beauty with care. Every visit a retreat.',
  hero_subtitle: 'Haircuts, hair spa, clean-ups and facials, threading, waxing and relaxing body spa — with gentle, skin-friendly products and a warm, personal welcome. At Pharmacy College Square, Kesaba Nagar, Puri.',
  hero_image: '',
  hero_image2: '',
  hero_image3: '',
  about_title: 'A calm, caring salon and spa in Puri',
  about_text: 'Shobha Salon & Spa is a friendly salon and spa at IMT, Pharmacy College Square, Kesaba Nagar, Puri — run by Sobhangini Mahapatra.\n\nClients come back for the warm welcome, the careful, detailed work and the gentle, skin-friendly products. Whether it is a quick threading, a clean-up before a function, a new haircut or a relaxing spa session, we take our time, keep everything clean and hygienic, and make sure you leave feeling relaxed and happy with the result.',
  phone: '+91 88951 40899',
  phone2: '',
  whatsapp: '918895140899',
  email: '',
  address: 'IMT, Pharmacy College Square, Kesaba Nagar, Puri, Odisha 752002',
  hours: '',
  map_link: 'https://www.google.com/maps/search/?api=1&query=Shobha+Salon+and+Spa+Kesaba+Nagar+Puri',
  map_embed: 'Shobha Salon and Spa, Pharmacy College Square, Kesaba Nagar, Puri, Odisha',
  google_rating: '4.9',
  google_reviews: '13',
  instagram: '',
  facebook: '',
  youtube: '',
  announcement: 'Clean-ups, facials & hair spa — book your relaxing visit in Puri',
  open_time: '10:00',
  close_time: '20:00',
  slot_minutes: '30',
  slot_capacity: '1',
  closed_days: '',
  home_service: '1',
};

function seed() {
  const ins = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ins.run(k, v);

  if (!db.prepare('SELECT 1 FROM users').get()) {
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
      .run(process.env.ADMIN_USER || 'admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'shobha@123', 10));
  }
  if (db.prepare('SELECT COUNT(*) c FROM services').get().c) return;

  // Services from the Google review tags (haircut, clean up, relaxing experience), the reviews themselves
  // (eyebrows, threading, skin-friendly products) and the "Salon & Spa" name. No photos were provided, so every
  // service uses an icon until the salon uploads its own pictures. Prices are left empty until the client confirms them.
  const services = [
    ['Haircut & Styling', 'Hair', 'scissors', 'A careful, detailed cut that suits your face and your routine.',
      'We listen first — the length you want, your hair type and your face shape — then cut slowly and carefully, and finish with a blow-dry. Ladies, kids and mothers are all welcome.',
      'Trims, layers and step cuts\nKids haircuts\nBlow-dry and styling\nStyling advice', 1],
    ['Hair Spa & Treatments', 'Hair', 'drop', 'Deep nourishment and a soothing scalp massage.',
      'A relaxing hair spa that deeply conditions dry, damaged or frizzy hair, with a soothing head and scalp massage — plus care for hair fall and dandruff.',
      'Hair spa for your hair type\nHair fall and dandruff care\nHead and scalp massage\nSoft, shiny finish', 1],
    ['Hair Colour & Smoothing', 'Hair', 'comb', 'Colour, root touch-up and smoothing.',
      'Cover greys or refresh your shade with global colour and root touch-up, or get soft, frizz-free hair with smoothing.',
      'Global colour and root touch-up\nHighlights\nSmoothing\nColour-care advice', 0],
    ['Clean-ups & Facials', 'Skin & Face', 'leaf', 'Fresh, glowing skin with gentle, skin-friendly products.',
      'Clean-ups and facials chosen for your skin type, with gentle, skin-friendly products — for a fresh glow before a function, or as regular, relaxing skin care.',
      'Clean-ups for every skin type\nGlow and hydrating facials\nGentle, skin-friendly products\nPre-bridal skin care', 1],
    ['Threading & Waxing', 'Skin & Face', 'brow', 'Neat brows and smooth, clean skin.',
      'Precise eyebrow and face threading, and clean, hygienic waxing for arms, legs and more.',
      'Eyebrow shaping\nUpper lip and face threading\nArms, legs and full-body waxing\nClean and hygienic', 1],
    ['Bleach & De-tan', 'Skin & Face', 'flower', 'Brighter, even-toned skin.',
      'Bleach and de-tan treatments for face, neck, arms and back to remove tan and brighten your skin.',
      'Face and neck bleach\nDe-tan packs\nArms and back\nGentle on skin', 0],
    ['Body Spa & Relaxing Massage', 'Spa & Body', 'heart', 'Unwind with a calm, relaxing spa session.',
      'Take an hour for yourself. A relaxing massage and body care session in a calm, clean space — clients say every visit feels like a retreat, not a routine.',
      'Relaxing massage\nBody polishing and scrub\nHead, neck and shoulder massage\nCalm, private space', 1],
    ['Manicure & Pedicure', 'Spa & Body', 'nail', 'Soft hands, happy feet.',
      'Relaxing manicures and pedicures with soaking, scrubbing, massage, nail shaping and polish.',
      'Classic manicure\nSpa pedicure\nNail shaping and polish', 1],
    ['Bridal Makeup', 'Makeup', 'crown', 'Your wedding-day look, with skin prep and hairstyle.',
      'Your wedding look, planned with you — skin prep, a long-lasting base, eyes and lips to match your outfit and jewellery, and a bridal hairstyle and dupatta setting.',
      'Look discussion before the wedding\nPre-bridal clean-ups and facials\nBridal hairstyle and dupatta setting\nAt the salon or at your home / venue', 1],
    ['Party Makeup & Hairdo', 'Makeup', 'sparkle', 'Pretty looks for engagements, receptions and functions.',
      'Engagements, receptions, family functions and festivals — a makeup look and hairstyle that suit the occasion and your outfit, with saree draping if you need it.',
      'Engagement and reception looks\nParty and function makeup\nHairstyle and saree draping\nMakeup for family members', 1],
  ];
  const sIns = db.prepare('INSERT INTO services (title, slug, category, icon, summary, description, points, image, is_featured, sort) VALUES (?,?,?,?,?,?,?,?,?,?)');
  services.forEach((s, i) => sIns.run(s[0], slugify(s[0]), s[1], s[2], s[3], s[4], s[5], '', s[6], i));

  db.prepare('INSERT INTO team (name, role, bio, specialties, photo, bookable, sort) VALUES (?,?,?,?,?,?,?)').run(
    'Sobhangini Mahapatra', 'Owner & beautician',
    'Sobhangini runs the salon and looks after every client herself. Clients describe her as very friendly, skilled and calm — and say her warm welcome makes every visit feel like a retreat.',
    'Haircuts & hair spa\nClean-ups & facials\nThreading & waxing\nBody spa & relaxing care', '', 0, 0);

  // Genuine Google reviews, copied from the screenshots the client provided (4.9 ★ from 13 reviews).
  // Reviews with only a star rating and no text are not added. Text is as written (only spelling/capitalisation tidied). The one cut off by Google ends with "…".
  const rev = db.prepare('INSERT INTO reviews (name, rating, text, tag, sort) VALUES (?,?,?,?,?)');
  [
    ['Rhema Nayak', 5, 'The way she welcomes her customers — with such grace and genuine warmth — makes every visit feel like a retreat, not just a routine. Her hospitality isn’t just good, it’s soulful. And the products she uses? So gentle, so skin-friendly… it’s like my skin finally found its comfort zone. Thank you so much Diii ❤️ for treating beauty like a form of care, not just a service.', 'Spa & skin'],
    ['Sasmita Jalli', 5, 'Recently visited this parlor and had a wonderful experience. She is very friendly, skilled, and made me feel comfortable throughout the service. The hygiene and cleanliness were well maintained, which I really appreciate. The service quality was excellent, and the results met my expectations. Overall, it was a relaxing and satisfying experience. I would highly recommend this parlor to others.', 'Salon'],
    ['Soumya Mohapatra', 5, 'This was a really very nice experience. Both the behaviour and service is too good. I took my mom for her haircut and the haircut is really very nice …', 'Haircut'],
    ['Manasi Rani Khatua', 5, 'Eyebrows, clean up — very satisfying.', 'Clean-up'],
    ['Sneha Choudhury', 5, 'Clean up and threading is excellent.', 'Clean-up'],
  ].forEach((r, i) => rev.run(r[0], r[1], r[2], r[3], i));
}

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim()
    .replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
}
function uniqueSlug(table, base, excludeId) {
  let slug = slugify(base), n = 1;
  const q = db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`);
  while (q.get(slug, excludeId || 0)) slug = `${slugify(base)}-${++n}`;
  return slug;
}
function getSettings() {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = r.value;
  return out;
}

seed();
module.exports = { db, getSettings, slugify, uniqueSlug, DEFAULT_SETTINGS };
