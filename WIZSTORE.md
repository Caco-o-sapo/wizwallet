# WizStore — fase 1

A secretaria e o administrador acessam WizStore, cadastram o nome em português e inglês, categoria, ícone e preço. Todo produto inicia com quantidade zero; registre a quantidade física em Estoque. Use Editar para ocultar um item (não excluímos registros). Em Histórico, consulte as últimas 30 alterações.

O aluno só consulta produtos visíveis. Não há compras online ou reservas. Nesta versão a compra na carteira e a baixa de estoque são separadas: após confirmar a compra manual, registre a saída em Estoque com motivo Venda manual já registrada. Confira os dois registros antes de repetir. A correção de uma compra não ajusta estoque nesta fase. Não use com alunos reais antes da aprovação de lançamento e dos testes de integração do checkout.

Sem produtos pré-cadastrados, fotos externas ou dados reais de alunos. Preferimos ícones locais. Lista de desejos e baixa atômica ficam para versões seguintes. Academy segue simulação isolada. Aviso de testes privados permanece até a liberação autorizada.

## Lista de desejos (V0.9.10.1)
Alunos podem marcar o coração de produtos visíveis e consultar My wishlist. Favoritos são privados e salvos na conta. O saldo atual é consultado no servidor ao abrir/atualizar a loja ou alterar um favorito. Os indicadores são estimativas, não reservas: cada produto é comparado ao mesmo saldo e o total da lista considera uma unidade de cada produto visível salvo, inclusive esgotados. Itens ocultados deixam de aparecer, voltando à lista se forem publicados novamente. Não há acesso da secretaria a listas individuais. Estatísticas agregadas ficam pendentes de revisão de privacidade. Não há baixa de estoque nem movimentação de saldo ao favoritar.

## Checkout integrado (V0.9.10.2)
Na carteira do aluno, a secretaria ou administrador seleciona Registrar compra > Selecionar produtos. Confira aluno, quantidades, total, saldo previsto e confirme uma única vez. O servidor verifica versões de produtos, quantidade e saldo, registrando débito e baixa de estoque juntos. Não faça baixa manual depois de uma compra pelo catálogo. Se a resposta não for confirmada, repita a mesma solicitação na sessão; não entregue novamente os produtos. Em caso de desconexão/logout, confira o histórico e o estoque antes de tentar nova venda. Compras manuais são exceção sem vínculo de estoque. Um estorno integral de compra pelo catálogo devolve automaticamente todos os itens; confirme a devolução física antes de estornar. Não há estorno parcial nesta versão. Não use com alunos reais antes de validação autorizada.
