/* PixelNest Digital: everything on the page that is not 3D. Works fully without WebGL. */
"use strict";
/* ---------- helpers ---------- */
const $id=id=>document.getElementById(id),fire=(n,d)=>dispatchEvent(new CustomEvent(n,{detail:d}));
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const again=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};

/* ---------- packages and prices ---------- */
{
  const SOC=[
    {k:"Starter",t:"Get noticed",p:"₹4,999",per:"/month",f:[["8 designed posts",1],["2 edited Reels",1],["Captions + hashtags",1],["Content calendar",0],["Comment & DM replies",0],["Monthly report (basic)",1]],fit:"Small shops & new businesses"},
    {k:"Growth",t:"Grow your following",p:"₹9,999",per:"/month",hot:1,f:[["12 designed posts",1],["6 edited Reels",1],["3 Stories a week",1],["Content calendar",1],["Comment & DM replies",1],["Monthly report",1]],fit:"Cafés, salons, clinics, gyms"},
    {k:"Premium",t:"Lead your market",p:"₹17,999",per:"/month",f:[["15 designed posts",1],["10 edited Reels",1],["Daily Stories",1],["1 on-site shoot in Bhubaneswar",1],["Ad campaign management",1],["Report + strategy call",1]],fit:"Restaurants, showrooms, institutes"}];
  const WEB=[
    {k:"Basic",t:"One-page website",p:"₹7,999",per:"one-time",f:[["1–3 pages",1],["Mobile-friendly",1],["WhatsApp button + Google Maps",1],["Contact form",1],["Domain + hosting (about ₹3,500/yr extra)",0],["15 days free support",1]],fit:"Ready in 5–7 days"},
    {k:"Business",t:"Professional website",p:"₹16,999",per:"one-time",hot:1,f:[["5–7 pages, custom design",1],["Basic SEO + Google Business",1],["WhatsApp, Maps, contact form",1],["Domain + hosting for year 1",1],["1 month free support",1]],fit:"Ready in 2–3 weeks"},
    {k:"Online Store",t:"Sell online",p:"₹34,999",per:"one-time",f:[["Up to 50 products",1],["Razorpay / UPI payments",1],["Order management + training",1],["Domain + hosting for year 1",1],["2 months free support",1]],fit:"Ready in 3–4 weeks"},
    {k:"Custom",t:"Built for you",p:"₹59,999+",per:"quoted",f:[["Bookings, portals, web apps",1],["Custom features",1],["Domain + hosting for year 1",1],["3 months free support",1]],fit:"Timeline quoted"}];
  const CARE=[{k:"Basic Care",p:"₹999",per:"/month",alt:"or ₹9,999/year",f:["Hosting kept running","Backups + security updates","2 small edits a month"]},{k:"Pro Care",p:"₹2,499",per:"/month",alt:"",f:["Everything in Basic Care","6 edits a month","Monthly speed & SEO check","Priority same-day support"]}];
  const COMBO=[
    {k:"Starter Combo",t:"Get online",inc:"Basic website + Starter social media",fw:["1–3 page website, mobile-friendly","WhatsApp button + Google Maps","Contact form","Domain + hosting for year 1"],fs:["8 designed posts + 2 edited Reels","Captions + hashtags","Instagram & Facebook profile setup","Basic monthly report"],fb:["Free website maintenance","Same look on website & Instagram"],up:{a:"₹5,999",an:"website (save ₹2,000)",b:"₹4,999",bn:"/month"},em:{a:"₹1,999",an:"setup",b:"₹5,999",bn:"/month for 12 months"},after:"₹4,999/month after year 1"},
    {k:"Growth Combo",t:"Grow online",hot:1,inc:"Business website + Growth social media",fw:["5–7 pages, custom design","Basic SEO + Google Business","WhatsApp, Maps, contact form","Domain + hosting for year 1"],fs:["12 designed posts + 6 edited Reels","3 Stories a week","Content calendar","Comment & DM replies","Monthly report"],fb:["Free website maintenance","Brand kit: colours, fonts, post templates","2 website updates a month"],up:{a:"₹11,999",an:"website (save ₹5,000)",b:"₹9,999",bn:"/month"},em:{a:"₹2,999",an:"setup",b:"₹11,499",bn:"/month for 12 months"},after:"₹9,999/month after year 1"},
    {k:"Premium Combo",t:"Lead online",inc:"Online store + Premium social media",fw:["Online store, up to 50 products","Razorpay / UPI payments","Order management + training","Domain + hosting for year 1"],fs:["15 designed posts + 10 edited Reels","Daily Stories","1 on-site shoot a month in Bhubaneswar","Ad campaign management","Report + strategy call"],fb:["Free Pro Care maintenance","Brand kit","Priority same-day support"],up:{a:"₹24,999",an:"website (save ₹10,000)",b:"₹17,999",bn:"/month"},em:{a:"₹4,999",an:"setup",b:"₹20,999",bn:"/month for 12 months"},after:"₹17,999/month after year 1"}];
  const ADD=[["Extra Reel","₹999"],["Half-day shoot","₹2,499"],["Google Business setup","₹1,499"],["Ads management","15% of ad budget (min ₹2,500)"]];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const feat=f=>'<ul class="feat">'+f.map(([x,ok])=>'<li class="'+(ok?"":"no")+'">'+esc(x)+'</li>').join("")+'</ul>';
  const cfeat=o=>[["Website",o.fw],["Social media, every month",o.fs],["Bonus",o.fb]].map(([g,l])=>'<div class="cgroup">'+esc(g)+'</div><ul class="feat c">'+l.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>').join("");
  const btn=(hot,svc,msg)=>'<a class="btn'+(hot?"":" ghost")+'" href="#contact" data-svc="'+esc(svc)+'" data-msg="'+esc(msg)+'">Get a quote</a>';
  const card=(o,svc,msg)=>'<div class="plan'+(o.hot?" hot":"")+'">'+(o.hot?'<span class="badge">Most popular</span>':'')+'<div class="tg">'+esc(o.k)+'</div><h3>'+esc(o.t)+'</h3><div class="price">'+esc(o.p)+'<span>'+esc(o.per)+'</span></div><div class="fit">'+esc(o.fit)+'</div>'+feat(o.f)+btn(o.hot,svc,msg)+'</div>';
  document.getElementById("pk-social").innerHTML='<div class="plans">'+SOC.map(o=>card(o,"Social media management","I'm interested in the "+o.k+" social media plan ("+o.p+"/month).")).join("")+'</div><div class="addons"><b>Add-ons</b>'+ADD.map(([a,b])=>'<span>'+esc(a)+' <em>'+esc(b)+'</em></span>').join("")+'</div>';
  document.getElementById("pk-web").innerHTML='<div class="plans four">'+WEB.map(o=>card(o,"Website building","I'm interested in the "+o.k+" website ("+o.p+").")).join("")+'</div><h3 class="subh">Website maintenance</h3><div class="care">'+CARE.map(c=>'<div class="carecard"><div><div class="tg">'+esc(c.k)+'</div><div class="price sm">'+esc(c.p)+'<span>'+esc(c.per)+'</span></div>'+(c.alt?'<div class="fit">'+esc(c.alt)+'</div>':'')+'</div><ul class="feat">'+c.f.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>').join("")+'<div class="carecard renew"><div class="tg">Domain + hosting renewal</div><div class="price sm">₹3,999<span>/year</span></div><div class="fit">From year 2, free on any care plan</div></div></div>';
  const comboPanel=document.getElementById("pk-combo");
  const drawCombo=mode=>{
    comboPanel.innerHTML='<div class="paytoggle" role="group" aria-label="Payment option"><button type="button" data-mode="up" aria-pressed="'+(mode==="up")+'">Pay upfront</button><button type="button" data-mode="em" aria-pressed="'+(mode==="em")+'">Easy monthly</button></div>'
    +'<p class="paynote">'+(mode==="up"?"Pay for the website once at a combo discount, then a monthly fee for social media. Minimum 6 months.":"No big payment at the start: the website cost is spread over 12 months. After year 1 the website is fully paid and the price drops.")+'</p>'
    +'<div class="plans">'+COMBO.map(o=>{const x=o[mode];return '<div class="plan'+(o.hot?" hot":"")+'">'+(o.hot?'<span class="badge">Most popular</span>':'')+'<div class="tg">'+esc(o.k)+'</div><h3>'+esc(o.t)+'</h3><div class="fit">'+esc(o.inc)+'</div><div class="pline"><span class="big">'+esc(x.a)+'</span> '+esc(x.an)+'</div><div class="pline plus">+ <span class="big">'+esc(x.b)+'</span> '+esc(x.bn)+'</div>'+cfeat(o)+(mode==="em"?'<div class="after">'+esc(o.after)+'</div>':'<div class="after">Minimum 6 months of social media</div>')
      +btn(o.hot,"Both","I'm interested in the "+o.k+" ("+(mode==="up"?"Pay upfront: "+x.a+" website + "+x.b+"/month":"Easy monthly: "+x.a+" setup + "+x.b+"/month for 12 months")+").")+'</div>'}).join("")+'</div>';
  };
  drawCombo("up");
  comboPanel.addEventListener("click",e=>{const b=e.target.closest("[data-mode]");if(b)drawCombo(b.dataset.mode);});
  const tabs=[...document.querySelectorAll(".tab")];
  tabs.forEach((t,i)=>t.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const n=tabs[(i+d+tabs.length)%tabs.length];n.focus();n.click()}));
  const show=name=>{tabs.forEach(t=>{const on=t.dataset.tab===name;t.setAttribute("aria-selected",String(on));document.getElementById("pk-"+name.replace("social","social")).hidden=false;});["social","web","combo"].forEach(n=>document.getElementById("pk-"+n).hidden=n!==name);};
  tabs.forEach(t=>t.addEventListener("click",()=>{show(t.dataset.tab);dispatchEvent(new Event("x:tab"))}));
  show("social");
  document.getElementById("packages").addEventListener("click",e=>{const a=e.target.closest("a[data-svc]");if(!a)return;const s=document.getElementById("f-svc"),m=document.getElementById("f-msg");if(s)s.value=a.dataset.svc;if(m)m.value=a.dataset.msg;});
}

