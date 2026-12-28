/* Backroom version 6: sample data. Everything here is made up for the prototype. */
const PEOPLE={
u1:{alias:'Cedar Parcel 41',cat:'Pet Supplies',band:'$1–5M a year',yrs:7,mk:3,fixes:31},
u2:{alias:'Copper Kettle 12',cat:'Home & Kitchen',band:'$5–10M a year',yrs:8,mk:3,fixes:54},
u3:{alias:'Quiet Finch 88',cat:'Home & Kitchen',band:'$500K–1M a year',yrs:2,mk:1,fixes:3},
u4:{alias:'Harbor Lantern 7',cat:'Baby',band:'$5–10M a year',yrs:9,mk:4,fixes:62},
u5:{alias:'Slate Anchor 30',cat:'Sports & Outdoors',band:'$1–5M a year',yrs:5,mk:2,fixes:19},
u7:{alias:'Amber Crate 55',cat:'Toys & Games',band:'$1–5M a year',yrs:4,mk:2,fixes:12},
u8:{alias:'Linen Otter 19',cat:'Beauty & Personal Care',band:'$500K–1M a year',yrs:2,mk:2,fixes:6},
u9:{alias:'North Ledger 3',cat:'Garden',band:'$1–5M a year',yrs:6,mk:1,fixes:9},
u10:{alias:'Ember Compass 64',cat:'Automotive',band:'$1–5M a year',yrs:8,mk:2,fixes:15},
u11:{alias:'Willow Tag 22',cat:'Office Products',band:'$1–5M a year',yrs:3,mk:3,fixes:7},
u12:{alias:'Fern Signal 70',cat:'Beauty & Personal Care',band:'$1–5M a year',yrs:5,mk:2,fixes:11},
u13:{alias:'Clay Lantern 9',cat:'Handmade',band:'$100–500K a year',yrs:4,mk:1,fixes:8}
};
const MARKETS=[['amz','Amazon US','A'],['wm','Walmart','W'],['sh','Shopify','S'],['tt','TikTok Shop','T'],['et','Etsy','E'],['eb','eBay','B']];
const ADJ=['Maple','Cedar','Copper','Quiet','Harbor','Linen','Amber','North','Slate','Fern','Willow','Ember'];
const NOUN=['Ledger','Parcel','Kettle','Finch','Lantern','Otter','Crate','Anchor','Signal','Compass','Tag','Spool'];

/* What a seller can look for. [type, plural label, what it covers, icon] */
const TYPES=[
['Supplier','Suppliers','Factories, wholesalers, packaging','box'],
['Freight','Freight','Forwarders and customs','truck'],
['Prep center','Prep and storage','Prep centers and 3PLs','store'],
['Agency','Ads and photos','Agencies, photographers, writers','image'],
['Expert','Account experts','Appeals and compliance','shield'],
['Finance','Money','Lenders and bookkeepers','money'],
['Tool','Software','Listing, stock and ad tools','gear'],
['Freelancer','Freelancers','Assistants and specialists','user']
];
const REASONS=['Inauthentic item complaint','Intellectual property complaint','Related account','Identity verification','Late shipment rate','Restricted product'];
const FIX={
'Inauthentic item complaint':[['u4','Back in 11 days','Invoices whose quantities matched units sold line by line, plus a letter from the manufacturer.'],['u2','Back in 6 days','Supplier invoices with the supplier\'s phone and web address on them. The first appeal failed without those.']],
'Intellectual property complaint':[['u7','Back in 4 days','Got a retraction from the rights owner and attached their email to the appeal.'],['u10','Back in 15 days','Showed the design was registered first, with the filing date.']],
'Related account':[['u1','Back in 21 days','Explained the shared address was a prep center and sent its contract.']],
'Identity verification':[['u9','Back in 3 days','Utility bill and bank statement with exactly the same address spelling as the account.']],
'Late shipment rate':[['u5','Back in 5 days','A plan naming the carrier change and the new cut-off time.']],
'Restricted product':[['u12','Listing back in 8 days','Lab test report and the safety data sheet for the product.']]};
const STEPS=['Matched','Plan','Appeal sent','Back'];
/* Papers that paid-off appeals had. Mismatched papers are the usual reason an appeal fails. */
const DOCS={
'Inauthentic item complaint':['Supplier invoices from the last 365 days, quantities matching units sold','Supplier name, address, phone and website on the invoice','Letter from the brand or manufacturer','The same store name and address on every paper'],
'Intellectual property complaint':['Retraction email from the rights owner','Your own trademark or design filing, with the date','Licence or authorisation letter if you resell'],
'Related account':['Prep center or warehouse contract that explains a shared address','Statement of who owns each account','Bank statements showing separate ownership'],
'Identity verification':['Government ID, not expired','Utility bill or bank statement, spelled exactly like the account','Business registration if you sell as a company'],
'Late shipment rate':['Carrier scan report for the late orders','New cut-off time and carrier, in writing','Inventory plan for the next 30 days'],
'Restricted product':['Lab test report','Safety data sheet','Supplier invoice for the same product']};
const TOPICS=[['Sales drops','chart'],['Account and listings','shield'],['Suppliers','box'],['Shipping','truck'],['Returns','down'],['Photos and videos','camera'],['Ads','up'],['Money and payouts','money'],['Creators and affiliates','people']];
const CATS=['Home & Kitchen','Beauty & Personal Care','Pet Supplies','Baby','Toys & Games','Sports & Outdoors','Garden','Automotive','Office Products','Clothing','Handmade','Electronics','Grocery'];
const BANDS=['Under $100K a year','$100–500K a year','$500K–1M a year','$1–5M a year','$5–10M a year','Over $10M a year'];
/* What each business makes or does: name, price band, smallest order. Sample numbers. */
const PROD={v1:[['Silicone baking mats','$1.20–1.60','1,000'],['Spatula sets','$0.90–1.40','2,000'],['Measuring cups','$1.10–1.50','1,000'],['Silicone brushes','$0.60–0.95','2,000'],['Collapsible bottles','$2.10–2.60','1,000'],['Printed boxes','$0.18–0.30','5,000']],
v7:[['Silicone brushes','$0.55–0.90','1,000'],['Collapsible bottles','$2.20–2.60','1,000'],['Baking mats','$1.30–1.70','1,000']],
v2:[['Cotton towels, 300–600 GSM','$2.40–6.80','500'],['Poly mailers','$0.03–0.05','10,000'],['Printed cartons','$0.20–0.40','3,000']],
v8:[['Measuring cups','$1.00–1.40','3,000'],['Spatulas','$0.80–1.20','3,000'],['Baking mats','$1.15–1.45','3,000']],
v3:[['Shared container, Ningbo to Los Angeles','$45–70 a CBM','1 CBM'],['Full 40 ft container','$3,200–4,800',''],['Customs clearance','$180–350 an entry','']],
v4:[['Labels and poly bags','$0.35–0.55 a unit','100'],['Storage','$0.45 a cubic foot a month',''],['Forwarding to Amazon','$0.60 a unit','']],
v5:[['Ad management','$1,200–2,500 a month',''],['Account audit','$400','']],
v11:[['Main image','$180',''],['Lifestyle set of seven','$900',''],['Scale photo','$120','']],
v9:[['Appeal rewrite','$450',''],['Compliance check','$300','']],
v10:[['Payout advance','1.5–3% a month','']],
v6:[['Monthly plan','$49 a month','']],
v12:[['Listing copy','$40 a listing','']]};
/* When each check happened. [registered, video walk-through] */
const CHK={v1:['12 Mar 2026','3 Jun 2026'],v7:['2 Feb 2026','20 Apr 2026'],v2:['8 Jan 2026','15 Feb 2026'],v8:['1 Oct 2026'],v3:['5 May 2025','11 Aug 2025'],v4:['9 Sep 2025','2 Nov 2025'],v5:['14 Jan 2026','2 Mar 2026'],v11:['22 Jul 2026','30 Aug 2026'],v9:['3 Mar 2025','18 Apr 2025'],v10:['6 Jun 2026','1 Aug 2026'],v6:['17 Nov 2026'],v12:['4 Dec 2026']};

