/* ---------- utilitários ---------- */
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'[]');}catch(e){return [];}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function km(a,b,c,d){var R=6371,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r;
  var h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);
  return 2*R*Math.asin(Math.sqrt(h));}

var Store={
  online:function(){return !!DB_URL;},
  list:function(col){
    if(!DB_URL){return Promise.resolve(lsGet('gru_'+col));}
    return fetch(DB_URL.replace(/\/$/,'')+'/'+col+'.json').then(function(r){return r.json();}).then(function(d){
      return d?Object.keys(d).map(function(k){return d[k];}):[];
    }).catch(function(){return lsGet('gru_'+col);});
  },
  add:function(col,obj){
    var l=lsGet('gru_'+col);l.push(obj);lsSet('gru_'+col,l); /* cópia local sempre */
    if(!DB_URL){return Promise.resolve();}
    return fetch(DB_URL.replace(/\/$/,'')+'/'+col+'.json',{method:'POST',body:JSON.stringify(obj)}).catch(function(){});
  }
};

/* Dados dos locais: veja js/dados.js */
var COR={ref:'#2e9e5f',alta:'#c0392b',media:'#e8a317',sug:'#2b6cb0'};
var ROT={ref:'Área verde de referência',alta:'Prioridade alta',media:'Prioridade média',sug:'Sugestão da comunidade'};
var TAG={ref:'t-ref',alta:'t-alta',media:'t-media',sug:'t-sug'};
var CATS=['Mais árvores','Praça / lazer','Acessibilidade','Iluminação e segurança','Limpeza e manutenção','Drenagem / alagamento','Outro'];

var PLACES=LOCAIS.slice(), COMENTS=[], userPos=null, filtroAtual='todos';
var markers={}, userMarker=null, tempMarker=null, tempLatLng=null;

function gmaps(p){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.busca);}
function street(p){return 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+p.lat+','+p.lng;}
function rota(p){return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(p.busca)+(p.sug?'':'');}
function gembed(p){return 'https://www.google.com/maps?q='+encodeURIComponent(p.busca)+'&output=embed';}

/* ---------- mapa ---------- */
var map=L.map('mapa').setView([-23.452,-46.48],11);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);

function addMarker(p){
  var m=L.circleMarker([p.lat,p.lng],{radius:p.tipo==='ref'?11:10,color:'#fff',weight:2,fillColor:COR[p.tipo],fillOpacity:.95}).addTo(map);
  m.bindPopup('<b>'+esc(p.nome)+'</b><br><small>'+ROT[p.tipo]+'</small><p style="margin:6px 0;max-width:240px">'+esc(p.txt).slice(0,160)+(p.txt.length>160?'…':'')+'</p>'+
    '<a href="'+gmaps(p)+'" target="_blank" rel="noopener">📍 Google Maps</a> &nbsp; <a href="#" onclick="irCard(\''+p.id+'\');return false">💬 Comentar</a>');
  m.tipo=p.tipo;markers[p.id]=m;
}
LOCAIS.forEach(addMarker);

map.on('click',function(e){
  tempLatLng=e.latlng;
  if(tempMarker){map.removeLayer(tempMarker);}
  tempMarker=L.circleMarker(e.latlng,{radius:9,color:'#2b6cb0',weight:3,fillColor:'#fff',fillOpacity:1}).addTo(map);
  document.getElementById('sugCoord').textContent=e.latlng.lat.toFixed(5)+', '+e.latlng.lng.toFixed(5);
  document.getElementById('formSug').style.display='block';
});
document.getElementById('sugCancelar').onclick=function(){
  document.getElementById('formSug').style.display='none';
  if(tempMarker){map.removeLayer(tempMarker);tempMarker=null;}
};
document.getElementById('sugSalvar').onclick=function(){
  var nome=document.getElementById('sugNome').value.trim(),
      bairro=document.getElementById('sugBairro').value.trim(),
      txt=document.getElementById('sugTxt').value.trim();
  if(!tempLatLng){return;}
  if(nome.length<3||txt.length<5){alert('Preencha o nome do local e explique por que ele precisa de mais verde.');return;}
  var p={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),nome:nome,bairro:bairro||'Guarulhos',tipo:'sug',
         lat:tempLatLng.lat,lng:tempLatLng.lng,busca:tempLatLng.lat.toFixed(6)+','+tempLatLng.lng.toFixed(6),fotoQ:nome+' Guarulhos',txt:txt,sug:true,ts:Date.now()};
  Store.add('sugestoes',p);
  PLACES.push(p);addMarker(p);
  document.getElementById('sugNome').value='';document.getElementById('sugBairro').value='';document.getElementById('sugTxt').value='';
  document.getElementById('sugCancelar').onclick();
  renderCards();atualizaStats();preencheSelects();
  setTimeout(function(){irCard(p.id);},200);
};

