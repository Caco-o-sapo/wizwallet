"use strict";
const guideTopics=[["balance","Consultar saldo","◎",["teacher","cashier","admin"],"Carteiras","Veja o saldo sem movimentar pontos.",[["Localize o aluno","Na aba Carteiras, busque pelo nome ou usuário."],["Confira a carteira","Selecione a pessoa correta e veja o saldo disponível."],["Consulte as movimentações","Abra o histórico recente para conferir créditos e compras."]],"Consultar não altera o saldo.","balance"],["checkout","Venda pelo catálogo","▣",["teacher","cashier","admin"],"Carteiras","Registre a venda e a baixa de estoque juntas.",[["Selecione o aluno","Confira nome, usuário e saldo."],["Monte o carrinho","Em Registrar compra, selecione os produtos cadastrados e as quantidades."],["Revise a compra","Confira total, saldo restante e itens. Use Conferir compra."],["Confirme uma vez","Aguarde o retorno. Confira saldo, histórico e estoque."]],"Exemplo: W$ 100 − W$ 30 = W$ 70. Uma venda pelo catálogo já baixa o estoque.","checkout"],["manual","Compra manual","−",["cashier","admin"],"Carteiras","Use somente para itens fora do catálogo.",[["Abra a carteira","Identifique o aluno e confira o saldo."],["Abra Compra manual (exceção)","Informe valor e descrição do item."],["Confira e confirme","Revise o valor antes de registrar."]],"Compra manual não baixa estoque. Não use como atalho para vendas do catálogo.","manual"],["card","WizCard e QR","▣",["cashier","admin"],"Carteiras","Identifique a carteira pelo cartão.",[["Peça o WizCard","O aluno pode abrir o cartão na própria carteira."],["Leia o código","Use Escanear QR ou digite o código e localize o aluno."],["Confirme a identidade","Confira a pessoa antes de realizar qualquer lançamento."]],"O WizCard identifica a carteira; não autoriza compras sozinho.","card"],["stock","Estoque e catálogo","▤",["cashier","admin"],"WizStore","Gerencie produtos e quantidades físicas.",[["Cadastre ou edite o produto","Confira nomes, categoria, preço e visibilidade. Novos produtos começam com estoque zero."],["Abra Estoque","Informe a quantidade de ajuste e o motivo: reposição, conferência ou perda."],["Revise o novo estoque","Reposições aumentam a quantidade; perdas diminuem."],["Confira o histórico","Verifique o registro. Não dê outra baixa em vendas feitas pelo catálogo."]],"Ajuste de estoque não movimenta WizDollars.","stock"],["reward","Recompensa individual","+",["teacher","admin"],"Carteiras","Adicione pontos por atividades da escola.",[["Escolha o aluno","Confira a carteira correta."],["Informe a recompensa","Em Adicionar WizDollars, selecione categoria e valor. Preencha a descrição quando necessário."],["Revise e confirme","Confira a movimentação e o novo saldo."]],"Use a categoria adequada. Secretaria não concede recompensas.","reward"],["batch","Recompensas em grupo","++",["teacher","admin"],"Recompensas","Recompense vários alunos de uma vez.",[["Selecione os alunos","Abra Recompensas e escolha os participantes."],["Informe os valores","Escolha categoria, valor por aluno e eventuais valores individuais."],["Confira o resumo","Revise os alunos, valores e total antes de confirmar."]],"Confira a lista antes de registrar. Cada aluno recebe o valor indicado.","batch"],["invite","Convites e contas","◇",["admin"],"Convites / Usuários","Cadastre e gerencie acessos com segurança.",[["Gere um convite","Escolha cargo, validade e número de usos. Convites coletivos são exclusivos para alunos."],["Compartilhe em particular","Entregue durante o cadastro supervisionado e revogue usos restantes quando necessário."],["Gerencie usuários","Use Usuários para consultar e administrar contas."]],"Nunca solicite senhas. Recuperação por código depende da liberação de segurança.","invite"],["error","Corrigir um erro","↶",["teacher","cashier","admin"],"Relatórios","Preserve o histórico e evite compensações improvisadas.",[["Confira o lançamento","Identifique a movimentação incorreta sem registrar outra."],["Solicite revisão","Professor e secretaria devem procurar o administrador."],["Estorne quando autorizado","Administrador localiza a movimentação em Relatórios, informa o motivo e confirma o estorno. Para compra do catálogo, confirme a devolução física."],["Confira o resultado","Revise saldo, histórico e estoque quando aplicável."]],"Estorno cria uma movimentação de correção; não apaga o lançamento original.","error"],["support","Problemas técnicos","?",["teacher","cashier","admin"],"Configurações → Ajuda e suporte","Resolva dúvidas e falhas sem duplicar operações.",[["Verifique o que aconteceu","Se a conexão caiu após confirmar, confira o histórico antes de tentar novamente."],["Evite duplicidade","Se houver uma solicitação pendente, repita apenas a mesma solicitação quando indicado."],["Relate o problema","Abra Configurações, Ajuda e suporte, e selecione Relatar um problema. Acompanhe em Meus chamados."]],"Não compartilhe senhas, códigos ou dados pessoais.","support"]];

