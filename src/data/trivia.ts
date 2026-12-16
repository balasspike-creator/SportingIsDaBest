import type { Locale, LocalizedText } from '../types'

const DAILY_FACT_DISMISS_KEY = 'sporting_ar_fact_dismissed_v1'

export interface ClubFact {
  id: string
  year: number
  month: number
  day?: number
  category: 'anniversary' | 'record' | 'trophy' | 'origin'
  badge: LocalizedText
  title: LocalizedText
  body: LocalizedText
  linkedLegendId?: string
}

export interface MatchdayTrail {
  id: string
  durationMin: number
  icon: string
  title: LocalizedText
  subtitle: LocalizedText
  legendIds: string[]
}

export interface StarterMemory {
  id: string
  legendId: string
  author: string
  tag: LocalizedText
  text: LocalizedText
  yearLabel: string
}

export interface PhysicalComparison {
  legendId: string
  meters: number
  headline: LocalizedText
  description: LocalizedText
  endFlag: LocalizedText
  markers: Array<{ m: number; label: LocalizedText }>
}

export const FIVE_VIOLINS_IDS = [
  'placa-peyroteo',
  'placa-jose-travassos',
  'placa-albano',
  'placa-jesus-correia',
  'placa-manuel-vasques',
] as const

export const ERA_COMPARISONS: Record<string, LocalizedText> = {
  'placa-carlos-lopes': {
    pt: '1985: sapatilhas simples e asfalto duro (2:07:12) · Hoje: placas de carbono e hidratação ao km.',
    en: '1985: classic flats & bare tarmac (2:07:12) · Today: carbon-plate shoes & metered fueling.',
    es: '1985: zapatillas clásicas y asfalto puro (2:07:12) · Hoy: placa de carbono y telemetría.',
  },
  'placa-moniz-pereira': {
    pt: '1950–80: cronómetro mecânico e pista de cinza · Hoje: sensores de passada e análise vídeo 3D.',
    en: '1950s–80s: mechanical stopwatches & cinder tracks · Today: force plates & 3D biomechanics.',
    es: '1950–80: cronómetro manual y ceniza · Hoy: sensores y biomecánica 3D.',
  },
  'placa-joaquim-agostinho': {
    pt: '1978: aço pesado de 10 kg e mudanças no quadro · Hoje: carbono de 6,8 kg e medidores de potência.',
    en: '1978: 10 kg steel frame & downtube shifters · Today: 6.8 kg carbon & live power meters.',
    es: '1978: bicicleta de acero de 10 kg · Hoy: carbono de 6,8 kg y potenciómetros.',
  },
  'placa-naide-gomes': {
    pt: '2004–08: 2 ouros mundiais com 4,76 m/s de impulsão · Hoje: pistas Mondo de nova geração.',
    en: '2004–08: 2 world indoor golds on classic boards · Today: next-gen Mondo spring tracks.',
    es: '2004–08: 2 oros mundiales · Hoy: pistas Mondo de última generación.',
  },
  'placa-patricia-mamona': {
    pt: 'Tóquio 2020: 15,01 m (prata) · Hoje: recorde de Portugal que inspira a nova geração olímpica.',
    en: 'Tokyo 2020: 15.01m Olympic silver · Today: Portugal’s benchmark inspiring young jumpers.',
    es: 'Tokio 2020: 15,01 m plata olímpica · Hoy: referencia del atletismo portugués.',
  },
  'placa-francis-obikwelu': {
    pt: 'Atenas 2004: 9,86 s (recorde da Europa) · Hoje: velocidade média de 36,5 km/h nos 100 m.',
    en: 'Athens 2004: 9.86s European record · Today: 36.5 km/h average sprint speed over 100m.',
    es: 'Atenas 2004: 9,86 s récord de Europa · Hoy: 36,5 km/h de velocidad media.',
  },
  'placa-joao-rocha': {
    pt: '1973–86: «Presidente do Ecletismo» no antigo pavilhão · Hoje: Pavilhão João Rocha moderno (2017).',
    en: '1973–86: multi-sport powerhouse vision · Today: the modern João Rocha Arena opened in 2017.',
    es: '1973–86: visión ecléctica · Hoy: el moderno Pabellón João Rocha (2017).',
  },
  'placa-stromp': {
    pt: '1906–24: camisola bipartida de algodão e relva irregular · Hoje: património vivo nos Prémios Stromp.',
    en: '1906–24: cotton halved kit & rough pitches · Today: living heritage via the Stromp Prizes.',
    es: '1906–24: camiseta bipartida de algodón · Hoy: legado vivo en los Premios Stromp.',
  },
  'placa-yazalde': {
    pt: '1973/74: 46 golos sem VAR e campos pesados · Hoje: recorde absoluto ainda intocado em Portugal.',
    en: '1973/74: 46 league goals without VAR or lush turf · Today: still unbroken Portuguese record.',
    es: '1973/74: 46 goles sin VAR · Hoy: récord histórico intacto en Portugal.',
  },
  'placa-rui-jordao': {
    pt: '1977–87: elegância aérea e 31 golos numa Liga · Hoje: referência eterna de ponta-de-lança.',
    en: '1977–87: aerial grace & 31-goal title run · Today: timeless blueprint of a complete forward.',
    es: '1977–87: 31 goles en una Liga · Hoy: referente eterno de delantero.',
  },
  'placa-cristiano-ronaldo': {
    pt: '2002: estreia aos 17 anos em Alvalade · Hoje: Porta 7 e 5 Bolas de Ouro formadas no clube.',
    en: '2002: debut at age 17 at Alvalade · Today: Gate 7 honoring 5 Ballons d’Or from the Academy.',
    es: '2002: debut con 17 años · Hoy: Puerta 7 y 5 Balones de Oro nacidos en la Academia.',
  },
  'placa-peyroteo': {
    pt: '1940s: bola de couro pesada e zero substituições · Hoje: 1,63 golos/jogo segue inalcançável.',
    en: '1940s: heavy laced leather ball & no subs · Today: 1.63 goals/game remains untouchable.',
    es: '1940s: balón de cuero pesado sin cambios · Hoy: 1,63 goles/partido sigue siendo irrepetible.',
  },
  'placa-luis-figo': {
    pt: '1989–95: magia nas alas do antigo Alvalade · Hoje: 1.ª Bola de Ouro da formação leonina.',
    en: '1989–95: wing magic in old Alvalade · Today: Sporting Academy’s first Ballon d’Or icon.',
    es: '1989–95: magia en el viejo Alvalade · Hoy: primer Balón de Oro de la Academia.',
  },
  'placa-jose-alvalade': {
    pt: '1906: um campo emprestado e um sonho europeu · Hoje: complexo desportivo de referência mundial.',
    en: '1906: a borrowed field and a European dream · Today: a global multi-sport landmark.',
    es: '1906: un campo prestado y un sueño europeo · Hoy: complejo deportivo de referencia.',
  },
  'placa-visconde-alvalade': {
    pt: '1906–10: mecenato visionário na Quinta das Mouras · Hoje: a estátua do Leão na rotunda.',
    en: '1906–10: visionary patron of Quinta das Mouras · Today: Lion roundabout centerpiece.',
    es: '1906–10: mecenas visionario · Hoy: monumento del León en la rotonda.',
  },
}

