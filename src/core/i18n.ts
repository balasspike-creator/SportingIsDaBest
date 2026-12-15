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
  passportRewardTitle: string
  passportRewardDesc: string
  passportRewardDemoTag: string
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
    placeCta: 'Colocar Lenda no Chão',
    repositionCta: 'Reposicionar',
    scanHintTitle: 'Aponta para uma placa no chão',
    scanHintSub: 'Reconhecimento automático · ou escolhe abaixo',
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
    passportSubtitle: 'Descobre as placas e coleciona os carimbos',
    passportProgress: 'lendas descobertas',
    passportUnlocked: 'Descoberta',
    passportLocked: 'Por descobrir',
    passportRewardTitle: 'Percurso Completo!',
    passportRewardDesc: 'Apresenta este passe demonstrativo para ilustrar a futura recompensa na Loja Verde ou bilhete do Museu Sporting.',
    passportRewardDemoTag: 'PROTÓTIPO · CÓDIGO DEMO: LEAO-AR-1906',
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
    cameraErrorTitle: 'Câmara indisponível neste dispositivo',
    cameraErrorSub: 'Modo de demonstração 3D ativado automaticamente.',
    linkCopied: 'Ligação copiada!',
    sourceRemote: 'CMS Remoto',
    sourceLocal: 'JSON Externo (./data/legends.json)',
    sourceCache: 'Cache Offline',
    sourceBundled: 'Catálogo Local',
  },
  en: {
    brandTag: 'Museum AR',
    placeCta: 'Place Legend on Ground',
    repositionCta: 'Reposition',
    scanHintTitle: 'Point at a ground plaque',
    scanHintSub: 'Auto-detection · or select a legend below',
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
    passportSubtitle: 'Discover plaques and collect every stamp',
    passportProgress: 'legends discovered',
    passportUnlocked: 'Discovered',
    passportLocked: 'Locked',
    passportRewardTitle: 'Trail Complete!',
    passportRewardDesc: 'This demo pass illustrates the future club reward concept for Loja Verde or Museu Sporting tickets.',
    passportRewardDemoTag: 'PROTOTYPE · DEMO CODE: LEAO-AR-1906',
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
    cameraErrorTitle: 'Camera unavailable on this device',
    cameraErrorSub: 'Interactive 3D showcase enabled automatically.',
    linkCopied: 'Link copied!',
    sourceRemote: 'Remote CMS',
    sourceLocal: 'External JSON (./data/legends.json)',
    sourceCache: 'Offline Cache',
    sourceBundled: 'Bundled Catalog',
  },
  es: {
    brandTag: 'Museo AR',
    placeCta: 'Colocar Leyenda en el Suelo',
    repositionCta: 'Reposicionar',
    scanHintTitle: 'Apunta a una placa en el suelo',
    scanHintSub: 'Reconocimiento automático · o elige abajo',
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
    passportSubtitle: 'Descubre las placas y colecciona cada sello',
    passportProgress: 'leyendas descubiertas',
    passportUnlocked: 'Descubierta',
    passportLocked: 'Pendiente',
    passportRewardTitle: '¡Recorrido Completo!',
    passportRewardDesc: 'Este pase de demostración ilustra la futura recompensa en la Loja Verde o entrada del Museo Sporting.',
    passportRewardDemoTag: 'PROTOTIPO · CÓDIGO DEMO: LEAO-AR-1906',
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
    cameraErrorTitle: 'Cámara no disponible en este dispositivo',
    cameraErrorSub: 'Modo demostración 3D activado automáticamente.',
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