let guideSelected=null,guideRole=null;
const normalizeGuide=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function availableGuide(){return guideTopics.filter(t=>t[3].includes(profile?.role));}
function drawGuide(topic){
 const host=$("staffGuideContent");host.replaceChildren();
 if(!topic){host.append(el("h2","Nenhum assunto encontrado"),el("p","Tente buscar outra palavra.","muted"));return;}
 guideSelected=topic[0];
 const head=el("div",undefined,"guide-article-head");head.append(el("span",topic[2],"guide-article-symbol"),el("span",topic[4],"guide-location"));
 host.append(head,el("h2",topic[1]),el("p",topic[5],"guide-intro"));
 const steps=el("ol",undefined,"guide-step-cards");for(const [title,desc] of topic[6]){const li=el("li"),copy=el("div");copy.append(el("strong",title),el("p",desc));li.append(copy);steps.append(li);}host.append(steps);
 const tip=el("div",undefined,"guide-tip");tip.append(el("strong","Atenção"),el("p",topic[7]));host.append(tip);
 const practice=el("button","Praticar este procedimento →","primary guide-practice");practice.type="button";practice.onclick=()=>{if(busy||!availableGuide().includes(topic))return;openAcademyHub();academyInstance?.openLesson(topic[8]);};host.append(practice);
 for(const b of $("staffGuideTopics").querySelectorAll("button"))b.setAttribute("aria-current",b.dataset.topic===guideSelected?"true":"false");
}
function renderGuidePage(){
 if(guideRole!==profile?.role){guideRole=profile?.role;guideSelected=null;$("guideSearch").value="";}
 const q=normalizeGuide($("guideSearch").value.trim()),items=availableGuide().filter(t=>normalizeGuide([t[1],t[4],t[5],...t[6].flat()].join(" ")).includes(q));
 const nav=$("staffGuideTopics");nav.replaceChildren();for(const t of items){const b=el("button",undefined,"guide-index-item");b.type="button";b.dataset.topic=t[0];b.append(el("span",t[2],"guide-index-icon"),el("span",t[1]));b.onclick=()=>drawGuide(t);nav.append(b);}
 drawGuide(items.find(t=>t[0]===guideSelected)??items[0]);
}
function openGuide(){if(busy||!availableGuide().length)return;showPage("guide");window.scrollTo({top:0,behavior:"auto"});}
$("openStaffGuide").onclick=openGuide;$("guideTab").onclick=openGuide;$("guideSearch").oninput=renderGuidePage;
let academyInstance=null,academyRole=null;
const academyRoleDescriptions={teacher:"Exercícios para professores: recompensas, vendas pelo catálogo e acompanhamento.",cashier:"Exercícios para secretaria: atendimento, compras e estoque.",admin:"Exercícios para administradores: operação, gestão e correções."};
function resetAcademyHub(){
 academyInstance=null;academyRole=null;
 const root=$("academyEmbedded");
 for(const id of ["lessons","tracks","exercise","feedback"])root.querySelector('[data-academy-id="'+id+'"]').replaceChildren();
 root.querySelector('[data-academy-id="lobby"]').hidden=false;root.querySelector('[data-academy-id="practice"]').hidden=true;
}
function renderAcademyHub(){
 const role=profile?.role;if(!Object.hasOwn(academyRoleDescriptions,role))return;
 $("academyRoleDescription").textContent=academyRoleDescriptions[role];
 if(!academyInstance||academyRole!==role){academyRole=role;academyInstance=window.WizAcademy.mount($("academyEmbedded"),{role});}
}
function openAcademyHub(){
 if(busy||!Object.hasOwn(academyRoleDescriptions,profile?.role))return;
 
 showPage("academy");window.scrollTo({top:0,behavior:"auto"});
}
$("academyTab").onclick=openAcademyHub;
for(const button of document.querySelectorAll("[data-open-academy]"))button.onclick=openAcademyHub;
$("academyQuickGuide").onclick=()=>$("openStaffGuide").click();