/**
 * 34 verified Sporting CP historical milestones covering every month of the year.
 */
export const CLUB_FACTS: ClubFact[] = [
  // JANUARY
  {
    id: 'visconde-transicao-1910',
    year: 1910,
    month: 1,
    day: 4,
    category: 'origin',
    badge: { pt: 'Presidência Fundadora', en: 'Founding Leadership', es: 'Liderazgo Fundador' },
    title: {
      pt: 'O legado do 1.º Presidente',
      en: 'The legacy of the 1st President',
      es: 'El legado del 1.er Presidente',
    },
    body: {
      pt: 'A 4 de janeiro de 1910, o Visconde de Alvalade deixou a presidência da direção para liderar a Assembleia Geral, consolidando as bases do clube.',
      en: 'On January 4, 1910, Viscount Alvalade transitioned from club president to head of the General Assembly after securing Sporting’s early foundations.',
      es: 'El 4 de enero de 1910, el Vizconde de Alvalade pasó a presidir la Asamblea General tras cimentar los primeros años del club.',
    },
    linkedLegendId: 'placa-visconde-alvalade',
  },
  {
    id: 'albano-selecao-1947',
    year: 1947,
    month: 1,
    day: 5,
    category: 'anniversary',
    badge: { pt: 'Cinco Violinos', en: 'Five Violins', es: 'Cinco Violines' },
    title: {
      pt: 'O «Violino do Seixal» na Seleção',
      en: 'The “Violin from Seixal” debuts for Portugal',
      es: 'El «Violín de Seixal» con Portugal',
    },
    body: {
      pt: 'A 5 de janeiro de 1947, o extremo Albano estreou-se por Portugal, levando a velocidade dos Cinco Violinos ao palco internacional.',
      en: 'On January 5, 1947, winger Albano earned his first Portugal cap, carrying the Five Violins’ flair onto the international stage.',
      es: 'El 5 de enero de 1947, Albano debutó con Portugal llevando la magia de los Cinco Violines a la selección.',
    },
    linkedLegendId: 'placa-albano',
  },
  // FEBRUARY
  {
    id: 'primeiro-jogo-1907',
    year: 1907,
    month: 2,
    day: 3,
    category: 'origin',
    badge: { pt: 'Primeiro Jogo', en: 'First Match', es: 'Primer Partido' },
    title: {
      pt: 'O 1.º jogo oficial de futebol',
      en: 'Sporting’s first official football match',
      es: 'El primer partido oficial de fútbol',
    },
    body: {
      pt: 'A 3 de fevereiro de 1907, o Sporting CP disputou o primeiro jogo oficial da sua história frente ao Cruz Negra — o arranque de uma caminhada centenária.',
      en: 'On February 3, 1907, Sporting CP played its very first official football match against Cruz Negra — beginning a century-long legacy.',
      es: 'El 3 de febrero de 1907 el Sporting CP jugó el primer partido oficial de su historia ante el Cruz Negra.',
    },
    linkedLegendId: 'placa-jose-alvalade',
  },
  {
    id: 'moniz-pereira-1921',
    year: 1921,
    month: 2,
    day: 11,
    category: 'anniversary',
    badge: { pt: 'Senhor Atletismo', en: 'Mr. Athletics', es: 'Señor Atletismo' },
    title: {
      pt: 'Nasceu o mestre dos campeões olímpicos',
      en: 'Birth of the Olympic champion maker',
      es: 'Nace el maestro de campeones olímpicos',
    },
    body: {
      pt: 'Em 11 de fevereiro de 1921 nasceu Mário Moniz Pereira, figura maior do atletismo leonino e presente em 12 Jogos Olímpicos.',
      en: 'Born February 11, 1921, Mário Moniz Pereira became the soul of Portuguese athletics, attending 12 Olympic Games.',
      es: 'El 11 de febrero de 1921 nació Mário Moniz Pereira, alma del atletismo leonino y presente en 12 Juegos Olímpicos.',
    },
    linkedLegendId: 'placa-moniz-pereira',
  },
  {
    id: 'carlos-lopes-nascimento-1947',
    year: 1947,
    month: 2,
    day: 18,
    category: 'anniversary',
    badge: { pt: 'Lenda Olímpica', en: 'Olympic Legend', es: 'Leyenda Olímpica' },
    title: {
      pt: 'Nasceu Carlos Lopes em Vildemoinhos',
      en: 'Carlos Lopes is born in Vildemoinhos',
      es: 'Nace Carlos Lopes en Vildemoinhos',
    },
    body: {
      pt: 'A 18 de fevereiro de 1947 nasceu o atleta que daria a Portugal o primeiro ouro olímpico (1984) e bateria o recorde mundial da maratona (1985).',
      en: 'Born February 18, 1947, Carlos Lopes went on to win Portugal’s first Olympic gold (1984) and break the marathon world record (1985).',
      es: 'El 18 de febrero de 1947 nació quien daría a Portugal su primer oro olímpico y el récord mundial de maratón.',
    },
    linkedLegendId: 'placa-carlos-lopes',
  },
  // MARCH
  {
    id: 'naide-budapeste-2004',
    year: 2004,
    month: 3,
    day: 5,
    category: 'trophy',
    badge: { pt: 'Ouro Mundial', en: 'World Gold', es: 'Oro Mundial' },
    title: {
      pt: 'Naide Gomes campeã do mundo em Budapeste',
      en: 'Naide Gomes wins World Indoor pentathlon gold',
      es: 'Naide Gomes campeona mundial en Budapest',
    },
    body: {
      pt: 'A 5 de março de 2004, em Budapeste, Naide Gomes conquistou o ouro mundial de pista coberta no pentatlo — a 1.ª das suas duas coroas mundiais.',
      en: 'On March 5, 2004 in Budapest, Naide Gomes claimed World Indoor gold in the pentathlon — the first of her two world indoor crowns.',
      es: 'El 5 de marzo de 2004 en Budapest, Naide Gomes conquistó el oro mundial en pista cubierta en pentatlón.',
    },
    linkedLegendId: 'placa-naide-gomes',
  },
  {
    id: 'naide-valencia-2008',
    year: 2008,
    month: 3,
    day: 9,
    category: 'trophy',
    badge: { pt: 'Bicampeã Mundial', en: '2× World Champion', es: 'Bicampeona Mundial' },
    title: {
      pt: 'Ouro no salto em comprimento em Valência',
      en: 'Long jump gold in Valencia',
      es: 'Oro en longitud en Valencia',
    },
    body: {
      pt: 'A 9 de março de 2008, Naide Gomes sagrou-se bicampeã mundial de pista coberta ao vencer o salto em comprimento em Valência.',
      en: 'On March 9, 2008, Naide Gomes became a two-time World Indoor champion by capturing long jump gold in Valencia.',
      es: 'El 9 de marzo de 2008, Naide Gomes ganó el oro mundial de salto de longitud en Valencia.',
    },
    linkedLegendId: 'placa-naide-gomes',
  },
  {
    id: 'peyroteo-socio-9-2018',
    year: 2018,
    month: 3,
    day: 10,
    category: 'record',
    badge: { pt: 'Média Imortal', en: 'Immortal Strike Rate', es: 'Promedio Inmortal' },
    title: {
      pt: '544 golos em 334 jogos oficiais',
      en: '544 goals in 334 official games',
      es: '544 goles en 334 partidos oficiales',
    },
    body: {
      pt: 'Fernando Peyroteo mantém uma média espantosa de 1,63 golos por jogo oficial e foi eternizado em março de 2018 como sócio n.º 9 perpétuo.',
      en: 'Fernando Peyroteo averaged an astonishing 1.63 goals per official match and became perpetual Member #9 in March 2018.',
      es: 'Fernando Peyroteo promedió 1,63 goles por partido y fue nombrado socio n.º 9 perpetuo en marzo de 2018.',
    },
    linkedLegendId: 'placa-peyroteo',
  },
  // APRIL
  {
    id: 'carlos-lopes-wr-1985',
    year: 1985,
    month: 4,
    day: 20,
    category: 'record',
    badge: { pt: 'Recorde Mundial', en: 'World Record', es: 'Récord Mundial' },
    title: {
      pt: 'Primeiro homem abaixo das 2h08m',
      en: 'First runner under 2:08:00',
      es: 'Primero en bajar de las 2h08m',
    },
    body: {
      pt: 'A 20 de abril de 1985, em Roterdão, Carlos Lopes pulverizou o recorde do mundo da maratona com 2h07m12s (ritmo médio de 3:01 min/km).',
      en: 'On April 20, 1985 in Rotterdam, Carlos Lopes shattered the marathon world record in 2:07:12 (3:01 min/km pace).',
      es: 'El 20 de abril de 1985 en Róterdam, Carlos Lopes batió el récord mundial de maratón en 2:07:12.',
    },
    linkedLegendId: 'placa-carlos-lopes',
  },
  {
    id: 'futsal-champions-2019',
    year: 2019,
    month: 4,
    day: 28,
    category: 'trophy',
    badge: { pt: 'Reis da Europa', en: 'Kings of Europe', es: 'Reyes de Europa' },
    title: {
      pt: '1.ª Liga dos Campeões de Futsal',
      en: 'First UEFA Futsal Champions League',
      es: 'Primera Champions de Fútbol Sala',
    },
    body: {
      pt: 'A 28 de abril de 2019, em Almaty, o Sporting CP bateu o Kairat (2-1) e ergueu a primeira UEFA Futsal Champions League da sua história.',
      en: 'On April 28, 2019 in Almaty, Sporting CP defeated Kairat 2–1 to lift its first UEFA Futsal Champions League crown.',
      es: 'El 28 de abril de 2019 en Almaty, el Sporting venció al Kairat (2-1) para ganar su primera Champions de fútbol sala.',
    },
    linkedLegendId: 'placa-joao-rocha',
  },
  // MAY
  {
    id: 'futsal-champions-2021',
    year: 2021,
    month: 5,
    day: 3,
    category: 'trophy',
    badge: { pt: 'Bicampeões Europeus', en: '2× European Champions', es: 'Bicampeones de Europa' },
    title: {
      pt: 'Reviravolta épica 4-3 frente ao Barcelona',
      en: 'Epic 4–3 comeback vs Barcelona',
      es: 'Épica remontada 4-3 al Barcelona',
    },
    body: {
      pt: 'A 3 de maio de 2021, em Zadar, o Sporting virou um 0-2 para 4-3 diante do Barcelona e conquistou a sua 2.ª UEFA Futsal Champions League.',
      en: 'On May 3, 2021 in Zadar, Sporting overturned a 0–2 deficit to beat Barcelona 4–3 for a second European futsal crown.',
      es: 'El 3 de mayo de 2021 en Zadar, el Sporting remontó un 0-2 para vencer 4-3 al Barcelona y ser bicampeón europeo.',
    },
    linkedLegendId: 'placa-joao-rocha',
  },
  {
    id: 'liga-2024',
    year: 2024,
    month: 5,
    day: 5,
    category: 'trophy',
    badge: { pt: 'Campeão Nacional', en: 'League Champions', es: 'Campeón de Liga' },
    title: {
      pt: 'Festa do 20.º título nacional',
      en: 'Celebration of the 20th league crown',
      es: 'Celebración de la 20.ª Liga',
    },
    body: {
      pt: 'A 5 de maio de 2024, o Sporting CP confirmou matematicamente o título da Primeira Liga 2023/24 com duas jornadas de antecedência.',
      en: 'On May 5, 2024, Sporting CP mathematically clinched the 2023–24 Primeira Liga title with two matchdays to spare.',
      es: 'El 5 de mayo de 2024, el Sporting CP confirmó el título de Liga 2023/24 con dos jornadas de antelación.',
    },
    linkedLegendId: 'placa-cristiano-ronaldo',
  },
  {
    id: 'liga-2021',
    year: 2021,
    month: 5,
    day: 11,
    category: 'trophy',
    badge: { pt: 'Noite Inesquecível', en: 'Unforgettable Night', es: 'Noche Inolvidable' },
    title: {
      pt: 'Campeões 2020/21 em Alvalade',
      en: '2020–21 Champions at Alvalade',
      es: 'Campeones 2020/21 en Alvalade',
    },
    body: {
      pt: 'A 11 de maio de 2021, um triunfo por 1-0 frente ao Boavista devolveu o título nacional ao Estádio José Alvalade após 19 anos.',
      en: 'On May 11, 2021, a 1–0 win over Boavista brought the Portuguese league trophy back to Alvalade after 19 years.',
      es: 'El 11 de mayo de 2021, un 1-0 ante el Boavista devolvió la Liga a Alvalade tras 19 años.',
    },
    linkedLegendId: 'placa-manuel-fernandes',
  },
  {
    id: 'taca-das-tacas-1964',
    year: 1964,
    month: 5,
    day: 15,
    category: 'trophy',
    badge: { pt: 'Glória Europeia', en: 'European Glory', es: 'Gloria Europea' },
    title: {
      pt: 'O «Cantinho do Morais» em Antuérpia',
      en: 'The “Cantinho do Morais” in Antwerp',
      es: 'El «Cantinho do Morais» en Amberes',
    },
    body: {
      pt: 'A 15 de maio de 1964, João Morais marcou diretamente de pontapé de canto frente ao MTK Budapeste, dando a Taça das Taças ao Sporting CP.',
      en: 'On May 15, 1964, João Morais curled a corner straight into the net against MTK Budapest to win the European Cup Winners’ Cup.',
      es: 'El 15 de mayo de 1964, João Morais marcó un gol olímpico ante el MTK Budapest para ganar la Recopa.',
    },
    linkedLegendId: 'placa-joao-morais',
  },
  {
    id: 'yazalde-bota-ouro-1974',
    year: 1974,
    month: 5,
    day: 19,
    category: 'record',
    badge: { pt: 'Bota de Ouro UEFA', en: 'UEFA Golden Shoe', es: 'Bota de Oro UEFA' },
    title: {
      pt: '46 golos numa só Liga!',
      en: '46 goals in a single league season!',
      es: '¡46 goles en una sola Liga!',
    },
    body: {
      pt: 'Em 1973/74, Héctor Yazalde estabeleceu o recorde absoluto de golos numa edição do campeonato português (46) e conquistou a Bota de Ouro.',
      en: 'In 1973/74, Héctor Yazalde set the still-unbroken Portuguese league record of 46 goals, winning Europe’s Golden Shoe.',
      es: 'En 1973/74, Héctor Yazalde firmó 46 goles en Liga y conquistó la Bota de Oro europea.',
    },
    linkedLegendId: 'placa-yazalde',
  },
  // JUNE
  {
    id: 'livramento-1977',
    year: 1977,
    month: 6,
    day: 4,
    category: 'trophy',
    badge: { pt: 'Hóquei Europeu', en: 'European Roller Hockey', es: 'Hockey Europeo' },
    title: {
      pt: 'A Equipa Maravilha conquista a Europa',
      en: 'The Dream Team conquers Europe',
      es: 'El Equipo Maravilla conquista Europa',
    },
    body: {
      pt: 'Com António Livramento no rinque, o Sporting ergueu a Taça dos Campeões Europeus de hóquei em patins na época 1976/77.',
      en: 'With António Livramento leading on the rink, Sporting won the 1976/77 European Champions Cup in roller hockey.',
      es: 'Con António Livramento, el Sporting conquistó la Copa de Europa de hockey sobre patines 1976/77.',
    },
    linkedLegendId: 'placa-antonio-livramento',
  },
  {
    id: 'antigo-alvalade-1956',
    year: 1956,
    month: 6,
    day: 10,
    category: 'origin',
    badge: { pt: 'Catedral Verde', en: 'Green Cathedral', es: 'Catedral Verde' },
    title: {
      pt: 'Inauguração do antigo Estádio José Alvalade',
      en: 'Opening of the original José Alvalade Stadium',
      es: 'Inauguración del antiguo Estadio José Alvalade',
    },
    body: {
      pt: 'A 10 de junho de 1956 abriu portas o mítico Estádio José Alvalade, palco de gerações de glória até 2003.',
      en: 'On June 10, 1956, the legendary original Estádio José Alvalade opened its doors, hosting unforgettable Sporting nights until 2003.',
      es: 'El 10 de junio de 1956 abrió el mítico antiguo Estadio José Alvalade, hogar leonino hasta 2003.',
    },
    linkedLegendId: 'placa-hilario',
  },
  {
    id: 'pavilhao-2017',
    year: 2017,
    month: 6,
    day: 21,
    category: 'origin',
    badge: { pt: 'Casa das Modalidades', en: 'Home of Indoor Sports', es: 'Casa de las Modalidades' },
    title: {
      pt: 'Abertura do Pavilhão João Rocha',
      en: 'Opening of Pavilhão João Rocha',
      es: 'Apertura del Pabellón João Rocha',
    },
    body: {
      pt: 'Inaugurado a 21 de junho de 2017 graças ao apoio dos sócios na «Missão Pavilhão», trouxe o Passeio da Fama para Alvalade.',
      en: 'Opened June 21, 2017 with fan backing via Missão Pavilhão, creating the Walk of Fame around the arena.',
      es: 'Inaugurado el 21 de junio de 2017 gracias a Missão Pavilhão, dio vida al Paseo de la Fama.',
    },
    linkedLegendId: 'placa-joao-rocha',
  },
  {
    id: 'primeiro-campeonato-1923',
    year: 1923,
    month: 6,
    day: 24,
    category: 'trophy',
    badge: { pt: '1.º Título Nacional', en: '1st National Crown', es: '1.er Título Nacional' },
    title: {
      pt: 'Campeões de Portugal em Faro',
      en: 'Champions of Portugal in Faro',
      es: 'Campeones de Portugal en Faro',
    },
    body: {
      pt: 'A 24 de junho de 1923, o Sporting derrotou a Académica por 3-0 e conquistou o primeiro Campeonato de Portugal da sua história.',
      en: 'On June 24, 1923, Sporting defeated Académica 3–0 to win the very first Campeonato de Portugal in club history.',
      es: 'El 24 de junio de 1923 el Sporting venció 3-0 a la Académica y conquistó su primer Campeonato de Portugal.',
    },
    linkedLegendId: 'placa-stromp',
  },
  // JULY
  {
    id: 'fundacao-1906',
    year: 1906,
    month: 7,
    day: 1,
    category: 'origin',
    badge: { pt: 'Origem Leonina', en: 'Club Origins', es: 'Orígenes Leoninos' },
    title: {
      pt: '«Tão grande como os maiores da Europa»',
      en: '“As great as the greatest in Europe”',
      es: '«Tan grande como los mayores de Europa»',
    },
    body: {
      pt: 'A 1 de julho de 1906 nascia o Sporting Clube de Portugal, impulsionado por José Alvalade e pelo apoio decisivo do Visconde de Alvalade.',
      en: 'On July 1, 1906 Sporting Clube de Portugal was founded, fueled by José Alvalade’s vision and his grandfather’s support.',
      es: 'El 1 de julio de 1906 nacía el Sporting Clube de Portugal gracias a José Alvalade y al Vizconde de Alvalade.',
    },
    linkedLegendId: 'placa-jose-alvalade',
  },
  {
    id: 'mamede-wr-1984',
    year: 1984,
    month: 7,
    day: 2,
    category: 'record',
    badge: { pt: 'Recorde Mundial', en: 'World Record', es: 'Récord Mundial' },
    title: {
      pt: '27:13.81 nos 10 000 metros!',
      en: '27:13.81 in the 10,000 metres!',
      es: '¡27:13.81 en los 10.000 metros!',
    },
    body: {
      pt: 'A 2 de julho de 1984, em Estocolmo, Fernando Mamede bateu o recorde do mundo dos 10 000 metros sob orientação do Prof. Moniz Pereira.',
      en: 'On July 2, 1984 in Stockholm, Fernando Mamede broke the 10,000m world record under coach Mário Moniz Pereira.',
      es: 'El 2 de julio de 1984 en Estocolmo, Fernando Mamede batió el récord mundial de 10.000 m.',
    },
    linkedLegendId: 'placa-fernando-mamede',
  },
  {
    id: 'agostinho-tour-1978',
    year: 1978,
    month: 7,
    day: 23,
    category: 'record',
    badge: { pt: 'Pódio do Tour', en: 'Tour Podium', es: 'Podio del Tour' },
    title: {
      pt: 'Joaquim Agostinho no pódio de Paris',
      en: 'Joaquim Agostinho stands on the Paris podium',
      es: 'Joaquim Agostinho en el podio de París',
    },
    body: {
      pt: 'A 23 de julho de 1978, Joaquim Agostinho fechou o 3.º lugar do Tour de France — feito histórico que repetiria no ano seguinte!',
      en: 'On July 23, 1978, Joaquim Agostinho sealed 3rd overall at the Tour de France — a feat he repeated in 1979!',
      es: 'El 23 de julio de 1978, Joaquim Agostinho subió al 3.er puesto del Tour de Francia (¡y repitió en 1979!).',
    },
    linkedLegendId: 'placa-joaquim-agostinho',
  },
  // AUGUST
  {
    id: 'mamona-toquio-2021',
    year: 2021,
    month: 8,
    day: 1,
    category: 'record',
    badge: { pt: 'Barreira dos 15 m', en: '15-Metre Barrier', es: 'Barrera de los 15 m' },
    title: {
      pt: '15,01 m no triplo salto olímpico',
      en: '15.01m Olympic triple jump',
      es: '15,01 m en triple salto olímpico',
    },
    body: {
      pt: 'A 1 de agosto de 2021, em Tóquio, Patrícia Mamona tornou-se a primeira portuguesa acima dos 15 m e levou a prata olímpica.',
      en: 'On August 1, 2021 in Tokyo, Patrícia Mamona became the first Portuguese woman over 15m, claiming Olympic silver.',
      es: 'El 1 de agosto de 2021 en Tokio, Patrícia Mamona superó los 15 m y ganó la plata olímpica.',
    },
    linkedLegendId: 'placa-patricia-mamona',
  },
  {
    id: 'novo-alvalade-2003',
    year: 2003,
    month: 8,
    day: 6,
    category: 'origin',
    badge: { pt: 'Nova Casa', en: 'New Home', es: 'Nueva Casa' },
    title: {
      pt: 'Abertura do atual Estádio José Alvalade',
      en: 'Opening of today’s Estádio José Alvalade',
      es: 'Inauguración del actual Estadio José Alvalade',
    },
    body: {
      pt: 'A 6 de agosto de 2003, o novo Estádio José Alvalade estreou-se com vitória 3-1 frente ao Manchester United — noite que lançou Cristiano Ronaldo!',
      en: 'On August 6, 2003, the new José Alvalade Stadium opened with a 3–1 win over Manchester United — the night Cristiano Ronaldo dazzled Europe!',
      es: 'El 6 de agosto de 2003 el nuevo Alvalade abrió con un 3-1 al Manchester United en la noche que lanzó a Cristiano Ronaldo.',
    },
    linkedLegendId: 'placa-cristiano-ronaldo',
  },
  {
    id: 'carlos-lopes-ouro-1984',
    year: 1984,
    month: 8,
    day: 12,
    category: 'trophy',
    badge: { pt: 'Ouro Olímpico', en: 'Olympic Gold', es: 'Oro Olímpico' },
    title: {
      pt: 'O 1.º ouro olímpico de Portugal',
      en: 'Portugal’s first Olympic gold',
      es: 'El primer oro olímpico de Portugal',
    },
    body: {
      pt: 'A 12 de agosto de 1984, em Los Angeles, Carlos Lopes venceu a maratona aos 37 anos em 2h09m21s — recorde olímpico por 24 anos!',
      en: 'On August 12, 1984 in Los Angeles, 37-year-old Carlos Lopes won the marathon in 2:09:21 — an Olympic record for 24 years!',
      es: 'El 12 de agosto de 1984 en Los Ángeles, Carlos Lopes ganó el maratón en 2:09:21 (récord olímpico 24 años).',
    },
    linkedLegendId: 'placa-carlos-lopes',
  },
  {
    id: 'travassos-europa-1955',
    year: 1955,
    month: 8,
    day: 13,
    category: 'record',
    badge: { pt: 'Zé da Europa', en: 'Zé da Europa', es: 'Zé da Europa' },
    title: {
      pt: '1.º português na Seleção da Europa',
      en: 'First Portuguese player in a Europe XI',
      es: '1.er portugués en una Selección de Europa',
    },
    body: {
      pt: 'A 13 de agosto de 1955, em Belfast, José Travassos alinhou pelo Resto da Europa frente à Grã-Bretanha (4-1), eternizando a alcunha «Zé da Europa».',
      en: 'On August 13, 1955 in Belfast, José Travassos starred for a Rest of Europe XI (4–1 vs Great Britain), earning the nickname “Zé da Europa.”',
      es: 'El 13 de agosto de 1955 en Belfast, José Travassos jugó con el Resto de Europa (4-1) y se ganó el apodo «Zé da Europa».',
    },
    linkedLegendId: 'placa-jose-travassos',
  },
  {
    id: 'obikwelu-atenas-2004',
    year: 2004,
    month: 8,
    day: 22,
    category: 'record',
    badge: { pt: 'Velocidade Europeia', en: 'European Speed', es: 'Velocidad Europea' },
    title: {
      pt: '9,86 s nos 100 m em Atenas',
      en: '9.86s in the Athens 100m',
      es: '9,86 s en los 100 m de Atenas',
    },
    body: {
      pt: 'A 22 de agosto de 2004, nos Jogos Olímpicos de Atenas, Francis Obikwelu conquistou a prata com 9,86 s — então novo recorde da Europa!',
      en: 'On August 22, 2004 at the Athens Olympics, Francis Obikwelu won 100m silver in 9.86s — setting a European record!',
      es: 'El 22 de agosto de 2004 en Atenas, Francis Obikwelu logró la plata en 100 m con 9,86 s, récord de Europa.',
    },
    linkedLegendId: 'placa-francis-obikwelu',
  },
  // SEPTEMBER
  {
    id: 'peyroteo-estreia-1937',
    year: 1937,
    month: 9,
    day: 12,
    category: 'anniversary',
    badge: { pt: 'Estreia Lendária', en: 'Legendary Debut', es: 'Debut Legendario' },
    title: {
      pt: 'Peyroteo estreia-se com 2 golos ao Benfica',
      en: 'Peyroteo debuts with a brace vs Benfica',
      es: 'Peyroteo debuta con doblete al Benfica',
    },
    body: {
      pt: 'A 12 de setembro de 1937, Fernando Peyroteo fez o seu primeiro jogo oficial pelo Sporting CP e assinou logo dois golos frente ao rival Benfica!',
      en: 'On September 12, 1937, Fernando Peyroteo made his official Sporting CP debut by striking twice against rivals Benfica!',
      es: 'El 12 de septiembre de 1937, Fernando Peyroteo debutó oficialmente con dos goles frente al Benfica.',
    },
    linkedLegendId: 'placa-peyroteo',
  },
  // OCTOBER
  {
    id: 'damas-nascimento-1947',
    year: 1947,
    month: 10,
    day: 8,
    category: 'anniversary',
    badge: { pt: 'Porta 1', en: 'Gate 1', es: 'Puerta 1' },
    title: {
      pt: 'Nasceu o eterno n.º 1 Vítor Damas',
      en: 'Birth of immortal #1 Vítor Damas',
      es: 'Nace el eterno n.º 1 Vítor Damas',
    },
    body: {
      pt: 'A 8 de outubro de 1947 nasceu Vítor Damas, guarda-redes com mais de 440 jogos pelo Sporting e homenageado na Porta 1 do Estádio.',
      en: 'Born October 8, 1947, Vítor Damas played over 440 matches for Sporting and gives his name to Gate 1 at Alvalade.',
      es: 'El 8 de octubre de 1947 nació Vítor Damas, eterno guardameta leonino con nombre en la Puerta 1.',
    },
    linkedLegendId: 'placa-vitor-damas',
  },
  // NOVEMBER
  {
    id: 'livramento-estreia-1976',
    year: 1976,
    month: 11,
    day: 20,
    category: 'anniversary',
    badge: { pt: 'Rei do Hóquei', en: 'King of Hockey', es: 'Rey del Hockey' },
    title: {
      pt: 'Estreia de Livramento no pavilhão de Alvalade',
      en: 'Livramento debuts at Alvalade arena',
      es: 'Debut de Livramento en Alvalade',
    },
    body: {
      pt: 'A 20 de novembro de 1976, na inauguração do pavilhão de Alvalade, António Livramento estreou-se de leão ao peito frente ao Oeiras.',
      en: 'On November 20, 1976, at the opening of the Alvalade pavilion, António Livramento debuted for Sporting CP against Oeiras.',
      es: 'El 20 de noviembre de 1976, António Livramento debutó con el Sporting en la inauguración del pabellón de Alvalade.',
    },
    linkedLegendId: 'placa-antonio-livramento',
  },
  // DECEMBER
  {
    id: 'primeiro-derbi-1907',
    year: 1907,
    month: 12,
    day: 1,
    category: 'origin',
    badge: { pt: 'Dérbi Eterno', en: 'Eternal Derby', es: 'Derbi Eterno' },
    title: {
      pt: 'O primeiro Dérbi de Lisboa',
      en: 'The very first Lisbon Derby',
      es: 'El primer Derbi de Lisboa',
    },
    body: {
      pt: 'A 1 de dezembro de 1907, Sporting CP e Benfica disputaram o primeiro dérbi da história — uma rivalidade que atravessa gerações.',
      en: 'On December 1, 1907, Sporting CP and Benfica played the first-ever Lisbon derby, launching a rivalry across generations.',
      es: 'El 1 de diciembre de 1907 Sporting y Benfica disputaron el primer derbi de la historia de Lisboa.',
    },
    linkedLegendId: 'placa-stromp',
  },
  {
    id: 'derby-7-1',
    year: 1986,
    month: 12,
    day: 14,
    category: 'anniversary',
    badge: { pt: 'Efeméride Histórica', en: 'Historic Anniversary', es: 'Efeméride Histórica' },
    title: {
      pt: 'O lendário 7-1 em Alvalade',
      en: 'The legendary 7–1 derby at Alvalade',
      es: 'El legendario 7-1 en Alvalade',
    },
    body: {
      pt: 'Em 14 de dezembro de 1986, Manuel Fernandes assinou quatro golos numa noite inesquecível frente ao Benfica (7-1) no Estádio José Alvalade.',
      en: 'On December 14, 1986, Manuel Fernandes scored four goals in an unforgettable 7–1 derby triumph over Benfica at José Alvalade.',
      es: 'El 14 de diciembre de 1986, Manuel Fernandes anotó cuatro goles en el inolvidable 7-1 ante el Benfica.',
    },
    linkedLegendId: 'placa-manuel-fernandes',
  },
  {
    id: 'figo-bola-ouro-2000',
    year: 2000,
    month: 12,
    day: 18,
    category: 'trophy',
    badge: { pt: 'Formação de Ouro', en: 'Golden Academy', es: 'Academia de Oro' },
    title: {
      pt: '1.ª Bola de Ouro da formação leonina',
      en: 'Sporting Academy’s first Ballon d’Or',
      es: 'Primer Balón de Oro de la Academia',
    },
    body: {
      pt: 'Em 18 de dezembro de 2000, Luís Figo tornou-se o primeiro jogador formado no Sporting CP a vencer a Bola de Ouro — abrindo caminho a Cristiano Ronaldo.',
      en: 'On December 18, 2000, Luís Figo became Sporting Academy’s first Ballon d’Or winner — blazing the trail for Cristiano Ronaldo.',
      es: 'El 18 de diciembre de 2000, Luís Figo fue el primer canterano del Sporting en conquistar el Balón de Oro.',
    },
    linkedLegendId: 'placa-luis-figo',
  },
  {
    id: 'premios-stromp-1963',
    year: 1963,
    month: 12,
    category: 'origin',
    badge: { pt: 'Tradição Leonina', en: 'Club Tradition', es: 'Tradición Leonina' },
    title: {
      pt: 'Nascem os Prémios Stromp',
      en: 'The Stromp Prizes are born',
      es: 'Nacen los Premios Stromp',
    },
    body: {
      pt: 'Em dezembro de 1963, o Grupo Stromp lançou os célebres Prémios Stromp — os «Óscares do Sporting» que distinguem anualmente atletas e dirigentes.',
      en: 'In December 1963, Grupo Stromp launched the prestigious Stromp Prizes — the annual “Oscars of Sporting.”',
      es: 'En diciembre de 1963 nacieron los Premios Stromp, los «Óscar del Sporting» que honran a sus figuras.',
    },
    linkedLegendId: 'placa-stromp',
  },
]