function seed0(){return{v:4,on:false,mode:'seller',day1:true,
ob:{side:'seller',step:'welcome',email:'',code:'',sent:false,type:'Supplier',doc:'',slot:''},
me:{alias:'Maple Ledger 27',name:'',hide:true,cat:'Home & Kitchen',band:'$1–5M a year',yrs:6,stores:{amz:false,wm:false,sh:false,tt:false,et:false,eb:false},showbiz:false,bizname:'',checked:false},
set:{dm:'category',n:{alerts:true,brief:true,replies:false,circle:false}},
nav:[{s:'today',p:{}}],tab:'today',d:{},ui:{help:'For you',inbox:'All',sort:'Price',q:'',deal:'All'},
hide:{},rsvp:false,case:null,sentReq:{},watch:[],call:{i:0,left:300,mute:false,cam:true},
alerts:[
{id:'a1',sev:'r',kind:'Sales drop',mkt:'Amazon US',cat:'Home & Kitchen',title:'Sales down about 30% in Home & Kitchen',since:'Started 9:40 am',n:340,share:22,me:false,
 find:['Most affected listings lost the Buy Box in the mobile app, not on desktop','Ad impressions look normal','No notice from Amazon so far'],
 tips:[{by:'u2',t:'Opened a support case at 10:15. They said a search display issue is being looked at and gave no time.',w:41},{by:'u3',t:'Holding bids where they are until this clears. Raising bids into a display problem just burns ad money.',w:27}]},
{id:'a2',sev:'w',kind:'Listing hidden',mkt:'Amazon US',cat:'All categories',title:'Listings hidden for a missing "item weight" field',since:'Started yesterday',n:128,share:9,me:false,
 find:['Shows under Fix your products as "missing attribute"','Adding item weight brings the listing back in about 2 hours'],
 tips:[{by:'u5',t:'Bulk fix worked: a flat file with only SKU and item weight. 60 listings back by evening.',w:33}]},
{id:'a3',sev:'w',kind:'Payout late',mkt:'Walmart',cat:'All categories',title:'Walmart payouts arriving a day late',since:'Started this morning',n:212,share:14,me:false,
 find:['Reports show the usual date, but the money is not in the bank yet','Sellers who changed bank details in the last 30 days are hit more'],
 tips:[{by:'u7',t:'Partner support confirmed a processing delay. They expect it to land tomorrow.',w:18}]},
{id:'a5',sev:'w',kind:'Search drop',mkt:'Etsy',cat:'Handmade',title:'Handmade listings dropping in Etsy search since the fee change',since:'Started yesterday',n:64,share:5,me:false,
 find:['Mostly listings under $40','Shops that raised prices to cover the fee are hit most'],
 tips:[{by:'u13',t:'Left prices alone and moved the fee into shipping on sets. Views came back in two days.',w:14}]},
{id:'a4',sev:'c',kind:'Shipping stuck',mkt:'TikTok Shop',cat:'All categories',title:'Orders stuck in "awaiting collection"',since:'Started 2 days ago, clearing now',n:76,share:6,me:false,
 find:['Mostly one carrier in the Midwest','Orders move once the carrier scans them, with no late marks so far'],
 tips:[{by:'u8',t:'Asked the carrier for a manual scan at drop-off. Orders moved the same day.',w:9}]}
],
posts:[
{id:'p1',by:'u1',topic:'Question',tag:'Walmart',ago:'2h',t:'Has anyone moved part of their stock to Walmart Fulfillment Services this year? How long did the first inbound take, and did your sales there move at all?',h:12,rep:[{by:'u2',t:'About three weeks from booking to live. Sales took a month to pick up, then roughly 15% of what the same products do on Amazon.',ago:'1h',hc:6}]},
{id:'p2',by:'u3',topic:'Warning',tag:'Suppliers',ago:'4h',t:'My supplier sent a bulk order that does not match the approved sample: thinner silicone, different colour. I paid 30% up front. What did you do the first time this happened?',h:31,fixed:0,rep:[{by:'u2',t:'Do not pay the balance. Ask for a third-party inspection at their cost, and put the sample-match rule in the next order in writing.',ago:'3h',hc:23},{by:'u4',t:'Same thing in 2023. We got 60% back by showing the signed sample photo with the date.',ago:'2h',hc:11}]},
{id:'p3',by:'u4',topic:'Worked',tag:'Account trouble',ago:'6h',t:'Got a listing back after 11 days by sending the manufacturer letter and invoices that matched order quantities exactly. Another seller here told me the quantities had to match line by line.',h:58,rep:[]},
{id:'p5',by:'u5',topic:'Question',tag:'Freight',ago:'1d',t:'What do you pay for a full 40 foot container to Los Angeles right now? My last three quotes were far apart.',h:9,rep:[]},
{id:'p6',by:'u8',topic:'Worked',tag:'Returns',ago:'1d',t:'Cut "not as described" returns by a third by adding one photo that shows the product next to a hand for size. Cheapest fix I have made all year.',h:44,rep:[]},
{id:'p7',by:'u7',topic:'Question',tag:'Returns',aud:'Circle',ago:'2d',t:'Anyone rewritten images to cut returns? Which photo made the difference?',h:3,rep:[{by:'u1',t:'The scale photo, by far. I will bring the numbers on Thursday.',ago:'1d'}]}
],
vendors:[
{id:'v1',type:'Supplier',name:'Lantern Bay Housewares',where:'Zhejiang, China',makes:'Silicone and kitchen goods',lv:2,reviews:[{r:5,t:'Three orders so far. Bulk matched the approved sample each time, and they sent inspection photos before the balance payment.',by:'u2',ago:'2w'},{r:4,t:'Good quality, but the second order shipped nine days late. They told us in advance.',by:'u3',ago:'1mo'},{r:5,t:'Small first order, no fuss. Answers within a day.',by:'u4',ago:'2mo'}]},
{id:'v7',type:'Supplier',name:'Mekong Form Works',where:'Binh Duong, Vietnam',makes:'Silicone, rubber and moulded plastic',lv:2,reviews:[{r:5,t:'Moved two products here from China. The samples took longer, the bulk was spot on.',by:'u1',ago:'3w'},{r:4,t:'Solid. Ask for the mould cost up front.',by:'u5',ago:'1mo'}]},
{id:'v2',type:'Supplier',name:'Redwick Textiles',where:'Gujarat, India',makes:'Towels, linen and cotton goods',lv:2,flags:1,reviews:[{r:2,t:'Approved sample was 300 GSM, bulk measured 240 GSM. They offered 10% off the next order, not a refund.',by:'u3',ago:'3d'}]},
{id:'v8',type:'Supplier',name:'Tin Orchard Goods',where:'Pune, India',makes:'Kitchen and baking goods',lv:1,reviews:[]},
{id:'v3',type:'Freight',name:'Bluefin Freight Forwarding',where:'Shenzhen and Los Angeles',makes:'Sea freight and customs',lv:2,reviews:[{r:5,t:'Booked a shared container for 12 CBM. The quote matched the final bill to the dollar.',by:'u5',ago:'1w'},{r:4,t:'Clear paperwork, one day late at the port.',by:'u2',ago:'1mo'}]},
{id:'v4',type:'Prep center',name:'Steadyhand Prep',where:'New Jersey, USA',makes:'Labels, bags, storage and forwarding',lv:2,reviews:[{r:4,t:'Labels and poly bags done in two days. Photos of every carton before it left.',by:'u4',ago:'2w'},{r:4,t:'Fine for small brands. Storage fees went up in October with a month of notice.',by:'u8',ago:'1mo'}]},
{id:'v5',type:'Agency',name:'Northgate PPC Studio',where:'Remote',makes:'Amazon and Walmart ads',lv:2,reviews:[{r:3,t:'Cut wasted spend in the first month, then results flattened. Reporting was clear.',by:'u1',ago:'3w'}]},
{id:'v11',type:'Agency',name:'Little Owl Product Photos',where:'Austin, USA',makes:'Main images and lifestyle photos',lv:2,reviews:[{r:5,t:'Fourteen photos in five days. Click-through went up on the first listing we changed.',by:'u12',ago:'1w'},{r:5,t:'They asked for the return reasons first, then planned the photos around them.',by:'u8',ago:'1mo'}]},
{id:'v9',type:'Expert',name:'Clearpath Account Help',where:'Remote',makes:'Appeals and compliance documents',lv:2,reviews:[{r:5,t:'Rewrote my second appeal. Account back in a week.',by:'u10',ago:'1mo'},{r:4,t:'Honest about which cases they would not take.',by:'u9',ago:'2mo'}]},
{id:'v10',type:'Finance',name:'Tidewater Seller Finance',where:'Delaware, USA',makes:'Advances against payouts',lv:2,reviews:[{r:4,t:'Money in two days. The fee was exactly what the first page said.',by:'u11',ago:'3w'}]},
{id:'v6',type:'Tool',name:'Fieldnote Listing Tool',where:'Software',makes:'Bulk listing edits',lv:1,reviews:[{r:4,t:'Saved hours on attribute fixes during the item weight problem.',by:'u5',ago:'1d'}]},
{id:'v12',type:'Freelancer',name:'Marigold Listing Help',where:'Remote',makes:'Listing copy and catalogue work',lv:1,reviews:[{r:4,t:'Did 40 listings in a week. Two needed a second pass.',by:'u7',ago:'2w'}]}
],
reqs:[
{id:'q1',by:'me',type:'Supplier',what:'Silicone baking mats',qty:'2,000 units',where:'Vietnam, India or China',when:'Samples by February',note:'Same thickness as my current sample. Two colours, plain box.',ago:'1d',pick:null,
 quotes:[{biz:'v7',price:1.55,days:21,moq:'1,000',note:'We can send three samples this week. Mould cost is included at 2,000 units.',ago:'5h'},{biz:'v8',price:1.28,days:40,moq:'3,000',note:'Best price at 3,000 units or more.',ago:'8h'}]},
{id:'q2',by:'u4',type:'Supplier',what:'Silicone feeding bibs',qty:'5,000 units',where:'Any country',when:'Ready by March',note:'Food-grade certificate needed. Four colours.',ago:'3h',pick:null,quotes:[]},
{id:'q3',by:'u5',type:'Supplier',what:'Collapsible water bottles',qty:'1,500 units',where:'Vietnam or China',when:'Samples in 3 weeks',note:'600 ml. The logo is printed in one colour.',ago:'6h',pick:null,quotes:[{biz:'v7',price:2.4,days:30,moq:'1,000',note:'',ago:'2h'}]},
{id:'q4',by:'u8',type:'Supplier',what:'Silicone face brushes',qty:'3,000 units',where:'Any country',when:'Ready by April',note:'Matching my current sample.',ago:'2d',pick:'v1',quotes:[{biz:'v1',price:0.92,days:26,moq:'1,000',note:'Sample ships Monday.',ago:'1d'}]}
],
deals:[
{id:'d1',kind:'Shared container',title:'40 ft container, Ningbo to Los Angeles',detail:'About 14 CBM free. Leaves mid-January. The cost is split by volume.',price:'Split by volume',where:'Ningbo, China',by:'u5',int:6},
{id:'d2',kind:'Leftover stock',title:'1,800 silicone baking mats',detail:'New, in cartons, at a prep center in New Jersey. Selling below landed cost to free space.',price:'$1.10 a unit',where:'New Jersey, USA',by:'u2',int:3},
{id:'d4',kind:'Buy together',title:'Poly mailers, 50,000 units',detail:'Three sellers in, looking for two more to reach the next price break.',price:'About 4¢ a unit',where:'Ships from Texas',by:'u8',int:3},
{id:'d3',kind:'Business for sale',title:'Pet grooming brand, 3 years old',detail:'Revenue and account health checked through the connected store. 14 products on Amazon and Walmart.',price:'$500K–1M a year',where:'United States',by:'u1',int:11}
],
claims:[
{id:'c1',title:'Return came back as an empty box',line:'3 units · Amazon US',left:2,worth:87,st:'open',tips:['Weight on the return label against the weight you shipped','Photos of the box as it arrived, label visible','One order per claim'],
 text:'The customer returned an empty box for this order. The return label shows a weight of 0.3 lb. The item ships at 1.9 lb. Photos of the opened box and the label are attached. Please review the refund.'},
{id:'c2',title:'12 units missing from a shipment',line:'Inbound shipment · Amazon US',left:9,worth:204,st:'open',tips:['Supplier invoice for the same product','Proof of delivery with the carton count','The shipment ID in the first line'],
 text:'Shipment received 188 of 200 units. The carrier delivered all 10 cartons, and proof of delivery is attached with the supplier invoice. Please reconcile the 12 missing units.'},
{id:'c3',title:'Damaged in the warehouse',line:'5 units · Amazon US',left:0,worth:96,st:'paid',tips:[],text:''}
],
money:{start:1200,pay:[['Amazon US',3,4820],['Walmart',1,1140],['TikTok Shop',9,2100],['Amazon US',17,6200],['Amazon US',24,4300]],bills:[['Freight invoice',4,1800],['Supplier balance',10,6400],['Ad spend',16,900],['Prep center',25,2600]]},
circle:{name:'Circle 214',members:['me','u1','u7','u12','u9','u10','u11'],
 checkins:[{by:'u1',win:'Walmart sales passed $20K this month.',ask:'What share of sales are you spending on ads for new launches?'},{by:'u7',win:'Holiday stock arrived on time.',ask:'Anyone rewritten images to cut returns? What changed?'}]},
threads:[
{id:'t1',with:'u2',un:true,ago:'22m',msgs:[{f:'them',t:'Saw you have the same Home & Kitchen drop. Are you seeing it in the app only, or on desktop too?'}]},
{id:'t2',with:'circle',un:false,ago:'1d',msgs:[{by:'u7',f:'them',t:'Anyone else want to swap return reasons before Thursday?'},{by:'u1',f:'them',t:'Yes, I will bring mine.'}]},
{id:'t3',with:'v4',un:false,ago:'2d',msgs:[{f:'me',t:'Do you have space for 40 cartons in January?'},{f:'them',t:'Yes. Send the carton sizes and we will quote within a day.'}]},
{id:'t4',with:'v1',buyer:'u8',un:true,ago:'1d',msgs:[{f:'me',t:'Picked your quote. Can the sample ship this week?'},{f:'them',t:'Yes, it leaves on Monday.'},{f:'me',t:'Great. Send me the tracking when you have it.'}]}
],
asks:[{id:'r1',from:'u5',why:'Asked about your shared container plans for January.',ago:'1h'}],
notes:[
{id:'n1',ic:'radar',sev:'r',t:'It\'s not just you. 340 Home & Kitchen sellers see the same sales drop.',ago:'4m',go:['alert','a1'],nw:true},
{id:'n2',ic:'check',sev:'c',t:'12 sellers said your fix for hidden listings worked for them.',ago:'1h',go:['mine',''],nw:true},
{id:'n6',ic:'quote',sev:'',t:'2 quotes are in for silicone baking mats.',ago:'5h',go:['request','q1'],nw:false},
{id:'n5',ic:'star',sev:'',t:'Your review of Lantern Bay Housewares is live. The invoice was checked and deleted.',ago:'1d',go:['business','v1'],nw:false}
],
routes:[
{by:'u4',t:'Open the case from the listing\'s own Fix page, not from Help. It lands with the catalogue team, and a person replied the same day.',w:64},
{by:'u10',t:'Ask for a call back and have one order number ready. Without an order number the call ends early.',w:38},
{by:'u2',t:'If a reply ignores your question, answer the same case with one line and one screenshot. Opening a new case starts you again with the bot.',w:35}
],
bench:[
{k:'Ad spend as a share of sales',you:14,p25:8,med:11,p75:13,max:24,u:'%',good:'low'},
{k:'Return rate',you:4.1,p25:3.2,med:4.6,p75:6.1,max:10,u:'%',good:'low'},
{k:'Conversion rate',you:10.2,p25:9.8,med:12.9,p75:15.6,max:22,u:'%',good:'high'},
{k:'Days of stock on hand',you:48,p25:40,med:62,p75:85,max:120,u:' days',good:'mid'}
],
rules:[
{title:'Storage costs more for slow stock from February',where:'Amazon US',st:'w',you:'12 of your products have units past 180 days.',cost:'About $310 a month more if nothing moves'},
{title:'New photo rule for children\'s products',where:'Amazon US',st:'w',you:'3 of your listings have a box in the main photo.',cost:'They may be hidden until you replace it'},
{title:'Two-day badge needs more regions',where:'Walmart',st:'c',you:'Your warehouses already cover the regions needed.',cost:'Nothing changes for you'}
],
biz:{id:'v1',skip:{},used:3,plan:10,price:49,replies:{}}
}}

