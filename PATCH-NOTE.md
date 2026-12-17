# Patch notes

Rascunho das notas de versão, acumulado **enquanto a versão é escrita** —
o passo que faltava entre "mudei alguma coisa" e o
`src/renderer/src/lib/releaseNotes.ts`, que é o que o app mostra na
janela de **Notas da atualização**.

Existe porque aquele arquivo é o último passo antes de gerar o
instalador (ver `RELEASE.md`), e escrever tudo de uma vez, no fim, é como
se esquece metade do que mudou.

## Como usar

- **Texto pra quem usa o app, não pra quem programa.** O que a pessoa vai
  notar, uma linha cada. Nome de arquivo, de rota e de função ficam no
  `ROADMAP.md`.
- **Curto e direto (a partir da 1.7.0).** Cada item abre dizendo o que
  mudou e onde ("Melhoria na tela de…", "Correção no…") e fecha com o
  ganho pra quem usa, em uma ou duas linhas. Sem número técnico (ms,
  FPS) e sem explicar o funcionamento. Mudanças da mesma tela viram um
  item só.
- Toda mudança entra como 🧪 **teste pendente**. Vira ✅ **OK** depois que
  o usuário testar na prática — e só item ✅ pode ir pra uma versão
  publicada.
- As seções são as mesmas três do `releaseNotes.ts` (**Novidades**,
  **Melhorias**, **Correções**), de propósito: na hora de publicar, o
  bloco daqui é copiado pra lá quase como está.
- Versão publicada continua aqui, marcada como tal — é o histórico de
  quando cada item foi testado de verdade.

## Sobre a numeração (2026-10-17)

Os três dígitos são publicados. **Mudança grande** sobe o segundo
(1.4.x → **1.5.0**); **atualização menor** sobe o terceiro (1.4.0 →
**1.4.1**). Toda versão publicada ganha a sua seção aqui e a sua nota no
`releaseNotes.ts`, qualquer que seja o dígito.

Substituiu a regra de 2026-09-29, em que só X.Y ia pro ar e o terceiro
dígito era build de teste, sem nota. A primeira versão publicada no
formato novo é a **1.4.1**.

---

## 1.7.0 — gerada em 2026-12-17

> Gerada a pedido do usuário em 2026-12-17, com os itens abaixo ainda
> 🧪 — a marcação ✅ continua sendo do usuário, depois do teste na
> prática. Foco da versão: **voz na live de webcam** (com supressão de
> ruído) e **avatar pelo GIPHY**.

### Novidades

- 🧪 Novidade na lista de amigos, em Membros e no mini perfil: ao lado
  do "Online" aparece um pequeno ícone que diz de onde a pessoa está
  conectada, o Windows pelo app ou o globo pelo Prisma Web. Vale no app
  e no Prisma Web.
- 🧪 Novidade na live de webcam: dá pra ligar o microfone na tela de
  escolha da câmera, com supressão de ruído e um botão de mutar durante
  a live. Quem assiste ouve a sua voz com volume próprio, separado do
  som da tela. Vale no app e no Prisma Web.
- 🧪 Novidade nas Configurações: a seção Voz guarda o seu microfone, a
  supressão de ruído e o volume de captação na sua conta, e permite
  testar o microfone antes de usar.
- 🧪 Novidade no perfil: dá pra escolher o avatar buscando um GIF ou
  sticker direto no GIPHY, sem precisar baixar nada. Vale no app e no
  Prisma Web. Nas notas da atualização ela aparece num cartão de
  destaque próprio, com a marca do GIPHY e o arco-íris animado (já
  escrito no releaseNotes.ts, que tem um rascunho da 1.7.0).
- 🧪 Novidade no perfil das pessoas: ao clicar em alguém, abre uma
  janela no estilo do Meu Perfil, com o avatar grande, a live com botão
  de assistir, botões novos de amizade (remover pede confirmação) e de
  fixar, o status com de onde a pessoa está conectada e desde quando
  ela está no Prisma. Vale no app e no Prisma Web.

### Melhorias

- 🧪 Melhoria nos avatares: os enviados a partir de agora ficam mais
  nítidos.

- 🧪 Melhoria na exibição da sua live no preview: um pequeno buffer
  deixa a imagem mais estável e sem tremidas.
