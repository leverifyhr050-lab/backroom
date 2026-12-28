# Backroom

**One app for everyone who sells online.**

People who sell on Amazon, Walmart, TikTok Shop, Shopify, Etsy and eBay have
no one place to connect with each other, get the services their business
needs, and solve what goes wrong in their stores. Backroom is that place, and
everyone on it is a real, verified seller.

- **Threads.** Live issues ("not just you: 340 sellers see this"), questions,
  warnings, guides, news with what it means for you, polls.
- **Feed.** Real stores under their brand: launches, offers, wholesale,
  behind the scenes. Follow a store, message it as your store.
- **Services.** Manufacturers, freight forwarders, prep and storage,
  inspection, photos and ads, account experts, finance, software,
  freelancers. Ask once, providers quote, your name stays hidden until you
  pick one.
- **Messages.** Chats, and communities by country, city, marketplace and
  topic, with online sessions and meetups.
- **Trust.** Every member connects a real store, read-only. The person is an
  alias, the brand is a public page, and nothing links the two.

## What is in this repository

```
server/   the API. Node 22, express, SQLite through node:sqlite. One dependency
web/      the app. Served by the server; installable on a phone from the browser
mobile/   the same app as an Android and iPhone app, through Capacitor
test/     the app in a real browser against the real server
```

There is one set of screens. The web app, the installed web app and the
native apps all run `web/`.

## Run it in two minutes

You need Node 22.13 or newer.

```bash
npm run setup
```

```bash
npm run demo
```

Open http://localhost:3100 and press **I sell online**. Any email works: the
demo server shows the six-digit code on screen instead of mailing it, lets you
connect a store with one press, and loads sample providers and news so the
Services tab has someone to quote. Open a second browser window, press **I
supply or serve sellers**, and you can quote on the first window's request.

`npm start` runs the server the way a real deployment would: codes go out by
mail, stores are proved on the marketplace's own screen, and nothing made up is
loaded. Settings are in `server/.env.example`.

Opened as a plain file, with no server behind it, `web/index.html` is still the
clickable prototype on sample data, with every screen listed down the side.

## The phone app

**Install from the browser.** On a phone, open the server's address and use
"Add to Home Screen". It runs full screen with Backroom's icon.

**Android.** Every push builds a debug APK in GitHub Actions: open the run,
then download `backroom-debug-apk`. Set the repository variable `BR_API_URL`
to the server's https address first, or the APK opens as the prototype. To
build it yourself, with Android Studio installed:

```bash
cd mobile && npm install && BR_API_URL=https://your-server npm run android
```

**iPhone.** It needs a Mac with Xcode:

```bash
cd mobile && npm install && BR_API_URL=https://your-server npm run ios
```

## Tests

```bash
npm test
```

31 API tests over real HTTP, then 12 browser tests that sign up a seller and a
provider through the real screens, send a request, quote it, pick the quote,
chat, join a community, make an event, open every screen in live mode, and
check the file-opened page is still the prototype. Nothing is mocked. Every
rule the server enforces has a test that proves the refusal.

## Rules the server enforces

Nothing posts without a connected store. A person and a brand are two
identities, and no public route links them. A provider can never message a
seller first; the only way in is a quote. Sellers ask before messaging each
other. Each kind of request asks its own questions. "Proven by sellers" needs
two reviews with an invoice and cannot be bought. Three reports hide a post
until a person reads it. Twenty posts a day. The full list, with every route,
is in `server/README.md`.

## Built, and not built yet

Built: sign-in by email code, store verification through Shopify's own screen,
aliases and store pages, threads and live issues, guides, news, polls and
cases, the feed, services with requests, quotes and picking, the provider
side, communities and events, messages, reports and moderation, search,
notifications, account deletion, the web app, and the Android and iPhone
projects.

Not built yet, in order:

1. Shopify against a real shop. It needs a Shopify Partner app and the
   server on a public https address.
2. Amazon, Walmart, TikTok Shop, Etsy and eBay verification. Amazon's
   developer approval takes weeks.
3. Live issues from store data. Today an issue is counted from sellers'
   own reports.
4. Uploading and checking review invoices and provider papers. The app
   attaches them; nothing is uploaded or checked yet.
5. Payouts, claims, appeals and the Circle. Their screens say "Not in this
   version yet" rather than show sample numbers.
6. Billing for the providers' Pro plan.
