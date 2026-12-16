import type { Locale, LocalizedText } from '../types'

const LOCALE_STORAGE_KEY = 'sporting_ar_locale_v1'

export interface UiStrings {
  brandTag: string
  placeCta: string
  repositionCta: string
  scanHintTitle: string
  scanHintSub: string
  badgeImageTarget: string
  badgeManualSlam: string
  badgePreview3d: string
  previewDragHint: string
  listenLegend: string
  stopListening: string
  voiceActive: string
  voiceNoSpeech: string
  quizBtn: string
  quizSolved: string
  quizTitle: string
  quizCorrectBadge: string
  quizWrongTry: string
  photoBtn: string
  photoTitle: string
  photoSave: string
  photoShare: string
  photoBack: string
  photoFrameSub: string
  passportTitle: string
  passportSubtitle: string
  passportProgress: string
  passportUnlocked: string
  passportLocked: string
  passportMysteryName: string
  passportRewardTitle: string
  passportRewardDesc: string
  passportRewardDemoTag: string
  mapBtn: string
  mapTitle: string
  mapSubtitle: string
  mapApproxNote: string
  mapFilterAll: string
  mapFilterArena: string
  mapFilterStadium: string
  mapFilterFounders: string
  mapFilterLocked: string
  mapGpsOn: string
  mapGpsOff: string
  mapGpsError: string
  mapDistanceAway: string
  mapOpenLegend: string
  mapScanThis: string
  mapDemoUnlock: string
  mapHintLabel: string
  mapLegendLocked: string
  mapLegendFound: string
  mapLegendQuiz: string
  mapNextStopLabel: string
  mapFocusBtn: string
  scanBtn: string
  scanTitle: string
  scanSubtitle: string
  scanOcrBtn: string
  scanOcrRunning: string
  scanOcrUnsupported: string
  scanOcrNoText: string
  scanOcrNoMatch: string
  scanInputPlaceholder: string
  scanNoResults: string
  scanUnlockAction: string
  scanQuickTags: string[]
  sourceWord: string
  infoTitle: string
  infoCreditsLabel: string
  infoCmsLabel: string
  infoAnalyticsLabel: string
  infoResetLabel: string
  infoShareLabel: string
  infoResetDone: string
  minimize: string
  expand: string
  close: string
  prevLegend: string
  nextLegend: string
  statViews: string
  statVoice: string
  statQuizzes: string
  statPhotos: string
  statCta: string
  cameraErrorTitle: string
  cameraErrorSub: string
  linkCopied: string
  sourceRemote: string
  sourceLocal: string
  sourceCache: string
  sourceBundled: string
}