/* ---------- version 4: colours, pictures, more posts ---------- */
const COL={me:'#9b1240',u1:'#0b7480',u2:'#a34a12',u3:'#5b3fa8',u4:'#8a5a00',u5:'#1f5a92',u7:'#8c2f5d',u8:'#3c6e3f',u9:'#41525c',u10:'#b03a2e',u11:'#6b5b1e',u12:'#0b6b52',
v1:'#0b5a64',v7:'#24603f',v2:'#8a4d00',v8:'#a33b57',v3:'#1b3f5e',v4:'#6a4a2f',v5:'#5b3fa8',v11:'#3a2f6b',v9:'#1f5a92',v10:'#0b6b52',v6:'#9a3f14',v12:'#8c2f5d'};
const PICS={v1:['pads','spatula','cups','brush','bottlec','boxes'],v7:['brush','bottlec','pads'],v2:['towels','mailers','boxes'],v8:['cups','spatula','pads'],v3:['ship','truck','boxes'],v4:['boxes','mailers','truck'],v5:['screen','coins','scale'],v11:['camera','scale','bottlec','cups'],v9:['shield','letter','screen'],v10:['coins','letter'],v6:['screen','boxes'],v12:['screen','camera']};
const STORY=[
{by:'u8',ago:'2h',sl:[{art:'scale',bg:'#6b3c00',t:'Show the size in one photo',p:'My "not as described" returns fell by a third.',b:'See the post',go:['post','p6']}]},
{by:'u5',ago:'5h',sl:[{art:'ship',bg:'#0b3f4a',t:'14 CBM free in my container',p:'Ningbo to Los Angeles, mid-January. Who wants to share?',b:'See the deal',go:['deal','d1']}]},
{by:'u2',ago:'8h',sl:[{art:'mats',bg:'#6b2a12',t:'Always keep a signed sample',p:'Photo it with the date before you pay for the bulk order.'},{art:'letter',bg:'#083f47',t:'Then put it in the order',p:'One line: the bulk must match the signed sample.'}]}];
function seed5(){const s=seed0();s.v=8;s.day1=false;s.blk={};s.prod=JSON.parse(JSON.stringify(PROD));
s.nav=[{s:'home',p:{}}];s.tab='home';s.story=null;s.seen={};s.gone={};s.fol={};s.new=true;s.posted=false;s.topics=[];s.gs=false;s.set.n.alerts=false;s.ui={x:'All',q:'',sort:'Price',deal:'All',pt:'Posts',bt:'Products',ft:'All'};
const M={p1:['boxes','Walmart stock','Shipping'],p2:['mats','Sample vs bulk','Suppliers'],p3:['letter','Listing back','Account'],p5:['ship','Container price','Shipping'],p6:['scale','Size photo','Returns'],p7:['camera','Better photos','Photos']};
s.posts.forEach(p=>{const m=M[p.id];if(m)[p.art,p.lb,p.cat]=m});
const by=id=>s.posts.find(p=>p.id===id);
s.posts=[by('p2'),by('p6'),by('p1'),by('p3'),
{id:'p8',by:'u12',topic:'Worked',tag:'Photos',cat:'Photos',art:'camera',lb:'New main photo',ago:'9h',t:'Changed only the main photo and nothing else for two weeks. Clicks went up. Test one thing at a time or you never know what did it.',h:27,rep:[{by:'u8',t:'Same here. White background, product a bit bigger.',ago:'7h'}]},
by('p5'),
{id:'p9',by:'u11',topic:'Question',tag:'Money',cat:'Money',art:'coins',lb:'Late payouts',ago:'1d',t:'How do you cover supplier payments when the payout comes a week later? Loan, card, or do you just wait?',h:16,rep:[{by:'u4',t:'I moved supplier balances to the week after payout. Took one phone call.',ago:'20h'}]},
by('p7'),
{id:'p10',by:'u9',topic:'Warning',tag:'Listings',cat:'Account',art:'screen',lb:'Check your listings',ago:'2d',t:'Check your listings after every bulk upload. Mine lost the size field on 14 products and I found out from a customer.',h:21,rep:[]},
{id:'p11',by:'me',topic:'Poll',tag:'Suppliers',cat:'Suppliers',art:'spatula',lb:'Which colour next?',ago:'3d',t:'Which colour would you launch next? I can only order one.',poll:{opts:[['Teal',31],['Red',12],['Both, half each',7]],my:null},h:14,rep:[{by:'u3',t:'Teal. Red looks different in every photo.',ago:'2d',hc:9},{by:'u7',t:'Ask your last 20 buyers, they will tell you.',ago:'2d',hc:4}]},
{id:'p12',by:'me',topic:'Worked',tag:'Listings',cat:'Account',art:'screen',lb:'Item weight fix',ago:'5d',t:'Hidden listing? Add the item weight. Mine came back in two hours.',h:37,rep:[]},
{id:'p13',by:'u10',topic:'Worked',tag:'Shipping',cat:'Shipping',art:'truck',lb:'Earlier cut-off',ago:'3d',t:'Moved my cut-off from 3 pm to 1 pm. Late shipments almost gone.',h:33,rep:[]},
{id:'p15',by:'u2',topic:'Worked',tag:'Suppliers',cat:'Suppliers',art:'towels',lb:'Check the fabric',ago:'4d',t:'Weigh one towel from every carton before you pay the balance. It takes ten minutes and tells you if the fabric got thinner.',h:49,rep:[{by:'u3',t:'Doing this from now on.',ago:'4d'}]},
{id:'p16',by:'u2',topic:'Question',tag:'Photos',cat:'Photos',art:'bottlec',lb:'One photo or three?',ago:'6d',t:'Do you show every colour in one photo, or give each colour its own?',h:11,rep:[]},
{id:'p14',by:'u7',topic:'Question',tag:'Returns',cat:'Returns',lb:'',ago:'4d',t:'What is a normal return rate for toys after the holidays?',h:8,rep:[]},
{id:'p17',by:'u13',topic:'Question',tag:'Etsy',cat:'Account',ago:'7h',mkt:'Etsy',t:'Etsy search dropped my ceramics to page 3 after the fee change. Anyone else seeing this, or did I break something?',h:5,rep:[{by:'u8',t:'Same on my soap listings. Everything under $40 slid. Nothing I changed.',ago:'5h',hc:3}]},
{id:'p18',by:'u13',topic:'Worked',tag:'Ads',cat:'Ads',ago:'2d',mkt:'Etsy',t:'Etsy ads ate the margin on $38 mugs. Turned ads off on anything under $40 and kept them on sets. Ad spend down by half, sales the same.',wk:['Etsy ads ate the margin on $38 mugs','Turned ads off on anything under $40 and kept them on sets','Ad spend down by half, sales the same'],h:19,rep:[]},
{id:'p19',by:'u8',topic:'Question',tag:'TikTok Shop',cat:'Ads',ago:'3h',mkt:'TikTok Shop',t:'TikTok Shop affiliate orders dropped by 40% this week. Did creator commission rules change, or is it just me?',h:7,rep:[]}];
const MKT={p1:'Walmart',p2:'Amazon US',p3:'Amazon US',p5:'Amazon US',p6:'Amazon US',p7:'Amazon US',p8:'Amazon US',p9:'Walmart',p10:'Amazon US',p11:'Amazon US',p12:'Amazon US',p13:'Amazon US',p14:'Amazon US',p15:'Amazon US',p16:'Amazon US'};
const WK={p3:['Listing taken down after an inauthentic complaint','Sent the manufacturer letter and invoices whose quantities matched the orders line by line','Listing back in 11 days'],
p6:['Returns marked "not as described"','Added one photo that shows the product next to a hand for size','Returns down by a third'],
p8:['Low clicks on a listing','Changed only the main photo and nothing else for two weeks','Clicks up. One change at a time tells you what did it'],
p12:['Listing hidden for a missing field','Added the item weight','Back in two hours'],
p13:['Late shipments','Moved the cut-off from 3 pm to 1 pm','Late shipments almost gone'],
p15:['Bulk fabric thinner than the sample','Weighed one towel from every carton before paying the balance','Ten minutes a shipment. The thin batch was caught before payment']};
s.posts.find(p=>p.id==='p2').topic='Question';
s.posts.forEach(p=>{if(MKT[p.id])p.mkt=MKT[p.id];if(WK[p.id])p.wk=WK[p.id];if(p.topic==='Warning')p.since='2 days'});
s.vendors.find(v=>v.id==='v2').reports=[{by:'u3',reason:'Goods did not match the sample',t:'Approved sample was 300 GSM, bulk measured 240 GSM. Asked for a refund, was offered 10% off the next order.',ago:'3d',st:'checking',answer:'We measured the bulk at 285 GSM at the mill. We have asked for a sample from the shipment to test again.'}];
s.vendors.forEach(v=>v.pics=PICS[v.id]||['boxes']);
s.reqs[0].art='pads';[['d1','ship'],['d2','pads'],['d4','mailers'],['d3','brush']].forEach(x=>s.deals.find(d=>d.id===x[0]).art=x[1]);
s.notes=[
{id:'n1',ic:'chart',sev:'r',t:'340 sellers like you see the same sales drop today.',ago:'4m',go:['alert','a1'],nw:true},
{id:'n2',ic:'check',sev:'c',t:'12 sellers said your item weight fix worked for them.',ago:'1h',go:['post','p12'],nw:true},
{id:'n7',ic:'bubble',sev:'',art:'spatula',t:'Quiet Finch 88 commented: "Teal. Red looks different in every photo."',ago:'2d',go:['post','p11'],nw:false},
{id:'n6',ic:'quote',sev:'',art:'pads',t:'2 suppliers sent you a price for silicone baking mats.',ago:'5h',go:['request','q1'],nw:false},
{id:'n5',ic:'star',sev:'',t:'Your review of Lantern Bay Housewares is live. The invoice was checked and deleted.',ago:'1d',go:['business','v1'],nw:false}];
s.notes.splice(2,3,s.notes[3],s.notes[4],s.notes[2]);
return s}