/* ---------- sample projects and their pop-up ---------- */
{
  const T=(x,y,s,c,t,w,extra)=>'<text x="'+x+'" y="'+y+'" font-family="Bricolage,sans-serif" font-weight="'+(w||700)+'" font-size="'+s+'" fill="'+c+'" text-anchor="middle"'+(extra||'')+'>'+t+'</text>';
  const tile=b=>'<svg viewBox="0 0 100 100" aria-hidden="true">'+b+'</svg>';
  let beans='';for(let i=0;i<9;i++){const x=18+(i%3)*32,y=20+Math.floor(i/3)*30,r=(i*47)%180;beans+='<g transform="rotate('+r+' '+x+' '+y+')"><ellipse cx="'+x+'" cy="'+y+'" rx="11" ry="7.5" fill="#8a5232"/><path d="M'+(x-9)+' '+y+' Q'+x+' '+(y-4)+' '+(x+9)+' '+y+'" stroke="#3e2214" stroke-width="1.6" fill="none"/></g>'}
  const after=[
    '<rect width="100" height="100" fill="#c98b5a"/><circle cx="48" cy="52" r="33" fill="#f4ece1"/><circle cx="48" cy="52" r="26" fill="#9a5b34"/><path d="M48 66C35 56 37 44 45 46C47 47 48 50 48 50C48 50 49 47 51 46C59 44 61 56 48 66Z" fill="#f4ece1"/><path d="M81 45a10 10 0 0 1 0 15" stroke="#f4ece1" stroke-width="5" fill="none"/>',
    '<rect width="100" height="100" fill="#1f6f4a"/>'+T(50,44,19,'#f4ece1','NEW')+T(50,64,19,'#f4ece1','MENU')+T(50,84,7,'#bfe3cf','Brew Lane Cafe',500),
    '<rect width="100" height="100" fill="#f3d9b1"/><ellipse cx="50" cy="67" rx="38" ry="9" fill="#fff" opacity=".75"/><path d="M16 62Q50 18 84 62Q66 51 50 53Q34 51 16 62Z" fill="#d08a3a"/><path d="M36 38l5 13M50 32v17M64 38l-5 13" stroke="#a8622a" stroke-width="2.5" stroke-linecap="round"/>',
    '<rect width="100" height="100" fill="#fffaf3"/>'+T(50,46,12,'#8a5232','But first,',500,' font-style="italic"')+T(50,66,18,'#5a3420','coffee.'),
    '<rect width="100" height="100" fill="#2c7a5b"/><path d="M60 14l-6 30" stroke="#fff" stroke-width="3"/><path d="M34 26h32l-5 58h-22z" fill="#e6c79c"/><path d="M34 26h32l-1 12h-30z" fill="#f4ece1"/><rect x="41" y="48" width="9" height="9" rx="2" fill="#fff" opacity=".6"/><rect x="51" y="58" width="8" height="8" rx="2" fill="#fff" opacity=".5"/>',
    '<rect width="100" height="100" fill="#e9a24a"/>'+T(50,50,22,'#fff','2 for 1')+T(50,70,12,'#5a3420','Fridays',600),
    '<rect width="100" height="100" fill="#a7683f"/><rect x="14" y="14" width="40" height="40" rx="4" fill="#f3d9b1"/><path d="M34 14v40M14 34h40" stroke="#a7683f" stroke-width="3"/><rect x="66" y="60" width="16" height="22" rx="3" fill="#5a3420"/><ellipse cx="68" cy="50" rx="7" ry="12" fill="#2c7a5b" transform="rotate(-20 68 50)"/><ellipse cx="80" cy="50" rx="7" ry="12" fill="#1f6f4a" transform="rotate(20 80 50)"/><rect x="10" y="70" width="46" height="5" rx="2" fill="#5a3420"/><rect x="30" y="74" width="5" height="18" fill="#5a3420"/>',
    '<rect width="100" height="100" fill="#5a3420"/>'+beans,
    '<rect width="100" height="100" fill="#1f6f4a"/><circle cx="50" cy="44" r="17" fill="#f4ece1"/><path d="M45 35l14 9-14 9z" fill="#1f6f4a"/>'+T(50,82,9,'#f4ece1','Behind the bar',600)
  ];
  const greys=['#b9b6b0','#8f949a','#d4cfc6','#a3a09a','#c8c3bb','#7f858b','#bdb7ad','#9da2a6','#cfcac1'];
  const before=greys.map((g,i)=>'<rect width="100" height="100" fill="'+g+'"/>'+(i===4?T(50,55,11,'#555','open today!!',400):'<path d="M18 78l22-26 14 16 10-10 18 20z" fill="#fff" opacity=".35"/><circle cx="70" cy="30" r="8" fill="#fff" opacity=".35"/>'));
  const feed=(state,fs)=>'<div class="fwrap" style="--fs:'+fs+'"><div class="ig-top"><i></i><div><b>brewlane.cafe</b><span>'+(state==='before'?'Before: random phone photos':'After: one style, planned content')+'</span></div></div><div class="feed">'+(state==='before'?before:after).map(tile).join('')+'</div></div>';
  const cake='<svg viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="60" cy="98" rx="52" ry="9" fill="#e7c9a6"/><rect x="22" y="56" width="76" height="40" rx="6" fill="#7a3e22"/><rect x="22" y="70" width="76" height="6" fill="#f3d9b1"/><rect x="30" y="30" width="60" height="30" rx="6" fill="#a0522d"/><path d="M30 36h60v6c-4 0-4 8-8 8s-4-8-8-8-4 10-8 10-4-10-8-10-4 8-8 8-4-8-8-8-4 6-8 6-4-6-4-6z" fill="#fffaf3"/><circle cx="60" cy="24" r="6" fill="#c0262d"/><path d="M60 18q3-8 9-10" stroke="#2c7a5b" stroke-width="2" fill="none"/><path d="M22 62h76v4c-5 0-5 7-10 7s-5-7-10-7-5 9-10 9-5-9-10-9-5 7-10 7-5-7-10-7-5 5-10 5-6-5-6-5z" fill="#fffaf3"/></svg>';
  const prod=(c1,c2,n,p)=>'<div><svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" rx="5" fill="#f6efe6"/><ellipse cx="30" cy="31" rx="20" ry="4" fill="#e7c9a6"/><rect x="14" y="14" width="32" height="17" rx="4" fill="'+c1+'"/><rect x="14" y="14" width="32" height="5" rx="2" fill="'+c2+'"/></svg><b>'+n+'</b><span>'+p+'</span></div>';
  const site=fs=>'<div class="site2" style="--fs:'+fs+'"><div class="s2bar"><i></i><i></i><i></i><span>sweetcrumb.in</span></div><div class="s2nav"><b>Sweet Crumb</b><span>Menu</span><span>Custom cakes</span><span>Visit</span><em>Order</em></div><div class="s2hero"><div><h4>Fresh cakes, baked every morning.</h4><p>Order online for pickup or home delivery, or WhatsApp us for custom birthday cakes.</p><span class="s2btn">Order online</span></div>'+cake+'</div><div class="s2prod">'+prod('#5a3420','#3b2417','Chocolate truffle','₹650')+prod('#b3263a','#fffaf3','Red velvet','₹720')+prod('#e9a24a','#c0262d','Fruit tart','₹480')+'</div><div class="s2foot"><span>Free delivery within 5 km</span><span>Open 8 AM to 9 PM</span></div></div>';
  const plank='<svg viewBox="0 0 120 60" aria-hidden="true"><rect x="0" y="50" width="120" height="6" rx="3" fill="#fff" opacity=".3"/><circle cx="96" cy="28" r="7" fill="#fff"/><path d="M88 32L24 44" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M84 34l2 16M24 44l-6 6" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>';
  const reel=fs=>'<div class="rphone" style="--fs:'+fs+'"><div class="rscreen"><div class="bars"><i></i><i></i><i></i></div>'+
    '<div class="scene"><p>Workout tip</p><h5>5-minute core burn</h5>'+plank+'<p>Hold for 40 seconds. Rest 20. Repeat 5 times.</p></div>'+
    '<div class="scene"><p>Coach explains</p><h5>3 squat mistakes</h5><ol><li>Knees falling inward</li><li>Heels lifting off</li><li>Rounding your back</li></ol></div>'+
    '<div class="scene" style="text-align:center"><p>IronLeaf Fitness</p><h5>Launch week</h5><p>First class free.<br>Book from the link in bio.</p></div>'+
    '<div class="rhandle"><b>@ironleaf.fitness</b><br>Save this for your next workout</div></div></div>';
  const P=[
    {k:'Social media',cls:'',th:'th-feed',demo:fs=>feed('after',fs),title:'Cafe feed makeover',client:'Brew Lane Cafe (sample project)',brief:'A neighbourhood cafe posting random phone photos with no plan or common style.',did:['Chose a warm green and caramel palette','Designed post templates for menu, offers and quotes','Planned a monthly mix of product, offer and behind-the-scenes posts','Wrote captions and set up highlight covers'],del:'9-post launch grid, 3 templates, content calendar',ba:true},
    {k:'Website',cls:'web',th:'th-site',demo:fs=>site(fs),title:'Bakery website with online orders',client:'Sweet Crumb Bakery (sample project)',brief:'Customers could order only by phone, and the bakery had no website to show its menu.',did:['Designed a 5-page, mobile-friendly website','Added the full menu with prices and photos','Added online ordering and a WhatsApp order button','Connected Google Maps and opening hours'],del:'Website, domain and hosting setup, WhatsApp button'},
    {k:'Reels',cls:'',th:'th-reel',demo:fs=>reel(fs),title:'Launch Reels for a fitness studio',client:'IronLeaf Fitness (sample project)',brief:'A new studio opening in town needed people to know about it before launch week.',did:['Planned a series of 4 Reels: workout tips, form tips, studio tour and launch offer','Wrote scroll-stopping hooks and captions','Edited with on-screen text, music and a clear call to action'],del:'4 edited Reels, captions and posting schedule'}
  ];
  const grid=document.getElementById('workGrid');
  grid.innerHTML=P.map((p,i)=>'<button class="wk '+p.cls+'" data-i="'+i+'" aria-label="View project: '+p.title+'"><div class="th '+p.th+'">'+p.demo(p.th==='th-site'?'clamp(8px,.82vw,13px)':p.th==='th-reel'?'clamp(8.5px,.9vw,14px)':'12px')+'</div><div class="meta"><span class="k">'+p.k+'</span><h3>'+p.title+'</h3><span class="view">View project <span class="arr">→</span></span></div></button>').join('');
  const modal=document.getElementById('modal'),mDemo=document.getElementById('mDemo'),mInfo=document.getElementById('mInfo');
  let last=null;
  const demoBg={'th-feed':'#f6efe6','th-site':'linear-gradient(160deg,#f3e4d0,#e7c9a6)','th-reel':'linear-gradient(140deg,#ff8a3d,#5b3fd6)'};
  const showFeed=st=>{mDemo.innerHTML='<div style="width:100%;max-width:400px;text-align:center"><div class="toggle" role="group" aria-label="Compare"><button data-s="before" aria-pressed="'+(st==='before')+'">Before</button><button data-s="after" aria-pressed="'+(st==='after')+'">After</button></div>'+feed(st,'14px')+'</div>';};
  const open=i=>{const p=P[i];last=document.activeElement;mDemo.style.background=demoBg[p.th];
    if(p.ba)showFeed('after');else mDemo.innerHTML=p.demo(p.th==='th-site'?'12px':'15px');
    mInfo.innerHTML='<span class="k" style="color:'+(p.cls?'var(--vio)':'var(--green)')+'">'+p.k+'</span><h3 id="mTitle">'+p.title+'</h3><p><b>Client:</b> '+p.client+'</p><h4>The brief</h4><p>'+p.brief+'</p><h4>What we did</h4><ul>'+p.did.map(d=>'<li>'+d+'</li>').join('')+'</ul><h4>Delivered</h4><p>'+p.del+'</p><a class="btn" href="#contact" id="mCta" style="margin-top:8px">Get something like this</a><p class="samp">This is a sample project that shows our style. Real client work will be added here.</p>';
    modal.hidden=false;document.body.style.overflow='hidden';document.getElementById('mClose').focus();};
  const close=()=>{modal.hidden=true;document.body.style.overflow='';if(last)last.focus();};
  grid.addEventListener('click',e=>{const b=e.target.closest('.wk');if(b)open(+b.dataset.i);});
  mDemo.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)showFeed(b.dataset.s);});
  document.getElementById('mClose').addEventListener('click',close);
  modal.addEventListener('click',e=>{if(e.target===modal)close();if(e.target.id==='mCta')close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close();});
}

