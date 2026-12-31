const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
function closeMenu(){toggle.setAttribute("aria-expanded","false");nav.classList.remove("open");nav.setAttribute("aria-hidden","true");}
toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open);nav.setAttribute("aria-hidden",String(!open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));

async function loadEntries(file, targetId, type){
  const target=document.getElementById(targetId);
  if(!target) return;
  try{
    const response=await fetch(file,{cache:"no-cache"});
    if(!response.ok) throw new Error("Could not load data");
    const entries=(await response.json()).slice().sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
    const isDetailPage=/(?:^|\/)(?:news|live)\.html$/.test(location.pathname);
    const visibleEntries=isDetailPage ? entries : entries.slice(0,4);
    if(!entries.length){target.innerHTML=`<p class="empty-entry">${type==="live"?"現在、公開中のライブ情報はありません。":"現在、お知らせはありません。"}</p>`;return;}
    const isLiveDetail=type==="live" && /(?:^|\/)live\.html$/.test(location.pathname);
    const isNewsDetail=type==="news" && /(?:^|\/)news\.html$/.test(location.pathname);
    target.innerHTML=visibleEntries.map(item=>{
      const date=item.date||"";
      const title=item.title||"";
      const meta=[item.venue,item.open&&`OPEN ${item.open}`,item.start&&`START ${item.start}`].filter(Boolean).join(" / ");
      const link=type==="news" && item.url?`<a class="entry-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener" aria-label="詳細を見る">↗</a>`:"";
      // LIVE_DETAIL_TICKETS_V1
      const singleFlyer=item.image ? `<img class="live-flyer" src="${escapeHtml(item.image)}" alt="${escapeHtml(title)} フライヤー" loading="lazy">` : "";
      const multiFlyers=Array.isArray(item.images)?item.images.filter(path=>typeof path==="string"&&/^images\//.test(path)):[];
      const flyers=multiFlyers.length ? `<div class="live-flyers" style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start">${multiFlyers.map((path,i)=>`<a href="${escapeHtml(path)}" target="_blank" rel="noopener noreferrer" style="display:block;max-width:100%"><img class="live-flyer" src="${escapeHtml(path)}" alt="${escapeHtml(title)} ${i===0?"公演詳細":"出演アーティスト"} フライヤー" loading="lazy" style="width:clamp(140px, 42vw, 220px);max-width:100%;max-height:310px;height:auto;object-fit:contain"></a>`).join("")}</div>` : singleFlyer;
      const match=String(item.date||"").match(/^(\d{4})[.-](\d{2})[.-](\d{2})/);
      const eventDate=match?`${match[1]}-${match[2]}-${match[3]}`:"";
      const todayJST=new Date(Date.now()+9*60*60*1000).toISOString().slice(0,10);
      const reserveForm="https://docs.google.com/forms/d/e/1FAIpQLSefljb15dZCXyTh2TuCdIbK9jiZjsXwRJoSrhI_6K1mb-1xcw/viewform?usp=dialog";
      const ticketUrl=item.url||reserveForm;
      const ticketLabel=item.ticketLabel||(ticketUrl===reserveForm?"チケット取り置きはこちらから":"チケットはこちらから");
      const ticket=isLiveDetail&&eventDate&&eventDate>=todayJST&&/^https?:\/\//.test(ticketUrl)?`<p class="live-ticket"><a href="${escapeHtml(ticketUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ticketLabel)}</a></p>`:"";
      const liveDetails=isLiveDetail ? `<div class="live-detail-copy">${flyers}${item.artists?.length?`<p><strong>${escapeHtml(item.artistsLabel||"出演")}</strong>：${item.artists.map(escapeHtml).join(" / ")}</p>`:""}${item.price?`<p><strong>料金</strong>：${escapeHtml(item.price)}</p>`:""}${item.note?`<p>${escapeHtml(item.note)}</p>`:""}${ticket}</div>` : "";
      const cover=isNewsDetail && item.image ? `<img class="news-cover" src="${escapeHtml(item.image)}" alt="${escapeHtml(title)} ジャケット写真" loading="lazy">` : "";
      const details=isNewsDetail ? `<div class="news-detail-copy">${(Array.isArray(item.body)?item.body:[]).map(line=>`<p>${escapeHtml(line)}</p>`).join("")}${item.url && /^https?:\/\//.test(item.url) ? `<p><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">インタビュー・記事を見る ↗</a></p>` : ""}${Array.isArray(item.tracks)?`<p class="news-track-heading">EP「4/3」</p><ol>${item.tracks.map(track=>`<li>${escapeHtml(track)}</li>`).join("")}</ol>`:""}</div>` : "";
      return `<article class="entry"><div class="entry-date">${escapeHtml(date)}</div><div><div class="entry-title">${escapeHtml(title)}</div>${meta?`<div class="entry-meta">${escapeHtml(meta)}</div>`:""}${cover}${details}${liveDetails}</div>${link}</article>`;
    }).join("");
  }catch(error){target.innerHTML='<p class="empty-entry">情報を読み込めませんでした。</p>';}
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
loadEntries("data/live.json","live-list","live");
loadEntries("data/news.json","news-list","news");