/* filtros */
document.getElementById('filtros').addEventListener('click',function(e){
  var b=e.target.closest('.chip');if(!b){return;}
  document.querySelectorAll('#filtros .chip').forEach(function(x){x.classList.remove('on');});
  b.classList.add('on');filtroAtual=b.dataset.f;aplicaFiltro();
});
function aplicaFiltro(){
  PLACES.forEach(function(p){
    var m=markers[p.id];if(!m){return;}
    var show=(filtroAtual==='todos'||p.tipo===filtroAtual);
    if(show){m.addTo(map);}else{map.removeLayer(m);}
    var c=document.getElementById('card-'+p.id);if(c){c.style.display=show?'':'none';}
  });
}

/* perto de mim */
document.getElementById('btnPerto').onclick=function(){
  var b=this;
  if(!navigator.geolocation){alert('Seu navegador não permite localização.');return;}
  b.disabled=true;b.textContent='Localizando…';
  navigator.geolocation.getCurrentPosition(function(pos){
    userPos={lat:pos.coords.latitude,lng:pos.coords.longitude};
    if(userMarker){map.removeLayer(userMarker);}
    userMarker=L.circleMarker([userPos.lat,userPos.lng],{radius:9,color:'#fff',weight:3,fillColor:'#111',fillOpacity:1}).addTo(map).bindPopup('Você está aqui');
    var ord=PLACES.slice().sort(function(a,b){return km(userPos.lat,userPos.lng,a.lat,a.lng)-km(userPos.lat,userPos.lng,b.lat,b.lng);});
    var perto=ord[0];
    map.fitBounds([[userPos.lat,userPos.lng],[perto.lat,perto.lng]],{padding:[50,50],maxZoom:14});
    b.disabled=false;b.textContent='📍 Perto de mim';
    renderCards();preencheSelects();
    document.getElementById('infoOrdem').textContent='Lista ordenada do mais perto para o mais longe de você.';
    document.getElementById('locais').scrollIntoView();
  },function(){
    b.disabled=false;b.textContent='📍 Perto de mim';
    alert('Não foi possível obter sua localização. Verifique a permissão do navegador ou escolha o local na lista.');
  },{enableHighAccuracy:false,timeout:12000});
};

/* ---------- seleção de local ---------- */
function preencheSelects(){
  var sel=document.getElementById('selLocal'),cur=sel.value;
  sel.innerHTML='<option value="">Escolher um local…</option>';
  ordenados().forEach(function(p){
    var o=document.createElement('option');o.value=p.id;
    o.textContent=p.nome+(userPos?' ('+km(userPos.lat,userPos.lng,p.lat,p.lng).toFixed(1)+' km)':'');
    sel.appendChild(o);
  });
  sel.value=cur;
  var sb=document.getElementById('selBairro'),cb=sb.value;sb.innerHTML='';
  PLACES.filter(function(p){return p.tipo!=='ref';}).forEach(function(p){
    var o=document.createElement('option');o.value=p.id;o.textContent=p.nome;sb.appendChild(o);
  });
  if(cb){sb.value=cb;}
}
document.getElementById('selLocal').onchange=function(){if(this.value){irCard(this.value);}};
function ordenados(){
  var l=PLACES.slice();
  if(userPos){l.sort(function(a,b){return km(userPos.lat,userPos.lng,a.lat,a.lng)-km(userPos.lat,userPos.lng,b.lat,b.lng);});}
  return l;
}
function irCard(id){
  var c=document.getElementById('card-'+id);if(!c){return;}
  c.style.display='';
  c.scrollIntoView({behavior:'smooth',block:'start'});
  c.style.boxShadow='0 0 0 3px #2e9e5f';setTimeout(function(){c.style.boxShadow='';},2200);
  var p=PLACES.find(function(x){return x.id===id;});
  if(p){map.setView([p.lat,p.lng],14);}
}