/* ---------- menu and enquiry form ---------- */
{
  document.getElementById("yr").textContent=new Date().getFullYear();
  const bg=document.getElementById("burger"),mn=document.getElementById("mnav");
  const setMenu=o=>{mn.hidden=!o;bg.setAttribute("aria-expanded",String(o));bg.setAttribute("aria-label",o?"Close menu":"Open menu");};
  bg.addEventListener("click",()=>setMenu(mn.hidden));
  mn.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false);});
  const form=document.getElementById("form");
  const ok=document.getElementById("ok");
  const WA="919937800632",MAIL="pixelnestdigital964@gmail.com";
  const hasWA=/^91\d{10}$/.test(WA);
  if(!hasWA)document.querySelectorAll(".wa-only,.btn.wa").forEach(el=>el.hidden=true);
  const v=id=>document.getElementById(id).value.trim();
  const send=document.getElementById("f-send");
  const W3F_KEY="7a01b641-ccdb-41da-8d88-356b2a1dff87";
  const hasKey=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(W3F_KEY);
  const CMB_KEY="__CMB_KEY__";
  const hasCmb=/^\d{5,10}$/.test(CMB_KEY);
  const show=(msg,good)=>{ok.textContent=msg;ok.className="ok "+(good?"good":"bad");ok.setAttribute("role",good?"status":"alert");ok.hidden=false;};
  const whatsappIt=async text=>{
    if(!hasCmb)return false;
    const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),12000);
    try{await fetch("https://api.callmebot.com/whatsapp.php?phone=%2B"+WA+"&apikey="+CMB_KEY+"&text="+encodeURIComponent(text),{mode:"no-cors",signal:ctl.signal});return true}
    catch(err){return false}finally{clearTimeout(t)}
  };
  const emailIt=async d=>{
    if(!hasKey)return false;
    const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),12000);
    try{
      const fd=new FormData();
      const add=(k,val)=>{if(val)fd.append(k,val)};
      add("access_key",W3F_KEY);add("subject","New website enquiry: "+d.name);add("from_name","PixelNest Digital website");
      add("name",d.name);add("phone",d.phone);add("email",d.email);add("business",d.business||"Not given");add("service",d.service);add("message",d.message||"No message");add("replyto",d.email);
      const r=await fetch("https://api.web3forms.com/submit",{method:"POST",signal:ctl.signal,body:fd});
      const j=await r.json().catch(()=>({}));
      return r.ok&&j.success===true;
    }catch(err){return false}finally{clearTimeout(t)}
  };
  const API=location.hostname==="pixel-nest-digital.onrender.com"?"https://pixel-nest-digital-1.onrender.com":"";
  if(API)fetch(API+"/api/health").catch(()=>{});
  const saveIt=async d=>{
    if(!/^https?:$/.test(location.protocol))return false;
    const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),20000);
    try{const r=await fetch(API+"/api/enquiries",{method:"POST",signal:ctl.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({...d,website:v("f-hp")})});const j=await r.json().catch(()=>({}));return r.ok&&j.ok===true}
    catch(err){return false}finally{clearTimeout(t)}
  };
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    const d={name:v("f-name"),phone:v("f-phone"),email:v("f-email"),business:v("f-biz"),service:v("f-svc"),message:v("f-msg")};
    const waText="New website enquiry (PixelNest Digital)\nName: "+d.name+"\nPhone: "+d.phone+(d.email?"\nEmail: "+d.email:"")+(d.business?"\nBusiness: "+d.business:"")+"\nNeeds: "+d.service+(d.message?"\nMessage: "+d.message:"");
    send.disabled=true;send.textContent="Sending...";send.classList.add("loading");ok.hidden=true;
    const [emailed,waSent,saved]=await Promise.all([emailIt(d),whatsappIt(waText),saveIt(d)]);
    send.disabled=false;send.textContent="Send enquiry";send.classList.remove("loading");
    if(emailed||waSent||saved){
      form.reset();
      show("Thank you, "+d.name+"! Your enquiry has been sent. We'll contact you within one working day.",true);
    }else{
      show("Sorry, your enquiry could not be sent right now. Please call or WhatsApp us on +91 99378 00632, or email "+MAIL+".");
    }
  });
}