- 🧪 Melhoria na tela de seleção de janelas para transmitir: as janelas
  não demoram mais para aparecer e não trocam de posição quando a lista
  se atualiza.

### Correções

- 🧪 Correção na lista de membros e de amigos: quem usa o Prisma Web não
  fica mais sumindo e aparecendo a cada minuto ou dois. Uma queda rápida
  de conexão também não tira mais ninguém da lista. Vale no app e no
  Prisma Web.

---

## 1.6.0 — gerada em 2026-11-04

> Gerada a pedido do usuário em 2026-11-04, com os itens abaixo ainda
> ✅. Foco da versão: **transmissão da webcam** e **transmissão pelo
> Prisma Web**. Notas no app (resumidas, sem detalhe técnico), em
> `src/renderer/src/lib/releaseNotes.ts`. O Prisma Web saiu junto, na
> 1.6.0.

### Novidades

- ✅ **Transmita a tela pelo Prisma Web**, direto do Chrome ou do Edge no
  computador: o botão Transmitir chegou na barra da esquerda do site. Você
  escolhe a qualidade e se a sala é privada, e o próprio navegador abre a
  lista de telas, janelas e abas. Pra levar o som, marque "Compartilhar
  áudio do sistema". A live aparece pra todo mundo igual a uma live do
  app, e o rodapé da sua live no site é o mesmo do app: o selo LIVE,
  quem está assistindo, o chat, o preview e o parar. Dá pra trocar a tela
  sem derrubar a live.
- ✅ No Prisma Web a imagem é codificada pela placa de vídeo. Se o
  navegador passar a codificar no processador no meio da live, aparece o
  aviso "Processador" no rodapé, e a live continua no ar.
- ✅ **Uma live por vez:** se você está transmitindo pelo app, o botão
  Transmitir do site fica travado (no hover: "Já transmitindo pelo App"),
  e o contrário também. Mesmo que o aviso não chegue a tempo, a
  transmissão é recusada na hora de começar.
- ✅ Com a sua live no ar, o seu avatar na barra da esquerda ganha o selo
  LIVE, e ao clicar nele o topo do seu perfil mostra de onde ela está
  saindo: "Transmitindo do App" ou "Transmitindo do Site". Vale no app e
  no Prisma Web.
- ✅ **Transmita a webcam pelo Prisma Web:** o botão Transmitir do site
  abre a janela com a chave **Tela | Vídeo**, como no app. Na aba Vídeo
  você escolhe a câmera, confere na prévia e transmite. Dá pra ter a
  tela e a webcam juntas na mesma sala: com uma delas no ar, o rodapé
  mostra "Adicionar transmissão" no lugar da outra.
- ✅ No rodapé da sua live no Prisma Web, o botão direito no avatar de
  quem está assistindo abre **Silenciar no chat** e **Expulsar**, e no
  chat da sua live o botão de silenciar aparece ao passar o mouse na
  mensagem — os mesmos do app.
- ✅ Transmita a sua webcam: um botão novo na barra da esquerda, acima do
  Transmitir, abre a janela da webcam — escolha a câmera, confira na
  prévia e transmita. Dá pra transmitir só a webcam, ou ligar a webcam
  com a live da tela já no ar: as duas ficam na mesma sala. A qualidade
  é ajustada sozinha ao melhor que a câmera oferece. Só vídeo, sem áudio.
- ✅ Lives com webcam: quando quem transmite liga a webcam, ela aparece
  num quadro próprio, ao lado da tela, com a etiqueta "Webcam". Dá pra
  fechar só a webcam (ou só a tela) e continuar assistindo o resto. Vale
  no app e no Prisma Web.
- ✅ Nos detalhes da sala, a tela e a webcam têm cada uma o seu cartão,
  com o próprio Assistir e Sair: dá pra assistir só uma delas, abrir a
  outra depois, ou sair de uma sem largar a outra. Uma transmissão que o
  host liga com você já assistindo aparece ali, mas só abre quando você
  clica em Assistir. Nome de jogo ou janela comprido demais desliza pra
  mostrar o texto inteiro, como no rodapé da sua live. Vale no app e no
  Prisma Web.