export const MATCHDAY_TRAILS: MatchdayTrail[] = [
  {
    id: 'trail-alvalade',
    durationMin: 10,
    icon: '⚽',
    title: { pt: 'Rota Futebol · Alvalade', en: 'Football Express · Alvalade', es: 'Ruta Fútbol · Alvalade' },
    subtitle: { pt: 'Ideal antes do jogo no Estádio José Alvalade', en: 'Perfect 10-min pre-match loop around the Stadium', es: 'Ideal antes del partido en el Estadio' },
    legendIds: ['placa-vitor-damas', 'placa-manuel-fernandes', 'placa-peyroteo', 'placa-cristiano-ronaldo'],
  },
  {
    id: 'trail-pavilhao',
    durationMin: 10,
    icon: '🏅',
    title: { pt: 'Noite de Pavilhão', en: 'Arena Night Loop', es: 'Noche de Pabellón' },
    subtitle: { pt: 'Campeões olímpicos e estrelas das modalidades', en: 'Olympic champions & indoor sports icons', es: 'Campeones olímpicos e iconos del pabellón' },
    legendIds: ['placa-joao-rocha', 'placa-antonio-livramento', 'placa-carlos-lopes', 'placa-patricia-mamona'],
  },
  {
    id: 'trail-origens',
    durationMin: 8,
    icon: '🦁',
    title: { pt: 'Origens 1906 & Mística', en: '1906 Origins & Heritage', es: 'Orígenes 1906 y Mística' },
    subtitle: { pt: 'Da fundação ao «Cantinho» europeu de 1964', en: 'From 1906 founding to 1964 European glory', es: 'De la fundación a la Recopa de 1964' },
    legendIds: ['placa-visconde-alvalade', 'placa-jose-alvalade', 'placa-stromp', 'placa-joao-morais'],
  },
]

