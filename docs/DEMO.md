# Daybook | Panel walkthrough

## Rehearsal

Start PostgreSQL, close the Vite dev server and start Laravel with the local build. Confirm all three tabs, register a practice account and test one note. Keep a second account ready. If internet access is uncertain, use FORECAST_OFFLINE=true before launching. Point out the demo label. Keep the test output open and hide credentials, cookie values and unrelated tabs.

## Live run · aim for 9 minutes

| Time | Show | Suggested narration |
|---|---|---|
| 0:00–0:50 | Home | “What changes along the Agusan between the first boat and the last crossing? We built Daybook so someone in Butuan can compare forecasts and keep their own memory of that day.” |
| 0:50–2:00 | Morning → Midday → Evening | Read two real values from the screen. Explain that the evening comparison uses 6 AM as a reference. The sun and colors illustrate time of day. They do not predict clear skies. |
| 2:00–3:10 | Join free | Register with a unique test address. Show the sign-out button. Explain that the session ID travels in a cookie while the database stores the session. |
| 3:10–5:25 | Save this hour → Journal | Save “Waiting for the first boat.” Read the time and rain chance. Edit to “The crossing took ten minutes.” Cancel a deletion, then confirm it. Leave one more saved hour for the privacy check. |
| 5:25–6:15 | Sign out → sign in as second user | Show that the first note is absent. Point to the two forbidden requests in the automated ownership test. |
| 6:15–7:20 | Network tab and routes/web.php | Show an Inertia navigation request, then the web routes. Explain that the first document loads React and subsequent page visits exchange component names and props. Chapter tabs use local React state. |
| 7:20–8:20 | Forecast.php and test results | “A revised forecast could silently change the meaning of a diary entry. We keep the original server-side snapshot and compare it with the current hour.” Show the earlier-forecast and sample branches. |
| 8:20–9:00 | Report | Give the measured medians and the tested device widths. Each member states their actual contribution, names one file and explains one decision. Leave a minute of margin. |

## Five-minute Q&A

- **Why a 30-minute cache?** The same nine time slots serve every visitor in the city. With steady sequential traffic this is about 48 routine fetches a day, with a chance to see revisions during the day. It is a design choice, not an API refresh guarantee.
- **Can someone change a URL to edit another note?** The policy compares the signed-in ID with the stored owner. The update request and delete controller enforce it on the server. A missing ID returns 404.
- **Why JSONB?** The snapshot is a small read-only value. Relational columns enforce ownership and one note per hour. Normalizing weather history would make more sense for analytics.
- **What if the API fails at midnight?** Manila dates are part of real keys. Yesterday’s data never becomes today’s forecast. The app uses labeled samples and older journal entries remain editable.
- **What if a browser sends invented weather?** Only the key and note matter. The server looks up the hour and creates its own snapshot. If the hour disappeared, the save fails with a helpful message.
- **Is this offline-first?** The local server, PostgreSQL and built files must be running. Only the outside API and internet connection are optional after setup.
- **What are the limits?** One city, nine selected time slots, one note per user per key. A forecast is a prediction. The app is for journaling, not emergency warnings.
