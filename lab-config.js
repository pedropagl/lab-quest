/* Configuracao do Lab Quest.
   modo "simulado" (padrao): tudo local, sem rede.
   modo "conectado": o jogo SO LE um ranking e uma lista de eventos do endereco abaixo. Nunca escreve na fonte de dados.
   Para desligar a conexao a qualquer momento, volte modo para "simulado". */
window.LQ_CONFIG = {
  modo: "simulado",
  url: "",            // endereco da camada de leitura entregue pela TI (ex.: https://exemplo.interno/api/lab-quest)
  eu: "",             // identificador da pessoa na fonte de dados (a TI define; vem do login, nao do jogo)
  intervalo: 30000,   // milissegundos entre leituras (minimo 10000)
  rotas: { ranking: "/ranking", eventos: "/eventos" },
};