- ✅ **Um botão só pra transmitir**, na barra da esquerda: ele abre uma
  janela onde você escolhe transmitir a **Tela** (um monitor ou uma
  janela) ou o **Vídeo** (a sua webcam). Com a live no ar ele sai da
  barra — quem controla a live é o rodapé. A webcam ganhou um ícone de vídeo, que
  aparece em todo lugar onde ela aparece — também no Prisma Web.
- ✅ **O rodapé da sua live**: ao iniciar a tela ou o vídeo, aparece
  embaixo a "Sala de você", com AO VIVO, se é privada e quem está
  assistindo, e um cartão pra cada transmissão — com o tempo no ar,
  preview, atualizar e parar (o do vídeo com uma miniatura ao vivo da
  câmera). Dá pra adicionar a outra transmissão ali mesmo. O chat da
  sua live abre do lado direito, pelo botão Chat do rodapé. Com a live no
  ar, o seu avatar na barra ganha o selo LIVE, e o AO VIVO do rodapé tem
  um contorno verde girando.
- ✅ A janela de escolher o que transmitir ficou mais clara: em cima você
  escolhe Tela ou Vídeo; na Tela, logo abaixo, se é um monitor inteiro ou
  uma janela. A opção de sala privada fica no mesmo lugar nas duas, e vale
  pra sala.
- ✅ **Amigos:** dá pra adicionar como amigo, cancelar o pedido, aceitar
  ou recusar um pedido recebido e desfazer uma amizade — pelo perfil da
  pessoa (clicando no avatar ou no nome). A
  amizade só vale depois que a outra pessoa aceita. Vale no app e no
  Prisma Web.
- ✅ **Lista de amigos:** o botão de Usuários virou a Lista de amigos,
  com duas abas — **Todos** (seus amigos, online e offline, com os
  fixados no topo) e **Pendentes** (os pedidos que você recebeu, com
  Aceitar e Recusar, e os que você mandou). Um selo vermelho no botão mostra quantos pedidos
  estão esperando resposta. Vale no app e no Prisma Web.
- ✅ **Membros:** um botão novo no topo da barra da esquerda, logo acima da
  Lista de amigos, abre todo mundo que usa o Prisma — no mesmo lugar da
  Lista de amigos e dos detalhes de uma live — com busca por nome, quem
  está online e quem já é seu amigo. Vale no app e no Prisma Web.
- ✅ **Fixar amigos agora também no Prisma Web**, com os mesmos fixados
  do app — pelo perfil do amigo.
- ✅ **Perfil novo:** clicar numa pessoa (ou no avatar dela) abre um
  perfil com a foto, o nome e se ela está online. No canto, os botões de
  fixar e de adicionar amigo — ou de remover, se já for amigo. Se a
  pessoa estiver ao vivo, aparece a live dela com um botão **Ver**, que
  abre os detalhes da sala. Vale no app e no Prisma Web.
- ✅ **Prisma Web:** a Home ganhou uma barra no topo, igual à do app, com
  a marca do Prisma à esquerda.
- ✅ **Alerta de live nova:** quando alguém inicia uma live, aparece um
  aviso no canto superior direito com a pessoa, o que ela está jogando e
  um botão **Assistir** — junto do som e, com o app minimizado, do
  destaque laranja na barra de tarefas (no Prisma Web, o título da aba
  pisca). Nas Configurações você escolhe de quem receber: **Todas**,
  **Somente amigos** ou **Nenhuma**. Vale no app e no Prisma Web.
- ✅ **Mensagem no chat** de uma live que você assiste (ou da sua) com o
  app em segundo plano acende o destaque laranja na barra de tarefas. No
  Prisma Web, o título da aba pisca.
- ✅ Na lista de amigos e na de membros, quem está ao vivo ganha a
  etiqueta **AO VIVO** e um anel verde na foto. Vale no app e no Prisma
  Web.
- ✅ **Live privada agora é pros seus amigos:** só você e os seus amigos
  veem e entram nela — a tela e a webcam juntas. Quem deixa de ser amigo
  sai da live na hora. Quem você expulsa de uma live privada não volta
  mais pra ela, mesmo sendo seu amigo (na próxima live, volta). O convite
  pra live saiu. Vale no app e no Prisma Web.