export const UI_COPY: Record<Locale, UiStrings> = {
  pt: {
    brandTag: 'Museu AR',
    placeCta: 'Colocar Lenda',
    repositionCta: 'Reposicionar',
    scanHintTitle: 'Aponta para uma placa ou porta',
    scanHintSub: 'Usa o Scan ou abre o Mapa do Percurso',
    badgeImageTarget: 'Placa · SLAM',
    badgeManualSlam: 'Ancorado · SLAM',
    badgePreview3d: 'Pré-visualização 3D',
    previewDragHint: 'Arrasta para rodar em 360°',
    listenLegend: 'Ouvir a Lenda',
    stopListening: 'Parar relato',
    voiceActive: 'A ouvir relato · legendas ativas',
    voiceNoSpeech: 'Áudio não suportado — a mostrar legendas',
    quizBtn: 'Quiz',
    quizSolved: 'Carimbo ganho',
    quizTitle: 'Desafio da Lenda',
    quizCorrectBadge: 'Carimbo desbloqueado no Passaporte!',
    quizWrongTry: 'Quase lá! Tenta outra resposta.',
    photoBtn: 'Foto',
    photoTitle: 'Foto com a Lenda',
    photoSave: 'Guardar PNG',
    photoShare: 'Partilhar',
    photoBack: 'Voltar ao AR',
    photoFrameSub: 'Alvalade · Museu Sporting AR',
    passportTitle: 'Passaporte das Lendas',
    passportSubtitle: 'Descobre placas, portas e estátuas em Alvalade',
    passportProgress: 'lendas descobertas',
    passportUnlocked: 'Descoberta',
    passportLocked: 'Por descobrir',
    passportMysteryName: 'Lenda por descobrir',
    passportRewardTitle: 'Percurso Completo!',
    passportRewardDesc: 'Apresenta este passe demonstrativo para ilustrar a futura recompensa na Loja Verde ou bilhete do Museu Sporting.',
    passportRewardDemoTag: 'PROTÓTIPO · CÓDIGO DEMO: LEAO-AR-1906',
    mapBtn: 'Mapa',
    mapTitle: 'Mapa do Percurso',
    mapSubtitle: 'Estádio José Alvalade & Pavilhão João Rocha',
    mapApproxNote: 'Localizações aproximadas no complexo. Os nomes permanecem escondidos até identificares cada placa.',
    mapFilterAll: 'Todas',
    mapFilterArena: 'Pavilhão',
    mapFilterStadium: 'Estádio',
    mapFilterFounders: 'Violinos & Fund.',
    mapFilterLocked: 'Escondidas',
    mapGpsOn: 'GPS ativo',
    mapGpsOff: 'Ativar GPS',
    mapGpsError: 'GPS indisponível neste dispositivo.',
    mapDistanceAway: 'de distância',
    mapOpenLegend: 'Abrir em AR',
    mapScanThis: 'Identificar Placa',
    mapDemoUnlock: 'Desbloquear (demo)',
    mapHintLabel: 'Pista',
    mapLegendLocked: 'Por descobrir',
    mapLegendFound: 'Descoberta',
    mapLegendQuiz: 'Quiz completo',
    mapNextStopLabel: 'Próxima paragem sugerida',
    mapFocusBtn: 'Ver pista',
    scanBtn: 'Scan',
    scanTitle: 'Identificar Placa',
    scanSubtitle: 'Lê o texto gravado via câmara (OCR) ou escreve uma palavra da placa',
    scanOcrBtn: 'Ler Placa com Câmara (OCR)',
    scanOcrRunning: 'A analisar imagem…',
    scanOcrUnsupported: 'OCR nativo indisponível neste browser — escreve uma palavra da placa abaixo.',
    scanOcrNoText: 'Não detetei texto nítido. Aproxima mais ou escreve abaixo.',
    scanOcrNoMatch: 'Texto lido sem correspondência clara:',
    scanInputPlaceholder: 'Ex.: Peyroteo, Porta 1, 1984, Hóquei, Rotunda…',
    scanNoResults: 'Nenhuma placa corresponde. Tenta outra palavra ou pista no Mapa.',
    scanUnlockAction: 'Revelar Lenda',
    scanQuickTags: ['Porta 1', 'Porta 3', 'Porta 7', 'Cinco Violinos', 'Hóquei', 'Rotunda'],
    sourceWord: 'fonte',
    infoTitle: 'Sobre & Estatísticas',
    infoCreditsLabel: 'Créditos Fotográficos',
    infoCmsLabel: 'Fonte de Conteúdos (CMS)',
    infoAnalyticsLabel: 'Analytics Anónimos (Sessão Local)',
    infoResetLabel: 'Limpar progresso local',
    infoShareLabel: 'Partilhar experiência',
    infoResetDone: 'Progresso e métricas reiniciados.',
    minimize: 'Minimizar',
    expand: 'Expandir',
    close: 'Fechar',
    prevLegend: 'Anterior',
    nextLegend: 'Seguinte',
    statViews: 'Placas vistas',
    statVoice: 'Relatos ouvidos',
    statQuizzes: 'Quizzes certos',
    statPhotos: 'Fotos tiradas',
    statCta: 'Cliques Museu/Loja',
    cameraErrorTitle: 'Câmara indisponível — modo 3D ativo',
    cameraErrorSub: 'Usa o Mapa ou o Scan para explorar as 25 lendas.',
    linkCopied: 'Ligação copiada!',
    sourceRemote: 'CMS Remoto',
    sourceLocal: 'JSON Externo (./data/legends.json)',
    sourceCache: 'Cache Offline',
    sourceBundled: 'Catálogo Local',
  },
  en: {
    brandTag: 'Museum AR',
    placeCta: 'Place Legend',
    repositionCta: 'Reposition',
    scanHintTitle: 'Point at a plaque or gate',
    scanHintSub: 'Use Scan or open the Route Map',
    badgeImageTarget: 'Plaque · SLAM',
    badgeManualSlam: 'Anchored · SLAM',
    badgePreview3d: '3D Preview',
    previewDragHint: 'Drag to orbit 360°',
    listenLegend: 'Hear the Legend',
    stopListening: 'Stop narration',
    voiceActive: 'Playing narration · live captions',
    voiceNoSpeech: 'Audio unavailable — showing captions',
    quizBtn: 'Quiz',
    quizSolved: 'Stamp earned',
    quizTitle: 'Legend Challenge',
    quizCorrectBadge: 'Stamp unlocked in your Passport!',
    quizWrongTry: 'Not quite — try another answer.',
    photoBtn: 'Photo',
    photoTitle: 'Photo with the Legend',
    photoSave: 'Save PNG',
    photoShare: 'Share',
    photoBack: 'Back to AR',
    photoFrameSub: 'Alvalade · Sporting Museum AR',
    passportTitle: 'Legends Passport',
    passportSubtitle: 'Discover plaques, gates, and statues in Alvalade',
    passportProgress: 'legends discovered',
    passportUnlocked: 'Discovered',
    passportLocked: 'Locked',
    passportMysteryName: 'Undiscovered Legend',
    passportRewardTitle: 'Trail Complete!',
    passportRewardDesc: 'This demo pass illustrates the future club reward concept for Loja Verde or Museu Sporting tickets.',
    passportRewardDemoTag: 'PROTOTYPE · DEMO CODE: LEAO-AR-1906',
    mapBtn: 'Map',
    mapTitle: 'Route Map',
    mapSubtitle: 'José Alvalade Stadium & João Rocha Arena',
    mapApproxNote: 'Approximate complex positions. Names remain hidden until you identify each plaque.',
    mapFilterAll: 'All',
    mapFilterArena: 'Arena',
    mapFilterStadium: 'Stadium',
    mapFilterFounders: 'Violins & Found.',
    mapFilterLocked: 'Hidden',
    mapGpsOn: 'GPS active',
    mapGpsOff: 'Enable GPS',
    mapGpsError: 'GPS unavailable on this device.',
    mapDistanceAway: 'away',
    mapOpenLegend: 'Open in AR',
    mapScanThis: 'Scan Plaque',
    mapDemoUnlock: 'Unlock (demo)',
    mapHintLabel: 'Clue',
    mapLegendLocked: 'Locked',
    mapLegendFound: 'Discovered',
    mapLegendQuiz: 'Quiz solved',
    mapNextStopLabel: 'Suggested next stop',
    mapFocusBtn: 'View clue',
    scanBtn: 'Scan',
    scanTitle: 'Identify Plaque',
    scanSubtitle: 'Read engraved text via camera (OCR) or type any keyword on the plaque',
    scanOcrBtn: 'Scan Plaque Text (OCR)',
    scanOcrRunning: 'Scanning frame…',
    scanOcrUnsupported: 'Native OCR unavailable here — type a plaque word below.',
    scanOcrNoText: 'No crisp text detected. Move closer or type below.',
    scanOcrNoMatch: 'Read text with no clear match:',
    scanInputPlaceholder: 'e.g. Peyroteo, Gate 1, 1984, Hockey, Lion…',
    scanNoResults: 'No matching plaque. Try another word or check the Map clue.',
    scanUnlockAction: 'Reveal Legend',
    scanQuickTags: ['Porta 1', 'Porta 3', 'Porta 7', 'Cinco Violinos', 'Hóquei', 'Rotunda'],
    sourceWord: 'source',
    infoTitle: 'About & Analytics',
    infoCreditsLabel: 'Photo Credits',
    infoCmsLabel: 'Content Source (CMS)',
    infoAnalyticsLabel: 'Anonymous Analytics (Local)',
    infoResetLabel: 'Reset local progress',
    infoShareLabel: 'Share experience',
    infoResetDone: 'Local progress and stats cleared.',
    minimize: 'Minimize',
    expand: 'Expand',
    close: 'Close',
    prevLegend: 'Previous',
    nextLegend: 'Next',
    statViews: 'Plaque views',
    statVoice: 'Stories played',
    statQuizzes: 'Quizzes solved',
    statPhotos: 'Photos taken',
    statCta: 'Museum/Store clicks',
    cameraErrorTitle: 'Camera unavailable — 3D mode active',
    cameraErrorSub: 'Use the Map or Scan to explore all 25 legends.',
    linkCopied: 'Link copied!',
    sourceRemote: 'Remote CMS',
    sourceLocal: 'External JSON (./data/legends.json)',
    sourceCache: 'Offline Cache',
    sourceBundled: 'Bundled Catalog',
  },
  es: {
    brandTag: 'Museo AR',
    placeCta: 'Colocar Leyenda',
    repositionCta: 'Reposicionar',
    scanHintTitle: 'Apunta a una placa o puerta',
    scanHintSub: 'Usa Scan o abre el Mapa del Recorrido',
    badgeImageTarget: 'Placa · SLAM',
    badgeManualSlam: 'Anclado · SLAM',
    badgePreview3d: 'Vista previa 3D',
    previewDragHint: 'Arrastra para girar 360°',
    listenLegend: 'Escuchar Leyenda',
    stopListening: 'Detener relato',
    voiceActive: 'Reproduciendo · subtítulos activos',
    voiceNoSpeech: 'Audio no disponible — mostrando subtítulos',
    quizBtn: 'Quiz',
    quizSolved: 'Sello ganado',
    quizTitle: 'Reto de la Leyenda',
    quizCorrectBadge: '¡Sello desbloqueado en tu Pasaporte!',
    quizWrongTry: 'Casi — prueba otra opción.',
    photoBtn: 'Foto',
    photoTitle: 'Foto con la Leyenda',
    photoSave: 'Guardar PNG',
    photoShare: 'Compartir',
    photoBack: 'Volver al AR',
    photoFrameSub: 'Alvalade · Museo Sporting AR',
    passportTitle: 'Pasaporte de Leyendas',
    passportSubtitle: 'Descubre placas, puertas y estatuas en Alvalade',
    passportProgress: 'leyendas descubiertas',
    passportUnlocked: 'Descubierta',
    passportLocked: 'Pendiente',
    passportMysteryName: 'Leyenda oculta',
    passportRewardTitle: '¡Recorrido Completo!',
    passportRewardDesc: 'Este pase de demostración ilustra la futura recompensa en la Loja Verde o entrada del Museo Sporting.',
    passportRewardDemoTag: 'PROTOTIPO · CÓDIGO DEMO: LEAO-AR-1906',
    mapBtn: 'Mapa',
    mapTitle: 'Mapa del Recorrido',
    mapSubtitle: 'Estadio José Alvalade y Pabellón João Rocha',
    mapApproxNote: 'Ubicaciones aproximadas. Los nombres permanecen ocultos hasta identificar cada placa.',
    mapFilterAll: 'Todas',
    mapFilterArena: 'Pabellón',
    mapFilterStadium: 'Estadio',
    mapFilterFounders: 'Violines y Fund.',
    mapFilterLocked: 'Ocultas',
    mapGpsOn: 'GPS activo',
    mapGpsOff: 'Activar GPS',
    mapGpsError: 'GPS no disponible en este dispositivo.',
    mapDistanceAway: 'de distancia',
    mapOpenLegend: 'Abrir en AR',
    mapScanThis: 'Identificar Placa',
    mapDemoUnlock: 'Desbloquear (demo)',
    mapHintLabel: 'Pista',
    mapLegendLocked: 'Oculta',
    mapLegendFound: 'Descubierta',
    mapLegendQuiz: 'Quiz resuelto',
    mapNextStopLabel: 'Siguiente parada sugerida',
    mapFocusBtn: 'Ver pista',
    scanBtn: 'Scan',
    scanTitle: 'Identificar Placa',
    scanSubtitle: 'Lee el texto grabado por cámara (OCR) o escribe una palabra de la placa',
    scanOcrBtn: 'Leer Placa con Cámara (OCR)',
    scanOcrRunning: 'Analizando imagen…',
    scanOcrUnsupported: 'OCR nativo no disponible — escribe una palabra abajo.',
    scanOcrNoText: 'No detecté texto nítido. Acércate o escribe abajo.',
    scanOcrNoMatch: 'Texto leído sin coincidencia clara:',
    scanInputPlaceholder: 'Ej.: Peyroteo, Puerta 1, 1984, Hockey, León…',
    scanNoResults: 'Sin coincidencias. Prueba otra palabra o consulta el Mapa.',
    scanUnlockAction: 'Revelar Leyenda',
    scanQuickTags: ['Porta 1', 'Porta 3', 'Porta 7', 'Cinco Violinos', 'Hóquei', 'Rotunda'],
    sourceWord: 'fuente',
    infoTitle: 'Acerca y Analítica',
    infoCreditsLabel: 'Créditos Fotográficos',
    infoCmsLabel: 'Fuente de Contenidos (CMS)',
    infoAnalyticsLabel: 'Analítica Anónima (Local)',
    infoResetLabel: 'Reiniciar progreso local',
    infoShareLabel: 'Compartir experiencia',
    infoResetDone: 'Progreso y métricas reiniciados.',
    minimize: 'Minimizar',
    expand: 'Expandir',
    close: 'Cerrar',
    prevLegend: 'Anterior',
    nextLegend: 'Siguiente',
    statViews: 'Placas vistas',
    statVoice: 'Relatos oídos',
    statQuizzes: 'Quizzes acertados',
    statPhotos: 'Fotos hechas',
    statCta: 'Clics Museo/Tienda',
    cameraErrorTitle: 'Cámara no disponible — modo 3D activo',
    cameraErrorSub: 'Usa el Mapa o Scan para explorar las 25 leyendas.',
    linkCopied: '¡Enlace copiado!',
    sourceRemote: 'CMS Remoto',
    sourceLocal: 'JSON Externo (./data/legends.json)',
    sourceCache: 'Caché Offline',
    sourceBundled: 'Catálogo Local',
  },
}

export function detectInitialLocale(): Locale {
  try {
    const param = new URLSearchParams(window.location.search).get('lang')
    if (param === 'pt' || param === 'en' || param === 'es') return param

    const saved = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (saved === 'pt' || saved === 'en' || saved === 'es') return saved
  } catch {
    // ignore storage errors
  }

  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || 'pt']
  for (const lang of langs) {
    const code = lang.toLowerCase().slice(0, 2)
    if (code === 'pt' || code === 'en' || code === 'es') return code
  }
  return 'pt'
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // ignore storage errors
  }
}

export function pickText(text: LocalizedText, locale: Locale): string {
  return text[locale] || text.pt
}