/* ---------- motion: headline letters, reveals, accordion, form checks ---------- */
{
  window.__pnMotion=1;
  const root=document.documentElement,reduce=calm,fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
  /* big headlines are split into letters; screen readers still get the whole sentence */
  const heads=[...document.querySelectorAll(".fx")];
  heads.forEach(h=>{const text=h.textContent.replace(/\s+/g," ").trim();let n=0;
    const walk=node=>[...node.childNodes].forEach(c=>{if(c.nodeType===1&&c.tagName!=="BR")return walk(c);if(c.nodeType!==3)return;const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(" ");return}const s=document.createElement("span");s.className="w";[...w].forEach(ch=>{const l=document.createElement("span");l.className="ch";l.style.setProperty("--i",n++);l.textContent=ch;s.append(l)});f.append(s)});c.replaceWith(f)});
    const inner=document.createElement("span");inner.setAttribute("aria-hidden","true");inner.append(...h.childNodes);walk(inner);const sr=document.createElement("span");sr.className="sr";sr.textContent=text;h.append(sr,inner)});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");io.unobserve(e.target)}}),{rootMargin:"0px 0px -10% 0px",threshold:.12});
  document.querySelectorAll(".fx,.rise").forEach(el=>io.observe(el));
  /* letters lean away from the pointer */
  if(fine&&!reduce){let q=0,mx=0,my=0;const live=new Set(),vis=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?live.add(e.target):live.delete(e.target)));heads.forEach(h=>vis.observe(h));
    addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;if(q)return;q=requestAnimationFrame(()=>{q=0;live.forEach(h=>{const b=h.getBoundingClientRect(),near=mx>b.left-140&&mx<b.right+140&&my>b.top-140&&my<b.bottom+140;if(!near&&!h.moved)return;h.moved=near;const L=[...h.querySelectorAll(".ch")],box=L.map(l=>l.parentElement.getBoundingClientRect().left+l.offsetLeft-l.parentElement.offsetLeft);
      L.forEach((l,i)=>{const p=l.parentElement.getBoundingClientRect(),x=p.left+(l.offsetLeft-l.parentElement.offsetLeft)+l.offsetWidth/2,y=p.top+p.height/2,dx=x-mx,dy=y-my,d=Math.hypot(dx,dy),k=near?Math.max(0,1-d/150):0;l.style.translate=k?(dx/d*k*k*20).toFixed(1)+"px "+(dy/d*k*k*26).toFixed(1)+"px":"";l.style.rotate=k?(dx/d*k*k*9).toFixed(1)+"deg":""})})})},{passive:true})}
  /* header hides on the way down and returns on the way up */
  {const hd=document.querySelector("header");let y0=scrollY;addEventListener("scroll",()=>{const y=scrollY;if(Math.abs(y-y0)<6)return;hd.classList.toggle("up",y>y0&&y>300&&$id("mnav").hidden);y0=y},{passive:true});hd.addEventListener("focusin",()=>hd.classList.remove("up"))}
  /* FAQ accordion with smooth height */
  document.querySelectorAll(".qa").forEach(d=>{
    const s=d.querySelector("summary"),b=d.querySelector(".qa-b");let anim=null;
    s.addEventListener("click",e=>{
      if(reduce||!b.animate)return;e.preventDefault();if(anim)anim.cancel();
      if(!d.open){d.open=true;const h=b.scrollHeight;anim=b.animate([{height:"0px",opacity:0},{height:h+"px",opacity:1}],{duration:450,easing:"cubic-bezier(.22,1,.36,1)"});anim.onfinish=()=>{anim=null}}
      else{const h=b.offsetHeight;anim=b.animate([{height:h+"px",opacity:1},{height:"0px",opacity:0}],{duration:350,easing:"cubic-bezier(.4,0,.2,1)"});anim.onfinish=()=>{d.open=false;anim=null}}
    });
  });

  /* enquiry form validation (runs before the existing send handler) */
  const form=document.getElementById("form");
  if(form){
    form.noValidate=true;
    const rules={
      "f-name":v=>v.trim().length>=2||"Please enter your name.",
      "f-phone":v=>{const d=v.replace(/[\s\-()+]/g,"");return /^(91)?[6-9]\d{9}$/.test(d)||/^0[6-9]\d{9}$/.test(d)||"Please enter a valid 10-digit mobile number."},
      "f-email":v=>!v.trim()||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())||"Please enter a valid email, or leave it empty."
    };
    const errEl=id=>{const inp=document.getElementById(id);let m=inp.parentElement.querySelector(".ferr");if(!m){m=document.createElement("span");m.className="ferr";m.id=id+"-err";m.setAttribute("aria-live","polite");inp.parentElement.append(m)}return m};
    const check=id=>{const inp=document.getElementById(id),r=rules[id](inp.value),m=errEl(id);
      if(r===true){inp.removeAttribute("aria-invalid");inp.removeAttribute("aria-describedby");m.textContent="";m.hidden=true;return true}
      inp.setAttribute("aria-invalid","true");inp.setAttribute("aria-describedby",m.id);m.textContent=r;m.hidden=false;return false};
    Object.keys(rules).forEach(id=>{const inp=document.getElementById(id);
      inp.addEventListener("blur",()=>{if(inp.value)check(id)});
      inp.addEventListener("input",()=>{if(inp.getAttribute("aria-invalid"))check(id)})});
    form.addEventListener("submit",e=>{
      const bad=Object.keys(rules).filter(id=>!check(id));
      if(bad.length){e.preventDefault();e.stopImmediatePropagation();document.getElementById(bad[0]).focus();}
    },true);
  }
}