- ✅ **Live em destaque:** com mais de uma live aberta, clique numa delas
  e ela fica grande em cima, com as outras numa fileira centralizada
  embaixo. Clique em outra da fileira pra trocar o destaque; clique na
  destacada (ou feche ela) pra voltar à grade normal. Vale no app e no
  Prisma Web.

### Melhorias

- ✅ **Diagnóstico da transmissão no Prisma Web:** com a tela no ar, um
  botão novo no cartão da Tela, no rodapé da sua live, abre um painel
  que se atualiza a cada segundo. Ele mostra quantos quadros a captura
  entrega, quantos são codificados e quantos são enviados, além da
  rede até o servidor, e aponta o que parece estar travando a live. O
  botão Copiar leva tudo pra colar numa conversa.
- ✅ No Prisma Web, transmitir em 60 fps agora pede ao navegador pra
  manter os 60 quadros mesmo quando a captura atrasa, em vez de deixar
  a cadência cair.
- ✅ O modo foco agora abre por um botão em cada live (no canto de
  baixo, ao lado do mini player e da tela cheia), a partir de qualquer
  layout — e, ao sair, a tela volta pro layout em que estava. Vale no app
  e no Prisma Web.
- ✅ Os botões e etiquetas por cima da live ganharam visual novo, mais
  moderno e mais visível — o mesmo em todas as lives e, um pouco menor,
  no mini player. Vale no app e no Prisma Web.

- ✅ Na lista de amigos e de membros e no mini perfil, a tag de quem está
  ao vivo agora diz "LIVE" e tem a cobrinha verde girando em volta, igual
  à do rodapé da sua live; a bolinha fica alinhada com o texto. Vale no
  app e no Prisma Web.
- ✅ O selo "LIVE" sobre a foto de quem está ao vivo, na barra da
  esquerda, agora é verde. Vale no app e no Prisma Web.
- ✅ O selo do rodapé da sua live também passou a dizer "LIVE".
- ✅ O botão de fixar no topo, no mini perfil, só aparece pra amigos. Vale
  no app e no Prisma Web.
- ✅ Janela de atualização com visual novo: mostra a versão atual e a
  nova lado a lado, e a barra de download vem com a porcentagem ao lado.
- ✅ Algumas atualizações passam a ser **obrigatórias**: ao abrir o app
  numa versão antiga demais, a janela de atualização aparece sem o "Agora
  não". Se o app já estiver aberto quando a versão sair, dá pra atualizar
  depois. Só a partir desta versão.
- ✅ Nas listas de amigos e de membros, o título "Offline" agora para
  alinhado no topo ao rolar, igual ao "Online". Vale no app e no Prisma
  Web.
- ✅ O botão de entrar numa live pelo código saiu, e o código não aparece
  mais nos detalhes da sua live. Vale no app e no Prisma Web.
- ✅ Ao sair de uma live, o seu nome some na hora da lista de quem está
  assistindo — antes ele ainda ficava lá por uns 3 a 4 segundos. Vale no
  app e no Prisma Web.

- ✅ Nas Notas da atualização, as atualizações de uma versão aparecem
  como uma fileira de cartões no topo, com a quantidade de atualizações.
  Clicar num cartão leva direto ao que mudou nela, logo abaixo das
  novidades do lançamento da versão.
- ✅ Nos detalhes da live, a tela e a webcam ganharam cartões novos, no
  visual do alerta de live nova: com borda, o ícone do jogo, da tela ou da
  janela (a webcam com um ícone de câmera) e o nome inteiro em cima; e
  embaixo, o tempo daquela transmissão e o Assistir verde. Assistindo, o
  cartão acende em verde e fica só o Sair, à direita. O tempo da sala saiu do topo:
  agora cada transmissão tem o seu — a webcam ligada no meio da live conta
  do momento em que ligou. O tempo usa uma fonte de largura fixa, então o
  chip não fica mudando de tamanho a cada segundo. Vale no app e no
  Prisma Web.
- ✅ Os ícones de jogo, tela, janela e câmera ficaram um pouco menores em
  todo lugar: rodapé da sua live, alerta, detalhes da live e mini perfil.
  Vale no app e no Prisma Web.
