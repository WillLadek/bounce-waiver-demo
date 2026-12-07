# Bounce Around Waiver Demo

A standalone portfolio demo of a tablet check-in workflow I built for Bounce Around Indoor Inflatable Playland.

**[Try the live demo](https://willladek.github.io/bounce-waiver-demo/)**

![Front desk demo showing a selected child, a one-hour admission pass, and Zipline](screenshots/front-desk.jpg)

## Try it

1. Search for **Maya Morgan** or choose **Create sample waiver** and pick a fictional family.
2. Select a child and an admission pass. Add **Zipline**, **Spider Jump**, or both.
3. Select **Check in** and look for the visit under **Recent check-ins**. A one-hour pass shows its end time.
4. Select **Reset demo** to bring back the starting families and clear the session.

## Why I built the real app

Bounce Around runs check-in from two tablets at the front desk. Staff needed to find an existing waiver quickly, handle first-time visitors, and record which kids actually arrived when a family shared one waiver. I added per-child check-in, visible pass types and one-hour end times, and optional attraction passes so staff could see what each child was cleared to use during a rush. I also built a shared party flow so staff could continue guest check-in on the other tablet.

The portfolio demo illustrates the core individual check-in flow. It runs entirely in the browser with fictional families and session data. It contains no production connection, customer records, credentials, signed documents, or waiver agreement text.

## Run locally

With Node.js 20 or later:

```sh
npm start
npm test
```

Open `http://127.0.0.1:4173`. The deployable files are under `docs/`. There are no dependencies or build step.