/* ---------- cartões ---------- */
function renderCards(){
  var lista=document.getElementById('lista');lista.innerHTML='';
  ordenados().forEach(function(p){
    var d=document.createElement('div');d.className='card local';d.id='card-'+p.id;
    var dist=userPos?'<span class="dist">a '+km(userPos.lat,userPos.lng,p.lat,p.lng).toFixed(1)+' km de você</span>':'';
    d.innerHTML=
      '<div class="fotos"><div class="foto" data-fotos="'+p.id+'">Carregando fotos…</div>'+
      '<div class="up"><label for="in-'+p.id+'">📷 Adicionar foto do grupo</label><input type="file" accept="image/*" id="in-'+p.id+'"></div></div>'+
      '<div><span class="tag '+TAG[p.tipo]+'">'+ROT[p.tipo]+'</span>'+dist+
      '<h3>'+esc(p.nome)+'</h3><div style="color:#5b7165;font-size:.88rem">Bairro/região: '+esc(p.bairro)+'</div>'+
      '<p>'+esc(p.txt)+'</p>'+
      '<div class="links">'+
      '<a class="btn" target="_blank" rel="noopener" href="'+gmaps(p)+'">📍 Google Maps</a>'+
      '<a class="btn sec" target="_blank" rel="noopener" href="'+street(p)+'">🚶 Street View</a>'+
      '<a class="btn sec" target="_blank" rel="noopener" href="'+rota(p)+'">🧭 Como chegar</a>'+
      '<button class="btn sec" data-mapa="'+p.id+'">🗺️ Ver no mapa</button>'+
      '<button class="btn sec" data-gm="'+p.id+'">🗺️ Mapa do Google aqui</button>'+
      '</div><div class="gmbox"></div>'+
      '<div class="com" data-com="'+p.id+'"><h4>💬 Sugestões de melhoria (<span class="nc">0</span>)</h4><div class="lc"></div>'+
      '<form data-form="'+p.id+'">'+
      '<input type="text" name="nome" placeholder="Seu nome (ou apelido)" maxlength="40" required>'+
      '<select name="cat">'+CATS.map(function(c){return '<option>'+c+'</option>';}).join('')+'</select>'+
      '<textarea class="full" name="texto" placeholder="O que poderia melhorar aqui? (ex.: plantar árvores na calçada, revitalizar a praça...)" maxlength="500" required></textarea>'+
      '<div class="full"><button class="btn" type="submit">Enviar sugestão</button></div></form></div></div>';
    lista.appendChild(d);
    d.querySelector('input[type=file]').addEventListener('change',function(ev){
      var f=ev.target.files[0];if(!f){return;}
      var box=d.querySelector('[data-fotos]');
      box.className='foto ok-f';
      box.innerHTML='<img alt="Foto do grupo em '+esc(p.nome)+'"><figcaption>Foto do grupo: '+esc(p.nome)+'</figcaption>';
      box.querySelector('img').src=URL.createObjectURL(f);
    });
    renderComents(p.id);
    obs.observe(d);
  });
  aplicaFiltro();
}
document.getElementById('lista').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b){return;}
  if(b.dataset.mapa){
    var p=PLACES.find(function(x){return x.id===b.dataset.mapa;});
    document.getElementById('mapa-sec').scrollIntoView();
    setTimeout(function(){map.setView([p.lat,p.lng],15);if(markers[p.id]){markers[p.id].addTo(map).openPopup();}},450);
  }
  if(b.dataset.gm){
    var q=PLACES.find(function(x){return x.id===b.dataset.gm;});
    var box=b.closest('.card').querySelector('.gmbox');
    box.innerHTML=box.innerHTML?'':'<iframe class="mapaG" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="'+gembed(q)+'" title="Google Maps"></iframe>';
  }
});
document.getElementById('lista').addEventListener('submit',function(e){
  var f=e.target.closest('form[data-form]');if(!f){return;}
  e.preventDefault();
  var id=f.dataset.form,nome=f.elements['nome'].value.trim(),texto=f.elements['texto'].value.trim();
  if(nome.length<2||texto.length<5){return;}
  var c={pid:id,nome:nome,cat:f.elements['cat'].value,texto:texto,ts:Date.now()};
  Store.add('comentarios',c);COMENTS.push(c);
  f.elements['texto'].value='';
  renderComents(id);atualizaStats();
});
function renderComents(id){
  var box=document.querySelector('[data-com="'+id+'"]');if(!box){return;}
  var l=COMENTS.filter(function(c){return c.pid===id;}).sort(function(a,b){return b.ts-a.ts;});
  box.querySelector('.nc').textContent=l.length;
  var lc=box.querySelector('.lc');lc.innerHTML='';
  if(!l.length){var v=document.createElement('div');v.style.cssText='font-size:.88rem;color:#68796f;margin-bottom:8px';v.textContent='Seja o primeiro a sugerir uma melhoria para este local.';lc.appendChild(v);}
  l.slice(0,30).forEach(function(c){
    var it=document.createElement('div');it.className='com-item';
    var b=document.createElement('b');b.textContent=c.nome;
    var cat=document.createElement('span');cat.className='cat';cat.textContent=c.cat||'Outro';
    var br=document.createElement('div');br.textContent=c.texto;
    var s=document.createElement('small');s.textContent=new Date(c.ts).toLocaleDateString('pt-BR');
    it.appendChild(b);it.appendChild(cat);it.appendChild(br);it.appendChild(s);lc.appendChild(it);
  });
}

