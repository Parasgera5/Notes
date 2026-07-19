# Campus Notes & PYQs — MERN Project

A full-stack notes-sharing platform where students upload notes and previous
year question papers (PYQs), an admin approves them before they go public,
and everyone can search/filter by subject, type, course, semester, or year.

## Stack
- **M**ongoDB (Mongoose) — users, materials
- **E**xpress + Node — REST API, JWT auth
- **R**eact (Vite) — frontend
- **N** — Cloudinary for PDF storage (see "Why Cloudinary" below)

## Folder structure
```
notes-app/
  backend/     Express API
  frontend/    React (Vite) app
```

## 1. Backend setup
```bash
cd backend
npm install
cp .env.example .env   # then fill in your real values
npm run dev             # starts on http://localhost:5000
```

You need:
- A MongoDB connection string (local `mongod`, or free MongoDB Atlas cluster)
- A free **Cloudinary** account → cloud name, API key, API secret (dashboard.cloudinary.com)
- Any random long string for `JWT_SECRET`

### Making yourself an admin
There's no public "become admin" button (by design). After registering
normally through the app, open the `users` collection in MongoDB (Compass,
Atlas UI, or `mongosh`) and change that user's `role` field from `"student"`
to `"admin"`. Log out and log back in — you'll now see the "Review queue" link.

## 2. Frontend setup
```bash
cd frontend
npm install
npm run dev              # starts on http://localhost:5173
```

If your backend runs somewhere other than `http://localhost:5000/api`,
create a `.env` in `frontend/` with:
```
VITE_API_URL=https://your-backend-url/api
```

## How the approval workflow works
1. A logged-in student fills the Upload form and attaches a PDF.
2. The PDF is streamed straight to Cloudinary (never saved to your server
   disk), and a `Material` document is saved with `status: "pending"`.
3. The material is invisible on the public Browse page until an admin acts on it.
4. An admin logs in, opens **Review queue** (`/admin`), previews the PDF,
   and clicks Approve or Reject (with a reason).
5. Approved materials immediately appear in search/browse for everyone.
   Students can check the status of their own uploads under **My uploads**.

## Search
The Browse page (`/`) lets you filter by:
- free-text keyword (`q` → MongoDB text index on title/subject/course)
- subject (partial match, case-insensitive)
- type (`notes` vs `pyq`)
- course, semester, year (add these as query params / extra filter fields anytime)

## Why Cloudinary for the PDFs?
Storing files inside MongoDB itself is a bad fit here — documents have a
16MB cap and the database isn't built to stream binary files efficiently.
So the PDF bytes never touch MongoDB: only the Cloudinary URL + `public_id`
are stored on the `Material` document, and the actual file lives on
Cloudinary's CDN.

Cloudinary was picked over S3/Firebase because:
- Free tier is generous enough for a student project
- `multer` (memory storage) → `cloudinary.uploader.upload_stream` is a
  ~15-line integration, no bucket policies/IAM to configure
- You get back a ready-to-use CDN URL immediately, which is what gets
  saved in Mongo and used for both preview (admin) and download (students)

If you outgrow the free tier or want more control, swapping this for
AWS S3 later only means changing `config/cloudinary.js` and the
`streamUpload` helper in `materialController.js` — the rest of the app
(routes, models, frontend) doesn't need to change.

## Suggested next steps
- Add pagination to `/api/materials` once the dataset grows
- Add a "report" button so students can flag bad approved uploads
- Add email notification to students when their upload is approved/rejected
- Add rate-limiting on `/api/materials/upload` to prevent spam