export const PHYSICAL_COMPARISONS: PhysicalComparison[] = [
  {
    legendId: 'placa-patricia-mamona',
    meters: 15.01,
    headline: { pt: 'Sente os 15,01 m no chão!', en: 'Walk the 15.01m leap!', es: '¡Camina los 15,01 m!' },
    description: {
      pt: 'A linha verde estende-se exatamente 15,01 m a partir do pedestal — a distância olímpica de Patrícia Mamona em Tóquio!',
      en: 'This glowing tape measures exactly 15.01m from the pedestal — Patrícia Mamona’s Tokyo Olympic silver jump!',
      es: 'La línea mide exactamente 15,01 m desde el pedestal: ¡el salto olímpico de Patrícia Mamona!',
    },
    endFlag: { pt: 'ANDA ATÉ AQUI · 15,01m', en: 'WALK HERE · 15.01m', es: 'CAMINA AQUÍ · 15,01m' },
    markers: [
      { m: 0, label: { pt: 'Partida', en: 'Board', es: 'Salida' } },
      { m: 5.3, label: { pt: 'Hop 5,3m', en: 'Hop 5.3m', es: 'Hop 5,3m' } },
      { m: 9.8, label: { pt: 'Step 9,8m', en: 'Step 9.8m', es: 'Step 9,8m' } },
      { m: 15.01, label: { pt: '15,01m ★', en: '15.01m ★', es: '15,01m ★' } },
    ],
  },
  {
    legendId: 'placa-francis-obikwelu',
    meters: 10.14,
    headline: { pt: '10,14 m num único segundo!', en: '10.14m in a single second!', es: '¡10,14 m en un segundo!' },
    description: {
      pt: 'À velocidade média de 9,86 s nos 100 m, Francis Obikwelu percorria 10,14 metros a cada segundo!',
      en: 'Averaging 9.86s over 100m, Francis Obikwelu covered 10.14 metres every single second!',
      es: 'A ritmo de 9,86 s en 100 m, ¡Obikwelu recorría 10,14 metros cada segundo!',
    },
    endFlag: { pt: '1 SEGUNDO · 10,14m', en: '1 SECOND · 10.14m', es: '1 SEGUNDO · 10,14m' },
    markers: [
      { m: 0, label: { pt: '0s', en: '0s', es: '0s' } },
      { m: 5.07, label: { pt: '0,5s · 5m', en: '0.5s · 5m', es: '0,5s · 5m' } },
      { m: 10.14, label: { pt: '1s · 10,14m ★', en: '1s · 10.14m ★', es: '1s · 10,14m ★' } },
    ],
  },
  {
    legendId: 'placa-carlos-lopes',
    meters: 5.52,
    headline: { pt: '5,52 m/s durante 42,2 km!', en: '5.52m/s for 42.2km!', es: '¡5,52 m/s durante 42,2 km!' },
    description: {
      pt: 'O recorde mundial de 2:07:12 equivale a correr 5,52 metros por segundo — sem parar durante mais de duas horas!',
      en: 'His 2:07:12 world record equals 5.52 metres every second — nonstop for over two hours!',
      es: 'Su récord de 2:07:12 equivale a 5,52 metros por segundo durante más de dos horas.',
    },
    endFlag: { pt: '1 SEGUNDO · 5,52m', en: '1 SECOND · 5.52m', es: '1 SEGUNDO · 5,52m' },
    markers: [
      { m: 0, label: { pt: '0s', en: '0s', es: '0s' } },
      { m: 2.76, label: { pt: '0,5s', en: '0.5s', es: '0,5s' } },
      { m: 5.52, label: { pt: '1s · 5,52m ★', en: '1s · 5.52m ★', es: '1s · 5,52m ★' } },
    ],
  },
  {
    legendId: 'placa-fernando-mamede',
    meters: 6.12,
    headline: { pt: '6,12 m/s nos 10 000 m!', en: '6.12m/s across 10,000m!', es: '¡6,12 m/s en 10.000 m!' },
    description: {
      pt: 'Para correr os 10 000 m em 27:13.81, Fernando Mamede voava a 6,12 metros por segundo (22 km/h)!',
      en: 'To run 10,000m in 27:13.81, Fernando Mamede flew at 6.12 metres per second (22 km/h)!',
      es: 'Para correr 10.000 m en 27:13.81, ¡Mamede volaba a 6,12 metros por segundo!',
    },
    endFlag: { pt: '1 SEGUNDO · 6,12m', en: '1 SECOND · 6.12m', es: '1 SEGUNDO · 6,12m' },
    markers: [
      { m: 0, label: { pt: '0s', en: '0s', es: '0s' } },
      { m: 3.06, label: { pt: '0,5s', en: '0.5s', es: '0,5s' } },
      { m: 6.12, label: { pt: '1s · 6,12m ★', en: '1s · 6.12m ★', es: '1s · 6,12m ★' } },
    ],
  },
]