/* ---------- scene controls ---------- */
{
  const $=$id;
  /* hero: what we do, one line at a time */
  const lines=["We shoot it.","We edit it.","We post it.","We build it.","We reply to it.","We grow it."],rot=$("rot");let r=0;
  if(!calm)setInterval(()=>{if(document.hidden||scrollY>innerHeight)return;rot.textContent=lines[r=(r+1)%lines.length];again(rot,"go")},2200);
  /* pick what you need: the words and the floating objects stay in step, and a choice fills in the form */
  const S="Social media management",W="Website building",PICK=[["Reels editing",S],["Business websites",W],["Likes and followers",S],["Comments and replies",S],["Monthly reports",S],["Photo and video shoots",S],["Online stores",W],["Google Maps setup",W],["Post and carousel design",S],["Landing pages",W],["Profile setup",S],["Ads and promotions",S],["Content calendar",S],["Branding",S]];
  const pl=$("pickList"),go=$("pickGo");let chosen=-1;
  window.__pnPick=(i,lock)=>{if(!lock&&chosen>=0)return;[...pl.children].forEach((c,k)=>c.firstChild.classList.toggle("hot",k===i));go.firstChild.textContent=PICK[i][0];if(lock){chosen=i;[...pl.children].forEach((c,k)=>c.firstChild.setAttribute("aria-pressed",String(k===i)));go.classList.add("set");again(go,"pop");go.lastElementChild.textContent="Ask about it →"}};
  PICK.forEach(([n],i)=>{const li=document.createElement("li"),b=document.createElement("button");b.type="button";b.textContent=n;b.setAttribute("aria-pressed","false");b.onclick=()=>{window.__pnPick(i,true);fire("x:pick",i)};b.onpointerenter=e=>{if(e.pointerType==="mouse"){fire("x:pick",i);window.__pnPick(i,false)}};li.append(b);pl.append(li)});
  go.addEventListener("click",()=>{if(chosen<0)return;$("f-svc").value=PICK[chosen][1];$("f-msg").value="I'm interested in: "+PICK[chosen][0]+"."});
  /* crew */
  const JOB=[["Reels","Loop","Edits your clips with hooks and captions that stop the scroll.","the editor"],["Posts","Puff","Designs posts and carousels in your brand's own style.","the content creator"],["Websites","Stax","Builds fast, mobile-friendly sites that bring you enquiries.","the web designer"],["Replies","Beads","Answers comments and messages, so no customer is left waiting.","the voice"],["Growth","Boost","Tracks your reach every month and does more of what works.","the growth tracker"],["Strategy","Prism","Plans your content and posting calendar, so every post has a reason.","the lens explorer"],["Shoots","Shutter","Films on location when your plan includes a shoot.","the camera creator"],["Branding","Nova","Sets up your profile: bio, highlights and one clear look.","the creative director"],["Hosting","Drift","Looks after your domain, hosting, updates and maintenance.","the caretaker"]];
  const chips=$("crewChips");
  JOB.forEach(([n],i)=>{const b=document.createElement("button");b.type="button";b.textContent=n;b.setAttribute("aria-pressed",String(!i));b.onclick=()=>window.__pnCrew(i);chips.append(b)});
  window.__pnCrew=i=>{[...chips.children].forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i)));$("crewName").textContent=JOB[i][0];$("crewWho").textContent=JOB[i][1];$("crewText").textContent=JOB[i][2];$("crewRole").textContent=JOB[i][3];again($("crewName"),"go-up");fire("x:crew",i)};
  {const g=$("grav");g.onclick=()=>{const off=g.getAttribute("aria-pressed")!=="true";g.setAttribute("aria-pressed",String(off));g.textContent=off?"Turn gravity back on":"Turn off gravity";fire("x:grav",!off)}}
  {const w=$("work-btn");let tm=0;w.onclick=()=>{const g=$("grav");if(g.getAttribute("aria-pressed")==="true")g.click();fire("x:work");w.textContent="They're on it!";$("crewBook").hidden=false;clearTimeout(tm);tm=setTimeout(()=>{w.textContent="Put the crew to work"},4600)}}
  /* shop builder: the visitor's name goes on the shop, the phone and the website. ?for=Name&type=Cafe opens it ready-made */
  {
    const kinds=["Cafe","Restaurant","Salon","Gym","Clinic","Shop"],clean=s=>[...String(s||"").replace(/[\u0000-\u001f\u007f<>]/g,"").replace(/\s+/g," ").trim()].slice(0,28).join("");
    const inp=$("shopName"),box=$("shopKinds"),say=$("shopSay"),u=new URLSearchParams(location.search),given=clean(u.get("for"));
    const shop=window.__pnShop={name:given||"Your Business",type:kinds.find(k=>k.toLowerCase()===String(u.get("type")).toLowerCase())||"Cafe"};
    const set=again=>{const n=clean(inp.value);shop.name=n||"Your Business";if(again&&n)say.textContent=n+" is open. This is a sketch; the real one is made with you.";fire("x:shop",!!again)};
    kinds.forEach(k=>{const b=document.createElement("button");b.type="button";b.textContent=k;b.setAttribute("aria-pressed",String(k===shop.type));b.onclick=()=>{shop.type=k;[...box.children].forEach(c=>c.setAttribute("aria-pressed",String(c===b)));set(true)};box.append(b)});
    inp.addEventListener("input",()=>set(false));
    const build=()=>{set(true);inp.blur()};
    $("shopGo").onclick=build;inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();build()}});
    $("shopReal").addEventListener("click",()=>{const f=$("f-biz"),n=clean(inp.value);if(f&&n)f.value=n});
    $("shopLink").onclick=async()=>{const base=/onrender\.com$/.test(location.hostname)?"https://pixel-nest-digital.onrender.com/":location.origin+"/",link=base+"?for="+encodeURIComponent(shop.name)+"&type="+shop.type;
      try{await navigator.clipboard.writeText(link);$("shopLink").textContent="Link copied"}catch(e){say.textContent=link}setTimeout(()=>{$("shopLink").textContent="Copy my link"},2500)};
    if(given){inp.value=given;const w=$("forWho"),b=document.createElement("b");b.textContent=given;w.append("Hi ",b,document.documentElement.classList.contains("has3d")?"! Scroll down for a surprise.":"! Good to see you here.");w.hidden=false;say.textContent=given+" is open. This is a sketch; the real one is made with you."}
  }
  /* the project screens swing round to face the visitor as they scroll in */
  if(!calm){const W=[...document.querySelectorAll(".wk")];let q=0;const turn=()=>{q=0;W.forEach((w,i)=>{const b=w.getBoundingClientRect();if(b.bottom<-200||b.top>innerHeight+200)return;const k=Math.max(-1,Math.min(1,(b.top+b.height/2-innerHeight/2)/innerHeight*1.15)),e=k*Math.abs(k),t=w.firstElementChild.style;t.setProperty("--ty",(e*(i%2?-46:46)).toFixed(2));t.setProperty("--tx",(e*-14).toFixed(2));t.setProperty("--tz",(-Math.abs(e)*260).toFixed(1))})};addEventListener("scroll",()=>{q=q||requestAnimationFrame(turn)},{passive:true});turn()}
  /* the guide says one short line the first time each part comes into view */
  {
    const say=$("guideSay"),wrap=$("guideBox"),seen=new Set(),mouse=matchMedia("(hover:hover) and (pointer:fine)").matches;let tm=0;
    const L={build:"Go on, type your business name.",faq:"Ask me anything."};
    const small=innerWidth<781?Object.keys(L):[]; /* on phones there is no room for a speech bubble */
    small.forEach(k=>delete L[k]);
    const talk=t=>{say.textContent=t;say.classList.add("on");fire("x:guide");clearTimeout(tm);tm=setTimeout(()=>say.classList.remove("on"),4200)};
    const io=new IntersectionObserver(es=>es.forEach(e=>{const id=e.target.id;if(!e.isIntersecting){if(say.textContent===L[id])say.classList.remove("on");return}if(seen.has(id))return;seen.add(id);talk(L[id])}),{rootMargin:"-45% 0px -45% 0px"});Object.keys(L).forEach(id=>$(id)&&io.observe($(id)));
    {const near=new Set(),o=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?near.add(e.target):near.delete(e.target));wrap.classList.toggle("away",near.size>0)},{rootMargin:"0px 0px -25% 0px"});o.observe($("contact"));document.querySelectorAll(innerWidth<781?".film,.crew,.build,.pick-s":".film,.crew").forEach(e=>o.observe(e))}
  }
  /* questions: the helper nods along */
  document.querySelectorAll(".qa summary").forEach(s=>s.addEventListener("click",()=>fire("x:cheer","faqWho")));
}

