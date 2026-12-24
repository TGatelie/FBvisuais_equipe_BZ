(()=>{
 'use strict';
 const root=document.getElementById('renders-dxv3-idv');
 const dataElement=document.getElementById('renders-dxv3-idv-data');
 if(!root||!dataElement)return;
 const data=JSON.parse(dataElement.textContent),files=data.files;
 const escopoPalco=document.querySelector('[data-escopo-idv="renders-palco"]>b');
 if(escopoPalco)escopoPalco.textContent=files.filter(f=>f.surface==='Palco'&&f.status!=='incomplete').length;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=value=>String(value).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const authorNames={BE:'BE',GRAZZI:'Grazzi',CHICO:'Chico',DUD:'Duda',LEPANTOJA:'Letícia Pantoja'};
 const surfaces=['Palco','Estrelas','Delays'];
 const grid=root.querySelector('[data-render-groups]');
 const summary=root.querySelector('[data-render-summary]');
 const query=root.querySelector('[data-render-search]');
 const author=root.querySelector('[data-render-author]');
 const surface=root.querySelector('[data-render-surface]');
 const visible=root.querySelector('[data-render-visible]');
 const available=new Set(files.filter(f=>f.status==='ready').map(f=>f.id));
 const incomplete=files.filter(f=>f.status==='incomplete').length;
 const updateSummary=()=>{
  const waiting=files.length-available.size-incomplete;
  const groups=[['ARQUIVOS ÚNICOS',files.length],...surfaces.map(name=>[name.toUpperCase(),files.filter(f=>f.surface===name).length]),['LOGOS GERAIS',files.filter(f=>f.surface==='Logos').length]];
  summary.innerHTML='<div class="fd-render-totals">'+groups.map(([label,count])=>'<div><strong>'+count+'</strong><span>'+label+'</span></div>').join('')+'</div><div class="fd-render-preview-status"><span><b>Prévias disponíveis:</b> '+available.size+'</span><span><b>Sem prévia:</b> '+waiting+'</span><span><b>Arquivo incompleto:</b> '+incomplete+'</span></div>';
  const repeated=root.querySelector('.fd-renders-repeated'),duplicates=data.duplicates?.length??Math.max(0,data.listedFiles-files.length);
  if(repeated)repeated.textContent=(data.listedFiles||files.length)+' arquivos na pasta · '+duplicates+' cópias idênticas fora da contagem. As versões de um conteúdo para superfícies diferentes contam como arquivos separados.';
 };
 author.innerHTML='<option value="">Todas as autorias</option>'+Object.keys(authorNames).filter(code=>files.some(f=>f.author===code)).map(code=>'<option value="'+code+'">'+esc(authorNames[code])+'</option>').join('');
 const card=f=>{
  const remote=f.status==='preview-pending';
  const remoteUrl='https://drive.google.com/thumbnail?id='+encodeURIComponent(f.id)+'&sz=w1600';
  const thumbnail=f.status==='ready'?'<a class="fd-render-thumb" href="'+esc(f.image)+'" aria-label="Ampliar frame: '+esc(f.name)+'"><img src="'+esc(f.thumb)+'" alt="'+esc(f.name)+'" loading="lazy" decoding="async"></a>':remote?'<div class="fd-render-thumb"><img src="'+esc(remoteUrl)+'" alt="'+esc(f.name)+'" data-idv-remote="'+esc(f.id)+'" loading="lazy" decoding="async"><span class="fd-render-placeholder">Prévia ainda indisponível</span></div>':'<div class="fd-render-thumb"><span class="fd-render-placeholder">Arquivo incompleto<br>36 bytes</span></div>';
  const copies=f.copies.length>1?'<details class="fd-render-copies"><summary>'+f.copies.length+' cópias idênticas no Drive</summary><ul>'+f.copies.map((copy,index)=>'<li><a href="'+esc(copy.url)+'" target="_blank" rel="noopener">Abrir cópia '+(index+1)+' ↗</a></li>').join('')+'</ul></details>':'';
  return '<figure class="fd-render-card" data-foto-info data-render-id="'+esc(f.id)+'">'+thumbnail+'<figcaption><h4 class="fd-render-name">'+esc(f.name).replaceAll('_','_<wbr>')+'</h4><p class="fd-render-meta">'+esc(authorNames[f.author]||f.author)+' · '+esc(f.surface==='Delays'?'Delay':f.surface)+' · '+(f.bytes/1e9).toLocaleString('pt-BR',{maximumFractionDigits:2})+' GB</p><a class="fd-render-original" href="'+esc(f.url)+'" target="_blank" rel="noopener">ARQUIVO DXV3 NO DRIVE ↗</a>'+(f.status!=='ready'?'<p class="fd-render-note" data-render-note>'+esc(f.note)+'</p>':'')+(f.storageNote?'<p class="fd-render-note">'+esc(f.storageNote)+'</p>':'')+copies+'</figcaption></figure>';
 };
 grid.innerHTML=surfaces.map(name=>{const subset=files.filter(f=>f.surface===name);return '<section class="fd-render-group" data-render-group="'+name+'"><h4>'+(name==='Delays'?'DELAY':name.toUpperCase())+' <span data-group-count>'+subset.length+'</span></h4><div class="fd-render-grid">'+subset.map(card).join('')+'</div></section>';}).join('');
 const shared=files.filter(f=>f.surface==='Logos');
 if(shared.length)grid.insertAdjacentHTML('beforeend','<aside class="fd-render-common" data-render-group="Logos"><h5>LOGOS GERAIS · SUPERFÍCIE NÃO INDICADA NO NOME <span data-group-count>'+shared.length+'</span></h5><div class="fd-render-grid">'+shared.map(card).join('')+'</div></aside>');
 const cards=new Map([...grid.querySelectorAll('[data-render-id]')].map(card=>[card.dataset.renderId,card]));
 const applyFilters=()=>{let count=0;const text=norm(query.value).trim();for(const f of files){const card=cards.get(f.id);const show=(!text||norm(f.name).includes(text))&&(!author.value||f.author===author.value)&&(!surface.value||f.surface===surface.value);card.hidden=!show;if(show)count++;}for(const group of grid.querySelectorAll('[data-render-group]')){const count=[...group.querySelectorAll('.fd-render-card')].filter(card=>!card.hidden).length;group.hidden=!count;group.querySelector('[data-group-count]').textContent=count;}visible.textContent=count+' de '+files.length+' arquivos exibidos';};
 query.addEventListener('input',applyFilters);author.addEventListener('change',applyFilters);surface.addEventListener('change',applyFilters);
 const remoteState=(image,success)=>{const card=image.closest('[data-render-id]');if(!card)return;image.hidden=!success;card.querySelector('.fd-render-placeholder').hidden=success;card.querySelector('[data-render-note]').hidden=success;if(success)available.add(image.dataset.idvRemote);else available.delete(image.dataset.idvRemote);updateSummary();};
 for(const image of grid.querySelectorAll('[data-idv-remote]')){image.addEventListener('load',()=>remoteState(image,true));image.addEventListener('error',()=>remoteState(image,false));if(image.complete)remoteState(image,image.naturalWidth>0);}
 updateSummary();applyFilters();
})();