/* ---------- fotos ---------- */
/* 1) usa as fotos listadas em js/dados.js (arquivos da pasta fotos/ ou links)
   2) se o local não tiver foto, busca no Wikimedia Commons (com crédito) */
var obs=new IntersectionObserver(function(es){
  es.forEach(function(en){
    if(!en.isIntersecting){return;}
    obs.unobserve(en.target);
    var box=en.target.querySelector('[data-fotos]');
    var p=PLACES.find(function(x){return 'card-'+x.id===en.target.id;});
    if(box&&box.className==='foto'&&p){carregaFotos(p,box);}
  });
},{rootMargin:'200px'});

function galeria(box,p,itens){
  box.className='foto ok-f';box.innerHTML='';
  var main=document.createElement('img');main.loading='lazy';main.alt='Foto de '+p.nome;
  var cr=document.createElement('div');cr.className='credito';
  box.appendChild(main);box.appendChild(cr);
  function mostra(it){
    main.src=it.src;cr.innerHTML='';
    cr.appendChild(document.createTextNode((it.credito||'')+' '));
    if(it.link){var a=document.createElement('a');a.href=it.link;a.target='_blank';a.rel='noopener';a.textContent='Fonte';cr.appendChild(a);}
    if(it.aviso){cr.appendChild(document.createTextNode(' '+it.aviso));}
  }
  mostra(itens[0]);
  if(itens.length>1){
    var mini=document.createElement('div');mini.className='mini';
    itens.forEach(function(it){var t=document.createElement('img');t.loading='lazy';t.alt='';t.src=it.src;t.onclick=function(){mostra(it);};mini.appendChild(t);});
    box.insertBefore(mini,cr);
  }
  return main;
}

/* Fotos da pasta fotos/: basta salvar o arquivo com o nome certo, ex.: pimentas-1.jpg, pimentas-2.png
   (nome do local + número de 1 a 4; extensões aceitas: jpg, jpeg, png, webp) */
var EXTS=['jpg','jpeg','png','webp'];
function sondaFoto(base,n,i,cb){
  if(i>=EXTS.length){cb(null);return;}
  var src='fotos/'+base+'-'+n+'.'+EXTS[i],im=new Image();
  im.onload=function(){cb(src);};
  im.onerror=function(){sondaFoto(base,n,i+1,cb);};
  im.src=src;
}
function fotosDaPasta(p){
  return Promise.all([1,2,3,4].map(function(n){return new Promise(function(res){sondaFoto(p.id,n,0,res);});}))
    .then(function(r){return r.filter(Boolean).map(function(src){return {src:src,credito:'Foto do grupo.'};});});
}

