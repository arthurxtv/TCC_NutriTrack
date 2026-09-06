import { server } from "./server/Server";
import { iniciarAgendamentoLembretes } from "./server/shared/services";

const PORT = process.env.PORT || 5050;

server.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  iniciarAgendamentoLembretes();
});
