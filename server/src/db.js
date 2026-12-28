/* Backroom database. The only file that knows a database driver.
   node:sqlite ships with Node 22, so npm install compiles nothing. Postgres later is this file and nothing else.

   The one rule that shapes the schema: a person and a brand are two identities.
   `people` is the alias side. `brands` is the public side. The only link is `brand_owners`,
   which is read for permission checks and never returned by any route. */
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const FILE = process.env.BR_DB || path.join(__dirname, '..', 'backroom.sqlite');
const db = new DatabaseSync(FILE);
db.exec('pragma journal_mode=wal; pragma foreign_keys=on; pragma busy_timeout=3000;');

db.exec(`
create table if not exists people(
  id integer primary key, email text unique not null, alias text not null, name_shown integer default 0,
  cat text default '', band text default '', yrs integer default 0, verified integer default 0,
  provider_id integer, staff integer default 0, created_at text default (datetime('now')));
create table if not exists login_codes(email text, code text, expires_at text, used integer default 0);
create table if not exists oauth_states(state text primary key, person_id integer not null, marketplace text not null, shop text default '', created_at text default (datetime('now')));
create table if not exists sessions(token text primary key, person_id integer not null, created_at text default (datetime('now')));

create table if not exists stores(
  id integer primary key, person_id integer not null, marketplace text not null, name text not null,
  method text default 'manual', shop text default '', token text default '',
  connected_at text default (datetime('now')), unique(person_id, marketplace));

create table if not exists brands(
  id integer primary key, name text not null, cat text default '', city text default '', since integer,
  about text default '', wholesale integer default 0, created_at text default (datetime('now')));
create table if not exists brand_owners(brand_id integer primary key, person_id integer unique not null);
create table if not exists brand_markets(brand_id integer, marketplace text, primary key(brand_id, marketplace));
create table if not exists brand_products(id integer primary key, brand_id integer not null, name text not null, price text default '');
create table if not exists follows(person_id integer, brand_id integer, primary key(person_id, brand_id));
create table if not exists feed_posts(
  id integer primary key, brand_id integer not null, kind text not null, text text not null, art text default '', img text default '',
  hidden integer default 0, created_at text default (datetime('now')));
create table if not exists feed_likes(post_id integer, person_id integer, primary key(post_id, person_id));
create table if not exists feed_comments(id integer primary key, post_id integer not null, brand_id integer not null, text text not null, created_at text default (datetime('now')));

create table if not exists issues(
  id integer primary key, kind text not null, marketplace text not null, cat text default '', title text not null,
  started_at text default (datetime('now')), closed_at text);
create table if not exists issue_reports(issue_id integer, person_id integer, created_at text default (datetime('now')), primary key(issue_id, person_id));
create table if not exists issue_tips(id integer primary key, issue_id integer not null, person_id integer not null, text text not null, created_at text default (datetime('now')));
create table if not exists tip_votes(tip_id integer, person_id integer, primary key(tip_id, person_id));

create table if not exists posts(
  id integer primary key, person_id integer, type text not null, title text default '', text text not null,
  steps text default '[]', options text default '[]', status text default '', marketplace text default '', cat text default '', community_id integer, src text default '', why text default '',
  fixed_reply_id integer, hidden integer default 0, created_at text default (datetime('now')));
create table if not exists poll_votes(post_id integer, person_id integer, idx integer not null, primary key(post_id, person_id));
create table if not exists saves(post_id integer, person_id integer, created_at text default (datetime('now')), primary key(post_id, person_id));
create table if not exists notes(id integer primary key, person_id integer not null, kind text not null, text text not null, link text default '', read integer default 0, created_at text default (datetime('now')));
create table if not exists post_helped(post_id integer, person_id integer, primary key(post_id, person_id));
create table if not exists replies(id integer primary key, post_id integer not null, person_id integer not null, text text not null, created_at text default (datetime('now')));
create table if not exists reply_votes(reply_id integer, person_id integer, primary key(reply_id, person_id));

create table if not exists communities(id integer primary key, name text not null, kind text not null, about text default '', tags text default '[]');
create table if not exists community_members(community_id integer, person_id integer, primary key(community_id, person_id));
create table if not exists community_links(a integer, b integer, primary key(a, b));
create table if not exists events(
  id integer primary key, community_id integer not null, title text not null, kind text not null, day text not null, time text not null,
  place text default '', about text default '', host_id integer, created_at text default (datetime('now')));
create table if not exists event_going(event_id integer, person_id integer, primary key(event_id, person_id));

create table if not exists providers(
  id integer primary key, type text not null, name text not null, place text default '', makes text default '',
  checked integer default 0, plan text default 'free', created_at text default (datetime('now')));
create table if not exists deals(id integer primary key, person_id integer not null, kind text not null, title text not null, detail text default '', price text default '', place text default '', hidden integer default 0, created_at text default (datetime('now')));
create table if not exists provider_products(id integer primary key, provider_id integer not null, name text not null, price text default '', moq text default '');
create table if not exists provider_reviews(id integer primary key, provider_id integer not null, person_id integer not null, rating integer not null, text text default '', invoice integer default 0, answer text default '', created_at text default (datetime('now')), unique(provider_id, person_id));
create table if not exists provider_reports(id integer primary key, provider_id integer not null, person_id integer not null, reason text not null, text text default '', answer text default '', created_at text default (datetime('now')));

create table if not exists requests(
  id integer primary key, person_id integer not null, type text not null, what text not null, qty text default '', due text default '',
  spec text default '[]', note text default '', to_provider integer, picked_quote_id integer, created_at text default (datetime('now')));
create table if not exists quotes(
  id integer primary key, request_id integer not null, provider_id integer not null, price real not null, days integer default 0,
  moq text default '', inco text default '', valid integer default 14, note text default '', withdrawn integer default 0,
  created_at text default (datetime('now')), unique(request_id, provider_id));

create table if not exists chats(id integer primary key, kind text not null, created_at text default (datetime('now')));
create table if not exists chat_members(chat_id integer, party text, party_id integer, primary key(chat_id, party, party_id));
create table if not exists messages(id integer primary key, chat_id integer not null, party text not null, party_id integer not null, text text not null, created_at text default (datetime('now')));
create table if not exists asks(id integer primary key, from_id integer not null, to_id integer not null, why text default '', status text default 'open', created_at text default (datetime('now')));

create table if not exists reports(id integer primary key, kind text not null, target_id integer not null, person_id integer not null, reason text not null, decided text default '', created_at text default (datetime('now')), unique(kind, target_id, person_id));
`);

const q = sql => db.prepare(sql);
const one = (sql, ...a) => q(sql).get(...a);
const all = (sql, ...a) => q(sql).all(...a);
const run = (sql, ...a) => q(sql).run(...a);
const tx = fn => { db.exec('begin'); try { const r = fn(); db.exec('commit'); return r } catch (e) { db.exec('rollback'); throw e } };

module.exports = { db, one, all, run, tx, FILE };
