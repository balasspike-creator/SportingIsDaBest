import type { Locale, LocalizedText } from '../types'

export interface ClubFact {
  id: string
  year: number
  month?: number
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
  markers: Array<{ m: number; label: string }>
}

export const FIVE_VIOLINS_IDS = [
  'placa-peyroteo',
  'placa-jose-travassos',
  'placa-albano',
  'placa-jesus-correia',
  'placa-manuel-vasques',
] as const

export const CLUB_FACTS: ClubFact[] = [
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
      pt: 'A 1 de julho de 1906 nascia o Sporting Clube de Portugal, impulsionado por José Alvalade e pelo apoio decisivo do seu avô, o Visconde de Alvalade.',
      en: 'On July 1, 1906 Sporting Clube de Portugal was founded, fueled by José Alvalade’s vision and his grandfather’s support.',
      es: 'El 1 de julio de 1906 nacía el Sporting Clube de Portugal gracias a José Alvalade y al Vizconde de Alvalade.',
    },
    linkedLegendId: 'placa-jose-alvalade',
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
    id: 'carlos-lopes-ouro-1984',
    year: 1984,
    month: 8,
    day: 12,
    category: 'trophy',
    badge: { pt: 'Ouro Olímpico', en: 'Olympic Gold', es: 'Oro Olímpico' },
    title: {
      pt: 'O 1.º ouro olímpico de Portugal',
      en: "Portugal's first Olympic gold",
      es: 'El primer oro olímpico de Portugal',
    },
    body: {
      pt: 'Nos Jogos de Los Angeles 1984, Carlos Lopes venceu a maratona aos 37 anos em 2h09m21s — recorde olímpico que durou 24 anos!',
      en: 'At Los Angeles 1984, 37-year-old Carlos Lopes won the marathon in 2:09:21 — an Olympic record that stood for 24 years!',
      es: 'En Los Ángeles 1984, Carlos Lopes ganó el maratón con 37 años en 2:09:21 (récord olímpico durante 24 años).',
    },
    linkedLegendId: 'placa-carlos-lopes',
  },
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
  {
    id: 'figo-bola-ouro-2000',
    year: 2000,
    month: 12,
    day: 18,
    category: 'trophy',
    badge: { pt: 'Formação de Ouro', en: 'Golden Academy', es: 'Academia de Oro' },
    title: {
      pt: '1.ª Bola de Ouro da formação leonina',
      en: "Sporting Academy's first Ballon d'Or",
      es: 'Primer Balón de Oro de la Academia',
    },
    body: {
      pt: 'Em dezembro de 2000, Luís Figo tornou-se o primeiro jogador formado no Sporting CP a vencer a Bola de Ouro — abrindo caminho a Cristiano Ronaldo.',
      en: 'In December 2000, Luís Figo became Sporting Academy’s first Ballon d’Or winner — blazing the trail for Cristiano Ronaldo.',
      es: 'En diciembre de 2000, Luís Figo fue el primer canterano del Sporting en conquistar el Balón de Oro.',
    },
    linkedLegendId: 'placa-luis-figo',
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
      pt: 'Nos Jogos Olímpicos de Atenas 2004, Francis Obikwelu conquistou a prata com 9,86 s — então novo recorde da Europa!',
      en: 'At the Athens 2004 Olympics, Francis Obikwelu won 100m silver in 9.86s — setting a European record!',
      es: 'En Atenas 2004, Francis Obikwelu logró la plata en 100 m con 9,86 s, récord de Europa.',
    },
    linkedLegendId: 'placa-francis-obikwelu',
  },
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
      pt: 'Nos Jogos Olímpicos de Tóquio 2020 (disputados em 2021), Patrícia Mamona tornou-se a primeira portuguesa acima dos 15 m e levou a prata.',
      en: 'At the Tokyo 2020 Olympics (held in 2021), Patrícia Mamona became the first Portuguese woman over 15m, claiming silver.',
      es: 'En Tokio 2020 (2021), Patrícia Mamona superó los 15 m por primera vez en Portugal y ganó la plata.',
    },
    linkedLegendId: 'placa-patricia-mamona',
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
      pt: 'Inaugurado em junho de 2017 com a ajuda dos sócios através da «Missão Pavilhão», trouxe o Passeio da Fama para Alvalade.',
      en: 'Opened in June 2017 with fan backing via Missão Pavilhão, creating the Walk of Fame around the arena.',
      es: 'Inaugurado en junio de 2017 gracias a Missão Pavilhão, dio vida al Paseo de la Fama.',
    },
    linkedLegendId: 'placa-joao-rocha',
  },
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
      pt: 'Fernando Peyroteo mantém uma média espantosa de 1,63 golos por jogo oficial e foi eternizado em 2018 como sócio n.º 9 perpétuo.',
      en: 'Fernando Peyroteo averaged an astonishing 1.63 goals per official match and became perpetual Member #9 in 2018.',
      es: 'Fernando Peyroteo promedió 1,63 goles por partido y fue nombrado socio n.º 9 perpetuo en 2018.',
    },
    linkedLegendId: 'placa-peyroteo',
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
    markers: [
      { m: 0, label: '0m' },
      { m: 5.3, label: 'Hop 5.3m' },
      { m: 9.8, label: 'Step 9.8m' },
      { m: 15.01, label: '15.01m ★' },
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
    markers: [
      { m: 0, label: '0s' },
      { m: 5.07, label: '0.5s (5m)' },
      { m: 10.14, label: '1s · 10.14m ★' },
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
    markers: [
      { m: 0, label: '0s' },
      { m: 2.76, label: '0.5s' },
      { m: 5.52, label: '1s · 5.52m ★' },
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
    markers: [
      { m: 0, label: '0s' },
      { m: 3.06, label: '0.5s' },
      { m: 6.12, label: '1s · 6.12m ★' },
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

export function pickDailyFact(now = new Date()): ClubFact {
  const m = now.getMonth() + 1
  const d = now.getDate()
  // Exact date match wins first (e.g. Dec 14 -> 7-1 derby!)
  const exact = CLUB_FACTS.find(f => f.month === m && f.day === d)
  if (exact) return exact
  // Next prefer same month
  const sameMonth = CLUB_FACTS.filter(f => f.month === m)
  if (sameMonth.length) {
    return sameMonth[d % sameMonth.length]
  }
  // Otherwise rotate deterministically by day-of-year
  const start = new Date(now.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000)
  return CLUB_FACTS[dayOfYear % CLUB_FACTS.length]
}

export function formatYearsAgoLine(fact: ClubFact, locale: Locale, now = new Date()): string {
  const diff = now.getFullYear() - fact.year
  if (diff <= 0) {
    return locale === 'pt' ? `Em ${fact.year}` : locale === 'es' ? `En ${fact.year}` : `In ${fact.year}`
  }
  if (locale === 'pt') return `Faz ${diff} anos (${fact.year})`
  if (locale === 'es') return `Hace ${diff} años (${fact.year})`
  return `${diff} years ago (${fact.year})`
}
