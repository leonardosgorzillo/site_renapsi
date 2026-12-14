/* =====================================================================
   DADOS DOS LOCAIS — textos e posições (as FOTOS NÃO precisam ser
   escritas aqui: basta colocar os arquivos na pasta fotos/ com o nome
   do local, veja o README.md).

   tipo: 'ref' (área verde existente), 'alta' ou 'media' (precisa de mais verde)
   lat/lng: posição APROXIMADA (nível de bairro). Confira no Google Maps.
   busca: texto usado nos links do Google Maps.
   fotoQ: termo da busca automática no Wikimedia Commons
          (usada só se o local não tiver nenhuma foto na pasta fotos/).
   fotos: opcional, só para fotos de LINKS externos com crédito.
   ===================================================================== */
var LOCAIS=[
 {id:'cantareira',nome:'Serra da Cantareira (Núcleo Cabuçu)',bairro:'Região norte',tipo:'ref',lat:-23.395,lng:-46.545,
  busca:'Parque Estadual da Cantareira Núcleo Cabuçu Guarulhos',fotoQ:'Parque Estadual da Cantareira Guarulhos',fotos:[],
  txt:'Grande reserva de Mata Atlântica ao norte da cidade. É a principal “caixa d’água” verde de Guarulhos, mas fica longe dos bairros mais adensados do sul e do leste.'},

 {id:'bosque',nome:'Bosque Maia',bairro:'Centro',tipo:'ref',lat:-23.4625,lng:-46.5270,
  busca:'Bosque Maia Guarulhos',fotoQ:'Bosque Maia Guarulhos',
  fotos:[
   {arquivo:'https://commons.wikimedia.org/wiki/Special:FilePath/Fotografia_hist%C3%B3rica_de_Guarulhos_70.jpg?width=640',
    credito:'Foto histórica do Bosque Maia (Av. Paulo Faccini), acervo de Guarulhos, via Wikimedia Commons.',
    link:'https://commons.wikimedia.org/wiki/File:Fotografia_hist%C3%B3rica_de_Guarulhos_70.jpg'}
  ],
  txt:'Criado em 1974 como Recanto Municipal da Árvore, tem cerca de 100 mil m² e é o maior parque urbano da cidade (fonte: Prefeitura de Guarulhos). Serve de referência do que uma área verde oferece: sombra, lazer e convivência.'},

 {id:'patos',nome:'Lago dos Patos (Lago da Vila Galvão)',bairro:'Vila Galvão',tipo:'ref',lat:-23.4410,lng:-46.5195,
  busca:'Lago dos Patos Vila Galvão Guarulhos',fotoQ:'Lago dos Patos Guarulhos',fotos:[],
  txt:'Conhecido como Lago dos Patos, tem cerca de 20,5 mil m² (fonte: Prefeitura de Guarulhos) e é uma das áreas verdes de lazer da região norte do centro. Mostra que, mesmo em bairros urbanizados, um espaço verde bem cuidado atrai moradores.'},

 {id:'getulio',nome:'Praça Getúlio Vargas',bairro:'Centro',tipo:'media',lat:-23.4543,lng:-46.5337,
  busca:'Praça Getúlio Vargas Guarulhos',fotoQ:'Praça Getúlio Vargas Guarulhos',fotos:[],
  txt:'Praça tradicional do centro, em área com muito comércio e circulação. Hipótese: grande parte da superfície é pavimentada e pode ganhar mais árvores de sombra e canteiros permeáveis.'},

 {id:'pimentas',nome:'Pimentas',bairro:'Pimentas',tipo:'alta',lat:-23.4600,lng:-46.4150,
  busca:'praças em Pimentas Guarulhos',fotoQ:'Pimentas Guarulhos',fotos:[],
  txt:'Bairro grande e densamente ocupado, no leste da cidade. Hipótese: faltam praças arborizadas perto das moradias e há ruas com pouca sombra. Verificar praças, campinhos e terrenos ociosos.'},

 {id:'bonsucesso',nome:'Bonsucesso',bairro:'Bonsucesso',tipo:'alta',lat:-23.4350,lng:-46.4330,
  busca:'praças em Bonsucesso Guarulhos',fotoQ:'Bonsucesso Guarulhos',fotos:[],
  txt:'Região de crescimento rápido no leste. Hipótese: muita área construída e poucos espaços de lazer ao ar livre com vegetação. Verificar escolas, praças e áreas livres do entorno.'},

 {id:'cumbica',nome:'Cumbica',bairro:'Cumbica',tipo:'media',lat:-23.4450,lng:-46.4950,
  busca:'praças em Cumbica Guarulhos',fotoQ:'Cumbica Guarulhos',fotos:[],
  txt:'Bairro próximo ao aeroporto, com vias de grande movimento e áreas industriais. Hipótese: ruas e avenidas com pouca arborização e calor intenso no verão.'},

 {id:'cecap',nome:'Cecap',bairro:'Cecap / Parque Cecap',tipo:'media',lat:-23.4570,lng:-46.4990,
  busca:'praças no Cecap Guarulhos',fotoQ:'Cecap Guarulhos',fotos:[],
  txt:'Conjunto habitacional com muitos prédios. Hipótese: áreas comuns e praças entre os blocos podem receber mais árvores e jardins comunitários.'},

 {id:'taboao',nome:'Taboão',bairro:'Taboão',tipo:'alta',lat:-23.4830,lng:-46.5200,
  busca:'praças em Taboão Guarulhos',fotoQ:'Taboão Guarulhos',fotos:[],
  txt:'Bairro residencial e comercial ao sul do centro. Hipótese: pouca cobertura de árvores nas ruas e poucas praças. Verificar também pontos de alagamento próximos.'},

 {id:'galvao',nome:'Vila Galvão (ruas e calçadas)',bairro:'Vila Galvão',tipo:'media',lat:-23.4380,lng:-46.5180,
  busca:'praças em Vila Galvão Guarulhos',fotoQ:'Vila Galvão Guarulhos',fotos:[],
  txt:'Bairro bastante urbanizado ao norte do centro. Tem o Lago dos Patos, mas a hipótese é que as ruas e calçadas mais afastadas do lago tenham pouca arborização. Conferir se o verde chega a todo o bairro.'}
];
