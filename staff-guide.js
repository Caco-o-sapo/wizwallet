"use strict";
const guideTopics=[
 ["Compra na lojinha","🛍","Selecione o aluno, confira o saldo e registre a compra.",["Abra Carteiras dos alunos. Busque pelo nome ou usuário, ou use o WizCard (QR ou código).","Clique no aluno correto. Confira o nome, o usuário e o saldo disponível.","Em Registrar compra, abra o catálogo e adicione os produtos e quantidades. Use Compra manual (exceção) somente para itens fora do catálogo; ela não movimenta estoque.","Confira os itens, o total, o estoque disponível e o saldo restante. Clique em Conferir compra.","Na confirmação, confira o aluno e o valor. Clique em Confirmar compra uma única vez.","Aguarde a mensagem de sucesso. Confira o novo saldo, o histórico e a baixa no estoque. Se a resposta for incerta, não registre outra compra diferente. Solicite ajuda e confira o histórico."],"Exemplo: W$ 100 − W$ 20 = W$ 80."],
 ["Consultar saldo","💳","Veja o saldo e as movimentações sem alterar nada.",["Abra Carteiras dos alunos.","Busque e selecione o aluno correto.","Veja Saldo disponível e Movimentações recentes.","Clique em Atualizar se precisar conferir dados recentes."],"Consultar não desconta nem adiciona pontos."],
 ["WizCard e QR","▣","Localize a carteira sem precisar digitar o nome.",["Peça ao aluno para mostrar o WizCard.","Clique em Escanear QR e permita a câmera.","Se a câmera não funcionar, digite o código do cartão e clique em Localizar aluno.","Confirme pessoalmente se o cartão corresponde ao aluno."],"O cartão identifica a carteira; não autoriza uma compra sozinho."],
 ["Corrigir um erro","↶","Não tente compensar por conta própria.",["Se digitou um valor incorreto, não registre outra compra para corrigir.","Anote apenas a referência da movimentação e procure o administrador.","O administrador consulta Relatórios e histórico, localiza a movimentação, clica em Estornar e informa o motivo.","Confira o saldo e o histórico após a correção. Para venda pelo catálogo, confirme a devolução física antes do estorno, pois ele repõe o estoque."],"A secretaria não precisa de acesso administrativo para registrar compras."],
 ["Recompensas","＋","Disponível para professor e administrador.",["Selecione o aluno correto.","Em Adicionar WizDollars, escolha a categoria e o valor.","Confira e confirme a recompensa. Para vários alunos, use Recompensas em grupo."],"A recepção não concede recompensas."],
 ["Contas e convites","👤","Disponível para administrador.",["Em Códigos de acesso, escolha o cargo, convite individual ou coletivo e validade. Convites coletivos são exclusivos para alunos.","Entregue o código de forma privada durante o cadastro. Revogue os usos restantes quando terminar.","Em Usuários, consulte e gerencie as contas. A recuperação de senha depende da liberação de segurança."],"Nunca peça ou compartilhe a senha do aluno."],
 ["Problemas técnicos","?","Peça ajuda quando algo não funcionar.",["Abra Configurações e Ajuda e suporte.","Clique em Relatar um problema e selecione as opções.","Acompanhe em Meus chamados. Se houver dúvida sobre uma compra, confira o histórico antes de repetir."],"Não envie senhas, códigos ou dados pessoais."]
 ,
 ["Estoque e catálogo","▤","Disponível para secretaria e administrador.",["Abra WizStore. Cadastre ou edite o produto e confira preço, visibilidade e categoria.","Produtos novos começam com estoque zero. Use Estoque para informar a quantidade inicial.","Para reposição, informe a quantidade positiva e o motivo Reposição. Para perda ou avaria, informe a quantidade negativa e o motivo correspondente.","Confira o novo estoque antes de confirmar. Consulte Histórico para verificar alterações.","Uma venda pelo catálogo já baixa o estoque. Não registre uma segunda baixa."],"Ajustes de estoque não movimentam WizDollars."]
];
function renderStaffGuide(index=0){const host=$("staffGuideContent"),topic=guideTopics[index];host.replaceChildren(el("h3",topic[0]),el("p",topic[2],"muted"));const steps=el("ol",undefined,"staff-guide-steps");for(const step of topic[3])steps.append(el("li",step));host.append(steps,el("div",topic[4],"staff-guide-example"));for(const b of $("staffGuideTopics").querySelectorAll("button"))b.setAttribute("aria-pressed",String(Number(b.dataset.topic)===index));}
$("openStaffGuide").onclick=()=>{if(busy||!profile||profile.role==="student")return;const host=$("staffGuideTopics");host.replaceChildren();for(let i=0;i<guideTopics.length;i++){if(i===4&&profile.role==="cashier"||i===5&&profile.role!=="admin"||profile.role==="teacher"&&[0,2,7].includes(i))continue;const t=guideTopics[i],b=el("button",undefined,"staff-topic");b.type="button";b.dataset.topic=String(i);b.append(el("span",t[1]),el("strong",t[0]));b.onclick=()=>renderStaffGuide(i);host.append(b);}renderStaffGuide(profile.role==="teacher"?4:0);$("staffGuideDialog").showModal();};
$("closeStaffGuide").onclick=()=> $("staffGuideDialog").close();
$("guideGoWallet").onclick=()=>{$("staffGuideDialog").close();if(profile&&!busy)$("walletTab").click();};

let academyInstance=null,academyRole=null;
const academyRoleDescriptions={teacher:"Exercícios para professores: recompensas e acompanhamento.",cashier:"Exercícios para secretaria: atendimento, compras e estoque.",admin:"Exercícios para administradores: operação, gestão e correções."};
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
 if($("staffGuideDialog").open)$("staffGuideDialog").close();
 showPage("academy");window.scrollTo({top:0,behavior:"auto"});
}
$("academyTab").onclick=openAcademyHub;
for(const button of document.querySelectorAll("[data-open-academy]"))button.onclick=openAcademyHub;
$("academyQuickGuide").onclick=()=>$("openStaffGuide").click();
