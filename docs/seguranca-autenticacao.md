# Autenticação, recuperação de senha e uploads

## Publicação desta alteração

1. Instale pelo lockfile com `npm ci` e compile com `npm run build`.
2. Aplique `20261031120000_seguranca_sessoes_recuperacao.ts` antes de iniciar a nova API. A migração cria `usuarios.auth_version` e `tokens_recuperacao_senha`. Use a conexão de migração confiável do ambiente. O `knexfile.ts` antigo desabilita validação TLS: não o use em bancos remotos sem corrigir a configuração de confiança. Não desabilite TLS para fazer a migração passar.
3. Reinicie todas as instâncias da API com esta versão. Sessões JWT e códigos de recuperação antigos são recusados; os usuários precisam entrar novamente ou solicitar um novo código.
4. Configure `JWT_SECRET`, `EMAIL_USER` e `EMAIL_SENHA` de forma segura. O envio continua usando Gmail; o remetente agora é o usuário SMTP configurado. Não registre tokens, hashes de senha ou credenciais.

No ambiente de desenvolvimento desta conversa, a migração pode ser aplicada com `node /workspace/nutritrack-setup/migrate.cjs`. Esse helper usa exclusivamente o PostgreSQL local e não faz parte do repositório.

## Regras de segurança

- JWTs de sessão usam HS256, finalidade `access`, UID inteiro positivo, expiração e versão de autenticação. A API consulta a versão da conta em cada requisição protegida; falha no banco impede autenticação.
- A troca de senha incrementa `auth_version`, invalidando as sessões anteriores. Contas excluídas não mantêm acesso.
- A recuperação gera 32 bytes aleatórios e mantém somente SHA-256 no banco. O código expira em 15 minutos. Uma nova solicitação substitui a anterior.
- O consumo do código, a troca da senha e o incremento da versão acontecem na mesma transação. O bloqueio por conta impede que duas requisições usem o mesmo código. Falha na atualização reverte o consumo.
- A resposta de recuperação tem o mesmo status e corpo para contas existentes/inexistentes e falhas na entrega SMTP, sem devolver o código. A mensagem é uma confirmação de solicitação, não comprovação de entrega. A duração da resposta não é constante; o envio ainda é síncrono.
- A listagem `/usuarios` retorna apenas a própria conta. Exclusão permite somente o próprio UID, omite hash da resposta e rejeita IDs inválidos.
- Upload aceita um arquivo JPEG, PNG ou WebP, até 8 MiB, com um campo de texto de até 1 KiB. MIME e assinatura do conteúdo precisam concordar. Trata-se de identificação de formato, não decodificação integral ou varredura antivírus. Erros de multipart não expõem detalhes internos.
- No navegador, a foto é enviada como Blob; Android/iOS usam `File` de `expo-file-system` no FormData, transportado por `expo/fetch`, mantendo o cancelamento. O serializador do Expo SDK 57 rejeita o formato legado `{ uri, name, type }`.

## Verificação

```sh
npm run build
npm test
npm run test:security:db
npx tsc --noEmit -p tsconfig.json
CI=1 EXPO_NO_TELEMETRY=1 npx expo export --platform web --output-dir /tmp/nutritrack-web --max-workers 2
```

`npm test` executa cada arquivo em processo separado para isolar mocks e variáveis e preservar os resultados reais do node:test. O build precisa existir antes dos testes.

`npm run test:security:db` exige o PostgreSQL de desenvolvimento em `127.0.0.1:5432`, usuário local `postgres`, autenticação local de desenvolvimento. Cria e remove um banco temporário próprio; não usa o banco da aplicação ou credenciais de produção. Confere expiração, substituição, concorrência, rollback, revogação de sessões e migração. Nenhum teste envia e-mails reais ou chama o Gemini.

## Dependências e limites

Atualizações de segurança incluem Express 5.3.0, Multer 2.5.0, Nodemailer 10.3.1 e correções transitivas compatíveis. A auditoria desta árvore caiu de 53 para 33 entradas afetadas: 0 críticas, 6 altas, 22 moderadas e 5 baixas. Os alertas altos restantes passam por dependências transitivas do Expo/Router; exigem atualização coordenada dessas bibliotecas, sem overrides incompatíveis ou `audit fix --force`.

O envio SMTP real, a análise Gemini com chave/cota e câmera/galeria em dispositivo continuam exigindo validação no ambiente de destino. Configurações Android de assinatura/identidade e o lint são tarefas separadas; não foram alterados nesta correção de segurança.
