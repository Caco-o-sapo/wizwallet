"use strict";
const guideTopics=[
 [
  "balance",
  "Consultar saldo",
  "◎",
  [
   "teacher",
   "cashier",
   "admin"
  ],
  "Carteiras",
  "Veja o saldo sem movimentar pontos.",
  [
   [
    "Encontre o aluno",
    "Em Carteiras, busque pelo nome ou usuário e escolha Abrir carteira."
   ],
   [
    "Confira a identidade e o saldo",
    "A tela mostra somente a carteira selecionada. Confira nome, usuário e saldo disponível."
   ],
   [
    "Consulte ou volte",
    "Abra Movimentações recentes para consultar o histórico. Use Escolher outro aluno para voltar ao diretório."
   ]
  ],
  "Consultar não altera o saldo.",
  "balance"
 ],
 [
  "checkout",
  "Venda pelo catálogo",
  "▣",
  [
   "teacher",
   "cashier",
   "admin"
  ],
  "Carteiras",
  "Registre a venda e a baixa de estoque juntas.",
  [
   [
    "Escolha o atendimento",
    "Em WizStore, use Registrar venda, ou abra Carteiras e escolha o aluno correto."
   ],
   [
    "Abra a compra",
    "Selecione Registrar compra, quando disponível, e toque em Selecionar produtos. Na secretaria, a ação já aparece na carteira."
   ],
   [
    "Monte o carrinho",
    "Busque os produtos, use + para adicionar e − para retirar unidades. Confira estoque e quantidades."
   ],
   [
    "Revise e confirme",
    "Use Conferir compra, confira os itens e o saldo restante e confirme uma vez. Aguarde o retorno."
   ]
  ],
  "Exemplo: W$ 100 − W$ 30 = W$ 70. Uma venda pelo catálogo já baixa o estoque.",
  "checkout"
 ],
 [
  "manual",
  "Compra manual",
  "−",
  [
   "cashier",
   "admin"
  ],
  "Carteiras",
  "Use somente para itens fora do catálogo.",
  [
   [
    "Abra a carteira",
    "Selecione o aluno e confira a identidade e o saldo."
   ],
   [
    "Abra a exceção",
    "Em Registrar compra, expanda Compra manual (exceção). Informe valor e descrição do item fora do catálogo."
   ],
   [
    "Revise e confirme",
    "Confira o valor e o saldo previsto antes de registrar."
   ]
  ],
  "Compra manual não baixa estoque. Não use como atalho para vendas do catálogo.",
  "manual"
 ],
 [
  "card",
  "WizCard e QR",
  "▣",
  [
   "cashier",
   "admin"
  ],
  "Carteiras",
  "Identifique a carteira pelo cartão.",
  [
   [
    "Peça o WizCard",
    "O aluno abre Show my WizCard na carteira inicial."
   ],
   [
    "Localize o cartão",
    "No diretório de Carteiras, use Escanear QR ou digite o código e escolha Localizar aluno."
   ],
   [
    "Confira a identidade",
    "A carteira selecionada substitui o diretório. Confira a pessoa antes de qualquer lançamento."
   ]
  ],
  "O WizCard identifica a carteira; não autoriza compras sozinho.",
  "card"
 ],
 [
  "stock",
  "Estoque e catálogo",
  "▤",
  [
   "cashier",
   "admin"
  ],
  "WizStore",
  "Gerencie produtos e quantidades físicas.",
  [
   [
    "Encontre o produto",
    "Em WizStore, busque, filtre ou ordene o catálogo. Use Gerenciar produto."
   ],
   [
    "Ajuste a quantidade",
    "Escolha Ajustar estoque. Informe quantidade positiva para entrada ou negativa para retirada e selecione o motivo."
   ],
   [
    "Confira e registre",
    "Revise o novo estoque e confirme o ajuste."
   ],
   [
    "Consulte o histórico",
    "Em Gerenciar produto, escolha Consultar histórico. Não dê outra baixa em venda registrada pelo catálogo."
   ]
  ],
  "Ajuste de estoque não movimenta WizDollars.",
  "stock"
 ],
 [
  "reward",
  "Recompensa individual",
  "+",
  [
   "teacher",
   "admin"
  ],
  "Carteiras",
  "Adicione pontos por atividades da escola.",
  [
   [
    "Abra a carteira",
    "Em Carteiras, encontre o aluno e escolha Abrir carteira."
   ],
   [
    "Configure a recompensa",
    "Selecione Adicionar WizDollars. Escolha categoria, valor e observação quando obrigatória. Conversão de papel é exclusiva do administrador."
   ],
   [
    "Confira e confirme",
    "Revise aluno, categoria, valor e saldo previsto antes de confirmar."
   ]
  ],
  "Use a categoria adequada. Secretaria não concede recompensas.",
  "reward"
 ],
 [
  "batch",
  "Recompensas em grupo",
  "++",
  [
   "teacher",
   "admin"
  ],
  "Recompensas",
  "Recompense vários alunos de uma vez.",
  [
   [
    "Etapa 1 · Escolher alunos",
    "Em Recompensas, busque e marque até 50 alunos ativos. A seleção permanece entre páginas; Selecionar visíveis inclui resultados da busca, não apenas a página atual."
   ],
   [
    "Avance para a configuração",
    "Escolha Continuar. Defina categoria e valor por aluno; use Personalizar valor por aluno quando necessário."
   ],
   [
    "Revise os valores",
    "Confira o total e preencha a observação obrigatória para Outro. Volte à seleção se precisar corrigir."
   ],
   [
    "Confirme uma vez",
    "Use Conferir recompensas, revise destinatários e valores e confirme. Confira o recibo."
   ]
  ],
  "Confira a lista antes de registrar. Cada aluno recebe o valor indicado.",
  "batch"
 ],
 [
  "invite",
  "Convites e contas",
  "◇",
  [
   "admin"
  ],
  "Convites / Usuários",
  "Cadastre e gerencie acessos com segurança.",
  [
   [
    "Crie o convite",
    "Em Convites, abra a seção de criação. Escolha cargo, validade e usos. Convites coletivos são exclusivos de alunos."
   ],
   [
    "Compartilhe em particular",
    "Entregue o código durante o cadastro supervisionado. A tela de login exige convite para criar conta."
   ],
   [
    "Acompanhe os usos",
    "Na seção de histórico de convites, confira os usos e revogue os restantes quando necessário."
   ],
   [
    "Consulte a conta",
    "Em Usuários, busque e escolha Gerenciar. Use Perfil, Segurança, Movimentações ou Auditoria conforme a tarefa."
   ]
  ],
  "Nunca solicite senhas. Recuperação por código depende da liberação de segurança.",
  "invite"
 ],
 [
  "error",
  "Corrigir um erro",
  "↶",
  [
   "teacher",
   "cashier",
   "admin"
  ],
  "Relatórios",
  "Preserve o histórico e evite compensações improvisadas.",
  [
   [
    "Confira o lançamento",
    "Identifique a movimentação incorreta sem registrar outra."
   ],
   [
    "Solicite revisão",
    "Professor e secretaria devem procurar o administrador; somente ele tem acesso aos relatórios e estornos."
   ],
   [
    "Localize os detalhes",
    "Administrador: Relatórios → Histórico de movimentações. Use Filtrar movimentações para encontrar o registro e abra Detalhes."
   ],
   [
    "Estorne quando autorizado",
    "Se a ação estiver disponível, escolha Estornar, informe a justificativa e confirme. Para compra na lojinha, confira a devolução física."
   ],
   [
    "Confira o resultado",
    "Revise saldo, histórico e estoque quando aplicável."
   ]
  ],
  "Estorno cria uma movimentação de correção; não apaga o lançamento original.",
  "error"
 ],
 [
  "support",
  "Problemas técnicos",
  "?",
  [
   "teacher",
   "cashier",
   "admin"
  ],
  "Configurações → Ajuda e suporte",
  "Resolva dúvidas e falhas sem duplicar operações.",
  [
   [
    "Confira a operação",
    "Se a conexão caiu após confirmar, confira o histórico antes de tentar novamente."
   ],
   [
    "Evite duplicidade",
    "Se houver solicitação pendente, repita apenas a mesma solicitação quando indicado."
   ],
   [
    "Relate o problema",
    "Em Configurações → Ajuda e suporte, escolha Relatar um problema e acompanhe em Meus chamados. Para senha ou saldo, procure a equipe responsável."
   ]
  ],
  "Não compartilhe senhas, códigos ou dados pessoais.",
  "support"
 ],
 [
  "product",
  "Cadastrar ou editar produto",
  "＋",
  [
   "cashier",
   "admin"
  ],
  "WizStore",
  "Prepare a vitrine sem alterar carteiras.",
  [
   [
    "Cadastre ou gerencie",
    "Use Cadastrar produto para novo item ou Gerenciar produto → Editar informações para existente."
   ],
   [
    "Preencha os dados",
    "Informe nome em português e inglês, categoria, ícone, preço em W$ e visibilidade."
   ],
   [
    "Confira a prévia",
    "Veja como o produto aparecerá em inglês na vitrine e salve."
   ],
   [
    "Registre o estoque",
    "Novos produtos começam com estoque zero. Use Gerenciar produto → Ajustar estoque para registrar a quantidade inicial."
   ]
  ],
  "Cadastro e ajuste de estoque são operações separadas. Somente secretaria e administrador gerenciam produtos.",
  "product"
 ],
 [
  "accounts",
  "Gerenciar contas",
  "◎",
  [
   "admin"
  ],
  "Usuários",
  "Encontre a conta e escolha a tarefa.",
  [
   [
    "Localize a pessoa",
    "Busque nome ou usuário; filtre por cargo ou situação. Escolha Gerenciar."
   ],
   [
    "Perfil",
    "Confira nome, saldo quando aplicável e situação; salve alterações de nome se autorizado."
   ],
   [
    "Segurança",
    "Consulte recuperação e acesso à conta. Desativar bloqueia o acesso sem excluir carteira ou histórico. Contas administrativas têm proteção."
   ],
   [
    "Movimentações e Auditoria",
    "Consulte os registros da carteira ou da equipe e as alterações de conta nas abas correspondentes."
   ]
  ],
  "Gestão exclusiva do administrador; confirme a pessoa antes de alterar.",
  "accounts"
 ],
 [
  "recovery",
  "Recuperação de senha",
  "⌑",
  [
   "admin"
  ],
  "Usuários → Gerenciar → Segurança",
  "Emita uma credencial privada somente quando autorizada.",
  [
   [
    "Verifique a disponibilidade",
    "Na aba Segurança da conta ativa de aluno, confira se a emissão está habilitada. Se indisponível, procure o responsável pela configuração; não contorne a proteção."
   ],
   [
    "Confirme presencialmente",
    "Verifique a identidade do aluno antes de marcar a confirmação e gerar o código."
   ],
   [
    "Entregue em particular",
    "O código é uma credencial de acesso de uso único; não publique, armazene nem peça a senha do aluno."
   ],
   [
    "Oriente o aluno",
    "Na tela de login, escolha Esqueceu a senha?, informe usuário e código e defina nova senha. O histórico registra a emissão e eventual alteração de senha, não comprova o resgate do código."
   ]
  ],
  "Somente administrador pode emitir para aluno ativo. Liberação depende de configuração e testes de segurança da escola.",
  "recovery"
 ],
 [
  "reports",
  "Relatórios e filtros",
  "▥",
  [
   "admin"
  ],
  "Relatórios",
  "Consulte indicadores e detalhes das movimentações.",
  [
   [
    "Escolha os filtros",
    "Use Filtrar movimentações. No modal, informe período, categoria, direção ou busca e aplique. Limpar filtros restaura todo o período."
   ],
   [
    "Entenda os indicadores",
    "Visão geral mostra saldos e alunos atuais da escola separadamente dos totais filtrados. Entradas e saídas são brutas e incluem correções."
   ],
   [
    "Localize a movimentação",
    "Abra Histórico de movimentações. Use a paginação e Detalhes para consultar responsável, observação, lote, ID e situação."
   ],
   [
    "Corrija somente quando autorizado",
    "O estorno está disponível apenas para registros elegíveis. Confira motivo e devolução física quando aplicável."
   ]
  ],
  "Filtros não alteram saldos; estorno preserva o registro original.",
  "reports"
 ],
 [
  "preferences",
  "Configurações e acessibilidade",
  "Aa",
  [
   "teacher",
   "cashier",
   "admin"
  ],
  "Configurações",
  "Encontre as preferências por tarefa.",
  [
   [
    "Perfil e segurança",
    "Use Meu perfil para dados pessoais e Segurança para senha e sessão."
   ],
   [
    "Aparência e leitura",
    "Aparência controla tema e cores; Leitura e acessibilidade reúne fonte, tamanho, espaçamento e movimento."
   ],
   [
    "Ajuda e aplicativo",
    "Ajuda e suporte reúne chamados; Aplicativo e dispositivo reúne instalação e saída da conta."
   ]
  ],
  "Mantenha a sessão apenas em dispositivos pessoais. A equipe pode permanecer conectada por até 30 minutos nesta aba.",
  "preferences"
 ]
];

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
 if(root._academyCleanup){root._academyCleanup();root._academyCleanup=null;}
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
