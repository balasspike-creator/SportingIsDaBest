import type { Locale, LocalizedText } from '../types'

const JUNIOR_MODE_KEY = 'sporting_ar_junior_v1'

export interface JuniorQuiz {
  question: LocalizedText
  options: Record<Locale, string[]>
  correctIndex: number
  explanation: LocalizedText
}

export interface JuniorLegendContent {
  clue: LocalizedText
  shortStory: LocalizedText
  funFact: LocalizedText
  quiz: JuniorQuiz
}

export function loadJuniorMode(): boolean {
  try {
    return localStorage.getItem(JUNIOR_MODE_KEY) === '1'
  } catch {
    return false
  }
}

export function saveJuniorMode(enabled: boolean): void {
  try {
    localStorage.setItem(JUNIOR_MODE_KEY, enabled ? '1' : '0')
  } catch {
    // ignore storage errors
  }
}

export function getJuniorRankTitle(discoveredCount: number, locale: Locale): string {
  if (discoveredCount >= 25) {
    return locale === 'pt' ? 'Lenda Júnior de Alvalade' : locale === 'es' ? 'Leyenda Júnior de Alvalade' : 'Alvalade Junior Legend'
  }
  if (discoveredCount >= 15) {
    return locale === 'pt' ? 'Capitão Explorador' : locale === 'es' ? 'Capitán Explorador' : 'Explorer Captain'
  }
  if (discoveredCount >= 7) {
    return locale === 'pt' ? 'Guardião Verde e Branco' : locale === 'es' ? 'Guardián Verde y Blanco' : 'Green & White Scout'
  }
  return locale === 'pt' ? 'Pequeno Leão Curioso' : locale === 'es' ? 'Pequeño León Curioso' : 'Curious Lion Cub'
}

