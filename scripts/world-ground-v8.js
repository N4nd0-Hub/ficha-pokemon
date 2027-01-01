/* ============================================================
   V8 — Mundo: o chão. Recebe um mapa em casas de 24×24 (material, altura,
   escadas) e devolve os pixels de um pedaço. As bordas entre materiais são
   orgânicas, os desníveis viram paredões e a mesma conta serve para a colisão.
   Sem DOM: também roda no Node (testes e prévias).
   ============================================================ */
(function(root){
  "use strict";
  const T=24,FH=48,TS=192;
  const MAT={void:0,water:1,ice:2,dirt:3,sand:4,pave:5,grass:6,snow:7,cave:8,wood:9,slab:10,carpet:11,bridge:12,rocktop:13,frost:14,tile:15,meadow:16,cloud:17,lava:18,neon:19};
  /* prioridade: quem é maior cobre a borda do menor; hard = borda reta */
  const INFO=[{pr:0,hard:1},{pr:1,wet:1},{pr:2},{pr:4},{pr:3},{pr:5},{pr:8},{pr:9},{pr:3},{pr:6,hard:1},{pr:6,hard:1},{pr:7,hard:1},{pr:6,hard:1},{pr:8},{pr:4},{pr:6,hard:1},{pr:8},{pr:9},{pr:1,wet:1},{pr:6,hard:1}];

  /* ---------- paletas: do claro para o escuro ---------- */
  const PAL={
    grass:["#b4d468","#84b852","#639c4a","#437c48","#2f5c48"],
    meadow:["#ccd870","#9cc05a","#78a650","#558650","#3c664c"],
    dirt:["#ead09a","#d8b57e","#bf9669","#93725e","#604c52"],
    sand:["#fceec0","#f0dca0","#dcc390","#b79e8b","#837278"],
    pave:["#e6d2ae","#c8b296","#a59186","#80747b","#544d61"],
    slab:["#eddfbf","#d3c1a3","#b3a192","#8c8087","#5f586a"],
    snow:["#fffff1","#f0f5f8","#d8e6ff","#b8cbff","#91a5ec"],
    frost:["#afb6c0","#8f9bb3","#7480a3","#59638b","#40476e"],
    ice:["#f0fbff","#c6e9f8","#9fd3ee","#73b4dc","#4a86b8"],
    water:["#d8f4fb","#83c9ee","#4a95d6","#2f6cba","#24509c"],
    cave:["#9e959c","#81788a","#676079","#4c4763","#33304a"],
    rocktop:["#4b4451","#3a3444","#2e2939","#221f2f","#181623"],
    wood:["#d2a66e","#c18d55","#a5734b","#7c574a","#513c41"],
    carpet:["#d2725f","#c14640","#a1323d","#70273c","#451d32"],
    bridge:["#d0a56c","#b7854f","#966844","#6c4a3f","#423036"],
    tile:["#fef3dc","#ecdcc5","#d7c1b6","#b09ba8","#7d6f8b"],
    cloud:["#ffffff","#f4f4ff","#e2e4fa","#c4c8ec","#9aa0d4"],
    lava:["#fff6b0","#ffc23c","#ff7a28","#d8401c","#8a2018"],
    neon:["#6c8cc8","#33406e","#2a355e","#212a4e","#54f0ff"],
    cliff:["#dfb880","#c6905a","#a5704d","#79534b","#4f3941","#352833"],
    mason:["#f0e0ba","#d8c29a","#bba286","#917f79","#665a67","#433b4c"],
    wall:["#f7e8c6","#e6cfa7","#c7a98a","#947974","#614f5c","#3e3342"]
  };
  const BIOME={
    altam:{},
    silva:{grass:["#a5ce70","#78b655","#589a51","#447857","#325652"],meadow:["#bcdb7f","#8cc65f","#67a858","#4f815e","#3a5d57"],pave:["#dacdbb","#bcaea9","#9a8e9a","#766b87","#514a6b"],dirt:["#d9b986","#c29b66","#a57e57","#7e6057","#55434d"],cliff:["#b59b78","#95795c","#725a4c","#514043","#362c38","#221c29"],mason:["#e6d9d0","#c4b5bc","#9e8ea6","#776a8d","#524a6e","#342f4b"]},
    noturna:{grass:["#78ae7a","#509267","#3a785f","#2f5b57","#244049"],dirt:["#a89c81","#8a7e6b","#6d645d","#514b54","#393546"],water:["#c4f4f0","#5cb8c4","#30849c","#235f7c","#18425c"],cliff:["#8e8c84","#6d6e73","#525663","#3d4155","#2c2f44","#1c1f2e"]},
    concha:{rocktop:["#fad7ce","#e6aab8","#c081aa","#8b5f97","#533d6f"],sand:["#fffbf1","#f1e5f2","#d6ccf7","#aca3e8","#7874ba"],slab:["#fffff1","#e6f0f6","#bccff3","#8c9dda","#5d68a5"],cliff:["#ffe6d6","#f2bac1","#c889b2","#8f63a6","#5a407a","#312349"],water:["#5cb8e0","#3c8cc8","#2c6cac","#204c88","#163464"]},
    copa:{rocktop:["#6aa153","#4c8c47","#377244","#2b5543","#1e3a3a"],grass:["#c4e383","#93ca5f","#6daa56","#52835d","#3c6157"],bridge:["#d4b27f","#b68d5a","#936c4a","#6a4e45","#44343b"],cliff:["#86b260","#5e984e","#437a48","#345b49","#284241","#1b2b30"]},
    praia:{sand:["#fffad8","#f8eab9","#e9d4a7","#c8b2a0","#928088"],water:["#e4fcff","#8ce4f0","#48bce0","#2c94cc","#2070ac"],pave:["#f6ecd0","#e2d6ba","#c6b7a4","#9e9297","#70687d"],slab:["#fbf2da","#e9dec5","#cec1b2","#a2989f","#746e84"],mason:["#fffae5","#ede2c9","#cabdae","#9e949a","#716a7f","#433e56"],cliff:["#efd9a7","#d7b881","#b59669","#8a7162","#5e4f56","#39303a"]},
    marfrio:{sand:["#e3eceb","#bbd4e9","#90afe0","#6e85c4","#50619b"],cave:["#a9bfd1","#7b98c1","#5973aa","#425486","#2f3a65"],rocktop:["#3b4f6d","#2a3f63","#1f3052","#17223f","#10172c"],cliff:["#bdd3dd","#87a8cd","#607fb2","#475d8f","#32406a","#1d2643"],water:["#4c7cb4","#365c94","#264478","#1a305c","#101f42"],slab:["#dbe4e7","#afc4dd","#849fcc","#6278ac","#475787"]},
    marruina:{sand:["#e8ebb9","#c6d39c","#9cb68e","#758f8b","#556a7d"],cave:["#abc19b","#7fa386","#5d8379","#47626c","#344759"],rocktop:["#305147","#20433e","#173335","#12242b","#0c171e"],cliff:["#bbd1a1","#8baf8a","#658b7e","#4c6871","#384b5e","#202c3c"],water:["#3a8c88","#2a7074","#1e545c","#163e48","#0f2a34"],slab:["#dde6bb","#b6cba3","#8caa94","#698487","#4d6276"]},
    marneo:{sand:["#abb4d3","#8290c5","#606ead","#474f8b","#323868"],cave:["#727dab","#525e99","#3c4880","#2d3463","#1f2446"],rocktop:["#23294f","#191e46","#121737","#0d1026","#080917"],cliff:["#939dc9","#6674b4","#4a5898","#374074","#272c53","#151831"],water:["#2c5cb0","#204890","#163470","#0f2450","#0a1636"],slab:["#bfc8e0","#96a4d1","#707eb6","#535d94","#3b4373"]},
    mar:{sand:["#d1e9d1","#a8d5c8","#81bac2","#6495b4","#4b6d99"],cave:["#87adb1","#6091a3","#477591","#38597c","#2a3f61"],rocktop:["#385a72","#284967","#1d3958","#172b46","#111e33"],cliff:["#98c1ba","#689fab","#4a7e9b","#395c80","#2b4163","#1c2b45"],water:["#3a7ca8","#2a6490","#1e4c78","#163a60","#0f2a4a"]},
    gruta:{cave:["#929fa3","#728595","#586b85","#445270","#323b57"],rocktop:["#38424f","#293447","#1e283c","#171d30","#0f1320"],cliff:["#93a3aa","#6e8497","#506682","#3d4c6a","#2c3753","#1c2237"],water:["#c8f8f8","#5cc8d8","#2c94b4","#1f6c90","#164a6c"],sand:["#d9ccab","#bcae93","#9a8e82","#786f77","#534f65"]},
    aelora:{grass:["#cce4a3","#a3ce8c","#81b285","#658f84","#4d6b78"],pave:["#f8efeb","#ddd4e4","#bdb4da","#948bc3","#69629d"],slab:["#fffff1","#f1ecf3","#d6cff2","#aca5de","#7873af"],dirt:["#ddcace","#c0a9bf","#9e8aad","#796a96","#544b74"],cliff:["#d4b8d9","#ae8ac9","#8665b2","#62498e","#423268","#281f42"],mason:["#fffff1","#ede6f0","#cbc3e9","#9e97d0","#6f6aa4","#403d68"],meadow:["#e2edaf","#b7db98","#92be91","#749990","#597483"]},
    typhon:{grass:["#a89b81","#8a7c6b","#6f645f","#534b54","#3a3546"],dirt:["#9f8d7f","#84726b","#695a5c","#4d4350","#343040"],pave:["#a29b9d","#857c8a","#696279","#4c4860","#302e44"],slab:["#b2a9ac","#938a9a","#736c86","#524c6a","#35324c"],cave:["#7c6f71","#645860","#4d4451","#383242","#252231"],rocktop:["#3c3538","#2e282f","#221e27","#17141e","#0f0e16"],cliff:["#a2775d","#825544","#623c3c","#432b36","#2c1f2f","#1a131f"],mason:["#8e858d","#6a6273","#4d485a","#363446","#242334","#11101c"],bridge:["#8e858a","#6c6471","#514a5d","#3a364a","#262435"]},
    lethe:{grass:["#cbd182","#a5b35f","#839353","#647056","#495150"],dirt:["#e4c28e","#cea36e","#b1845d","#89685b","#604c53"],pave:["#f3ddad","#dfc490","#c1a37e","#988176","#6c5d66"],slab:["#fbe9bd","#ebd2a0","#cdb189","#a0897c","#71636b"],cave:["#c4a67d","#ab8963","#8a6c55","#665250","#453a44"],rocktop:["#695240","#533e34","#3f302d","#2b2226","#1d181f"],cliff:["#f9ca93","#e89d67","#c7754e","#92544d","#633c47","#3f2736"],mason:["#fae5b3","#ebc88b","#cda46f","#9c7b66","#695459","#42353e"],water:["#e4fcff","#8ce0ec","#48b4d8","#2c8cbc","#206898"]},
    neo:{grass:["#b4e69c","#81cd88","#5aad80","#47857a","#39636d"],pave:["#f5f6f0","#d6e0ee","#b0c1e8","#8495d0","#5e69a6"],slab:["#fffff1","#ecf0f6","#cbd7f8","#9fade6","#717dbc"],cliff:["#cbd4de","#97a8cd","#6c7fb6","#4c5b93","#36406e","#202744"],mason:["#fffff1","#dee8f4","#b0c3ec","#7d8fcb","#525f96","#2e365e"],bridge:["#dae0e3","#aab8d5","#808fc0","#5d699e","#3e4674"],cave:["#aab0c0","#8692b2","#66739f","#4b5581","#353c61"],wall:["#f9f8f0","#dee6f2","#b4c3ea","#8192cc","#5765a2","#333c66"],carpet:["#7ec3df","#4293d2","#2f6fb3","#274f89","#1e3760"],rocktop:["#2b324a","#1f2741","#161d34","#111626","#0b0e19"]},
    fornalha:{slab:["#8e858d","#70687c","#57506a","#3e3a55","#262439"],wall:["#8b7d83","#6a5e6d","#51485b","#3a344a","#262234","#161420"],carpet:["#e18d53","#ca5e34","#a3412f","#6f3032","#42202c"],rocktop:["#2b2325","#201a1f","#181219","#0f0c13","#09080d"]},
    palacio:{slab:["#f7edeb","#ddd1e4","#baaed6","#9086ba","#615a8d"],wall:["#f3e7e9","#d5c5e0","#ae9ccd","#8274ad","#584f82","#362f54"],carpet:["#bb83c9","#9653b8","#73399b","#522c76","#341f50"],rocktop:["#2c2539","#221c32","#1a1528","#120f1e","#0b0a14"]},
    mata:{grass:["#a4b84c","#7a963e","#587a3a","#3e5e38","#2b4436"],meadow:["#b4c452","#8aa242","#64843c","#45663a","#2f4a38"],dirt:["#aaa284","#8c8870","#6f6c5e","#54524c","#3a3a3c"],sand:["#b4a884","#968c6e","#787058","#585448","#3c3a38"],pave:["#a8a68e","#888874","#6a6a5e","#4e504a","#36383a"],slab:["#b4b29a","#94937e","#747468","#565852","#3c3e3e"],cliff:["#b0aa8c","#868268","#625f50","#45443e","#2e2f30","#141619"],water:["#bce4d0","#5ca49c","#36787c","#26565f","#183c48"],bridge:["#a8865c","#886a48","#6a5038","#4a3a30","#2e2628"]},
    matanoite:{grass:["#7ea06c","#567c54","#3c6048","#2c4840","#1f3438"],meadow:["#8aac74","#60865a","#446a4e","#325044","#233a3c"],dirt:["#94907e","#76746a","#5a5a58","#434448","#2e3038"],sand:["#94907e","#76746a","#5a5a58","#434448","#2e3038"],cliff:["#8e9084","#6a6e6a","#4e5254","#383c42","#262a32","#11141b"],water:["#a8ece4","#4aa8b0","#287484","#1c5062","#123846"],bridge:["#94805e","#74604a","#58483c","#3e3430","#282428"]},
    serra:{grass:["#c0b25c","#968e48","#6f7042","#52563c","#3a4038"],meadow:["#c8bc60","#a09a4c","#787a46","#585e3e","#40463a"],dirt:["#b6b0a2","#979086","#7a746c","#5c5855","#413f43"],sand:["#c0b8a4","#a09886","#807a6c","#605c55","#444244"],pave:["#bab4a6","#9a9488","#7b766d","#5c5956","#403f43"],slab:["#c4beb0","#a49e92","#848077","#64615e","#464549"],cliff:["#d8d0bc","#aaa18f","#7d766c","#56524e","#383639","#18181e"],water:["#c8e0e0","#7cacb8","#4c8096","#345c74","#223e54"],bridge:["#a88c66","#886e50","#6a543f","#4a3c34","#2e282a"],snow:["#eceeea","#d5dfea","#b9c9e9","#8fa4d9","#677bb7"]},
    serraviva:{grass:["#b8cc60","#8cae50","#688e48","#4c6e44","#365240"],meadow:["#c6d468","#9cba56","#76984c","#567846","#3c5842"],dirt:["#d0bc92","#b09a76","#8e7a60","#6a5c50","#4a4242"],sand:["#dccaa0","#bca884","#98866c","#726458","#504844"],pave:["#cac0a8","#a89e8a","#867e70","#64605a","#464448"],slab:["#d2c8b0","#b0a692","#8e8676","#6a665e","#4a484a"],cliff:["#e0d4b8","#b4a68a","#867a68","#5e554c","#3e3938","#1b1a1e"],water:["#d4f0f4","#7cc0dc","#4690bc","#306a98","#204a74"],bridge:["#c09a68","#a07c52","#7c5e42","#583f36","#38292a"]},
    costa:{grass:["#c4e07c","#8ec460","#62a25a","#447e58","#315c52"],meadow:["#d2e888","#9ed06a","#70ac5e","#4e885a","#386656"],sand:["#fff4d0","#f4dfae","#dcc094","#b49a84","#82747a"],dirt:["#f2deb0","#d8be90","#b69a76","#8e7664","#645656"],pave:["#f0e4c8","#d4c4a8","#b2a28e","#88807c","#605c66"],slab:["#f6ecd4","#dccdb4","#baac9a","#908686","#66626e"],cliff:["#fff6dc","#e8d4ac","#c0a888","#8f7c70","#625560","#2a2636"],water:["#e4fcff","#84e0ec","#44b4dc","#2a8cc4","#1e68a4"],bridge:["#d8b47c","#b88e5c","#926a48","#664a3c","#40302e"]},
    vale:{grass:["#bddb78","#99cd5f","#79b759","#5f9664","#466f61"]},
    trilha:{grass:["#bcc570","#9fb159","#829754","#667a5a","#4b5b56"],dirt:["#e9c18a","#dba76c","#c08c60","#966d5f","#664d54"]},
    encosta:{grass:["#b8db82","#93ce6c","#71b766","#5a966d","#436d66"]},
    quartzo:{cave:["#928da5","#757194","#5d5a84","#47446c","#302e50"],cliff:["#8f88a2","#6d678a","#534e76","#3f3b60","#2d2a49","#1e1d34"],rocktop:["#3d384f","#2f2b45","#25213a","#1b192e","#131121"],water:["#c8f6ff","#6fd6ee","#36a0cc","#22709e","#1b4c78"],dirt:["#aaa3b8","#8f89ac","#746f9b","#595580","#3f3d62"]},
    frost:{snow:["#eceeea","#d5dfea","#b9c9e9","#8fa4d9","#677bb7"],grass:["#cfd8d7","#acbfcd","#8aa2c2","#6b81ad","#4f608f"],dirt:["#bdbcbe","#a0a3b1","#8488a4","#686c90","#4a4d72"],pave:["#babfc5","#9aa4b8","#7d88a8","#606991","#434a70"],slab:["#a8aeb9","#8c95ac","#707a9b","#555e83","#3a4062"],cliff:["#afb9c5","#8493b0","#63739d","#4b5781","#353d63","#242a46"],mason:["#9ca3b0","#7c86a0","#626d8f","#4a5376","#353b5b","#232740"],water:["#d6f1fb","#6d9fc8","#3c6799","#28497a","#1b335c"],bridge:["#90888a","#726b77","#595467","#423f55","#2c2a3f"],cave:["#939caf","#7583a2","#5c6a92","#475179","#32395b"]},
    jardim:{snow:["#eceeea","#d5dfea","#b9c9e9","#8fa4d9","#677bb7"],grass:["#b4dcae","#86c096","#5f9f84","#457b76","#305a60"],dirt:["#bdbcbe","#a0a3b1","#8488a4","#686c90","#4a4d72"],pave:["#babfc5","#9aa4b8","#7d88a8","#606991","#434a70"],slab:["#fbf8f4","#e9e4ec","#cfc8dc","#a49dbe","#736d96"],cliff:["#afb9c5","#8493b0","#63739d","#4b5781","#353d63","#242a46"],mason:["#9ca3b0","#7c86a0","#626d8f","#4a5376","#353b5b","#232740"],water:["#d6f1fb","#6d9fc8","#3c6799","#28497a","#1b335c"],bridge:["#90888a","#726b77","#595467","#423f55","#2c2a3f"],cave:["#939caf","#7583a2","#5c6a92","#475179","#32395b"]},
    castelo:{slab:["#858da4","#6b7699","#556189","#414a71","#2d3253"],wall:["#747c96","#5b658b","#475179","#353c60","#252947","#181b30"],carpet:["#7d679c","#5f488d","#483578","#332758","#201937"],rocktop:["#1f2130","#181a2a","#121422","#0d0f1a","#090a12"],wood:["#6c616f","#554b5f","#423b52","#312c42","#1f1d2f"]},
    casa:{wall:["#fdefcf","#f0dcb7","#d5bb9f","#9f857e","#685663","#443948"],rocktop:["#3a2d2e","#302427","#261d22","#1c161c","#130f16"]},
    casafria:{wood:["#9d9089","#847677","#695f68","#4e4758","#343043"],wall:["#c1c4c7","#a2a9bb","#828baa","#616990","#43486d","#2c304d"],rocktop:["#252634","#1d1f2e","#161826","#10121d","#0b0c14"],carpet:["#919cb6","#6c7ca8","#505f91","#3b4571","#282e4f"]},
    salao:{slab:["#f1e2c0","#dfcba5","#c5af94","#9c8a86","#6d616f"],wall:["#f2e0b5","#dbc08e","#ba9c76","#8b7369","#5d4f59","#3c3440"],carpet:["#63bca7","#369b93","#25767e","#215567","#1b394d"],rocktop:["#3e322e","#332826","#282021","#1d181b","#141115"]}
  };
  /* ---------- Kyklos: um chão para cada ilha */
  Object.assign(BIOME,{
    hydralis:{grass:["#9cae54","#748c44","#546c3c","#3c5038","#2a3834"],meadow:["#b0bc58","#869a48","#627a40","#46583a","#303e36"],dirt:["#a89878","#887a64","#685c52","#4a4444","#323036"],sand:["#b4a87c","#948a68","#726a56","#524c48","#38363a"],pave:["#a09c98","#7e7a7c","#5e5a62","#45424c","#302e38"],slab:["#b0aca4","#8c888a","#6a666e","#4e4a56","#36343e"],cliff:["#a0947c","#7c7264","#5c544e","#42403f","#2e2e34","#15171c"],rocktop:["#3c4434","#2e362e","#242a28","#1a1f20","#111418"],water:["#f0ffa0","#b8ec48","#7cc038","#4c8c34","#2c5c34"],bridge:["#a08c70","#80705c","#60544a","#46403e","#302e32"],cave:["#7c8470","#626a5e","#4c524c","#383d3c","#26292c"]},
    erebos:{grass:["#6c5c80","#52466a","#3e3656","#2e2842","#201c30"],meadow:["#7c6488","#5e4c70","#483a5a","#342c44","#241e32"],dirt:["#8c7c8c","#6c5e70","#524658","#3c3444","#2a2430"],sand:["#8c7c8c","#6c5e70","#524658","#3c3444","#2a2430"],pave:["#8c849c","#686078","#4e475e","#3a3448","#282432"],slab:["#988ca8","#746a86","#584f6a","#423a52","#2d273a"],cliff:["#8c7ca0","#665a7e","#4a4060","#352e48","#241f34","#0e0c16"],rocktop:["#342c40","#282234","#1e1a28","#16131e","#0e0c14"],water:["#ffb09c","#e4484c","#ac2840","#701c38","#3c142c"],bridge:["#7c6c7c","#605262","#4a3f4e","#362e3c","#25202c"],cave:["#6c6080","#524864","#3e364e","#2e283c","#201c2c"],carpet:["#d4505c","#a83048","#7c2040","#541a34","#341426"]},
    asphodel:{grass:["#c8dcc8","#a4c0b0","#82a09a","#627e82","#465c68"],meadow:["#dce8d4","#b8d0bc","#94b2a6","#708e8c","#4e6870"],dirt:["#d4d4cc","#b4b4b0","#929498","#70747e","#505464"],sand:["#dcdcd4","#bcbcb8","#9a9ca0","#767a84","#54586a"],pave:["#e0e4e0","#bec4c4","#9aa2a8","#767e8a","#545a6c"],slab:["#ecf0ea","#ccd2d0","#a8b0b6","#828a98","#5c6276"],cliff:["#d8e0d8","#aebab8","#869498","#64707c","#485264","#1e2430"],rocktop:["#58686c","#46545c","#36424c","#28323e","#1b222e"],water:["#f0fff8","#98f4e0","#4ccabc","#2c8c94","#1e5a6c"],bridge:["#c8ccc8","#a4a8a8","#80868a","#5e646e","#424654"]},
    oneiros:{grass:["#fcd8ec","#f0b4d4","#d890bc","#b070a0","#80507e"],meadow:["#ffe4f4","#f8c4e0","#e4a0c8","#bc7eac","#8a5a88"],dirt:["#fff0f0","#f4d4dc","#dcb4c8","#b48eac","#846a88"],sand:["#fff4f4","#fcdcE4","#e8bcd0","#c094b4","#8c6c8e"],pave:["#fff8fc","#f0dcec","#d4b8d8","#a88cb8","#786490"],slab:["#ffffff","#f8ecf8","#e0cce8","#b4a0cc","#80709c"],cliff:["#ffe0f0","#e8b0d0","#c484b4","#945e94","#64427a","#2c1a3e"],rocktop:["#8c5c8c","#744c7c","#5c3c68","#443052","#30223c"],water:["#fffcff","#d8d0ff","#a8a0f4","#7874d4","#50509c"],bridge:["#f4e0e8","#d8bcd0","#b494b4","#886c92","#604c6e"]},
    drakonthea:{grass:["#a8c8c4","#82a8ac","#608894","#466878","#324a5e"],meadow:["#bcd8cc","#94b8b4","#6e969c","#507480","#385464"],dirt:["#b4bcc4","#949ca8","#747c8c","#585e70","#3e4256"],sand:["#c4ccd4","#a2acb8","#808a9a","#60687c","#444a60"],pave:["#c0ccdc","#9ca8c0","#7884a0","#58627e","#3e465e"],slab:["#d4e0ec","#aebcd2","#8896b4","#64708e","#464e6a"],cliff:["#b8c8dc","#8c9ebc","#667898","#4a5a78","#34405a","#161c2e"],rocktop:["#3c465c","#2e374c","#232a3c","#191f2e","#111520"],water:["#f0fcff","#9cdcf8","#54a8e4","#3074bc","#204c88"],snow:["#ffffff","#eef4fc","#d4e2f8","#aac0ec","#7c94cc"],bridge:["#a08c84","#807070","#62565c","#484048","#322e38"]},
    charis:{grass:["#d4f094","#a4d870","#78bc64","#549464","#3c6c5c"],meadow:["#e0f4a4","#b4e07c","#88c46c","#609e6a","#447460"],dirt:["#f8e4c0","#e4c8a0","#c8a688","#9e8078","#705c64"],sand:["#fff0d0","#f0d8b0","#d4b698","#a88e84","#78686e"],pave:["#fff4e4","#ecdccc","#d0bcb4","#a4929a","#746878"],slab:["#fffcf0","#f4e8dc","#dcccc8","#b0a0ac","#7e7288"],cliff:["#fce8d0","#dcc0ac","#b4968c","#866c74","#5e4c5e","#281f30"],rocktop:["#4c7058","#3c5c50","#2e4848","#22363c","#18262e"],water:["#f0ffff","#a0ecf4","#5cc4e8","#3c94cc","#3068a0"]},
    chalybe:{grass:["#b4d0a8","#8cb094","#689080","#4c7070","#36505c"],meadow:["#c8dcb0","#9cbe9c","#769e88","#567c78","#3e5a62"],dirt:["#ccc8c0","#aaa8a6","#88888e","#666874","#484a5a"],sand:["#d4d4d0","#b2b4b6","#8e929a","#6a6e7c","#4a4e60"],pave:["#d8e0e8","#b0bcca","#8896a8","#667284","#485064"],slab:["#e8f0f8","#c4d0de","#9cacc0","#76849a","#525c74"],cliff:["#d0d8e0","#a4b0c0","#7c8a9e","#5a667c","#404a60","#1a2030"],rocktop:["#444c5c","#363d4c","#2a303e","#1e2430","#141822"],cave:["#8c98ac","#707c92","#566076","#40485c","#2c3244"],water:["#f0ffff","#a4e0e8","#64b0c4","#40829c","#2c5874"]},
    agon:{grass:["#e8c868","#c8a04c","#a07c40","#785a3c","#543e38"],meadow:["#f0d478","#d4b058","#ae8a48","#846440","#5c453a"],dirt:["#ffd8a0","#f0b47c","#d08e5c","#a06a4c","#70483e"],sand:["#ffe4ac","#f8c888","#dca068","#ac7854","#785444"],pave:["#fce0b4","#e8bc8c","#c8946c","#9c6e58","#6c4c48"],slab:["#ffecc4","#f4cea0","#d8a880","#aa7e68","#765a54"],cliff:["#ffcc90","#ec9c5c","#c46c44","#924a3a","#643434","#2a161e"],rocktop:["#744434","#5c362e","#462a28","#322020","#221618"],water:["#f0fff4","#8ce8d8","#48bcc0","#2c8a9c","#205c78"]},
    pinaculo:{grass:["#d0f08c","#98d068","#68ac58","#488454","#345e4e"],meadow:["#dcf49c","#a8d874","#78b662","#548c5a","#3c6652"],dirt:["#f8f0dc","#e0d4c0","#c0b4a8","#948a8c","#686270"],sand:["#fcf4e4","#e8dccc","#c8bcb4","#9a9098","#6c6678"],pave:["#fffcf0","#ece6e0","#cec8d0","#a29cb0","#747088"],slab:["#ffffff","#f6f2f0","#dedae4","#b2aec4","#807c9a"],cliff:["#fcf8f4","#dcd6dc","#b4aec0","#8680a0","#5e5a7c","#282642"],rocktop:["#5c7c5c","#486650","#385044","#2a3c38","#1e2c2c"],water:["#f4ffff","#acf0f4","#68ccE4","#4498c8","#306a9c"],cloud:["#fffaf0","#f4e8e4","#dcd0e0","#b8accc","#9088b0"]},
    khrysalis:{grass:["#cce884","#94cc60","#68a858","#488058","#345c50"],meadow:["#d8ec90","#a4d46c","#76b262","#52885c","#3c6454"],dirt:["#e8e0d0","#ccc2b4","#aaa096","#7e7878","#585660"],sand:["#f0e8d8","#d4cabc","#b2a89e","#86807f","#5e5b66"],pave:["#7c8494","#646c7e","#4e5668","#3c4254","#2a3040"],slab:["#e8e8e8","#cccdd2","#aaacb8","#808292","#5a5c70"],cliff:["#e0dcd4","#b8b2ae","#8e8a8e","#666470","#484858","#1e2030"],rocktop:["#3c5c4c","#2e4a42","#243a38","#1a2a2c","#121e22"],water:["#e8fcff","#8cd4ec","#4ca4d4","#3074b0","#244c84"],carpet:["#f0644c","#c83c40","#98303c","#682838","#40202e"]}
  });
  const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  function rng(seed){let a=seed>>>0||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
  /* ruído suave e periódico em TS×TS */
  function pnoise(cells,seed,size=TS){
    const r=rng(seed),g=new Float32Array(cells*cells);for(let i=0;i<g.length;i++)g[i]=r();
    const o=new Float32Array(size*size),k=cells/size,s=t=>t*t*(3-2*t);
    for(let y=0;y<size;y++){const v=y*k,j=Math.floor(v),fy=s(v-j),j2=(j+1)%cells;for(let x=0;x<size;x++){const u=x*k,i=Math.floor(u),fx=s(u-i),i2=(i+1)%cells;
      const a=g[j*cells+i],b=g[j*cells+i2],c=g[j2*cells+i],d=g[j2*cells+i2];o[y*size+x]=(a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy;}}
    return o;
  }
  const mix=(...a)=>{const o=new Float32Array(TS*TS);let t=0;for(const [n,w] of a){t+=w;for(let i=0;i<o.length;i++)o[i]+=n[i]*w;}for(let i=0;i<o.length;i++)o[i]/=t;return o;};
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
  const bay=(x,y)=>BAY[(y&3)*4+(x&3)];
  /* pontos espalhados e Voronoi periódico: calçamento, placas de rocha, gelo rachado */
  function voronoi(gx,gy,seed,jit=.8,sx=1){
    const r=rng(seed),pts=[];for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)pts.push([(i+.5+(r()-.5)*jit+(j%2)*.5*sx)*TS/gx,(j+.5+(r()-.5)*jit)*TS/gy,r()]);
    const d1=new Float32Array(TS*TS),d2=new Float32Array(TS*TS),id=new Float32Array(TS*TS),dx1=new Float32Array(TS*TS),dy1=new Float32Array(TS*TS);
    const cw=TS/gx,ch=TS/gy;
    const el=cw/ch,mt=TS/2,cel=[];
    // os 25 vizinhos mudam só de célula em célula; distância ao quadrado até o fim
    for(let cj=0;cj<gy;cj++)for(let ci=0;ci<gx;ci++){const L=new Float64Array(75);let n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const p=pts[((cj+j+gy)%gy)*gx+((ci+i+gx)%gx)];L[n++]=p[0];L[n++]=p[1];L[n++]=p[2];}cel.push(L);}
    for(let y=0;y<TS;y++){const cj=Math.floor(y/ch);for(let x=0;x<TS;x++){let a=1e18,b=1e18,q=0,px=0,py=0;const L=cel[cj*gx+Math.floor(x/cw)];
      for(let n=0;n<75;n+=3){let ddx=x-L[n],ddy=y-L[n+1];if(ddx>=mt)ddx-=TS;else if(ddx<-mt)ddx+=TS;if(ddy>=mt)ddy-=TS;else if(ddy<-mt)ddy+=TS;const e=ddy*el,d=ddx*ddx+e*e;if(d<a){b=a;a=d;q=L[n+2];px=ddx;py=ddy;}else if(d<b)b=d;}
      const k=y*TS+x;d1[k]=Math.sqrt(a);d2[k]=Math.sqrt(b);id[k]=q;dx1[k]=px;dy1[k]=py;}}
    return {d1,d2,id,dx:dx1,dy:dy1};
  }
  /* ---------- texturas: índice da paleta (0 claro … 4 escuro) por pixel ---------- */
  let TEX=null;
  function textures(){
    if(TEX)return TEX;
    const X=TEX={},N1=pnoise(8,1),N2=pnoise(24,2),N3=pnoise(48,3),N4=pnoise(4,4),soft=mix([N4,2],[N1,2],[N2,1]);
    const mk=f=>{const o=new Uint8Array(TS*TS);for(let y=0;y<TS;y++)for(let x=0;x<TS;x++)o[y*TS+x]=Math.max(0,Math.min(4,f(x,y,y*TS+x)));return o;};
    const put=(o,x,y,v)=>{o[((y+TS)%TS)*TS+((x+TS)%TS)]=v;};
    const tufts=(o,n,seed)=>{const r=rng(seed),c=TS/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(r()<.42)continue;const x=Math.floor((i+r()*.8+.1)*c),y=Math.floor((j+r()*.8+.1)*c),k=r();
      if(k<.55){put(o,x,y,3);put(o,x-1,y-1,3);put(o,x+1,y-1,3);put(o,x-2,y-2,0);put(o,x+2,y-2,0);put(o,x,y-1,0);}
      else if(k<.85){put(o,x,y,3);put(o,x,y-1,0);put(o,x+1,y,2);put(o,x+2,y,3);put(o,x+2,y-1,0);}
      else{put(o,x,y,0);put(o,x+1,y,0);put(o,x,y+1,2);}}return o;};
    X.grass=tufts(tufts(mk((x,y,i)=>{const v=soft[i]*.75+N2[i]*.25+bay(x,y)*.10;return v>.56?(N3[i]>.7?0:1):v>.40?(N3[i]>.76?2:1):2;}),24,11),18,13);
    X.meadow=tufts(mk((x,y,i)=>soft[i]+bay(x,y)*.09>.52?1:2),18,12);
    { // flores miúdas no campo
      const r=rng(77);for(let k=0;k<46;k++){const x=Math.floor(r()*TS),y=Math.floor(r()*TS),v=5+Math.floor(r()*3);put(X.meadow,x,y-1,v);put(X.meadow,x-1,y,v);put(X.meadow,x+1,y,v);put(X.meadow,x,y+1,v);put(X.meadow,x,y,8);put(X.meadow,x,y+2,3);}
    }
    const pebbles=(o,n,seed)=>{const r=rng(seed);for(let k=0;k<n;k++){const x=Math.floor(r()*TS),y=Math.floor(r()*TS),b=r()<.4;put(o,x,y,0);put(o,x+1,y,0);put(o,x,y+1,3);put(o,x+1,y+1,3);if(b){put(o,x+2,y,1);put(o,x+2,y+1,3);put(o,x+1,y+2,4);put(o,x,y+2,3);}}return o;};
    X.dirt=pebbles(mk((x,y,i)=>{const v=N1[i]*.5+N2[i]*.3+N3[i]*.2+bay(x,y)*.09;return v>.60?0:v>.40?1:2;}),70,21);
    X.sand=mk((x,y,i)=>{const w=Math.sin((y+N1[i]*26+N4[i]*30)*TAU/12);const v=w*.5+(N3[i]-.5)*.7+bay(x,y)*.3;return v>.35?0:v>-.42?1:2;});
    // paralelepípedo: fileiras de pedra gasta, cada uma com largura e tom próprios (a conta fecha em 192 px)
    const hs=(a,b2)=>{const q=Math.sin(a*127.1+b2*311.7)*43758.5453;return q-Math.floor(q);};
    X.pave=mk((x,y,i)=>{const yy=(y+Math.round((N4[i]-.5)*5)+TS)%TS,r=Math.floor(yy/8),ly=yy%8,ox=((r%2)*6+Math.floor(hs(r,3)*4))%12,xx=(x+ox)%TS,c=Math.floor(xx/12),lx=xx%12,id=hs(c,r);
      if(ly===7||lx===0)return 4;if((lx===1||lx===11)&&(ly===0||ly===6))return 4;
      let v=1+(id>.74?1:id<.2?-1:0);if(ly===0||lx===1)v-=1;if(ly===6||lx===11)v+=1;if(N3[i]>.82)v+=1;return Math.min(3,v);});
    // laje de praça: quina gasta, trinca e pedra trocada
    X.slab=mk((x,y,i)=>{const r=Math.floor(y/16),ox=(r%2)*16,xx=(x+ox)%TS,c=Math.floor(xx/32),lx=xx%32,ly=y%16,id=hs(c+5,r+2);if(lx===0||ly===15)return 4;if((lx<3||lx>29)&&(ly<2||ly>13)&&lx+ly*2<5+id*3)return 4;
      const tr=id>.8&&Math.abs(lx-(9+id*14)-(N2[i]-.5)*10)<.8&&ly>1&&ly<13;if(tr)return 3;let v=1+(id>.74?1:0)+(N1[i]*.6+N3[i]*.4+bay(x,y)*.2>.66?1:0);if(ly===0||lx===1)v-=1;if(ly===14||lx===31)v+=1;if(N3[i]>.84)v+=1;return Math.min(3,v);});
    X.tile=mk((x,y,i)=>{const lx=x%24,ly=y%24,c=(Math.floor(x/24)+Math.floor(y/24))%2,d=Math.min(lx,24-lx)+Math.min(ly,24-ly);if(d<5)return d<4?(c?3:2):4;if(lx===0||ly===0)return 3;let v=c?2:1;if(lx===1||ly===1)v=0;if((lx+ly*2+(N1[i]*20|0))%37<2)v=0;return v;});
    X.snow=mk((x,y,i)=>{const p=(((y+N1[i]*30+N4[i]*46)%48)+48)%48/48+bay(x,y)*.10;return p<.05?2:p<.16?1:p<.80?0:1;});
    {const r=rng(5);for(let k=0;k<40;k++){const x=Math.floor(r()*TS),y=Math.floor(r()*TS);put(X.snow,x,y,2);put(X.snow,x+1,y,2);put(X.snow,x+2,y,1);put(X.snow,x+1,y-1,0);}}
    X.frost=pebbles(mk((x,y,i)=>{const v=N1[i]*.4+N2[i]*.4+N3[i]*.2+bay(x,y)*.1;return v>.62?0:v>.47?1:v>.33?2:3;}),34,23);
    const vi=voronoi(4,4,41,.9),vi2=voronoi(9,9,43,.95);
    X.ice=mk((x,y,i)=>{const e=vi.d2[i]-vi.d1[i];if(e<1.3)return 0;if(e<2.6&&vi.dx[i]>0)return 3;if(vi.id[i]>.55&&vi2.d2[i]-vi2.d1[i]<1)return 1;const s=((x+y*2+N1[i]*24)%64);if(s<3||(s>6&&s<8))return 0;const v=N4[i]*.6+N1[i]*.4+bay(x,y)*.08;return v>.55?1:v>.37?2:3;});
    X.water=mk((x,y,i)=>{const w=Math.sin((y+N1[i]*22)*TAU/16+N4[i]*8);const v=w+bay(x,y)*.3;return v>.97?1:v>-.3?2:N4[i]>.45?2:3;});
    const vc=voronoi(6,7,51,.95);
    X.cave=pebbles(mk((x,y,i)=>{const e=vc.d2[i]-vc.d1[i];if(e<1.2)return 3;if(e<2.4&&vc.dy[i]<0)return 0;const v=N1[i]*.5+N2[i]*.3+(vc.id[i]-.5)*.35+bay(x,y)*.1+.1;return v>.55?1:v>.3?1+(N3[i]>.6?1:0):2;}),44,25);
    const vr=voronoi(8,8,61,1);
    X.rocktop=mk((x,y,i)=>{const e=vr.d2[i]-vr.d1[i];if(e<1.2)return 4;const l=-(vr.dx[i]+vr.dy[i]);return l>8?0:l>-4?1+(N3[i]>.66?1:0):2+(l<-12?1:0);});
    // concha por dentro: gomos largos e convexos, com linhas de crescimento
    X.nacar=mk((x,y,i)=>{const q=((x+N4[i]*20+Math.sin(y*TAU/TS)*7)%32+32)%32,u=q/16-1,c=(((y+u*u*9+N1[i]*10)%24)+24)%24;if(q<1.6)return 4;const v=1.5+u*1.25+(N2[i]-.5)*.9+bay(x,y)*.55+(c<2?1:c<4?-.8:0);return Math.round(v);});
    { // copa vista de cima: tufos redondos, um por cima do outro, com folhas soltas
      const o=X.copa=new Uint8Array(TS*TS).fill(4),r=rng(63),L=[];for(let j=0;j<7;j++)for(let i=0;i<6;i++)L.push([(i+.5*(j%2)+.5+(r()-.5)*.5)*TS/6,(j+.5+(r()-.5)*.4)*TS/7,17+r()*8]);L.sort((a,b)=>a[1]-b[1]);
      const folha=(x,y,v)=>{const f=r()<.5?1:-1;put(o,x,y,Math.max(0,v-1));put(o,x+f,y,v);put(o,x+f,y+1,v);put(o,x+2*f,y+1,v);put(o,x+2*f,y+2,Math.min(4,v+1));};
      for(const [cx,cy,R] of L){const q=(x,y)=>Math.hypot(x,y*1.22)+(N3[((Math.round(cy+y)+TS)%TS)*TS+(Math.round(cx+x)+TS)%TS]-.5)*7;
        for(let y=-R-3|0;y<=R+3;y++)for(let x=-R-3|0;x<=R+3;x++){const d=q(x,y);if(d>=R)continue;const v=1.9+(x*.5+y*1.5)/R+bay(x+64,y+64)*.5;put(o,Math.round(cx+x),Math.round(cy+y),d>R-1.6&&y>0?4:Math.max(1,Math.min(4,Math.round(v+.4))));}
        for(let k=0;k<R*R*.16;k++){const g=r()*TAU,e=Math.sqrt(r())*.93,x=Math.cos(g)*e,y=Math.sin(g)*e/1.22;folha(Math.round(cx+x*R),Math.round(cy+y*R),Math.max(0,Math.min(4,Math.round(1.5+x*.6+y*2+(r()-.5)*1.3))));}}
    }
    X.wood=mk((x,y,i)=>{const r=Math.floor(y/8),ox=(r*37)%96,lx=(x+ox)%96,ly=y%8;if(ly===7)return 4;if(lx===0)return 4;if(ly===0)return 0;const g=Math.sin((x+N1[i]*20)*.25+r*2.1)*.5+N3[i];return (g>1.1?3:0)||((r*5)%3===0?2:1);});
    X.bridge=mk((x,y,i)=>{const lx=x%8,ly=y%24;if(lx===7)return 4;if(lx===0)return 0;if((ly===3||ly===20)&&lx===3)return 4;return N3[i]>.62?2:((x>>3)*5)%3===0?2:1;});
    X.carpet=mk((x,y)=>{const lx=x%24,ly=y%24,d=Math.abs(lx-12)+Math.abs(ly-12);return d===10?0:d<4?(d<2?0:1):d===6?3:2;});
    X.void=mk(()=>4);
    const vk=voronoi(5,6,81,.95);X.cloud=mk((x,y,i)=>{const e=vk.d2[i]-vk.d1[i],l=-(vk.dx[i]*.8+vk.dy[i]);const v=l+bay(x,y)*6;return e<2&&vk.dy[i]>0?2:v>6?0:v>-14?1:2;});
    const vl=voronoi(6,7,83,.95);X.lava=mk((x,y,i)=>{const e=vl.d2[i]-vl.d1[i]+(N3[i]-.5)*4;if(e<2.4)return 0;if(e<5)return 1;const v=N1[i]+bay(x,y)*.2;return e<9?2:v>.42?2:3;});
    X.neon=mk((x,y,i)=>{const lx=x%48,ly=y%48,a=x%24,b=y%24;if((lx===23&&ly>6&&ly<42)||(ly===23&&lx>6&&lx<42&&lx!==23))return 4;if(a===0||b===0)return 3;if(a===1||b===1)return 0+(N3[i]>.5?1:1);return ((x>>3)+(y>>3))%9===0?2:N2[i]>.6?1:2;});
    { // rocha em lajes: blocos altos e arredondados, luz em cima e fresta escura (até 5)
      const vp=voronoi(17,11,79,.85),cw=TS/17,ch=TS/11,o=X.laje=new Uint8Array(TS*TS);for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const i=y*TS+x,e=vp.d2[i]-vp.d1[i],v=1.7+vp.dx[i]/cw*1.5+vp.dy[i]/ch*2.5+(vp.id[i]-.5)*1.1+(N3[i]-.5)*1.2+bay(x,y)*.5+(e<1.5?1.9:0);o[i]=Math.max(0,Math.min(5,Math.round(v)));}
    }
    X.N1=N1;X.N2=N2;X.N3=N3;X.N4=N4;X.W1=pnoise(14,91);X.W2=pnoise(30,92);X.W3=pnoise(14,93);X.W4=pnoise(30,94);X.BIG=pnoise(3,95);X.STR=pnoise(20,96);
    const vm=voronoi(10,8,71,.95);X.crag=mk((x,y,i)=>{const e=vm.d2[i]-vm.d1[i];if(e<1.3)return 4;const l=-(vm.dx[i]*1.2+vm.dy[i]*.8);return l>7?0:l>1?1:l>-6?2:3;});
    return X;
  }
  const TAU=Math.PI*2;
  const TEXOF=["void","water","ice","dirt","sand","pave","grass","snow","cave","wood","slab","carpet","bridge","rocktop","frost","tile","meadow","cloud","lava","neon"];
  const FLOWERS=["#fff4f8","#ffd45c","#f59ac0","#ffffff"];
  const RAMP=new Map();
  function ramps(biome){
    if(RAMP.has(biome))return RAMP.get(biome);
    const b={...PAL,...(BIOME[biome]||{})};const pack=(c,k=1)=>{const [r,g,bb]=rgb(c).map(v=>Math.max(0,Math.min(255,Math.round(v*k))));return (255<<24|bb<<16|g<<8|r)>>>0;};
    const o={mat:TEXOF.map(n=>{const p=n==="void"?["#0c0b12","#0c0b12","#0c0b12","#0c0b12","#0c0b12"]:b[n];const row=[1,.955,1.035].map(k=>{const a=p.map(c=>pack(c,k));while(a.length<5)a.push(a[a.length-1]);a.push(pack(FLOWERS[0]),pack(FLOWERS[1]),pack(FLOWERS[2]),pack(FLOWERS[1]));return a;});return row;}),
      face:[b.cliff,b.mason,b.wall].map(p=>p.map(c=>pack(c))),raw:b};
    RAMP.set(biome,o);return o;
  }
  const shade=(c,k)=>{const r=c&255,g=c>>8&255,b=c>>16&255;return (255<<24|Math.min(255,b*k)<<16|Math.min(255,g*k)<<8|Math.min(255,r*k))>>>0;};
  /* pinta x0..x0+w, y0..y0+h (pixels do mapa) em um Uint32Array RGBA */
  /* encosta: em terreno natural, dá para subir andando de lado ou por trás do morro.
     A frente continua paredão; muros e paredes de caverna também. */
  const STEEP=new Set([MAT.rocktop,MAT.void,MAT.water,MAT.lava]);
  const slope=(m,a,b)=>!m.penhasco&&m.lvl[a]!==m.lvl[b]&&!m.fs[a]&&!m.fs[b]&&!STEEP.has(m.mat[a])&&!STEEP.has(m.mat[b]);
  /* queda para baixo em (x, linha r): em terreno natural só vira paredão com pelo menos 2 quadrados de largura;
     um degrau solto na lateral do morro é encosta */
  function drop(m,x,r){
    const w=m.w,a=(r-1)*w+x,b=r*w+x;if(r<1||r>=m.h||m.lvl[a]<=m.lvl[b])return false;if(m.penhasco)return true;if(m.stair[b]||m.fs[a]||m.fs[b]||STEEP.has(m.mat[a])||STEEP.has(m.mat[b]))return true;
    for(const c of [x-1,x+1]){if(c<0||c>=w)return true;for(let q=r-1;q<=r+1;q++)if(q>0&&q<m.h&&m.lvl[(q-1)*w+c]>m.lvl[q*w+c])return true;}return false;
  }
  function paint(m,x0,y0,w,h){
    const X=textures(),R=ramps(m.biome||"altam"),mx=Math.max(1,m.maxLvl||0),MT=FH*mx+12,SX=12;
    const W=w+SX*2,HH=h+MT+12,L=new Uint8Array(W*HH),A=new Uint8Array(W*HH),mw=m.w,mh=m.h,out=new Uint32Array(w*h);
    const mat=m.mat,lvl=m.lvl,fs=m.fs,cl=(v,a,b)=>v<a?a:v>b?b:v;
    for(let j=0;j<HH;j++){const y=y0-MT+j;for(let i=0;i<W;i++){const x=x0-SX+i;
      const ti=((y%TS+TS)%TS)*TS+((x%TS+TS)%TS);
      const tx=cl(Math.floor(x/T),0,mw-1),ty=cl(Math.floor(y/T),0,mh-1),near=ty*mw+tx;
      let u=(x+.5)/T-.5,v=(y+.5)/T-.5,iu=Math.floor(u),iv=Math.floor(v);
      let a=cl(iv,0,mh-1)*mw+cl(iu,0,mw-1),b=cl(iv,0,mh-1)*mw+cl(iu+1,0,mw-1),c=cl(iv+1,0,mh-1)*mw+cl(iu,0,mw-1),d=cl(iv+1,0,mh-1)*mw+cl(iu+1,0,mw-1);
      const k=j*W+i;
      const hardM=INFO[mat[a]].hard||INFO[mat[b]].hard||INFO[mat[c]].hard||INFO[mat[d]].hard;
      const hardL=fs[a]||fs[b]||fs[c]||fs[d];
      if(hardM&&hardL||(mat[a]===mat[b]&&mat[a]===mat[c]&&mat[a]===mat[d]&&lvl[a]===lvl[b]&&lvl[a]===lvl[c]&&lvl[a]===lvl[d])){A[k]=mat[near];L[k]=lvl[near];continue;}
      const n1=(X.W1[ti]-.5)*.62+(X.W2[ti]-.5)*.30,n2=(X.W3[ti]-.5)*.62+(X.W4[ti]-.5)*.30;
      u+=n1;v+=n2;iu=Math.floor(u);iv=Math.floor(v);const fu=u-iu,fv=v-iv;
      a=cl(iv,0,mh-1)*mw+cl(iu,0,mw-1);b=cl(iv,0,mh-1)*mw+cl(iu+1,0,mw-1);c=cl(iv+1,0,mh-1)*mw+cl(iu,0,mw-1);d=cl(iv+1,0,mh-1)*mw+cl(iu+1,0,mw-1);
      const wa=(1-fu)*(1-fv),wb=fu*(1-fv),wc=(1-fu)*fv,wd=fu*fv;
      if(hardM||hardL)A[k]=mat[near];else{
        const ma=mat[a],mb=mat[b],mc=mat[c],md=mat[d];let best=ma,bw=wa+(mb===ma?wb:0)+(mc===ma?wc:0)+(md===ma?wd:0);
        if(mb!==ma){const q=wb+(mc===mb?wc:0)+(md===mb?wd:0);if(q>bw){bw=q;best=mb;}}
        if(mc!==ma&&mc!==mb){const q=wc+(md===mc?wd:0);if(q>bw){bw=q;best=mc;}}
        if(md!==ma&&md!==mb&&md!==mc&&wd>bw)best=md;A[k]=best;}
      if(hardL)L[k]=lvl[near];else{
        const la=lvl[a],lb=lvl[b],lc=lvl[c],ld=lvl[d];let top=Math.max(la,lb,lc,ld);const low=Math.min(la,lb,lc,ld);
        while(top>low){if((la>=top?wa:0)+(lb>=top?wb:0)+(lc>=top?wc:0)+(ld>=top?wd:0)>.5)break;top--;}L[k]=top;}
    }}
    const stair=m.stair,lift=shade;
    // casas perto de um desnível (só nelas vale procurar a borda) e perto de muro
    const near3=new Uint8Array(mw*mh),t0=Math.max(0,Math.floor((y0-MT)/T)-1),t1=Math.min(mh-1,Math.floor((y0+h)/T)+1),c0=Math.max(0,Math.floor(x0/T)-1),c1=Math.min(mw-1,Math.floor((x0+w)/T)+1);
    if(mx)for(let y=t0;y<=t1;y++)for(let x=c0;x<=c1;x++){const q=lvl[y*mw+x];for(let b=-1;b<2&&!near3[y*mw+x];b++)for(let a=-1;a<2;a++){const X2=x+a,Y2=y+b;if(X2>=0&&Y2>=0&&X2<mw&&Y2<mh&&lvl[Y2*mw+X2]!==q){near3[y*mw+x]=1;break;}}}
    // só é paredão onde o mapa tem mesmo uma queda para baixo; o tremido da lateral não vira lasca de pedra
    const front=(x,y)=>{for(let r0=Math.ceil((y-14)/T);r0<=Math.floor((y+14)/T);r0++){if(r0<1||r0>=mh)continue;for(const q of [x-8,x+8]){const c=cl(Math.floor(q/T),0,mw-1);if(drop(m,c,r0))return true;}}return false;};
    const castle=k=>{const x=k%mw,y=k/mw|0;return fs[k]||(x&&fs[k-1])||(x<mw-1&&fs[k+1])||(y&&fs[k-mw])||(y<mh-1&&fs[k+mw]);};
    for(let i=0;i<w;i++){
      const ii=i+SX,x=x0+i;let rim=-1e6,len=0,rimK=0;
      for(let j=1;j<HH-11;j++){
        const k=j*W+ii,y=y0-MT+j,l=L[k],up=L[k-W];
        if(l<up&&(near3[Math.max(0,Math.min(mh-1,Math.floor(y/T)))*mw+cl(Math.floor(x/T),0,mw-1)]!==1||A[k-W]===MAT.rocktop||front(x,y))){const n=FH*(up-l);if(!(rim+len>j+n)){rim=j;len=n;rimK=k-W;}else{rim=j;len=n;rimK=k-W;}}else if(l>up&&j<rim+len)len=0;
        const oy=y-y0;if(oy<0||oy>=h)continue;
        const txx=cl(Math.floor(x/T),0,mw-1),tyy=cl(Math.floor(y/T),0,mh-1),tk=tyy*mw+txx;
        const ti=((y%TS+TS)%TS)*TS+((x%TS+TS)%TS);
        let col;
        const st=stair[tk];
        if(st){ // escada: degraus de 6 px com corrimão de pedra
          const ly=((y%T)+T)%T,lx=((x%T)+T)%T,p=R.face[st===2?0:1],q=ly%6;
          const eL=!stair[tk-1]&&lx<4,eR=!stair[tk+1]&&lx>T-5;
          if(eL||eR){col=p[(eL?lx:T-1-lx)===0?4:(eL?lx:T-1-lx)===3?4:q===0?0:1];}
          else col=p[q===0?0:q<3?1:q<5?2:4];
          if(!eL&&!eR&&st===2&&X.N3[ti]>.72)col=p[3];
          out[oy*w+i]=col;continue;
        }
        const fd=j-rim;
        if(fd<len&&len>0){ // paredão
          const ry=y-fd-1,rt=cl(Math.floor(ry/T),0,mh-1)*mw+txx,style=fs[rt],p=R.face[style===1?1:style===2?2:0],rem=len-fd;
          if(style===1){ // muro de blocos com parapeito
            const bh=fd-8,row=Math.floor(bh/8),bx=x+(row%2)*8,lx=((bx%16)+16)%16,ly=((bh%8)+8)%8;
            if(fd<2)col=p[0];else if(fd<6)col=(x%12===0)?p[3]:p[1];else if(fd<8)col=p[4];
            else col=ly===7||lx===15?p[4]:ly===0||lx===0?p[1]:p[2+(((Math.floor(bx/16)*7+row*5)%6)===0?1:0)];
            if(rem<6&&rem>=2)col=p[ly===7||lx===15?5:3];if(rem<2)col=p[5];
          }else if(style===2){ // parede interna: papel, rodapé
            const lx=((x%T)+T)%T;
            if(fd<3)col=p[4];else if(fd<5)col=p[0];else if(rem<=9)col=rem===9?p[0]:rem<=1?p[5]:lx%12===0?p[4]:p[3];
            else col=(lx===5||lx===17)?p[2]:((lx===11&&((y%16)+16)%16===6)?p[2]:p[1]);
            if(fd>=3&&fd<12&&col===p[1])col=p[2];
          }else{
            // rocha: estratos tortos + blocos + sombra embaixo
            const cr=X.crag[((Math.floor(fd*1.0+x*.10)%TS+TS)%TS)*TS+ti%TS],w1=X.W1[ti]*10+X.STR[((x%TS+TS)%TS)]*0;
            if(m.penhasco){ // lajes: cada uma com a beirada clara, a base roída e mato pendurado
              const q=X.W2[((Math.floor(x/3)*7)%TS+TS)%TS+TS*((rt*31)%TS)],al=fd+Math.round((X.W1[ti]-.5)*9),faixa=al<20?0:al<31?1:((al-31)%24+24)%24<13?0:1,fx=al<20?al/20:al<31?(al-20)/11:(((al-31)%24+24)%24)/24,um=A[rimK];
              let v=X.laje[((Math.floor(fd+x*.06+faixa*57)%TS+TS)%TS)*TS+((x+faixa*23)%TS+TS)%TS]+(fx>.86?1:0)+(rem<12?1:0);if(rem<3)v=5;col=p[cl(v,0,5)];
              const hg=3+Math.floor(q*9);if(fd<hg&&um!==MAT.rocktop)col=R.mat[um][0][fd===hg-1?4:fd>hg-4?3:fd<1?0:fd<3?1:2];else if(fd===hg)col=p[5];
              else if(faixa===1&&al<24&&q>.45&&um!==MAT.rocktop)col=R.mat[um][0][al<22?1:3];
              out[oy*w+i]=col;continue;}
            const s=Math.floor((fd+w1)%17);let v=cr;if(s===0)v=4;else if(s===1)v=Math.max(0,v-1);
            const dkn=fd<9?-1:rem<13?1:0;v=cl(v+dkn,0,4);if(rem<3)v=5;
            col=p[v];
            const hang=4+Math.floor(X.W2[ti%TS+TS*((rt*31)%TS)]*7); // beirada: o que está em cima pende um pouco
            const um=A[rimK];
            if(fd<hang&&um!==MAT.rocktop){col=R.mat[um][0][fd===hang-1?4:fd>hang-3?3:fd<1?0:1];}
            else if(fd===hang)col=p[4];
          }
          out[oy*w+i]=col;continue;
        }
        const am=A[k],info=INFO[am];
        const big=X.BIG[ti]*.5+X.BIG[((y*3%TS+TS)%TS)*TS+((x*3%TS+TS)%TS)]*.5+bay(x,y)*.12;
        const row=R.mat[am][info.hard?0:big>.60?2:big<.42?1:0];
        const tex=am===MAT.rocktop&&m.biome==="copa"?X.copa:am===MAT.rocktop&&m.biome==="concha"?X.nacar:X[TEXOF[am]];col=row[tex[ti]];
        // bordas entre materiais
        const pr=info.pr,An=A[k-W],Aw=A[k-1],Ae=A[k+1],As=A[k+W];
        const same=l;let hi=-1;
        if(INFO[An].pr>pr&&L[k-W]===same)hi=An;else if(INFO[Aw].pr>pr&&L[k-1]===same)hi=Aw;else if(INFO[Ae].pr>pr&&L[k+1]===same)hi=Ae;else if(INFO[As].pr>pr&&L[k+W]===same)hi=As;
        if(am===MAT.lava){const b1=An!==am||A[k-W*2]!==am;if(b1)col=R.face[0][5];else if(j>5&&A[k-W*4]!==am)col=row[4];else if(hi>=0||A[k-2]!==am||A[k+2]!==am||A[k+W*2]!==am)col=row[1];}
        else if(am===MAT.water){
          const b1=A[k-W*2]!==am||A[k-W*3]!==am||An!==am,b2=j>7&&(A[k-W*5]!==am||A[k-W*6]!==am);
          if(b1)col=m.icy?R.mat[MAT.ice][0][An!==am?4:1]:R.mat[MAT.dirt][0][An!==am?4:3];else if(b2)col=row[0];
          else if(hi>=0||A[k-2]!==am||A[k+2]!==am)col=row[1];
        }else if(hi>=0){col=R.mat[hi][0][hi===MAT.snow||hi===MAT.pave||hi===MAT.slab?4:4];if(hi===MAT.snow)col=R.mat[hi][0][3];}
        else if(!info.hard&&j>3&&INFO[A[k-W*2]].pr>pr&&INFO[A[k-W*2]].pr>4)col=shade(col,.80);
        else if(!info.hard&&j>4&&INFO[A[k-W*3]].pr>pr&&INFO[A[k-W*3]].pr>4)col=shade(col,.90);
        else if((am===MAT.pave||am===MAT.slab)&&!m.semfio){ // meio-fio: fiada de pedra clara na borda da rua, com junta e sombra
          const so=q=>{const z=INFO[A[q]];return z&&!z.hard&&A[q]!==am&&!z.wet&&A[q]!==MAT.pave&&L[q]===l;};let e=9;for(let q=1;q<=4&&e===9;q++)if(so(k-q)||so(k+q)||so(k-W*q)||(k+W*q<A.length&&so(k+W*q)))e=q;
          if(e<9)col=row[e===4?4:((x+y*3)%11+11)%11===0?3:e===1?1:0];}
        // desníveis vistos de lado e de trás
        const lw=L[k-1],le=L[k+1],ln=L[k-W],l5=L[k-6],l3=L[k-3];
        // encosta suave (dá para passar): só luz, sombra e tufos, sem beirada de pedra
        let soft=0;
        if(near3[tk]&&am!==MAT.rocktop&&am!==MAT.void&&!fs[tk]){
          let dW=99,dE=99,dN=99,uW=99,uE=99,uS=99,deep=0;const sd=q=>{const g=L[q]-l;if(g&&(A[q]===MAT.rocktop||A[q]===MAT.void))deep=1;return g;};
          for(let q=1;q<=10;q++){let g=sd(k-q);if(g<0&&dW>q)dW=q;else if(g>0&&uW>q)uW=q;g=sd(k+q);if(g<0&&dE>q)dE=q;else if(g>0&&uE>q)uE=q;g=sd(k-W*q);if(g<0&&dN>q)dN=q;if(q<9){g=sd(k+W*q);if(g>0&&uS>q)uS=q;}}
          const edge=Math.min(dW,dE,dN,uW,uE,uS);
          if(edge<=10&&!deep&&!castle(tk)){soft=1;const nq=X.N3[ti],j2=(X.W1[ti]-.5)*3;
            if(dE+j2<4)col=shade(col,.80);else if(dE+j2<9)col=shade(col,.90);
            else if(Math.min(dW,dN)+j2<3)col=lift(col,1.13);else if(Math.min(dW,dN)+j2<8)col=lift(col,1.06);
            if(uW+j2<3)col=shade(col,.78);else if(uW+j2<7)col=shade(col,.89);else if(Math.min(uE,uS)+j2<3)col=shade(col,.90);
            if(Math.min(dW,dE,dN)<=1&&nq>.60)col=row[4];else if(Math.min(dW,dE,dN)===2&&nq>.80)col=row[3];}
        }
        const cp=R.face[fs[tk]===1?1:fs[tk]===2?2:0];
        const top=am===MAT.rocktop||am===MAT.void;
        if(soft){}else if(lw<l||le<l||ln<l){col=top?R.mat[am][0][0]:cp[ln<l?4:lw<l?4:5];}
        else if(!top&&(L[k-2]<l||L[k+2]<l||L[k-3]<l||L[k+3]<l||L[k-W*2]<l||(j>3&&L[k-W*3]<l))){const q=X.N3[ti]>.5?1:0;col=cp[(L[k+2]<l||L[k+3]<l)?3+q:1+q];}
        else if(!top&&(L[k-4]<l||L[k+4]<l||(j>4&&L[k-W*4]<l)))col=cp[4];
        else if(lw>l||le>l){col=top?col:cp[5];}
        else if(l5>l||l3>l)col=shade(col,l3>l?.62:.74);
        else if(L[k+2]>l)col=shade(col,.80);
        if(len>0&&fd<len+9&&fd>=len&&!top)col=shade(col,fd<len+3?.58:fd<len+6?.72:.86);
        out[oy*w+i]=col;
      }
    }
    return out;
  }
  /* ---------- colisão do relevo ---------- */
  function faceAt(m,x,y){
    if(m.stair[y*m.w+x])return false;const l=m.lvl[y*m.w+x];
    for(let d=1;d<=2*(m.maxLvl||0);d++){const yy=y-d;if(yy<0)break;const u=m.lvl[yy*m.w+x];if(u>l&&d<=2*(u-l)&&drop(m,x,yy+1))return true;if(m.lvl[yy*m.w+x]<l)break;}
    return false;
  }
  root.hhWorldGround={slope,drop,T,FH,MAT,INFO,PAL,BIOME,rng,pnoise,textures,ramps,paint,faceAt};
  if(typeof module!=="undefined")module.exports=root.hhWorldGround;
})(typeof window!=="undefined"?window:globalThis);
