"use strict";
const storeCategories={stationery:["Stationery","Papelaria"],accessories:["Accessories","Acessórios"],toys:["Toys","Brinquedos"],other:["Other","Outros"]};
const storeIcons={notebook:["Caderno","M6 3h14v18H6z M3 7h6 M3 12h6 M3 17h6 M12 8h4 M12 12h4"],pencil:["Lápis","M4 16L16 4l4 4L8 20l-5 1z M13 7l4 4"],bottle:["Garrafa","M9 3h6v5l3 4v8H6v-8l3-4z M9 6h6 M6 14h12"],keychain:["Chaveiro","M15 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M10 13l-7 7 3 1 2-2 2 1 3-4"],gift:["Presente","M3 8h18v5H3z M5 13h14v8H5z M12 8v13 M12 8C2 8 7 0 12 8 M12 8c10 0 5-8 0 0"],toy:["Brinquedo","M8 8h8l4 5 1 5-3 2-4-4h-4l-4 4-3-2 1-5z M8 10v5 M5.5 12.5h5 M16 12h.1 M18 14h.1"],bag:["Bolsa","M4 8h16l1 13H3z M8 8V6a4 4 0 0 1 8 0v2"],star:["Estrela","M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"]};
const storeReasons={checkout:"Venda pelo catálogo",reversal:"Estorno com devolução",restock:"Reposição",count:"Conferência física",damage:"Avaria / perda",manual_sale:"Venda manual já registrada",other:"Outro ajuste"};
let storeRows=[],storeFilter="all",storePageNumber=1,storeVersion=0,storeDraftId=null,storeView="browse",storeFavorites=new Set(),storeBalance=null,storeWishReady=false;
const storeStaff=()=>["admin","cashier"].includes(profile?.role);
const storeSeller=()=>storeStaff()||profile?.role==="teacher";
const storeAllowed=()=>storeSeller()||profile?.role==="student";
function storeText(en,pt){return storeSeller()?pt:en;}
function storeButton(label,fn,cls="quiet"){const b=el("button",label,cls);b.type="button";b.onclick=fn;return b;}
function storeIcon(key){const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");path.setAttribute("d",(storeIcons[key]??storeIcons.gift)[1]);path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width","1.5");path.setAttribute("stroke-linejoin","round");path.setAttribute("stroke-linecap","round");svg.append(path);return svg;}
function resetStore(){storeVersion++;$("storeSort").value="default";$("storeInStock").checked=false;storeView="browse";storeFavorites.clear();storeBalance=null;storeWishReady=false;$("storeViews").hidden=true;$("storeWishSummary").hidden=true;$("storeWishSummary").replaceChildren();$("storeWishCount").textContent="Your saved products";storeRows=[];storeFilter="all";storePageNumber=1;storeDraftId=null;$("storeSearch").value="";$("storeGrid").replaceChildren();$("storeMetrics").replaceChildren();$("storeFilters").replaceChildren();$("storeFeedback").textContent="";$("storeDialogBody").replaceChildren();$("storeDialogFeedback").textContent="";$("storePager").hidden=true;if($("storeDialog").open)$("storeDialog").close();}
function renderStore(){
 if(!storeAllowed())return;
 const staff=storeSeller(),manager=storeStaff(),q=fold($("storeSearch").value.trim()),host=$("storeGrid");
 $("storeSubtitle").textContent=storeText("Find your next reward at the physical school store.",manager?"Gerencie os produtos e as quantidades da lojinha.":"Consulte os produtos e o estoque disponível.");
 $("storeHeading").textContent=staff?"Produtos da lojinha":storeView==="wishlist"?"My wishlist":"Explore the store";
 $("storeSearchLabel").textContent=storeText("Find a product","Buscar produto");
 $("storeRefresh").textContent=storeText("Refresh","Atualizar");$("storeNew").hidden=true; $("storeStaffActions").hidden=!staff;$("storeCreateShortcut").hidden=!manager;$("storePage").dataset.storeRole=manager?"manager":staff?"seller":"student";$("storeSortLabel").textContent=storeText("Sort by","Ordenar por");$("storeInStockLabel").textContent=storeText("In stock only","Somente disponíveis");for(const [i,label] of (staff?["Padrão","Menor preço","Maior preço","Nome"]:["Featured","Price: low to high","Price: high to low","Name"]).entries())$("storeSort").options[i].textContent=label;
 $("storeNotice").textContent=storeText("Browse only. Purchases happen in person; items are not reserved.","Registre vendas pelo catálogo na carteira do aluno. Compras manuais e ajustes de estoque continuam separados.");
 const metrics=$("storeMetrics");metrics.replaceChildren();renderWishSummary();
 for(const [label,value] of (staff?[["Produtos",storeRows.length],["Unidades em estoque",storeRows.reduce((n,p)=>n+p.stock,0)],["Esgotados",storeRows.filter(p=>p.stock===0).length]]:[["Available balance",storeBalance===null?"—":money(storeBalance)],["Saved products",storeWishReady?storeRows.filter(p=>storeFavorites.has(p.id)).length:"—"]])){const card=el("div",undefined,"panel store-metric");card.append(el("small",label),el("strong",String(value)));metrics.append(card);}
 const filters=$("storeFilters");filters.replaceChildren();for(const [key,label] of [["all",storeText("All","Todos")],...Object.entries(storeCategories).map(([k,v])=>[k,v[staff?1:0]]),...(manager?[["hidden","Ocultos"]]:[])]){const b=storeButton(label,()=>{if(busy)return;storeFilter=key;storePageNumber=1;renderStore();});b.setAttribute("aria-pressed",String(storeFilter===key));filters.append(b);}
 let found=storeRows.filter(p=>(staff||storeView!=="wishlist"||storeFavorites.has(p.id))&&(storeFilter==="all"||storeFilter==="hidden"&&!p.visible||p.category===storeFilter)&&fold(p.name_pt+" "+p.name_en).includes(q)&&(!$("storeInStock").checked||p.stock>0));
 const sort=$("storeSort").value;if(sort==="price-up"||sort==="price-down")found.sort((a,b)=>(a.price-b.price)*(sort==="price-up"?1:-1));else if(sort==="name")found.sort((a,b)=>(staff?a.name_pt:a.name_en).localeCompare(staff?b.name_pt:b.name_en,staff?"pt-BR":"en"));else if(!staff)found.sort((a,b)=>Number(b.stock>0)-Number(a.stock>0));$("storeResultCount").textContent=found.length+storeText(found.length===1?" product":" products",found.length===1?" produto":" produtos");
 const pages=Math.max(1,Math.ceil(found.length/12));storePageNumber=Math.min(Math.max(1,storePageNumber),pages);
 host.replaceChildren();
 if(!found.length){const empty=el("div",undefined,"panel store-empty");empty.append(createWally("rest"),el("p",!staff&&storeView==="wishlist"&&!storeWishReady?"Refresh to load your wishlist.":!staff&&storeView==="wishlist"&&!storeRows.some(p=>storeFavorites.has(p.id))?"No saved products yet. Tap the heart on a product to save it.":storeRows.length?storeText("No matching products.","Nenhum produto encontrado."):storeText("The store is getting ready. Check back later!",manager?"Ainda não há produtos. Cadastre o primeiro item.":"Ainda não há produtos disponíveis.")));host.append(empty);}
 for(const p of found.slice((storePageNumber-1)*12,storePageNumber*12)){const card=el("article",undefined,"panel store-product"),art=el("div",undefined,"store-product-art");art.dataset.category=p.category;card.dataset.stock=p.stock>0?"available":"empty";art.append(storeIcon(p.icon));const stock=el("span",p.stock===0?storeText("Sold out","Esgotado"):storeText("In stock","Disponível"),"store-stock-tag");art.append(stock);if(!staff)art.append(wishButton(p));const body=el("div",undefined,"store-product-body");body.append(el("small",storeCategories[p.category][staff?1:0],"muted"),el("h3",staff?p.name_pt:p.name_en),el("strong",money(p.price),"store-price"),el("p",p.stock===0?storeText("Out of stock","Esgotado"):p.stock+" "+storeText("available","em estoque"),"muted"));if(staff){body.append(el("small",p.visible?"Visível na vitrine":"Oculto dos alunos","muted"));const actions=el("div",undefined,"store-product-actions");actions.append(storeButton("Gerenciar produto",()=>openStoreManage(p),"primary"));if(manager)body.append(actions);}else {body.append(ptGuide(p.name_pt+" · "+p.stock+" em estoque"));appendSavings(body,p);}card.append(art,body);host.append(card);}
 $("storePager").hidden=pages<=1;$("storePageNo").textContent=storeText("Page ","Página ")+storePageNumber+storeText(" of "," de ")+pages;$("storePrev").disabled=storePageNumber<=1;$("storeNext").disabled=storePageNumber>=pages;
 help();
}
async function loadStore(){
 if(busy||!storeAllowed())return;
 const who=profile,version=++storeVersion;busy=true;$("storeRefresh").disabled=true;$("storeFeedback").textContent=storeText("Loading products…","Carregando produtos…");
 try{const [rows,wish]=await Promise.all([api("/rest/v1/rpc/wiz_store_catalog","POST",{}),who.role==="student"?api("/rest/v1/rpc/wiz_store_my_wishlist","POST",{}):Promise.resolve(null)]);if(profile!==who||version!==storeVersion)return;if(!Array.isArray(rows))throw Error("Catalog response");if(who.role==="student")applyWishSnapshot(wish);storeRows=rows;renderStore();$("storeFeedback").textContent="";}
 catch(e){if(e.status===401)handle(e);else if(profile===who){if(who.role==="student"){storeWishReady=false;storeBalance=null;storeFavorites.clear();renderStore();}$("storeFeedback").textContent=storeText("Unable to load the store. Refresh to retry.","Não foi possível carregar. Atualize para tentar novamente.");}}
 finally{busy=false;$("storeRefresh").disabled=false;}
}
function openStore(){if(busy||!storeAllowed())return;showPage("store");if(!storeStaff()){storeWishReady=false;storeBalance=null;storeFavorites.clear();}renderStore();loadStore();}
$("storeTab").onclick=openStore;$("storeRefresh").onclick=loadStore;
$("storeSearch").oninput=()=>{storePageNumber=1;renderStore();};
$("storePrev").onclick=()=>{if(!busy){storePageNumber--;renderStore();}};$("storeNext").onclick=()=>{if(!busy){storePageNumber++;renderStore();}};
function storeField(host,label,input){const l=el("label",label,"field");l.append(input);host.append(l);return input;}
function storeInput(type,value,props={}){const n=el("input");Object.assign(n,{type,value,...props});return n;}
function storeSelect(entries,value){const s=el("select");for(const [k,v] of entries)s.add(new Option(v,k));s.value=value;return s;}
function storeDialog(title){if(busy||!storeStaff()||document.querySelector("dialog[open]"))return null;$("storeDialogTitle").textContent=title;$("storeDialogFeedback").textContent="";const body=$("storeDialogBody");body.replaceChildren();$("storeDialog").showModal();return body;}
$("storeClose").onclick=()=>{if(!busy)$("storeDialog").close();};$("storeDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});$("storeDialog").addEventListener("close",()=>{$("storeDialog").classList.remove("store-editor-dialog");$("storeDialogBody").replaceChildren();$("storeDialogFeedback").textContent="";storeDraftId=null;});
async function storeMutation(rpc,payload,button){
 if(busy||!storeStaff()||!$("storeDialog").open)return;
 const who=profile;busy=true;button.disabled=true;$("storeDialogFeedback").textContent="Salvando…";
 try{const item=await api("/rest/v1/rpc/"+rpc,"POST",payload);if(profile!==who)return;if(!item?.id)throw Error("Unconfirmed");storeRows=[...storeRows.filter(p=>p.id!==item.id),item].sort((a,b)=>a.name_pt.localeCompare(b.name_pt,"pt-BR"));renderStore();$("storeDialog").close();say("Produto atualizado.","success");}
 catch(e){if(e.status===401)handle(e);else if(profile===who)$("storeDialogFeedback").textContent=e.detail==="Product changed"?"O produto mudou desde a abertura. Feche e atualize a vitrine antes de repetir.":e.detail==="Invalid stock"?"A quantidade ficaria inválida. Confira o estoque.":"Não foi possível confirmar. Feche e atualize a vitrine para conferir antes de repetir.";}
 finally{busy=false;button.disabled=false;}
}
function openStoreEdit(p=null){
 const body=storeDialog(p?"Editar produto":"Cadastrar produto");if(!body)return;
 $("storeDialog").classList.add("store-editor-dialog");storeDraftId=p?.id??crypto.randomUUID();
 const form=el("form",undefined,"form store-editor-form"),layout=el("div",undefined,"store-editor-layout"),fields=el("div",undefined,"store-editor-fields");
 const identity=el("section",undefined,"store-editor-group");identity.append(el("h3","Informações do produto"),el("p","Nomes usados pela equipe e na vitrine em inglês.","muted"));
 const pt=storeField(identity,"Nome em português",storeInput("text",p?.name_pt??"",{required:true,maxLength:80,placeholder:"Ex.: Caderno"}));
 const en=storeField(identity,"Nome em inglês",storeInput("text",p?.name_en??"",{required:true,maxLength:80,placeholder:"Ex.: Notebook"}));
 const pair=el("div",undefined,"store-editor-pair");
 const category=storeField(pair,"Categoria",storeSelect(Object.entries(storeCategories).map(([k,v])=>[k,v[1]]),p?.category??"stationery"));
 const icon=storeField(pair,"Ícone",storeSelect(Object.entries(storeIcons).map(([k,v])=>[k,v[0]]),p?.icon??"notebook"));identity.append(pair);
 const settings=el("section",undefined,"store-editor-group");settings.append(el("h3","Preço e visibilidade"));
 const price=storeField(settings,"Preço em W$",storeInput("number",String(p?.price??""),{required:true,min:1,max:1000000,step:1,placeholder:"0"}));
 const visible=storeInput("checkbox","",{checked:p?.visible??true}),label=el("label",undefined,"check store-editor-visibility"),copy=el("span");copy.append(el("strong","Mostrar na vitrine"),el("small","Os alunos poderão consultar este produto.","muted"));label.append(visible,copy);settings.append(label);
 settings.append(el("p",p?"Estoque atual: "+p.stock+" un. Ajustes são feitos separadamente.":"O estoque inicial é zero. Após salvar, use Gerenciar produto → Ajustar estoque para adicionar unidades.","muted store-editor-note"));
 fields.append(identity,settings);
 const aside=el("aside",undefined,"store-editor-preview"),preview=el("article",undefined,"store-editor-card"),art=el("div",undefined,"store-product-art"),info=el("div",undefined,"store-product-body"),visibility=el("p",undefined,"muted");
 aside.append(el("span","PRÉVIA DA VITRINE","eyebrow"),preview,visibility);preview.append(art,info);
 function refreshPreview(){
 art.dataset.category=category.value;art.replaceChildren(storeIcon(icon.value),el("span",(p?.stock??0)>0?"In stock":"Sold out","store-stock-tag"));
 info.replaceChildren(el("small",storeCategories[category.value][0],"muted"),el("h3",en.value.trim()||"Product name"),el("strong",price.value&&Number(price.value)>0?money(Number(price.value)):"W$ —","store-price"));
 visibility.textContent=visible.checked?"Visível para os alunos após salvar.":"Produto oculto da vitrine.";
 }
 for(const field of [pt,en,icon,price,category,visible]){field.addEventListener("input",refreshPreview);field.addEventListener("change",refreshPreview);}refreshPreview();
 layout.append(fields,aside);const actions=el("div",undefined,"store-editor-footer"),cancel=storeButton("Cancelar",()=>{if(!busy)$("storeDialog").close();}),save=el("button",p?"Salvar alterações":"Cadastrar produto","primary");save.type="submit";actions.append(cancel,save);form.append(layout,actions);body.append(form);
 form.onsubmit=e=>{e.preventDefault();if(!pt.value.trim()||!en.value.trim())return;storeMutation("wiz_store_save",{p_id:storeDraftId,p_revision:p?.revision??0,p_name_pt:pt.value.trim(),p_name_en:en.value.trim(),p_category:category.value,p_icon:icon.value,p_price:Number(price.value),p_visible:visible.checked},save);};
}
$("storeNew").onclick=$("storeCreateShortcut").onclick=()=>openStoreEdit();
$("storeSort").onchange=$("storeInStock").onchange=()=>{storePageNumber=1;renderStore();};
$("storeInventory").onclick=()=>{if(!busy){$("storeInStock").checked=false;storeFilter="all";$("storeSearch").value="";storePageNumber=1;renderStore();$("storeSearch").focus();}};
$("storeSell").onclick=()=>{if(!busy&&storeSeller()){preferredWalletAction="purchase";$("walletTab").click();}};
function openStoreManage(p){const body=storeDialog("Gerenciar · "+p.name_pt);if(!body)return;const summary=el("div",undefined,"store-manage-summary");summary.append(storeIcon(p.icon),el("strong",p.name_pt),el("p",money(p.price)+" · "+p.stock+" un. · "+(p.visible?"Visível":"Oculto"),"muted"));body.append(summary);for(const [title,desc,action] of [["Editar informações","Nome, preço, categoria e visibilidade",()=>openStoreEdit(p)],["Ajustar estoque","Reposição, conferência ou retirada",()=>openStoreStock(p)],["Consultar histórico","Alterações anteriores do produto",()=>openStoreHistory(p)]]){const b=storeButton("",()=>{const d=$("storeDialog");d.addEventListener("close",()=>{if(storeStaff())action();},{once:true});d.close();},"quiet store-manage-action");b.append(el("strong",title),el("small",desc,"muted"));body.append(b);}}
function openStoreStock(p){
 const body=storeDialog("Estoque · "+p.name_pt);if(!body)return;body.append(el("p","Quantidade atual: "+p.stock,"store-price"),el("p","Ajuste apenas a quantidade física. Esta ação NÃO movimenta WizDollars.","muted"));const form=el("form",undefined,"form");
 const delta=storeField(form,"Adicionar (+) ou retirar (−) unidades",storeInput("number","",{required:true,min:-1000000,max:1000000,step:1}));
 const reason=storeField(form,"Motivo",storeSelect(Object.entries(storeReasons),"restock"));const preview=el("p","Novo estoque: "+p.stock,"muted");delta.oninput=()=>preview.textContent="Novo estoque: "+(p.stock+Number(delta.value));form.append(preview);
 const save=el("button","Confirmar ajuste","primary");save.type="submit";form.append(save);body.append(form);
 form.onsubmit=e=>{e.preventDefault();const n=Number(delta.value);if(!Number.isInteger(n)||!n||p.stock+n<0||p.stock+n>1000000||(reason.value==="restock"&&n<0)||(["damage","manual_sale"].includes(reason.value)&&n>0)){$("storeDialogFeedback").textContent="Confira a quantidade e o motivo.";return;}storeMutation("wiz_store_adjust",{p_id:p.id,p_revision:p.revision,p_delta:n,p_reason:reason.value},save);};
}
async function openStoreHistory(p){
 const body=storeDialog("Histórico · "+p.name_pt);if(!body)return;const who=profile;busy=true;body.append(el("p","Carregando…","muted"));
 try{const rows=await api("/rest/v1/rpc/wiz_store_history","POST",{p_id:p.id});if(profile!==who||!$("storeDialog").open)return;body.replaceChildren();if(!Array.isArray(rows)||!rows.length)body.append(el("p","Sem registros.","muted"));else{body.append(el("p","Últimas 30 alterações","muted"));for(const r of rows){const line=el("div",undefined,"store-history-row");line.append(el("strong",storeReasons[r.reason]??({create:"Cadastro",edit:"Edição"}[r.reason]??"Alteração")),el("p","Estoque: "+(r.previous_stock??"—")+" → "+r.new_stock+" · Preço: "+money(r.new_price),"muted"),el("small",new Date(r.created_at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})+" · @"+r.actor,"muted"));body.append(line);}}}
 catch(e){if(e.status===401)handle(e);else if(profile===who)body.replaceChildren(el("p","Não foi possível consultar o histórico."));}
 finally{busy=false;}
}