- ✅ No mini perfil de quem está ao vivo, o cartão da live ficou mais
  simples: "Ao vivo agora", "Sala de …" e o Ver — sem dizer o que está
  sendo transmitido. Vale no app e no Prisma Web.
- ✅ O alerta de live nova agora é por transmissão: se alguém já está ao
  vivo com a tela e liga a webcam (ou o contrário), chega um alerta novo
  pra ela — e o Assistir do alerta abre exatamente essa transmissão. Vale
  no app e no Prisma Web.
- ✅ Janela de Configurações redesenhada: maior, com letra mais legível,
  as opções separadas por seção e as três escolhas do alerta de novas
  lives como cartões, cada um explicando o que faz. Embaixo, um aviso
  de que tudo é salvo na hora. Vale no app e no Prisma Web.
- ✅ Na escolha da janela pra transmitir, a lista se atualiza a cada 3
  segundos e as miniaturas das janelas também — antes ficavam paradas no
  momento em que a janela de escolha abriu.
- ✅ O menu Iniciar, a pesquisa e outros painéis do Windows não aparecem
  mais como janelas pra transmitir.
- ✅ Na Lista de amigos, quem está fixado ganhou um alfinete roxo,
  inclinado, no canto de cima da foto — no lugar da ponta roxa no canto
  do tile. E a aba **Todos** não mostra mais o número de amigos (o
  contador dos **Pendentes** continua). Vale no app e no Prisma Web.
- ✅ Em Membros, o "0 online" não aparece mais: o número de online só
  aparece quando tem alguém além de você online. Vale no app e no
  Prisma Web.
- ✅ Assistir uma live ficou mais suave: o vídeo segura uma fração de
  segundo (80 ms) pra absorver a variação da internet, e o movimento sai
  no ritmo certo, sem tremidas — ainda praticamente instantâneo. Vale no
  app e no Prisma Web.

### Correções

- ✅ Transmitindo a **janela da partida** de um jogo que tem cliente
  separado (o League of Legends), a live não pula mais sozinha pro
  cliente alguns segundos depois de começar — era isso que derrubava a
  transmissão. Escolhendo o cliente, a troca automática pra partida
  continua igual.

---

## 1.5.1 — gerada em 2026-10-19

> Atualização da 1.5.0, gerada a pedido do usuário. Notas no app, em
> `src/renderer/src/lib/releaseNotes.ts`.

### Correções

- ✅ O avatar em GIF agora fica animado de verdade. Na 1.5.0, o GIF
  enviado era salvo como foto parada (no app e no Prisma Web).

---

## 1.5.0 — gerada em 2026-10-19

> Gerada a pedido do usuário em 2026-10-19, com os itens abaixo ainda
> ✅. Notas no app, em `src/renderer/src/lib/releaseNotes.ts`.
>
> ⭐ **Destaque da versão: agora dá para usar um GIF como avatar!**
> Envie um GIF animado pela janela de Perfil e ele aparece se mexendo em
> todo lugar do Prisma — no app e no Prisma Web.
>
> (Pedido do usuário, 2026-10-19: a novidade do GIF é anunciada AQUI, e
> não num card dentro do Perfil. Na hora de publicar, ela vira o
> `summary` da versão no `releaseNotes.ts` e o primeiro item de
> Novidades.)

### Novidades

- ✅ ⭐ Seu avatar agora pode ser um **GIF animado** — envie um pela
  janela de Perfil e ele aparece se mexendo em todo lugar do Prisma, no
  app e no Prisma Web.
- ✅ Nova janela de **Perfil**: clique no seu avatar e em "Ver perfil"
  para ver e editar sua foto e seu nome, com tudo explicado.
- ✅ Agora dá para **trocar a senha** pelo próprio app, direto na janela
  de Perfil: enviamos um código para o seu e-mail, você confirma e
  escolhe a senha nova — sem precisar sair da conta.

### Melhorias

- ✅ As miniaturas das janelas e das telas na hora de escolher o que
  transmitir ficaram mais nítidas.
- ✅ A lista de janelas não trava mais a rolagem quando se atualiza
  sozinha.
