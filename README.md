<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

## Run Locally




1. Install dependencies:
   `npm install`
2. Set `GEMINI_API_KEY` and `MONGODB_URI` in [.env](.env), using [.env.example](.env.example) as a template
3. Run the app:
   `npm run dev`

## Generative AI Declaration

See the separate [Generative AI Declaration](GENAI_DECLARATION.md).

## Deploy to Render

Create a new Blueprint from this repository in Render. The [render.yaml](render.yaml) configures the Node web service; provide `MONGODB_URI` and `GEMINI_API_KEY` when prompted or in the service's Environment settings. Keep these values in Render's environment settings, not in the repository.

## Test with Postman

The [EduClub API collection](postman/collections/EduClub%20API/.resources/definition.yaml) and [EduClub Local environment](postman/environments/EduClub%20Local.environment.yaml) are registered in the Postman workspace's Local View. Start the app with `npm run dev`, select the `EduClub Local` environment, then send `List Lessons` first to populate `lessonId`. The order and contact requests create records, so use the local environment or a dedicated test deployment rather than production data.
### github source links
https://github.com/HafizNdanusa/educ
https://github.com/HafizNdanusa/educ/tree/main/src
https://github.com/HafizNdanusa/educ/blob/main/server.ts
https://hafizndanusa.github.io/educ/
https://educ-zdgo.onrender.com
https://educ-zdgo.onrender.com/lessions