/* ---------- version 6: storefronts, a feed, services, communities, events, news, guides ---------- */
const TYPES6=[['Supplier','Manufacturers','Factories, wholesalers, packaging','box'],['Freight','Freight forwarders','Sea, air and customs','truck'],['Prep center','Prep and storage','Prep centers and 3PLs','store'],['Inspection','Inspection','Factory and pre-shipment checks','eye'],['Agency','Photos and ads','Photographers, ad and listing agencies','image'],['Expert','Account experts','Appeals and compliance','shield'],['Finance','Finance','Lenders and bookkeepers','money'],['Tool','Software','Listing, stock and ad tools','gear'],['Freelancer','Freelancers','Assistants and specialists','user']];
TYPES.length=0;TYPES.push(...TYPES6);
/* What each kind of request asks. [field, label, example, optional, long] */
const RQF={
Supplier:[['rq-w','What do you need?','Silicone baking mats'],['rq-q','How many?','2,000 units'],['rq-d','By when?','February'],['rq-n','Anything they must know','Material, size, country, certificates',1,1]],
Freight:[['rq-w','What are you shipping?','40 cartons of kitchen goods'],['rq-f','From','Ningbo, China'],['rq-t','To','Amazon warehouse, California'],['rq-q','Volume or weight','6 CBM or 900 kg'],['rq-d','Ready on','20 January'],['rq-n','Mode and extras','Sea or air, customs, insurance, door delivery',1,1]],
'Prep center':[['rq-w','What needs doing?','Labels, poly bags and forwarding to Amazon'],['rq-q','Units a month','3,000'],['rq-t','Near','New Jersey, or any East Coast'],['rq-d','Starting','February'],['rq-n','Anything else','Carton sizes, storage needed, bundling',1,1]],
Inspection:[['rq-w','What is being checked?','2,000 silicone mats before shipment'],['rq-f','Factory city','Zhejiang, China'],['rq-d','Date','Week of 12 January'],['rq-n','What to check','Thickness, colour match to the sample, carton count',1,1]],
Agency:[['rq-w','What do you need?','Seven listing photos for a bottle'],['rq-q','How many?','7 images, 1 video'],['rq-d','By when?','End of January'],['rq-n','Brief','Style, examples, what the listing is for',1,1]],
Expert:[['rq-w','What happened?','Inauthentic complaint on one listing'],['rq-d','Deadline','Appeal due in 5 days'],['rq-n','Details','What you have sent already',1,1]],
Finance:[['rq-w','What do you need?','Advance against the next payout'],['rq-q','Amount','$20,000'],['rq-d','By when?','This week'],['rq-n','Details','Marketplaces, monthly sales range',1,1]],
Tool:[['rq-w','What should it do?','Bulk edit listing attributes'],['rq-n','Details','Marketplaces, catalogue size',1,1]],
Freelancer:[['rq-w','What needs doing?','Rewrite 40 listings'],['rq-q','How much work?','40 listings'],['rq-d','By when?','Two weeks'],['rq-n','Details','Tone, examples, access needed',1,1]]};
const INSPECT6=[
{id:'v13',type:'Inspection',name:'Harbor Check Inspections',where:'Shenzhen, China',makes:'Pre-shipment and in-line checks, any province',lv:2,reviews:[{r:5,t:'Caught a thinner batch the day before our balance payment. Report with photos in six hours.',by:'u2',ago:'1w'},{r:5,t:'Booked with three days notice. Clear checklist, no surprises on the bill.',by:'u1',ago:'1mo'}]},
{id:'v14',type:'Inspection',name:'Sunline QC',where:'Ho Chi Minh City, Vietnam',makes:'Factory audits and pre-shipment checks in Vietnam',lv:2,reviews:[{r:4,t:'Good report, a day later than promised.',by:'u5',ago:'3w'}]}];
PROD.v13=[['Pre-shipment check','$220 a day',''],['In-line check','$220 a day',''],['Factory audit','$480','']];PROD.v14=[['Pre-shipment check','$190 a day',''],['Factory audit','$420','']];
CHK.v13=['2 Feb 2026','9 Mar 2026'];CHK.v14=['11 Jul 2026','2 Sep 2026'];
COL.me='#0e7c6b';COL.v13='#1f5a92';COL.v14='#24603f';PICS.v13=['shield','boxes','camera'];PICS.v14=['shield','truck'];
/* Storefronts: a seller's brand, under its real name. The person behind it stays an alias in Threads. */
const SHOPS=[
{id:'s1',name:'Hearth & Ladle',cat:'Home & Kitchen',mk:['amz','wm'],city:'Austin, USA',since:2019,about:'Kitchen tools made to last. On Amazon and Walmart since 2019.',fol:1240,whole:true,products:[['Silicone baking mats, 3-pack','$14.99'],['Spatula set','$12.99'],['Measuring cups','$9.99']]},
{id:'s2',name:'Petal Lane Beauty',cat:'Beauty & Personal Care',mk:['amz','tt'],city:'Los Angeles, USA',since:2022,about:'Skin tools and brushes. Most of our orders come from TikTok Shop.',fol:3860,whole:true,products:[['Silicone face brush','$11.99'],['Travel bottle set','$13.49']]},
{id:'s3',name:'Cedar Paws',cat:'Pet Supplies',mk:['amz','sh'],city:'Denver, USA',since:2018,about:'Gear for dogs that hike.',fol:2100,whole:false,products:[['Collapsible dog bowl','$8.99'],['Travel water bottle','$15.99']]},
{id:'s4',name:'Nimbus Baby',cat:'Baby',mk:['amz','wm','tt'],city:'Toronto, Canada',since:2017,about:'Feeding and bath time, tested by actual toddlers.',fol:5400,whole:true,products:[['Silicone feeding bibs, 4 colours','$16.99'],['Suction bowl set','$18.99']]},
{id:'s5',name:'Trail Forge Gear',cat:'Sports & Outdoors',mk:['amz','eb'],city:'Salt Lake City, USA',since:2020,about:'Bottles and packs for long days out.',fol:980,whole:false,products:[['Collapsible water bottle, 600 ml','$17.99']]},
{id:'s6',name:'Glaze & Ember Ceramics',cat:'Handmade',mk:['et'],city:'Karachi, Pakistan',since:2021,about:'Hand-thrown mugs and plates, fired in Karachi, shipped anywhere.',fol:760,whole:false,products:[['Winter mug set of two','$38'],['Serving plate','$29']]},
{id:'s7',name:'Bright Block Toys',cat:'Toys & Games',mk:['amz'],city:'Lahore, Pakistan',since:2022,about:'Wooden building sets, made in Lahore.',fol:420,whole:true,products:[['Building set, 120 pieces','$34.99']]},
{id:'s8',name:'Ledger Office Co',cat:'Office Products',mk:['amz','wm'],city:'Chicago, USA',since:2016,about:'Desk things that do not break.',fol:1500,whole:true,products:[['Desk organiser','$21.99'],['Label set','$7.99']]},
{id:'sme',name:'Maple Kitchen Co',cat:'Home & Kitchen',mk:['amz','wm'],city:'Austin, USA',since:2020,about:'Silicone kitchen tools in colours you actually want on the counter.',fol:310,whole:true,mine:true,products:[['Collapsible bottles, teal','$16.99'],['Baking mats, 2-pack','$12.99'],['Silicone brush set','$9.99']]}];
const FPOSTS=[
{id:'f1',shop:'s2',kind:'behind',art:'boxes',t:'How we pack 2,000 orders a day with four people. Yes, the tape gun is the secret.',lk:412,cm:[['s1','Which tape gun?'],['s4','The carton wall is very satisfying.']],ago:'1h'},
{id:'f2',shop:'s1',kind:'launch',art:'mats',t:'New: the 3-pack of baking mats. Thicker edge, same price. On Amazon and Walmart from today.',lk:286,cm:[],ago:'3h'},
{id:'f3',shop:'s4',kind:'milestone',art:'cups',t:'10,000 orders on Walmart. Thank you. The first 1,000 took eight months. The last 1,000 took nine days.',lk:930,cm:[['s8','Congratulations.'],['s2','What changed between the two?']],ago:'5h'},
{id:'f4',shop:'s6',kind:'launch',art:'cups',t:'Winter mug set. Two mugs, one glaze we have been chasing for a year.',lk:154,cm:[['s4','Beautiful glaze.']],ago:'9h'},
{id:'f5',shop:'s1',kind:'wholesale',art:'pads',t:'Wholesale: 500 units and up, 40% off retail. Message the store for the sheet.',lk:88,cm:[],ago:'1d'},
{id:'f6',shop:'s5',kind:'behind',art:'ship',t:'First full container landed in Long Beach. 11 weeks door to door. Ask us anything about the paperwork.',lk:203,cm:[['s3','What did customs ask for?']],ago:'1d'},
{id:'f7',shop:'sme',kind:'launch',art:'bottlec',t:'Collapsible bottles in teal, finally back in stock.',lk:41,cm:[['s1','That colour.']],ago:'2d'},
{id:'f8',shop:'s7',kind:'offer',art:'boxes',t:'20% off the 120-piece set this week on Amazon. The code is on the listing.',lk:67,cm:[],ago:'2d'},
{id:'f9',shop:'s8',kind:'behind',art:'screen',t:'We rewrote every listing title this month. Clicks up on 14 of 20. The other six are being rewritten again.',lk:131,cm:[['s2','Do you test them against each other?']],ago:'3d'},
{id:'f10',shop:'s3',kind:'launch',art:'bottlec',t:'Travel water bottle, now with a clip that actually holds.',lk:119,cm:[],ago:'4d'}];
/* Communities form by place, marketplace and topic. Category is a tag. Linked communities share events. */
const COMS=[
{id:'c1',name:'Pakistan Amazon Sellers',kind:'Country',n:12400,joined:true,about:'Sellers in Pakistan selling abroad. Payments, LLCs, freight out of Karachi and Lahore.',links:['c2','c3'],tags:['Amazon US','Freight','Money and payouts']},
{id:'c2',name:'Karachi Sellers',kind:'City',n:2300,joined:true,about:'Meetups, shared containers out of Karachi port, local prep.',links:['c1'],tags:['Freight','Suppliers']},
{id:'c3',name:'Lahore Sellers',kind:'City',n:1900,joined:false,about:'A meetup every month. Sourcing trips, Amazon and Etsy.',links:['c1'],tags:['Suppliers','Handmade']},
{id:'c4',name:'Walmart Sellers',kind:'Marketplace',n:8100,joined:true,about:'WFS, payouts, the two-day badge, Walmart ads.',links:[],tags:['Walmart']},
{id:'c5',name:'TikTok Shop Sellers',kind:'Marketplace',n:9600,joined:false,about:'Creators, affiliates, samples, live selling.',links:[],tags:['TikTok Shop','Creators and affiliates']},
{id:'c6',name:'Sourcing from China',kind:'Topic',n:15200,joined:true,about:'Factories, samples, inspections, payment terms.',links:['c2'],tags:['Suppliers']},
{id:'c7',name:'PPC and Ads',kind:'Topic',n:11000,joined:false,about:'Campaign structure, bids, what ad cost is normal.',links:[],tags:['Ads']},
{id:'c8',name:'Suspensions and Appeals',kind:'Topic',n:6700,joined:false,about:'Plans of action, papers, what got accounts back.',links:[],tags:['Account and listings']},
{id:'c9',name:'Etsy and Handmade',kind:'Marketplace',n:5300,joined:false,about:'Search, fees, photos, shipping small things far.',links:['c3'],tags:['Etsy','Handmade']}];
const EVENTS=[
{id:'e1',com:'c3',t:'Lahore sellers meetup, January',kind:'meetup',d:9,time:'4 pm',where:'Liberty, Lahore. The exact place is sent to people going.',host:'u7',going:38,me:false,about:'Sourcing trip debrief, the Q1 fee changes, and who is sharing a container in February.'},
{id:'e2',com:'c1',t:'Live: the Q1 FBA fee changes, line by line',kind:'online',d:2,time:'9 pm PKT',where:'Online, in the community',host:'u4',going:214,me:true,about:'Forty minutes, then questions. The storage fee change and what it costs a 2,000-unit seller.'},
{id:'e3',com:'c2',t:'Karachi port: shared container planning',kind:'meetup',d:16,time:'6 pm',where:'Clifton, Karachi',host:'u5',going:22,me:false,about:'Who is shipping in February, which forwarders quoted, and splitting a 40 ft.'},
{id:'e4',com:'c6',t:'Live: a factory inspection, on camera',kind:'online',d:5,time:'11 am your time',where:'Online, in the community',host:'u2',going:156,me:false,about:'An inspector walks through a silicone factory and shows what gets checked before a balance payment.'},
{id:'e5',com:'c4',t:'Walmart ads clinic',kind:'online',d:12,time:'7 pm your time',where:'Online, in the community',host:'u1',going:64,me:false,about:'Bring one campaign. We look at it together.'}];
/* News is a thread too. Sample items, not real announcements. */
const NEWS6=[
{id:'nw1',by:'news',topic:'News',src:'Amazon Seller Central',mkt:'Amazon US',ago:'40m',t:'Low-inventory fee waived for new products for their first 180 days',why:'If you launch in Q1, the fee that hit slow launches last year is off for six months.',h:0,rep:[{by:'u2',t:'Finally. Launching two products in February because of this.',ago:'30m',hc:4}]},
{id:'nw2',by:'news',topic:'News',src:'Walmart Marketplace',mkt:'Walmart',ago:'6h',t:'WFS inbound: new carton label format from 1 February',why:'Old labels are refused at the dock after the date. Reprint anything still in transit.',h:0,rep:[]},
{id:'nw3',by:'news',topic:'News',src:'TikTok Shop',mkt:'TikTok Shop',ago:'1d',t:'Affiliate commission floor rises to 10% in Beauty',why:'Creators drop products under 10%. Check your rate card before the weekend.',h:0,rep:[{by:'u8',t:'This explains my 40% drop. Raised to 12% and orders came back in two days.',ago:'20h',hc:9}]},
{id:'nw4',by:'news',topic:'News',src:'Etsy',mkt:'Etsy',ago:'2d',t:'Search now weighs the shipping price more for items under $35',why:'Free shipping on small items is worth it again.',h:0,rep:[]}];
const GUIDES6=[
{id:'g1',by:'u2',topic:'Guide',tag:'Suppliers',cat:'Suppliers',mkt:'Amazon US',ago:'8h',t:'How I pay a new factory without losing the deposit',steps:['Ask for the business licence and match the name to the bank account. Different name, no deposit.','Pay 30% only after a signed, photographed sample with the date in the photo.','Put one line in the order: the bulk must match the signed sample or the balance is not due.','Book a third-party inspection for the day before the balance payment. About $220.','Pay the balance only after the inspection report, never after the factory\'s own photos.'],h:212,rep:[{by:'u3',t:'Step 4 would have saved me $9,000 this year.',ago:'6h',hc:14}]},
{id:'g2',by:'u4',topic:'Guide',tag:'Account trouble',cat:'Account',mkt:'Amazon US',ago:'3d',t:'The appeal that got my account back in 11 days',steps:['Name the real cause in the first line. Not "we take this seriously".','List every fix with a date, in the past tense.','Attach invoices whose quantities match units sold, line by line.','Same store name and address on every paper. A mismatch is the usual reason for a refusal.','Send once. Do not reopen the case every day.'],h:388,rep:[]}];
const CPOSTS6=[
{id:'cp1',by:'u5',topic:'Question',tag:'Freight',cat:'Shipping',com:'c2',mkt:'Amazon US',ago:'50m',t:'Anyone shipping out of Karachi in the first week of February? I have 9 CBM and want to split a 40 ft.',h:0,rep:[{by:'u1',t:'Yes, about 12 CBM. Let us talk at the meetup.',ago:'30m',hc:2}]},
{id:'cp2',by:'u1',topic:'Warning',tag:'Walmart',cat:'Shipping',com:'c4',mkt:'Walmart',since:'today',ago:'2h',t:'WFS is already refusing cartons with the old label format, two weeks before the date. Reprint now.',h:17,rep:[]},
{id:'cp3',by:'u7',topic:'Question',tag:'Money',cat:'Money',com:'c1',mkt:'Amazon US',ago:'1d',t:'Which bank in Pakistan is clearing Amazon payouts fastest right now?',h:0,rep:[{by:'u13',t:'Meezan, two days this month.',ago:'20h',hc:6},{by:'u5',t:'Payoneer to HBL, same day.',ago:'18h',hc:3}]}];
const REQ6={id:'q5',by:'me',type:'Freight',what:'40 cartons of kitchen goods',qty:'6 CBM',when:'Ready 20 January',where:'',spec:[['From','Ningbo, China'],['To','Amazon warehouse, California']],note:'Sea freight, customs included.',ago:'2h',pick:null,quotes:[{biz:'v3',price:1180,days:32,moq:'',inco:'DDP',valid:7,note:'Door to Amazon, customs and ISF included. Sailing 24 January.',ago:'1h'}]};
function seed(){const s=seed5();s.v=8;s.nav=[{s:'threads',p:{}}];s.tab='threads';
 Object.assign(s.ui,{ft:'All',fk:'All',st:'Posts',ct:'Posts',ib:'Chats',ss:'All',sc:''});
 const cp=x=>JSON.parse(JSON.stringify(x));
 s.shops=cp(SHOPS);s.fposts=cp(FPOSTS);s.coms=cp(COMS);s.events=cp(EVENTS);s.fol={s1:true,s4:true};s.lk={};
 const AG={a1:'20m',a2:'1d',a3:'5h',a5:'1d',a4:'2d'};s.alerts.forEach(a=>a.ago=AG[a.id]||'1d');
 s.posts.unshift(...cp(NEWS6),...cp(GUIDES6),...cp(CPOSTS6));s.vendors.push(...cp(INSPECT6));s.vendors.forEach(v=>v.pics=PICS[v.id]||['boxes']);s.prod=cp(PROD);
 s.reqs.unshift(cp(REQ6));s.me.nostore=false;
 s.threads.unshift({id:'t5',with:'s1',shop:true,un:true,ago:'3h',msgs:[{f:'me',t:'Hi, could you send the wholesale sheet for the baking mats?'},{f:'them',t:'Sure. 500 units at $8.90, 1,000 at $8.20. Ships from Austin in three days.'}]});
 return s}
