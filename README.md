NutriTrack

Aplicativo móvel para acompanhamento nutricional e monitoramento de hábitos alimentares.

O NutriTrack é um projeto de Trabalho de Conclusão de Curso (TCC) desenvolvido no curso Técnico em Informática do Centro Federal de Educação Tecnológica de Minas Gerais (CEFET-MG).

A aplicação tem como proposta auxiliar os usuários no acompanhamento da alimentação e da hidratação, oferecendo ferramentas para registro de refeições, estimativa de informações nutricionais por meio de inteligência artificial e monitoramento de metas individuais.

O projeto utiliza uma arquitetura composta por um aplicativo móvel, um servidor back-end e um banco de dados relacional, integrando serviços externos para análise de imagens e envio de notificações.

⸻

Sumário

* Objetivos do projeto
* Funcionalidades
* Tecnologias utilizadas
* Arquitetura do sistema
* Estrutura do projeto
* Funcionamento da análise nutricional
* Banco de dados
* Instalação e execução
* Variáveis de ambiente
* Principais rotas da API
* Segurança e validação
* Testes
* Implantação
* Limitações e considerações
* Equipe e desenvolvimento

⸻

Objetivos do projeto

O NutriTrack foi desenvolvido com o objetivo de facilitar o acompanhamento dos hábitos alimentares, centralizando informações nutricionais e registros de hidratação em uma única aplicação.

Entre seus principais objetivos estão:

* Simplificar o registro de refeições por meio de fotografias ou inserção manual.
* Utilizar inteligência artificial para identificar alimentos visíveis nas imagens e estimar seus valores nutricionais.
* Permitir o acompanhamento diário de calorias e macronutrientes.
* Disponibilizar metas individuais de alimentação e hidratação.
* Organizar o histórico de refeições e consumo de água.
* Incentivar a regularidade no acompanhamento nutricional por meio de notificações.

Funcionalidades

1. Cadastro e autenticação

* Cadastro de usuários com informações pessoais.
* Autenticação por e-mail e senha.
* Criptografia de senhas utilizando bcrypt.
* Autenticação de sessões por meio de JWT.
* Recuperação e redefinição de senha por e-mail.
* Gerenciamento das informações do perfil.

2. Análise de refeições por inteligência artificial

O usuário pode enviar uma fotografia de sua refeição para que o sistema realize uma análise nutricional utilizando a API do Google Gemini.

O processamento é dividido em duas etapas:

1. Identificação visual: o modelo identifica os alimentos que consegue reconhecer na fotografia.
2. Estimativa nutricional: o modelo estima as porções e os valores nutricionais dos alimentos previamente identificados.

O servidor valida as respostas recebidas antes de permitir o registro da refeição.

São considerados:

* Nome dos alimentos identificados.
* Quantidade estimada em gramas.
* Calorias.
* Proteínas.
* Carboidratos.
* Gorduras.
* Avisos sobre alimentos que não puderam ser identificados.

Os valores apresentados são estimativas e não substituem uma avaliação nutricional profissional.

3. Registro manual de refeições

Além da análise por fotografia, o aplicativo permite registrar refeições manualmente, informando os alimentos e seus respectivos dados nutricionais.

4. Acompanhamento nutricional

* Visualização do consumo diário de calorias.
* Acompanhamento de proteínas, carboidratos e gorduras.
* Definição de metas nutricionais individuais.
* Consulta ao histórico de refeições.
* Visualização da média de refeições.

5. Monitoramento de hidratação

O sistema disponibiliza funcionalidades para acompanhar o consumo diário de água.

* Definição de uma meta individual de hidratação.
* Registro de consumo em mililitros.
* Registro manual ou por garrafa.
* Consulta ao consumo diário.
* Histórico dos registros de água.
* Remoção de registros.
* Cálculo de uma referência mínima de hidratação conforme peso e idade.

6. Notificações

O aplicativo possui integração com o sistema de notificações do Expo.

Entre os eventos contemplados estão:

* Confirmação do registro de refeições.
* Avisos relacionados ao atingimento da meta calórica.
* Lembretes diários para incentivar o registro alimentar.

O servidor também possui um agendamento de lembretes para usuários que ainda não registraram refeições no dia.

