/* What a fresh database starts with. It runs once, on an empty database. */
const { one, run, tx } = require('./db');

const COMS = [
  ['Pakistan Amazon Sellers', 'Country', 'Sellers in Pakistan selling abroad. Payments, LLCs, freight out of Karachi and Lahore.', ['Amazon US', 'Freight', 'Money and payouts']],
  ['Karachi Sellers', 'City', 'Meetups, shared containers out of Karachi port, local prep.', ['Freight', 'Suppliers']],
  ['Lahore Sellers', 'City', 'A meetup every month. Sourcing trips, Amazon and Etsy.', ['Suppliers', 'Handmade']],
  ['Walmart Sellers', 'Marketplace', 'WFS, payouts, the two-day badge, Walmart ads.', ['Walmart']],
  ['TikTok Shop Sellers', 'Marketplace', 'Creators, affiliates, samples, live selling.', ['TikTok Shop']],
  ['Sourcing from China', 'Topic', 'Factories, samples, inspections, payment terms.', ['Suppliers']],
  ['PPC and Ads', 'Topic', 'Campaign structure, bids, what ad cost is normal.', ['Ads']],
  ['Suspensions and Appeals', 'Topic', 'Plans of action, papers, what got accounts back.', ['Account and listings']],
  ['Etsy and Handmade', 'Marketplace', 'Search, fees, photos, shipping small things far.', ['Etsy', 'Handmade']]];
const LINKS = [[1, 2], [1, 3], [2, 6], [3, 9]];
const PROV = [
  ['Supplier', 'Lantern Bay Housewares', 'Ningbo, China', 'Silicone kitchen tools', 1],
  ['Supplier', 'Meridian Textiles', 'Surat, India', 'Cotton towels, 300 to 600 GSM', 1],
  ['Freight', 'Bluefin Freight Forwarding', 'Shenzhen and Los Angeles', 'Sea and air, customs, door to Amazon', 1],
  ['Prep center', 'Steadyhand Prep', 'Newark, USA', 'Labels, poly bags, bundling, forwarding', 1],
  ['Inspection', 'Harbor Check Inspections', 'Shenzhen, China', 'Pre-shipment and in-line checks, any province', 1],
  ['Inspection', 'Sunline QC', 'Ho Chi Minh City, Vietnam', 'Factory audits and pre-shipment checks', 1],
  ['Agency', 'Northlight Studio', 'Austin, USA', 'Listing photos and video', 1],
  ['Expert', 'Clearline Appeals', 'Remote', 'Plans of action and reinstatement', 0],
  ['Finance', 'Riverbank Capital', 'Remote', 'Advances against payouts', 0],
  ['Tool', 'Shelfwise', 'Remote', 'Stock and reorder planning', 0],
  ['Freelancer', 'Dana Okafor', 'Remote', 'Listing copy and A+ pages', 0]];
const NEWS = [
  ['Low-inventory fee waived for new products for their first 180 days', 'Amazon Seller Central', 'Amazon US', 'If you launch in Q1, the fee that hit slow launches last year is off for six months.'],
  ['WFS inbound: new carton label format from 1 February', 'Walmart Marketplace', 'Walmart', 'Old labels are refused at the dock after the date. Reprint anything still in transit.'],
  ['Affiliate commission floor rises to 10% in Beauty', 'TikTok Shop', 'TikTok Shop', 'Creators drop products under 10%. Check your rate card before the weekend.']];

/* Communities are the shape of the place, so they are always there. The providers and news
   above are made up: they are loaded only with BR_SAMPLE=on (the tests and a local demo),
   never on a real deployment, where a seller would take them for real businesses and real news. */
function seed() {
  if (one('select count(*) n from communities').n) return false;
  const sample = process.env.BR_SAMPLE === 'on';
  tx(() => {
    COMS.forEach(c => run('insert into communities(name,kind,about,tags) values(?,?,?,?)', c[0], c[1], c[2], JSON.stringify(c[3])));
    LINKS.forEach(([a, b]) => { run('insert into community_links values(?,?)', a, b); run('insert into community_links values(?,?)', b, a) });
    if (sample) PROV.forEach(p => run('insert into providers(type,name,place,makes,checked) values(?,?,?,?,?)', ...p));
    if (sample) NEWS.forEach(n => run("insert into posts(type,title,text,src,marketplace,why) values('News',?,?,?,?,?)", n[0], n[0], n[1], n[2], n[3]));
  });
  return true;
}
module.exports = { seed };
