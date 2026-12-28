# ClassOrbit — Student Workspace Demo

ClassOrbit is an existing Node.js demo project refreshed for II B.Tech · II Semester · AI & Data Science · Section B.

## Requirements
- Node.js 18 or later
- npm (included with Node.js)

## Run on Windows
1. Extract the ZIP.
2. Open the `classorbit_work` folder.
3. Double-click `start.bat`, or open a terminal in this folder and run:
   ```bash
   npm install
   npm start
   ```
4. Visit http://localhost:3000

## Run on macOS / Linux
```bash
cd classorbit_work
chmod +x start.sh
./start.sh
```
Or run `npm install` followed by `npm start`.

## Demo login
Enter any non-empty student name and roll number. The entered name appears in the welcome message and profile. The normalized roll number identifies the demo account, so signing in again with the same roll number reopens that account during the current server run. Different roll numbers receive separate task lists. This is demonstration authentication only; it is not secure production authentication. Do not use a real password.

## Included sections
Exactly ten primary navigation sections: Dashboard, My Subjects, Notes & Study Materials, AI Study Assistant, Syllabus & Progress Tracker, Academic Calendar & Reminders, My Tasks, Study Planner, Class Community, and Profile & Settings.

The supplied subject and faculty data and timetable are retained from the original project. No new faculty identities or official syllabus topics have been invented. In the syllabus tracker, add the topics from your official syllabus to up to five units per subject.

## Demo functionality and storage
- Subjects and the timetable are displayed from the original project data.
- Tasks, notes/resource links and class board posts use the built-in API.
- Topic checklists, academic notes, reminders and theme preference are stored in the browser's local storage.
- Resource entries accept hosted URLs or local uploads (PDF, PPT/PPTX, DOC/DOCX, TXT, PNG/JPG/WEBP/GIF, MP4 and WEBM; maximum 3 MB per file). Uploaded files are stored in `public/uploads` on the local server; this is not cloud storage.
- The AI Study Assistant uses a clearly labelled built-in demo response. It is not connected to a live AI model.
- Tasks, notes, announcements, demo account identities and login sessions are held in server memory and reset when the server restarts. Notes and announcements are shared with the class; tasks are private to each demo account. This is a prototype, not a production deployment.

## Project structure
- `server.js` — Node HTTP server and demo API
- `public/index.html` — login and application shell
- `public/styles.css` — themes, responsive layout and visual styling
- `public/app.js` — navigation, views and interactions
- `package.json` — project metadata and start script

## Health check
With the server running, open http://localhost:3000/api/health. The endpoint should return `status: "ok"`.

## Production notes
Before real student use, add persistent database storage, secure authentication and password hashing, authorization controls, validated uploads with malware scanning, HTTPS, backups, and a real AI provider integration. The current demo intentionally avoids claiming those capabilities.
