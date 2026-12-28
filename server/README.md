# Backroom API

Backend for Backroom: the one place online sellers connect, get the services
their business needs, and solve what goes wrong in their stores. Everyone on
it is a real, verified seller.

Version 0.3.0. One dependency (express). SQLite through `node:sqlite`, so
`npm install` compiles nothing. Postgres later is a `src/db.js` swap.

```
npm install
npm test          # 31 tests over real HTTP against the real server
npm start         # http://localhost:3100, database in ./backroom.sqlite
BR_DEV=1 npm start   # login codes come back in the response instead of the log
```

## Layout

```
src/db.js       schema, the only file that knows a database driver
src/auth.js     email login code, sessions, alias generation, staff flag. No passwords
src/mail.js     sends the code over SMTP with node:net and node:tls only
src/vault.js    seals marketplace access keys with AES-256-GCM (BR_TOKEN_KEY)
src/shopify.js  Shopify OAuth: start URL, signed callback, read-only scope
src/seed.js     the communities a fresh database starts with. Made-up providers and news only with BR_SAMPLE=on
src/server.js   every route, every refusal
../web/         the app, served at /. It talks to these routes through /api/boot and one call per action
test/api.test.js  the suite. Every rule has a test that proves the refusal
```

## Rules the server enforces

1. **Nothing posts without a connected store.** `not_verified` until a store
   is proved on the marketplace's own screen. Shopify is built
   (`GET /api/stores/shopify/start`, then its signed callback); the key is
   sealed by `vault.js`, bound to its store row, and never returned. Adding a
   store by name (`POST /api/stores`) is refused with `use_oauth` unless
   `BR_MANUAL_STORES=on`, which is for development and the tests only.
2. **A person and a brand are two identities.** `people` is the alias side,
   `brands` is the public side. The only link is `brand_owners`, read for
   permission checks and never returned by any route. `GET /api/brands/:id`
   carries no person; `GET /api/people/:id` carries no brand. Only `/api/me`,
   behind the person's own token, knows both.
3. **A provider can never open a chat.** The only way a provider reaches a
   seller is a quote, and the only chat with a provider is created when the
   seller picks that quote.
4. **A seller asks before messaging another seller.** `ask_first` until the
   other seller accepts. A brand messages a brand, as a brand.
5. **Each kind of request asks its own questions.** A freight request needs
   From and To, an inspection needs the factory city, prep needs Near.
   Refused with the field named. Supplier quotes are a unit price; every
   other kind is a total.
6. **Proven by sellers cannot be bought.** Two reviews with an invoice,
   average 4 or more. A provider with an unanswered problem report is left
   out of matching.
7. **Three reports hide a post** until a person reads it. One report per
   person per post.
8. **No selling in threads.** A few phrases are refused outright; the rest is
   the report queue.
9. **Posting into a community needs membership.** So does creating an event
   in it. A meetup needs a place. Linked communities show each other's events.
10. **Twenty posts a day** per person. Refused with the number (`day_full`).
11. **News is written by staff** (`BR_STAFF`), and every item carries "what it
    means for you". Staff also read the report queue and keep or remove.
12. **The free provider plan is three quotes a month.** `plan_limit` names
    the number. Pro needs `confirm:true`; billing is a field, not a charge, yet.
13. **Three deals a week per seller.** Deals are sellers' own: a shared
    container, extra stock, a group buy, spare space. A poll has two to five
    options and one vote per person. A case names its marketplace and only
    its owner sets won or lost.
14. **Made-up content never reaches a real deployment.** The sample providers
    and news load only with `BR_SAMPLE=on`, which the tests and `npm run demo`
    set. A real server starts with the communities and nothing else.
15. **Leaving is real.** `DELETE /api/me` with `confirm:true` removes the login,
    stores and keys. Posts stay under "Deleted seller" so threads still read.
16. **The phone app's origin gets CORS** (`BR_APP_ORIGINS`), nothing else.
    Auth is a bearer token, never a cookie.

## Routes