/* ---------- cafe Reel: sound and full-size view ---------- */
{
  const v=document.getElementById("cafeReel"),b=document.getElementById("reelSnd"),ph=document.getElementById("reelPhone");
  const box=document.getElementById("reelBox"),bv=document.getElementById("reelBig"),bx=document.getElementById("reelClose");
  const rm=matchMedia("(prefers-reduced-motion: reduce)");
  let open=false,lastFocus=null;
  if(v&&b){
    b.addEventListener("click",e=>{e.stopPropagation();v.muted=!v.muted;if(!v.muted)v.play().catch(()=>{});b.textContent=v.muted?"🔇 Tap for sound":"🔊 Sound on";b.setAttribute("aria-label",v.muted?"Turn sound on":"Turn sound off")});
    if(rm.matches){v.removeAttribute("autoplay");v.pause()}
    new IntersectionObserver(es=>es.forEach(e=>{if(open)return;if(e.isIntersecting){if(!rm.matches)v.play().catch(()=>{})}else v.pause()}),{threshold:.25}).observe(v);
  }
  if(ph&&box&&bv){
    document.body.appendChild(box);
    const show=()=>{
      open=true;lastFocus=document.activeElement;
      bv.currentTime=v.currentTime||0;v.pause();
      box.hidden=false;document.body.style.overflow="hidden";
      requestAnimationFrame(()=>box.classList.add("on"));
      bv.muted=false;bv.play().catch(()=>{bv.muted=true;bv.play().catch(()=>{})});
      bx.focus();
    };
    const hide=()=>{
      if(!open)return;open=false;
      bv.pause();v.currentTime=bv.currentTime||0;
      box.classList.remove("on");document.body.style.overflow="";
      setTimeout(()=>{box.hidden=true},250);
      if(!rm.matches)v.play().catch(()=>{});
      if(lastFocus)lastFocus.focus();
    };
    ph.addEventListener("click",show);
    ph.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show()}});
    bx.addEventListener("click",hide);
    box.addEventListener("click",e=>{if(e.target===box)hide()});
    addEventListener("keydown",e=>{if(open&&e.key==="Escape")hide()});
  }
}