function applyWishSnapshot(data){
 if(!data||!Array.isArray(data.favorites)||!data.favorites.every(x=>typeof x==="string")||!Number.isSafeInteger(Number(data.balance))||data.balance===null)throw Error("Wishlist response");
 storeFavorites=new Set(data.favorites);storeBalance=Number(data.balance);storeWishReady=true;
}
function chooseStoreView(view){
 if(busy||profile?.role!=="student")return;
 storeView=view;storeFilter="all";storePageNumber=1;$("storeSearch").value="";renderStore();
}
$("storeBrowse").onclick=()=>chooseStoreView("browse");$("storeWishlist").onclick=()=>chooseStoreView("wishlist");
function renderWishSummary(){
 const student=profile?.role==="student",saved=storeRows.filter(p=>storeFavorites.has(p.id)),summary=$("storeWishSummary");
 $("storeViews").hidden=!student;
 $("storeBrowse").setAttribute("aria-pressed",String(storeView==="browse"));
 $("storeWishlist").setAttribute("aria-pressed",String(storeView==="wishlist"));
 $("storeWishCount").textContent=storeWishReady?saved.length+" saved": "Your saved products";
 summary.hidden=!student||storeView!=="wishlist"||!storeWishReady||!saved.length;
 summary.replaceChildren();if(summary.hidden)return;
 const total=saved.reduce((sum,p)=>sum+p.price,0);
 summary.append(el("div","MY WISHLIST","eyebrow"),el("strong",money(total),"store-price"),el("p","Total for one of each saved item. This is only a planning estimate, not an order.","muted"));
 summary.append(el("p",storeBalance>=total?"Your current balance covers this estimate.":"You would need "+money(Math.max(0,total-storeBalance))+" more.","muted"));
 summary.append(ptGuide("Total de uma unidade de cada favorito, incluindo itens esgotados. É apenas uma estimativa, sem reserva ou compra."));
}
function wishButton(p){
 const b=storeButton(storeFavorites.has(p.id)?"♥":"♡",()=>toggleWish(p,b),"quiet store-wish-button");
 b.dataset.wishId=p.id;b.disabled=!storeWishReady;
 b.setAttribute("aria-label",(storeFavorites.has(p.id)?"Remove from wishlist: ":"Save to wishlist: ")+p.name_en);
 b.setAttribute("aria-pressed",String(storeFavorites.has(p.id)));return b;
}
function appendSavings(host,p){
 if(storeBalance===null||!storeWishReady)return;
 const block=el("div",undefined,"store-savings"),short=Math.max(0,p.price-storeBalance);
 block.append(el("small",p.stock===0?"Currently unavailable":short?money(short)+" more needed":"You have enough points","muted"));
 if(p.stock>0){const meter=el("progress");meter.max=p.price;meter.value=Math.min(p.price,Math.max(0,storeBalance));meter.setAttribute("aria-label","Current balance toward "+p.name_en);block.append(meter);}
 block.append(ptGuide(p.stock===0?"Item esgotado.":short?"Faltam "+money(short):"Seu saldo é suficiente.","small",""));host.append(block);
}
async function toggleWish(p,button){
 if(busy||profile?.role!=="student"||!storeWishReady)return;
 const who=profile,version=storeVersion,wanted=!storeFavorites.has(p.id);busy=true;button.disabled=true;
 try{
 const data=await api("/rest/v1/rpc/wiz_store_set_wish","POST",{p_id:p.id,p_saved:wanted});
 if(profile!==who||version!==storeVersion)return;
 applyWishSnapshot(data);renderStore();say(wanted?"Saved to your wishlist.":"Removed from your wishlist.","success");
 const next=[...$("storeGrid").querySelectorAll("[data-wish-id]")].find(x=>x.dataset.wishId===p.id);(next??$("storeWishlist")).focus({preventScroll:true});
 }catch(e){if(e.status===401)handle(e);else if(profile===who){storeWishReady=false;storeBalance=null;renderStore();say("Could not confirm the change. Refresh the store to check your wishlist.","warning");}}
 finally{busy=false;button.disabled=false;}
}
