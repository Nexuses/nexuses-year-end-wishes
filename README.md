# Nexuses year-end wishes

One-time wishing tree for the 2026 year-end event. The page and the API share one HTTPS domain.

## What is live

- Public tree: `/`
- Shared wishes API: `GET` and `POST` `/api/wishes`
- Admin view and export: `/admin`

The HTML file only needed this change:

```js
const WISHES_API = "/api/wishes";
```

## Local run

1. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `ADMIN_SECRET`.
2. `npm install`
3. `npm start`
4. Open `http://localhost:3000`

## After the event

### Export the wishes

1. Open `/admin` on the live site.
2. Enter the admin code from `ADMIN_SECRET`.
3. Click **Export JSON**.

You can also export from Atlas: database `year_end_wishes`, collection `wishes`.

### Take everything down

1. In Vercel, open project `yw-7n4k9p2q8m3c` and delete the project so the HTTPS link stops working.
2. In MongoDB Atlas, drop the `year_end_wishes` database, or delete the cluster if it was only for this event.
3. Remove the `wishes_app` database user.
4. Remove the temporary Atlas IP access-list entries that were added for hosting, including `0.0.0.0/0`.
5. Keep the exported JSON somewhere private if you still need the wishes.

There is no public edit or delete API. Change or remove a wish in the `wishes` collection if needed.
