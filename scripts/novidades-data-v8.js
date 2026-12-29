/* =========================================================================
   Patch notes da ficha. O primeiro da lista é o atual: quem ainda não leu vê
   o Pory na aba Pokémon; depois de lido, fica só na aba Novidades da Enciclopédia.
   A cada atualização: some itens ao patch do dia ou crie um novo no começo.
   Item: [tipo, título, texto, ir?]  tipo: novo | melhor | regra | certo
   ir: página ("page2"), "dominios", "novidades" ou registro da Enciclopédia ("r:rule-04")
   quieto:true no patch: fica só na Enciclopédia, sem o aviso do Pory.
   Não citar regiões e personagens que os jogadores ainda não conhecem.
   ========================================================================= */
(root=>{
  const P=[
    {id:"2026/4.0",quieto:true,data:"27/12/2026",nome:"Pomar e companheiros",itens:[
      ["novo","Redistribuir pontos","Na aba Status, em Distribuição, dá para mover os pontos de um atributo para outro. Cada mudança fica registrada ali e no Diário, com data, motivo e opção de desfazer."],
      ["melhor","Site mais rápido","Abrir o Chalé, trocar de aba, abrir a Mochila e mudar o tema ficou bem mais leve. A abertura baixa menos da metade das imagens."],
      ["certo","Imagem sumindo ao clicar","As imagens que já abriram ficam na memória e não são pedidas de novo a cada clique ou animação."],
      ["novo","Roda das Natures","Toque em quem sobe e em quem desce, ou arraste de um para o outro. A prévia mostra o que muda antes de trocar, e há três sugestões para cada Pokémon."],
      ["novo","Cinco jeitos de ver os status","Radar, Distribuição, Torres, Crescimento e Dados. Dá para ver de onde vem cada ponto, prever os próximos níveis e comparar com alguém da equipe."],
      ["novo","Status depois de evoluir","Na aba Distribuição, toque na evolução para ver os novos valores com os seus pontos mantidos."],
      ["certo","Tabela de Natures espremida","Ela encolhia quando o Pokémon ainda não tinha Nature."],
      ["certo","Sprites que não abriam","As imagens de Pokémon e itens voltaram no PC, no Chalé e na Exploração. Agora ficam guardadas no aparelho e abrem mais rápido."],
      ["novo","Arkadora, a cidade vizinha","Siga a estrada a oeste do Sítio, acima do celeiro. Tem praça, prefeitura, fazendas, lavouras, açude e pastos de Tauros, Miltank, Mareep e Ponyta."],
      ["novo","Cinco lojas em Arkadora","Armazém, Quitanda, Leiteria, Selaria e Antiquário vendem e compram coisas diferentes. O estoque renova todo dia."],
      ["novo","Missões dos moradores","Fale com quem tem um sinal em cima da cabeça. São 16 missões, e o mural da praça traz três recados novos por dia."],
      ["novo","Estima da cidade","Missões e recados aumentam a sua estima em Arkadora. Ela dá até 15% de desconto nas lojas."],
      ["novo","Chocadora de Ovos","Máquina do Laboratório por ₽ 150.000, em vaquinha. Cada treinador choca até 3 ovos de uma vez sem andar: 1 hora a cada 10 passos que faltam."],
      ["novo","Bolsa de Ovo","Na Loja, por ₽ 30.000. Com ela na Mochila, cada passo vale por dois para todos os seus ovos, em qualquer clima."],
      ["regra","Ovos sentem o clima","Na chuva, na neve e na areia o ovo esfria e cada passo vale metade. Com a Bolsa de Ovo isso não acontece."],
      ["melhor","Cercas que se ligam","Cantos, pontas e cruzamentos agora se encaixam, em todas as cercas e muretas do Sítio e no resto do mundo."],
      ["regra","Passos dos ovos","Ovos, creche e amizade só contam passos em lugares novos, ao ar livre ou em cavernas. Dentro de prédios e ir e voltar no mesmo lugar não conta."],
      ["novo","Categorias dos golpes","Contato, soco, corte, mordida, som, pulso, vento, dança, bola e pó aparecem em cada golpe e podem ser marcadas ao criar ou editar um."],
      ["regra","Contato de verdade","Earthquake, Rock Slide e outros golpes físicos que não encostam deixam de ativar Rough Skin e afins. Draining Kiss e Grass Knot agora encostam."],
      ["certo","Aggressive Cuteness","Passa por toda imunidade dada por Ability, inclusive de status, e o botão do golpe e os dados da ficha já mostram o dano sem a resistência."],
      ["certo","Mold Breaker completo","Quem ignora Abilities agora também passa por Immunity, Limber, Clear Body, Inner Focus e Sturdy."],
      ["melhor","Leitor entende trocas","\"Recebe Burn, mas recebe +2 Estágios de Atk\" e \"aumenta em 2 dados de dano\" valem na luta, com qualquer condição e atributo."],
      ["certo","Skordragon imune de verdade","Dragon Shell agora barra Poison, Toxic e Leech Seed. O Leech Seed também não pega mais em Venoskor."],
      ["melhor","Tyrant Stinger é Dragon","O golpe exclusivo do Skordragon mudou de Poison para Dragon e ganha STAB."],
      ["melhor","Leitor do GM entende frases complexas","\"Torna todo dano em neutro\", \"não possui fraquezas\", \"a cada 3 turnos\", \"para cada aliado derrotado\" e muito mais agora valem na luta."],
      ["melhor","Tempos por tipo de produção","O tempo jogado fica em cima e cada produção no seu grupo: Plantações, Rancho, Coletas, Cozinha, Creche, Apricorn, Laboratório e Academia."],
      ["melhor","Menus do Chalé redesenhados","Cada lugar tem a sua placa, o seu ícone e a sua cor, com os itens em slots. Vale também para as janelas do Sítio."],
      ["melhor","Arte nova do Skordragon","A imagem do Skordragon foi trocada na Pokédex, na ficha e nas batalhas."],
      ["novo","Tyrant Stinger","Golpe exclusivo de Skordragon: Dragon, físico, 100 de Power e 70% de Accuracy. Causa Toxic; se o alvo já tem Toxic, o dano dele soma no golpe."],
      ["certo","Wish voltou a curar","Em dupla, a cura vem no fim do turno seguinte e para quem fez o pedido. Se ele sair com U-turn, Volt Switch ou Baton Pass, cura quem entrar no lugar."],
      ["certo","Textos de golpes dos fakemons","Golpes que apareciam meio em inglês nas fichas de fakemon agora vêm com a descrição certa em português."],
      ["novo","Forma verdadeira das insígnias","As 18 insígnias têm uma segunda forma, animada com o próprio elemento. Ela desperta para quem vence o Líder no Implacável."],
      ["novo","Animações da Sundella","Sweet Contempt e Sweet Escape agora têm animação própria, desenhada quadro a quadro em pixel art."],
      ["novo","Docitta, Glacitta e Sundella","Linha nova na Pokédex. Sundella entra e sai quando quiser, enfraquece o inimigo com Sweet Contempt e fortalece quem vier depois."],
      ["novo","Linha do Superbeon","Fonkub evolui para Katwer no Lv. 12, e Katwer evolui para Superbeon no Lv. 22."],
      ["novo","Linha do Laperion e Life Vest","Shellap evolui para Lapisle, que evolui para Laperion. Charcadet vira Vaporage ao subir de nível na Rain segurando um Life Vest."],
      ["novo","Time novo do Sunny","O Líder de Nerona ganhou Laperion, Superbeon e Vaporage, com Abilities próprias, e um Greninja que Mega Evolui."],
      ["novo","Time novo da Sylvana","A Líder de Sylphora agora luta com cinco Pokémon só dela, cada um com golpe e Ability próprios. No Implacável eles também vêm."],
      ["novo","Ginásio de Altamuralha","O castelo virou uma catedral-arena, com areia, vitrais e plateia. O Líder Sebastian, do tipo Rock, está lá."],
      ["certo","Fakemons no Fly","Fly, Surf, Extreme Speed e Teleport agora mostram o fakemon certo, e os amigos também veem."],
      ["novo","Ginásio de Nerona","O Líder Sunny, do tipo Water, espera dentro da Grande Concha, onde o mar entra. Também tem o modo Implacável."],
      ["novo","Ginásio de Sylphora","A Líder Sylvana, do tipo Grass, espera no alto da Árvore. Suba pelo elevador de cipó, ao lado do palácio."],
      ["novo","Modo Implacável","Venceu a Sylvana? Ela volta com seis Pokémon do Lv. 65 ao 100, conforme a sua Equipe."],
      ["melhor","Painel de golpes","Golpes, extras, itens e equipe organizados. Passe o mouse (ou segure o dedo) para ler o golpe e ver a mira no alvo. Teclas 1 a 9 atacam."],
      ["melhor","Encontros no Explorar","Cena nova: tipos, fraquezas, raridade e chance da Poké Ball na tela. Escolha quem começa a batalha e toque no Pokémon para ele reagir."],
      ["novo","Abertura das batalhas","Cena nova em pixel art: os treinadores se encaram e, na hora do VS, aperte sem parar para empurrar o rival. Não muda nada na luta."],
      ["certo","Rival invisível na abertura","Em batalhas entre amigos, cada um só via o próprio treinador. Agora os dois aparecem, com ou sem arte de batalha."],
      ["melhor","Corredor dos quartos","O segundo andar do Chalé tem tapete novo com medalhões, papel de parede, piso trabalhado e um capacho na cor de cada quarto."],
      ["melhor","Companheiro com mais espaço","O Pokémon que segue você no mapa anda um pouco mais atrás, sem grudar no treinador."],
      ["certo","Pokémon andando de costas","Raikirin e outros fakemons que andavam de costas agora olham para onde vão."],
      ["melhor","Árvores de Apricorn","Cada cor tem sua árvore. Ela floresce, dá fruto verde e amadurece; na colheita, os frutos caem no chão e vêm até você."],
      ["melhor","Pokémon com movimento de verdade","No mapa, cada um anda conforme o corpo: pisa, galopa, rasteja, quica, nada ou voa. O tamanho segue a altura da espécie."],
      ["novo","Brincar com os Pokémon do Chalé","Fale com um deles para fazer carinho, dar fruta, jogar bola, ver um truque do tipo dele ou chamar para passear."],
      ["novo","Eles têm vida própria","Dormem à noite, brincam entre si, cheiram flores, olham você trabalhar e vêm correndo dar oi para o dono."],
      ["regra","Felicidade no Chalé","Uma vez por dia para cada Pokémon seu: carinho +1, bola +1 e fruta +1, ou +2 se for o sabor que a Nature dele prefere."]
    ]},
    {id:"2026/3.9",quieto:true,data:"27/12/2026",nome:"Ferramentas do Chalé",itens:[
      ["melhor","Ferramentas com animação própria","Machado, picareta, enxada, pá, foice, martelo, regador e sementes têm 8 quadros cada, para todos os personagens e roupas."],
      ["melhor","O golpe acerta na hora certa","A árvore treme, a pedra racha e a terra vira no mesmo instante em que a ferramenta encosta."]
    ]},
    {id:"2026/3.8",quieto:true,data:"27/12/2026",nome:"Música",itens:[
      ["novo","Músicas de batalha","Pokémon selvagem, treinador, líder, raid e chefe têm música própria."],
      ["novo","Tema de cada jogador","Adson, Faye, Juniper, Kiichi, Owen e Virgil têm um tema. Ele toca quando você luta contra outro jogador e no botão Tema do Trainer Card."],
      ["novo","Som no mapa e no Chalé","Rotas, casas, cavernas e o Chalé também têm música. No quarto, vale a música que você escolheu lá."],
      ["novo","Painel de som","A nota no topo da ficha, no mapa e na batalha abre o volume, os botões de desligar e a lista de todas as músicas."],
      ["melhor","Estátuas do Coliseu","O leão saiu. Um novo guardião de mármore ocupa a entrada, a arena e o cenário de batalha."]
    ]},
    {id:"2026/3.7",quieto:true,data:"26/12/2026",nome:"Grease Kick e Z-Move",itens:[
      ["certo","Botão do Z-Move","Com um cristal equipado, ele aparece dentro do quadradinho e não tapa mais o nome."],
      ["certo","Grease Kick no valor certo","O bônus só entra quando o golpe acerta antes do alvo agir: +1 dado, ou +2 em Swagger Mode. Desde cedo ele somava +3 sempre."],
      ["melhor","Arte do Kabuto e do Kabutops","Os desenhos estão mais nítidos e sem a borda branca, no Pokédex GM e na ficha."],
      ["melhor","Cinturão fora da cabeça","O campeão do torneio não anda mais com o cinturão em cima da cabeça. Ele continua no painel do torneio."]
    ]},
    {id:"2026/3.6",quieto:true,data:"26/12/2026",nome:"Treinadores em batalha",itens:[
      ["novo","Sprites de batalha","Juniper, Adson, Faye, Owen, Virgil e Kiichi aparecem de costas na abertura da luta, e de frente para o rival."]
    ]},
    {id:"2026/3.5",quieto:true,data:"26/12/2026",nome:"Abilities escritas à mão",itens:[
      ["novo","O texto manda na luta","Abilities e golpes criados pelo Mestre são lidos frase por frase. O que a frase diz (gatilho, chance, clima, HP, tipo do golpe) é o que acontece na batalha."],
      ["novo","Simulador no Pokédex GM","O Mestre testa um Fakemon na batalha de verdade antes de publicar, sem mexer na ficha de ninguém."],
      ["certo","Três Abilities de fakemons","Relentless Storm, Ghostly Waylay e Romantic Tide agora fazem na luta o que o texto promete."],
      ["regra","Condição que o site não entende","Se a frase tem um “se” ou “quando” que o site não reconhece, o efeito não vale. Antes ele podia valer sempre."]
    ]},
    {id:"2026/3.4",quieto:true,data:"26/12/2026",nome:"Tudo funcionando",itens:[
      ["certo","Safeguard e golpes de status","Safeguard, Mist, Gravity, Transform, Skill Swap, Attract, Magic Coat, Stockpile e mais de 100 golpes que não faziam nada agora fazem o que o texto diz."],
      ["certo","Golpes com regra própria","Low Kick por peso, Hex, Facade, Body Press, Future Sight, Wrap, Outrage, Pursuit, High Jump Kick e muitos outros seguem a própria regra."],
      ["certo","Abilities","Mais de 300 Abilities foram revistas: Disguise, Trace, Regenerator, Magic Bounce, Imposter, Truant, Multiscale, as dos fakemons da mesa e outras."],
      ["certo","Efeitos em dobro","Static, Flame Body, Poison Point e Speed Boost valiam duas vezes na luta. Agora valem uma."],
      ["novo","Selos na batalha","O campo mostra Safeguard, Gravity e outros efeitos com os turnos que faltam. O Pokémon mostra se está preso, com sal ou sem cura."],
      ["melhor","Rivais mais espertos","O computador sabe quando esses golpes valem a pena e quando iam falhar."]]},
    {id:"2026/3.3",quieto:true,data:"25/12/2026",nome:"De Zero a Hero",itens:[
      ["certo","Zero to Hero","Palafin que sai de campo volta na Hero Form e fica nela até o fim da batalha, com +1 de Speed e +1 dado no primeiro golpe de dano."],
      ["melhor","Transformação quadro a quadro","São 36 quadros em pixel art: a poça se abre, as fitas d'água sobem, o tornado engole Palafin e estoura."],
      ["novo","Hero Form na ficha","O botão ✦ na ficha de Palafin troca a arte e os atributos, para usar na mesa."]]},
    {id:"2026/3.2",quieto:true,data:"25/12/2026",nome:"Galope no céu",itens:[
      ["novo","Sky Gallop","Golpe físico de Raikirin, Electric e Flying ao mesmo tempo: a fraqueza conta os dois tipos e cada um dá o próprio STAB. 20% de chance de Paralysis."],
      ["certo","Aerilate","Golpes Normal viram Flying, com STAB e +20% de Power, também na ficha. O 1º alvo do turno perde 1 de Precisão por 3 rodadas."],
      ["certo","Defiant, Abyssal Reef e Aegis Sovereign","As três Abilities agora fazem na luta o que o texto diz."],
      ["certo","Mais de uma Mega na luta","Pokémon com Megas da mesa e oficiais agora escolhem qualquer uma delas no turno, mesmo se uma já estiver ligada na ficha."],
      ["melhor","Animações novas","Raikirin entra com raios e penas, o Sky Gallop deixa marcas de casco no ar e a Aerilate ficou azul de céu."]]},
    {id:"2026/3.1",quieto:true,data:"25/12/2026",nome:"Kleavor afiado",itens:[
      ["certo","Stone Axe e Ceaseless Edge","Stone Axe deixa Stealth Rock e Ceaseless Edge deixa Spikes depois do acerto. O texto dos golpes na ficha também foi arrumado."],
      ["certo","Mega Kleavor","Scorching Rocks vale na luta: perigos no máximo, que ninguém retira, e +50% de Power em golpes Rock."],
      ["certo","Abilities que aumentam Power","Sharpness, Strong Jaw, Punk Rock, Steelworker, Dragon's Maw, Transistor e parecidas agora somam na luta e na conta da ficha."],
      ["certo","Chance maior de crítico","Slash, Stone Edge e os outros golpes com esse texto ganham +5 de margem de crítico na luta."],
      ["certo","Rapid Spin","Subia Speed duas vezes por uso. Agora sobe 1 estágio."]]},
    {id:"2026/3.0",quieto:true,data:"25/12/2026",nome:"Torneio de Dupla",itens:[
      ["novo","Torneio em Dupla","Cada treinador luta com dois ao mesmo tempo. Dá para abrir com 2 Pokémon, 4 ou o time todo, com bots, apostas e plateia."],
      ["novo","Golpes de dupla","Follow Me, Rage Powder, Spotlight, Helping Hand, Wide Guard e Quick Guard agora funcionam na luta."],
      ["regra","Golpes de cura têm limite","Por batalha: 100% da Vida, 1 uso. De 50% para cima, 3. Menos que isso, 5. Roubo de vida e cura passiva não têm limite."],
      ["regra","Domínio de gelo","A chance de Freeze não dobra mais e nunca passa de 40%."],
      ["regra","Domínio de grama","A cura por rodada e o roubo de vida em dobro valem para os dois lados. O banco só cura para o dono do Domínio."],
      ["melhor","Perigos de campo redesenhados","Stealth Rock, Spikes, Toxic Spikes e Sticky Web ganharam pixel art nova, com animação para chegar e para sumir."],
      ["certo","Toxic Spikes e Pokémon Poison","Quem é Poison absorve os espinhos ao entrar, mesmo com Heavy-Duty Boots, e eles somem do campo na hora."]]},
    {id:"2026/2.9",quieto:true,data:"25/12/2026",nome:"Bots no torneio",itens:[
      ["novo","Bots na chave do torneio","Quem abre o torneio completa a chave com bots de quatro dificuldades. Dá para jogar até sozinho, e a mesa assiste às lutas."],
      ["novo","Times do competitivo","Os bots Elite e Competitivo usam os Pokémon, itens e golpes mais usados do SV OU no Smogon, e pensam melhor na troca."],
      ["melhor","Apostas maiores","O limite sobe com a dificuldade: ₽ 2.000, 5.000, 10.000 e 25.000. Contra bot, dá para apostar em você mesmo."],
      ["regra","Knock Off em quem segura item","O Power dobra. Vale na luta, no botão do golpe e na conta de dano da ficha. Mega Stone e Z-Crystal não contam."],
      ["certo","Sticky Mud","O item de Elegoop e Tartusk não sai mais, e quem encosta fica Preso em Piche: não troca por 2 turnos e bate com 1 dado a menos."]]},
    {id:"2026/2.8",quieto:true,data:"25/12/2026",nome:"Luta ao vivo",itens:[
      ["novo","Último golpe em destaque","Embaixo do campo ficam o golpe, o dano, quanto da Vida ele tirou, se foi crítico e a conta dos dados."],
      ["melhor","Registro da luta refeito","Separado por turno e com a cor de cada lado. As abas Danos e Placar mostram cada golpe e quem mais bateu."],
      ["novo","Assistir lutas ficou completo","Quem assiste vê os dois times, troca de lado, torce por alguém e recebe o que já aconteceu ao chegar no meio."],
      ["novo","Reações em pixel art","São 10, saem do lado de quem mandou e somam quando repetem. Dá para esconder todas."],
      ["novo","Conversa durante a luta","Lutadores e plateia trocam mensagens curtas, que aparecem no campo e na aba Conversa."],
      ["certo","Assistir corridas não trava mais","No Abismo e no Sem Fim, quem assiste acompanha todos os andares, mesmo se a conexão cair, e pode ir direto para a próxima corrida."],
      ["certo","Kiln Shell e Forge Belly","As Abilities do Pupitar e do Larvitar de Elysium agora fazem na luta tudo o que o texto diz."]]},
    {id:"2026/2.7",quieto:true,data:"25/12/2026",nome:"Mais leve e PPg certo",itens:[
      ["novo","Dado de acerto na luta","O d100 rola em pixel art no canto do alvo antes do golpe, com a precisão na régua. Vale também na ficha."],
      ["certo","Travadas com texto na tela","Conversas e avisos derrubavam os quadros por segundo no mapa, no Sítio e na ficha. Agora aparecem sem pesar."],
      ["melhor","Mapa mais liso","A ficha descansa enquanto o mapa está aberto, e achar um item não dá mais tranco."],
      ["melhor","Site abre mais rápido","Menos trabalho ao abrir, e as visitas seguintes baixam só o que mudou."],
      ["certo","Custo de PPg por nível","O custo mudava depois que a página carregava. Agora fica no valor certo da espécie."],
      ["certo","Tinted Lens","A calculadora da ficha e o botão do golpe na Arena agora ignoram a resistência, e a luta avisa quando ela age."],
      ["certo","Exp. Share com reserva cheia","Quem segura Exp. Share recebe a parte dele mesmo se quem lutou já está com 15 PPg."],
      ["melhor","Luta sem PPg explica o motivo","Na Aventura, a tela diz quando o rival está 10 ou mais níveis abaixo ou a reserva está cheia."]]},
    {id:"2026/2.6",quieto:true,data:"25/12/2026",nome:"PC em 8 bits",itens:[
      ["melhor","PC de Pokémon em pixel art","Molduras, letras, ícones e barras de HP agora seguem o estilo da ficha, na gaveta, em tela cheia e no celular."],
      ["certo","Pokémon travado no modo Pokédex","A animação do visor mostrava uns 4 quadros por segundo. Agora ela é contínua."],
      ["certo","Sítio no celular","A barra de ferramentas cabe em qualquer tela, e os botões de andar, A e B agora são em pixel art."],
      ["certo","Desafio Sem Fim travado no prêmio","Com o time inteiro cheio e o treino no máximo, não dava para seguir. Agora sempre dá para subir sem prêmio."],
      ["certo","Sítio e Aventura com a tela deitada","O menu virou uma linha fina só com ícones, e as ferramentas ficam entre os botões de toque. Sobra mais mapa."],
      ["novo","O Mestre pode ajustar a sua ficha","O que ele mudar chega sozinho na sua ficha, com um aviso. O que você fez ao mesmo tempo continua."],
      ["novo","Mestre: demolir plantações","Com a Pá no Sítio, o Mestre tira plantas de 1 em 1, em 3 × 3 ou o canteiro todo, que pede confirmação."]]},
    {id:"2026/2.5",quieto:true,data:"25/12/2026",nome:"Chalé no celular",itens:[
      ["certo","Entrada no Chalé","O botão da Mesa abria a janela atrás da Aventura e parecia não funcionar. Agora ela abre na frente e, depois de entrar, você cai direto no Chalé."],
      ["certo","Internet lenta","O Chalé espera mais antes de desistir. Se a conexão cair, aparece o botão Tentar de novo."],
      ["melhor","Painéis do Chalé no celular","Usam a tela quase inteira, e os 14 lugares aparecem de uma vez, sem rolar para o lado. Também funcionam com a tela deitada."],
      ["certo","Treinador escondido","Na porta da sala, os botões de toque não cobrem mais o seu personagem."]]},
    {id:"2026/2.4",data:"25/12/2026",nome:"Arena no celular",itens:[
      ["melhor","Batalhas da Aventura no celular","As placas ficaram finas e não cobrem mais nenhum Pokémon. O campo e os golpes cabem juntos na tela."],
      ["melhor","Golpes mais fáceis de ler","Cada botão mostra o tipo, a categoria, os dados e a precisão. Os dados ficam verdes contra fraqueza e vermelhos contra resistência."],
      ["melhor","Esquiva, Evasão e Mochila","Ícones novos em pixel art e botões do mesmo tamanho. A equipe para trocar ocupa só duas fileiras."]]},
    {id:"2026/2.3",data:"25/12/2026",nome:"Batalha na palma da mão",itens:[
      ["melhor","Batalha no celular","O Pokémon aparece inteiro, com nome, tipos e HP numa placa só. Tera, Z-Move e Mega ficam numa fileira, e os golpes em duas colunas.","page2"],
      ["melhor","Barras do celular","Em cima, seis botões do mesmo tamanho com nome. Embaixo, as cinco páginas da ficha. A importação por texto agora fica em Mais."],
      ["regra","Power acima de 120","Cada 20 de Power vale 1 dado de dano, sem limite. De 121 a 140 são 7 dados, de 141 a 160 são 8, e assim por diante.","r:rule-04"],
      ["regra","Atributo acima de 175","Attack e Sp.Atk somam dano fixo: 5, 10, 15 ou 20. Defense e Sp.Def tiram o mesmo valor do dano recebido, até metade do golpe.","r:rule-05"],
      ["regra","Pixilate","Golpes Normal viram Fairy, com STAB e +30% de Power, também na lista de golpes e na calculadora da ficha. As animações ficam rosa.","a:Pixilate"],
      ["novo","Patch notes com o Pory","O Pory avisa quando a ficha muda. Depois de lidas, as novidades ficam guardadas na Enciclopédia.","novidades"]]},
    {id:"2026/2.2",data:"25/12/2026",nome:"Domínios e Concursos",itens:[
      ["novo","Os 18 Domínios","Cada tipo tem o seu Domínio, com cenário animado que cobre o campo na Arena. Dá para ver todos na Enciclopédia.","dominios"],
      ["novo","Enciclopédia nova","Abas para Abilities, Domínios, Moves e Regras, com demonstração dos golpes, favoritos e o desafio Que Ability é essa?","page4"],
      ["melhor","Modo Pokédex","Aparelho refeito em pixel art, com busca de Pokémon, evolução e calculadora de tipos."],
      ["novo","Concursos Pokémon","Apresentações no Teatro de Helikon."],
      ["novo","Quadra do sítio","Campo de terra batida para lutar no Chalé, com torneio, chaves, apostas e cinturão da temporada."],
      ["novo","Presentes de Natal","A árvore do Chalé guarda presentes para o grupo."],
      ["melhor","Cozinha e quartos","Cozinha refeita e 46 móveis novos para decorar."],
      ["novo","Missões do Mestre","O Mestre pode criar missões para o grupo na Aventura."],
      ["certo","Arte própria nas batalhas","As imagens dos Fakemon voltam a aparecer nas batalhas em dupla, nas Megas e nas raids."],
      ["melhor","Estojo de insígnias","Estojo em pixel art, e o cartão do desafiante mostra as insígnias certas.","pageTrainer"]]},
    {id:"2026/2.1",data:"24/12/2026",nome:"Coliseu e viagens",itens:[
      ["novo","Coliseu de Helikon","Desafiantes com cartão de treinador antes de cada batalha."],
      ["novo","Bicicleta, patins e viagem rápida","Dá para andar mais rápido e viajar pelo mapa com Fly, Extreme Speed e Teleport."],
      ["melhor","Decoração do sítio","73 peças ao ar livre, árvores e caminhos novos, piscinas para nadar e roupas de banho."],
      ["novo","Laboratório","Construção nova no sítio, com quatro níveis."],
      ["melhor","Pory","Dezesseis animações, painel no visor do aparelho e botão na barra do mapa."],
      ["regra","Pesca","Cada pescaria gasta 4 de Vida, na Aventura e no Chalé, e rende menos."],
      ["certo","Abilities na Arena","Wonder Guard, Toxic Aura, Sand Core, Pressure Reef e Battle Armor funcionam nas batalhas."],
      ["certo","Batalhas travadas","A luta e o andar não ficam mais esperando para sempre."]]},
    {id:"2026/2.0",data:"23/12/2026",nome:"Um mundo para andar",itens:[
      ["novo","Exploração a pé","A Exploração virou um mundo para andar, com cidades, casas e moradores."],
      ["novo","Surf, Dive e pesca","Dá para atravessar a água, mergulhar em lugares submersos e pescar."],
      ["novo","Grande Concha","O Ginásio de Água fica no mar de Nerona."],
      ["novo","Sítio do Chalé","Um terreno grande para o grupo limpar, plantar, regar e construir junto."],
      ["novo","Raids em grupo","O grupo luta junto contra chefes com mais Vida e couraça."],
      ["novo","Pory","O assistente abre o PC, cura a equipe e compra seus itens no meio da exploração."],
      ["novo","Academia","Treino de golpes e Abilities com o tempo, e telão para TMs."],
      ["melhor","PC de Pokémon","Arrastar entre caixas, papel de parede, busca e tela cheia."],
      ["melhor","Captura","Minigame de mira, com cena nova."],
      ["melhor","Desafio Sem Fim","Batalha contínua, com prêmio a cada 3 andares."]]},
    {id:"2026/1.3",data:"22/12/2026",nome:"Mochila e poderes",itens:[
      ["melhor","Mochila de lona","Bolsos com zíper, espaços e itens que você arrasta para a equipe."],
      ["melhor","Tera, Z-Move e Mega","Cenas novas em pixel art, na ficha e na Arena. A Tera pode ficar fixa para as partidas."],
      ["melhor","Aba Tipos","Ataque e defesa num campo só, com a Ability na conta e quem da equipe segura cada tipo."],
      ["novo","Modelos de Trainer Card","Oito modelos para personalizar.","pageTrainer"],
      ["melhor","Arquivo","Uma pasta por Pokémon, com Treinos, TMs, Abilities e Anotações.","page3"],
      ["novo","Modo Leve","Corta animações pesadas. Liga na Central ou em Personalizar."]]},
    {id:"2026/1.2",data:"17/12/2026",nome:"Ficha de cara nova",itens:[
      ["melhor","Aba Pokémon","Info, Status, Golpes e Habilidade e Tipos refeitos e mais interativos.","page1"],
      ["novo","Primeiros Domínios","Os primeiros Domínios chegaram à Arena, com efeitos próprios."],
      ["novo","Mega Stone universal","Libera a Mega de qualquer Pokémon."],
      ["novo","Golpes em pixel art","Animação por tipo na Arena, junto com clima e terrenos animados."],
      ["novo","Estojo das 18 insígnias","Cada insígnia guarda a equipe que venceu.","pageTrainer"],
      ["regra","Contrary e Simple","Contrary inverte as mudanças de estágio, e Simple dobra."]]},
    {id:"2026/1.1",data:"07 a 14/12/2026",nome:"O Chalé do grupo",itens:[
      ["novo","Chalé","A casa do grupo, com fazenda, quartos e todos os jogadores ao vivo."],
      ["novo","Mesa na nuvem","As fichas do grupo ficam ligadas à mesa do Mestre, com backup."],
      ["novo","Nível do Treinador","De 1 a 20, com perícias, talentos e atributos.","pageTrainer"],
      ["novo","Comandos do Treinador","O treinador gasta Vida e Esforço para ajudar na batalha.","page2"],
      ["melhor","Cenários de batalha","Treze ambientes refeitos em pixel art."],
      ["regra","Condições","Burn, Poison, Toxic, Deep Burn, Confusão e Exausto causam mais dano."]]},
    {id:"2026/1.0",data:"27/11 a 06/12/2026",nome:"Primeiros registros",itens:[
      ["novo","Batalhas em dupla","Dois Pokémon em campo de cada lado."],
      ["novo","Escolha de evolução","Você escolhe o caminho e pode evoluir antes do nível quando a história pede."],
      ["melhor","Mochila","Cada item numa entrada só, e uma aba com o que saiu."],
      ["regra","Efetividade ×4 e ×¼","Pesam o dobro de ×2 e ×½."],
      ["regra","Bônus que escalam","Efeitos que crescem com atributo ou estágio param em +3."],
      ["certo","Golpes na Arena","King's Shield volta a proteger, e Swords Dance não faz mais o próprio Pokémon dormir."]]}
  ];
  if(typeof module!=="undefined"&&module.exports)module.exports=P;else root.HH_PATCHES=P;
})(typeof window!=="undefined"?window:globalThis);
