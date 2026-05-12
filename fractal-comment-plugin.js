(() => {
  const STORAGE_KEY = `fractal-comments:${location.origin}${location.pathname}`;
  const state = {
    active: false,
    selecting: false,
    panelOpen: false,
    comments: [],
    target: null,
    selection: null,
  };

  const css = `
  .fc-root, .fc-root * { box-sizing: border-box; }
  .fc-toolbar { position: fixed; z-index: 2147483000; right: 18px; bottom: 18px; display: flex; gap: 8px; align-items: center; font-family: Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
  .fc-btn { border: 1px solid rgba(31,26,20,.16); background: #1f1a14; color: #f7f3ea; border-radius: 999px; min-height: 42px; padding: 0 14px; font: 700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing: .08em; text-transform: uppercase; box-shadow: 0 12px 40px rgba(31,26,20,.18); cursor: pointer; }
  .fc-btn.secondary { background: rgba(251,250,246,.94); color: #1f1a14; backdrop-filter: blur(12px); }
  .fc-btn.warn { background: #b3452e; color: #fff; }
  .fc-badge { display: inline-flex; align-items:center; justify-content:center; min-width: 19px; height:19px; margin-left: 6px; border-radius: 999px; background:#5b5bd6; color:white; font-size:10px; }
  .fc-hover { outline: 2px solid #5b5bd6 !important; outline-offset: 3px !important; cursor: crosshair !important; }
  .fc-selected { outline: 2px solid #c98042 !important; outline-offset: 4px !important; }
  .fc-marker { position: absolute; z-index: 2147482500; width: 24px; height: 24px; border-radius: 999px; border: 2px solid #f7f3ea; background: #5b5bd6; color: white; display:flex; align-items:center; justify-content:center; font: 800 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace; box-shadow: 0 8px 28px rgba(31,26,20,.26); cursor: pointer; }
  .fc-marker[data-kind="text"] { background:#c98042; }
  .fc-composer { position: fixed; z-index: 2147483100; width: min(390px, calc(100vw - 28px)); background:#fbfaf6; color:#1f1a14; border:1px solid rgba(31,26,20,.16); box-shadow:0 26px 90px rgba(31,26,20,.26); border-radius: 10px; padding: 13px; font-family: Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
  .fc-composer textarea { width:100%; min-height: 96px; resize: vertical; border:1px solid rgba(31,26,20,.16); background:#fffaf0; color:#1f1a14; padding:10px; border-radius:7px; font: 14px/1.45 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
  .fc-meta { font: 11px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace; color: rgba(31,26,20,.58); text-transform: uppercase; letter-spacing:.06em; margin-bottom:8px; }
  .fc-row { display:flex; justify-content:space-between; gap:8px; align-items:center; margin-top:10px; }
  .fc-small { font: 12px/1.4 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; color: rgba(31,26,20,.62); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .fc-panel { position: fixed; z-index: 2147483050; top: 14px; right: 14px; bottom: 72px; width: min(430px, calc(100vw - 28px)); background: rgba(251,250,246,.96); color:#1f1a14; border:1px solid rgba(31,26,20,.16); box-shadow:0 24px 90px rgba(31,26,20,.22); border-radius: 14px; backdrop-filter: blur(18px); display:none; overflow:hidden; font-family: Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
  .fc-panel.open { display:flex; flex-direction:column; }
  .fc-panel-head { padding: 15px 16px; border-bottom:1px solid rgba(31,26,20,.09); display:flex; justify-content:space-between; gap:10px; align-items:flex-start; }
  .fc-panel-title { font: 400 24px/1 "Instrument Serif",Georgia,serif; font-style: italic; letter-spacing:-.02em; }
  .fc-list { padding: 12px; overflow:auto; display:grid; gap:10px; }
  .fc-card { border:1px solid rgba(31,26,20,.13); background:#fffaf0; border-radius:10px; padding:11px; }
  .fc-card-top { display:flex; justify-content:space-between; gap:8px; align-items:flex-start; flex-wrap:wrap; }
  .fc-card textarea { width:100%; margin-top:8px; min-height:64px; border:1px solid rgba(31,26,20,.13); border-radius:7px; padding:8px; background:#fbfaf6; color:#1f1a14; font: 13px/1.45 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
  .fc-chip { display:inline-flex; max-width:260px; border:1px solid rgba(31,26,20,.12); border-radius:999px; padding:4px 7px; color: rgba(31,26,20,.62); font: 10px/1 ui-monospace,SFMono-Regular,Menlo,monospace; text-transform:uppercase; letter-spacing:.06em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .fc-link { border:0; background:transparent; color:#2b4eff; font: 700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace; text-transform:uppercase; letter-spacing:.06em; cursor:pointer; padding:6px; }
  .fc-panel-foot { padding: 12px; border-top:1px solid rgba(31,26,20,.09); display:grid; gap:8px; }
  .fc-export { width:100%; min-height:90px; border:1px solid rgba(31,26,20,.13); background:#1f1a14; color:#f7f3ea; border-radius:8px; padding:10px; font: 11px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace; display:none; }
  .fc-selection-pop { position: fixed; z-index:2147483200; display:none; gap:8px; align-items:center; background:#1f1a14; color:#f7f3ea; border-radius:999px; padding:6px; box-shadow:0 14px 44px rgba(31,26,20,.28); }
  .fc-selection-pop button { border:0; border-radius:999px; padding:8px 10px; background:#f7f3ea; color:#1f1a14; font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace; text-transform:uppercase; letter-spacing:.06em; cursor:pointer; }
  .fc-toast { position: fixed; z-index:2147483300; left:50%; bottom:72px; transform:translateX(-50%); background:#1f1a14; color:#f7f3ea; padding:10px 12px; border-radius:999px; font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace; text-transform:uppercase; letter-spacing:.06em; display:none; }
  @media(max-width: 760px){ .fc-panel{left:10px;right:10px;width:auto}.fc-toolbar{left:10px;right:10px;justify-content:center}.fc-btn{padding:0 11px}.fc-marker{transform:scale(.92)} }
  `;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.className = 'fc-root';
  root.innerHTML = `
    <div class="fc-selection-pop" id="fcSelectionPop"><button id="fcCommentText">Comment text</button></div>
    <aside class="fc-panel" id="fcPanel" aria-label="Fractal comments panel">
      <div class="fc-panel-head"><div><div class="fc-panel-title">Review comments</div><div class="fc-meta" id="fcPanelMeta">0 comments on this page</div></div><button class="fc-link" id="fcClose">Close</button></div>
      <div class="fc-list" id="fcList"></div>
      <div class="fc-panel-foot">
        <div class="fc-row"><button class="fc-btn secondary" id="fcExport">Export</button><button class="fc-btn secondary" id="fcSendHermes">Send to Hermes</button><button class="fc-btn warn" id="fcClear">Clear all</button></div>
        <textarea class="fc-export" id="fcExportText" readonly></textarea>
      </div>
    </aside>
    <div class="fc-toolbar"><button class="fc-btn secondary" id="fcPanelBtn">Comments <span class="fc-badge" id="fcCount">0</span></button><button class="fc-btn" id="fcToggle">Comment mode</button></div>
    <div class="fc-toast" id="fcToast"></div>
  `;
  document.body.appendChild(root);

  const $ = (id) => document.getElementById(id);
  const els = {
    panel: $('fcPanel'), panelMeta: $('fcPanelMeta'), list: $('fcList'), count: $('fcCount'), toggle: $('fcToggle'), panelBtn: $('fcPanelBtn'), close: $('fcClose'), export: $('fcExport'), send: $('fcSendHermes'), clear: $('fcClear'), exportText: $('fcExportText'), selectionPop: $('fcSelectionPop'), commentText: $('fcCommentText'), toast: $('fcToast')
  };

  function selectorFor(el){
    if (!el || el === document.body) return 'body';
    if (el.id) return `#${CSS.escape(el.id)}`;
    const path=[]; let cur=el;
    while(cur && cur.nodeType===1 && cur!==document.body && path.length<5){
      let part=cur.tagName.toLowerCase();
      if(cur.className && typeof cur.className==='string') part += '.' + cur.className.trim().split(/\s+/).slice(0,2).map(CSS.escape).join('.');
      const sibs=[...cur.parentNode.children].filter(x=>x.tagName===cur.tagName);
      if(sibs.length>1) part += `:nth-of-type(${sibs.indexOf(cur)+1})`;
      path.unshift(part); cur=cur.parentNode;
    }
    return path.join(' > ');
  }
  function elementLabel(el){
    if(!el) return 'Unknown';
    const txt=(el.innerText||el.textContent||'').trim().replace(/\s+/g,' ').slice(0,90);
    return `${el.tagName.toLowerCase()}${el.id ? '#'+el.id : ''}${txt ? ' · '+txt : ''}`;
  }
  function load(){ try{ state.comments=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }catch{ state.comments=[]; } }
  function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state.comments)); }
  function toast(msg){ els.toast.textContent=msg; els.toast.style.display='block'; setTimeout(()=>els.toast.style.display='none',1800); }
  function uid(){ return 'fc_' + Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4); }

  function markerPosition(c){
    let rect=null;
    if(c.kind==='element'){
      const el=document.querySelector(c.selector);
      if(el) rect=el.getBoundingClientRect();
    }
    if(!rect && c.rect) rect={left:c.rect.left, top:c.rect.top, width:c.rect.width, height:c.rect.height};
    if(!rect) return null;
    return { left: window.scrollX + rect.left + rect.width - 10, top: window.scrollY + rect.top - 10 };
  }
  function renderMarkers(){
    document.querySelectorAll('.fc-marker').forEach(x=>x.remove());
    state.comments.forEach((c,i)=>{
      const pos=markerPosition(c); if(!pos) return;
      const m=document.createElement('button');
      m.className='fc-marker'; m.dataset.kind=c.kind; m.textContent=i+1; m.title=c.text;
      m.style.left=pos.left+'px'; m.style.top=pos.top+'px';
      m.onclick=(e)=>{ e.stopPropagation(); openPanel(); setTimeout(()=>document.querySelector(`[data-comment-id="${c.id}"]`)?.scrollIntoView({block:'center'}),0); };
      document.body.appendChild(m);
    });
  }
  function renderPanel(){
    els.count.textContent=state.comments.length;
    els.panelMeta.textContent=`${state.comments.length} comment${state.comments.length===1?'':'s'} on this page`;
    els.list.innerHTML = state.comments.length ? '' : '<div class="fc-card"><div class="fc-small">No comments yet. Toggle comment mode, click an element, or select text.</div></div>';
    state.comments.forEach((c,i)=>{
      const card=document.createElement('div'); card.className='fc-card'; card.dataset.commentId=c.id;
      card.innerHTML=`<div class="fc-card-top"><span class="fc-chip">${i+1}. ${c.kind} · ${escapeHtml(c.label||c.selector||'selection')}</span><div><button class="fc-link" data-act="focus">Focus</button><button class="fc-link" data-act="delete">Delete</button></div></div><textarea>${escapeHtml(c.text)}</textarea><div class="fc-small">${escapeHtml(c.quote||c.selector||'')} · ${new Date(c.createdAt).toLocaleString()}</div>`;
      card.querySelector('textarea').addEventListener('input', e=>{ c.text=e.target.value; c.updatedAt=new Date().toISOString(); save(); });
      card.querySelector('[data-act="delete"]').onclick=()=>{ state.comments=state.comments.filter(x=>x.id!==c.id); save(); renderAll(); };
      card.querySelector('[data-act="focus"]').onclick=()=>focusComment(c);
      els.list.appendChild(card);
    });
  }
  function escapeHtml(s){ return String(s||'').replace(/[&<>"]/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch])); }
  function renderAll(){ renderPanel(); renderMarkers(); }
  function openPanel(){ state.panelOpen=true; els.panel.classList.add('open'); }
  function closePanel(){ state.panelOpen=false; els.panel.classList.remove('open'); }
  function setMode(on){ state.active=on; els.toggle.textContent=on?'Exit comment mode':'Comment mode'; els.toggle.classList.toggle('secondary', on); document.body.style.cursor=on?'crosshair':''; toast(on?'Comment mode on: click an element or select text':'Comment mode off'); }

  function focusComment(c){
    let el=null;
    if(c.kind==='element') el=document.querySelector(c.selector);
    if(el){ el.classList.add('fc-selected'); el.scrollIntoView({block:'center', behavior:'smooth'}); setTimeout(()=>el.classList.remove('fc-selected'),1600); }
    else window.scrollTo({top: Math.max(0,(c.rect?.top||0)+window.scrollY-140), behavior:'smooth'});
  }
  function openComposer(target, kind, extra={}){
    document.querySelector('.fc-composer')?.remove();
    state.target=target;
    const rect = extra.rect || target?.getBoundingClientRect?.() || {left: window.innerWidth/2-180, top: window.innerHeight/2-90, width: 0, height: 0};
    const comp=document.createElement('div'); comp.className='fc-composer';
    const label = kind==='text' ? `Text selection · “${(extra.quote||'').slice(0,80)}”` : elementLabel(target);
    comp.innerHTML=`<div class="fc-meta">New comment · ${escapeHtml(kind)}</div><div class="fc-small">${escapeHtml(label)}</div><textarea autofocus placeholder="Leave a comment for the agent / designer…"></textarea><div class="fc-row"><button class="fc-link" data-cancel>Cancel</button><button class="fc-btn" data-save>Save comment</button></div>`;
    document.body.appendChild(comp);
    const left=Math.min(window.innerWidth-410, Math.max(14, rect.left + rect.width + 12));
    const top=Math.min(window.innerHeight-220, Math.max(14, rect.top));
    comp.style.left=left+'px'; comp.style.top=top+'px';
    comp.querySelector('[data-cancel]').onclick=()=>comp.remove();
    comp.querySelector('[data-save]').onclick=()=>{
      const text=comp.querySelector('textarea').value.trim(); if(!text) return toast('Write a comment first');
      const comment={ id:uid(), kind, text, url:location.href, path:location.pathname, createdAt:new Date().toISOString(), updatedAt:null };
      if(kind==='element') Object.assign(comment,{ selector: selectorFor(target), label: elementLabel(target), rect: {left: rect.left, top: rect.top, width: rect.width, height: rect.height} });
      else Object.assign(comment,{ quote: extra.quote, label:'text selection', rect: {left: rect.left, top: rect.top, width: rect.width, height: rect.height} });
      state.comments.push(comment); save(); comp.remove(); clearSelectionPop(); renderAll(); openPanel(); toast('Comment saved');
    };
    comp.querySelector('textarea').focus();
  }

  function exportPayload(){
    return {
      page: { title: document.title, url: location.href, path: location.pathname },
      createdAt: new Date().toISOString(),
      count: state.comments.length,
      comments: state.comments.map((c,i)=>({ number:i+1, kind:c.kind, selector:c.selector, quote:c.quote, label:c.label, text:c.text, createdAt:c.createdAt }))
    };
  }
  function exportMarkdown(){
    const p=exportPayload();
    return `# Design comments: ${p.page.title}\n\nURL: ${p.page.url}\nCount: ${p.count}\n\n` + p.comments.map(c=>`## ${c.number}. ${c.kind.toUpperCase()} — ${c.label||c.selector||'selection'}\n\n${c.quote?`> ${c.quote}\n\n`:''}${c.text}\n\nSelector: \`${c.selector||'text-range'}\`\n`).join('\n');
  }
  function sendToHermes(){
    const md=exportMarkdown();
    els.exportText.style.display='block';
    els.exportText.value = `/goal Review these design comments for ${document.title}. Use the page URL and selectors/quotes to apply the requested changes or propose fixes.\n\n${md}`;
    navigator.clipboard?.writeText(els.exportText.value).then(()=>toast('Hermes handoff copied')).catch(()=>toast('Handoff ready below'));
  }

  let hoverEl=null;
  document.addEventListener('mouseover', e=>{
    if(!state.active) return;
    const el=e.target.closest('body *');
    if(!el || root.contains(el) || el.classList.contains('fc-marker')) return;
    hoverEl?.classList.remove('fc-hover'); hoverEl=el; hoverEl.classList.add('fc-hover');
  }, true);
  document.addEventListener('mouseout', ()=>{ if(hoverEl){hoverEl.classList.remove('fc-hover'); hoverEl=null;} }, true);
  document.addEventListener('click', e=>{
    if(!state.active) return;
    if(root.contains(e.target) || e.target.classList.contains('fc-marker') || e.target.closest('.fc-composer')) return;
    const sel=window.getSelection();
    if(sel && !sel.isCollapsed) return;
    e.preventDefault(); e.stopPropagation();
    const target=e.target.closest('body *'); if(!target) return;
    openComposer(target,'element');
  }, true);

  function selectedTextInfo(){
    const sel=window.getSelection();
    if(!sel || sel.isCollapsed || !sel.toString().trim()) return null;
    const range=sel.getRangeAt(0); const rect=range.getBoundingClientRect();
    if(!rect || (!rect.width && !rect.height)) return null;
    return { quote: sel.toString().trim(), rect };
  }
  function clearSelectionPop(){ els.selectionPop.style.display='none'; }
  document.addEventListener('mouseup', ()=>{
    if(!state.active) return;
    setTimeout(()=>{
      const info=selectedTextInfo(); if(!info) return clearSelectionPop();
      state.selection=info;
      els.selectionPop.style.left=Math.min(window.innerWidth-170, Math.max(10, info.rect.left))+'px';
      els.selectionPop.style.top=Math.max(10, info.rect.top-48)+'px';
      els.selectionPop.style.display='flex';
    },10);
  });

  els.toggle.onclick=()=>setMode(!state.active);
  els.panelBtn.onclick=()=> state.panelOpen ? closePanel() : openPanel();
  els.close.onclick=closePanel;
  els.export.onclick=()=>{ els.exportText.style.display=els.exportText.style.display==='block'?'none':'block'; els.exportText.value=exportMarkdown(); navigator.clipboard?.writeText(els.exportText.value).then(()=>toast('Export copied')); };
  els.send.onclick=sendToHermes;
  els.clear.onclick=()=>{ if(confirm('Delete all comments on this page?')){ state.comments=[]; save(); renderAll(); } };
  els.commentText.onclick=()=>{ if(state.selection) openComposer(null,'text',state.selection); };
  window.addEventListener('scroll', renderMarkers, {passive:true});
  window.addEventListener('resize', renderMarkers);

  load(); renderAll();
  window.FractalComments = { exportPayload, exportMarkdown, comments: state.comments, clear:()=>{state.comments=[]; save(); renderAll();} };
})();