export const STARTER_MEMORIES: StarterMemory[] = [
  {
    id: 'mem-1',
    legendId: 'placa-peyroteo',
    author: 'António M.',
    tag: { pt: 'Avô & Neto', en: 'Grandfather & Grandson', es: 'Abuelo y Nieto' },
    text: {
      pt: 'O meu avô contava que quando o Peyroteo rematava, já se festejava antes da bola entrar.',
      en: 'My grandfather said when Peyroteo struck the ball, fans celebrated before it hit the net.',
      es: 'Mi abuelo decía que cuando Peyroteo chutaba, ya se celebraba antes de entrar.',
    },
    yearLabel: '1948',
  },
  {
    id: 'mem-2',
    legendId: 'placa-manuel-fernandes',
    author: 'Ricardo S.',
    tag: { pt: 'Pai & Filho', en: 'Father & Son', es: 'Padre e Hijo' },
    text: {
      pt: 'Estive na bancada no 7-1 com o meu pai. Ainda hoje arrepiamo-nos a lembrar os quatro golos do capitão!',
      en: 'I stood in the stands for the 7–1 derby with my dad. Four goals from the captain still give us chills!',
      es: 'Estuve en la grada en el 7-1 con mi padre. ¡Aún se nos pone la piel de gallina!',
    },
    yearLabel: '1986',
  },
  {
    id: 'mem-3',
    legendId: 'placa-carlos-lopes',
    author: 'Inês R.',
    tag: { pt: 'Família Leonina', en: 'Sporting Family', es: 'Familia Leonina' },
    text: {
      pt: 'Os meus pais viram a maratona de 1984 colados à televisão. Foi a primeira vez que choraram de alegria pelo atletismo.',
      en: 'My parents watched the 1984 marathon glued to the TV — tears of joy for Portugal’s first gold.',
      es: 'Mis padres vieron el maratón de 1984 pegados a la tele llorando de emoción.',
    },
    yearLabel: '1984',
  },
  {
    id: 'mem-4',
    legendId: 'placa-stromp',
    author: 'Diogo C.',
    tag: { pt: 'Sócio', en: 'Club Member', es: 'Socio' },
    text: {
      pt: 'A primeira camisola que ofereci ao meu filho foi a Stromp bipartida. É história viva.',
      en: 'The first jersey I bought my son was the halved Stromp shirt. Pure living history.',
      es: 'La primera camiseta que regalé a mi hijo fue la Stromp bipartida. Historia viva.',
    },
    yearLabel: '2024',
  },
  {
    id: 'mem-5',
    legendId: 'placa-joao-morais',
    author: 'Helena P.',
    tag: { pt: 'Memória de Família', en: 'Family Memory', es: 'Memoria Familiar' },
    text: {
      pt: 'Cresci a ouvir no rádio a história do «Cantinho do Morais» — um canto que atravessou gerações.',
      en: 'I grew up hearing radio stories of the “Cantinho do Morais” — a corner kick across generations.',
      es: 'Crecí escuchando la historia del «Cantinho do Morais»: un córner para la eternidad.',
    },
    yearLabel: '1964',
  },
]