function carregaFotos(p,box){
  fotosDaPasta(p).then(function(pasta){
    if(box.className!=='foto'){return;}
    var listadas=(p.fotos||[]).map(function(f){
      return {src:/^https?:/.test(f.arquivo)?f.arquivo:'fotos/'+f.arquivo,credito:f.credito||'Foto do grupo',link:f.link};
    });
    var itens=pasta.concat(listadas);
    if(!itens.length){buscaCommons(p,box);return;}
    var img=galeria(box,p,itens);
    img.onerror=function(){box.className='foto';box.textContent='Carregando fotos…';buscaCommons(p,box);};
  });
}

function semFoto(box,msg){
  if(box.className==='foto'){box.innerHTML='<div style="font-size:2rem">📷</div>'+msg+'<br>Use “Adicionar foto do grupo” ou coloque a foto na pasta fotos/ (veja o README).';}
}

function buscaCommons(p,box){
  var url='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch='+
    encodeURIComponent(p.fotoQ)+'&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=640';
  fetch(url).then(function(r){return r.json();}).then(function(d){
    var pg=d&&d.query?Object.keys(d.query.pages).map(function(k){return d.query.pages[k];}):[];
    var fs=pg.filter(function(x){return x.imageinfo&&/^image\/(jpeg|png)$/.test(x.imageinfo[0].mime);}).slice(0,3);
    if(box.className!=='foto'){return;}
    if(!fs.length){semFoto(box,'Sem foto automática para este local.');return;}
    var itens=fs.map(function(x){
      var ii=x.imageinfo[0],m=ii.extmetadata||{};
      var autor=(m.Artist&&m.Artist.value||'autor desconhecido').replace(/<[^>]*>/g,'').slice(0,60);
      var lic=(m.LicenseShortName&&m.LicenseShortName.value)||'licença livre';
      return {src:ii.thumburl||ii.url,credito:'Foto: '+autor+' • '+lic+' • Wikimedia Commons.',link:ii.descriptionurl,aviso:'(busca automática: confira se corresponde ao local)'};
    });
    galeria(box,p,itens);
  }).catch(function(){semFoto(box,'Não foi possível carregar fotos agora.');});
}

/* ---------- baixar comentários em .txt ---------- */
/* Gera o arquivo "comentarios-guarulhos.txt" no aparelho de quem clicou, com
   nome, local, categoria e comentário de tudo que este navegador conhece. */
