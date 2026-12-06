"use strict";
// Catalog checkout is staff-only. Server validates product revisions, stock and wallet balance.
let checkoutStudent=null,checkoutRows=[],checkoutCart=new Map(),checkoutReview=false;
function resetCheckout(){
 checkoutStudent=null;checkoutRows=[];checkoutCart.clear();checkoutReview=false;
 if($("checkoutDialog").open)$("checkoutDialog").close();
 for(const id of ["checkoutStudent","checkoutProducts","checkoutItems","checkoutTotals"])$(id).replaceChildren();
 $("checkoutSearch").value="";$("checkoutFeedback").textContent="";
}
function checkoutPanel(b){
 const card=el("section",undefined,"panel action-card purchase-card"),open=storeButton("Selecionar produtos →",()=>openCheckout(b),"primary purchase-button");
 card.append(el("h2","Registrar compra"),el("p","Selecione os produtos para descontar os pontos e dar baixa no estoque juntos.","muted"),open);
 const manual=el("details",undefined,"workspace-disclosure spaced");manual.append(el("summary","Compra manual (exceção)"),el("p","Use somente para itens fora do catálogo. Não movimenta estoque.","muted"),actionForm(b,true));if(storeStaff())card.append(manual);
 if(pending?.checkout&&pending.payload.p_student===b.id){open.textContent="Conferir compra pendente →";manual.hidden=true;}
 return card;
}
function checkoutSum(){return [...checkoutCart.values()].reduce((n,x)=>n+x.product.price*x.quantity,0);}
function checkoutItemsPayload(){return [...checkoutCart.values()].map(x=>({id:x.product.id,quantity:x.quantity,revision:x.product.revision})).sort((a,b)=>a.id.localeCompare(b.id));}
function checkoutRender(){
 if(!checkoutStudent)return;
 const locked=!!pending?.checkout;
 const identity=el("div",undefined,"checkout-student-identity"),copy=el("div",undefined,"checkout-student-copy");
 copy.append(el("strong",checkoutStudent.display_name),el("span","Saldo consultado: "+money(checkoutStudent.balance),"muted"));
 identity.append(createUserAvatar(checkoutStudent,"student-avatar"),copy);$("checkoutStudent").replaceChildren(identity);
 $("checkoutPicker").hidden=checkoutReview||locked;$("checkoutBack").hidden=!checkoutReview||locked;
 $("checkoutProducts").replaceChildren();
 if(!checkoutReview&&!locked){
 const q=fold($("checkoutSearch").value.trim()),found=checkoutRows.filter(p=>p.visible&&p.stock>0&&fold(p.name_pt+" "+p.name_en).includes(q));
 if(!found.length)$("checkoutProducts").append(el("p","Nenhum produto disponível.","muted"));
 for(const p of found.slice(0,50)){const row=el("div",undefined,"checkout-product"),label=el("div"),art=el("span",undefined,"checkout-item-icon");art.append(storeIcon(p.icon));label.append(el("strong",p.name_pt),el("small",money(p.price)+" · "+p.stock+" disponíveis","muted"));const add=storeButton("+",()=>{if(busy||pending)return;const qty=checkoutCart.get(p.id)?.quantity??0;if(qty<p.stock&&(checkoutCart.has(p.id)||checkoutCart.size<50)){checkoutCart.set(p.id,{product:p,quantity:qty+1});checkoutRender();}});add.setAttribute("aria-label","Adicionar "+p.name_pt);add.disabled=(checkoutCart.get(p.id)?.quantity??0)>=p.stock||(!checkoutCart.has(p.id)&&checkoutCart.size>=50);row.append(art,label,add);$("checkoutProducts").append(row);}
 if(found.length>50)$("checkoutProducts").append(el("p","Use a busca para encontrar mais produtos.","muted"));
 }
 const host=$("checkoutItems");host.replaceChildren();
 if(!checkoutCart.size)host.append(el("p","Nenhum item selecionado.","muted"));
 for(const {product:p,quantity:q} of checkoutCart.values()){
 const row=el("div",undefined,"checkout-product"),copy=el("div");copy.append(el("strong",p.name_pt),el("small",q+" × "+money(p.price)+" = "+money(q*p.price),"muted"));row.append(copy);
 if(!checkoutReview&&!locked){const less=storeButton("−",()=>{if(busy||pending)return;if(q===1)checkoutCart.delete(p.id);else checkoutCart.set(p.id,{product:p,quantity:q-1});checkoutRender();});less.setAttribute("aria-label","Retirar uma unidade de "+p.name_pt);row.append(less);}host.append(row);}
 const total=checkoutSum(),remaining=Number(checkoutStudent.balance)-total;
 const cartTitle=$("checkoutItems").parentElement.querySelector("h3");if(cartTitle)cartTitle.textContent="Carrinho · "+[...checkoutCart.values()].reduce((n,x)=>n+x.quantity,0)+" un.";
 $("checkoutDialog").dataset.checkoutStep=locked?"pending":checkoutReview?"review":"select";
 $("checkoutTotals").replaceChildren(el("span","Total"),el("strong",money(total)),el("span","Saldo previsto"),el("strong",money(remaining),remaining<0?"debit-text":"positive"));
 $("checkoutConfirm").textContent=locked?"Repetir a mesma solicitação":checkoutReview?"Confirmar compra":"Conferir compra";
 $("checkoutConfirm").disabled=busy||!total||(!locked&&(remaining<0||total>1000000));
 if(!locked&&remaining<0)$("checkoutFeedback").textContent="Saldo insuficiente.";
}
async function openCheckout(b){
 if(busy||!storeSeller()||selectedId!==b.id||document.querySelector("dialog[open]"))return;
 if(batchPending||pending&&(!pending.checkout||pending.payload.p_student!==b.id)){say("Resolva a movimentação pendente primeiro.","warning");return;}
 checkoutStudent=b;checkoutRows=[];checkoutCart.clear();checkoutReview=false;$("checkoutSearch").value="";$("checkoutFeedback").textContent="";
 if(pending?.checkout){checkoutStudent=pending.student;checkoutCart=new Map(pending.cart.map(x=>[x.product.id,x]));checkoutReview=true;}
 $("checkoutDialog").showModal();checkoutRender();
 if(pending?.checkout){$("checkoutFeedback").textContent="Resposta anterior não confirmada. Repita exatamente esta compra para consultar/confirmar sem duplicar.";return;}
 const who=profile;busy=true;$("checkoutFeedback").textContent="Carregando produtos…";$("checkoutConfirm").disabled=true;
 try{const rows=await api("/rest/v1/rpc/wiz_store_catalog","POST",{});if(profile!==who||!$("checkoutDialog").open)return;if(!Array.isArray(rows))throw Error("Catalog");checkoutRows=rows;$("checkoutFeedback").textContent="";}
 catch(e){if(e.status===401)handle(e);else $("checkoutFeedback").textContent="Não foi possível carregar os produtos. Feche e tente novamente.";}
 finally{busy=false;if(profile===who&&$("checkoutDialog").open)checkoutRender();}
}
$("checkoutSearch").oninput=()=>{if(!busy)checkoutRender();};
$("checkoutClose").onclick=()=>{if(!busy)$("checkoutDialog").close();};
$("checkoutDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
$("checkoutDialog").addEventListener("close",()=>{checkoutStudent=null;checkoutRows=[];checkoutCart.clear();checkoutReview=false;$("checkoutFeedback").textContent="";});
$("checkoutBack").onclick=()=>{if(!busy&&!pending){checkoutReview=false;$("checkoutFeedback").textContent="";checkoutRender();}};
$("checkoutConfirm").onclick=async()=>{
 if(busy||!storeSeller()||!checkoutStudent||selectedId!==checkoutStudent.id||!$("checkoutDialog").open)return;
 if(batchPending||pending&&!pending.checkout)return;
 const total=checkoutSum();
 if(!checkoutCart.size||(!pending&&(total>Number(checkoutStudent.balance)||total>1000000)))return;
 if(!checkoutReview&&!pending){checkoutReview=true;$("checkoutFeedback").textContent="Confira aluno, itens e valor. Confirme somente quando a entrega presencial estiver correta.";checkoutRender();return;}
 if(!pending)pending={checkout:true,id:crypto.randomUUID(),signature:"catalog-checkout",payload:{p_student:checkoutStudent.id,p_amount:-total,p_items:checkoutItemsPayload()},student:{...checkoutStudent},cart:[...checkoutCart.values()].map(x=>({product:{...x.product},quantity:x.quantity}))};
 const req=pending,who=profile;busy=true;$("checkoutConfirm").disabled=true;$("checkoutClose").disabled=true;$("checkoutFeedback").textContent="Registrando compra…";
 try{
 const result=await api("/rest/v1/rpc/wiz_store_checkout","POST",{p_student:req.payload.p_student,p_items:req.payload.p_items,p_request:req.id});
 if(typeof result!=="string"||profile!==who)throw Error("Unconfirmed");
 pending=null;storeRows=[];$("checkoutDialog").close();
 try{await load();say("Compra registrada. Saldo e estoque atualizados.","success");}
 catch{say("Compra registrada, mas não foi possível atualizar a carteira. Use Atualizar antes de outra compra.","warning");$("staff").replaceChildren();}
 }catch(e){
 if(e.status===401){handle(e);return;}
 if(profile!==who)return;
 const errors={"Product changed":"Produto ou preço mudou. Feche e abra novamente para conferir.","Insufficient stock":"Estoque insuficiente. Feche e confira as quantidades.","Insufficient balance":"Saldo insuficiente. Feche e atualize a carteira.","Student unavailable":"Aluno indisponível.","Not authorized":"Sem permissão para registrar compra.","Invalid cart":"Itens inválidos.","Invalid cart total":"Total inválido."};
 if(e.status===400&&Object.hasOwn(errors,e.detail)){pending=null;checkoutRows=[];checkoutCart.clear();checkoutReview=false;$("checkoutFeedback").textContent=errors[e.detail];}
 else {$("checkoutFeedback").textContent="Resultado não confirmado. Repita a MESMA solicitação antes de registrar outra compra. Não entregue novamente os itens.";}
 }finally{busy=false;$("checkoutClose").disabled=false;if(profile===who&&$("checkoutDialog").open)checkoutRender();}
};