- ✅ Quem assiste agora também ouve o som de entrada ao entrar numa
  live, e o de saída ao sair dela.

### Correções

- ✅ Entrar no app com uma live já no ar não toca mais o som de "live
  nova". O som continua tocando quando alguém entra ao vivo depois.
- ✅ A lista de jogos reconhecidos voltou a ser atualizada ao abrir o
  app (falhava antes do login). Ela agora é baixada em segundo plano
  durante o carregamento, sem a tela de "Atualizando dependências".
- ✅ A tela principal já abre com a lista de lives atualizada, logo
  depois do login.
- ✅ Janelas que não estão abertas de verdade não aparecem mais na
  lista de janelas.
- ✅ Depois que quem transmite atualizava a live (trocando a fonte, a
  resolução ou o FPS), quem estava assistindo podia ficar sem ouvir o
  som. Corrigido.

---

## 1.4.1 — ✅ gerada em 2026-10-17

> Liberada pelo usuário pra publicar em 2026-10-17. Notas no app, em `src/renderer/src/lib/releaseNotes.ts`.

### Correções

- ✅ Transmitindo a tela inteira, a live podia congelar a cada segundo
  para quem estava assistindo. Corrigido.
- ✅ As opções de FPS voltaram a ser 30 e 60 em qualquer monitor (em
  monitores de 144 Hz apareciam 24 e 48).

---

## 1.4.0 — ✅ publicada em 2026-10-16

> Testada pelo usuário em 2026-10-16. Notas no app, em `src/renderer/src/lib/releaseNotes.ts`.
>
> O início instantâneo da live e o dialog novo de escolher a fonte
> entraram nesta mesma versão, antes de ela subir (pedido do usuário),
> descritos de forma genérica nos dois itens sobre iniciar a live.

### Melhorias

- ✅ Lives mais estáveis: revisamos todo o caminho da transmissão, de
  quem transmite até quem assiste, para reduzir travamentos e engasgos —
  inclusive com várias lives no ar ao mesmo tempo.
- ✅ Menos atraso entre o que acontece na sua tela e o que os
  espectadores veem, deixando a live mais próxima do tempo real.
- ✅ O FPS da transmissão agora acompanha o ritmo do jogo e do seu
  monitor, para uma imagem mais lisa e sem tremidas.
- ✅ Mudamos a forma de iniciar uma live: ficou mais simples e muito mais
  rápido entrar no ar.
- ✅ A tela de escolher o que transmitir ganhou um layout e um design
  novos.
- ✅ A lista de janelas e telas abre mais rápido e se atualiza sozinha —
  abriu um jogo ou um programa, ele já aparece para ser escolhido.
- ✅ O som da live ficou mais resistente a oscilações de internet, com
  menos cortes para quem está assistindo.
- ✅ As estatísticas da live agora abrem com um clique e ficam visíveis
  enquanto você precisar, com mais informações sobre a qualidade da
  transmissão.
- ✅ Demos um trato no visual do aplicativo: telas, ícones, botões e
  detalhes de acabamento ficaram mais bonitos e mais consistentes entre
  si.
- ✅ Melhorias gerais de desempenho e estabilidade, para o app responder
  mais rápido no dia a dia.

### Correções

- ✅ A lista de transmissão não mostra mais janelas duplicadas nem
  janelas internas do Windows que não deveriam estar lá.
- ✅ Corrigidos pequenos detalhes de visual que apareciam fora do padrão
  em algumas telas.

---

## 1.3.0 — ✅ publicada em 2026-10-01

> Testada pela build 1.2.1. Notas no app, em `src/renderer/src/lib/releaseNotes.ts`.

### Novidades

- ✅ **Esqueceu a senha?** Agora dá pra recuperar sozinho: na tela de
  login, clique em "Esqueci minha senha" e um código de 6 dígitos chega
  no e-mail da conta. Ele vale por 15 minutos. Ao trocar a senha, todos
  os aparelhos conectados naquela conta são desconectados — inclusive o
  de quem tivesse entrado nela sem você saber.
- ✅ Agora dá pra assistir às lives pelo **navegador**, em
  **prisma-site.com.br/app** — no computador ou no celular, sem instalar
  nada. É o mesmo Prisma, com as mesmas lives, o mesmo chat e a mesma
  lista de usuários; só não dá pra transmitir por lá.