7. Gerenciamento de conta e configurações

* Edição de informações do perfil.
* Alteração de metas.
* Configurações de preferências do aplicativo.
* Gerenciamento da sessão.
* Exclusão da própria conta.

⸻

Tecnologias utilizadas

O desenvolvimento utiliza tecnologias voltadas à construção de aplicações móveis, desenvolvimento de APIs, persistência de dados e integração com serviços de inteligência artificial.

Tecnologia	Aplicação no projeto
JavaScript	Desenvolvimento do aplicativo móvel.
TypeScript	Desenvolvimento do back-end e tipagem dos dados.
React Native	Construção da interface e funcionalidades móveis.
Expo	Ambiente de desenvolvimento, testes e distribuição do aplicativo.
Expo Router	Navegação e organização das telas.
Node.js	Ambiente de execução do servidor.
Express	Construção e gerenciamento das rotas da API.
PostgreSQL	Banco de dados relacional.
Knex.js	Consultas e gerenciamento das operações no banco de dados.
Yup	Validação de dados e estruturas recebidas.
Google Gemini API	Identificação visual de alimentos e estimativa nutricional.
bcrypt	Criptografia de senhas.
JSON Web Token (JWT)	Autenticação e gerenciamento de sessões.
Expo Notifications	Integração com notificações.
Nodemailer	Envio de e-mails para recuperação de senha.
Multer	Recebimento e tratamento de imagens enviadas ao servidor.
node-cron	Agendamento de tarefas periódicas.

⸻

Arquitetura do sistema

O NutriTrack utiliza uma arquitetura cliente-servidor, na qual o aplicativo móvel realiza as interações com o usuário e se comunica com o back-end por meio de requisições HTTP.

O back-end concentra as regras de negócio, validações, autenticação, integração com serviços externos e operações de persistência.

O PostgreSQL é responsável pelo armazenamento das informações da aplicação.

Fluxo geral da aplicação

flowchart TD
    A["Aplicativo móvel<br/>React Native + Expo"] -->|"Requisições HTTP / JSON"| B["API<br/>Node.js + Express"]
    B --> C["Validações e regras de negócio<br/>TypeScript + Yup"]
    C --> D["PostgreSQL<br/>Knex.js"]
    C --> E["Google Gemini API"]
    C --> F["Serviços de e-mail<br/>Nodemailer"]
    C --> G["Notificações<br/>Expo Server SDK"]
    D --> B
    B --> A

Responsabilidades dos componentes

Aplicativo móvel

Responsável pela interface, navegação, coleta de informações, envio de fotografias e apresentação dos resultados ao usuário.

Back-end

Responsável pelo processamento das requisições, autenticação, validação dos dados, comunicação com o banco de dados e integração com serviços externos.

Banco de dados

Responsável por armazenar informações dos usuários, perfis, refeições, itens nutricionais, notificações e registros de hidratação.

Serviços externos

O Gemini realiza a análise das fotografias, enquanto os serviços de e-mail e notificações auxiliam na comunicação com os usuários.

⸻

Estrutura do projeto

O repositório reúne o aplicativo móvel e o back-end em uma mesma estrutura.

TCC_NutriTrack/
│
├── app/
│   ├── (tabs)/
│   │   ├── TelaCapturar.js
│   │   ├── TelaHistorico.js
│   │   ├── TelaInicial.js
│   │   ├── TelaPerfil.js
│   │   └── TelaRegistrar.js
│   │
│   ├── TelaCadastro.js
│   ├── TelaLogin.js
│   ├── TelaEsqueciSenha.js
│   ├── EditarPerfil.js
│   ├── MinhasMetas.js
│   └── ConfiguracoesAvancadas.js
│
├── assets/
│   └── images/
│
├── components/
│   ├── BarraNavegacao.js
│   ├── CabecalhoTela.js
│   ├── MetaAgua.js
│   ├── RegistroAgua.js
│   └── ResumoAgua.js
│
├── contexts/
│   ├── AppTheme.tsx
│   └── EspacoBarraNavegacao.tsx
│
├── docs/
│   ├── hidratacao.md
│   ├── hidratacao.sql
│   ├── reconhecimento-alimentos.md
│   └── seguranca-autenticacao.md
│
├── migrations/
│   └── Arquivos de migração do banco de dados
│
├── services/
│   ├── agua.js
│   ├── api.js
│   ├── autenticacao.js
│   ├── conta.js
│   ├── notificacoes.js
│   ├── perfil.js
│   ├── refeicoes.js
│   └── senha.js
│
├── src/
│   ├── index.ts
│   ├── server/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── routes/
│   │   └── shared/
│   └── shared/
│
├── tests/
│   └── Testes automatizados
│
├── utils/
├── package.json
├── package-lock.json
├── app.json
├── knexfile.ts
└── tsconfig.json

