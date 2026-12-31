/* Pokémon Heaven & Hell V5.0 — catálogo da Pokédex para ficha PC e Mobile.
   Apenas registros PUBLICADOS. Nenhuma credencial privada, escrita remota ou alteração automática de personagens. */
(function () {
  'use strict';
  if (window.HH_GM_CATALOG_BRIDGE) return;
  var API = 'https://eoteckuikfmhfmkbbndc.supabase.co/rest/v1/';
  var PUBLIC_KEY = 'sb_publishable_a7zlErG9omVgrP_W9MK-4w_yjvP3Qd8';
  var GM_SITE = 'https://n4nd0-hub.github.io/Pok-dex-GM/';
  var CACHE_DB = 'hh-pokedex-gm-bridge-v5';
  var cache = {species:[], forms:[], customMegas:[], savedAt:0};
  /* INDEPENDENT_CUSTOM_MEGA_V1 — Megas criadas sem duplicar a espécie oficial. */
  var catalog = [];
  var online = false;
  var busy = null;
  var mounted = false;
  var originalFind = null;
  var originalMegaModal = null;
  var originalLoadMegas = null;
  var lastError = '';
  var repositoryLibrary = null;

  async function repositoryRows(force) {
    if (!window.POKEDEX_REPOSITORY) {
      if (!repositoryLibrary) repositoryLibrary = new Promise(function(resolve,reject){
        var script = document.createElement('script');
        script.src = GM_SITE + 'repository-catalog.js?files=1';
        script.onload = function(){
          if (window.POKEDEX_REPOSITORY) resolve();
          else {repositoryLibrary=null; reject(Error('Catálogo dos arquivos indisponível.'));}
        };
        script.onerror = function(){script.remove();repositoryLibrary=null;reject(Error('Não foi possível consultar as criações do Git.'));};
        document.head.appendChild(script);
      });
      await repositoryLibrary;
    }
    var data = await window.POKEDEX_REPOSITORY.fetchCatalog({baseUrl:GM_SITE,force:!!force});
    return window.POKEDEX_REPOSITORY.publicRows(data);
  }
  function dexNumber(entry) {
    var value = Number(entry.dex);
    return Number.isFinite(value) && value > 0 ? value : Infinity;
  }
  function dexOrder(a, b) {
    var left = dexNumber(a), right = dexNumber(b);
    return (left === right ? 0 : left < right ? -1 : 1)
      || a.name.localeCompare(b.name,'pt-BR',{numeric:true,sensitivity:'base'})
      || String(a.gmId || a.id || '').localeCompare(String(b.gmId || b.id || ''));
  }
  function dexLabel(entry) {
    var value = dexNumber(entry);
    return value === Infinity ? '—' : '#' + String(value).padStart(3,'0');
  }
  function catalogSections(entries) {
    return {
      species:entries.filter(function(s){return !s.megaOnly;}).sort(dexOrder),
      forms:entries.flatMap(function(s){return s.forms.map(function(f){return {species:s,form:f};});})
        .sort(function(a,b){return dexOrder(a.species,b.species) || dexOrder(a.form,b.form);})
    };
  }
  function catalogSummary() {
    var sections = catalogSections(catalog);
    return sections.species.length+' espécie(s) · '+sections.forms.length+' forma(s)';
  }
  function references(value) {
    if (Array.isArray(value)) return value.flatMap(references);
    if (value && typeof value === 'object') {
      return references(value.name || value.speciesId || value.id || value.slug);
    }
    return String(value || '').split(/\s*(?:→|->|;|\n|\|)\s*/).map(key)
      .filter(function(token){return token && !/^(?:nenhum|nenhuma|none|nao|n-a|forma-final)$/.test(token);});
  }
  function evolutionLines(entries) {
    var aliases = new Map(), parents = new Map(), edges = new Map();
    entries.forEach(function(s){
      parents.set(s.gmId, s.gmId); edges.set(s.gmId, new Set());
      [s.gmId, s.id, s.slug, s.name].map(key).filter(Boolean).forEach(function(alias){aliases.set(alias, s.gmId);});
    });
    function root(id) {
      if (!parents.has(id)) parents.set(id, id);
      if (parents.get(id) !== id) parents.set(id, root(parents.get(id)));
      return parents.get(id);
    }
    function connect(a, b) {parents.set(root(b), root(a));}
    /* Liga pelo ID salvo pela Pokédex GM (previousId/nextIds). O nome
       guardado na evolução pode ficar desatualizado quando o GM renomeia
       uma etapa; nesse caso o nome antigo separava a linha. */
    function evoRefs(ids, names) {
      var known = references(ids).filter(function(alias){return aliases.has(alias);});
      return known.length ? known : references(names);
    }
    entries.forEach(function(s){
      var ev = s.evolution || {};
      var previous = evoRefs(ev.previousId, ev.previous || ev.evolvesFrom);
      var next = evoRefs(ev.nextIds, ev.next || ev.evolvesTo);
      previous.forEach(function(alias){
        var id = aliases.get(alias);
        connect(s.gmId, id || 'unpublished:' + alias);
        if (id && id !== s.gmId) edges.get(id).add(s.gmId);
      });
      next.forEach(function(alias){
        var id = aliases.get(alias);
        connect(s.gmId, id || 'unpublished:' + alias);
        if (id && id !== s.gmId) edges.get(s.gmId).add(id);
      });
    });
    var groups = new Map();
    entries.forEach(function(s){
      var id = root(s.gmId);
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(s);
    });
    return Array.from(groups.values()).map(function(members){
      var byId = new Map(members.map(function(s){return [s.gmId, s];}));
      var pending = new Map(members.map(function(s){return [s.gmId, 0];}));
      members.forEach(function(s){edges.get(s.gmId).forEach(function(id){if (pending.has(id)) pending.set(id, pending.get(id) + 1);});});
      var queue = members.filter(function(s){return !pending.get(s.gmId);}).sort(dexOrder);
      var sorted = [], visited = new Set();
      while (queue.length) {
        var s = queue.shift();
        if (visited.has(s.gmId)) continue;
        visited.add(s.gmId); sorted.push(s);
        edges.get(s.gmId).forEach(function(id){
          if (!pending.has(id)) return;
          pending.set(id, pending.get(id) - 1);
          if (!pending.get(id)) queue.push(byId.get(id));
        });
        queue.sort(dexOrder);
      }
      // Dados incompletos ou circulares continuam visíveis, sem duplicação.
      members.filter(function(s){return !visited.has(s.gmId);}).sort(dexOrder).forEach(function(s){sorted.push(s);});
      return {members: sorted, first: members.slice().sort(dexOrder)[0]};
    }).sort(function(a,b){return dexOrder(a.first, b.first);});
  }

  var chaves=new Map();
  function key(s) {
    s=String(s == null ? '' : s);
    var k=chaves.get(s);
    if(k===undefined){
      k=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      if(chaves.size>6000)chaves.clear();
      chaves.set(s,k);
    }
    return k;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function art(s) {
    if (!s || typeof s !== 'string') return '';
    try { var u = new URL(s); return u.protocol === 'https:' ? u.href : ''; }
    catch (err) { return ''; }
  }
  function stats(s) {
    var result = {};
    ['hp','atk','def','spa','spd','spe'].forEach(function(k) {
      var value = Number(s && s[k]);
      result[k] = Number.isFinite(value) ? Math.max(1,Math.min(999,Math.round(value))) : 1;
    });
    return result;
  }
  function abilities(raw) {
    return Array.isArray(raw) ? raw.filter(function(a){return a && a.name;}).map(function(a){
      var desc=String(a.text || a.description || '');
      /* Sistema de QD: d6 de dano viram dados da QD e curas viram % do HP */
      if (window.hhQdText) desc=window.hhQdText.convert(desc);
      return {name:String(a.name), description:desc};
    }) : [];
  }
  function learnLevel(s) {
    var match = String(s || '').match(/(?:lv\.?|level|nível)\s*(\d+)/i);
    return match ? Number(match[1]) : null;
  }
  /* descrição salva meio em inglês no Pokédex GM volta para o texto em português */
  function textoMove(m){var t=String(m.text || m.description || ''),n=window.HH_EFEITO_NOVO && window.HH_EFEITO_NOVO[String(m.name).toLowerCase().trim().replace(/['’.]/g,'').replace(/\s+/g,'-')];
    if(n && /\b(?:the|its|this|with|and|by|of|user|target)\b/i.test(t))return n;
    return window.hhFixEffectPt && window.hhFixEffectPt(t) || t;}
  function moves(raw) {
    return Array.isArray(raw) ? raw.filter(function(m){return m && m.name;}).map(function(m) {
      var accuracy = m.accuracy == null || m.accuracy === '' ? null : Number(m.accuracy);
      return {name:String(m.name),type:m.type || 'Normal',category:m.category || 'Status',
        power:Number(m.power || 0),accuracy:accuracy == null ? null : Math.max(1,Math.min(90,accuracy)),
        alwaysHits:accuracy == null,description:window.hhQdText?window.hhQdText.convert(textoMove(m)):textoMove(m),
        learnLevel:learnLevel(m.learn),learnMethod:m.learn || '',
        source:'Pokédex GM',tags:Array.isArray(m.tags)?m.tags.map(String):[],specialRules:m.specialRules || []};
    }) : [];
  }
  function adaptForm(record) {
    var d = record && (record.data || record);
    if (!d || !d.name) return null;
    var aa = abilities(d.abilities);
    return {id:String(d.id || record.form_id || ''),name:String(d.name),slug:d.slug || '',
      formType:String(d.kind || 'alternate').toLowerCase(),kind:String(d.kind || 'alternate').toLowerCase(),
      types:[d.type1 || 'Normal',d.type2 || ''].filter(Boolean),
      baseStats:stats(d.baseStats),ability:aa[0] || {name:'',description:''},
      abilities:aa,image:{dataUrl:art(d.artUrl || d.thumbUrl || '')},
      specialRules:d.specialRules ? [String(d.specialRules)] : [],
      trigger:d.trigger && typeof d.trigger==='object' ? d.trigger : null,
      revision:Number(record.revision || d.revision || 1),
      createdAt:record.created_at || d.createdAt || '',
      publishedAt:record.published_at || d.publishedAt || ''};
  }
  function adaptIndependentMega(record) {
    var d = record && (record.data || record);
    var form = adaptForm(record);
    if (!d || !form) return null;
    form.formType='mega';
    form.kind='mega';
    form.independentMega=true;
    form.parentPokeapiId=Number(d.parentPokeapiId || record.parent_pokeapi_id || 0) || null;
    form.parentName=String(d.parentName || record.parent_name || '');
    form.parentSlug=String(d.parentSlug || record.parent_slug || key(form.parentName));
    form.parentSpriteUrl=art(d.parentSpriteUrl || record.parent_sprite_url || '');
    return form;
  }
  function adaptSpecies(record, formRecords) {
    var d = record && (record.data || record);
    if (!d || !d.name || !d.baseStats) return null;
    var aa = abilities(d.abilities);
    var id = String(record.species_id || d.id || '');
    if (!id) return null;
    var fs = formRecords.filter(function(f){return String(f.species_id) === id;})
      .map(adaptForm).filter(Boolean);
    return {id:'gm-'+id, gmId:id,slug:d.slug || record.slug || '',name:String(d.name),
      dex:d.dex == null ? null : Number(d.dex),category:d.category || '',
      classification:d.classification || record.classification || 'fakemon',
      types:[d.type1 || record.type1 || 'Normal',d.type2 || record.type2 || ''].filter(Boolean),
      baseStats:stats(d.baseStats),ability:aa[0] || {name:'',description:''},abilities:aa,
      image:{dataUrl:art(d.coverUrl || d.thumbUrl || '')},moves:moves(d.moves),
      evolution:d.evolution || {},specialRules:d.specialRules ? [String(d.specialRules)] : [],
      forms:fs,revision:Number(record.revision || d.revision || 1),
      createdAt:record.created_at || d.createdAt || '',
      publishedAt:record.published_at || d.publishedAt || '',
      description:d.description || '',source:'Pokédex GM'};
  }
  function build(species, forms, customMegaRows) {
    if (!Array.isArray(species) || !Array.isArray(forms)) throw Error('Resposta inválida do banco.');
    var result = species.map(function(r, index){
      var entry = adaptSpecies(r,forms);
      if (entry) entry.catalogOrder = index;
      return entry;
    }).filter(Boolean);
    (Array.isArray(customMegaRows) ? customMegaRows : []).forEach(function(row){
      var form=adaptIndependentMega(row);
      if(!form || !form.parentPokeapiId) return;
      var parent=result.find(function(s){
        return (s.classification!=='fakemon' && Number(s.dex)===Number(form.parentPokeapiId))
          || key(s.slug)===key(form.parentSlug)
          || key(s.name)===key(form.parentName);
      });
      if(parent){
        if(!parent.forms.some(function(f){return String(f.id)===String(form.id);})) parent.forms.push(form);
        return;
      }
      result.push({
        id:'gm-pokeapi-'+form.parentPokeapiId,
        gmId:'pokeapi-'+form.parentPokeapiId,
        slug:form.parentSlug || key(form.parentName),
        name:form.parentName || ('Pokémon #'+form.parentPokeapiId),
        dex:form.parentPokeapiId,
        category:'Espécie oficial · base via PokéAPI',
        classification:'official',
        types:[],
        baseStats:{hp:0,atk:0,def:0,spa:0,spd:0,spe:0},
        ability:{name:'',description:''},abilities:[],
        image:{dataUrl:form.parentSpriteUrl},moves:[],evolution:{},specialRules:[],
        forms:[form],revision:form.revision,createdAt:form.createdAt,publishedAt:form.publishedAt,description:'',
        catalogOrder:result.length,
        source:'Pokédex GM',megaOnly:true
      });
    });
    return result.sort(dexOrder);
  }
  function readCache() {
    return new Promise(function(resolve) {
      if (!window.indexedDB) return resolve(null);
      try {
        var req = indexedDB.open(CACHE_DB,1);
        req.onupgradeneeded = function(){req.result.createObjectStore('catalog');};
        req.onerror = function(){resolve(null);};
        req.onsuccess = function(){
          var db = req.result, tx = db.transaction('catalog','readonly'), get = tx.objectStore('catalog').get('published');
          get.onsuccess = function(){resolve(get.result || null);db.close();};
          get.onerror = function(){resolve(null);db.close();};
        };
      } catch(err) {resolve(null);}
    });
  }
  function writeCache(value) {
    if (!window.indexedDB) return;
    try {
      var req = indexedDB.open(CACHE_DB,1);
      req.onupgradeneeded = function(){req.result.createObjectStore('catalog');};
      req.onsuccess = function(){
        var db = req.result, tx = db.transaction('catalog','readwrite');
        tx.objectStore('catalog').put(value,'published');
        tx.oncomplete = tx.onerror = function(){db.close();};
      };
    } catch(err) {console.warn('Cache Pokédex GM:',err);}
  }
  function request(table, offset) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function(){ctrl.abort();},11000) : null;
    var url = API+table+'?select=*&limit=500&offset='+offset;
    return fetch(url,{method:'GET',mode:'cors',cache:'no-store',
      headers:{apikey:PUBLIC_KEY,Accept:'application/json'},
      signal:ctrl ? ctrl.signal : undefined
    }).then(function(response) {
      if (!response.ok) throw Error('Supabase '+response.status+' ('+table+')');
      return response.json();
    }).finally(function(){if(timer) clearTimeout(timer);});
  }
  async function allRows(table) {
    var result = [];
    for (var offset=0;offset<10000;offset+=500) {
      var batch = await request(table,offset);
      if (!Array.isArray(batch)) throw Error('Resposta inesperada de '+table);
      result.push.apply(result,batch);
      if (batch.length<500) break;
    }
    return result;
  }
  function status(message) {
    var el=document.getElementById('hhGmDexStatus');
    if(el)el.textContent=message;
    document.querySelectorAll('[data-gm-count]').forEach(function(n){
      n.textContent = String(catalogSections(catalog).species.length);
    });
  }
  function notify(message) {
    if (typeof showToast==='function') showToast(message);
    else console.info(message);
  }
  async function refresh(force) {
    if (busy) return busy;
    if (!force && online) return catalog;
    status('Sincronizando espécies e Megas publicadas...');
    busy = (async function(){
      try {
        var data = await Promise.all([
          allRows('pokedex_public_species'),
          allRows('pokedex_public_forms'),
          allRows('pokedex_public_custom_megas'),
          repositoryRows(force).catch(function(){return {species:[],forms:[]};})
        ]);
        var combined = window.POKEDEX_REPOSITORY
          ? window.POKEDEX_REPOSITORY.mergePublicRows({species:data[0],forms:data[1]},data[3])
          : {species:data[0],forms:data[1]};
        var entries = build(combined.species,combined.forms,data[2]);
        catalog = entries;
        online = true;
        lastError = '';
        cache = {species:combined.species,forms:combined.forms,customMegas:data[2],savedAt:Date.now()};
        writeCache(cache);
        status(catalogSummary()+' • catálogo online');
        render();
        if(typeof current!=='undefined' && current){
          var activeMatch=catalog.find(currentMatch);
          if(activeMatch && activeMatch.forms.some(function(f){return f.formType==='mega';})){
            addMegas(activeMatch,true);
          }
        }
        megasForAll();
        return catalog;
      } catch(err) {
        try {
          var files = await repositoryRows(force);
          var recovered = window.POKEDEX_REPOSITORY.mergePublicRows({species:cache.species||[],forms:cache.forms||[]},files);
          catalog = build(recovered.species,recovered.forms,cache.customMegas||[]);
        } catch(repositoryError) {/* O cache anterior continua disponível. */}
        lastError = err.message || 'Falha de conexão';
        online = false;
        status(catalog.length
          ? catalogSummary()+' em cache offline • '+lastError+' • registros podem estar desatualizados'
          : 'Banco indisponível: '+lastError);
        render();
        return catalog;
      } finally {busy=null;}
    })();
    return busy;
  }
  function findRemote(q) {
    var k=key(q);
    if(!k)return null;
    return catalog.find(function(s){
      if(s.megaOnly) return false;
      return [s.id,s.gmId,s.name,s.slug,s.dex==null?'':String(s.dex)]
        .some(function(a){return key(a)===k;});
    }) || null;
  }
  function currentMatch(species) {
    return typeof current!=='undefined' && matches(current,species);
  }
  function matches(p,species) {
    if (!species || !p) return false;
    var api = p.apiData || {};
    /* Forma regional (Ninetales Alola) é outro Pokémon: não recebe as Megas da comum */
    var forma = window.hhFormas && window.hhFormas.de(p);
    if (forma && window.hhFormas.REG.test(forma.api) && species.classification!=='fakemon')
      return Number(species.dex)===forma.id || key(species.slug)===key(forma.api) || key(species.name)===key(forma.api);
    var currentKeys = [p.name,api.speciesName,api.pokemonName,api.integratedSpeciesId,api.gmCatalogId]
      .map(key).filter(Boolean);
    var currentDex = Number(p.dex || api.pokemonId || 0);
    return [species.id,species.gmId,species.name,species.slug]
      .map(key).some(function(k){return currentKeys.indexOf(k)>=0;})
      /* Fakemon pode usar o número de um Pokémon oficial: o número sozinho não basta */
      || !!(species.dex && currentDex && Number(species.dex)===currentDex
        && !(species.classification==='fakemon' && (api.speciesName || api.pokemonName || api.pokemonId)));
  }
  /* põe na ficha de p as Megas publicadas da espécie; devolve quantas existem */
  function megasInto(p,species) {
    ensurePage2Data(p);
    var gmForms=species.forms.filter(function(f){return f.formType==='mega';});
    var old=p.gimmicks.mega.customForms || [];
    var existing=old.filter(function(f){
      return !f.gmCatalogFormId ||
        (p.gimmicks.mega.active && p.gimmicks.mega.formName==='custom:'+f.id);
    });
    var mapped=gmForms.map(function(f){
      var form=integratedFormToMega(species,f);
      form.id='gm-mega-'+f.id;
      form.gmCatalogFormId=f.id;
      form.gmCatalogRevision=f.revision;
      form.source='Pokédex GM';
      return form;
    });
    mapped.forEach(function(f){
      var had=existing.find(function(e){return e.id===f.id;});
      if (!had) existing.push(f);
      else if (!had.imageUrl) had.imageUrl=f.imageUrl; // arte publicada depois da Mega
    });
    p.gimmicks.mega.customForms=existing;
    dedupeMegaForms(p);
    return mapped.length;
  }
  /* ao sincronizar, todos os Pokémon da ficha recebem as Megas, não só o que está aberto */
  function megasForAll() {
    if (typeof state==='undefined' || typeof ensurePage2Data!=='function' || typeof integratedFormToMega!=='function') return;
    var changed=false;
    (state.pokemon||[]).forEach(function(p){
      try{
        /* outras formas (Rotom Heat): a Mega feita para a própria forma vem antes da da espécie */
        var fm=window.hhFormas && window.hhFormas.de(p), todos=catalog.filter(function(s){return matches(p,s);});
        var sp=(fm && todos.find(function(s){return Number(s.dex)===fm.id;})) || todos[0];
        if(!sp || !sp.forms.some(function(f){return f.formType==='mega';})) return;
        var ids=function(){return ((((p.gimmicks||{}).mega||{}).customForms)||[]).map(function(f){return f.id;}).join();};
        var before=ids();megasInto(p,sp);if(ids()!==before) changed=true;
      }catch(e){console.warn('Pokédex GM Mega sync:',e);}
    });
    if(changed && typeof saveState==='function') saveState();
  }
  function addMegas(species,quiet) {
    if(!species || !currentMatch(species)) {
      if(!quiet) notify('Selecione primeiro um Pokémon correspondente à espécie.');
      return 0;
    }
    if (typeof ensurePage2Data!=='function' || typeof integratedFormToMega!=='function') return 0;
    var n=megasInto(current,species);
    if(typeof renderCustomMegaOptions==='function') renderCustomMegaOptions();
    if(typeof saveState==='function') saveState();
    if(!quiet)notify(n+' Mega(s) registradas em Gimmicks.');
    return n;
  }
  /* MEGA_DEDUPE_V1 — a mesma Mega podia entrar duas vezes: uma pela
     integração da espécie (id "integrated-…") e outra pela sincronização da
     Pokédex GM (id "gm-mega-…"). Mantém uma só e preserva a Mega ativa. */
  function megaKey(f){
    var src=f.gmCatalogFormId || f.integratedFormId;
    if(src) return 'form:'+String(src);
    /* Mega criada na ficha nunca é cópia: descartar aqui jogava fora a edição de quem só trocou a imagem */
    if(!f.systemIntegrated && f.id) return 'own:'+String(f.id);
    var st=f.baseStats||{};
    return 'sig:'+key(f.name)+'|'+[f.type1,f.type2].join('/')+'|'+['hp','atk','def','spa','spd','spe'].map(function(k){return Number(st[k]||0);}).join(',');
  }
  function dedupeMegaForms(p) {
    var mega=p && p.gimmicks && p.gimmicks.mega;
    if(!mega || !Array.isArray(mega.customForms)) return false;
    var seen={}, out=[], changed=false;
    mega.customForms.forEach(function(f){
      if(!f) return;
      var k=megaKey(f);
      if(!(k in seen)){ seen[k]=out.length; out.push(f); return; }
      var kept=out[seen[k]];
      /* prefere a versão sincronizada com a Pokédex GM */
      if(f.gmCatalogFormId && !kept.gmCatalogFormId){ out[seen[k]]=f; if(mega.formName==='custom:'+kept.id) mega.formName='custom:'+f.id; }
      else if(mega.formName==='custom:'+f.id) mega.formName='custom:'+kept.id;
      changed=true;
    });
    if(changed) mega.customForms=out;
    return changed;
  }
  function installHooks() {
    if (typeof renderCustomMegaOptions==='function') {
      var originalRenderMegas=renderCustomMegaOptions;
      renderCustomMegaOptions=function(){
        var changed=false;
        try{ changed=dedupeMegaForms(window.current || (typeof current!=='undefined'?current:null)); }catch(e){}
        var r=originalRenderMegas.apply(this,arguments);
        if(changed && typeof saveState==='function') saveState();
        return r;
      };
    }
    if (typeof findIntegratedCustomSpecies==='function') {
      originalFind = findIntegratedCustomSpecies;
      findIntegratedCustomSpecies = function(q){return findRemote(q) || originalFind(q);};
    }
    if (typeof openMegaGimmickModal==='function') {
      originalMegaModal=openMegaGimmickModal;
      openMegaGimmickModal=function() {
        /* MEGA_OPEN_REFRESH_V2
           Abre o modal imediatamente, mas sincroniza novamente o catálogo.
           Isso evita perder Megas criadas depois do cache local da ficha. */
        var args=arguments;
        var result=originalMegaModal.apply(this,args);
        var sync=function(){
          var match=catalog.find(currentMatch);
          if(match && match.forms.some(function(f){return f.formType==='mega';})){
            addMegas(match,true);
            if(typeof renderCustomMegaOptions==='function') renderCustomMegaOptions();
            var status=document.getElementById('megaGimmickStatus');
            var gmCount=match.forms.filter(function(f){return f.formType==='mega' && f.independentMega;}).length;
            if(status && gmCount){
              status.textContent=gmCount+' Mega(s) publicada(s) pela Pokédex GM sincronizada(s) com esta ficha.';
            }
          }
        };
        sync();
        Promise.resolve(refresh(true)).then(sync).catch(function(err){
          console.warn('Pokédex GM Mega sync:',err);
        });
        return result;
      };
    }
    if (typeof loadMegaOptions==='function') {
      originalLoadMegas=loadMegaOptions;
      loadMegaOptions=function(){
        var hasGmMega = !!(current && current.gimmicks && current.gimmicks.mega
          && current.gimmicks.mega.customForms.some(function(f){return f.gmCatalogFormId;}));
        if (hasGmMega && current.apiData && current.apiData.source==='IntegratedCustomSpecies') {
          var n=document.getElementById('megaGimmickStatus');
          var l=document.getElementById('megaOptionsList');
          if(n)n.textContent='Mega personalizada publicada pela Pokédex GM — selecione nas opções abaixo.';
          if(l)l.innerHTML='';
          return Promise.resolve();
        }
        var result = originalLoadMegas.apply(this,arguments);
        if(hasGmMega && result && typeof result.then==='function'){
          return result.then(function(value){
            if(typeof renderCustomMegaOptions==='function') renderCustomMegaOptions();
            return value;
          });
        }
        if(hasGmMega && typeof renderCustomMegaOptions==='function') renderCustomMegaOptions();
        return result;
      };
    }
  }
  function applySpecies(species, mode, formId) {
    if(!species || typeof applyIntegratedCustomSpecies!=='function')return;
    if(species.megaOnly){
      addMegas(species,false);
      return;
    }
    var selected=species, form=species.forms.find(function(f){return f.id===formId;});
    if(form && form.formType!=='mega') {
      selected=Object.assign({},species,{
        id:species.id+':'+form.id,name:form.name,types:form.types,baseStats:form.baseStats,
        ability:form.ability,image:form.image,forms:[],source:'Pokédex GM'
      });
    }
    if(mode==='current') {
      if(!window.confirm('Aplicar '+selected.name+' à ficha atual? Nível, Nature, itens e pontos investidos serão mantidos; dados de espécie e Ability serão atualizados.'))return;
    } else {
      if(typeof createBlankPokemon!=='function')return;
      createBlankPokemon();
    }
    try {
      applyIntegratedCustomSpecies(selected,{preserveInvested:mode==='current',syncCurrent:mode!=='current'});
      // formas por gatilho (mudam sozinhas na Arena; botão ✦ FORMA na ficha)
      if(current){
        var trig=(species.forms||[]).filter(function(f){return f.formType==='trigger';}).map(function(f){
          return {id:f.id,name:f.name,types:f.types,baseStats:f.baseStats,image:(f.image&&f.image.dataUrl)||'',trigger:f.trigger||{},specialRules:f.specialRules||[]};
        });
        current.triggerForms=trig;
        if(!trig.length){if(current.formDelta)window.hhTriggerForms?.desliga(current);current.formActive=null;current.formBaseTypes=null;}
      }
      if(current && current.apiData) {
        current.apiData.gmCatalogId=species.gmId;
        current.apiData.gmCatalogRevision=species.revision;
        current.apiData.gmCatalogFormId=form ? form.id : '';
        current.apiData.source='IntegratedCustomSpecies';
      }
      if(typeof upsertSpeciesBank==='function' && typeof speciesTemplateFromPokemon==='function')
        upsertSpeciesBank(speciesTemplateFromPokemon(current));
      if(typeof saveState==='function')saveState();
      if(typeof setActiveSheetPage==='function')setActiveSheetPage('page1');
      document.getElementById('app')?.classList.remove('drawer-open');
      close();
    } catch(err) {notify('Falha ao importar: '+(err.message||err));console.error(err);}
  }
  /* a tela é a Porydex (porydex-v8.js), que ouve este aviso */
  function render() {try{document.dispatchEvent(new CustomEvent('hh-gm-catalog'));}catch(e){}}
  function close() {window.hhPorydex?.close();}
  function open() {window.hhPorydex?.open('ext');refresh(true);}
  function mount() {
    if(mounted)return;
    mounted=true;
    var top=document.getElementById('mobileToolsPanel');
    if(top){
      var button=document.createElement('button');
      button.type='button';button.className='btn';button.id='hhGmDexTopBtn';
      button.textContent='◓ Pokémon extras';button.title='Fakemon, reworks e Megas publicados';
      button.addEventListener('click',open);
      top.insertBefore(button,document.getElementById('newPokemonBtn') || null);
    }
    var registry=document.querySelector('.pokemon-registry-console');
    if(registry){
      var entry=document.createElement('button');
      entry.type='button';entry.className='btn';entry.id='hhGmDexRegistryBtn';
      entry.textContent='◓ Porydex';entry.title='Registro de Pokémon vistos e capturados';
      entry.style.cssText='margin:8px 0;max-width:100%;font-size:14px';
      entry.addEventListener('click',open);
      registry.appendChild(entry);
    }
  }
  async function start(){
    if(typeof applyIntegratedCustomSpecies!=='function'){
      console.warn('Pokédex GM: ficha V5.0 incompatível; integração não inicializada.');
      return;
    }
    installHooks();mount();
    var old=await readCache();
    if(old && Array.isArray(old.species) && Array.isArray(old.forms) && !online){
      try{cache=old;catalog=build(old.species,old.forms,old.customMegas||[]);status(catalogSummary()+' em cache offline • verificando atualizações...');render();}
      catch(err){console.warn('Cache GM inválido:',err);}
    }
    refresh(true);
  }
  window.HH_GM_CATALOG_BRIDGE={
    open:open,refresh:refresh,getCatalog:function(){return catalog.slice();},
    find:findRemote,registerMegas:addMegas,getStatus:function(){
      return {online:online,count:catalog.length,savedAt:cache.savedAt,lastError:lastError,
        independentMegas:Array.isArray(cache.customMegas)?cache.customMegas.length:0};
    },_apply:applySpecies,_addMegas:addMegas,_matches:matches,_evolutionLines:evolutionLines,_catalogSections:catalogSections,_adaptSpecies:adaptSpecies,_adaptForm:adaptForm,_adaptIndependentMega:adaptIndependentMega,_build:build
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
