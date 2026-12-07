# EduClub

EduClub is a Vue frontend and Express API for browsing after-school lessons and managing bookings.

## Project links

- GitHub repository: https://github.com/HafizNdanusa/educ
- GitHub Pages site: https://hafizndanusa.github.io/educ/
- Render API: https://educ-zdgo.onrender.com

## Run locally with npm

Requirements: Node.js and npm.

```powershell
npm install
npm run dev
```

The app and API are served at http://localhost:3000. The server uses local JSON data when MongoDB Atlas is unavailable. To connect Atlas, create a local `.env` file and set `MONGODB_URI`; set `GEMINI_API_KEY` as well if using the Gemini-backed features. Keep secrets out of source control.

For a production frontend build:

```powershell
npm install --include=dev
npm run build
```

To run the built app with the server:

```powershell
npm start
```

## REST API

All API routes are relative to the server origin (local: `http://localhost:3000`; deployed: `https://educ-zdgo.onrender.com`). JSON request bodies use `Content-Type: application/json`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/lessons` | List lessons and current availability. |
| GET | `/api/lessons/search?q={query}` | Search lessons by subject, location, category, description, or price. |
| GET | `/api/lessons/:id` | Retrieve one lesson by ID. |
| POST | `/api/orders` | Place a booking. Server validates available spaces and calculates the total from stored lesson prices. |
| PUT | `/api/lessons/:id` | Update a lesson’s spaces, price, location, or subject. |
| GET | `/api/orders` | List orders. |
| GET | `/api/orders/:id` | Retrieve one order by ID. |
| DELETE | `/api/orders/:id` | Cancel a booking and restore its reserved lesson spaces. |
| POST | `/api/contact` | Submit a contact inquiry. |
| GET | `/api/contact` | List contact inquiries. |
| POST | `/api/lessons/reset` | Reset lesson availability to its initial spaces (testing only). |
| GET | `/api/logs` | Read recent server request logs. |
| GET | `/api/health` | Check server and database health/statistics. |

### Example request bodies

Place an order by passing one lesson ID per reserved space. Repeat an ID to reserve multiple spaces in the same lesson. `items` and `totalPrice` are calculated by the server and should not be sent.

```json
{
  "name": "Postman Tester",
  "phone": "5551234567",
  "lessonIDs": ["65f1a011a84f3c0018a10001"]
}
```

Update lesson fields using only the supported fields. Use either an absolute `spaces` value or an increment/decrement via `$inc.spaces`, not both.

```json
{
  "spaces": 5,
  "price": 25,
  "location": "Hendon",
  "subject": "Mathematics & Olympiad"
}
```

Alternatively, update availability atomically:

```json
{
  "$inc": {
    "spaces": -1
  }
}
```

Submit a contact inquiry:

```json
{
  "name": "Postman Tester",
  "email": "postman@example.com",
  "phone": "5551234567",
  "subject": "Enrolment Assistance",
  "message": "Please tell me more about the next lesson cohort."
}
```

GET, DELETE, and reset requests do not require a JSON request body. Lesson and order detail routes take their ID in the path. Search takes the `q` query parameter.

### Images

Lesson images are served under `/images/:filename` (for example, `/images/robotics.jpg`). An unknown image path returns `404`.

## Test with Postman

The collection and local environment are in [`postman/`](./postman/). Select the `EduClub Local` environment and run `List Lessons` first to populate `lessonId`. Run `Create Order` before `Get Order` and `Cancel Order`. Creating orders or contact inquiries writes records, and `Reset Lessons` changes availability; use local or dedicated test data rather than production.

## Deploy to Render

Create a Blueprint from this repository in Render. [`render.yaml`](./render.yaml) configures the Node web service. Provide `MONGODB_URI` and `GEMINI_API_KEY` in Render’s environment settings; do not commit secrets.

## Generative AI Declaration

See the separate [Generative AI Declaration](GENAI_DECLARATION.md).
