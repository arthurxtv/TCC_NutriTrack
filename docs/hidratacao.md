# Ativar hidratação no banco e no Render

A funcionalidade precisa de uma coluna de meta no perfil e de uma tabela própria
para os consumos de água. O consumo permanece separado das refeições e das calorias.
Os volumes são armazenados em **ml inteiros**; a interface converte para litros.
O campo `usuarios.peso` passa de integer para numeric sem precisão/escala limitadas,
preservando os valores existentes e permitindo pesos decimais no cálculo e no perfil.
A nova tabela tem Row Level Security habilitada, sem políticas de acesso público.
O aplicativo usa as rotas autenticadas da API, que por sua vez utiliza a conexão
PostgreSQL do backend (`DB_USER` proprietário da tabela ou papel privilegiado com
`BYPASSRLS`). Não se usa acesso direto via Supabase/PostgREST com chave anon.
Não foram alteradas políticas das tabelas antigas.

## Ordem de atualização

1. Antes de integrar a branch na `main` e antes do redeploy da API, abra o SQL Editor
   do Supabase/PostgreSQL que corresponde às variáveis `DB_*` do Render.
2. Cole e execute **todo** o arquivo [`hidratacao.sql`](hidratacao.sql). O SQL é
   aditivo, transacional e pode ser executado novamente. Não apaga registros atuais.
3. Confira o resultado final: deve haver a coluna `usuarios.meta_agua_ml` e as seis
   colunas de `registros_agua`. O comando de conferência não consulta dados pessoais.
4. Integre o código e deixe o Render fazer o deploy normal com seus comandos atuais
   de compilação e inicialização. Se o deploy automático estiver desligado, use
   **Manual Deploy → Deploy latest commit**.
5. Teste o perfil e o registro de água no Expo Go. Depois gere um novo APK a partir
   do código atualizado; o APK anterior não incorpora mudanças automaticamente.

Não é necessário copiar senhas do banco para o chat nem desabilitar a verificação
TLS. Não foi executada nenhuma alteração no banco remoto durante a implementação.

### Alternativa com Knex

Se a equipe já utiliza as migrations do Knex, pode aplicar
`20261021120000_adicionar_hidratacao.ts` pelo fluxo habitual, no mesmo banco da API.
A migration verifica a existência da coluna/tabela e também pode registrar sua
execução depois de o SQL acima ter sido aplicado. Não edite manualmente o histórico
`knex_migrations` para marcar a alteração.

O `knexfile.ts` atual tem configurações de ambientes diferentes: confira a conexão
usada pelo comando de migrations antes de executá-lo. Não use a configuração de
exemplo `production` como se fosse a conexão publicada no Render.

O rollback `down` remove a tabela de consumo e a coluna de meta: esse rollback
apaga os registros de água. Para desfazer apenas a versão do aplicativo, preserve
as novas estruturas do banco e reverta somente o código.
O tipo numeric do peso é preservado mesmo no `down`, para não descartar frações
armazenadas após a atualização.

## Contrato da API

Todas as rotas de água exigem o JWT da sessão. O servidor determina o usuário pelo
token; o cliente não pode enviar `id_usuario` nem acessar registros de outra conta.

- `GET /agua?data=AAAA-MM-DD`: retorna `data`, `total_ml`, `meta_agua_ml`, `minimo_ml`
  e `registros` (ID, quantidade, origem e horário). O cliente envia o dia local;
  quando omitido, a API usa o dia de `America/Sao_Paulo`.
- `POST /agua`: recebe `{ "quantidade_ml": 500, "data": "2026-10-21", "origem": "garrafa" }`.
  Aceita origem `manual` ou `garrafa`, volumes inteiros entre 1 e 10.000 ml,
  retorna HTTP 201 e o registro salvo. Campos extras são rejeitados.
- `DELETE /agua/:id`: remove somente um registro da conta autenticada. Retorna 204
  quando removido e 404 se o registro não pertence à conta ou não existe.
- `PATCH /usuario/completar_cadastro`: aceita `meta_agua_ml` como inteiro entre 1 e
  20.000, nunca abaixo do mínimo calculado. O perfil mantém seus demais campos
  obrigatórios. Apps antigos que omitem a meta preservam a meta superior já salva;
  quando peso/idade elevam o mínimo, esse mínimo passa a valer.

A divisão etária resolve a sobreposição aos 55 anos usando 18–55: 35 ml/kg e
56–65: 30 ml/kg. Até 17 anos: 40 ml/kg; a partir de 66: 25 ml/kg. O mínimo é
arredondado para cima até o próximo ml inteiro. O perfil antigo recebe o mínimo
calculado como referência ao carregar, sem exigir preenchimento manual anterior.

Se a estrutura do banco ainda não tiver sido aplicada, leitura de perfil continua
compatível sem a nova coluna, mas a gravação da nova meta e os registros de água
respondem 503 com uma mensagem clara. Nenhum consumo é apresentado como salvo
apenas em memória. Esse tratamento de compatibilidade não substitui a atualização
do banco antes do deploy.