Auth: `POST /api/auth/code`, `POST /api/auth/login`, `POST /api/auth/logout`,
`GET|PATCH /api/me`, `GET /api/people/:id`, `POST /api/people/:id/ask`,
`POST /api/asks/:id/accept|decline`, `POST /api/people/:id/message`.

Stores: `GET|POST /api/stores`, `DELETE /api/stores/:id`.

Brands and feed: `GET /api/brands?cat=`, `GET /api/brands/:id`, `POST|PATCH
/api/brand`, `POST /api/brand/products`, `DELETE /api/brand/products/:id`,
`POST /api/brands/:id/follow`, `POST /api/brands/:id/message`,
`GET /api/feed?kind=`, `POST /api/feed`, `GET|DELETE /api/feed/:id`,
`POST /api/feed/:id/like`, `POST /api/feed/:id/comments`.

Threads: `GET /api/threads?filter=All|Issues|Questions|Guides|News|Warnings|Polls`,
`POST /api/posts`, `GET /api/posts/:id`, `POST /api/posts/:id/replies`,
`POST /api/replies/:id/helpful`, `POST /api/posts/:id/fixed`,
`POST /api/posts/:id/helped`, `GET /api/issues`, `GET /api/issues/:id`,
`POST /api/issues/report`, `POST /api/issues/:id/metoo`,
`POST /api/issues/:id/tips`, `POST /api/tips/:id/worked`.

Services: `GET /api/services/kinds`, `GET /api/providers?type=`,
`GET /api/providers/:id`, `POST /api/providers/:id/reviews|reports`,
`POST /api/requests`, `GET /api/requests`, `GET /api/requests/:id`,
`POST /api/requests/:id/pick`. Provider side: `POST /api/provider`,
`GET /api/provider/requests`, `POST /api/requests/:id/quotes`,
`DELETE /api/quotes/:id`.

Communities: `GET /api/communities`, `GET /api/communities/:id`,
`POST /api/communities/:id/join`, `POST /api/communities/:id/events`,
`GET /api/events`, `POST /api/events/:id/going`.

Messages: `GET /api/chats`, `GET /api/chats/:id`, `POST /api/chats/:id/messages`.
Reports: `POST /api/reports`. Health: `GET /api/health`.

Added in 0.2: `POST /api/posts/:id/vote`, `PATCH /api/posts/:id`, `GET /api/cases?marketplace=`,
`POST /api/posts/:id/save`, `GET /api/me/saved`, `GET /api/notes`, `POST /api/notes/read`,
`POST /api/news` (staff), `GET /api/mod/queue` and `POST /api/mod/:kind/:id` (staff),
`POST /api/provider/reports/:id/answer`, `POST /api/provider/plan`, `GET|POST /api/deals`,
`GET /api/search?q=`, `GET /api/stores/shopify/start?shop=`, `GET /api/stores/shopify/callback`.

Added in 0.3: `GET /api/boot` (everything one person's app needs, in one call),
`DELETE /api/posts/:id`, `DELETE /api/me`, `POST|DELETE /api/provider/products`,
`POST /api/provider/reviews/:id/answer`, `DELETE /api/deals/:id`. Deals are now
posted by sellers, not providers.

Every refusal is JSON `{error, message}` with a plain-words message that says
what the server will accept.

## Not built yet, in order

1. Shopify on a real shop: a Shopify Partner app with BR_SHOPIFY_KEY and
   SECRET, and BR_BASE_URL on a public address so the callback can land.
2. The other marketplaces: Amazon SP-API (developer application, weeks),
   Walmart, TikTok Shop, Etsy, eBay. Same shape as `shopify.js`.
3. Live issues from store data. Today an issue is counted from reports
   ("Me too"). The pooled, anonymised sales signal needs the API connections
   and a lawyer's answer on Amazon's data policy first.
4. Uploading and checking review invoices and provider papers. Today the
   app attaches them but nothing is uploaded or checked.
5. Billing for the Pro plan (Stripe), and a staff screen for the report queue.
6. Postgres, when one SQLite file is not enough.