export const JUNIOR_LEGENDS: Record<string, JuniorLegendContent> = {
  'placa-carlos-lopes': {
    clue: {
      pt: 'Procura perto do Pavilhão uma estrela de quem correu mais de 42 km para ganhar o 1.º ouro olímpico de Portugal!',
      en: 'Look near the Arena for a star who ran over 42 km to win Portugal’s first Olympic gold!',
      es: '¡Busca cerca del Pabellón a la estrella que ganó el primer oro olímpico de Portugal!',
    },
    shortStory: {
      pt: 'Carlos Lopes tinha 37 anos quando correu a maratona mais rápida dos Jogos Olímpicos de 1984. Parecia que tinha molas nas sapatilhas e nunca desistiu!',
      en: 'Carlos Lopes was 37 when he ran the fastest marathon at the 1984 Olympics. He flew down the road and never gave up!',
      es: 'Carlos Lopes tenía 37 años cuando ganó el maratón olímpico de 1984. ¡Corrió con un corazón gigante y nunca se rindió!',
    },
    funFact: {
      pt: 'Em 1985 ele correu tão depressa que fez 42 km a um ritmo de 3 minutos por quilómetro — mais rápido do que muita gente anda de bicicleta!',
      en: 'In 1985 he averaged 3 minutes per kilometre for 42 km — faster than many people ride a casual bike!',
      es: 'En 1985 corrió 42 km a 3 minutos por kilómetro: ¡más rápido que mucha gente en bici!',
    },
    quiz: {
      question: {
        pt: 'Que medalha mágica ganhou Carlos Lopes em 1984?',
        en: 'Which shiny medal did Carlos Lopes win in 1984?',
        es: '¿Qué medalla ganó Carlos Lopes en 1984?',
      },
      options: {
        pt: ['Ouro olímpico', 'Prata', 'Bronze'],
        en: ['Olympic gold', 'Silver', 'Bronze'],
        es: ['Oro olímpico', 'Plata', 'Bronce'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Isso mesmo! Foi a primeira medalha de ouro olímpica da história de Portugal!',
        en: 'Yes! That was Portugal’s very first Olympic gold medal ever!',
        es: '¡Exacto! ¡Fue el primer oro olímpico de la historia de Portugal!',
      },
    },
  },
  'placa-moniz-pereira': {
    clue: {
      pt: 'Procura a rua e a placa do grande professor que ensinou campeões olímpicos a voar na pista!',
      en: 'Find the street and plaque for the master coach who trained Olympic champions!',
      es: '¡Busca la placa del gran profesor que entrenó a campeones olímpicos!',
    },
    shortStory: {
      pt: 'Mário Moniz Pereira era conhecido como o «Senhor Atletismo». Treinou tantos campeões com carinho e disciplina que foi a 12 Jogos Olímpicos!',
      en: 'Mário Moniz Pereira was called “Mr. Athletics.” He coached so many champions that he went to 12 Olympic Games!',
      es: 'Mário Moniz Pereira era el «Señor Atletismo». ¡Entrenó a tantos campeones que estuvo en 12 Juegos Olímpicos!',
    },
    funFact: {
      pt: 'Ele também adorava música e tocava fado e composições ao piano!',
      en: 'He also loved music and even composed songs and fado melodies!',
      es: '¡También amaba la música y componía canciones preciosas!',
    },
    quiz: {
      question: {
        pt: 'Qual era a alcunha carinhosa de Mário Moniz Pereira?',
        en: 'What was Mário Moniz Pereira’s famous nickname?',
        es: '¿Cuál era el apodo de Mário Moniz Pereira?',
      },
      options: {
        pt: ['Senhor Atletismo', 'Rei do Mar', 'Mestre da Bola'],
        en: ['Mr. Athletics', 'King of the Sea', 'Ball Master'],
        es: ['Señor Atletismo', 'Rey del Mar', 'Maestro del Balón'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Muito bem! Chamavam-lhe «Senhor Atletismo» por formar gerações de atletas!',
        en: 'Great job! He earned the nickname “Mr. Athletics” for mentoring generations!',
        es: '¡Muy bien! Lo llamaban «Señor Atletismo» por formar a tantos campeones!',
      },
    },
  },
  'placa-fernando-mamede': {
    clue: {
      pt: 'Junto ao Pavilhão está um corredor incansável que deu 25 voltas à pista a velocidade recorde!',
      en: 'Near the Arena hides a tireless runner who lapped the track 25 times at world-record speed!',
      es: '¡Cerca del Pabellón está el corredor que dio 25 vueltas a la pista en tiempo récord!',
    },
    shortStory: {
      pt: 'Fernando Mamede corria os 10 000 metros como se tivesse um motor escondido. Em 1984, na Suécia, bateu o recorde do mundo!',
      en: 'Fernando Mamede ran 10,000 metres like he had turbo boots. In 1984, in Sweden, he broke the world record!',
      es: 'Fernando Mamede corría los 10.000 metros volando. ¡En 1984 batió el récord mundial en Estocolmo!',
    },
    funFact: {
      pt: '10 000 metros são 25 voltas completas a uma pista de atletismo!',
      en: '10,000 metres equals 25 full laps around a running track!',
      es: '¡10.000 metros son 25 vueltas enteras a una pista de atletismo!',
    },
    quiz: {
      question: {
        pt: 'Quantas voltas à pista têm os 10 000 metros?',
        en: 'How many track laps are in a 10,000m race?',
        es: '¿Cuántas vueltas a la pista son 10.000 metros?',
      },
      options: {
        pt: ['25 voltas', '5 voltas', '100 voltas'],
        en: ['25 laps', '5 laps', '100 laps'],
        es: ['25 vueltas', '5 vueltas', '100 vueltas'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Espetacular! Cada volta tem 400 m, por isso 25 voltas somam 10 000 m!',
        en: 'Awesome! Each lap is 400m, so 25 laps make 10,000m!',
        es: '¡Genial! Cada vuelta son 400 m, así que 25 vueltas son 10.000 m!',
      },
    },
  },
  'placa-antonio-livramento': {
    clue: {
      pt: 'Procura um mágico que deslizava sobre patins com um stick e encantava o Pavilhão!',
      en: 'Look for a wizard who glided on roller skates with a stick and amazed the arena!',
      es: '¡Busca al mago que patinaba con un stick y dejaba a todos boquiabiertos!',
    },
    shortStory: {
      pt: 'António Livramento é o maior jogador de hóquei em patins de sempre. Parecia dançar sobre rodas enquanto fazia golos incríveis pelo Sporting!',
      en: 'António Livramento is roller hockey’s greatest star ever. He danced on wheels and scored dazzling goals for Sporting!',
      es: 'António Livramento es la mayor estrella del hockey patines. ¡Parecía bailar sobre ruedas!',
    },
    funFact: {
      pt: 'Com a «Equipa Maravilha» do Sporting, venceu a Taça dos Campeões Europeus em 1977!',
      en: 'With Sporting’s “Dream Team,” he won the European Champions Cup in 1977!',
      es: 'Con el «Equipo Maravilla», ¡ganó la Copa de Europa en 1977!',
    },
    quiz: {
      question: {
        pt: 'O que usava António Livramento nos pés para jogar?',
        en: 'What did António Livramento wear on his feet to play?',
        es: '¿Qué llevaba António Livramento en los pies para jugar?',
      },
      options: {
        pt: ['Patins', 'Barbatanas', 'Esquis'],
        en: ['Roller skates', 'Flippers', 'Skis'],
        es: ['Patines', 'Aletas', 'Esquís'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Certo! Era um verdadeiro rei sobre patins de quatro rodas!',
        en: 'Correct! He was a true king on four-wheel roller skates!',
        es: '¡Correcto! ¡Era el rey sobre cuatro ruedas!',
      },
    },
  },
  'placa-joaquim-agostinho': {
    clue: {
      pt: 'Encontra o herói que subiu montanhas gigantes de bicicleta no Tour de France!',
      en: 'Find the hero who climbed huge mountains by bicycle in the Tour de France!',
      es: '¡Encuentra al héroe que subió montañas enormes en bicicleta en el Tour!',
    },
    shortStory: {
      pt: 'Joaquim Agostinho pedalava tão forte nas subidas que conquistou o mundo. Subiu duas vezes ao pódio da Volta a França, a corrida mais difícil do planeta!',
      en: 'Joaquim Agostinho pedaled so hard up steep mountains that he twice stood on the Tour de France podium!',
      es: 'Joaquim Agostinho subía las montañas tan fuerte que pisó dos veces el podio del Tour de Francia.',
    },
    funFact: {
      pt: 'Mesmo com calor ou chuva, ele nunca baixava os braços e venceu 3 Voltas a Portugal!',
      en: 'Rain or shine, he never gave up and won the Tour of Portugal three times!',
      es: '¡Con lluvia o sol, nunca se rendía y ganó 3 Vueltas a Portugal!',
    },
    quiz: {
      question: {
        pt: 'Qual era o super-veículo de Joaquim Agostinho?',
        en: 'What was Joaquim Agostinho’s super-vehicle?',
        es: '¿Cuál era el supervehículo de Joaquim Agostinho?',
      },
      options: {
        pt: ['Bicicleta', 'Mota', 'Barco'],
        en: ['Bicycle', 'Motorbike', 'Boat'],
        es: ['Bicicleta', 'Moto', 'Barco'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Boa! A pedalar nas montanhas tornou-se um gigante do ciclismo mundial!',
        en: 'Nice! Pedaling up mountains made him a cycling giant!',
        es: '¡Bien! ¡Pedaleando se convirtió en una leyenda mundial!',
      },
    },
  },
  'placa-joao-rocha': {
    clue: {
      pt: 'Olha bem para o nome grande na parede do pavilhão das modalidades!',
      en: 'Look straight up at the big name written across the indoor sports arena!',
      es: '¡Mira el nombre grande escrito en la pared del pabellón!',
    },
    shortStory: {
      pt: 'João Rocha foi o presidente que fez o Sporting brilhar em todos os desportos — do futebol ao atletismo, hóquei e andebol. O pavilhão tem o seu nome!',
      en: 'João Rocha was the president who helped Sporting shine in every sport — from football to track, hockey, and handball!',
      es: 'João Rocha hizo brillar al Sporting en todos los deportes. ¡Por eso el pabellón lleva su nombre!',
    },
    funFact: {
      pt: 'O Pavilhão João Rocha foi construído com a ajuda de muitos adeptos na campanha «Missão Pavilhão»!',
      en: 'Thousands of Sporting fans pitched in to build the arena through “Missão Pavilhão”!',
      es: '¡Miles de aficionados ayudaron a construir el pabellón con «Missão Pavilhão»!',
    },
    quiz: {
      question: {
        pt: 'Que edifício de Alvalade tem o nome de João Rocha?',
        en: 'Which Alvalade building is named after João Rocha?',
        es: '¿Qué edificio de Alvalade lleva el nombre de João Rocha?',
      },
      options: {
        pt: ['O Pavilhão das modalidades', 'Uma estação de comboio', 'Um aeroporto'],
        en: ['The indoor sports Arena', 'A train station', 'An airport'],
        es: ['El Pabellón deportivo', 'Una estación de tren', 'Un aeropuerto'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Isso mesmo! É a casa do hóquei, futsal, andebol, basquetebol e voleibol!',
        en: 'Yes! It is home to hockey, futsal, handball, basketball, and volleyball!',
        es: '¡Exacto! Es la casa de todas las modalidades de pabellón!',
      },
    },
  },
  'placa-naide-gomes': {
    clue: {
      pt: 'Procura perto do Pavilhão uma campeã que voava longe na caixa de areia!',
      en: 'Look near the Arena for a champion who soared far across the sandpit!',
      es: '¡Busca cerca del Pabellón a una campeona que volaba en el foso de arena!',
    },
    shortStory: {
      pt: 'Naide Gomes foi duas vezes campeã do mundo em pista coberta — primeiro no pentatlo (5 provas!) e depois no salto em comprimento!',
      en: 'Naide Gomes won two World Indoor gold medals — first in the 5-event pentathlon and then in the long jump!',
      es: 'Naide Gomes fue dos veces campeona mundial: ¡en pentatlón y en salto de longitud!',
    },
    funFact: {
      pt: 'No salto em comprimento, chegou a voar mais de 7 metros num único salto — quase o comprimento de dois carros!',
      en: 'In the long jump she flew over 7 metres — almost the length of two small cars!',
      es: '¡Llegó a saltar más de 7 metros, casi como dos coches pequeños seguidos!',
    },
    quiz: {
      question: {
        pt: 'Quantas provas tem um pentatlo de pista coberta?',
        en: 'How many events are in an indoor pentathlon?',
        es: '¿Cuántas pruebas tiene el pentatlón?',
      },
      options: {
        pt: ['5 provas', '2 provas', '20 provas'],
        en: ['5 events', '2 events', '20 events'],
        es: ['5 pruebas', '2 pruebas', '20 pruebas'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Certíssimo! «Penta» significa cinco — e Naide dominou todas elas!',
        en: 'Right! “Penta” means five — and Naide mastered every single one!',
        es: '¡Perfecto! «Penta» significa cinco, y Naide las dominó todas!',
      },
    },
  },
  'placa-patricia-mamona': {
    clue: {
      pt: 'Procura a estrela do triplo salto que deu 3 saltos seguidos para mais de 15 metros em Tóquio!',
      en: 'Find the triple-jump star who chained 3 huge hops past 15 metres in Tokyo!',
      es: '¡Busca a la estrella del triple salto que superó los 15 metros en Tokio!',
    },
    shortStory: {
      pt: 'Patrícia Mamona fez três saltos mágicos — pé-coxinho, passo e salto — e voou 15,01 m nos Jogos Olímpicos de Tóquio, ganhando a prata!',
      en: 'Patrícia Mamona chained hop, step, and jump to soar 15.01m at the Tokyo Olympics, winning silver!',
      es: 'Patrícia Mamona voló 15,01 m en tres zancadas en Tokio y ganó la plata olímpica!',
    },
    funFact: {
      pt: 'Experimenta o botão «Medir 15,01 m» aqui na app para veres o tamanho real do salto no chão!',
      en: 'Tap “Measure 15.01m” right in this app to see how gigantic that jump is on the ground!',
      es: '¡Pulsa «Medir 15,01 m» en la app para ver lo enorme que es ese salto!',
    },
    quiz: {
      question: {
        pt: 'Quantos saltos seguidos tem o triplo salto?',
        en: 'How many connected leaps make a triple jump?',
        es: '¿Cuántos saltos seguidos tiene el triple salto?',
      },
      options: {
        pt: ['3 saltos', '1 salto', '6 saltos'],
        en: ['3 leaps', '1 leap', '6 leaps'],
        es: ['3 saltos', '1 salto', '6 saltos'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Bravo! Hop, Step e Jump — e todos juntos somaram 15,01 metros!',
        en: 'Bravo! Hop, step, and jump — adding up to 15.01 metres!',
        es: '¡Bravo! ¡Tres saltos seguidos que sumaron 15,01 metros!',
      },
    },
  },
  'placa-francis-obikwelu': {
    clue: {
      pt: 'Procura um relâmpago humano que correu 100 metros em menos de 10 segundos!',
      en: 'Find a human lightning bolt who ran 100 metres in under 10 seconds!',
      es: '¡Busca al rayo humano que corrió 100 metros en menos de 10 segundos!',
    },
    shortStory: {
      pt: 'Nos Jogos Olímpicos de Atenas 2004, Francis Obikwelu voou na pista e fez 9,86 s nos 100 metros — ganhou a prata e bateu o recorde da Europa!',
      en: 'At Athens 2004, Francis Obikwelu blazed 100m in 9.86 seconds — winning silver and breaking Europe’s record!',
      es: 'En Atenas 2004, Obikwelu corrió los 100 m en 9,86 s: ¡plata olímpica y récord de Europa!',
    },
    funFact: {
      pt: 'Em cada segundo ele avançava mais de 10 metros — é mais rápido do que um gato a fugir de um banho!',
      en: 'He covered over 10 metres every single second — sprint to the Replay button to race him!',
      es: '¡Avanzaba más de 10 metros cada segundo! ¡Prueba a correr contra él!',
    },
    quiz: {
      question: {
        pt: 'Francis Obikwelu correu os 100 metros em menos de…',
        en: 'Francis Obikwelu finished the 100m dash in under…',
        es: 'Obikwelu terminó los 100 m en menos de…',
      },
      options: {
        pt: ['10 segundos', '1 minuto', '10 minutos'],
        en: ['10 seconds', '1 minute', '10 minutes'],
        es: ['10 segundos', '1 minuto', '10 minutos'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Uau! 9,86 segundos é mais depressa do que dizer o teu nome três vezes!',
        en: 'Whoa! 9.86 seconds is faster than tying your shoes!',
        es: '¡Guau! ¡9,86 segundos es rapidísimo!',
      },
    },
  },
  'placa-vitor-damas': {
    clue: {
      pt: 'Vai até à Porta 1 do Estádio para encontrar o guarda-redes com mãos de cola!',
      en: 'Walk to Gate 1 of the Stadium to find the goalkeeper with super-glue hands!',
      es: '¡Ve a la Puerta 1 del Estadio para encontrar al portero con manos de imán!',
    },
    shortStory: {
      pt: 'Vítor Damas defendeu a baliza do Sporting em mais de 440 jogos com saltos espetaculares e um sorriso amigo para todos os adeptos!',
      en: 'Vítor Damas guarded Sporting’s goal for over 440 matches with acrobatic saves and a big smile!',
      es: 'Vítor Damas defendió la portería del Sporting en más de 440 partidos con paradas increíbles.',
    },
    funFact: {
      pt: 'A Porta 1 do Estádio José Alvalade é a «Porta Vítor Damas», homenageando o n.º 1 para sempre!',
      en: 'Stadium Gate 1 is named after Vítor Damas — honoring the forever #1 goalkeeper!',
      es: '¡La Puerta 1 del Estadio se llama Vítor Damas en honor al mítico número 1!',
    },
    quiz: {
      question: {
        pt: 'Que posição defendia Vítor Damas?',
        en: 'Which position did Vítor Damas play?',
        es: '¿En qué posición jugaba Vítor Damas?',
      },
      options: {
        pt: ['Guarda-redes', 'Avançado', 'Árbitro'],
        en: ['Goalkeeper', 'Striker', 'Referee'],
        es: ['Portero', 'Delantero', 'Árbitro'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Isso mesmo! Um verdadeiro guardião voador na Porta 1!',
        en: 'Yes! A true flying guardian honored at Gate 1!',
        es: '¡Exacto! ¡Un guardián volador en la Puerta 1!',
      },
    },
  },
  'placa-hilario': {
    clue: {
      pt: 'Passa pela Porta 2 do Estádio para descobrir quem vestiu mais vezes a camisola do Sporting!',
      en: 'Check Gate 2 of the Stadium to discover who wore the Sporting shirt more times than anyone!',
      es: '¡Visita la Puerta 2 para conocer al jugador con más partidos en el Sporting!',
    },
    shortStory: {
      pt: 'Hilário correu tanto pelo lado esquerdo da defesa durante 15 anos que se tornou o jogador com mais jogos oficiais na história do clube!',
      en: 'Hilário guarded the left flank for 15 seasons and became Sporting’s all-time appearance leader!',
      es: 'Hilário defendió la banda izquierda durante 15 años y batió el récord de partidos del club.',
    },
    funFact: {
      pt: 'Nunca falhava um treino e venceu a Taça das Taças de 1964!',
      en: 'He never stopped fighting for the badge and lifted the 1964 European Cup Winners’ Cup!',
      es: '¡Ganó la Recopa de Europa de 1964 con el Sporting!',
    },
    quiz: {
      question: {
        pt: 'Que porta do Estádio tem o nome de Hilário?',
        en: 'Which Stadium Gate honors Hilário?',
        es: '¿Qué puerta del Estadio lleva el nombre de Hilário?',
      },
      options: {
        pt: ['Porta 2', 'Porta 99', 'Porta 50'],
        en: ['Gate 2', 'Gate 99', 'Gate 50'],
        es: ['Puerta 2', 'Puerta 99', 'Puerta 50'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Boa! Porta 1 para Damas, Porta 2 para Hilário!',
        en: 'Right! Gate 1 for Damas, Gate 2 for Hilário!',
        es: '¡Bien! ¡Puerta 1 Damas, Puerta 2 Hilário!',
      },
    },
  },
  'placa-stromp': {
    clue: {
      pt: 'Procura a Porta 3 e um busto dourado do herói que deu o nome à camisola metade verde, metade branca!',
      en: 'Find Gate 3 and the bronze bust of the hero behind the half-green, half-white shirt!',
      es: '¡Busca la Puerta 3 del héroe que dio nombre a la camiseta mitad verde, mitad blanca!',
    },
    shortStory: {
      pt: 'Francisco Stromp ajudou a fundar o Sporting em 1906, jogava futebol com enorme paixão e ainda hoje dá nome à camisola Stromp!',
      en: 'Francisco Stromp helped found Sporting in 1906 and played with such passion that the halved Stromp jersey carries his name!',
      es: 'Francisco Stromp ayudó a fundar el Sporting en 1906 y dio nombre a la mítica camiseta Stromp.',
    },
    funFact: {
      pt: 'Todos os anos o Sporting entrega os «Prémios Stromp» aos melhores atletas do clube!',
      en: 'Every year Sporting awards the “Stromp Prizes” to its standout athletes!',
      es: '¡Cada año el club entrega los «Premios Stromp» a sus mejores atletas!',
    },
    quiz: {
      question: {
        pt: 'Como é a famosa camisola Stromp?',
        en: 'What does the famous Stromp shirt look like?',
        es: '¿Cómo es la famosa camiseta Stromp?',
      },
      options: {
        pt: ['Metade verde e metade branca', 'Toda amarela', 'Azul às bolinhas'],
        en: ['Half green and half white', 'All yellow', 'Blue polka dots'],
        es: ['Mitad verde y mitad blanca', 'Toda amarilla', 'Azul con lunares'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Certo! É um símbolo lindo com mais de 100 anos de história!',
        en: 'Correct! A classic Sporting symbol with over 100 years of history!',
        es: '¡Exacto! ¡Un símbolo precioso con más de 100 años!',
      },
    },
  },
  'placa-yazalde': {
    clue: {
      pt: 'Procura um goleador da Argentina que ganhou uma Bota de Ouro ao marcar 46 golos numa só Liga!',
      en: 'Look for a striker from Argentina who won Europe’s Golden Shoe with 46 league goals!',
      es: '¡Busca al delantero argentino que ganó la Bota de Oro con 46 goles!',
    },
    shortStory: {
      pt: 'Em 1973/74 Héctor Yazalde não parava de fazer golos! Marcou 46 vezes numa só época e ganhou a Bota de Ouro da Europa.',
      en: 'In 1973/74 Héctor Yazalde couldn’t stop scoring — hitting 46 league goals to win Europe’s Golden Shoe!',
      es: '¡En 1973/74 Héctor Yazalde marcó 46 goles en una sola Liga y ganó la Bota de Oro!',
    },
    funFact: {
      pt: '46 golos é mais do que 1 golo por jogo durante o campeonato inteiro!',
      en: '46 goals in one season meant scoring more than once per match on average!',
      es: '¡46 goles es más de un gol por partido durante toda la temporada!',
    },
    quiz: {
      question: {
        pt: 'De que cor era a Bota especial que Yazalde venceu em 1974?',
        en: 'What color was the special Shoe trophy Yazalde won in 1974?',
        es: '¿De qué color fue la Bota que ganó Yazalde en 1974?',
      },
      options: {
        pt: ['Ouro', 'Laranja', 'Roxa'],
        en: ['Gold', 'Orange', 'Purple'],
        es: ['Oro', 'Naranja', 'Morada'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Fantástico! Podes vê-la no Museu Sporting!',
        en: 'Awesome! The UEFA Golden Shoe is a legendary trophy!',
        es: '¡Fantástico! ¡Ganó la Bota de Oro europea!',
      },
    },
  },
  'placa-rui-jordao': {
    clue: {
      pt: 'Procura o avançado veloz com alcunha de animal elegante das savanas: a Gazela!',
      en: 'Find the swift forward nicknamed after a graceful leaping animal: the Gazelle!',
      es: '¡Busca al delantero rápido apodado la Gacela!',
    },
    shortStory: {
      pt: 'Rui Jordão corria com tanta elegância e marcava tantos golos de cabeça e de pé que lhe chamavam a «Gazela de Benguela». Fez 186 golos!',
      en: 'Rui Jordão sprinted and leaped so gracefully that fans called him the “Gazelle of Benguela.” He scored 186 goals!',
      es: 'Rui Jordão corría y saltaba con tanta elegancia que lo llamaban la «Gacela de Benguela».',
    },
    funFact: {
      pt: 'Em 1979/80 marcou 31 golos na Liga e ajudou o Sporting a ser campeão!',
      en: 'In 1979/80 he scored 31 league goals to power Sporting to the title!',
      es: '¡En 1979/80 marcó 31 goles y fue campeón!',
    },
    quiz: {
      question: {
        pt: 'Que animal dava nome à alcunha de Rui Jordão?',
        en: 'Which animal inspired Rui Jordão’s nickname?',
        es: '¿Qué animal daba nombre al apodo de Rui Jordão?',
      },
      options: {
        pt: ['Gazela', 'Tartaruga', 'Pinguim'],
        en: ['Gazelle', 'Turtle', 'Penguin'],
        es: ['Gacela', 'Tortuga', 'Pingüino'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Acertaste! Rápido, saltitão e imparável frente à baliza!',
        en: 'Spot on! Fast, agile, and unstoppable near the goal!',
        es: '¡Acertaste! ¡Rápido y elegante como una gacela!',
      },
    },
  },
  'placa-manuel-fernandes': {
    clue: {
      pt: 'Procura o capitão que marcou 4 golos numa noite mágica de 7-1 em Alvalade!',
      en: 'Find the captain who scored 4 goals on a magical 7–1 derby night at Alvalade!',
      es: '¡Busca al capitán que marcó 4 goles en el mágico 7-1!',
    },
    shortStory: {
      pt: 'Manuel Fernandes amava tanto o Sporting que foi capitão durante anos e marcou 257 golos — 4 deles num dérbi inesquecível de 7-1 em 1986!',
      en: 'Manuel Fernandes loved Sporting fiercely, scoring 257 goals — including 4 in the unforgettable 7–1 derby of 1986!',
      es: 'Manuel Fernandes marcó 257 goles con el Sporting, ¡incluidos 4 en el histórico 7-1 de 1986!',
    },
    funFact: {
      pt: 'Só o lendário Peyroteo marcou mais golos do que Manuel Fernandes com a camisola verde e branca!',
      en: 'Only Peyroteo ever scored more official goals for Sporting CP!',
      es: '¡Solo Peyroteo marcó más goles que él con la camiseta del Sporting!',
    },
    quiz: {
      question: {
        pt: 'Quantos golos marcou Manuel Fernandes no 7-1 ao Benfica?',
        en: 'How many goals did Manuel Fernandes score in the 7–1 derby?',
        es: '¿Cuántos goles marcó Manuel Fernandes en el 7-1?',
      },
      options: {
        pt: ['4 golos', '1 golo', '0 golos'],
        en: ['4 goals', '1 goal', '0 goals'],
        es: ['4 goles', '1 gol', '0 goles'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Quatro golos numa só noite! Que festa épica em Alvalade!',
        en: 'Four goals in one night! What a party at Alvalade!',
        es: '¡Cuatro goles en una noche mágica!',
      },
    },
  },
  'placa-cristiano-ronaldo': {
    clue: {
      pt: 'Vai até à Porta 7 do Estádio! Qual foi o super-herói formado na Academia que usa o n.º 7?',
      en: 'Walk to Gate 7 of the Stadium to find the Academy superstar famous for #7!',
      es: '¡Ve a la Puerta 7 del Estadio para encontrar al famoso número 7!',
    },
    shortStory: {
      pt: 'Cristiano Ronaldo chegou ao Sporting ainda criança vindo da Madeira, treinou muito na Academia e ganhou 5 Bolas de Ouro!',
      en: 'Cristiano Ronaldo arrived at Sporting as a kid from Madeira, practiced endlessly at the Academy, and won 5 Ballons d’Or!',
      es: 'Cristiano Ronaldo llegó de niño desde Madeira, se formó en la Academia y ganó 5 Balones de Oro.',
    },
    funFact: {
      pt: 'Estreou-se pela equipa principal do Sporting com apenas 17 anos!',
      en: 'He debuted for Sporting’s senior team at just 17 years old!',
      es: '¡Debutó con el primer equipo del Sporting con solo 17 años!',
    },
    quiz: {
      question: {
        pt: 'De que ilha portuguesa veio Cristiano Ronaldo?',
        en: 'Which Portuguese island is Cristiano Ronaldo from?',
        es: '¿De qué isla portuguesa es Cristiano Ronaldo?',
      },
      options: {
        pt: ['Madeira', 'Corvo', 'Berlengas'],
        en: ['Madeira', 'Corvo', 'Berlengas'],
        es: ['Madeira', 'Corvo', 'Berlengas'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'É isso! Da ilha da Madeira diretamente para o topo do mundo!',
        en: 'Yes! From Madeira straight to the top of world football!',
        es: '¡Sí! ¡De Madeira a la cima del mundo!',
      },
    },
  },
  'placa-peyroteo': {
    clue: {
      pt: 'Procura o chefe dos Cinco Violinos — marcou mais de 500 golos de leão ao peito!',
      en: 'Look for the leader of the Five Violins — he scored over 500 goals for Sporting!',
      es: '¡Busca al líder de los Cinco Violines, autor de más de 500 goles!',
    },
    shortStory: {
      pt: 'Fernando Peyroteo era um verdadeiro furacão de golos! Fez 544 golos em 334 jogos — quase dois golos de cada vez que entrava em campo!',
      en: 'Fernando Peyroteo was a goal hurricane! He scored 544 goals in 334 matches — nearly two every game!',
      es: '¡Fernando Peyroteo marcó 544 goles en 334 partidos, casi dos por encuentro!',
    },
    funFact: {
      pt: 'O seu remate era tão forte que os avós diziam que já se festejava antes da bola tocar na rede!',
      en: 'Grandparents used to say fans cheered as soon as he kicked the ball!',
      es: '¡Los abuelos decían que la grada gritaba gol antes de que entrara!',
    },
    quiz: {
      question: {
        pt: 'Peyroteo marcou mais de…',
        en: 'Peyroteo scored more than…',
        es: 'Peyroteo marcó más de…',
      },
      options: {
        pt: ['500 golos', '50 golos', '5 golos'],
        en: ['500 goals', '50 goals', '5 goals'],
        es: ['500 goles', '50 goles', '5 goles'],
      },
      correctIndex: 0,
      explanation: {
        pt: '544 golos! É um recorde que parece impossível de bater!',
        en: '544 official goals — an astonishing record!',
        es: '¡544 goles oficiales! ¡Un récord alucinante!',
      },
    },
  },
  'placa-jose-travassos': {
    clue: {
      pt: 'Procura um dos Cinco Violinos que ganhou a alcunha «Zé da Europa»!',
      en: 'Find one of the Five Violins nicknamed “Zé da Europa”!',
      es: '¡Busca a uno de los Cinco Violines apodado «Zé da Europa»!',
    },
    shortStory: {
      pt: 'José Travassos driblava tão bem que em 1955 foi o primeiro português escolhido para jogar numa seleção de estrelas de toda a Europa!',
      en: 'José Travassos dribbled so magically that in 1955 he became the first Portuguese player picked for a Europe XI!',
      es: 'En 1955 José Travassos fue el primer portugués en jugar con una selección de Europa.',
    },
    funFact: {
      pt: 'A equipa europeia onde ele jogou venceu a seleção da Grã-Bretanha por 4-1!',
      en: 'That Europe XI beat Great Britain 4–1 in Belfast!',
      es: '¡Aquella selección europea ganó 4-1 en Belfast!',
    },
    quiz: {
      question: {
        pt: 'Que continente deu a alcunha a José Travassos?',
        en: 'Which continent inspired José Travassos’s nickname?',
        es: '¿Qué continente inspiró el apodo de Travassos?',
      },
      options: {
        pt: ['Europa', 'Oceânia', 'Antártida'],
        en: ['Europe', 'Oceania', 'Antarctica'],
        es: ['Europa', 'Oceanía', 'Antártida'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Boa! «Zé da Europa», o primeiro leão na seleção europeia!',
        en: 'Nice! “Zé da Europa,” Portugal’s first Europe XI star!',
        es: '¡Bien! ¡«Zé da Europa», primer portugués en la selección europea!',
      },
    },
  },
  'placa-albano': {
    clue: {
      pt: 'Procura o mais pequenino e mais veloz dos Cinco Violinos — corria pela esquerda!',
      en: 'Look for the smallest and fastest of the Five Violins flying down the left wing!',
      es: '¡Busca al más rápido de los Cinco Violines por la banda izquierda!',
    },
    shortStory: {
      pt: 'Albano era baixinho mas ninguém o apanhava! Passava pelos defesas como um raio e ajudava os Cinco Violinos a encher as redes de golos!',
      en: 'Albano was compact and blazing fast — nobody could catch him as he sped down the wing to set up goals!',
      es: '¡Albano era bajito pero veloz como el viento! Nadie lograba frenarlo en la banda.',
    },
    funFact: {
      pt: 'Chamavam-lhe o «Violino do Seixal» e fez mais de 315 jogos pelo Sporting!',
      en: 'Called the “Violin from Seixal,” he played over 315 matches for Sporting!',
      es: '¡Jugó más de 315 partidos con la camiseta del Sporting!',
    },
    quiz: {
      question: {
        pt: 'Em que famosa linha de ataque jogava Albano?',
        en: 'Which famous forward line did Albano play in?',
        es: '¿En qué famosa delantera jugaba Albano?',
      },
      options: {
        pt: ['Cinco Violinos', 'Três Trompetes', 'Sete Tambores'],
        en: ['Five Violins', 'Three Trumpets', 'Seven Drums'],
        es: ['Cinco Violines', 'Tres Trompetas', 'Siete Tambores'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Certo! Juntos pareciam uma orquestra a tocar futebol!',
        en: 'Right! Together they played football like a symphony orchestra!',
        es: '¡Exacto! ¡Juntos parecían una orquesta jugando al fútbol!',
      },
    },
  },
  'placa-jesus-correia': {
    clue: {
      pt: 'Procura o campeão que era craque em DOIS desportos: futebol e hóquei em patins!',
      en: 'Find the double-sport superstar great at BOTH football AND roller hockey!',
      es: '¡Busca al campeón que era crack en fútbol Y en hockey patines!',
    },
    shortStory: {
      pt: 'Jesus Correia era tão talentoso que fazia golos com os pés nos Cinco Violinos e também foi campeão do mundo de hóquei em patins!',
      en: 'Jesus Correia scored tons of goals with the Five Violins AND became a world champion in roller hockey!',
      es: '¡Jesus Correia marcaba goles con los Cinco Violines y también fue campeón mundial de hockey!',
    },
    funFact: {
      pt: 'Era um verdadeiro «super-atleta» que tanto adorava chuteiras como patins!',
      en: 'He switched effortlessly between soccer cleats and roller skates!',
      es: '¡Brillaba igual con botas de fútbol que con patines!',
    },
    quiz: {
      question: {
        pt: 'Que outro desporto dominava Jesus Correia além do futebol?',
        en: 'Which other sport did Jesus Correia star in besides football?',
        es: '¿Qué otro deporte dominaba Jesus Correia?',
      },
      options: {
        pt: ['Hóquei em patins', 'Surfe', 'Xadrez'],
        en: ['Roller hockey', 'Surfing', 'Chess'],
        es: ['Hockey patines', 'Surf', 'Ajedrez'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Uau! Campeão na relva e campeão no rinque!',
        en: 'Amazing! A champion on both grass and wheels!',
        es: '¡Increíble! ¡Campeón en el césped y sobre patines!',
      },
    },
  },
  'placa-manuel-vasques': {
    clue: {
      pt: 'Procura o artista dos Cinco Violinos que fazia dribles mágicos e mais de 220 golos!',
      en: 'Find the trickster of the Five Violins who netted over 220 goals!',
      es: '¡Busca al artista de los Cinco Violines que marcó más de 220 goles!',
    },
    shortStory: {
      pt: 'Manuel Vasques era um mágico com a bola nos pés! Junto com os outros 4 violinos, venceu 8 campeonatos nacionais!',
      en: 'Manuel Vasques dazzled crowds with magic footwork, winning 8 national championships alongside the other Violins!',
      es: '¡Manuel Vasques hacía magia con el balón y ganó 8 ligas con los Cinco Violines!',
    },
    funFact: {
      pt: 'Marcar 227 golos é como fazer 1 golo em quase todos os domingos durante anos!',
      en: 'Scoring 227 goals meant celebrating again and again across 13 seasons!',
      es: '¡Celebró 227 goles oficiales con la camiseta verde y blanca!',
    },
    quiz: {
      question: {
        pt: 'Quantos eram os «Violinos» da lendária equipa?',
        en: 'How many “Violins” played in that legendary forward line?',
        es: '¿Cuántos eran los «Violines»?',
      },
      options: {
        pt: ['Cinco', 'Dois', 'Dez'],
        en: ['Five', 'Two', 'Ten'],
        es: ['Cinco', 'Dos', 'Diez'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Isso! Peyroteo, Travassos, Albano, Jesus Correia e Vasques!',
        en: 'Yes! Peyroteo, Travassos, Albano, Jesus Correia, and Vasques!',
        es: '¡Sí! ¡Peyroteo, Travassos, Albano, Jesus Correia y Vasques!',
      },
    },
  },
  'placa-joao-morais': {
    clue: {
      pt: 'Procura o herói que marcou um golo mágico direto da bandeirola de canto em 1964!',
      en: 'Find the hero who curled a magic goal straight from the corner flag in 1964!',
      es: '¡Busca al héroe que marcó un gol olímpico directo desde el córner en 1964!',
    },
    shortStory: {
      pt: 'Na final europeia de 1964, João Morais bateu um canto tão bem feito que a bola entrou direta na baliza e deu a Taça das Taças ao Sporting!',
      en: 'In the 1964 European final, João Morais bent a corner straight into the net to win the Cup Winners’ Cup!',
      es: 'En la final europea de 1964, João Morais metió un córner directo que dio la Recopa al Sporting.',
    },
    funFact: {
      pt: 'Carrega no botão «Reviver Momento» para veres o efeito incrível dessa curva na bola!',
      en: 'Tap “Replay Moment” to watch that miraculous curving corner kick!',
      es: '¡Pulsa «Revivir Momento» para ver la curva mágica del balón!',
    },
    quiz: {
      question: {
        pt: 'De onde rematou João Morais no seu golo mais famoso?',
        en: 'Where did João Morais kick the ball for his famous goal?',
        es: '¿Desde dónde marcó João Morais su gol más famoso?',
      },
      options: {
        pt: ['Do canto (córner)', 'Da bancada', 'Do meio-campo'],
        en: ['From the corner flag', 'From the stands', 'From the halfway line'],
        es: ['Desde el córner', 'Desde la grada', 'Desde el centro'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Golo olímpico! Ficou para sempre conhecido como o «Cantinho do Morais»!',
        en: 'An Olympic corner goal — forever called the “Cantinho do Morais”!',
        es: '¡Gol olímpico! ¡Para siempre el «Cantinho do Morais»!',
      },
    },
  },
  'placa-luis-figo': {
    clue: {
      pt: 'Procura o craque da Academia que ganhou a Bola de Ouro no ano 2000!',
      en: 'Look for the Academy wizard who won the Ballon d’Or in the year 2000!',
      es: '¡Busca al genio de la Academia que ganó el Balón de Oro en el año 2000!',
    },
    shortStory: {
      pt: 'Luís Figo cresceu a treinar nos campos do Sporting e tornou-se o melhor jogador do mundo! Foi o primeiro da Academia a vencer a Bola de Ouro.',
      en: 'Luís Figo grew up training at Sporting and became the best player in the world — the Academy’s first Ballon d’Or winner!',
      es: 'Luís Figo creció en la cantera del Sporting y ganó el Balón de Oro en el año 2000.',
    },
    funFact: {
      pt: 'Um ano depois, em 2001, a FIFA também o escolheu como Melhor Jogador do Mundo!',
      en: 'One year later, in 2001, FIFA also crowned him World Player of the Year!',
      es: '¡En 2001 también fue elegido Mejor Jugador del Mundo por la FIFA!',
    },
    quiz: {
      question: {
        pt: 'Que prémio dourado ganhou Luís Figo em 2000?',
        en: 'Which golden prize did Luís Figo win in 2000?',
        es: '¿Qué premio dorado ganó Luís Figo en 2000?',
      },
      options: {
        pt: ['Bola de Ouro', 'Bota de Prata', 'Raquete de Bronze'],
        en: ['Ballon d’Or (Golden Ball)', 'Silver Boot', 'Bronze Racket'],
        es: ['Balón de Oro', 'Bota de Plata', 'Raqueta de Bronce'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Isso mesmo! E abriu caminho para outros craques da Academia!',
        en: 'Yes! And he paved the way for future Academy superstars!',
        es: '¡Sí! ¡Y abrió el camino a otras estrellas de la Academia!',
      },
    },
  },
  'placa-jose-alvalade': {
    clue: {
      pt: 'Procura o nome que está escrito no próprio Estádio — foi o sonhador que criou o clube!',
      en: 'Look for the name of the Stadium itself — the young dreamer who started the club!',
      es: '¡Busca el nombre del propio Estadio: el joven soñador que fundó el club!',
    },
    shortStory: {
      pt: 'Em 1906, José Alvalade sonhou alto e disse que queria um clube «tão grande como os maiores da Europa». E o sonho virou realidade!',
      en: 'In 1906, young José Alvalade dreamed big: a club “as great as the greatest in Europe.” That dream came true!',
      es: 'En 1906, José Alvalade soñó con un club «tan grande como los mayores de Europa».',
    },
    funFact: {
      pt: 'José Alvalade era o Sócio n.º 1 do Sporting Clube de Portugal!',
      en: 'José Alvalade was Member #1 of Sporting Clube de Portugal!',
      es: '¡José Alvalade fue el socio número 1 del Sporting!',
    },
    quiz: {
      question: {
        pt: 'Em que ano nasceu o Sporting Clube de Portugal?',
        en: 'In what year was Sporting CP founded?',
        es: '¿En qué año nació el Sporting CP?',
      },
      options: {
        pt: ['1906', '2020', '1999'],
        en: ['1906', '2020', '1999'],
        es: ['1906', '2020', '1999'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'A 1 de julho de 1906! Mais de um século de história leonina!',
        en: 'On July 1, 1906! Over a century of Sporting pride!',
        es: '¡El 1 de julio de 1906! ¡Más de un siglo de historia!',
      },
    },
  },
  'placa-visconde-alvalade': {
    clue: {
      pt: 'Caminha até à rotunda onde está a grande estátua do Leão!',
      en: 'Walk over to the roundabout where the giant Lion statue stands!',
      es: '¡Camina hasta la rotonda donde está la gran estatua del León!',
    },
    shortStory: {
      pt: 'O Visconde de Alvalade era o avô de José Alvalade. Apoiou o sonho do neto, ajudou a construir os primeiros campos e foi o 1.º Presidente do Sporting!',
      en: 'Viscount Alvalade was José Alvalade’s grandfather! He backed his grandson’s dream and became Sporting’s first president!',
      es: 'El Vizconde de Alvalade era el abuelo de José Alvalade y fue el primer presidente del club.',
    },
    funFact: {
      pt: 'É por causa dele e do neto que o estádio se chama Estádio José Alvalade!',
      en: 'His support gave Sporting its very first grounds right here in Alvalade!',
      es: '¡Gracias a su apoyo el club tuvo sus primeros terrenos en Alvalade!',
    },
    quiz: {
      question: {
        pt: 'Quem era o Visconde de Alvalade para José Alvalade?',
        en: 'Who was Viscount Alvalade to José Alvalade?',
        es: '¿Qué era el Vizconde de Alvalade de José Alvalade?',
      },
      options: {
        pt: ['O seu avô', 'O seu vizinho', 'O seu treinador'],
        en: ['His grandfather', 'His neighbor', 'His coach'],
        es: ['Su abuelo', 'Su vecino', 'Su entrenador'],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Muito bem! Um avô que acreditou no maior sonho do neto!',
        en: 'Awesome! A grandfather who believed in his grandson’s big dream!',
        es: '¡Muy bien! ¡Un abuelo que apoyó el gran sueño de su nieto!',
      },
    },
  },
}