### Correções

- ✅ Ao parar a sua transmissão com gente assistindo, o app não toca mais
  o som de "alguém saiu" antes do som de live encerrada. Esse som voltou
  a significar só o que ele diz: alguém escolheu sair da sua live.
- ✅ Ao parar a sua transmissão, a sala some de vez. Ela não volta mais
  pra lista alguns segundos depois, sem host, pra só então desaparecer.
- ✅ Quem estava assistindo é desconectado na hora em que a live acaba,
  em vez de ficar preso numa sala que não existe mais.
- ✅ Transmissões que ficavam "penduradas" na lista, sem ninguém
  transmitindo nelas, são removidas sozinhas.
- ✅ Uma live não aparece mais na lista sem foto e sem nome ("Live de
  ???"), ganhando essas informações dois ou três segundos depois. Ela só
  entra na lista quando a transmissão está de fato no ar — e aí já
  aparece completa.
- ✅ O tempo de duração da live passa a contar de quando a transmissão
  entra no ar, e não de quando você clica em iniciar. Antes ele já
  começava alguns segundos adiantado.
- ✅ Uma transmissão **privada** continua privada ao trocar a fonte no
  meio dela. Em algumas trocas ela voltava pública, e passava a aparecer
  na lista de todo mundo sem nenhum aviso.
- ✅ Trocar a fonte no meio da live também não reinicia mais o tempo de
  duração dela.
- ✅ O botão do chat em destaque (mensagem nova) não perde mais o destaque
  quando o cursor passa por cima dele.
- ✅ Assistindo a várias lives num monitor EM PÉ, elas não são mais
  cortadas em cima e embaixo: a partir de agora as lives encolhem juntas
  até caberem todas na área de exibição.

### Melhorias

- ✅ Só quem iniciou uma transmissão pode encerrá-la.
- ✅ Na lista de usuários, cada pessoa tem um menu próprio: passe o mouse
  sobre ela e clique na setinha. É de lá que saem "Fixar/Desfixar" e
  "Convidar para a live", que antes eram dois botões soltos.
- ✅ Ficou mais fácil identificar cada um na lista: quem você fixou se
  destaca no tile, e quem já está assistindo a sua live aparece marcado.
  Quando não dá pra convidar alguém, o menu diz o motivo.
- ✅ Convidar ficou mais simples: a opção é sempre a mesma e pode ser
  clicada quantas vezes você quiser. A regra continua — enquanto a pessoa
  não responder, um novo clique não manda outro convite nem mexe no tempo
  que ela tem pra responder.
- ✅ As informações da sua transmissão foram reunidas no rodapé: quem está
  assistindo agora fica ali, ao lado dos dados da live, e enquanto ela
  sobe o rodapé avisa que está iniciando. O selo da sua live virou "LIVE"
  em vermelho — o verde continua marcando as lives dos outros.
- ✅ Detalhes de leitura: nomes compridos de jogo ou de janela deslizam em
  vez de terminar em reticências, e a aba do chat de uma sala acende em
  laranja quando chega mensagem nova.
- ✅ Transmitindo uma JANELA, o jogo ou programa já vai junto desde o
  primeiro instante. Transmitindo um MONITOR inteiro, aparece primeiro o
  nome da tela e, alguns segundos depois, o jogo que for detectado.
- ✅ O volume com que você assiste fica guardado: mexeu no volume (ou
  deixou no mudo), a próxima live que você entrar já começa assim.
  Assistindo a várias ao mesmo tempo, mudar o volume de uma continua sem
  mexer no volume das outras.
- ✅ Os botões de controle da sua live, no rodapé, agora dizem para que
  servem: parando o mouse em cima aparece "Preview", "Definições" ou
  "Parar transmissão".
- ✅ O áudio da sua transmissão vai com o dobro de qualidade e sempre em
  estéreo. Antes ele saía abafado, e em algumas máquinas chegava mono pra
  quem assistia.

---

## 1.2.0 — ✅ publicada em 2026-09-25

Notas já no app, em `src/renderer/src/lib/releaseNotes.ts`. Esta versão é
anterior a este arquivo e está aqui só como marco.