Organização do back-end

O back-end utiliza uma organização por responsabilidades:

* Controllers: recebem as requisições, coordenam o processamento e retornam as respostas HTTP.
* Routes: definem os caminhos disponíveis na API e associam as requisições aos controllers.
* Database: concentra a configuração do banco de dados e os providers responsáveis pelas operações de persistência.
* Middlewares: executam procedimentos intermediários, como autenticação, validação e tratamento de uploads.
* Shared: reúne serviços e funcionalidades compartilhadas, como integração com Gemini, JWT, notificações, e-mails e recuperação de senha.

Essa separação contribui para a organização, manutenção e evolução do código.

⸻

Funcionamento da análise nutricional

A análise por fotografia é uma das principais funcionalidades do NutriTrack.

Para reduzir a inclusão de alimentos que não aparecem na imagem, o processamento utiliza duas chamadas sequenciais ao Gemini.

flowchart TD
    A["Usuário seleciona uma fotografia"] --> B["Aplicativo prepara a imagem"]
    B --> C["Envio para a API"]
    C --> D["Primeira etapa: identificação visual"]
    D --> E["Validação da resposta"]
    E --> F["Segunda etapa: estimativa nutricional"]
    F --> G["Validação de porções e nutrientes"]
    G --> H["Cálculo dos totais"]
    H --> I["Registro no PostgreSQL"]
    I --> J["Retorno dos resultados ao aplicativo"]

O servidor mantém a lista de alimentos identificados na primeira etapa e utiliza seus identificadores na segunda etapa. Dessa forma, a resposta nutricional não pode acrescentar livremente novos alimentos.

As respostas também passam por validações estruturais e numéricas antes da persistência.

Quando a imagem não permite identificar alimentos com clareza, o sistema pode interromper a análise e solicitar uma nova fotografia ou o registro manual.

Importante: essa estratégia reduz inconsistências na estrutura da resposta, mas não elimina completamente a possibilidade de erros de identificação ou estimativa da inteligência artificial.

⸻

Banco de dados

O projeto utiliza PostgreSQL como sistema de gerenciamento de banco de dados, com Knex.js para executar consultas e organizar as operações de persistência.

Entre as principais estruturas utilizadas estão:

Estrutura	Finalidade
usuarios	Armazenamento dos dados cadastrais e metas dos usuários.
refeicao	Registro das refeições realizadas.
itensRefeicao	Armazenamento dos alimentos associados às refeições.
registros_agua	Histórico de consumo de água.
notificacoes	Armazenamento das notificações.
push_tokens	Gerenciamento dos tokens utilizados para notificações push.
tokens_recuperacao_senha	Controle dos códigos de recuperação de senha.

As alterações estruturais são organizadas por meio de migrations, permitindo controlar a evolução do banco de dados.

O acesso às informações é realizado pelo back-end, que identifica o usuário autenticado e controla as operações permitidas.

⸻

Instalação e execução

Pré-requisitos

Antes de executar o projeto, é necessário possuir:

* Node.js e npm instalados.
* Git.
* Expo Go ou um ambiente de desenvolvimento Android.
* PostgreSQL configurado.
* Credenciais da API do Google Gemini para utilizar a análise de imagens.
* Credenciais de e-mail para habilitar a recuperação de senha.

1. Clonar o repositório

git clone https://github.com/arthurxtv/TCC_NutriTrack.git

Entre na pasta:

cd TCC_NutriTrack

2. Instalar as dependências

npm install

3. Configurar as variáveis de ambiente