function todayKey(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isDailyFactDismissedToday(now = new Date()): boolean {
  try {
    return localStorage.getItem(DAILY_FACT_DISMISS_KEY) === todayKey(now)
  } catch {
    return false
  }
}

export function setDailyFactDismissedToday(dismissed: boolean, now = new Date()): void {
  try {
    if (dismissed) localStorage.setItem(DAILY_FACT_DISMISS_KEY, todayKey(now))
    else localStorage.removeItem(DAILY_FACT_DISMISS_KEY)
  } catch {
    // ignore storage errors
  }
}

export function shouldShowDailyFactToday(now = new Date()): boolean {
  return !isDailyFactDismissedToday(now)
}

export function getFactMatchType(fact: ClubFact, now = new Date()): 'exact-day' | 'same-month' | 'archive' {
  const m = now.getMonth() + 1
  const d = now.getDate()
  if (fact.month === m && fact.day === d) return 'exact-day'
  if (fact.month === m) return 'same-month'
  return 'archive'
}

export function pickDailyFact(now = new Date()): ClubFact {
  const m = now.getMonth() + 1
  const d = now.getDate()
  const exact = CLUB_FACTS.find(f => f.month === m && f.day === d)
  if (exact) return exact
  const sameMonth = CLUB_FACTS.filter(f => f.month === m)
  if (sameMonth.length) {
    return sameMonth[d % sameMonth.length]
  }
  const start = new Date(now.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000)
  return CLUB_FACTS[dayOfYear % CLUB_FACTS.length]
}

export function formatYearsAgoLine(fact: ClubFact, locale: Locale, now = new Date()): string {
  const diff = now.getFullYear() - fact.year
  const match = getFactMatchType(fact, now)
  if (diff <= 0) {
    return locale === 'pt' ? `Em ${fact.year}` : locale === 'es' ? `En ${fact.year}` : `In ${fact.year}`
  }
  if (match === 'exact-day') {
    if (locale === 'pt') return `Hoje faz ${diff} anos! (${fact.year})`
    if (locale === 'es') return `¡Hoy hace ${diff} años! (${fact.year})`
    return `Today, ${diff} years ago! (${fact.year})`
  }
  if (match === 'same-month') {
    if (locale === 'pt') return `Este mês faz ${diff} anos (${fact.year})`
    if (locale === 'es') return `Este mes hace ${diff} años (${fact.year})`
    return `This month, ${diff} years ago (${fact.year})`
  }
  if (locale === 'pt') return `Faz ${diff} anos (${fact.year})`
  if (locale === 'es') return `Hace ${diff} años (${fact.year})`
  return `${diff} years ago (${fact.year})`
}
