
(function(){
  const qs = (s, el=document)=>el.querySelector(s);
  const qsa = (s, el=document)=>Array.from(el.querySelectorAll(s));

  // Theme
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('s300_theme');
  if(savedTheme==='dark'){ root.classList.add('dark'); }
  qs('#darkToggle').addEventListener('click', ()=>{
    root.classList.toggle('dark');
    localStorage.setItem('s300_theme', root.classList.contains('dark') ? 'dark' : 'light');
  });
  qs('#printBtn').addEventListener('click', ()=> window.print());

  // Search highlight
  const search = qs('#siteSearch');
  const clear = qs('#clearSearch');
  let marks = [];
  function clearMarks(){
    marks.forEach(m=>{
      const parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
    marks = [];
  }
  function doSearch(q){
    clearMarks();
    if(!q) return;
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig');
    qsa('article section').forEach(sec=>{
      qsa('h2, h3, h4, p, li, td', sec).forEach(node=>{
        node.childNodes.forEach(child=>{
          if(child.nodeType===3){
            const val = child.nodeValue;
            if(!val) return;
            let lastIndex = 0;
            val.replace(re, (match, offset)=>{
              const frag = document.createDocumentFragment();
              frag.appendChild(document.createTextNode(val.slice(lastIndex, offset)));
              const mark = document.createElement('mark');
              mark.textContent = match;
              marks.push(mark);
              frag.appendChild(mark);
              lastIndex = offset + match.length;
              child.parentNode.replaceChild(frag, child);
            });
          }
        });
      });
    });
    if(marks[0]) marks[0].scrollIntoView({behavior:'smooth', block:'center'});
  }
  search.addEventListener('input', e=> doSearch(e.target.value.trim()));
  clear.addEventListener('click', ()=>{ search.value=''; doSearch(''); });

  // Screenshot uploads
  qsa('.screenshot').forEach(section => {
    const input = qs('.shotUpload', section);
    if(!input) return;
    input.addEventListener('change', e=>{
      const f = e.target.files[0];
      if(!f) return;
      const img = new Image();
      img.onload = () => { section.appendChild(img); };
      img.alt = 'Inserted screenshot';
      img.src = URL.createObjectURL(f);
    });
  });

  // Checklist persistence
  qsa('.checklist input[type=checkbox]').forEach(cb=>{
    const key = 's300_ck_' + (cb.dataset.key || cb.name || Math.random());
    const v = localStorage.getItem(key);
    if(v==='1') cb.checked = true;
    cb.addEventListener('change', ()=> localStorage.setItem(key, cb.checked ? '1' : '0'));
  });
})();