Crie um arquivo .env na raiz do projeto e configure as variáveis necessárias para o back-end.

As chaves e credenciais devem ser obtidas nos respectivos serviços. Não compartilhe o arquivo .env nem envie credenciais para o GitHub.

4. Configurar o banco de dados

Crie ou disponibilize um banco PostgreSQL e configure as variáveis de conexão.

As migrations do projeto devem ser aplicadas na ordem correspondente ao ambiente utilizado.

Para a funcionalidade de hidratação, consulte docs/hidratacao.md e docs/hidratacao.sql.

Para alterações de autenticação e recuperação de senha, consulte docs/seguranca-autenticacao.md.

5. Executar o back-end

Em um terminal, execute:

npm run dev

O comando inicia o servidor em modo de desenvolvimento.

Por padrão, a aplicação utiliza a porta 5050, caso outra não seja definida pela variável PORT.

6. Configurar o endereço da API no aplicativo

O arquivo services/api.js utiliza a variável:

EXPO_PUBLIC_API_URL

Configure o endereço do back-end acessível pelo dispositivo.

Exemplo para um servidor executado na rede local:

EXPO_PUBLIC_API_URL=http://192.168.0.100:5050

Substitua o endereço pelo IP local do computador que está executando o servidor.

Observação: em um dispositivo físico, localhost representa o próprio celular, e não o computador. Por isso, é necessário utilizar o IP da máquina na mesma rede Wi-Fi ou o endereço público do servidor publicado.

7. Executar o aplicativo móvel

Em outro terminal, execute:

npx expo start

O Expo exibirá um QR Code para abrir o aplicativo no dispositivo compatível.

Também é possível utilizar um emulador Android ou outro ambiente suportado pelo Expo.

⸻

Variáveis de ambiente

As principais variáveis utilizadas pelo projeto são:

Variável	Finalidade
PORT	Porta utilizada pelo servidor.
NODE_ENV	Identificação do ambiente de execução.
JWT_SECRET	Chave utilizada na assinatura e verificação dos tokens JWT.
DB_HOST	Endereço do servidor PostgreSQL.
DB_PORT	Porta de conexão com o PostgreSQL.
DB_USER	Usuário do banco de dados.
DB_PASSWORD	Senha do banco de dados.
DB_DATABASE	Nome do banco de dados.
GEMINI_API_KEY	Chave de acesso à API do Google Gemini.
GEMINI_MODEL	Modelo Gemini utilizado na análise; opcional, com modelo padrão definido no código.
EMAIL_USER	Conta utilizada para envio de e-mails.
EMAIL_SENHA	Credencial SMTP da conta de e-mail.
EXPO_PUBLIC_API_URL	Endereço da API utilizado pelo aplicativo móvel.

As variáveis devem ser configuradas no ambiente de execução correspondente. No Render, por exemplo, as credenciais do servidor devem ser cadastradas nas configurações de ambiente do serviço.

A variável EXPO_PUBLIC_API_URL é utilizada pelo aplicativo e não deve conter segredos.

⸻

Principais rotas da API

A comunicação entre o aplicativo e o back-end ocorre por meio de endpoints HTTP.

As rotas abaixo representam os principais recursos disponibilizados pela API.

Método	Rota	Descrição
GET	/	Verificação básica do servidor.
POST	/cadastrar	Cadastro de usuário.
POST	/entrar	Autenticação do usuário.
GET	/usuarios	Consulta de usuários autenticados.
DELETE	/usuarios/:id	Exclusão da própria conta.
GET	/perfil	Consulta do perfil.
PATCH	/usuario/completar_cadastro	Atualização e conclusão do perfil.
POST	/esqueciSenha	Solicitação de recuperação de senha.
POST	/redefinirSenha	Redefinição de senha.
POST	/refeicoes/analisar	Análise nutricional por fotografia.
POST	/refeicoes	Registro manual de refeição.
GET	/refeicoes	Consulta do histórico de refeições.
GET	/mediaRefeicoes	Consulta da média de refeições.
POST	/agua	Registro de consumo de água.
GET	/agua	Consulta dos registros de hidratação.
DELETE	/agua/:id	Exclusão de registro de água.
POST	/notificacoes/registrar-token	Registro do token de notificações.