function baixarTxt(){
  var nomeLocal=function(id){var p=PLACES.find(function(x){return x.id===id;});return p?p.nome:'(local removido)';};
  var fmt=function(ts){return new Date(ts).toLocaleString('pt-BR');};
  var L=['COMENTÁRIOS — ONDE ESTÁ O VERDE? (GUARULHOS)','Arquivo gerado em: '+fmt(Date.now()),'Total de comentários: '+COMENTS.length,'','========================================',''];
  if(!COMENTS.length){L.push('(Nenhum comentário ainda.)','');}
  COMENTS.slice().sort(function(a,b){return a.ts-b.ts;}).forEach(function(c){
    L.push('Nome: '+c.nome,'Local: '+nomeLocal(c.pid),'Categoria: '+(c.cat||'Outro'),
           'Comentário: '+String(c.texto).replace(/\r?\n/g,' '),'Data: '+fmt(c.ts),'----------------------------------------','');
  });
  var sug=PLACES.filter(function(p){return p.sug;});
  if(sug.length){
    L.push('','LOCAIS SUGERIDOS PELOS VISITANTES','========================================','');
    sug.forEach(function(p){
      L.push('Local: '+p.nome,'Bairro: '+p.bairro,'Motivo: '+String(p.txt).replace(/\r?\n/g,' '),
             'Posição: '+p.lat.toFixed(5)+', '+p.lng.toFixed(5),'----------------------------------------','');
    });
  }
  var blob=new Blob(['\uFEFF'+L.join('\r\n')],{type:'text/plain;charset=utf-8'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='comentarios-guarulhos.txt';
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
}
document.getElementById('btnTxt').onclick=baixarTxt;

/* ---------- estatísticas e resumo ---------- */
function atualizaStats(){
  document.getElementById('nLocais').textContent=PLACES.length;
  document.getElementById('nSug').textContent=PLACES.filter(function(p){return p.sug;}).length;
  document.getElementById('nCom').textContent=COMENTS.length;
  var cont={};COMENTS.forEach(function(c){var k=c.cat||'Outro';cont[k]=(cont[k]||0)+1;});
  var ks=Object.keys(cont).sort(function(a,b){return cont[b]-cont[a];});
  var r=document.getElementById('resumo');
  if(!ks.length){r.textContent='Ainda não há comentários.';return;}
  var mx=cont[ks[0]];r.innerHTML='';
  ks.forEach(function(k){
    var row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:10px;margin:6px 0;font-size:.9rem';
    var n=document.createElement('span');n.style.cssText='width:190px;flex:none';n.textContent=k;
    var bar=document.createElement('div');bar.style.cssText='height:14px;border-radius:99px;background:#2e9e5f;width:'+Math.max(6,cont[k]/mx*60)+'%';
    var v=document.createElement('b');v.textContent=cont[k];
    row.appendChild(n);row.appendChild(bar);row.appendChild(v);r.appendChild(row);
  });
}

/* ---------- checklist ---------- */
var ITENS=['As ruas do entorno têm árvores nas calçadas?','Há sombra suficiente para quem caminha ou espera o ônibus?','A praça mais próxima existe e está conservada?','Há bancos, iluminação e acessibilidade na praça?','Existem terrenos vazios que poderiam virar praça ou horta?','Há muito piso de concreto/asfalto sem área permeável?','Há sinais de alagamento ou água parada depois da chuva?','Existem árvores doentes, podadas de forma errada ou plantas danificadas?','Fotografamos o local (com autorização, sem mostrar pessoas)?','Entrevistamos pelo menos 3 moradores?'];
var ul=document.getElementById('checks');
ITENS.forEach(function(t){var li=document.createElement('li');var l=document.createElement('label');var i=document.createElement('input');i.type='checkbox';l.appendChild(i);l.appendChild(document.createTextNode(' '+t));li.appendChild(l);ul.appendChild(li);});
ul.addEventListener('change',function(){
  var tot=ul.querySelectorAll('input').length,ok=ul.querySelectorAll('input:checked').length,p=Math.round(ok/tot*100);
  document.getElementById('barra').style.width=p+'%';document.getElementById('pct').textContent=p+'%';
});

/* ---------- campanha ---------- */
var textoPeca='';
document.getElementById('btnGerar').onclick=function(){
  var p=PLACES.find(function(x){return x.id===document.getElementById('selBairro').value;});if(!p){return;}
  document.getElementById('pecaTit').textContent='Mais verde em '+p.nome+'!';
  var corpo='Árvore na calçada é sombra, ar mais fresco e bairro mais bonito. Queremos mais árvores, praças cuidadas e áreas permeáveis em '+p.nome+'. Venha participar: indique um local, ajude no plantio e cuide da sua praça.';
  document.getElementById('pecaTxt').textContent=corpo;
  document.getElementById('peca').style.display='block';
  document.getElementById('pecaAcoes').style.display='flex';
  textoPeca='Mais verde em '+p.nome+'! '+corpo+' #MaisVerdeNoMeuBairro #Guarulhos';
};
document.getElementById('btnCopiar').onclick=function(){
  if(navigator.clipboard){navigator.clipboard.writeText(textoPeca).then(function(){alert('Texto copiado!');});}
  else{prompt('Copie o texto:',textoPeca);}
};

/* ---------- início ---------- */
document.getElementById('statusCom').innerHTML=Store.online()
  ? '🌐 <b>Modo online:</b> as sugestões e comentários são compartilhados com todos os visitantes.'
  : 'ℹ️ <b>Modo local:</b> as sugestões ficam salvas apenas neste navegador. (Para compartilhar com todos, configure o banco de dados — veja as instruções no código.)';
document.getElementById('statusCom').className=Store.online()?'ok':'aviso';

Promise.all([Store.list('sugestoes'),Store.list('comentarios')]).then(function(r){
  r[0].forEach(function(p){
    if(!p||!p.id||isNaN(p.lat)||isNaN(p.lng)){return;}
    if(PLACES.some(function(x){return x.id===p.id;})){return;}
    p.tipo='sug';p.sug=true;PLACES.push(p);addMarker(p);
  });
  COMENTS=r[1].filter(function(c){return c&&c.pid&&c.texto;});
  preencheSelects();renderCards();atualizaStats();
});
preencheSelects();renderCards();atualizaStats();