As rotas que manipulam informações pessoais exigem autenticação, com exceção dos endpoints públicos de cadastro, login e recuperação de senha.

⸻

Segurança e validação

A segurança é considerada uma parte importante da implementação do NutriTrack.

Entre os mecanismos utilizados estão:

* Criptografia de senhas com bcrypt.
* Autenticação por tokens JWT.
* Verificação da validade das sessões.
* Controle de acesso às informações associadas ao usuário autenticado.
* Validação dos dados recebidos pela API com Yup.
* Validação de arquivos enviados ao servidor.
* Controle de expiração e utilização única dos códigos de recuperação de senha.
* Restrições no banco de dados para manter a integridade das informações.

As validações são realizadas antes do processamento e armazenamento dos dados, reduzindo a possibilidade de registros inconsistentes.

O servidor também diferencia erros de validação, falhas de serviços externos e problemas de persistência, retornando respostas apropriadas quando possível.

⸻

Testes

O repositório possui testes automatizados para verificar diferentes funcionalidades e situações de erro.

Entre as áreas contempladas estão:

* Autenticação e segurança.
* Cadastro e gerenciamento de usuários.
* Análise de imagens com Gemini.
* Tratamento de erros da inteligência artificial.
* Registro manual de refeições.
* Registro e consulta de hidratação.
* Segurança de uploads.
* Proteção das operações no banco de dados.

Para executar os testes disponíveis:

npm run build
npm test

Para executar o teste de integração de segurança com o banco de dados:

npm run test:security:db

Esse último teste exige um PostgreSQL de desenvolvimento configurado conforme as instruções em docs/seguranca-autenticacao.md.

A execução dos testes não substitui a validação em dispositivos físicos, no ambiente de hospedagem ou com credenciais reais dos serviços externos.

⸻

Implantação

O projeto utiliza serviços externos para disponibilizar sua infraestrutura.

* Render: hospedagem do back-end e execução da API.
* PostgreSQL: armazenamento persistente das informações.
* Google Gemini: processamento das imagens e estimativas nutricionais.
* Expo / EAS: ferramentas de desenvolvimento e preparação de versões instaláveis do aplicativo.

A publicação de novas versões do servidor deve considerar as alterações de código, variáveis de ambiente e migrations necessárias.

A distribuição de novas versões do aplicativo pode ser realizada por meio do processo de build do Expo.

⸻

Limitações e considerações

O NutriTrack é um projeto acadêmico em desenvolvimento. Algumas características dependem de infraestrutura, serviços externos e validações adicionais.

Entre as principais considerações estão:

* Os valores nutricionais gerados pela inteligência artificial são estimativas.
* A identificação visual pode apresentar omissões ou classificações incorretas.
* O serviço Gemini está sujeito a limites de utilização, disponibilidade e políticas do provedor.
* O desempenho com grandes quantidades de usuários simultâneos ainda depende de testes de carga.
* A capacidade do banco de dados e do servidor depende dos recursos disponíveis no ambiente de hospedagem.
* O envio de notificações depende da configuração e disponibilidade dos serviços envolvidos.
* A precisão nutricional não equivale a uma avaliação realizada por profissional habilitado.

O desenvolvimento futuro pode contemplar otimizações de desempenho, ampliação da infraestrutura, aprimoramento dos mecanismos de análise de imagens e novas funcionalidades de acompanhamento nutricional.

⸻

Equipe e desenvolvimento

Projeto: NutriTrack
Instituição: Centro Federal de Educação Tecnológica de Minas Gerais (CEFET-MG)
Curso: Técnico em Informática
Natureza: Trabalho de Conclusão de Curso (TCC)

O projeto foi desenvolvido como uma aplicação integrada, envolvendo desenvolvimento mobile, programação de back-end, modelagem de banco de dados, integração com inteligência artificial e implementação de mecanismos de segurança.

⸻

Licença

Este projeto foi desenvolvido para fins acadêmicos.

O repositório contém uma declaração de licença MIT no package.json. A adoção de uma licença efetiva para todo o projeto deve considerar a autorização dos integrantes e a documentação acadêmica correspondente.