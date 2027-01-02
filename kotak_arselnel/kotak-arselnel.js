/**
 * ARSELNEL — KOTAK ARSELNEL: IMBAS & BELAJAR (FASA 2: PROTOTAIP VIDEO MARKER)
 * MindAR Three.js Controller, Floating AR Video Panel & CMS Integration
 */

(function (global) {
  'use strict';

  // State Management
  const ARState = {
    libraryUI: {
      nota: { chapter: 'all', search: '', scrollTop: 0 },
      video: { chapter: 'all', search: '', scrollTop: 0 }
    },
    mindarThree: null,
    renderer: null,
    scene: null,
    camera: null,
    anchor: null,
    hologramGroup: null,

    // Tracking & Hysteresis
    isTracking: false,
    lostTimeout: null,
    HYSTERESIS_DELAY: 2200, // ms debounce before hiding panel to prevent flicker on real mobile camera

    // Content Data
    videos: [],
    activeVideo: null,

    // Interpolation (LERP) coordinates for smooth floating panel
    targetScreenX: window.innerWidth / 2,
    targetScreenY: window.innerHeight / 2,
    currentScreenX: window.innerWidth / 2,
    currentScreenY: window.innerHeight / 2,
    lerpFactor: 0.22,
    isPanelVisible: false,

    // Phase 3: Screen-Pinned Mode & Position Locking
    isPinned: false,
    isLocked: false,
    panelSize: 'medium', // 'small' | 'medium' | 'large'
    cameraActive: true,
    mindarInitCount: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    initialPanelX: 0,
    initialPanelY: 0,
    isResizing: false,
    resizeStartWidth: 0,
    resizeStartX: 0,

    // Active Global Mode: 'MARKER' | 'SCREEN_PINNED' | 'POV_SETUP' | 'POV_LOCKED'
    systemMode: 'MARKER',

    // Fasa 4E-B.2.1: Multi-Panel State Machine & Active Set
    scanState: 'INITIAL_SCAN', // 'IDLE' | 'INITIAL_SCAN' | 'PANEL_ACTIVE' | 'ADD_PANEL'
    activePanels: new Set(),

    // Fasa 4C: Multi-Marker & Active Learning Module State
    activeModule: 'video', // 'video' | 'nota' | 'kuiz' | 'cellquest' | 'selbot'
    anchorVideo: null,
    anchorNota: null,
    anchorKuiz: null,
    anchorSelbot: null,
    // Fasa 4E-D.1: Pengasingan Anchor Sel Haiwan (Target 3) & Sel Tumbuhan (Target 4)
    anchorCellQuestAnimal: null,
    anchorCellQuestPlant: null,
    anchorCellQuest: null,
    // Fasa 4F: SelBot AI AR State
    selbot: {
      initialized: false,
      currentUserId: null,
      activeConversationId: null,
      conversations: [],
      messages: [],
      conversationHistory: [],
      isRequestInProgress: false,
      lastSentMessage: '',
      historyOpen: false
    },
    notes: [],
    activeNote: null,
    currentNotePage: 1,
    totalNotePages: 1,
    noteZoom: 1.0,
    noteSections: [],

    // Fasa 4C: Kuiz & Permainan State
    quizzes: [],
    games: [],
    activeQuiz: null,
    quizState: {
      currentQuestionIndex: 0,
      score: 0,
      totalQuestions: 1,
      userAnswers: [],
      isAnswered: false,
      isCompleted: false,
      startTime: null
    },

    // Fasa 3C: Gyroscope POV Lock Engine State
    pov: {
      active: false,
      hasSensor: false,
      permissionGranted: false,
      isSimulated: false,
      isAnchored: false,
      listenersAttached: false,
      eventCount: 0,
      rawAlpha: 0,
      rawBeta: 0,
      rawGamma: 0,
      smoothAlpha: 0,
      smoothBeta: 0,
      smoothGamma: 0,
      screenAngle: 0,
      currentYaw: 0,
      currentPitch: 0,
      currentRoll: 0,
      targetQuaternion: null,
      currentQuaternion: null,
      anchorQuaternion: null,
      anchorWorldVector: null,
      anchorYaw: 0,
      anchorPitch: 0,
      anchorAlpha: 0,
      anchorBeta: 0,
      deltaYaw: 0,
      deltaPitch: 0,
      virtualCamera: null,
      rafId: null,
      size: 'medium',
      isOffscreen: false,
      pointerSide: 'left',
      loadedVideoId: null,
      simYaw: 0,
      simPitch: 0
    }
  };

  // DOM Elements Cache
  const DOM = {};

  function cacheDOM() {
    DOM.container = document.getElementById('ar-container');
    DOM.scannerOverlay = document.getElementById('scanner-overlay');
    DOM.floatingAnchor = document.getElementById('floating-ar-anchor');
    DOM.floatingCard = document.getElementById('floating-card-container');
    DOM.panelHeader = document.getElementById('panel-fixed-header');
    DOM.panelBody = document.getElementById('panel-scrollable-body');
    DOM.panelFooter = document.getElementById('panel-sticky-footer');
    DOM.cardDragBar = document.getElementById('card-drag-bar');
    DOM.dragLockBadge = document.getElementById('drag-lock-badge');
    DOM.dragLockIcon = document.getElementById('drag-lock-icon');
    DOM.dragLockText = document.getElementById('drag-lock-text');
    DOM.cardHeader = document.getElementById('floating-card-header');
    DOM.trackingBadge = document.getElementById('tracking-status-badge');
    DOM.trackingText = document.getElementById('tracking-status-text');
    DOM.trackingPing = document.getElementById('tracking-ping');
    DOM.pinnedToolbar = document.getElementById('pinned-toolbar');
    DOM.btnSizeS = document.getElementById('btn-size-s');
    DOM.btnSizeM = document.getElementById('btn-size-m');
    DOM.btnSizeL = document.getElementById('btn-size-l');
    DOM.btnToggleCam = document.getElementById('btn-toggle-cam');
    DOM.camToggleIcon = document.getElementById('cam-toggle-icon');
    DOM.camToggleText = document.getElementById('cam-toggle-text');
    DOM.cqBtnToggleCam = document.getElementById('cq-btn-toggle-cam');
    DOM.cqCamIcon = document.getElementById('cq-cam-icon');
    DOM.cqCamText = document.getElementById('cq-cam-text');
    DOM.btnGlobalToggleCam = document.getElementById('btn-global-toggle-cam');
    DOM.globalCamIcon = document.getElementById('global-cam-icon');
    DOM.globalCamText = document.getElementById('global-cam-text');
    DOM.cqPovSetupTitle = document.getElementById('cq-pov-setup-title');
    DOM.btnSwitchToPOV = document.getElementById('btn-switch-to-pov');
    DOM.btnLockVideo = document.getElementById('btn-lock-video');
    DOM.lockBtnIcon = document.getElementById('lock-btn-icon');
    DOM.lockBtnText = document.getElementById('lock-btn-text');
    DOM.cornerResizeHandle = document.getElementById('corner-resize-handle');
    DOM.videoSelectionView = document.getElementById('video-selection-view');
    DOM.activePlayerView = document.getElementById('active-player-view');
    DOM.videoCardsScroll = document.getElementById('video-cards-scroll');
    DOM.videoLibControls = document.getElementById('video-lib-controls');
    DOM.playerFrame = document.getElementById('ar-player-frame');
    DOM.playerTitle = document.getElementById('player-video-title');
    DOM.playerDesc = document.getElementById('player-video-desc');
    DOM.loadingScreen = document.getElementById('loading-screen');
    DOM.loadingDesc = document.getElementById('loading-desc');
    DOM.btnChangeVideo = document.getElementById('btn-change-video');
    DOM.btnPlaceVideo = document.getElementById('btn-place-video');
    DOM.btnStartPOV = document.getElementById('btn-start-pov');
    DOM.btnAnchorPOV = document.getElementById('btn-anchor-pov');
    DOM.btnCancelPOV = document.getElementById('btn-cancel-pov');
    DOM.btnExitPOV = document.getElementById('btn-exit-pov');
    DOM.btnClosePanel = document.getElementById('btn-close-panel');
    DOM.toast = document.getElementById('ar-toast');
    DOM.toastText = document.getElementById('toast-text');

    // Navigation & Header HUD
    DOM.btnBackDashboard = document.getElementById('btn-back-dashboard');
    DOM.backHudIcon = document.getElementById('back-hud-icon');
    DOM.backHudText = document.getElementById('back-hud-text');
    DOM.btnToggleDiagnostics = document.getElementById('btn-toggle-diagnostics');

    // Fasa 4B: Nota Interaktif DOM Elements
    DOM.panelCategoryTag = document.getElementById('panel-category-tag');
    DOM.panelCategoryIcon = document.getElementById('panel-category-icon');
    DOM.panelCategoryText = document.getElementById('panel-category-text');
    DOM.btnPlaceText = document.getElementById('btn-place-text');
    DOM.btnChangeContentText = document.getElementById('btn-change-content-text');
    DOM.povBtnChangeContentText = document.getElementById('pov-btn-change-content-text');

    DOM.notaSelectionView = document.getElementById('nota-selection-view');
    DOM.notaCardsScroll = document.getElementById('nota-cards-scroll');
    DOM.notaLibControls = document.getElementById('nota-lib-controls');
    DOM.povVideoLibControls = document.getElementById('pov-video-lib-controls');
    DOM.povNotaLibControls = document.getElementById('pov-nota-lib-controls');
    DOM.activeNotaView = document.getElementById('active-nota-view');
    DOM.btnNotaPrev = document.getElementById('btn-nota-prev');
    DOM.btnNotaNext = document.getElementById('btn-nota-next');
    DOM.notaPageIndicator = document.getElementById('nota-page-indicator');
    DOM.btnNotaZoomIn = document.getElementById('btn-nota-zoom-in');
    DOM.btnNotaZoomOut = document.getElementById('btn-nota-zoom-out');
    DOM.btnNotaZoomReset = document.getElementById('btn-nota-zoom-reset');
    DOM.notaZoomText = document.getElementById('nota-zoom-text');
    DOM.notaContentWrapper = document.getElementById('nota-content-wrapper');
    DOM.notaTitle = document.getElementById('nota-title');
    DOM.notaChapterBadge = document.getElementById('nota-chapter-badge');
    DOM.notaTypeBadge = document.getElementById('nota-type-badge');
    DOM.notaTimeBadge = document.getElementById('nota-time-badge');
    DOM.notaTimeText = document.getElementById('nota-time-text');
    DOM.btnNotaOpenFull = document.getElementById('btn-nota-open-full');
    DOM.notaPdfContainer = document.getElementById('nota-pdf-container');
    DOM.notaPdfLoading = document.getElementById('nota-pdf-loading');
    DOM.notaPdfCanvas = document.getElementById('nota-pdf-canvas');
    DOM.notaEmbedContainer = document.getElementById('nota-embed-container');
    DOM.notaEmbedFrame = document.getElementById('nota-embed-frame');
    DOM.notaBodyRendered = document.getElementById('nota-body-rendered');

    // POV Nota DOM Elements
    DOM.povActiveNotaView = document.getElementById('pov-active-nota-view');
    DOM.povNotaCardsScroll = document.getElementById('pov-nota-cards-scroll');
    DOM.povNotaSelectionView = document.getElementById('pov-nota-selection-view');
    DOM.povBtnNotaPrev = document.getElementById('pov-btn-nota-prev');
    DOM.povBtnNotaNext = document.getElementById('pov-btn-nota-next');
    DOM.povNotaPageIndicator = document.getElementById('pov-nota-page-indicator');
    DOM.povBtnNotaZoomIn = document.getElementById('pov-btn-nota-zoom-in');
    DOM.povBtnNotaZoomOut = document.getElementById('pov-btn-nota-zoom-out');
    DOM.povBtnNotaZoomReset = document.getElementById('pov-btn-nota-zoom-reset');
    DOM.povNotaZoomText = document.getElementById('pov-nota-zoom-text');
    DOM.povNotaContentWrapper = document.getElementById('pov-nota-content-wrapper');
    DOM.povNotaTitle = document.getElementById('pov-nota-title');
    DOM.povNotaChapterBadge = document.getElementById('pov-nota-chapter-badge');
    DOM.povNotaTypeBadge = document.getElementById('pov-nota-type-badge');
    DOM.povNotaTimeBadge = document.getElementById('pov-nota-time-badge');
    DOM.povNotaTimeText = document.getElementById('pov-nota-time-text');
    DOM.povBtnNotaOpenFull = document.getElementById('pov-btn-nota-open-full');
    DOM.povNotaPdfContainer = document.getElementById('pov-nota-pdf-container');
    DOM.povNotaPdfLoading = document.getElementById('pov-nota-pdf-loading');
    DOM.povNotaPdfCanvas = document.getElementById('pov-nota-pdf-canvas');
    DOM.povNotaEmbedContainer = document.getElementById('pov-nota-embed-container');
    DOM.povNotaEmbedFrame = document.getElementById('pov-nota-embed-frame');
    DOM.povNotaBodyRendered = document.getElementById('pov-nota-body-rendered');

    // Fasa 4B.2: POV Nota Telemetry & Guidance Elements
    DOM.povNotaValYaw = document.getElementById('pov-nota-val-yaw');
    DOM.povNotaValPitch = document.getElementById('pov-nota-val-pitch');
    DOM.povNotaValStatus = document.getElementById('pov-nota-val-status');
    DOM.povNotaStatusBanner = document.getElementById('pov-nota-status-banner');
    DOM.povNotaBannerIcon = document.getElementById('pov-nota-banner-icon');
    DOM.povNotaBannerText = document.getElementById('pov-nota-banner-text');

    // Fasa 4C: Kuiz & Permainan DOM Elements (Standard Floating Panel)
    DOM.kuizSelectionView = document.getElementById('kuiz-selection-view');
    DOM.tabKuizObjective = document.getElementById('tab-kuiz-objective');
    DOM.tabKuizGames = document.getElementById('tab-kuiz-games');
    DOM.kuizCardsScroll = document.getElementById('kuiz-cards-scroll');
    DOM.gamesCardsScroll = document.getElementById('games-cards-scroll');
    DOM.activeKuizView = document.getElementById('active-kuiz-view');
    DOM.kuizQuestionCounter = document.getElementById('kuiz-question-counter');
    DOM.kuizTopicBadge = document.getElementById('kuiz-topic-badge');
    DOM.kuizLiveScoreText = document.getElementById('kuiz-live-score-text');
    DOM.kuizProgressBar = document.getElementById('kuiz-progress-bar');
    DOM.kuizQuestionTitle = document.getElementById('kuiz-question-title');
    DOM.kuizQuestionText = document.getElementById('kuiz-question-text');
    DOM.kuizImgContainer = document.getElementById('kuiz-img-container');
    DOM.kuizQuestionImg = document.getElementById('kuiz-question-img');
    DOM.kuizOptionsGrid = document.getElementById('kuiz-options-grid');
    DOM.kuizFeedbackCard = document.getElementById('kuiz-feedback-card');
    DOM.feedbackIcon = document.getElementById('feedback-icon');
    DOM.feedbackTitle = document.getElementById('feedback-title');
    DOM.feedbackExplanation = document.getElementById('feedback-explanation');
    DOM.btnKuizNext = document.getElementById('btn-kuiz-next');
    DOM.btnKuizNextText = document.getElementById('btn-kuiz-next-text');
    DOM.kuizResultView = document.getElementById('kuiz-result-view');
    DOM.resultHeadline = document.getElementById('result-headline');
    DOM.resultScorePercent = document.getElementById('result-score-percent');
    DOM.resultScorePoints = document.getElementById('result-score-points');
    DOM.resultFeedbackDesc = document.getElementById('result-feedback-desc');
    DOM.resultStatCorrect = document.getElementById('result-stat-correct');
    DOM.resultStatWrong = document.getElementById('result-stat-wrong');
    DOM.btnResultRetry = document.getElementById('btn-result-retry');
    DOM.btnResultChoose = document.getElementById('btn-result-choose');

    // Fasa 4C: Kuiz & Permainan DOM Elements (POV Card)
    DOM.povKuizSelectionView = document.getElementById('pov-kuiz-selection-view');
    DOM.povTabKuizObjective = document.getElementById('pov-tab-kuiz-objective');
    DOM.povTabKuizGames = document.getElementById('pov-tab-kuiz-games');
    DOM.povKuizCardsScroll = document.getElementById('pov-kuiz-cards-scroll');
    DOM.povGamesCardsScroll = document.getElementById('pov-games-cards-scroll');
    DOM.povActiveKuizView = document.getElementById('pov-active-kuiz-view');
    DOM.povKuizTelemetryHudStrip = document.getElementById('pov-kuiz-telemetry-hud-strip');
    DOM.povKuizValYaw = document.getElementById('pov-kuiz-val-yaw');
    DOM.povKuizValPitch = document.getElementById('pov-kuiz-val-pitch');
    DOM.povKuizValStatus = document.getElementById('pov-kuiz-val-status');
    DOM.povKuizStatusBanner = document.getElementById('pov-kuiz-status-banner');
    DOM.povKuizBannerIcon = document.getElementById('pov-kuiz-banner-icon');
    DOM.povKuizBannerText = document.getElementById('pov-kuiz-banner-text');
    DOM.povKuizBannerActions = document.getElementById('pov-kuiz-banner-actions');
    DOM.povKuizBtnRetrySensor = document.getElementById('pov-kuiz-btn-retry-sensor');
    DOM.povKuizBtnFallbackPinned = document.getElementById('pov-kuiz-btn-fallback-pinned');
    DOM.povKuizQuestionCounter = document.getElementById('pov-kuiz-question-counter');
    DOM.povKuizTopicBadge = document.getElementById('pov-kuiz-topic-badge');
    DOM.povKuizLiveScoreText = document.getElementById('pov-kuiz-live-score-text');
    DOM.povKuizProgressBar = document.getElementById('pov-kuiz-progress-bar');
    DOM.povKuizQuestionTitle = document.getElementById('pov-kuiz-question-title');
    DOM.povKuizQuestionText = document.getElementById('pov-kuiz-question-text');
    DOM.povKuizImgContainer = document.getElementById('pov-kuiz-img-container');
    DOM.povKuizQuestionImg = document.getElementById('pov-kuiz-question-img');
    DOM.povKuizOptionsGrid = document.getElementById('pov-kuiz-options-grid');
    DOM.povKuizFeedbackCard = document.getElementById('pov-kuiz-feedback-card');
    DOM.povFeedbackIcon = document.getElementById('pov-feedback-icon');
    DOM.povFeedbackTitle = document.getElementById('pov-feedback-title');
    DOM.povFeedbackExplanation = document.getElementById('pov-feedback-explanation');
    DOM.povBtnKuizNext = document.getElementById('pov-btn-kuiz-next');
    DOM.povBtnKuizNextText = document.getElementById('pov-btn-kuiz-next-text');
    DOM.povKuizResultView = document.getElementById('pov-kuiz-result-view');
    DOM.povResultHeadline = document.getElementById('pov-result-headline');
    DOM.povResultScorePercent = document.getElementById('pov-result-score-percent');
    DOM.povResultScorePoints = document.getElementById('pov-result-score-points');
    DOM.povResultFeedbackDesc = document.getElementById('pov-result-feedback-desc');
    DOM.povResultStatCorrect = document.getElementById('pov-result-stat-correct');
    DOM.povResultStatWrong = document.getElementById('pov-result-stat-wrong');
    DOM.povBtnResultRetry = document.getElementById('pov-btn-result-retry');
    DOM.povBtnResultChoose = document.getElementById('pov-btn-result-choose');

    // Fasa 4E-B.2: Explicit Element Mapping (Zero monkey-patching of global DOM API)
    DOM.povPanelVideo = document.getElementById('pov-panel-video');
    DOM.povPanelNota = document.getElementById('pov-panel-nota');
    DOM.povAnchor = DOM.povPanelVideo;

    // Fasa 4E-B.2.1: Multi-Panel Spatial Toolbar & Add Scan Elements
    DOM.arMultiPanelBar = document.getElementById('ar-multi-panel-bar');
    DOM.btnAddScan = document.getElementById('btn-add-scan');
    DOM.btnCancelScan = document.getElementById('btn-cancel-scan');
    DOM.multiPanelBadgeCount = document.getElementById('multi-panel-badge-count');
    DOM.multiPanelCountText = document.getElementById('multi-panel-count-text');
    DOM.multiPanelTagsList = document.getElementById('multi-panel-tags-list');

    // Fasa 4E-B.1: Nota Panel Specific DOM Elements
    DOM.povNotaCard = document.getElementById('pov-nota-card-container');
    DOM.povNotaHeader = document.getElementById('pov-nota-fixed-header');
    DOM.povNotaBody = document.getElementById('pov-nota-scrollable-body');
    DOM.povNotaFooter = document.getElementById('pov-nota-sticky-footer');
    DOM.povNotaCornerResizeHandle = document.getElementById('pov-nota-corner-resize-handle');
    DOM.povNotaSensorPill = document.getElementById('pov-nota-sensor-pill');
    DOM.povNotaSensorPing = document.getElementById('pov-nota-sensor-ping');
    DOM.povNotaSensorText = document.getElementById('pov-nota-sensor-text');
    DOM.povNotaToolbar = document.getElementById('pov-nota-toolbar');
    DOM.povNotaBtnToggleCam = document.getElementById('pov-nota-btn-toggle-cam');
    DOM.povNotaCamIcon = document.getElementById('pov-nota-cam-icon');
    DOM.povNotaCamText = document.getElementById('pov-nota-cam-text');
    DOM.povNotaSizeS = document.getElementById('pov-nota-size-s');
    DOM.povNotaSizeM = document.getElementById('pov-nota-size-m');
    DOM.povNotaSizeL = document.getElementById('pov-nota-size-l');
    DOM.povNotaBtnAnchor = document.getElementById('pov-nota-btn-anchor');
    DOM.povNotaAnchorIcon = document.getElementById('pov-nota-anchor-icon');
    DOM.povNotaAnchorText = document.getElementById('pov-nota-anchor-text');
    DOM.povNotaBtnCancel = document.getElementById('pov-nota-btn-cancel');
    DOM.povNotaBtnExitPOV = document.getElementById('pov-nota-btn-exit-pov');
    DOM.povNotaBtnChangeContent = document.getElementById('pov-nota-btn-change-content');
    DOM.povNotaBtnBackPinned = document.getElementById('pov-nota-btn-back-pinned');
    DOM.povNotaBtnClose = document.getElementById('pov-nota-btn-close');

    // Fasa 4E-C.2: Kuiz Panel Specific DOM Elements
    DOM.povPanelKuiz = document.getElementById('pov-panel-kuiz');
    DOM.povKuizCard = document.getElementById('pov-kuiz-card-container');
    DOM.povKuizHeader = document.getElementById('pov-kuiz-fixed-header');
    DOM.povKuizScrollableBody = document.getElementById('pov-kuiz-scrollable-body');
    DOM.povKuizBody = DOM.povKuizScrollableBody;
    DOM.povKuizFooter = document.getElementById('pov-kuiz-sticky-footer');
    DOM.povKuizCornerResizeHandle = document.getElementById('pov-kuiz-corner-resize-handle');
    DOM.povKuizSensorPill = document.getElementById('pov-kuiz-sensor-pill');
    DOM.povKuizSensorPing = document.getElementById('pov-kuiz-sensor-ping');
    DOM.povKuizSensorText = document.getElementById('pov-kuiz-sensor-text');
    DOM.povKuizToolbar = document.getElementById('pov-kuiz-toolbar');
    DOM.povKuizBtnToggleCam = document.getElementById('pov-kuiz-btn-toggle-cam');
    DOM.povKuizCamIcon = document.getElementById('pov-kuiz-cam-icon');
    DOM.povKuizCamText = document.getElementById('pov-kuiz-cam-text');
    DOM.povKuizSizeS = document.getElementById('pov-kuiz-size-s');
    DOM.povKuizSizeM = document.getElementById('pov-kuiz-size-m');
    DOM.povKuizSizeL = document.getElementById('pov-kuiz-size-l');
    DOM.povKuizBtnAnchor = document.getElementById('pov-kuiz-btn-anchor');
    DOM.povKuizAnchorIcon = document.getElementById('pov-kuiz-anchor-icon');
    DOM.povKuizAnchorText = document.getElementById('pov-kuiz-anchor-text');
    DOM.povKuizBtnChangeContent = document.getElementById('pov-kuiz-btn-change-content');
    DOM.povKuizBtnBackPinned = document.getElementById('pov-kuiz-btn-back-pinned');
    DOM.povKuizBtnClose = document.getElementById('pov-kuiz-btn-close');

    // Fasa 4F: SelBot AI Panel Specific DOM Elements (Floating & POV)
    DOM.selbotArView = document.getElementById('selbot-ar-view');
    DOM.selbotArStatusBadge = document.getElementById('selbot-ar-status-badge');
    DOM.selbotArSyncLabel = document.getElementById('selbot-ar-sync-label');
    DOM.btnSelbotArNewChat = document.getElementById('btn-selbot-ar-new-chat');
    DOM.btnSelbotArHistoryToggle = document.getElementById('btn-selbot-ar-history-toggle');
    DOM.selbotArHistoryCount = document.getElementById('selbot-ar-history-count');
    DOM.selbotArHistoryPanel = document.getElementById('selbot-ar-history-panel');
    DOM.btnSelbotArHistoryClose = document.getElementById('btn-selbot-ar-history-close');
    DOM.selbotArConvList = document.getElementById('selbot-ar-conv-list');
    DOM.selbotArChatFeed = document.getElementById('selbot-ar-chat-feed');
    DOM.selbotArTypingIndicator = document.getElementById('selbot-ar-typing-indicator');
    DOM.selbotArSuggestions = document.getElementById('selbot-ar-suggestions');
    DOM.selbotArInput = document.getElementById('selbot-ar-input');
    DOM.btnSelbotArSend = document.getElementById('btn-selbot-ar-send');

    DOM.povPanelSelbot = document.getElementById('pov-panel-selbot');
    DOM.povSelbotCard = document.getElementById('pov-selbot-card-container');
    DOM.povSelbotHeader = document.getElementById('pov-selbot-fixed-header');
    DOM.povSelbotScrollableBody = document.getElementById('pov-selbot-scrollable-body');
    DOM.povSelbotBody = DOM.povSelbotScrollableBody;
    DOM.povSelbotFooter = document.getElementById('pov-selbot-sticky-footer');
    DOM.povSelbotCornerResizeHandle = document.getElementById('pov-selbot-corner-resize-handle');
    DOM.povSelbotSensorPill = document.getElementById('pov-selbot-sensor-pill');
    DOM.povSelbotSensorPing = document.getElementById('pov-selbot-sensor-ping');
    DOM.povSelbotSensorText = document.getElementById('pov-selbot-sensor-text');
    DOM.povSelbotToolbar = document.getElementById('pov-selbot-toolbar');
    DOM.povSelbotBtnToggleCam = document.getElementById('pov-selbot-btn-toggle-cam');
    DOM.povSelbotCamIcon = document.getElementById('pov-selbot-cam-icon');
    DOM.povSelbotCamText = document.getElementById('pov-selbot-cam-text');
    DOM.povSelbotSizeS = document.getElementById('pov-selbot-size-s');
    DOM.povSelbotSizeM = document.getElementById('pov-selbot-size-m');
    DOM.povSelbotSizeL = document.getElementById('pov-selbot-size-l');
    DOM.povSelbotValYaw = document.getElementById('pov-selbot-val-yaw');
    DOM.povSelbotValPitch = document.getElementById('pov-selbot-val-pitch');
    DOM.povSelbotValStatus = document.getElementById('pov-selbot-val-status');
    DOM.povSelbotStatusBanner = document.getElementById('pov-selbot-status-banner');
    DOM.povSelbotBannerIcon = document.getElementById('pov-selbot-banner-icon');
    DOM.povSelbotBannerText = document.getElementById('pov-selbot-banner-text');
    DOM.povSelbotBannerActions = document.getElementById('pov-selbot-banner-actions');
    DOM.povSelbotBtnRetrySensor = document.getElementById('pov-selbot-btn-retry-sensor');
    DOM.povSelbotBtnFallbackPinned = document.getElementById('pov-selbot-btn-fallback-pinned');
    DOM.povActiveSelbotView = document.getElementById('pov-active-selbot-view');
    DOM.povSelbotStatusBadge = document.getElementById('pov-selbot-status-badge');
    DOM.povSelbotSyncLabel = document.getElementById('pov-selbot-sync-label');
    DOM.btnPovSelbotNewChat = document.getElementById('btn-pov-selbot-new-chat');
    DOM.btnPovSelbotHistoryToggle = document.getElementById('btn-pov-selbot-history-toggle');
    DOM.povSelbotHistoryCount = document.getElementById('pov-selbot-history-count');
    DOM.povSelbotHistoryPanel = document.getElementById('pov-selbot-history-panel');
    DOM.btnPovSelbotHistoryClose = document.getElementById('btn-pov-selbot-history-close');
    DOM.povSelbotConvList = document.getElementById('pov-selbot-conv-list');
    DOM.povSelbotChatFeed = document.getElementById('pov-selbot-chat-feed');
    DOM.povSelbotTypingIndicator = document.getElementById('pov-selbot-typing-indicator');
    DOM.povSelbotSuggestions = document.getElementById('pov-selbot-suggestions');
    DOM.povSelbotInput = document.getElementById('pov-selbot-input');
    DOM.btnPovSelbotSend = document.getElementById('btn-pov-selbot-send');
    DOM.povSelbotBtnStartPOV = document.getElementById('pov-selbot-btn-start-pov');
    DOM.povSelbotBtnAnchor = document.getElementById('pov-selbot-btn-anchor');
    DOM.povSelbotAnchorIcon = document.getElementById('pov-selbot-anchor-icon');
    DOM.povSelbotAnchorText = document.getElementById('pov-selbot-anchor-text');
    DOM.povSelbotBtnChangeContent = document.getElementById('pov-selbot-btn-change-content');
    DOM.povSelbotBtnBackPinned = document.getElementById('pov-selbot-btn-back-pinned');
    DOM.povSelbotBtnClose = document.getElementById('pov-selbot-btn-close');

    // Fasa 3C POV Video DOM Elements
    DOM.povCard = document.getElementById('pov-card-container');
    DOM.povHeader = document.getElementById('pov-fixed-header');
    DOM.povBody = document.getElementById('pov-scrollable-body');
    DOM.povFooter = document.getElementById('pov-sticky-footer');
    DOM.povSensorPill = document.getElementById('pov-sensor-pill');
    DOM.povSensorPing = document.getElementById('pov-sensor-ping');
    DOM.povSensorText = document.getElementById('pov-sensor-text');
    DOM.povToolbar = document.getElementById('pov-toolbar');
    DOM.povBtnToggleCam = document.getElementById('pov-btn-toggle-cam');
    DOM.povCamIcon = document.getElementById('pov-cam-icon');
    DOM.povCamText = document.getElementById('pov-cam-text');
    DOM.povSizeS = document.getElementById('pov-size-s');
    DOM.povSizeM = document.getElementById('pov-size-m');
    DOM.povSizeL = document.getElementById('pov-size-l');
    DOM.povCompassRing = document.getElementById('pov-compass-ring');
    DOM.povNeedle = document.getElementById('pov-needle');
    DOM.povTargetLockIcon = document.getElementById('pov-target-lock-icon');
    DOM.povStatusBanner = document.getElementById('pov-status-banner');
    DOM.povBannerIcon = document.getElementById('pov-banner-icon');
    DOM.povBannerText = document.getElementById('pov-banner-text');
    DOM.povBannerActions = document.getElementById('pov-banner-actions');
    DOM.povBtnRetrySensor = document.getElementById('pov-btn-retry-sensor');
    DOM.povBtnFallbackPinned = document.getElementById('pov-btn-fallback-pinned');
    DOM.povNotaBannerActions = document.getElementById('pov-nota-banner-actions');
    DOM.povNotaBtnRetrySensor = document.getElementById('pov-nota-btn-retry-sensor');
    DOM.povNotaBtnFallbackPinned = document.getElementById('pov-nota-btn-fallback-pinned');
    DOM.povValYaw = document.getElementById('pov-val-yaw');
    DOM.povValPitch = document.getElementById('pov-val-pitch');
    DOM.povValStatus = document.getElementById('pov-val-status');
    DOM.povBtnStartPOV = document.getElementById('pov-btn-start-pov');
    DOM.povNotaBtnStartPOV = document.getElementById('pov-nota-btn-start-pov');
    DOM.povKuizBtnStartPOV = document.getElementById('pov-kuiz-btn-start-pov');
    DOM.floatingPovStatusBadge = document.getElementById('floating-pov-status-badge');
    DOM.floatingPovStatusIcon = document.getElementById('floating-pov-status-icon');
    DOM.floatingPovStatusText = document.getElementById('floating-pov-status-text');
    DOM.povBtnAnchor = document.getElementById('pov-btn-anchor');
    DOM.povAnchorIcon = document.getElementById('pov-anchor-icon');
    DOM.povAnchorText = document.getElementById('pov-anchor-text');
    DOM.povBtnCancel = document.getElementById('pov-btn-cancel');
    DOM.povBtnExitPOV = document.getElementById('pov-btn-exit-pov');
    DOM.povBtnChangeVideo = document.getElementById('pov-btn-change-video');
    DOM.povBtnRecalibrate = document.getElementById('pov-btn-recalibrate');
    DOM.povBtnBackPinned = document.getElementById('pov-btn-back-pinned');
    DOM.povBtnClose = document.getElementById('pov-btn-close');
    DOM.povOffscreenPointer = document.getElementById('pov-offscreen-pointer');
    DOM.povPointerArrow = document.getElementById('pov-pointer-arrow');
    DOM.povPointerBearing = document.getElementById('pov-pointer-bearing');

    // Fasa C: Real Video Player Elements in POV
    DOM.povActivePlayerView = document.getElementById('pov-active-player-view');
    DOM.povPlayerFrame = document.getElementById('pov-player-frame');
    DOM.povPlayerTitle = document.getElementById('pov-player-title');
    DOM.povPlayerDesc = document.getElementById('pov-player-desc');
    DOM.povVideoSelectionView = document.getElementById('pov-video-selection-view');
    DOM.povVideoCardsScroll = document.getElementById('pov-video-cards-scroll');

    // Fixed Floating Recovery Bar
    DOM.povFixedRecoveryBar = document.getElementById('pov-fixed-recovery-bar');
    DOM.povRecCenter = document.getElementById('pov-rec-center');
    DOM.povRecRecalibrate = document.getElementById('pov-rec-recalibrate');
    DOM.povRecCam = document.getElementById('pov-rec-cam');
    DOM.povRecCamIcon = document.getElementById('pov-rec-cam-icon');
    DOM.povRecCamText = document.getElementById('pov-rec-cam-text');
    DOM.povRecBackPinned = document.getElementById('pov-rec-back-pinned');
    DOM.povRecClose = document.getElementById('pov-rec-close');

    // Desktop POV Simulator & Collapsible Toggle
    DOM.povSimController = document.getElementById('pov-sim-controller');
    DOM.povSimAngleBadge = document.getElementById('pov-sim-angle-badge');
    DOM.btnToggleSimCollapse = document.getElementById('btn-toggle-sim-collapse');
    DOM.simCollapseIcon = document.getElementById('sim-collapse-icon');
    DOM.simControlsBody = document.getElementById('sim-controls-body');
    DOM.povSimSlider = document.getElementById('pov-sim-slider');
    DOM.povSimLeft = document.getElementById('pov-sim-left');
    DOM.povSimCenter = document.getElementById('pov-sim-center');
    DOM.povSimRight = document.getElementById('pov-sim-right');
    DOM.povSimPitchSlider = document.getElementById('pov-sim-pitch-slider');
    DOM.povSimDown = document.getElementById('pov-sim-down');
    DOM.povSimPitchCenter = document.getElementById('pov-sim-pitch-center');
    DOM.povSimUp = document.getElementById('pov-sim-up');

    // Sensor Diagnostics Drawer
    DOM.diagnosticsDrawer = document.getElementById('diagnostics-drawer');
    DOM.btnCloseDiagnostics = document.getElementById('btn-close-diagnostics');
    DOM.diagDevice = document.getElementById('diag-device');
    DOM.diagBrowser = document.getElementById('diag-browser');
    DOM.diagScreenOrient = document.getElementById('diag-screen-orient');
    DOM.diagPermission = document.getElementById('diag-permission');
    DOM.diagSensorActive = document.getElementById('diag-sensor-active');
    DOM.diagEventCount = document.getElementById('diag-event-count');
    DOM.diagRawAngles = document.getElementById('diag-raw-angles');
    DOM.diagYaw = document.getElementById('diag-yaw');
    DOM.diagPitch = document.getElementById('diag-pitch');
    DOM.diagRoll = document.getElementById('diag-roll');
    DOM.diagAnchor = document.getElementById('diag-anchor');
    DOM.diagDeltaYaw = document.getElementById('diag-delta-yaw');
    DOM.diagDeltaPitch = document.getElementById('diag-delta-pitch');
    DOM.diagMode = document.getElementById('diag-mode');
    DOM.diagCam = document.getElementById('diag-cam');
    DOM.diagPanelVis = document.getElementById('diag-panel-vis');
    DOM.diagModule = document.getElementById('diag-module');
    DOM.diagLastUpdate = document.getElementById('diag-last-update');
    DOM.diagPanelPos = document.getElementById('diag-panel-pos');
    DOM.diagTransform = document.getElementById('diag-transform');
    DOM.diagVideoStatus = document.getElementById('diag-video-status');
    DOM.diagNotaStatus = document.getElementById('diag-nota-status');

    // Fasa 4E-D.1.1: Telemetri Kamera & MindAR WebAR
    DOM.diagCamStatus = document.getElementById('diag-cam-status');
    DOM.diagVideoDim = document.getElementById('diag-video-dim');
    DOM.diagVideoReady = document.getElementById('diag-video-ready');
    DOM.diagMindarStatus = document.getElementById('diag-mindar-status');
    DOM.diagMarkerMindStatus = document.getElementById('diag-marker-mind-status');
    DOM.diagWebglStatus = document.getElementById('diag-webgl-status');
    DOM.diagLastError = document.getElementById('diag-last-error');

    // Exit Confirmation Modal Dialog
    DOM.exitModalBackdrop = document.getElementById('exit-modal-backdrop');
    DOM.btnExitCancel = document.getElementById('btn-exit-cancel');
    DOM.btnExitConfirm = document.getElementById('btn-exit-confirm');

    // Fasa 4E-E.1: Jelajah 3D Integration Button & Confirmation Modal
    DOM.btnLaunchJelajah3d = document.getElementById('btn-launch-jelajah3d');
    DOM.jelajah3dModalBackdrop = document.getElementById('jelajah3d-modal-backdrop');
    DOM.btnJelajah3dCancel = document.getElementById('btn-jelajah3d-cancel');
    DOM.btnJelajah3dConfirm = document.getElementById('btn-jelajah3d-confirm');

    // Fasa 4C.3: Scanner Recovery & Embedded Games
    DOM.scannerPromptIcon = document.getElementById('scanner-prompt-icon');
    DOM.scannerPromptText = document.getElementById('scanner-prompt-text');
    DOM.scannerRecoveryBox = document.getElementById('scanner-recovery-box');
    DOM.btnRestartCamera = document.getElementById('btn-restart-camera');

    DOM.embeddedGameView = document.getElementById('embedded-game-view');
    DOM.btnCloseEmbeddedGame = document.getElementById('btn-close-embedded-game');
    DOM.embeddedGameIcon = document.getElementById('embedded-game-icon');
    DOM.embeddedGameTitle = document.getElementById('embedded-game-title');
    DOM.btnToggleGameFocus = document.getElementById('btn-toggle-game-focus');
    DOM.gameFocusIcon = document.getElementById('game-focus-icon');
    DOM.gameFocusText = document.getElementById('game-focus-text');
    DOM.embeddedGameLoading = document.getElementById('embedded-game-loading');
    DOM.embeddedGameIframe = document.getElementById('embedded-game-iframe');

    // POV Embedded Games
    DOM.povEmbeddedGameView = document.getElementById('pov-embedded-game-view');
    DOM.povBtnCloseEmbeddedGame = document.getElementById('pov-btn-close-embedded-game');
    DOM.povEmbeddedGameIcon = document.getElementById('pov-embedded-game-icon');
    DOM.povEmbeddedGameTitle = document.getElementById('pov-embedded-game-title');
    DOM.povBtnToggleGameFocus = document.getElementById('pov-btn-toggle-game-focus');
    DOM.povGameFocusIcon = document.getElementById('pov-game-focus-icon');
    DOM.povGameFocusText = document.getElementById('pov-game-focus-text');
    DOM.povEmbeddedGameLoading = document.getElementById('pov-embedded-game-loading');
    DOM.povEmbeddedGameIframe = document.getElementById('pov-embedded-game-iframe');
    DOM.embeddedIframeWrapper = document.getElementById('embedded-iframe-wrapper');
    DOM.povEmbeddedIframeWrapper = document.getElementById('pov-embedded-iframe-wrapper');
    DOM.povCornerResizeHandle = document.getElementById('pov-corner-resize-handle');

    // Fasa 4D-B: CellQuest 3D Elements
    DOM.cellquestSelectionView = document.getElementById('cellquest-selection-view');
    DOM.btnChoiceAnimal = document.getElementById('btn-choice-animal');
    DOM.btnChoicePlant = document.getElementById('btn-choice-plant');
    DOM.povCellquestSelectionView = document.getElementById('pov-cellquest-selection-view');
    DOM.povBtnChoiceAnimal = document.getElementById('pov-btn-choice-animal');
    DOM.povBtnChoicePlant = document.getElementById('pov-btn-choice-plant');
    DOM.cellquestStatusNoticeText = document.getElementById('cellquest-status-notice-text');
    DOM.povCellquestStatusNoticeText = document.getElementById('pov-cellquest-status-notice-text');

    // Fasa 4D-C: Direct AR CellQuest 3D Overlay Elements
    DOM.cellquestArHud = document.getElementById('cellquest-ar-hud');
    DOM.cqHudBtnBack = document.getElementById('cq-hud-btn-back');
    DOM.cqHudCellName = document.getElementById('cq-hud-cell-name');
    DOM.cqTrackingStatus = document.getElementById('cq-tracking-status');
    DOM.cqStatusText = document.getElementById('cq-status-text');
    DOM.cqLoadingSpinner = document.getElementById('cq-loading-spinner');
    DOM.cqSpinnerText = document.getElementById('cq-spinner-text');
    DOM.cqOrganelleCard = document.getElementById('cq-organelle-card');
    DOM.cqCardIcon = document.getElementById('cq-card-icon');
    DOM.cqCardName = document.getElementById('cq-card-name');
    DOM.cqCardCategory = document.getElementById('cq-card-category');
    DOM.cqCardClose = document.getElementById('cq-card-close');
    DOM.cqCardFunction = document.getElementById('cq-card-function');
    DOM.cqCardAnalogy = document.getElementById('cq-card-analogy');
    DOM.cqCardFact = document.getElementById('cq-card-fact');
    DOM.cqHintPill = document.getElementById('cq-hint-pill');
    DOM.cqBottomPovDock = document.getElementById('cq-bottom-pov-dock');
    DOM.cqDockCellName = document.getElementById('cq-dock-cell-name');
    DOM.cqDockLockBadge = document.getElementById('cq-dock-lock-badge');
    DOM.cqDockQuickSwitch = document.getElementById('cq-dock-quick-switch');
    DOM.cqSwitchPlant = document.getElementById('cq-switch-plant');
    DOM.cqSwitchAnimal = document.getElementById('cq-switch-animal');
    DOM.cqBottomControls = document.getElementById('cq-bottom-controls');
    DOM.cqBtnAnimal = document.getElementById('cq-btn-animal');
    DOM.cqBtnPlant = document.getElementById('cq-btn-plant');
    DOM.cqBtnCompare = document.getElementById('cq-btn-compare');
    DOM.cqRowActiveModel = document.getElementById('cq-row-active-model');
    DOM.cqSelectAnimal = document.getElementById('cq-select-animal');
    DOM.cqSelectPlant = document.getElementById('cq-select-plant');
    DOM.cqBtnLabels = document.getElementById('cq-btn-labels');
    DOM.cqLabelsBtnText = document.getElementById('cq-labels-btn-text');
    DOM.cqBtnDiffModal = document.getElementById('cq-btn-diff-modal');
    DOM.cqCompareModal = document.getElementById('cq-compare-modal');
    DOM.cqBtnCloseCompare = document.getElementById('cq-btn-close-compare');
    DOM.cqBtnDoneCompare = document.getElementById('cq-btn-done-compare');
    DOM.cqTabDiff = document.getElementById('cq-tab-diff');
    DOM.cqTabSim = document.getElementById('cq-tab-sim');
    DOM.cqCompareViewDiff = document.getElementById('cq-compare-view-diff');
    DOM.cqCompareViewSim = document.getElementById('cq-compare-view-sim');
    DOM.cqViewDiff = DOM.cqCompareViewDiff;
    DOM.cqViewSim = DOM.cqCompareViewSim;
    DOM.cqBtnRotate = document.getElementById('cq-btn-rotate');
    DOM.cqBtnDrag = document.getElementById('cq-btn-drag');
    DOM.cqDragIcon = document.getElementById('cq-drag-icon');
    DOM.cqDragLabel = document.getElementById('cq-drag-label');
    DOM.cqBtnPin = document.getElementById('cq-btn-pin');
    DOM.cqPinIcon = document.getElementById('cq-pin-icon');
    DOM.cqPinLabel = document.getElementById('cq-pin-label');
    DOM.cqBtnPOV = document.getElementById('cq-btn-pov');
    DOM.cqPovIcon = document.getElementById('cq-pov-icon');
    DOM.cqPovLabel = document.getElementById('cq-pov-label');
    DOM.cqBtnZoomIn = document.getElementById('cq-btn-zoom-in');
    DOM.cqBtnZoomOut = document.getElementById('cq-btn-zoom-out');
    DOM.cqBtnReset = document.getElementById('cq-btn-reset');
    DOM.cqBtnRecenter = document.getElementById('cq-btn-recenter');

    // Fasa 4D-C.1: Top HUD, CellQuest Diagnostics & Telemetry Elements
    DOM.topAppHud = document.querySelector('.ar-top-hud');
    DOM.cqHudBtnDiagnostics = document.getElementById('cq-hud-btn-diagnostics');
    DOM.diagBtnToggleDebugCube = document.getElementById('diag-btn-toggle-debug-cube');
    DOM.diagCqGlbStatus = document.getElementById('diag-cq-glb-status');
    DOM.diagCqActiveModel = document.getElementById('diag-cq-active-model');
    DOM.diagCqTrackingState = document.getElementById('diag-cq-tracking-state');
    DOM.diagCqInteractionMode = document.getElementById('diag-cq-interaction-mode');
    DOM.diagCqPinEnabled = document.getElementById('diag-cq-pin-enabled');
    DOM.diagCqParent = document.getElementById('diag-cq-parent');
    DOM.diagCqMeshCount = document.getElementById('diag-cq-mesh-count');
    DOM.diagCqPos = document.getElementById('diag-cq-pos');
    DOM.diagCqScale = document.getElementById('diag-cq-scale');
    DOM.diagCqPointerEvent = document.getElementById('diag-cq-pointer-event');
    DOM.diagCqBounds = document.getElementById('diag-cq-bounds');
    DOM.diagCqRadius = document.getElementById('diag-cq-radius');
    DOM.diagCqAnchor = document.getElementById('diag-cq-anchor');
    DOM.diagCqWebgl = document.getElementById('diag-cq-webgl');
    DOM.diagCqSpatialMode = document.getElementById('diag-cq-spatial-mode');
    DOM.diagCqAnchorHeading = document.getElementById('diag-cq-anchor-heading');
    DOM.diagCqVCam = document.getElementById('diag-cq-vcam');
    DOM.diagCqDelta = document.getElementById('diag-cq-delta');
    DOM.diagCqCamNearFar = document.getElementById('diag-cq-cam-near-far');
    DOM.diagCqFrustum = document.getElementById('diag-cq-frustum');

    // Fasa 4D-D.2: CellQuest POV Setup Banner & Action Controls
    DOM.cqPovSetupBanner = document.getElementById('cq-pov-setup-banner');
    DOM.cqPovSensorStatus = document.getElementById('cq-pov-sensor-status');
    DOM.cqPovStatusDot = document.getElementById('cq-pov-status-dot');
    DOM.cqPovSensorText = document.getElementById('cq-pov-sensor-text');
    DOM.cqBtnPovAnchor = document.getElementById('cq-btn-pov-anchor');
    DOM.cqBtnPovCancel = document.getElementById('cq-btn-pov-cancel');
    DOM.cqPovDeadSensorBox = document.getElementById('cq-pov-dead-sensor-box');
    DOM.cqBtnPovRetry = document.getElementById('cq-btn-pov-retry');
    DOM.cqBtnPovUsePin = document.getElementById('cq-btn-pov-use-pin');

    // Fasa 4E-E.2: Jelajah 3D Marker Intro Panel Elements (Target Index 5)
    DOM.jelajah3dIntroBackdrop = document.getElementById('jelajah3d-marker-intro-backdrop');
    DOM.jelajah3dIntroCard = document.getElementById('jelajah3d-marker-intro-card');
    DOM.btnJelajah3dIntroStart = document.getElementById('btn-jelajah3d-intro-start');
    DOM.btnJelajah3dIntroClose = document.getElementById('btn-jelajah3d-intro-close');

    // Fasa 4E-F.1: Onboarding, Panduan Imbasan, Selepas Kesan & Panduan Kunci Pandangan
    DOM.btnOpenUserGuide = document.getElementById('btn-open-user-guide');
    DOM.scannerGuideTitle = document.getElementById('scanner-guide-title');
    DOM.scannerGuideSubtitle = document.getElementById('scanner-guide-subtitle');
    DOM.scannerTipsBox = document.getElementById('scanner-tips-box');
    DOM.postDetectGuide = document.getElementById('ar-post-detection-guide');
    DOM.postDetectIcon = document.getElementById('post-detect-icon');
    DOM.postDetectTitle = document.getElementById('post-detect-title');
    DOM.postDetectSubtitle = document.getElementById('post-detect-subtitle');
    DOM.btnDismissPostDetect = document.getElementById('btn-dismiss-post-detect');
    DOM.povInteractiveGuide = document.getElementById('ar-pov-interactive-guide');
    DOM.povGuideStepBadge = document.getElementById('pov-guide-step-badge');
    DOM.povGuideTitle = document.getElementById('pov-guide-title');
    DOM.povGuideDesc = document.getElementById('pov-guide-desc');
    DOM.povGuideDots = document.getElementById('pov-guide-dots');
    DOM.btnPovGuidePrev = document.getElementById('btn-pov-guide-prev');
    DOM.btnPovGuideNext = document.getElementById('btn-pov-guide-next');
    DOM.btnPovGuideSkip = document.getElementById('btn-pov-guide-skip');
    DOM.onboardingBackdrop = document.getElementById('kotak-onboarding-backdrop');
    DOM.onboardingCard = document.getElementById('kotak-onboarding-card');
    DOM.onboardingProgressText = document.getElementById('onboarding-progress-text');
    DOM.onboardingProgressFill = document.getElementById('onboarding-progress-fill');
    DOM.onboardingVisualIcon = document.getElementById('onboarding-visual-icon');
    DOM.onboardingTitle = document.getElementById('onboarding-title');
    DOM.onboardingDesc = document.getElementById('onboarding-desc');
    DOM.onboardingTipText = document.getElementById('onboarding-tip-text');
    DOM.onboardingStepDots = document.getElementById('onboarding-step-dots');
    DOM.btnOnboardingSkip = document.getElementById('btn-onboarding-skip');
    DOM.btnOnboardingPrev = document.getElementById('btn-onboarding-prev');
    DOM.btnOnboardingNext = document.getElementById('btn-onboarding-next');
    DOM.btnOnboardingStart = document.getElementById('btn-onboarding-start');
  }

  /**
   * Show non-intrusive floating toast notification
   */
  function showToast(message, duration = 3000) {
    if (!DOM.toast || !DOM.toastText) return;
    DOM.toastText.textContent = message;
    DOM.toast.classList.add('is-show');
    clearTimeout(DOM.toast._timer);
    DOM.toast._timer = setTimeout(() => {
      DOM.toast.classList.remove('is-show');
    }, duration);
  }

  /**
   * Fasa 4C.3: AR Session Recovery Manager (7-State FSM & Lifecycle Resilience)
   * Prevents camera lockouts on navigation/tab switch, manages dynamic scanner prompts,
   * handles Safari BFCache (pageshow) and provides user-accessible camera recovery.
   */
  const ARSessionRecoveryManager = {
    State: {
      IDLE: 'IDLE',
      STARTING: 'STARTING',
      SCANNING: 'SCANNING',
      MARKER_ACTIVE: 'MARKER_ACTIVE',
      GAME_ACTIVE: 'GAME_ACTIVE',
      RECOVERING: 'RECOVERING',
      ERROR: 'ERROR'
    },
    currentState: 'IDLE',

    setState(newState, detail = {}) {
      console.log(`[ARRecovery] Transition: ${this.currentState} -> ${newState}`, detail);
      this.currentState = newState;
      this.updateScannerUI();
    },

    updateScannerUI() {
      if (!DOM.scannerPromptText) return;

      if (this.currentState === this.State.RECOVERING) {
        if (DOM.scannerPromptIcon) DOM.scannerPromptIcon.textContent = 'autorenew';
        DOM.scannerPromptText.textContent = 'Memulihkan sesi kamera WebAR...';
        if (DOM.scannerRecoveryBox) DOM.scannerRecoveryBox.classList.add('hidden');
        return;
      }

      if (this.currentState === this.State.ERROR) {
        if (DOM.scannerPromptIcon) DOM.scannerPromptIcon.textContent = 'error';
        DOM.scannerPromptText.textContent = 'Kamera terputus. Sila tekan butang untuk aktifkan semula.';
        if (DOM.scannerRecoveryBox) DOM.scannerRecoveryBox.classList.remove('hidden');
        return;
      }

      if (DOM.scannerRecoveryBox) DOM.scannerRecoveryBox.classList.add('hidden');

      const mod = ARState.activeModule || 'video';
      if (mod === 'cellquest') {
        if (DOM.scannerPromptIcon) DOM.scannerPromptIcon.textContent = 'view_in_ar';
        DOM.scannerPromptText.textContent = 'Halakan kamera ke Kad AR CellQuest 3D pada Kotak ARSELNEL';
      } else if (mod === 'kuiz') {
        if (DOM.scannerPromptIcon) DOM.scannerPromptIcon.textContent = 'sports_esports';
        DOM.scannerPromptText.textContent = 'Halakan kamera ke Kad AR Kuiz & Permainan pada Kotak ARSELNEL';
      } else if (mod === 'nota') {
        if (DOM.scannerPromptIcon) DOM.scannerPromptIcon.textContent = 'auto_stories';
        DOM.scannerPromptText.textContent = 'Halakan kamera ke Kad AR Nota pada Kotak ARSELNEL';
      } else {
        if (DOM.scannerPromptIcon) DOM.scannerPromptIcon.textContent = 'view_in_ar';
        DOM.scannerPromptText.textContent = 'Halakan kamera ke mana-mana Kad AR pada Kotak ARSELNEL';
      }
    },

    async recoverCameraSession() {
      console.log('[ARRecovery] Manual/Auto recovery triggered...');
      this.setState(this.State.RECOVERING);
      try {
        showToast('Memulakan semula kamera WebAR...', 2000);
        await initMindAR();
        this.setState(this.State.SCANNING);
        showToast('Kamera WebAR berjaya dipulihkan!', 2500);
      } catch (err) {
        console.error('[ARRecovery] Gagal memulihkan kamera:', err);
        this.setState(this.State.ERROR, { error: err.message });
        showToast('Gagal memulihkan kamera. Sila semak kebenaran peranti.', 4000);
      }
    },

    initLifecycleListeners() {
      // 1. Safari BFCache support (page restored from cache)
      // JANGAN semak !ARState.mindarThree di sini kerana pageshow sentiasa tercetus pada pelayar web
      // sejurus selepas DOMContentLoaded semasa startApp() sedang memuatkan CMS, yang akan menyebabkan double init collision!
      window.addEventListener('pageshow', (event) => {
        console.log('[ARRecovery] pageshow event fired, persisted:', event.persisted);
        if (event.persisted) {
          // Fasa 4E-F.1: Jangan mulakan kamera jika pengguna baharu masih dalam panduan onboarding
          if (!hasCompletedOnboarding() && !ARState.mindarThree) {
            return;
          }
          // BFCache restore Safari iOS: bersihkan pendengar sensor lama sebelum pulihkan sesi kamera
          try {
            cleanupPOVListeners();
            if (ARState.pov && ARState.pov.rafId) {
              cancelAnimationFrame(ARState.pov.rafId);
              ARState.pov.rafId = null;
            }
          } catch (_) { }
          this.recoverCameraSession();
        }
      });

      window.addEventListener('pagehide', () => {
        console.log('[ARRecovery] pagehide event fired, cleaning up session & POV sensors');
        try { cleanupPOVListeners(); } catch (_) { }
        try { cleanupSession(); } catch (_) { }
      });

      // 2. Tab visibility changes (waking back up)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          console.log('[ARRecovery] Tab visibility returned to visible.');
          if (ARState.cameraStream) {
            const allEnded = ARState.cameraStream.getTracks().every(t => t.readyState === 'ended');
            if (allEnded) {
              console.warn('[ARRecovery] Stream tracks ended while tab hidden. Recovering...');
              this.recoverCameraSession();
            }
          }
        }
      });

      // 3. Fallback recovery button
      if (DOM.btnRestartCamera) {
        DOM.btnRestartCamera.addEventListener('click', () => {
          this.recoverCameraSession();
        });
      }
    }
  };

  /**
   * Fasa 4C.4: Game Session State Machine & Isolation Manager
   * Guarantees that interactive AR games remain strictly isolated from marker jitter,
   * lost timeouts, sensor events, and accidental catalog resets.
   */
  const GameSessionManager = {
    State: {
      CATALOG_ACTIVE: 'CATALOG_ACTIVE',
      GAME_LOADING: 'GAME_LOADING',
      GAME_ACTIVE: 'GAME_ACTIVE',
      GAME_PAUSED: 'GAME_PAUSED',
      GAME_CLOSING: 'GAME_CLOSING',
      ERROR: 'ERROR'
    },
    state: 'CATALOG_ACTIVE',
    activeGameId: null,
    activeGameRoute: null,
    activeIframe: null,
    currentPanelMode: 'floating',

    isGameActive() {
      return this.state === this.State.GAME_ACTIVE || this.state === this.State.GAME_LOADING;
    },

    setSessionState(newState, meta = {}) {
      console.log(`[GameSession] 🔄 State Transition: ${this.state} ➔ ${newState}`, meta);
      this.state = newState;
      if (meta.gameId !== undefined) this.activeGameId = meta.gameId;
      if (meta.route !== undefined) this.activeGameRoute = meta.route;
      if (meta.iframe !== undefined) this.activeIframe = meta.iframe;
      if (meta.panelMode !== undefined) this.currentPanelMode = meta.panelMode;

      // Sync with global ARState
      ARState.gameSessionState = newState;
      ARState.activeGameId = this.activeGameId;
      ARState.activeGameRoute = this.activeGameRoute;
    }
  };

  /**
   * ==============================================================================
   * FASA 4E-B.1: SPATIAL PANEL MANAGER (MULTI-PANEL FOUNDATION)
   * Pengurus Asas Dua Panel DOM Bebas: Video (#pov-panel-video) & Nota (#pov-panel-nota)
   * Menyediakan state terasing, pengurusan visibiliti, saiz, dan mod penempatan.
   * ==============================================================================
   */
  const SpatialPanelManager = {
    panels: new Map(),
    activePanelId: 'video',

    init() {
      // 1. Mendaftar Panel Video (Tema Jingga #f97316)
      this.register('video', {
        elementId: 'pov-panel-video',
        theme: 'orange',
        themeColor: '#f97316',
        title: 'Video Pembelajaran',
        icon: 'smart_display',
        markerIndex: 0,
        size: 'medium',
        dragOffset: { x: 0, y: 0 },
        placementMode: 'MARKER_FOLLOW',
        referenceQuaternion: null,
        anchorWorldVector: null,
        isRegistered: true,
        isLoaded: false,
        isActive: false,
        isVisible: false,
        isLocked: false,
        isClosed: false,
        isDestroyed: false,
        playbackState: 'idle',
        savedScrollTop: 0,
        page: 1,
        isInteractive: true,
        lastInteractionTime: Date.now()
      });

      // 2. Mendaftar Panel Nota (Tema Teal #14b8a6)
      this.register('nota', {
        elementId: 'pov-panel-nota',
        theme: 'teal',
        themeColor: '#14b8a6',
        title: 'Nota Interaktif',
        icon: 'auto_stories',
        markerIndex: 1,
        size: 'medium',
        dragOffset: { x: 0, y: 0 },
        placementMode: 'MARKER_FOLLOW',
        referenceQuaternion: null,
        anchorWorldVector: null,
        isRegistered: true,
        isLoaded: false,
        isActive: false,
        isVisible: false,
        isLocked: false,
        isClosed: false,
        isDestroyed: false,
        playbackState: 'idle',
        savedScrollTop: 0,
        page: 1,
        isInteractive: true,
        lastInteractionTime: Date.now()
      });

      // 3. Mendaftar Panel CellQuest 3D (Keserasian + Identiti Bebas Sel Haiwan & Sel Tumbuhan)
      this.register('cellquest', {
        elementId: 'cellquest-ar-hud',
        theme: 'blue',
        themeColor: '#38bdf8',
        title: 'CellQuest 3D',
        icon: 'biotech',
        markerIndex: 3,
        size: 'medium',
        dragOffset: { x: 0, y: 0 },
        placementMode: 'MARKER_FOLLOW',
        referenceQuaternion: null,
        anchorWorldVector: null,
        isRegistered: true,
        isLoaded: false,
        isActive: false,
        isVisible: false,
        isLocked: false,
        isClosed: false,
        isDestroyed: false,
        playbackState: 'idle',
        savedScrollTop: 0,
        page: 1,
        isInteractive: true,
        lastInteractionTime: Date.now()
      });

      this.register('cellquest-animal', {
        elementId: 'cellquest-ar-hud',
        theme: 'blue',
        themeColor: '#38bdf8',
        title: 'Sel Haiwan 3D',
        icon: 'biotech',
        markerIndex: 3,
        cellType: 'animal',
        size: 'medium',
        dragOffset: { x: 0, y: 0 },
        placementMode: 'MARKER_FOLLOW',
        referenceQuaternion: null,
        anchorWorldVector: null,
        isRegistered: true,
        isLoaded: false,
        isActive: false,
        isVisible: false,
        isLocked: false,
        isClosed: false,
        isDestroyed: false,
        playbackState: 'idle',
        savedScrollTop: 0,
        page: 1,
        isInteractive: true,
        lastInteractionTime: Date.now()
      });

      this.register('cellquest-plant', {
        elementId: 'cellquest-ar-hud',
        theme: 'green',
        themeColor: '#10b981',
        title: 'Sel Tumbuhan 3D',
        icon: 'eco',
        markerIndex: 4,
        cellType: 'plant',
        size: 'medium',
        dragOffset: { x: 0, y: 0 },
        placementMode: 'MARKER_FOLLOW',
        referenceQuaternion: null,
        anchorWorldVector: null,
        isRegistered: true,
        isLoaded: false,
        isActive: false,
        isVisible: false,
        isLocked: false,
        isClosed: false,
        isDestroyed: false,
        playbackState: 'idle',
        savedScrollTop: 0,
        page: 1,
        isInteractive: true,
        lastInteractionTime: Date.now()
      });

      console.log('✅ [SpatialPanelManager] Inisialisasi siap: Video, Nota, Sel Haiwan 3D & Sel Tumbuhan 3D (mod lalai: MARKER_FOLLOW).');
    },

    register(id, config) {
      const el = typeof document !== 'undefined' ? document.getElementById(config.elementId) : null;
      this.panels.set(id, {
        id,
        ...config,
        element: el
      });
    },

    getPanel(id) {
      return this.panels.get(id);
    },

    getPanelElement(id) {
      const p = this.panels.get(id);
      return p ? p.element : null;
    },

    getAllPanels() {
      return Array.from(this.panels.values());
    },

    isPanelLoaded(id) {
      const p = this.panels.get(id);
      return p ? p.isLoaded : false;
    },

    setPanelLoaded(id, loaded) {
      const p = this.panels.get(id);
      if (p) p.isLoaded = !!loaded;
    },

    isPanelVisible(id) {
      const p = this.panels.get(id);
      return p ? p.isVisible : false;
    },

    setPanelVisibility(id, visible) {
      const p = this.panels.get(id);
      if (!p) return;
      p.isVisible = !!visible;
      p.visible = !!visible; // backward compatibility
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        p.element = el;
        if (visible) {
          el.classList.remove('hidden');
          el.classList.add('is-visible');
        } else {
          el.classList.remove('is-visible');
          el.classList.add('hidden');
        }
      }
    },

    setPlacementMode(id, mode) {
      const p = this.panels.get(id);
      if (!p) return;
      let normalized = mode;
      if (mode === 'MARKER' || mode === 'MARKER_MODE') normalized = 'MARKER_FOLLOW';
      if (mode === 'WORLD_LOCKED') normalized = 'POV_LOCKED';
      p.placementMode = normalized;
      p.isLocked = (normalized === 'POV_LOCKED');
      if (normalized !== 'POV_LOCKED') {
        p.referenceQuaternion = null;
        p.anchorWorldVector = null;
      }
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        el.setAttribute('data-placement-mode', normalized);
        if (normalized === 'MARKER_FOLLOW') {
          el.classList.remove('is-centered');
        }
      }
      this.syncPanelControlUI(id);
    },

    syncPanelControlUI(id) {
      const p = this.panels.get(id);
      if (!p) return;
      const rawMode = p.placementMode || 'MARKER_FOLLOW';
      const isLocked = (rawMode === 'POV_LOCKED' || rawMode === 'WORLD_LOCKED');
      const isSetup = (rawMode === 'POV_SETUP');
      const isWaitingSensor = (rawMode === 'POV_LOCK_WAITING');

      let btnStart = null, btnAnchor = null, btnCancel = null, btnExit = null;
      let anchorIcon = null, anchorText = null;
      let btnStartSingle = null, btnAnchorSingle = null, btnCancelSingle = null, btnExitSingle = null;
      let valStatus = null, bannerIcon = null, bannerText = null;
      let setupColor = '#38bdf8';

      if (!ARState.activeModule || ARState.activeModule === id) {
        btnStartSingle = DOM.btnStartPOV || document.getElementById('btn-start-pov');
        btnAnchorSingle = DOM.btnAnchorPOV || document.getElementById('btn-anchor-pov');
        btnCancelSingle = DOM.btnCancelPOV || document.getElementById('btn-cancel-pov');
        btnExitSingle = DOM.btnExitPOV || document.getElementById('btn-exit-pov');
      }

      if (id === 'video') {
        btnStart = DOM.povBtnStartPOV || document.getElementById('pov-btn-start-pov');
        btnAnchor = DOM.povBtnAnchor || document.getElementById('pov-btn-anchor');
        anchorIcon = DOM.povAnchorIcon || document.getElementById('pov-anchor-icon');
        anchorText = DOM.povAnchorText || document.getElementById('pov-anchor-text');
        btnCancel = DOM.povBtnCancel || document.getElementById('pov-btn-cancel');
        btnExit = DOM.povBtnExitPOV || document.getElementById('pov-btn-exit-pov');

        valStatus = DOM.povValStatus || document.getElementById('pov-val-status');
        bannerIcon = DOM.povBannerIcon || document.getElementById('pov-banner-icon');
        bannerText = DOM.povBannerText || document.getElementById('pov-banner-text');
      } else if (id === 'nota') {
        btnStart = DOM.povNotaBtnStartPOV || document.getElementById('pov-nota-btn-start-pov');
        btnAnchor = DOM.povNotaBtnAnchor || document.getElementById('pov-nota-btn-anchor');
        anchorIcon = DOM.povNotaAnchorIcon || document.getElementById('pov-nota-anchor-icon');
        anchorText = DOM.povNotaAnchorText || document.getElementById('pov-nota-anchor-text');
        btnCancel = DOM.povNotaBtnCancel || document.getElementById('pov-nota-btn-cancel');
        btnExit = DOM.povNotaBtnExitPOV || document.getElementById('pov-nota-btn-exit-pov');

        valStatus = DOM.povNotaValStatus || document.getElementById('pov-nota-val-status');
        bannerIcon = DOM.povNotaBannerIcon || document.getElementById('pov-nota-banner-icon');
        bannerText = DOM.povNotaBannerText || document.getElementById('pov-nota-banner-text');
      } else if (id === 'kuiz') {
        btnStart = DOM.povKuizBtnStartPOV || document.getElementById('pov-kuiz-btn-start-pov');
        btnAnchor = DOM.povKuizBtnAnchor || document.getElementById('pov-kuiz-btn-anchor');
        anchorIcon = DOM.povKuizAnchorIcon || document.getElementById('pov-kuiz-anchor-icon');
        anchorText = DOM.povKuizAnchorText || document.getElementById('pov-kuiz-anchor-text');
        valStatus = DOM.povKuizValStatus || document.getElementById('pov-kuiz-val-status');
        bannerIcon = DOM.povKuizBannerIcon || document.getElementById('pov-kuiz-banner-icon');
        bannerText = DOM.povKuizBannerText || document.getElementById('pov-kuiz-banner-text');
        setupColor = '#c084fc';
      } else if (id === 'selbot') {
        btnStart = DOM.povSelbotBtnStartPOV || document.getElementById('pov-selbot-btn-start-pov');
        btnAnchor = DOM.povSelbotBtnAnchor || document.getElementById('pov-selbot-btn-anchor');
        anchorIcon = DOM.povSelbotAnchorIcon || document.getElementById('pov-selbot-anchor-icon');
        anchorText = DOM.povSelbotAnchorText || document.getElementById('pov-selbot-anchor-text');
        valStatus = DOM.povSelbotValStatus || document.getElementById('pov-selbot-val-status');
        bannerIcon = DOM.povSelbotBannerIcon || document.getElementById('pov-selbot-banner-icon');
        bannerText = DOM.povSelbotBannerText || document.getElementById('pov-selbot-banner-text');
        setupColor = '#06b6d4';
      }

      if (isLocked) {
        // Phase 4.2.14 POV_LOCKED: Explicit Reposition (Alih Arah) + Unlock View (Buka Kunci)
        if (btnStart) btnStart.classList.add('hidden');
        if (btnAnchor) {
          if (id === 'video' || id === 'nota') {
            btnAnchor.classList.remove('hidden');
            btnAnchor.classList.add('is-locked');
          } else {
            btnAnchor.classList.add('hidden', 'is-locked');
          }
        }
        if (anchorIcon) anchorIcon.textContent = 'open_with';
        if (anchorText) anchorText.textContent = 'Alih Arah';
        if (btnCancel) btnCancel.classList.add('hidden');
        if (btnExit) btnExit.classList.remove('hidden');

        if (btnStartSingle) btnStartSingle.classList.add('hidden');
        if (btnAnchorSingle) btnAnchorSingle.classList.add('hidden');
        if (btnCancelSingle) btnCancelSingle.classList.add('hidden');
        if (btnExitSingle) btnExitSingle.classList.remove('hidden');

        if (valStatus) {
          valStatus.textContent = `Pandangan Dikunci (${Math.round(p.anchorYaw || 0)}°)`;
          valStatus.style.color = '#10b981';
        }
        if (bannerIcon) bannerIcon.textContent = 'lock';
        if (bannerText) bannerText.textContent = 'Pandangan Dikunci! Pusingkan peranti untuk melihat panel dalam ruang 360°.';
      } else if (isWaitingSensor) {
        // Honest waiting state while awaiting first valid stabilized sensor sample (never displays false Locked!)
        if (btnStart) btnStart.classList.add('hidden');
        if (btnAnchor) btnAnchor.classList.add('hidden');
        if (btnCancel) btnCancel.classList.remove('hidden');
        if (btnExit) btnExit.classList.add('hidden');

        if (btnStartSingle) btnStartSingle.classList.add('hidden');
        if (btnAnchorSingle) btnAnchorSingle.classList.add('hidden');
        if (btnCancelSingle) btnCancelSingle.classList.remove('hidden');
        if (btnExitSingle) btnExitSingle.classList.add('hidden');

        if (valStatus) {
          valStatus.textContent = 'Mengesan sensor orientasi…';
          valStatus.style.color = '#f59e0b';
        }
        if (bannerIcon) bannerIcon.textContent = 'sensors';
        if (bannerText) bannerText.textContent = 'Mengesan sensor orientasi… Pandangan akan dikunci sebaik sahaja data sensor sah diterima.';
      } else if (isSetup) {
        // POV_SETUP: Anchor and Cancel visible, Start and Exit hidden
        if (btnStart) btnStart.classList.add('hidden');
        if (btnAnchor) {
          btnAnchor.classList.remove('hidden', 'is-locked');
        }
        if (anchorIcon) anchorIcon.textContent = 'my_location';
        if (anchorText) anchorText.textContent = 'Letak di Arah Ini';
        if (btnCancel) btnCancel.classList.remove('hidden');
        if (btnExit) btnExit.classList.add('hidden');

        if (btnStartSingle) btnStartSingle.classList.add('hidden');
        if (btnAnchorSingle) btnAnchorSingle.classList.remove('hidden');
        if (btnCancelSingle) btnCancelSingle.classList.remove('hidden');
        if (btnExitSingle) btnExitSingle.classList.add('hidden');

        if (valStatus) {
          valStatus.textContent = 'Halakan peranti ke arah pilihan';
          valStatus.style.color = setupColor;
        }
        if (bannerIcon) bannerIcon.textContent = 'sensors';
        if (bannerText) bannerText.textContent = 'Halakan peranti ke arah pilihan, kemudian tekan "Letak di Arah Ini".';
      } else {
        // MARKER_FOLLOW / AR_NORMAL: only Start POV is visible
        if (btnStart) btnStart.classList.remove('hidden');
        if (btnAnchor) {
          btnAnchor.classList.add('hidden');
          btnAnchor.classList.remove('is-locked');
        }
        if (anchorIcon) anchorIcon.textContent = 'my_location';
        if (anchorText) anchorText.textContent = 'Letak di Arah Ini';
        if (btnCancel) btnCancel.classList.add('hidden');
        if (btnExit) btnExit.classList.add('hidden');

        if (btnStartSingle) btnStartSingle.classList.remove('hidden');
        if (btnAnchorSingle) btnAnchorSingle.classList.add('hidden');
        if (btnCancelSingle) btnCancelSingle.classList.add('hidden');
        if (btnExitSingle) btnExitSingle.classList.add('hidden');

        if (valStatus) {
          valStatus.textContent = 'Mod Imbasan AR — Panel Mengikuti Kad';
          valStatus.style.color = '#38bdf8';
        }
        if (bannerIcon) bannerIcon.textContent = 'qr_code_scanner';
        if (bannerText) bannerText.textContent = 'Mod Imbasan AR — Panel sedang mengikuti pergerakan kad AR anda.';
      }

      if (DOM.floatingPovStatusText) {
        if (ARState.systemMode === 'POV_LOCKED') {
          DOM.floatingPovStatusText.textContent = 'Pandangan Dikunci';
        } else if (ARState.systemMode === 'POV_SETUP') {
          DOM.floatingPovStatusText.textContent = 'Halakan peranti ke arah pilihan';
        } else {
          DOM.floatingPovStatusText.textContent = 'Pandangan Belum Dikunci';
        }
      }
    },

    /**
     * Phase 4.2.14 — One-Tap Immediate POV Lock (UNLOCKED -> LOCKED)
     * Captures the current valid stabilized orientation immediately without requiring Place Here.
     * If valid sensor data is not yet available, waits honestly without showing a false Locked state.
     */
    async lockPanelImmediate(id) {
      const p = this.panels.get(id);
      if (!p) return false;
      p._repositionBackup = null;
      await this.enterPanelPOVSetup(id, { silent: true, immediateLock: true });

      const hasValidPose = Boolean(
        (ARState.pov.hasSensor || ARState.pov.isSimulated) &&
        ARState.pov.currentQuaternion
      );

      if (hasValidPose) {
        p.pendingImmediateLock = false;
        this.lockPanelPOV(id);
        return true;
      }

      // Honest waiting state until first valid stabilized orientation sample arrives
      p.pendingImmediateLock = true;
      p.placementMode = 'POV_LOCK_WAITING';
      p.isLocked = false;
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) el.setAttribute('data-placement-mode', 'POV_LOCK_WAITING');
      this.syncPanelControlUI(id);
      showToast('📡 Mengesan sensor orientasi… Pandangan akan dikunci secara automatik.', 2400);

      if (p._waitLockTimer) clearTimeout(p._waitLockTimer);
      p._waitLockTimer = setTimeout(() => {
        if (!p.pendingImmediateLock) return;
        const nowValid = Boolean((ARState.pov.hasSensor || ARState.pov.isSimulated) && ARState.pov.currentQuaternion);
        if (nowValid) {
          p.pendingImmediateLock = false;
          this.lockPanelPOV(id);
        } else {
          // Prolonged unavailability: never fake Locked state
          p.pendingImmediateLock = false;
          this.exitPanelPOV(id);
          showToast('⚠️ Sensor orientasi tidak tersedia. Cuba semula atau gunakan Mod Semat Skrin.', 3600);
        }
      }, 2800);
      return false;
    },

    /**
     * Phase 4.2.14 — Explicit Reposition Workflow (LOCKED -> REPOSITIONING -> LOCKED)
     * Preserves previous locked anchor as backup so Cancel restores it cleanly.
     */
    startPanelReposition(id) {
      const p = this.panels.get(id);
      if (!p || p.placementMode !== 'POV_LOCKED') return false;

      p._repositionBackup = {
        referenceQuaternion: p.referenceQuaternion ? p.referenceQuaternion.clone() : null,
        anchorWorldVector: p.anchorWorldVector ? p.anchorWorldVector.clone() : null,
        anchorYaw: Number.isFinite(p.anchorYaw) ? p.anchorYaw : 0,
        anchorPitch: Number.isFinite(p.anchorPitch) ? p.anchorPitch : 0,
        dragOffset: p.dragOffset ? { x: p.dragOffset.x || 0, y: p.dragOffset.y || 0 } : { x: 0, y: 0 }
      };

      this.unlockPanelPOV(id);
      return true;
    },

    async enterPanelPOVSetup(id, opts = {}) {
      const p = this.panels.get(id);
      if (!p) return;
      initThreeHelpers();
      initPOVVirtualCamera();
      ARState.pov.active = true;
      ARState.systemMode = SYSTEM_MODES.POV_SETUP;
      ARState.activeModule = id;
      p.placementMode = 'POV_SETUP';
      p.isLocked = false;
      p.isVisible = true;
      p.panelState = 'EXPANDED';
      p.referenceQuaternion = null;
      p.anchorWorldVector = null;

      // Always hide legacy single-panel floating anchor and scanner overlay to prevent overlapping panels
      if (DOM.floatingAnchor) {
        DOM.floatingAnchor.classList.add('hidden');
        DOM.floatingAnchor.classList.remove('is-visible');
      }
      if (DOM.scannerOverlay) {
        DOM.scannerOverlay.classList.add('hidden');
      }
      if (typeof hidePostDetectionGuide === 'function') {
        hidePostDetectionGuide();
      }

      // Preserve already locked or pinned panels so they remain visible in 3D world space
      this.panels.forEach((otherPanel, otherId) => {
        if (otherId !== id) {
          if (otherPanel.placementMode !== 'POV_LOCKED' && otherPanel.placementMode !== 'SCREEN_PINNED') {
            otherPanel.panelState = 'COLLAPSED';
            const otherEl = otherPanel.element || (typeof document !== 'undefined' ? document.getElementById(otherPanel.elementId) : null);
            if (otherEl) {
              otherEl.classList.add('hidden');
              otherEl.classList.remove('is-visible');
            }
          }
        }
      });

      // Ensure module-specific content is populated inside the dedicated panel
      if (id === 'video') {
        if (DOM.povCard) {
          DOM.povCard.classList.remove('module-nota', 'module-kuiz', 'module-cellquest', 'module-selbot');
        }
        if (DOM.povBtnChangeContentText) {
          DOM.povBtnChangeContentText.textContent = 'Tukar Video';
        }
        if (ARState.activeVideo) {
          if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
          if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
          if (typeof syncPOVVideoPlayer === 'function') syncPOVVideoPlayer(ARState.activeVideo);
        } else {
          if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.remove('hidden');
          if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
          if (typeof renderPOVVideoCardsList === 'function') renderPOVVideoCardsList();
        }
      } else if (id === 'nota') {
        if (ARState.activeNote) {
          if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
          if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
          if (typeof syncPOVNoteContent === 'function') syncPOVNoteContent();
        } else {
          if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.remove('hidden');
          if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
          if (typeof renderPOVNoteCardsList === 'function') renderPOVNoteCardsList();
        }
      }

      const isCQ = (id === 'cellquest' || id === 'cellquest-animal' || id === 'cellquest-plant');
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        if (!isCQ) {
          const safeBounds = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(el) : null;
          const centerY = safeBounds && Number.isFinite(safeBounds.safeCenterY) ? `${Math.round(safeBounds.safeCenterY)}px` : '54%';
          el.classList.remove('hidden');
          el.classList.add('is-visible', 'is-centered');
          el.style.left = '50%';
          el.style.top = centerY;
          el.style.transform = 'translate(-50%, -50%)';
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.style.pointerEvents = 'auto';
          el.setAttribute('data-placement-mode', 'POV_SETUP');
        } else {
          el.classList.remove('hidden');
          el.classList.add('is-visible');
          el.style.left = '';
          el.style.top = '';
          el.style.transform = '';
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.setAttribute('data-placement-mode', 'POV_SETUP');
        }
      }

      this.syncPanelControlUI(id);
      setupPOVSensorListeners();
      startPOVRenderLoop();
      maybeShowPOVInteractiveGuide();
      if (typeof focusPanel === 'function') focusPanel(id);

      if (!ARState.pov.permissionGranted) {
        requestSensorPermission().catch((err) => {
          console.warn('[KotakAR-POV] Ralat semasa meminta kebenaran sensor:', err);
        });
      }

      if (!opts || !opts.silent) {
        const pNames = { video: 'Video', nota: 'Nota', kuiz: 'Kuiz', selbot: 'SelBot AI' };
        showToast(`🧭 Mod Kunci Pandangan (${pNames[id] || id}): Halakan peranti ke arah pilihan dan tekan "Letak di Arah Ini".`);
      }
    },

    pinPanelToScreen(id) {
      const p = this.panels.get(id);
      if (!p) return;
      p.placementMode = 'SCREEN_PINNED';
      p.isLocked = false;
      p.referenceQuaternion = null;
      p.anchorWorldVector = null;

      // Fasa 4F.1: Sync global state so hysteresis & lost detection know this panel is screen-pinned
      if (id === 'selbot' || ARState.activeModule === id) {
        ARState.isPinned = true;
        ARState.systemMode = SYSTEM_MODES.SCREEN_PINNED;
      }

      const isCQ = (id === 'cellquest' || id === 'cellquest-animal' || id === 'cellquest-plant');
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        el.classList.remove('hidden');
        el.classList.add('is-visible');
        if (isCQ) {
          el.classList.remove('is-centered');
          el.style.left = '';
          el.style.top = '';
          el.style.transform = '';
          el.style.pointerEvents = 'none';
        } else {
          if (!el.style.left || el.style.left === '0px') {
            const safeBounds = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(el) : null;
            const centerY = safeBounds && Number.isFinite(safeBounds.safeCenterY) ? `${Math.round(safeBounds.safeCenterY)}px` : '54%';
            el.classList.add('is-centered');
            el.style.left = '50%';
            el.style.top = centerY;
            el.style.transform = 'translate(-50%, -50%)';
          }
          el.style.pointerEvents = 'auto';
        }
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.setAttribute('data-placement-mode', 'SCREEN_PINNED');
      }

      this.syncPanelControlUI(id);

      const anyStillPOV = Array.from(this.panels.values()).some(
        (panel) => panel.isVisible && (panel.placementMode === 'POV_SETUP' || panel.placementMode === 'POV_LOCKED')
      );
      if (!anyStillPOV) {
        ARState.pov.active = false;
        ARState.pov.isAnchored = false;
        if (ARState.pov.rafId) {
          cancelAnimationFrame(ARState.pov.rafId);
          ARState.pov.rafId = null;
        }
        if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.add('hidden');
      }

      const pNames = { video: 'Video', nota: 'Nota', kuiz: 'Kuiz', selbot: 'SelBot AI' };
      showToast(`📌 Panel ${pNames[id] || id} disematkan pada skrin.`);
    },

    unpinPanelToMarker(id) {
      const p = this.panels.get(id);
      if (!p) return;
      p.placementMode = 'MARKER_FOLLOW';
      p.isLocked = false;
      p.referenceQuaternion = null;
      p.anchorWorldVector = null;

      // Fasa 4F.1: Reset global pinned state
      if (id === 'selbot' || ARState.activeModule === id) {
        ARState.isPinned = false;
        ARState.systemMode = SYSTEM_MODES.MARKER;
      }

      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        el.classList.remove('is-centered');
        el.setAttribute('data-placement-mode', 'MARKER_FOLLOW');
      }

      this.syncPanelControlUI(id);

      const pNames = { video: 'Video', nota: 'Nota', kuiz: 'Kuiz', selbot: 'SelBot AI' };
      showToast(`📱 Panel ${pNames[id] || id} kini mengikuti kad AR.`);
    },

    togglePinMode(id) {
      const p = this.panels.get(id);
      if (!p) return;
      if (p.placementMode === 'SCREEN_PINNED') {
        this.unpinPanelToMarker(id);
      } else {
        this.pinPanelToScreen(id);
      }
    },

    setPanelSize(id, size) {
      const p = this.panels.get(id);
      if (!p) return;
      p.size = size;
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      const card = el ? el.querySelector('.floating-card-container') : null;
      if (card) {
        card.classList.remove('size-small', 'size-medium', 'size-large');
        card.classList.add(`size-${size}`);
      }
    },

    setDragOffset(id, x, y) {
      const p = this.panels.get(id);
      if (!p) return;
      p.dragOffset = { x, y };
    },

    setPlaybackState(id, state) {
      const p = this.panels.get(id);
      if (p) p.playbackState = state;
    },

    savePanelScroll(id, scrollTop) {
      const p = this.panels.get(id);
      if (p) p.savedScrollTop = scrollTop;
    },

    getPanelScroll(id) {
      const p = this.panels.get(id);
      return p ? p.savedScrollTop : 0;
    },

    setPanelPage(id, page) {
      const p = this.panels.get(id);
      if (p) p.page = page;
    },

    closePanel(id) {
      const p = this.panels.get(id);
      if (!p) return;
      p.isClosed = true;
      this.setPanelVisibility(id, false);
      if (id === 'video') pauseVideo();
    },

    destroyPanel(id) {
      const p = this.panels.get(id);
      if (!p) return;
      p.isDestroyed = true;
      p.isLoaded = false;
      this.setPanelVisibility(id, false);
      if (id === 'video') destroyVideoSession();
      if (id === 'nota') destroyNotaSession();
      if (id === 'kuiz') destroyKuizSession();
      if (id === 'selbot') destroySelbotSession();
    },

    getActivePanelsCount() {
      return (typeof ARState !== 'undefined' && ARState.activePanels) ? ARState.activePanels.size : (this.panels ? this.panels.size : 0);
    },

    setReferenceOrientation(id, quat, worldVector) {
      const p = this.panels.get(id);
      if (!p) return;
      p.referenceQuaternion = quat ? quat.clone() : null;
      p.anchorWorldVector = worldVector ? worldVector.clone() : null;
    },

    lockPanelPOV(id) {
      const p = this.panels.get(id);
      if (!p) return;
      initThreeHelpers();
      if (!ARState.pov.currentQuaternion) {
        ARState.pov.currentQuaternion = new window.THREE.Quaternion();
      }
      p.referenceQuaternion = ARState.pov.currentQuaternion.clone();
      if (window.THREE && _WORLD_FORWARD) {
        p.anchorWorldVector = _WORLD_FORWARD.clone().applyQuaternion(p.referenceQuaternion);
      } else if (window.THREE) {
        p.anchorWorldVector = new window.THREE.Vector3(0, 0, -1).applyQuaternion(p.referenceQuaternion);
      }
      p.anchorYaw = Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0;
      p.anchorPitch = Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0;
      p.pendingImmediateLock = false;
      if (p._waitLockTimer) { clearTimeout(p._waitLockTimer); p._waitLockTimer = null; }
      p._repositionBackup = null;
      p.placementMode = 'POV_LOCKED';
      p.isLocked = true;
      p.isVisible = true;

      const isCQ = (id === 'cellquest' || id === 'cellquest-animal' || id === 'cellquest-plant');
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        el.classList.remove('is-centered', 'hidden');
        el.classList.add('is-visible');
        el.setAttribute('data-placement-mode', 'POV_LOCKED');
        if (isCQ) {
          el.style.left = '';
          el.style.top = '';
          el.style.transform = '';
          if (DOM.cellquestArHud) DOM.cellquestArHud.classList.remove('pov-setup-active');
          if (DOM.cqPovSetupBanner) DOM.cqPovSetupBanner.classList.add('hidden');
          if (typeof document !== 'undefined' && document.body) document.body.classList.remove('has-pov-setup');
        }
      }

      this.syncPanelControlUI(id);

      // Backward compatibility for single panel / global tests
      ARState.pov.isAnchored = true;
      ARState.pov.anchorQuaternion = p.referenceQuaternion.clone();
      ARState.pov.anchorWorldVector = p.anchorWorldVector.clone();
      ARState.pov.anchorYaw = p.anchorYaw;
      ARState.pov.anchorPitch = p.anchorPitch;
      ARState.systemMode = SYSTEM_MODES.POV_LOCKED;

      if (!ARState.pov.active) {
        ARState.pov.active = true;
        setupPOVSensorListeners();
        startPOVRenderLoop();
      }

      updateDiagnosticsData();
      const pNames = { video: 'Video', nota: 'Nota', kuiz: 'Kuiz', selbot: 'SelBot AI' };
      showToast(`🧭 Panel ${pNames[id] || id} dikunci pada ${Math.round(p.anchorYaw)}°!`);
    },

    unlockPanelPOV(id) {
      const p = this.panels.get(id);
      if (!p) return;
      p.placementMode = 'POV_SETUP';
      p.isLocked = false;
      p.referenceQuaternion = null;
      p.anchorWorldVector = null;

      const isCQ = (id === 'cellquest' || id === 'cellquest-animal' || id === 'cellquest-plant');
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        if (isCQ) {
          el.classList.remove('is-centered');
          el.style.left = '';
          el.style.top = '';
          el.style.transform = '';
          el.style.pointerEvents = 'none';
        } else {
          const safeBounds = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(el) : null;
          const centerY = safeBounds && Number.isFinite(safeBounds.safeCenterY) ? `${Math.round(safeBounds.safeCenterY)}px` : '54%';
          el.classList.add('is-centered');
          el.style.left = '50%';
          el.style.top = centerY;
          el.style.transform = 'translate(-50%, -50%)';
          el.style.pointerEvents = 'auto';
        }
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.setAttribute('data-placement-mode', 'POV_SETUP');
      }

      this.syncPanelControlUI(id);

      updateDiagnosticsData();
      const pNames = { video: 'Video', nota: 'Nota', kuiz: 'Kuiz', selbot: 'SelBot AI' };
      showToast(`🎯 Panel ${pNames[id] || id} sedia dialihkan ke arah baharu.`);
    },

    exitPanelPOV(id) {
      const p = this.panels.get(id);
      if (!p) return;
      p.pendingImmediateLock = false;
      if (p._waitLockTimer) { clearTimeout(p._waitLockTimer); p._waitLockTimer = null; }
      p._repositionBackup = null;
      p.placementMode = 'MARKER_FOLLOW';
      p.isLocked = false;
      p.referenceQuaternion = null;
      p.anchorWorldVector = null;

      const isCQ = (id === 'cellquest' || id === 'cellquest-animal' || id === 'cellquest-plant');
      const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
      if (el) {
        el.classList.remove('is-centered');
        if (isCQ) {
          el.style.left = '';
          el.style.top = '';
          el.style.transform = '';
          el.style.pointerEvents = 'none';
        } else {
          const safeBounds = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(el) : null;
          const centerY = safeBounds && Number.isFinite(safeBounds.safeCenterY) ? `${Math.round(safeBounds.safeCenterY)}px` : '54%';
          el.style.left = '50%';
          el.style.top = centerY;
          el.style.transform = 'translate(-50%, -50%)';
          el.style.pointerEvents = 'auto';
        }
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.setAttribute('data-placement-mode', 'MARKER_FOLLOW');
      }

      this.syncPanelControlUI(id);

      // Check if any other panel is in POV
      let anyPOV = false;
      this.panels.forEach(pan => {
        if (pan.placementMode === 'POV_LOCKED' || pan.placementMode === 'POV_SETUP') anyPOV = true;
      });
      if (typeof CellQuestARController !== 'undefined' && (CellQuestARController.spatialMode === 'POV_LOCKED' || CellQuestARController.spatialMode === 'POV_SETUP')) {
        anyPOV = true;
      }
      if (!anyPOV) {
        ARState.systemMode = SYSTEM_MODES.MARKER;
        ARState.pov.active = false;
        ARState.pov.isAnchored = false;
        if (ARState.pov.rafId) {
          cancelAnimationFrame(ARState.pov.rafId);
          ARState.pov.rafId = null;
        }
        if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.add('hidden');
      }

      updateDiagnosticsData();
      const pNames = { video: 'Video', nota: 'Nota', kuiz: 'Kuiz', selbot: 'SelBot AI' };
      showToast(`🔓 Panel ${pNames[id] || id} kembali ke Mod Imbasan AR.`);
    },

    cancelPanelPOV(id) {
      const p = this.panels.get(id);
      if (p && p._repositionBackup && p._repositionBackup.referenceQuaternion && p._repositionBackup.anchorWorldVector) {
        const bk = p._repositionBackup;
        p.referenceQuaternion = bk.referenceQuaternion.clone();
        p.anchorWorldVector = bk.anchorWorldVector.clone();
        p.anchorYaw = bk.anchorYaw;
        p.anchorPitch = bk.anchorPitch;
        p.dragOffset = bk.dragOffset ? { x: bk.dragOffset.x || 0, y: bk.dragOffset.y || 0 } : { x: 0, y: 0 };
        p._repositionBackup = null;
        p.placementMode = 'POV_LOCKED';
        p.isLocked = true;
        p.isVisible = true;

        const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
        if (el) {
          el.classList.remove('is-centered', 'hidden');
          el.classList.add('is-visible');
          el.setAttribute('data-placement-mode', 'POV_LOCKED');
        }
        ARState.systemMode = SYSTEM_MODES.POV_LOCKED;
        this.syncPanelControlUI(id);
        if (typeof renderSinglePOVFrame === 'function') renderSinglePOVFrame();
        updateDiagnosticsData();
        showToast('↩️ Alih arah dibatalkan. Kedudukan kunci asal dikekalkan.', 2000);
        return;
      }
      this.exitPanelPOV(id);
    },

    togglePanelLock(id) {
      const p = this.panels.get(id);
      if (!p) return;
      if (p.placementMode === 'POV_LOCKED') {
        this.unlockPanelPOV(id);
      } else {
        this.lockPanelPOV(id);
      }
    },

    setActivePanel(id) {
      if (this.panels.has(id)) {
        this.activePanelId = id;
        this.panels.forEach((p, k) => {
          p.isActive = (k === id);
        });
        this.panels.get(id).lastInteractionTime = Date.now();
      }
    },

    getActivePanel() {
      return this.panels.get(this.activePanelId);
    },

    getState() {
      const snapshot = {};
      this.panels.forEach((panel, key) => {
        snapshot[key] = {
          id: panel.id,
          elementId: panel.elementId,
          theme: panel.theme,
          size: panel.size,
          isRegistered: panel.isRegistered,
          isLoaded: panel.isLoaded,
          isActive: panel.isActive,
          isVisible: panel.isVisible,
          isLocked: panel.isLocked,
          isClosed: panel.isClosed,
          isDestroyed: panel.isDestroyed,
          playbackState: panel.playbackState,
          savedScrollTop: panel.savedScrollTop,
          page: panel.page,
          placementMode: panel.placementMode,
          dragOffset: { ...panel.dragOffset },
          hasRefQuaternion: !!panel.referenceQuaternion,
          hasAnchorVector: !!panel.anchorWorldVector
        };
      });
      return {
        activePanelId: this.activePanelId,
        panels: snapshot
      };
    }
  };

  /**
   * Load real published video list from ARSELNEL CMS
   */
  async function loadVideosFromCMS() {
    try {
      if (window.CMSAdapter && typeof window.CMSAdapter.getVideos === 'function') {
        const published = await window.CMSAdapter.getVideos({ status: 'published' });
        if (Array.isArray(published) && published.length > 0) {
          ARState.videos = published;
          console.log('[KotakAR] Loaded videos from CMSAdapter:', published.length);
          return;
        }
      }
    } catch (err) {
      console.warn('[KotakAR] CMSAdapter query failed, falling back to local seeds:', err);
    }

    // High quality bundled seeds fallback
    ARState.videos = [
      {
        id: 'vid-cell-structure-1',
        title: 'Pengenalan Sel Haiwan & Sel Tumbuhan (KSSM Tingkatan 1)',
        description: 'Terokai struktur unit asas hidupan, perbezaan membran sel, nukleus, kloroplas dan sitoplasma.',
        category: 'Struktur Sel',
        duration: '04:15',
        url: 'https://www.youtube.com/watch?v=URUJD5NEXC8',
        thumbnail: '../assets/nota/cover_topic1.svg'
      },
      {
        id: 'vid-organelles-2',
        title: 'Fungsi Organel Sel: Mitokondria & Nukleus',
        description: 'Kaji peranan stesen janakuasa sel (ATP) dan bagaimana nukleus menyimpan maklumat genetik DNA.',
        category: 'Organel Sel',
        duration: '05:30',
        url: 'https://www.youtube.com/watch?v=fKEa-z6i26k',
        thumbnail: '../assets/nota/cover_topic2.svg'
      },
      {
        id: 'vid-cell-org-3',
        title: 'Organisasi Sel: Daripada Sel Menjadi Organisma Kompleks',
        description: 'Bagaimana sel membentuk tisu, organ, sistem saraf, sistem respirasi dan organisma sempurna.',
        category: 'Organisasi Sel',
        duration: '06:10',
        url: 'https://www.youtube.com/watch?v=cbdyff23v7Q',
        thumbnail: '../assets/nota/cover_topic3.svg'
      }
    ];
  }

/* PHASE_29_CONTENT_LIBRARY_START */
  const ARContentLibrary = (() => {
    const CHAPTER_DEFS = {
      bab1: {
        key: 'bab1',
        number: 1,
        code: 'Bab 1',
        title: 'Pengenalan kepada Penyiasatan Saintifik',
        fullLabel: 'Bab 1: Pengenalan kepada Penyiasatan Saintifik',
        themeClass: 'ch-theme-bab1',
        primary: '#2563EB',
        dark: '#1E40AF',
        light: '#EFF6FF',
        border: '#93C5FD'
      },
      bab2: {
        key: 'bab2',
        number: 2,
        code: 'Bab 2',
        title: 'Sel sebagai Unit Asas Hidupan',
        fullLabel: 'Bab 2: Sel sebagai Unit Asas Hidupan',
        themeClass: 'ch-theme-bab2',
        primary: '#15803D',
        dark: '#166534',
        light: '#F0FDF4',
        border: '#86D5A0'
      }
    };

    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function getChapterDef(num, fallbackTitle) {
      if (num === 1) return CHAPTER_DEFS.bab1;
      if (num === 2) return CHAPTER_DEFS.bab2;
      if (Number.isFinite(num) && num >= 1) {
        const cleanTitle = (fallbackTitle || `Bab ${num}`).replace(/^bab\s*\d+\s*[:\-–|]?\s*/i, '').trim() || `Topik Bab ${num}`;
        return {
          key: `bab${num}`,
          number: num,
          code: `Bab ${num}`,
          title: cleanTitle,
          fullLabel: `Bab ${num}: ${cleanTitle}`,
          themeClass: 'ch-theme-other',
          primary: '#475569',
          dark: '#334155',
          light: '#F8FAFC',
          border: '#CBD5E1'
        };
      }
      return {
        key: 'other',
        number: 99,
        code: 'Umum',
        title: 'Kandungan Sains Tingkatan 1',
        fullLabel: 'Umum: Kandungan Sains Tingkatan 1',
        themeClass: 'ch-theme-other',
        primary: '#475569',
        dark: '#334155',
        light: '#F8FAFC',
        border: '#CBD5E1'
      };
    }

    function classifyItemChapter(item, kind) {
      const explicitRaw = String(item?.chapter || item?.chapter_id || item?.bab || '').trim();
      if (explicitRaw) {
        const m = explicitRaw.match(/bab\s*(\d+)/i) || explicitRaw.match(/^(\d+)$/);
        if (m) {
          return { ...getChapterDef(parseInt(m[1], 10), explicitRaw), inferred: false, rawChapter: explicitRaw };
        }
        const lowerExplicit = explicitRaw.toLowerCase();
        if (lowerExplicit.includes('penyiasatan') || lowerExplicit.includes('saintifik')) {
          return { ...CHAPTER_DEFS.bab1, inferred: false, rawChapter: explicitRaw };
        }
        if (lowerExplicit.includes('sel') || lowerExplicit.includes('hidupan')) {
          return { ...CHAPTER_DEFS.bab2, inferred: false, rawChapter: explicitRaw };
        }
      }

      // Backward-compatible classification for CMS records missing an explicit chapter field
      const title = String(item?.title || '').trim();
      const titleMatch = title.match(/bab\s*(\d+)/i);
      if (titleMatch) {
        return { ...getChapterDef(parseInt(titleMatch[1], 10), title), inferred: true, rawChapter: '' };
      }

      const combined = `${title} ${item?.category || ''} ${item?.description || ''}`.toLowerCase();
      if (/(penyiasatan saintifik|makmal sains|radas|pengukuran|ketumpatan|kuantiti fizik|ralat)/i.test(combined)) {
        return { ...CHAPTER_DEFS.bab1, inferred: true, rawChapter: '' };
      }
      if (/(sel\b|organel|biologi sel|sel haiwan|sel tumbuhan|unisel|multisel|mikroskop|kloroplas|mitokondria)/i.test(combined)) {
        return { ...CHAPTER_DEFS.bab2, inferred: true, rawChapter: '' };
      }
      return { ...getChapterDef(NaN, ''), inferred: true, rawChapter: '' };
    }

    function extractSubtopicInfo(item) {
      const explicitSub = String(item?.subtopic || item?.subtopic_id || '').trim();
      if (explicitSub) {
        const numMatch = explicitSub.match(/(\d+(?:\.\d+)?)/);
        const order = numMatch ? parseFloat(numMatch[1]) : 9998;
        return { label: explicitSub, order };
      }
      const title = String(item?.title || '').trim();
      const leadMatch = title.match(/^(\d+(?:\.\d+)?)\s*[\.\-\):]\s*/);
      if (leadMatch) {
        const token = leadMatch[1];
        return {
          label: token.includes('.') ? `Subtopik ${token}` : `Topik ${token}`,
          order: parseFloat(token)
        };
      }
      return { label: '', order: 9999 };
    }

    function classifyAndSort(items, kind) {
      const list = Array.isArray(items) ? items : [];
      return list
        .map((item, idx) => {
          const chapter = classifyItemChapter(item, kind);
          const subtopic = extractSubtopicInfo(item);
          const displayOrder = Number.isFinite(Number(item?.display_order))
            ? Number(item.display_order)
            : (Number.isFinite(Number(item?.displayOrder)) ? Number(item.displayOrder) : 9999);
          const createdTs = item?.created_at || item?.createdAt ? Date.parse(item.created_at || item.createdAt) : NaN;
          return {
            item,
            chapter,
            subtopic,
            displayOrder,
            createdTs: Number.isFinite(createdTs) ? createdTs : idx,
            originalIndex: idx
          };
        })
        .sort((a, b) => {
          if (a.chapter.number !== b.chapter.number) return a.chapter.number - b.chapter.number;
          if (a.subtopic.order !== b.subtopic.order) return a.subtopic.order - b.subtopic.order;
          if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
          if (a.createdTs !== b.createdTs) return a.createdTs - b.createdTs;
          return String(a.item?.title || '').localeCompare(String(b.item?.title || ''), 'ms');
        });
    }

    function resolveVideoThumbnail(video) {
      let thumb = String(video?.thumbnail || '').trim();
      const url = String(video?.url || '').trim();
      const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
      if (!thumb || thumb.includes('unsplash')) {
        if (ytMatch && ytMatch[1]) {
          thumb = `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
        } else {
          thumb = '../assets/nota/cover_topic1.svg';
        }
      }
      return thumb;
    }

    function getUIState(kind) {
      if (!ARState.libraryUI) {
        ARState.libraryUI = {
          nota: { chapter: 'all', search: '', scrollTop: 0 },
          video: { chapter: 'all', search: '', scrollTop: 0 }
        };
      }
      if (!ARState.libraryUI[kind]) {
        ARState.libraryUI[kind] = { chapter: 'all', search: '', scrollTop: 0 };
      }
      return ARState.libraryUI[kind];
    }

    function filterEntries(entries, uiState) {
      const q = String(uiState.search || '').trim().toLowerCase();
      return entries.filter((entry) => {
        if (uiState.chapter && uiState.chapter !== 'all' && entry.chapter.key !== uiState.chapter) {
          return false;
        }
        if (q) {
          const hay = [
            entry.item?.title || '',
            entry.item?.description || '',
            entry.item?.category || '',
            entry.chapter.code,
            entry.chapter.title,
            entry.subtopic.label
          ].join(' ').toLowerCase();
          return hay.includes(q);
        }
        return true;
      });
    }

    function getChapterTabsMeta(entries) {
      const counts = new Map();
      const defs = new Map();
      // Always register chapters present in CMS data
      entries.forEach((e) => {
        counts.set(e.chapter.key, (counts.get(e.chapter.key) || 0) + 1);
        if (!defs.has(e.chapter.key)) defs.set(e.chapter.key, e.chapter);
      });
      const orderedKeys = Array.from(defs.values())
        .sort((a, b) => a.number - b.number)
        .map((d) => d.key);
      return { counts, defs, orderedKeys };
    }

    function ensureControlsUI(kind, controlsEl, allEntries, onFilterChange) {
      if (!controlsEl) return;
      const uiState = getUIState(kind);
      const placeholder = kind === 'nota' ? 'Cari tajuk nota...' : 'Cari video pembelajaran...';

      let searchWrap = controlsEl.querySelector('.ar-lib-search-wrap');
      let searchInput = controlsEl.querySelector('.ar-lib-search-input');
      let clearBtn = controlsEl.querySelector('.ar-lib-search-clear');
      let tabsWrap = controlsEl.querySelector('.ar-lib-tabs');

      if (!searchWrap || !searchInput || !tabsWrap) {
        controlsEl.innerHTML = `
          <div class="ar-lib-search-wrap">
            <span class="material-symbols-outlined ar-lib-search-icon" aria-hidden="true">search</span>
            <input type="search" class="ar-lib-search-input" placeholder="${escapeHtml(placeholder)}" aria-label="${escapeHtml(placeholder)}" autocomplete="off" />
            <button type="button" class="ar-lib-search-clear hidden" aria-label="Kosongkan carian">
              <span class="material-symbols-outlined" style="font-size:17px;">close</span>
            </button>
          </div>
          <div class="ar-lib-tabs" role="tablist" aria-label="Tapis mengikut bab"></div>
        `;
        searchInput = controlsEl.querySelector('.ar-lib-search-input');
        clearBtn = controlsEl.querySelector('.ar-lib-search-clear');
        tabsWrap = controlsEl.querySelector('.ar-lib-tabs');

        searchInput.addEventListener('input', (e) => {
          uiState.search = e.target.value || '';
          uiState.scrollTop = 0;
          if (clearBtn) clearBtn.classList.toggle('hidden', !uiState.search);
          onFilterChange();
        });

        clearBtn.addEventListener('click', () => {
          uiState.search = '';
          uiState.scrollTop = 0;
          searchInput.value = '';
          clearBtn.classList.add('hidden');
          searchInput.focus();
          onFilterChange();
        });
      }

      if (searchInput.value !== (uiState.search || '')) {
        searchInput.value = uiState.search || '';
      }
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', !(uiState.search || '').length);
      }

      // If active chapter no longer exists in current dataset, reset to 'all'
      const { counts, defs, orderedKeys } = getChapterTabsMeta(allEntries);
      if (uiState.chapter !== 'all' && !defs.has(uiState.chapter)) {
        uiState.chapter = 'all';
      }

      tabsWrap.innerHTML = '';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = `ar-lib-tab ${uiState.chapter === 'all' ? 'is-active' : ''}`;
      allBtn.setAttribute('role', 'tab');
      allBtn.setAttribute('aria-selected', uiState.chapter === 'all' ? 'true' : 'false');
      allBtn.setAttribute('data-chapter', 'all');
      allBtn.innerHTML = `<span>Semua</span><span class="ar-lib-tab-count">${allEntries.length}</span>`;
      allBtn.addEventListener('click', () => {
        uiState.chapter = 'all';
        uiState.scrollTop = 0;
        onFilterChange();
      });
      tabsWrap.appendChild(allBtn);

      orderedKeys.forEach((key) => {
        const def = defs.get(key);
        const count = counts.get(key) || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ar-lib-tab ${def.themeClass} ${uiState.chapter === key ? 'is-active' : ''}`;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', uiState.chapter === key ? 'true' : 'false');
        btn.setAttribute('data-chapter', key);
        btn.setAttribute('title', def.fullLabel);
        btn.innerHTML = `<span class="ar-lib-tab-dot" aria-hidden="true"></span><span>${escapeHtml(def.code)}</span><span class="ar-lib-tab-count">${count}</span>`;
        btn.addEventListener('click', () => {
          uiState.chapter = key;
          uiState.scrollTop = 0;
          onFilterChange();
        });
        tabsWrap.appendChild(btn);
      });
    }

    function bindScrollPersistence(kind, scrollEl) {
      if (!scrollEl || scrollEl.dataset.phase29ScrollBound === '1') return;
      scrollEl.dataset.phase29ScrollBound = '1';
      scrollEl.addEventListener('scroll', () => {
        const uiState = getUIState(kind);
        uiState.scrollTop = scrollEl.scrollTop;
      }, { passive: true });
    }

    function restoreScrollPosition(kind, scrollEl) {
      if (!scrollEl) return;
      const uiState = getUIState(kind);
      const savedTop = Number(uiState.scrollTop) || 0;
      if (savedTop > 0) {
        requestAnimationFrame(() => {
          scrollEl.scrollTop = savedTop;
        });
      }
    }

    function renderEmptyState(kind, scrollEl, uiState, onReset) {
      const label = kind === 'nota' ? 'nota' : 'video';
      const q = String(uiState.search || '').trim();
      const detail = q
        ? `Tiada ${label} sepadan dengan "${escapeHtml(q)}".`
        : `Tiada ${label} tersedia dalam bab yang dipilih.`;
      scrollEl.innerHTML = `
        <div class="ar-lib-empty-state" role="status">
          <span class="material-symbols-outlined" aria-hidden="true">search_off</span>
          <div class="ar-lib-empty-title">Tiada Kandungan Ditemui</div>
          <div class="ar-lib-empty-desc">${detail}</div>
          <button type="button" class="ar-lib-empty-reset">Papar Semua ${kind === 'nota' ? 'Nota' : 'Video'}</button>
        </div>
      `;
      const resetBtn = scrollEl.querySelector('.ar-lib-empty-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          uiState.chapter = 'all';
          uiState.search = '';
          uiState.scrollTop = 0;
          onReset();
        });
      }
    }

    function groupByChapter(entries) {
      const groups = [];
      const map = new Map();
      entries.forEach((entry) => {
        if (!map.has(entry.chapter.key)) {
          const g = { chapter: entry.chapter, entries: [] };
          map.set(entry.chapter.key, g);
          groups.push(g);
        }
        map.get(entry.chapter.key).entries.push(entry);
      });
      return groups;
    }

    function renderNoteLibraryInto(controlsEl, scrollEl, isPOV) {
      if (!scrollEl) return;
      if (!Array.isArray(ARState.notes) || ARState.notes.length === 0) {
        ARState.notes = getDefaultNotesSeeds();
      }
      bindScrollPersistence('nota', scrollEl);

      const allEntries = classifyAndSort(ARState.notes, 'nota');
      const uiState = getUIState('nota');

      const rerender = () => {
        ensureControlsUI('nota', controlsEl, allEntries, rerender);
        const filtered = filterEntries(allEntries, uiState);
        scrollEl.innerHTML = '';

        if (filtered.length === 0) {
          renderEmptyState('nota', scrollEl, uiState, rerender);
          return;
        }

        const groups = groupByChapter(filtered);
        groups.forEach((group) => {
          const section = document.createElement('section');
          section.className = `ar-lib-chapter-section ${group.chapter.themeClass}`;
          section.setAttribute('data-chapter-group', group.chapter.key);

          const heading = document.createElement('div');
          heading.className = `ar-lib-chapter-heading ${group.chapter.themeClass}`;
          heading.innerHTML = `
            <div class="ar-lib-chapter-heading-main">
              <span class="ar-lib-chapter-code">${escapeHtml(group.chapter.code)}</span>
              <span class="ar-lib-chapter-name">${escapeHtml(group.chapter.title)}</span>
            </div>
            <span class="ar-lib-chapter-count">${group.entries.length} nota</span>
          `;
          section.appendChild(heading);

          const listWrap = document.createElement('div');
          listWrap.className = 'ar-note-lib-list';

          group.entries.forEach(({ item: note, chapter, subtopic }) => {
            const isActive = Boolean(ARState.activeNote && ARState.activeNote.id === note.id);
            const timeStr = note.readingTime || (Math.max(3, Math.round((note.slideCount || 5) * 1.5)) + ' Minit');
            const card = document.createElement('div');
            card.className = `ar-note-lib-card nota-item-card ${chapter.themeClass} ${isActive ? 'is-active' : ''}`;
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('data-note-id', note.id || '');
            card.setAttribute('data-chapter', chapter.key);
            card.setAttribute('aria-label', `${chapter.code}: ${note.title}`);

            const iconName = (note.contentType === 'pdf' || (note.sourceUrl && String(note.sourceUrl).toLowerCase().endsWith('.pdf')))
              ? 'description'
              : 'auto_stories';

            card.innerHTML = `
              <div class="ar-note-lib-icon" aria-hidden="true">
                <span class="material-symbols-outlined" style="font-size:20px;">${iconName}</span>
              </div>
              <div class="ar-note-lib-body">
                <div class="ar-note-lib-meta-row">
                  <span class="ar-ch-pill">${escapeHtml(chapter.code)}</span>
                  ${subtopic.label ? `<span class="ar-subtopic-pill">${escapeHtml(subtopic.label)}</span>` : ''}
                  ${isActive ? `<span class="ar-active-pill">Sedang Dibuka</span>` : ''}
                  <span class="ar-duration-pill">
                    <span class="material-symbols-outlined" aria-hidden="true">schedule</span>
                    ${escapeHtml(timeStr)}
                  </span>
                </div>
                <div class="ar-note-lib-title nota-card-title">${escapeHtml(note.title)}</div>
                ${note.description ? `<div class="ar-note-lib-desc nota-card-desc">${escapeHtml(note.description)}</div>` : ''}
              </div>
            `;

            const activate = () => {
              uiState.scrollTop = scrollEl.scrollTop;
              selectNote(note);
              if (isPOV) {
                if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
                if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
              }
            };

            card.addEventListener('click', activate);
            card.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activate();
              }
            });

            listWrap.appendChild(card);
          });

          section.appendChild(listWrap);
          scrollEl.appendChild(section);
        });

        restoreScrollPosition('nota', scrollEl);
      };

      rerender();
    }

    function renderVideoLibraryInto(controlsEl, scrollEl, isPOV) {
      if (!scrollEl) return;
      bindScrollPersistence('video', scrollEl);

      const videos = Array.isArray(ARState.videos) ? ARState.videos : [];
      const allEntries = classifyAndSort(videos, 'video');
      const uiState = getUIState('video');

      const rerender = () => {
        ensureControlsUI('video', controlsEl, allEntries, rerender);
        const filtered = filterEntries(allEntries, uiState);
        scrollEl.innerHTML = '';

        if (allEntries.length === 0) {
          scrollEl.innerHTML = `
            <div class="ar-lib-empty-state" role="status">
              <span class="material-symbols-outlined" aria-hidden="true">videocam_off</span>
              <div class="ar-lib-empty-title">Tiada Video Tersedia</div>
              <div class="ar-lib-empty-desc">Tiada video pembelajaran diterbitkan dalam CMS buat masa ini.</div>
            </div>
          `;
          return;
        }

        if (filtered.length === 0) {
          renderEmptyState('video', scrollEl, uiState, rerender);
          return;
        }

        const groups = groupByChapter(filtered);
        groups.forEach((group) => {
          const section = document.createElement('section');
          section.className = `ar-lib-chapter-section ${group.chapter.themeClass}`;
          section.setAttribute('data-chapter-group', group.chapter.key);

          const heading = document.createElement('div');
          heading.className = `ar-lib-chapter-heading ${group.chapter.themeClass}`;
          heading.innerHTML = `
            <div class="ar-lib-chapter-heading-main">
              <span class="ar-lib-chapter-code">${escapeHtml(group.chapter.code)}</span>
              <span class="ar-lib-chapter-name">${escapeHtml(group.chapter.title)}</span>
            </div>
            <span class="ar-lib-chapter-count">${group.entries.length} video</span>
          `;
          section.appendChild(heading);

          const gridWrap = document.createElement('div');
          gridWrap.className = 'ar-video-lib-grid';

          group.entries.forEach(({ item: video, chapter }) => {
            const isActive = Boolean(ARState.activeVideo && ARState.activeVideo.id === video.id);
            const thumb = resolveVideoThumbnail(video);
            const durationText = String(video.duration || '').trim();
            const catText = String(video.category || '').trim();

            const card = document.createElement('div');
            card.className = `ar-video-lib-card video-item-card ${chapter.themeClass} ${isActive ? 'is-active' : ''}`;
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('data-video-id', video.id || '');
            card.setAttribute('data-chapter', chapter.key);
            card.setAttribute('aria-label', `Pilih video ${chapter.code}: ${video.title}`);

            card.innerHTML = `
              <div class="ar-video-lib-thumb">
                <img src="${escapeHtml(thumb)}" alt="${escapeHtml(video.title)}" loading="lazy" decoding="async" />
                <div class="ar-video-lib-play" aria-hidden="true">
                  <span class="ar-video-lib-play-circle">
                    <span class="material-symbols-outlined">play_arrow</span>
                  </span>
                </div>
                ${durationText ? `<span class="ar-video-lib-duration">${escapeHtml(durationText)}</span>` : ''}
              </div>
              <div class="ar-video-lib-info">
                <div class="ar-video-lib-badges">
                  <span class="ar-ch-pill">${escapeHtml(chapter.code)}</span>
                  ${isActive ? `<span class="ar-active-pill">Sedang Dimainkan</span>` : ''}
                </div>
                <h4 class="ar-video-lib-title">${escapeHtml(video.title)}</h4>
                <div class="ar-video-lib-meta">
                  ${catText ? `<span class="ar-video-lib-cat">${escapeHtml(catText)}</span>` : ''}
                  ${durationText ? `<span>⏱ ${escapeHtml(durationText)}</span>` : ''}
                </div>
              </div>
            `;

            const activate = () => {
              uiState.scrollTop = scrollEl.scrollTop;
              if (isPOV) {
                syncPOVVideoPlayer(video);
                if (typeof selectVideo === 'function' && DOM.playerFrame) {
                  selectVideo(video);
                }
                showToast(`▶️ Memainkan: ${video.title}`);
              } else {
                selectVideo(video);
              }
            };

            card.addEventListener('click', activate);
            card.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activate();
              }
            });

            gridWrap.appendChild(card);
          });

          section.appendChild(gridWrap);
          scrollEl.appendChild(section);
        });

        restoreScrollPosition('video', scrollEl);
      };

      rerender();
    }

    function applyChapterThemeToBadge(badgeEl, item) {
      if (!badgeEl || !item) return;
      const ch = classifyItemChapter(item, 'nota');
      badgeEl.classList.remove('ch-theme-bab1', 'ch-theme-bab2', 'ch-theme-other');
      badgeEl.classList.add(ch.themeClass);
      badgeEl.textContent = ch.fullLabel;
    }

    return {
      CHAPTER_DEFS,
      classifyItemChapter,
      extractSubtopicInfo,
      classifyAndSort,
      resolveVideoThumbnail,
      renderNoteLibraryInto,
      renderVideoLibraryInto,
      applyChapterThemeToBadge,
      getUIState
    };
  })();

  if (typeof window !== 'undefined') {
    window.ARContentLibrary = ARContentLibrary;
  }
/* PHASE_29_CONTENT_LIBRARY_END */

  /**
   * Render video list into floating panel
   */
  function renderVideoList() {
    if (!DOM.videoCardsScroll) return;
    ARContentLibrary.renderVideoLibraryInto(
      DOM.videoLibControls || document.getElementById('video-lib-controls'),
      DOM.videoCardsScroll,
      false
    );
  }

  /**
   * Switch to Active Video Player
   */
  function selectVideo(video) {
    if (!video) return;
    ARState.activeVideo = video;
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelLoaded('video', true);
      SpatialPanelManager.setPlaybackState('video', 'playing');
    }
    if (DOM.playerTitle) DOM.playerTitle.textContent = video.title;
    if (DOM.playerDesc) DOM.playerDesc.textContent = video.description || 'Penerangan video pembelajaran sains ARSELNEL.';

    // Embed Video Player
    if (DOM.playerFrame) {
      DOM.playerFrame.innerHTML = '';
      const url = (video.url || '').trim();

      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const embedUrl = window.CMSAdapter && typeof window.CMSAdapter.normalizeVideoUrl === 'function'
          ? window.CMSAdapter.normalizeVideoUrl(url)
          : url.replace('watch?v=', 'embed/').split('&')[0];

        DOM.playerFrame.innerHTML = `
          <iframe 
            src="${embedUrl}?autoplay=1&enablejsapi=1&rel=0&playsinline=1" 
            title="${video.title}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowfullscreen>
          </iframe>
        `;
      } else if (url) {
        DOM.playerFrame.innerHTML = `
          <video controls autoplay playsinline poster="${video.thumbnail || ''}">
            <source src="${url}" type="video/mp4">
            <source src="${url}" type="video/webm">
            Pelayar anda tidak menyokong tag video HTML5.
          </video>
        `;
      }
    }

    // Toggle views
    if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
    if (DOM.activePlayerView) DOM.activePlayerView.classList.add('is-active');

    // Update Phase 3 buttons
    if (!ARState.isPinned) {
      if (DOM.btnPlaceVideo) DOM.btnPlaceVideo.classList.remove('hidden');
      if (DOM.btnLockVideo) DOM.btnLockVideo.classList.add('hidden');
    } else {
      if (DOM.btnPlaceVideo) DOM.btnPlaceVideo.classList.add('hidden');
      if (DOM.btnLockVideo) DOM.btnLockVideo.classList.remove('hidden');
    }

    showToast(`Video dipilih: ${video.title}`);
  }

  /**
   * Return back to Selection List (Video or Nota)
   */
  function returnToSelectionList() {
    if (ARState.activeModule === 'kuiz') {
      if (GameSessionManager.isGameActive()) {
        closeEmbeddedGame();
        return;
      }
      if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
      if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');
      if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.remove('hidden');
      if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
      if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
      if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.remove('hidden');
      renderQuizSelectionList();
      renderPOVQuizCardsList();
    } else if (ARState.activeModule === 'nota') {
      if (DOM.activeNotaView) DOM.activeNotaView.classList.add('hidden');
      if (DOM.notaSelectionView) DOM.notaSelectionView.classList.remove('hidden');
      if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
      if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.remove('hidden');
      renderNoteSelectionList();
      renderPOVNoteCardsList();
    } else if (ARState.activeModule === 'cellquest') {
      if (DOM.cellquestSelectionView) DOM.cellquestSelectionView.classList.remove('hidden');
      if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.remove('hidden');
    } else {
      // Clear video frame to stop playback sound
      if (DOM.playerFrame) DOM.playerFrame.innerHTML = '';
      if (DOM.povPlayerFrame) DOM.povPlayerFrame.innerHTML = '';
      ARState.activeVideo = null;

      if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');
      if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'flex';
      if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
      if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.remove('hidden');
    }
  }

  /**
   * ==============================================================================
   * FASA 4B: MODUL NOTA INTERAKTIF — CMS INTEGRATION, PARSER & ZOOM ENGINE
   * ==============================================================================
   */

  /**
   * Default bundled KSSM Form 1 note seeds so ARState.notes is never empty while CMS loads
   */
  function getDefaultNotesSeeds() {
    return [
      {
        id: 'note_1',
        title: '1. Sel sebagai Unit Asas Kehidupan',
        chapter: 'Bab 2: Sel Sebagai Unit Asas',
        form: 'Tingkatan 1',
        readingTime: '5 Minit',
        description: 'Asal usul teori sel, penemuan Robert Hooke pada 1665, dan kepentingan sel dalam biologi moden.',
        content: `### Pengenalan Kepada Sel
Semua hidupan terdiri daripada unit asas mikroskopik yang dinamakan **sel**. Pada tahun 1665, saintis Inggeris Robert Hooke pertama kali memerhatikan rongga halus seperti sarang lebah pada hirisan gabus kayu menggunakan mikroskop ciptaannya.

#### Teras Teori Sel Moden:
1. Semua organisma hidup terdiri daripada satu atau lebih sel.
2. Sel merupakan unit struktur dan fungsi asas semua hidupan.
3. Sel baru terhasil daripada pembahagian sel sedia ada.

> Sel membolehkan organisma unisel seperti Amoeba sp. dan Paramecium sp. meneruskan kemandirian hidup walaupun hanya mempunyai satu sel tunggal.`,
        image: '../assets/nota/icon_topic1.svg',
        contentType: 'interactive',
        publicationStatus: 'published',
        views: 342,
        displayOrder: 1
      },
      {
        id: 'note_2',
        title: '2. Struktur & Organel Sel Haiwan',
        chapter: 'Bab 2: Struktur Sel',
        form: 'Tingkatan 1',
        readingTime: '6 Minit',
        description: 'Analisis mendalam membran sel, sitoplasma, nukleus, serta peranan mitokondria dalam respirasi sel.',
        content: `### Ciri-Ciri Utama Sel Haiwan
Sel haiwan tidak mempunyai bentuk yang tetap kerana tidak disokong oleh dinding selulosa yang tegar.

#### Organel Penting Sel Haiwan:
* **Membran Plasma:** Lapisan separa telap yang mengawal keluar masuk bahan terlarut.
* **Nukleus:** Mengandungi kromosom (DNA) dan mengawal aktiviti sintesis kimia sel.
* **Sitoplasma:** Medium seperti jeli tempat berlakunya tindak balas biokimia.
* **Mitokondria:** Menghasilkan tenaga ATP melalui metabolisme glukosa respirasi aerob.
* **Vakuol Kecil:** Bertindak mengawal imbangan osmosis dan menyimpan bahan buangan.`,
        image: '../assets/nota/icon_topic2.svg',
        contentType: 'interactive',
        publicationStatus: 'published',
        views: 520,
        displayOrder: 2
      },
      {
        id: 'note_3',
        title: '3. Struktur & Organel Sel Tumbuhan',
        chapter: 'Bab 2: Struktur Sel',
        form: 'Tingkatan 1',
        readingTime: '6 Minit',
        description: 'Meneroka fungsi dinding selulosa, kloroplas untuk fotosintesis, dan vakuol pusat yang besar.',
        content: `### Keistimewaan Sel Tumbuhan
Sel tumbuhan mempunyai struktur tegar yang membolehkan tumbuhan berdiri tegak tanpa rangka tulang.

#### Ciri Khas Sel Tumbuhan:
* **Dinding Sel:** Terbina daripada selulosa tegar untuk sokongan mekanikal dan bentuk tetap.
* **Kloroplas:** Mengandungi pigmen klorofil hijau bagi menyerap cahaya matahari untuk fotosintesis.
* **Vakuol Besar:** Dipenuhi sap sel yang mengekalkan kesegahan sel (tekanan turgor).
* **Nukleus & Mitokondria:** Mengawal pembahagian serta membekalkan tenaga sel.`,
        image: '../assets/nota/icon_topic2.svg',
        contentType: 'interactive',
        publicationStatus: 'published',
        views: 418,
        displayOrder: 3
      },
      {
        id: 'note_4',
        title: '4. Perbezaan Sel Haiwan vs Sel Tumbuhan',
        chapter: 'Bab 2: Perbandingan Sel',
        form: 'Tingkatan 1',
        readingTime: '7 Minit',
        description: 'Jadual perbandingan ringkas antara sel haiwan dan tumbuhan dari segi bentuk, organel dan fungsi.',
        content: `### Jadual Perbandingan Sel Haiwan & Sel Tumbuhan

#### Persamaan:
Kedua-dua sel mempunyai **Nukleus**, **Sitoplasma**, **Membran Sel**, dan **Mitokondria**.

#### Perbezaan Utama:
* **Bentuk Sel:** Sel haiwan tidak tetap; Sel tumbuhan tetap bersegi.
* **Dinding Sel:** Tiada pada sel haiwan; Ada pada sel tumbuhan.
* **Kloroplas:** Tiada pada sel haiwan; Ada pada sel tumbuhan.
* **Vakuol:** Kecil atau tiada pada sel haiwan; Vakuol besar pada sel tumbuhan.
* **Simpanan Karbohidrat:** Glikogen (haiwan) vs Kanji (tumbuhan).`,
        image: '../assets/nota/icon_topic1.svg',
        contentType: 'interactive',
        publicationStatus: 'published',
        views: 610,
        displayOrder: 4
      }
    ];
  }

  /**
   * Load real published notes from ARSELNEL CMS (with resilient local seeds fallback)
   */
  async function loadNotesFromCMS() {
    if (!Array.isArray(ARState.notes) || ARState.notes.length === 0) {
      ARState.notes = getDefaultNotesSeeds();
    }
    try {
      if (window.CMSAdapter && typeof window.CMSAdapter.getNotes === 'function') {
        let published = await window.CMSAdapter.getNotes({ status: 'published' });
        if (!Array.isArray(published) || published.length === 0) {
          published = await window.CMSAdapter.getNotes();
        }
        if (Array.isArray(published) && published.length > 0) {
          ARState.notes = published;
          ARState._cmsNotesSource = 'cms';
          ARState._cmsNotesStatus = 'loaded';
          console.log('[KotakAR] Loaded notes from CMSAdapter:', published.length);
          renderNoteSelectionList();
          renderPOVNoteCardsList();
          return;
        }
      }
    } catch (err) {
      ARState._cmsNotesSource = 'offline-seed';
      ARState._cmsNotesStatus = 'fallback';
      console.warn('[KotakAR] CMSAdapter query for notes failed, falling back to local seeds:', err);
    }

    if (!Array.isArray(ARState.notes) || ARState.notes.length === 0) {
      ARState.notes = getDefaultNotesSeeds();
    }
  }

  /**
   * Fast, reliable Markdown parser for Notes
   */
  function parseNoteMarkdown(markdownText) {
    if (!markdownText) return '';
    let html = markdownText
      .replace(/^### (.*$)/gim, '<h3><span class="material-symbols-outlined" style="font-size:18px;vertical-align:middle;color:#2dd4bf;">article</span> $1</h3>')
      .replace(/^#### (.*$)/gim, '<h4>$1</h4>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
      .replace(/^\* (.*$)/gim, '<li>$1</li>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/^\d+\. (.*$)/gim, '<li>$1</li>');

    // Wrap list items
    html = html.replace(/(<li>[\s\S]*?<\/li>)/gim, '<ul>$1</ul>');
    html = html.replace(/<\/ul>\s*<ul>/gim, '');

    // Convert double linebreaks to paragraphs
    const paragraphs = html.split(/\n\s*\n/).map(p => {
      p = p.trim();
      if (!p) return '';
      if (p.startsWith('<h') || p.startsWith('<blockquote') || p.startsWith('<ul') || p.startsWith('<ol')) {
        return p;
      }
      return `<p>${p}</p>`;
    }).join('\n');

    return paragraphs;
  }

  /**
   * Split note content into pages / slides with full support for HTML slides, Markdown, and images
   */
  function splitNoteIntoPages(note) {
    if (!note) return [''];

    // 1. If note has slides array
    if (Array.isArray(note.slides) && note.slides.length > 0) {
      return note.slides.map((s, idx) => {
        if (typeof s === 'string') return parseNoteMarkdown(s);

        // If slide contains rich HTML markup (e.g. from ARSelNel slide editor)
        if (s.contentHtml) {
          return s.contentHtml;
        }

        // Build structured slide display with enhanced typography & science card styling
        const pageNum = s.page || (idx + 1);
        const totalP = (note.slides && note.slides.length) || 1;
        const slideBadge = `<div class="nota-slide-header"><span class="nota-slide-badge"><span class="material-symbols-outlined" style="font-size:14px;">auto_stories</span> Slaid ${pageNum} / ${totalP}</span><span style="font-size:11px;color:#94a3b8;font-weight:600;">Sains KSSM</span></div>`;
        const slideTitle = s.title ? `<h3><span class="material-symbols-outlined" style="font-size:18px;color:#2dd4bf;">biotech</span> ${s.title}</h3>` : '';
        let body = '';
        if (s.content) {
          body = parseNoteMarkdown(s.content);
        } else if (s.text) {
          body = parseNoteMarkdown(s.text);
        } else if (s.subtitle) {
          body = `<p class="nota-slide-subtitle" style="color:#94a3b8;font-size:12px;margin-bottom:8px;">${s.subtitle}</p>`;
        }

        let img = '';
        if (s.imageUrl || s.image) {
          img = `<div class="nota-image-callout"><img src="${s.imageUrl || s.image}" alt="${s.title || 'Slaid'}"></div>`;
        }

        if (!body && !img) {
          body = `<p style="color:#94a3b8;font-style:italic;">Halaman Slaid ${pageNum}</p>`;
        }

        return `<div class="nota-slide-card">${slideBadge}${slideTitle}${img}${body}</div>`;
      });
    }

    // 2. If note has raw Markdown / text content
    const raw = (note.content || note.description || '').trim();
    if (raw) {
      const parts = raw.split(/(?=### )/);
      if (parts.length > 1) {
        return parts.map(part => parseNoteMarkdown(part.trim()));
      }
      return [parseNoteMarkdown(raw)];
    }

    return ['<p style="color:#94a3b8;font-style:italic;">Tiada kandungan teks terperinci disediakan untuk nota ini.</p>'];
  }

  /**
   * Render real PDF note using PDF.js onto responsive high-DPI canvas (Phase 4.3.2.3)
   * - Uses HTTP Range streaming + disableAutoFetch on mobile/HTTPS so 47MB PDFs render Page 1 in <1s
   * - Automatic Remote Supabase CDN <-> Local Mirror fallback without silently degrading to 2-page intro HTML
   * - Authoritative pdfDoc.numPages sync across normal header, POV header, and Focus Mode nav pill
   */
  const CANONICAL_REMOTE_NOTES_PDF = 'https://kxjhlbudsiojpvzwqwva.supabase.co/storage/v1/object/public/educational_media/slides/1793941556653_sel_tumbuhan_vs_sel_haiwan.pdf';
  const CANONICAL_LOCAL_NOTES_PDF = '../assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf';

  function _updatePdfDiagnostics(patch) {
    ARState._pdfDiag = Object.assign(ARState._pdfDiag || {
      targetIndex: 1,
      noteId: null,
      noteTitle: null,
      contentType: null,
      catalogueSource: 'unknown',
      cmsStatus: 'pending',
      pdfSource: 'none',
      pdfStatus: 'idle',
      totalPages: 0,
      currentPage: 0,
      canvasMain: '0x0',
      canvasPov: '0x0',
      renderCompleted: false,
      lastError: null
    }, patch || {});
    try {
      window.dispatchEvent(new CustomEvent('arselnel:notesPdfDiagUpdated', { detail: ARState._pdfDiag }));
    } catch (_) {}
  }

  function _showPdfLoadErrorUI(note, errMsg) {
    const html = '<div class="nota-pdf-error-box" style="padding:18px;text-align:center;color:#0f172a;background:#fff7ed;border:1.5px solid #fdba74;border-radius:14px;margin:8px;">'
      + '<div style="font-weight:800;font-size:14px;color:#c2410c;margin-bottom:6px;">Gagal Memuatkan Dokumen PDF / Failed to Load PDF</div>'
      + '<div style="font-size:12px;color:#475569;margin-bottom:12px;">' + String(errMsg || 'Ralat rangkaian / Network error') + '</div>'
      + '<button type="button" class="btn-retry-pdf-note" style="padding:8px 16px;border-radius:999px;border:none;background:#ea580c;color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;">Cuba Lagi / Retry PDF</button>'
      + '</div>';
    [DOM.notaPdfLoading, DOM.povNotaPdfLoading].forEach((el) => {
      if (!el) return;
      el.innerHTML = html;
      el.classList.remove('hidden');
      const btn = el.querySelector('.btn-retry-pdf-note');
      if (btn) {
        btn.onclick = (e) => {
          e.stopPropagation();
          loadAndRenderPdfNote(note, ARState.currentNotePage || 1);
        };
      }
    });
  }

  async function loadAndRenderPdfNote(note, pageNumber = 1) {
    const rawUrl = (note && (note.sourceUrl || note.source_url || note.storagePath || note.storage_path)) || '';
    if (!rawUrl) return false;

    const loadToken = (ARState._pdfLoadToken || 0) + 1;
    ARState._pdfLoadToken = loadToken;

    const isLocalhost = typeof location !== 'undefined' && (location.hostname === '127.0.0.1' || location.hostname === 'localhost');
    const isPrimarySlidesPdf = rawUrl.includes('sel_tumbuhan_vs_sel_haiwan.pdf') || (note && note.id === 'slide_1792769024465');

    // Ordered candidate list: remote HTTPS mobile uses Range-enabled Supabase CDN first (fast <1s), then local mirror;
    // localhost uses local mirror first, then remote CDN fallback.
    const candidates = [];
    if (isPrimarySlidesPdf) {
      if (isLocalhost) {
        candidates.push({ kind: 'local-mirror', url: CANONICAL_LOCAL_NOTES_PDF });
        candidates.push({ kind: 'remote-cdn', url: CANONICAL_REMOTE_NOTES_PDF });
      } else {
        candidates.push({ kind: 'remote-cdn', url: CANONICAL_REMOTE_NOTES_PDF });
        candidates.push({ kind: 'local-mirror', url: CANONICAL_LOCAL_NOTES_PDF });
      }
    } else {
      candidates.push({ kind: rawUrl.startsWith('http') ? 'remote-cdn' : 'local-mirror', url: rawUrl });
    }

    // Show PDF containers & hide introductory HTML overlay so it NEVER replaces or obscures the PDF!
    if (DOM.notaPdfContainer) DOM.notaPdfContainer.classList.remove('hidden');
    if (DOM.povNotaPdfContainer) DOM.povNotaPdfContainer.classList.remove('hidden');
    if (DOM.notaEmbedContainer) DOM.notaEmbedContainer.classList.add('hidden');
    if (DOM.povNotaEmbedContainer) DOM.povNotaEmbedContainer.classList.add('hidden');
    if (DOM.notaBodyRendered) DOM.notaBodyRendered.classList.add('hidden');
    if (DOM.povNotaBodyRendered) DOM.povNotaBodyRendered.classList.add('hidden');

    const _isEn = Boolean(window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function' && window.ArselnelI18n.getLang() === 'en');
    const _loadingShort = _isEn ? 'Loading PDF…' : 'Memuatkan PDF…';
    const _loadingFull = _isEn ? 'Loading PDF document…' : 'Memuatkan dokumen PDF…';

    // Neutral loading indicator (never show misleading 1 / 2 while real PDF is loading!)
    if (DOM.notaPageIndicator) DOM.notaPageIndicator.textContent = _loadingShort;
    if (DOM.povNotaPageIndicator) DOM.povNotaPageIndicator.textContent = _loadingShort;
    const focusNavPage = document.getElementById('ars-focus-nota-page');
    if (focusNavPage) focusNavPage.textContent = '…';

    // Ensure borderless PDF class is active even while loading so no giant white frame flashes
    if (document.body) document.body.classList.add('ars-nota-has-pdf');
    const _floatAnchorEl = document.getElementById('floating-ar-anchor');
    const _povNotaEl = document.getElementById('pov-panel-nota');
    if (_floatAnchorEl) _floatAnchorEl.classList.add('ars-nota-has-pdf');
    if (_povNotaEl) _povNotaEl.classList.add('ars-nota-has-pdf');

    const loadingHtml = '<span class="material-symbols-outlined spin" style="font-size:18px;color:#2dd4bf;" aria-hidden="true">progress_activity</span><span class="ars-pdf-loading-text">' + _loadingFull + '</span>';
    if (DOM.notaPdfLoading) { DOM.notaPdfLoading.classList.add('ars-dark-pdf-loading'); DOM.notaPdfLoading.innerHTML = loadingHtml; DOM.notaPdfLoading.classList.remove('hidden'); }
    if (DOM.povNotaPdfLoading) { DOM.povNotaPdfLoading.classList.add('ars-dark-pdf-loading'); DOM.povNotaPdfLoading.innerHTML = loadingHtml; DOM.povNotaPdfLoading.classList.remove('hidden'); }

    _updatePdfDiagnostics({
      noteId: note.id || null,
      noteTitle: note.title || null,
      contentType: note.contentType || note.content_type || 'pdf',
      catalogueSource: ARState._cmsNotesSource || 'unknown',
      cmsStatus: ARState._cmsNotesStatus || 'pending',
      pdfSource: candidates[0].kind,
      pdfStatus: 'loading',
      currentPage: pageNumber,
      renderCompleted: false,
      lastError: null
    });

    if (!window.pdfjsLib) {
      const msg = 'PDF.js library unavailable';
      _updatePdfDiagnostics({ pdfStatus: 'error', lastError: msg });
      _showPdfLoadErrorUI(note, msg);
      return false;
    }

    if (window.pdfjsLib.GlobalWorkerOptions) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = '../assets/vendor/pdfjs/pdf.worker.min.js';
    }

    let lastErr = null;
    for (const cand of candidates) {
      if (ARState._pdfLoadToken !== loadToken) return false;
      try {
        _updatePdfDiagnostics({ pdfSource: cand.kind, pdfStatus: 'loading' });
        if (!ARState.pdfDoc || ARState.pdfDoc._loadedUrl !== cand.url) {
          let docPromise = null;
          if (ARState._pdfInFlightUrl === cand.url && ARState._pdfInFlightPromise) {
            docPromise = ARState._pdfInFlightPromise;
          } else {
            const loadingTask = window.pdfjsLib.getDocument({
              url: cand.url,
              disableRange: false,
              disableStream: true,
              disableAutoFetch: true,
              rangeChunkSize: 262144
            });
            ARState._pdfInFlightUrl = cand.url;
            docPromise = loadingTask.promise.finally(() => {
              if (ARState._pdfInFlightUrl === cand.url) {
                ARState._pdfInFlightUrl = null;
                ARState._pdfInFlightPromise = null;
              }
            });
            ARState._pdfInFlightPromise = docPromise;
          }
          const doc = await docPromise;
          if (ARState._pdfLoadToken !== loadToken) {
            return false;
          }
          ARState.pdfDoc = doc;
          ARState.pdfDoc._loadedUrl = cand.url;
          ARState.pdfDoc._sourceKind = cand.kind;
          console.log('[KotakAR] PDF loaded successfully (' + cand.kind + ')! Total pages:', doc.numPages);
        }

        if (ARState._pdfLoadToken !== loadToken) return false;
        ARState.totalNotePages = ARState.pdfDoc.numPages;
        ARState.currentNotePage = Math.max(1, Math.min(ARState.pdfDoc.numPages, pageNumber));
        updateNoteHeaderAndBadges(note);

        await renderPdfCanvasPage(ARState.pdfDoc, ARState.currentNotePage);
        if (ARState._pdfLoadToken !== loadToken) return false;
        if (window.ARSELNEL_TV_NOTES && window.ARSELNEL_TV_NOTES.lifecycleState === 'CONFIRMED_LOST' && !window.ARSELNEL_TV_NOTES.isEligibleForDisplay()) {
          if (DOM.notaPdfLoading) DOM.notaPdfLoading.classList.add('hidden');
          if (DOM.povNotaPdfLoading) DOM.povNotaPdfLoading.classList.add('hidden');
          return false;
        }

        if (DOM.notaBodyRendered) DOM.notaBodyRendered.classList.add('hidden');
        if (DOM.povNotaBodyRendered) DOM.povNotaBodyRendered.classList.add('hidden');
        if (DOM.notaPdfLoading) DOM.notaPdfLoading.classList.add('hidden');
        if (DOM.povNotaPdfLoading) DOM.povNotaPdfLoading.classList.add('hidden');

        // Sync Focus Mode compact nav pill (1 / 21) immediately!
        if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI._syncFocusNotaNav === 'function') {
          window.ARSELNEL_ADAPTIVE_UI._syncFocusNotaNav();
        }

        _updatePdfDiagnostics({
          pdfSource: ARState.pdfDoc._sourceKind || cand.kind,
          pdfStatus: 'ready',
          totalPages: ARState.pdfDoc.numPages,
          currentPage: ARState.currentNotePage,
          canvasMain: DOM.notaPdfCanvas ? (DOM.notaPdfCanvas.width + 'x' + DOM.notaPdfCanvas.height) : '0x0',
          canvasPov: DOM.povNotaPdfCanvas ? (DOM.povNotaPdfCanvas.width + 'x' + DOM.povNotaPdfCanvas.height) : '0x0',
          renderCompleted: true,
          lastError: null
        });
        return true;
      } catch (err) {
        lastErr = err;
        console.warn('[KotakAR] PDF source failed (' + cand.kind + '):', err && err.message ? err.message : err);
      }
    }

    // Both remote & local mirror failed -> show explicit retryable error (NEVER silently substitute 2-page intro HTML!)
    const errMsg = lastErr && lastErr.message ? lastErr.message : 'Tidak dapat memuatkan fail PDF';
    _updatePdfDiagnostics({ pdfStatus: 'error', renderCompleted: false, lastError: errMsg });
    _showPdfLoadErrorUI(note, errMsg);
    return false;
  }

  async function renderPdfCanvasPage(pdfDoc, pageNumber) {
    if (!pdfDoc) return;
    const targetPage = Math.max(1, Math.min(pdfDoc.numPages, pageNumber));
    const page = await pdfDoc.getPage(targetPage);

    // Cancel any in-flight render task to prevent collision
    if (ARState._pdfRenderTask) {
      try { ARState._pdfRenderTask.cancel(); } catch (_) { }
      ARState._pdfRenderTask = null;
    }

    const povVisible = Boolean(DOM.povPanelNota && !DOM.povPanelNota.classList.contains('hidden'));
    const primaryCanvas = povVisible ? (DOM.povNotaPdfCanvas || DOM.notaPdfCanvas) : (DOM.notaPdfCanvas || DOM.povNotaPdfCanvas);
    const secondaryCanvas = (primaryCanvas === DOM.notaPdfCanvas) ? DOM.povNotaPdfCanvas : DOM.notaPdfCanvas;

    if (primaryCanvas) {
      await renderSinglePdfCanvas(page, primaryCanvas);
    }
    if (secondaryCanvas && primaryCanvas && primaryCanvas.width > 0 && primaryCanvas.height > 0) {
      secondaryCanvas.width = primaryCanvas.width;
      secondaryCanvas.height = primaryCanvas.height;
      secondaryCanvas.style.width = primaryCanvas.style.width;
      secondaryCanvas.style.height = primaryCanvas.style.height;
      const sCtx = secondaryCanvas.getContext('2d');
      if (sCtx) sCtx.drawImage(primaryCanvas, 0, 0);
    } else if (secondaryCanvas) {
      await renderSinglePdfCanvas(page, secondaryCanvas);
    }
  }

  async function renderSinglePdfCanvas(page, canvas) {
    if (!canvas) return;
    const container = canvas.parentElement || canvas;
    const containerW = (container.clientWidth > 60) ? container.clientWidth : (DOM.floatingCard ? DOM.floatingCard.clientWidth - 36 : 420);

    const unscaledViewport = page.getViewport({ scale: 1.0 });
    const baseScale = Math.min(2.5, Math.max(0.4, (containerW - 8) / unscaledViewport.width));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const finalScale = baseScale * ARState.noteZoom * dpr;

    const viewport = page.getViewport({ scale: finalScale });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = `${viewport.width / dpr}px`;
    canvas.style.height = `${viewport.height / dpr}px`;

    const ctx = canvas.getContext('2d');
    const renderTask = page.render({
      canvasContext: ctx,
      viewport: viewport
    });
    ARState._pdfRenderTask = renderTask;
    try {
      await renderTask.promise;
    } catch (err) {
      if (err && err.name === 'RenderingCancelledException') return;
      throw err;
    } finally {
      if (ARState._pdfRenderTask === renderTask) {
        ARState._pdfRenderTask = null;
      }
    }
  }

  function renderFallbackContent(note) {
    if (DOM.notaPdfContainer) DOM.notaPdfContainer.classList.add('hidden');
    if (DOM.povNotaPdfContainer) DOM.povNotaPdfContainer.classList.add('hidden');
    if (DOM.notaEmbedContainer) DOM.notaEmbedContainer.classList.add('hidden');
    if (DOM.povNotaEmbedContainer) DOM.povNotaEmbedContainer.classList.add('hidden');
    if (DOM.notaBodyRendered) DOM.notaBodyRendered.classList.remove('hidden');
    if (DOM.povNotaBodyRendered) DOM.povNotaBodyRendered.classList.remove('hidden');

    ARState.noteSections = splitNoteIntoPages(note);
    ARState.totalNotePages = Math.max(1, ARState.noteSections.length);
    const content = ARState.noteSections[ARState.currentNotePage - 1] || '';
    if (DOM.notaBodyRendered) DOM.notaBodyRendered.innerHTML = content;
    if (DOM.povNotaBodyRendered) DOM.povNotaBodyRendered.innerHTML = content;
  }

  function renderEmbedNote(note) {
    if (DOM.notaPdfContainer) DOM.notaPdfContainer.classList.add('hidden');
    if (DOM.povNotaPdfContainer) DOM.povNotaPdfContainer.classList.add('hidden');
    if (DOM.notaBodyRendered) DOM.notaBodyRendered.classList.add('hidden');
    if (DOM.povNotaBodyRendered) DOM.povNotaBodyRendered.classList.add('hidden');

    let src = note.sourceUrl || '';
    if (DOM.notaEmbedContainer) DOM.notaEmbedContainer.classList.remove('hidden');
    if (DOM.notaEmbedFrame && DOM.notaEmbedFrame.src !== src) DOM.notaEmbedFrame.src = src;

    if (DOM.povNotaEmbedContainer) DOM.povNotaEmbedContainer.classList.remove('hidden');
    if (DOM.povNotaEmbedFrame && DOM.povNotaEmbedFrame.src !== src) DOM.povNotaEmbedFrame.src = src;
  }

  function renderHtmlNoteContent() {
    if (DOM.notaPdfContainer) DOM.notaPdfContainer.classList.add('hidden');
    if (DOM.povNotaPdfContainer) DOM.povNotaPdfContainer.classList.add('hidden');
    if (DOM.notaEmbedContainer) DOM.notaEmbedContainer.classList.add('hidden');
    if (DOM.povNotaEmbedContainer) DOM.povNotaEmbedContainer.classList.add('hidden');
    if (DOM.notaBodyRendered) DOM.notaBodyRendered.classList.remove('hidden');
    if (DOM.povNotaBodyRendered) DOM.povNotaBodyRendered.classList.remove('hidden');

    const pageContent = ARState.noteSections[ARState.currentNotePage - 1] || '';
    if (DOM.notaBodyRendered) DOM.notaBodyRendered.innerHTML = pageContent;
    if (DOM.povNotaBodyRendered) DOM.povNotaBodyRendered.innerHTML = pageContent;

    applyNoteZoom();
  }

  /**
   * Update header, chapter badge, type badge, page indicators, and external fullscreen links
   */
  function updateNoteHeaderAndBadges(note) {
    if (!note) return;
    const cType = (note.contentType || 'interactive').toUpperCase();
    const timeStr = note.readingTime || (Math.max(3, Math.round((ARState.totalNotePages || 5) * 1.5)) + ' Minit');

    if (DOM.notaTitle) DOM.notaTitle.textContent = note.title;
    if (DOM.notaChapterBadge) ARContentLibrary.applyChapterThemeToBadge(DOM.notaChapterBadge, note);
    if (DOM.notaTimeText) DOM.notaTimeText.textContent = timeStr;
    if (DOM.notaTypeBadge) {
      DOM.notaTypeBadge.textContent = cType;
      DOM.notaTypeBadge.className = `nota-type-badge ${cType === 'INTERACTIVE' ? 'type-interactive' : ''}`;
    }

    if (DOM.povNotaTitle) DOM.povNotaTitle.textContent = note.title;
    if (DOM.povNotaChapterBadge) ARContentLibrary.applyChapterThemeToBadge(DOM.povNotaChapterBadge, note);
    if (DOM.povNotaTimeText) DOM.povNotaTimeText.textContent = timeStr;
    if (DOM.povNotaTypeBadge) {
      DOM.povNotaTypeBadge.textContent = cType;
      DOM.povNotaTypeBadge.className = `nota-type-badge ${cType === 'INTERACTIVE' ? 'type-interactive' : ''}`;
    }

    const _isEnPage = Boolean(window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function' && window.ArselnelI18n.getLang() === 'en');
    const pageText = `${_isEnPage ? 'Page' : 'Halaman'} ${ARState.currentNotePage} / ${ARState.totalNotePages}`;
    if (DOM.notaPageIndicator) DOM.notaPageIndicator.textContent = pageText;
    if (DOM.povNotaPageIndicator) DOM.povNotaPageIndicator.textContent = pageText;

    if (DOM.btnNotaPrev) DOM.btnNotaPrev.disabled = (ARState.currentNotePage <= 1);
    if (DOM.btnNotaNext) DOM.btnNotaNext.disabled = (ARState.currentNotePage >= ARState.totalNotePages);
    if (DOM.povBtnNotaPrev) DOM.povBtnNotaPrev.disabled = (ARState.currentNotePage <= 1);
    if (DOM.povBtnNotaNext) DOM.povBtnNotaNext.disabled = (ARState.currentNotePage >= ARState.totalNotePages);

    // Fullscreen interactive slide URL
    const fullUrl = `../nota_pembelajaran/slaid_interaktif.html?id=${encodeURIComponent(note.id)}`;
    if (DOM.btnNotaOpenFull) DOM.btnNotaOpenFull.href = fullUrl;
    if (DOM.povBtnNotaOpenFull) DOM.povBtnNotaOpenFull.href = fullUrl;
  }

  /**
   * Render Note Selection List in Floating Panel
   */
  function renderNoteSelectionList() {
    if (!DOM.notaCardsScroll) return;
    ARContentLibrary.renderNoteLibraryInto(
      DOM.notaLibControls || document.getElementById('nota-lib-controls'),
      DOM.notaCardsScroll,
      false
    );
  }

  /**
   * Render Note Selection List in POV Mode
   */
  function renderPOVNoteCardsList() {
    if (!DOM.povNotaCardsScroll) return;
    ARContentLibrary.renderNoteLibraryInto(
      DOM.povNotaLibControls || document.getElementById('pov-nota-lib-controls'),
      DOM.povNotaCardsScroll,
      true
    );
  }

  /**
   * Select a note and display in reader view
   */
  function selectNote(note, preserveZoom = true) {
    if (!note) return;
    ARState.activeNote = note;
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelLoaded('nota', true);
    }
    if (!preserveZoom) ARState.noteZoom = 1.0;
    ARState.currentNotePage = 1;

    const isPdf = note.contentType === 'pdf' ||
      (note.sourceUrl && note.sourceUrl.toLowerCase().endsWith('.pdf')) ||
      (note.storagePath && note.storagePath.toLowerCase().endsWith('.pdf'));

    const isEmbed = note.contentType === 'google_slides' || note.contentType === 'embed';

    if (isPdf) {
      ARState.totalNotePages = note.slideCount || 1;
      loadAndRenderPdfNote(note, 1);
    } else if (isEmbed) {
      ARState.totalNotePages = 1;
      renderEmbedNote(note);
    } else {
      // Interactive slides or text markdown
      ARState.noteSections = splitNoteIntoPages(note);
      ARState.totalNotePages = Math.max(1, ARState.noteSections.length);
      renderHtmlNoteContent();
    }

    updateNoteHeaderAndBadges(note);

    // Toggle views
    if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
    if (DOM.activeNotaView) DOM.activeNotaView.classList.remove('hidden');

    if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
    if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');

    // Update Phase 3 buttons
    if (!ARState.isPinned) {
      if (DOM.btnPlaceVideo) DOM.btnPlaceVideo.classList.remove('hidden');
      if (DOM.btnLockVideo) DOM.btnLockVideo.classList.add('hidden');
    } else {
      if (DOM.btnPlaceVideo) DOM.btnPlaceVideo.classList.add('hidden');
      if (DOM.btnLockVideo) DOM.btnLockVideo.classList.remove('hidden');
    }

    requestAnimationFrame(() => {
      clampPanelIntoViewport();
    });

    showToast(`Nota dipilih: ${note.title}`);
  }

  /**
   * Render note content in standard floating panel
   */
  function renderNoteContent() {
    const note = ARState.activeNote;
    if (!note) return;

    updateNoteHeaderAndBadges(note);

    const isPdf = note.contentType === 'pdf' ||
      (note.sourceUrl && note.sourceUrl.toLowerCase().endsWith('.pdf')) ||
      (note.storagePath && note.storagePath.toLowerCase().endsWith('.pdf'));

    if (isPdf && ARState.pdfDoc) {
      renderPdfCanvasPage(ARState.pdfDoc, ARState.currentNotePage);
    } else if (note.contentType === 'google_slides' || note.contentType === 'embed') {
      renderEmbedNote(note);
    } else {
      renderHtmlNoteContent();
    }
  }

  /**
   * Sync note content to POV panel
   */
  function syncPOVNoteContent() {
    renderNoteContent();
  }

  /**
   * Zoom controls for Note
   */
  function zoomInNote() {
    ARState.noteZoom = Math.min(2.0, parseFloat((ARState.noteZoom + 0.15).toFixed(2)));
    applyNoteZoom();
  }

  function zoomOutNote() {
    ARState.noteZoom = Math.max(0.75, parseFloat((ARState.noteZoom - 0.15).toFixed(2)));
    applyNoteZoom();
  }

  function resetZoomNote() {
    ARState.noteZoom = 1.0;
    applyNoteZoom();
  }

  function applyNoteZoom() {
    const pct = Math.round(ARState.noteZoom * 100) + '%';
    if (DOM.notaZoomText) DOM.notaZoomText.textContent = pct;
    if (DOM.povNotaZoomText) DOM.povNotaZoomText.textContent = pct;

    const note = ARState.activeNote;
    const isPdf = note && (note.contentType === 'pdf' ||
      (note.sourceUrl && note.sourceUrl.toLowerCase().endsWith('.pdf')) ||
      (note.storagePath && note.storagePath.toLowerCase().endsWith('.pdf')));

    if (isPdf && ARState.pdfDoc) {
      renderPdfCanvasPage(ARState.pdfDoc, ARState.currentNotePage);
    } else {
      if (DOM.notaBodyRendered) {
        DOM.notaBodyRendered.style.fontSize = `${13 * ARState.noteZoom}px`;
        DOM.notaBodyRendered.style.lineHeight = `${1.65 * ARState.noteZoom}`;
      }
      if (DOM.povNotaBodyRendered) {
        DOM.povNotaBodyRendered.style.fontSize = `${13 * ARState.noteZoom}px`;
        DOM.povNotaBodyRendered.style.lineHeight = `${1.65 * ARState.noteZoom}`;
      }
    }
  }

  /**
   * Pagination for Note
   */
  function prevNotePage() {
    if (ARState.currentNotePage > 1) {
      ARState.currentNotePage--;
      handleNotePageChange();
    }
  }

  function nextNotePage() {
    if (ARState.currentNotePage < ARState.totalNotePages) {
      ARState.currentNotePage++;
      handleNotePageChange();
    }
  }

  function handleNotePageChange() {
    const note = ARState.activeNote;
    if (!note) return;

    const isPdf = note.contentType === 'pdf' ||
      (note.sourceUrl && note.sourceUrl.toLowerCase().endsWith('.pdf')) ||
      (note.storagePath && note.storagePath.toLowerCase().endsWith('.pdf'));

    if (isPdf && ARState.pdfDoc) {
      renderPdfCanvasPage(ARState.pdfDoc, ARState.currentNotePage);
    } else {
      renderHtmlNoteContent();
    }

    updateNoteHeaderAndBadges(note);
    if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI._syncFocusNotaNav === 'function') {
      window.ARSELNEL_ADAPTIVE_UI._syncFocusNotaNav();
    }
    _updatePdfDiagnostics({ currentPage: ARState.currentNotePage, totalPages: ARState.totalNotePages });

    requestAnimationFrame(() => {
      clampPanelIntoViewport();
    });
  }

  /**
   * ==============================================================================
   * FASA 4C: MODUL KUIZ & PERMAINAN INTERAKTIF — CMS INTEGRATION & GAME LAUNCHER
   * ==============================================================================
   */

  /**
   * Load real published quizzes from ARSELNEL CMS (No synthetic dummy fallback)
   */
  async function loadQuizzesFromCMS() {
    let rawQuizzes = null;

    // 1. Query CMSAdapter (Supabase or official local CMS cache)
    try {
      if (window.CMSAdapter && typeof window.CMSAdapter.getQuizzes === 'function') {
        let published = await window.CMSAdapter.getQuizzes({ status: 'published' });
        if (!Array.isArray(published) || published.length === 0) {
          published = await window.CMSAdapter.getQuizzes();
        }
        if (Array.isArray(published) && published.length > 0) {
          const valid = published.filter(q => q.publicationStatus === 'published' || !q.publicationStatus);
          if (valid.length > 0) {
            rawQuizzes = valid;
          }
        }
      }
    } catch (err) {
      console.warn('[KotakAR] Ralat mendapatkan kuiz dari CMSAdapter:', err);
    }

    // 2. Fallback to localStorage official CMS storage cache if network failed
    if (!rawQuizzes || rawQuizzes.length === 0) {
      try {
        const cached = localStorage.getItem('arselnel_cms_quizzes');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            rawQuizzes = parsed.filter(q => q.publicationStatus === 'published' || !q.publicationStatus);
          }
        }
      } catch (_) { }
    }

    // 3. Fallback to demo quizzes storage cache if active
    if (!rawQuizzes || rawQuizzes.length === 0) {
      try {
        const demo = localStorage.getItem('arselnel_demo_quizzes');
        if (demo) {
          const parsedDemo = JSON.parse(demo);
          if (Array.isArray(parsedDemo) && parsedDemo.length > 0) {
            rawQuizzes = parsedDemo.filter(q => q.publicationStatus === 'published' || !q.publicationStatus);
          }
        }
      } catch (_) { }
    }

    if (Array.isArray(rawQuizzes) && rawQuizzes.length > 0) {
      ARState.quizzes = normalizeQuizzes(rawQuizzes);
      console.log('[KotakAR] Berjaya memuatkan kuiz CMS ARSELNEL:', ARState.quizzes.length);
    } else {
      // Clean empty state: Do NOT inject fake mockup questions!
      ARState.quizzes = [];
      console.warn('[KotakAR] Tiada kuiz diterbitkan ditemui dalam CMS ARSELNEL.');
    }

    loadGamesCatalog();
    return ARState.quizzes;
  }

  /**
   * Catalog of 5 original ARSELNEL interactive games (Matching hab_permainan)
   */
  function loadGamesCatalog() {
    ARState.games = [
      {
        id: 'labelkan_organel',
        title: 'Labelkan Organel',
        description: 'Tarik dan lepas nama organel pada gambar sel haiwan dan tumbuhan dengan betul.',
        topic: 'Struktur Sel',
        topicIcon: 'science',
        theme: 'emerald',
        difficulty: 'Sederhana',
        diffClass: 'amber',
        diffIcon: 'speed',
        points: '+150 Mata',
        duration: '3 minit',
        thumbnail: '../assets/game/game_label.svg',
        typeBadge: 'Interaktif',
        typeIcon: 'touch_app',
        route: '../games/labelkan-organel.html'
      },
      {
        id: 'maze_chase',
        title: 'Maze Chase: Misi Sel Haiwan & Tumbuhan',
        description: 'Terokai maze 2D, cari jawapan yang betul dan elakkan virus yang mengejar anda! Uji pengetahuan tentang sel haiwan dan sel tumbuhan melalui 10 cabaran interaktif.',
        topic: 'MAZE CHASE 2D',
        topicIcon: 'sports_esports',
        theme: 'indigo',
        difficulty: 'MENCABAR',
        diffClass: 'rose',
        diffIcon: 'bolt',
        points: '+1000 Mata',
        duration: '5 minit',
        thumbnail: '../assets/game/game_maze_chase.svg',
        thumbBoxClass: 'dark-thumb',
        typeBadge: 'Kejar Arked 2D',
        typeIcon: 'sports_esports',
        route: '../games/klasifikasi-sel.html'
      },
      {
        id: 'susun_organisasi',
        title: 'Susun Organisasi Kehidupan',
        description: 'Susun urutan organisasi kehidupan bermula dari sel, tisu, organ, sistem hingga organisma.',
        topic: 'Organisasi Sel',
        topicIcon: 'account_tree',
        theme: 'purple',
        difficulty: 'Sukar',
        diffClass: 'rose',
        diffIcon: 'speed',
        points: '+200 Mata',
        duration: '4 minit',
        thumbnail: '../assets/game/game_sequence.svg',
        typeBadge: 'Interaktif',
        typeIcon: 'touch_app',
        route: '../games/organisasi-kehidupan.html'
      },
      {
        id: 'kuiz_saintis_muda',
        title: 'Kuiz Saintis Muda',
        description: 'Jawab soalan objektif rawak tentang keseluruhan bab sel dalam masa terpantas.',
        topic: 'Kuiz Rawak',
        topicIcon: 'quiz',
        theme: 'amber',
        difficulty: 'Sederhana',
        diffClass: 'amber',
        diffIcon: 'speed',
        points: '+250 Mata',
        duration: '5 minit',
        thumbnail: '../assets/game/game_quiz.svg',
        typeBadge: 'Interaktif',
        typeIcon: 'touch_app',
        route: '../kuiz_interaktif/code.html'
      },
      {
        id: 'misi_makmal_sains',
        title: 'Misi Makmal Sains',
        subBadge: true,
        subBadgeText: 'Eksplorasi Baharu',
        subBadgeDesc: 'Operasi Kemas Makmal',
        description: 'Bantu cikgu mengemas makmal sains! Terokai makmal 2D, elakkan halangan, kumpulkan 10 peralatan dan jawab soalan tentang sel haiwan serta sel tumbuhan sebelum membuka pintu keluar.',
        topic: 'Pengembaraan Makmal 2D',
        topicIcon: 'science',
        theme: 'teal',
        difficulty: 'Mencabar',
        diffClass: 'rose',
        diffIcon: 'bolt',
        points: 'Sehingga +1000 Mata',
        duration: '10 Peralatan • 10 Soalan',
        thumbnail: '../assets/game/game_lab_mission.svg',
        typeBadge: 'Pengembaraan Penuh 2D Dalam Makmal',
        typeIcon: 'sports_esports',
        route: '../games/misi-makmal-sains.html'
      }
    ];
  }

  /**
   * Normalize quiz items for robust execution
   */
  function normalizeQuizzes(list) {
    if (!Array.isArray(list)) return [];
    return list.map((q, idx) => {
      let opts = [];
      if (Array.isArray(q.options)) {
        opts = q.options.map((opt, oIdx) => {
          if (typeof opt === 'string') {
            const letter = String.fromCharCode(65 + oIdx);
            return { label: letter, text: opt };
          } else if (opt && typeof opt === 'object') {
            return {
              label: opt.label || String.fromCharCode(65 + oIdx),
              text: opt.text || opt.title || ''
            };
          }
          return { label: String.fromCharCode(65 + oIdx), text: String(opt) };
        });
      }
      return {
        id: q.id || `quiz_${idx + 1}`,
        title: q.title || `Soalan ${idx + 1}`,
        topic: q.topic || 'Sains Tingkatan 1',
        type: q.type || 'mcq',
        question: q.question || '',
        options: opts,
        correctAnswer: (q.correctAnswer || q.correct_answer || 'A').toString().trim().toUpperCase(),
        points: Number(q.points) || 10,
        difficulty: q.difficulty || 'Sederhana',
        explanation: q.explanation || 'Jawapan telah disahkan mengikut silibus KSSM.',
        image: q.image || ''
      };
    });
  }

  /**
   * Render Quiz selection list in standard floating panel
   */
  /**
   * Helper to create a rich 5-game card element matching hab_permainan
   */
  function createGameCardElement(game) {
    const card = document.createElement('div');
    card.className = `arselnel-game-card theme-${game.theme || 'indigo'}`;
    card.tabIndex = 0;
    card.setAttribute('role', 'article');
    card.setAttribute('aria-label', `Permainan: ${game.title}`);

    card.innerHTML = `
      <div class="game-card-meta-top">
        <div class="game-meta-tags">
          <span class="tag-badge tag-${game.theme || 'indigo'}">
            <span class="material-symbols-outlined">${game.topicIcon || 'science'}</span>
            <span>${game.topic}</span>
          </span>
          <span class="tag-badge tag-diff diff-${game.diffClass || 'amber'}">
            <span class="material-symbols-outlined">${game.diffIcon || 'speed'}</span>
            <span>${game.difficulty}</span>
          </span>
        </div>
        <div class="game-rewards-chips">
          <span class="reward-chip pts-chip">
            <span class="material-symbols-outlined fill-star">stars</span>
            <span>${game.points}</span>
          </span>
          <span class="reward-chip time-chip">
            <span class="material-symbols-outlined">timer</span>
            <span>${game.duration}</span>
          </span>
        </div>
      </div>

      <div class="game-card-body-mid">
        <div class="game-text-content">
          ${game.subBadge ? `
            <div class="game-sub-badge">
              <span class="badge-pill">${game.subBadgeText || 'Eksplorasi Baharu'}</span>
              <span class="sub-text">${game.subBadgeDesc || 'Operasi Kemas Makmal'}</span>
            </div>
          ` : ''}
          <h4 class="game-title">${game.title}</h4>
          <p class="game-desc">${game.description}</p>
        </div>
        <div class="game-thumb-box ${game.thumbBoxClass || ''}">
          <img src="${game.thumbnail}" class="game-thumb-img" alt="${game.title}" loading="lazy" />
        </div>
      </div>

      <div class="game-card-action-bar">
        <span class="game-type-pill">
          <span class="material-symbols-outlined">${game.typeIcon || 'touch_app'}</span>
          <span>${game.typeBadge || 'Interaktif'}</span>
        </span>
        <button type="button" class="btn-launch-game btn-${game.theme || 'indigo'}" aria-label="Main sekarang: ${game.title}">
          <span>Main Sekarang</span>
          <span class="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>
    `;

    // Click handler for launch button
    const btn = card.querySelector('.btn-launch-game');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        launchInteractiveGame(game);
      });
    }

    // Clicking card itself also launches the game
    card.addEventListener('click', () => {
      launchInteractiveGame(game);
    });

    return card;
  }

  /**
   * Fasa 4C.3: Create Minimalist 5-Game Row Element
   * Crisp, high-contrast single row: [Number] + [Title] + [Play Icon]
   * Strips bloated tags, badges, points, duration, and SVG images for mobile clarity.
   */
  function createMinimalGameRowElement(game, index) {
    const row = document.createElement('div');
    const themeClass = `theme-${game.theme || 'indigo'}`;
    row.className = `minimal-game-row ${themeClass}`;
    row.setAttribute('data-game-id', game.id);
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');
    row.setAttribute('aria-label', `Main ${game.title}`);

    const num = (index + 1);
    row.innerHTML = `
      <div class="minimal-game-left">
        <span class="minimal-num-badge">${num}</span>
        <span class="minimal-game-title">${game.title}</span>
      </div>
      <button type="button" class="btn-minimal-play" aria-label="Main ${game.title}">
        <span>Main</span>
        <span class="material-symbols-outlined icon-play">play_arrow</span>
      </button>
    `;

    // Click handler on row or button initiates embedded gameplay
    const handleLaunch = (e) => {
      if (e) e.stopPropagation();
      startEmbeddedGame(game);
    };

    row.addEventListener('click', handleLaunch);
    const playBtn = row.querySelector('.btn-minimal-play');
    if (playBtn) playBtn.addEventListener('click', handleLaunch);

    // Keyboard accessibility (Enter/Space)
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleLaunch(e);
      }
    });

    return row;
  }

  /**
   * Render the 5 original ARSELNEL games in Floating AR Panel (Minimalist Rows)
   */
  function render5GamesCatalog() {
    // 🛡️ ISOLATION: If game is actively playing, never overwrite running game with catalog!
    if (GameSessionManager.isGameActive()) {
      console.log('[KotakAR] 🛡️ Permainan aktif, render5GamesCatalog ditangguhkan.');
      return;
    }
    if (!DOM.kuizCardsScroll) return;
    DOM.kuizCardsScroll.innerHTML = '';
    if (!ARState.games || ARState.games.length === 0) {
      loadGamesCatalog();
    }
    ARState.games.forEach((game, index) => {
      DOM.kuizCardsScroll.appendChild(createMinimalGameRowElement(game, index));
    });
  }

  /**
   * Render the 5 original ARSELNEL games in POV Panel (Minimalist Rows)
   */
  function renderPOV5GamesCatalog() {
    // 🛡️ ISOLATION: If game is actively playing, never overwrite running game with catalog!
    if (GameSessionManager.isGameActive()) {
      console.log('[KotakAR] 🛡️ Permainan aktif, renderPOV5GamesCatalog ditangguhkan.');
      return;
    }
    if (!DOM.povKuizCardsScroll) return;
    DOM.povKuizCardsScroll.innerHTML = '';
    if (!ARState.games || ARState.games.length === 0) {
      loadGamesCatalog();
    }
    ARState.games.forEach((game, index) => {
      DOM.povKuizCardsScroll.appendChild(createMinimalGameRowElement(game, index));
    });
  }

  /**
   * Fasa 4C.3 & 4C.4: Start Embedded AR Game
   * Runs the original game inside the Floating AR Panel without interrupting WebAR camera/tracking!
   * Enforces GameSessionManager state machine to prevent unwanted catalog resets.
   */
  function startEmbeddedGame(game) {
    if (!game || !game.route) return;
    console.log('[KotakAR] 🎮 Memulakan Embedded AR Game:', game.title, game.route);

    GameSessionManager.setSessionState(GameSessionManager.State.GAME_LOADING, {
      gameId: game.id,
      route: game.route,
      panelMode: (ARState.systemMode === SYSTEM_MODES.POV || ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) ? 'pov' : (ARState.isPinned ? 'pinned' : 'floating')
    });

    ARState.activeGame = game;
    if (window.ARSessionRecoveryManager) {
      window.ARSessionRecoveryManager.setState(window.ARSessionRecoveryManager.State.GAME_ACTIVE, { game: game.id });
    }

    const sep = game.route.includes('?') ? '&' : '?';
    const embeddedUrl = `${game.route}${sep}from=kotak_ar&embedded=true`;

    const isPOV = (ARState.systemMode === SYSTEM_MODES.POV ||
      ARState.systemMode === SYSTEM_MODES.POV_SETUP ||
      ARState.systemMode === SYSTEM_MODES.POV_LOCKED ||
      (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.isPanelVisible('kuiz')) ||
      (DOM.povPanelKuiz && !DOM.povPanelKuiz.classList.contains('hidden')));

    if (isPOV) {
      // Setup POV embedded game view
      if (DOM.povEmbeddedGameTitle) DOM.povEmbeddedGameTitle.textContent = game.title;
      if (DOM.povEmbeddedGameIcon) DOM.povEmbeddedGameIcon.textContent = game.typeIcon || 'sports_esports';
      if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.add('hidden');
      if (DOM.povEmbeddedGameView) DOM.povEmbeddedGameView.classList.remove('hidden');
      if (DOM.povEmbeddedGameLoading) DOM.povEmbeddedGameLoading.classList.remove('hidden');

      if (DOM.povEmbeddedGameIframe) {
        GameSessionManager.activeIframe = DOM.povEmbeddedGameIframe;
        DOM.povEmbeddedGameIframe.onload = () => {
          if (DOM.povEmbeddedGameIframe.src && !DOM.povEmbeddedGameIframe.src.includes('about:blank')) {
            if (DOM.povEmbeddedGameLoading) DOM.povEmbeddedGameLoading.classList.add('hidden');
            GameSessionManager.setSessionState(GameSessionManager.State.GAME_ACTIVE);
          }
        };
        DOM.povEmbeddedGameIframe.onerror = () => {
          GameSessionManager.setSessionState(GameSessionManager.State.ERROR);
          showToast('❌ Ralat memuatkan permainan.');
        };
        DOM.povEmbeddedGameIframe.src = embeddedUrl;
      }
    } else {
      // Setup Standard Floating embedded game view
      if (DOM.embeddedGameTitle) DOM.embeddedGameTitle.textContent = game.title;
      if (DOM.embeddedGameIcon) DOM.embeddedGameIcon.textContent = game.typeIcon || 'sports_esports';
      if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
      if (DOM.embeddedGameView) DOM.embeddedGameView.classList.remove('hidden');
      if (DOM.embeddedGameLoading) DOM.embeddedGameLoading.classList.remove('hidden');

      if (DOM.embeddedGameIframe) {
        GameSessionManager.activeIframe = DOM.embeddedGameIframe;
        DOM.embeddedGameIframe.onload = () => {
          if (DOM.embeddedGameIframe.src && !DOM.embeddedGameIframe.src.includes('about:blank')) {
            if (DOM.embeddedGameLoading) DOM.embeddedGameLoading.classList.add('hidden');
            GameSessionManager.setSessionState(GameSessionManager.State.GAME_ACTIVE);
          }
        };
        DOM.embeddedGameIframe.onerror = () => {
          GameSessionManager.setSessionState(GameSessionManager.State.ERROR);
          showToast('❌ Ralat memuatkan permainan.');
        };
        DOM.embeddedGameIframe.src = embeddedUrl;
      }
    }

    showToast(`🎮 Permainan "${game.title}" sedia!`, 2000);
  }

  /**
   * Fasa 4C.3 & 4C.4: Close Embedded Game and safely return to catalog
   * Discharges iframe memory, silences game audio, and restores selection list.
   */
  function closeEmbeddedGame() {
    console.log('[KotakAR] 🔙 Menutup Embedded AR Game dan kembali ke senarai permainan.');
    GameSessionManager.setSessionState(GameSessionManager.State.GAME_CLOSING);
    ARState.activeGame = null;

    // Reset iframe sources to immediately stop scripts, requestAnimationFrame, and audio contexts
    if (DOM.embeddedGameIframe) {
      DOM.embeddedGameIframe.onload = null;
      DOM.embeddedGameIframe.onerror = null;
      DOM.embeddedGameIframe.src = 'about:blank';
    }
    if (DOM.povEmbeddedGameIframe) {
      DOM.povEmbeddedGameIframe.onload = null;
      DOM.povEmbeddedGameIframe.onerror = null;
      DOM.povEmbeddedGameIframe.src = 'about:blank';
    }

    // Remove focus mode / maximized if active
    if (DOM.floatingCard) {
      DOM.floatingCard.classList.remove('is-focus-mode', 'is-maximized');
    }
    if (DOM.povCard) {
      DOM.povCard.classList.remove('is-focus-mode', 'is-maximized');
    }
    updateFocusButtonState(false);

    // Hide embedded game views
    if (DOM.embeddedGameView) DOM.embeddedGameView.classList.add('hidden');
    if (DOM.povEmbeddedGameView) DOM.povEmbeddedGameView.classList.add('hidden');

    // Restore games catalog selection list
    if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.remove('hidden');
    if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.remove('hidden');

    GameSessionManager.setSessionState(GameSessionManager.State.CATALOG_ACTIVE, { gameId: null, route: null, iframe: null });

    if (window.ARSessionRecoveryManager) {
      window.ARSessionRecoveryManager.setState(window.ARSessionRecoveryManager.State.MARKER_ACTIVE);
    }
  }

  /**
   * Fasa 4C.4: Double-Tap & Button Panel Maximize (Safe Responsive Scaling)
   */
  function toggleMaximizePanel() {
    const isPOV = (ARState.systemMode === SYSTEM_MODES.POV ||
      ARState.systemMode === SYSTEM_MODES.POV_SETUP ||
      ARState.systemMode === SYSTEM_MODES.POV_LOCKED ||
      (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.isPanelVisible('kuiz')) ||
      (DOM.povPanelKuiz && !DOM.povPanelKuiz.classList.contains('hidden')));
    const targetCard = isPOV ? DOM.povCard : DOM.floatingCard;
    if (!targetCard) return;

    const isMaximized = targetCard.classList.contains('is-maximized');
    const safeBounds = getSafeAreaBounds();
    const maxW = Math.max(320, window.innerWidth - (safeBounds.leftSafe + safeBounds.rightSafe));
    const maxH = Math.max(360, window.innerHeight - (safeBounds.topSafe + safeBounds.botSafe));

    const wrapper = isPOV ? DOM.povEmbeddedIframeWrapper : DOM.embeddedIframeWrapper;

    if (!isMaximized) {
      const curRect = targetCard.getBoundingClientRect();
      targetCard._preMaxW = curRect.width;
      targetCard._preMaxH = curRect.height;

      targetCard.classList.add('is-maximized', 'is-focus-mode', 'is-custom-resized');
      targetCard.style.width = `${maxW}px`;
      targetCard.style.height = `${maxH}px`;
      targetCard.style.maxHeight = `${maxH}px`;

      if (wrapper) {
        const headerH = DOM.panelHeader ? DOM.panelHeader.offsetHeight : 54;
        const footerH = DOM.panelFooter ? DOM.panelFooter.offsetHeight : 54;
        wrapper.style.height = `${Math.max(280, maxH - headerH - footerH - 64)}px`;
      }
      updateFocusButtonState(true);
      showToast('🔍 Panel dibesarkan ke saiz maksimum', 1500);
    } else {
      targetCard.classList.remove('is-maximized', 'is-focus-mode');
      const prevW = targetCard._preMaxW || (window.innerWidth >= 768 ? 680 : 420);
      const prevH = targetCard._preMaxH || 540;

      targetCard.style.width = `${prevW}px`;
      targetCard.style.height = `${prevH}px`;
      if (wrapper) {
        wrapper.style.height = '';
      }
      updateFocusButtonState(false);
      showToast('Paparan asal dipulihkan', 1500);
    }
    clampPanelIntoViewport();
  }

  /**
   * Fasa 4C.3 & 4C.4: Toggle Game Focus Mode (Expanded Viewport for Gameplay)
   */
  function toggleGameFocusMode() {
    toggleMaximizePanel();
  }

  function updateFocusButtonState(isFocus) {
    if (DOM.gameFocusIcon) DOM.gameFocusIcon.textContent = isFocus ? 'close_fullscreen' : 'open_in_full';
    if (DOM.gameFocusText) DOM.gameFocusText.textContent = isFocus ? 'Kecil' : 'Fokus';
    if (DOM.povGameFocusIcon) DOM.povGameFocusIcon.textContent = isFocus ? 'close_fullscreen' : 'open_in_full';
    if (DOM.povGameFocusText) DOM.povGameFocusText.textContent = isFocus ? 'Kecil' : 'Fokus';
  }

  /**
   * Alias for backward compatibility with existing lifecycle callers
   */
  function renderQuizSelectionList() {
    render5GamesCatalog();
  }

  /**
   * Alias for backward compatibility with existing POV callers
   */
  function renderPOVQuizCardsList() {
    renderPOV5GamesCatalog();
  }

  /**
   * Tab switcher retained for compatibility
   */
  function switchQuizTab(tabName) {
    render5GamesCatalog();
    renderPOV5GamesCatalog();
  }

  /**
   * Launch an existing ARSELNEL interactive game safely:
   * - Saves return state into sessionStorage
   * - Stops camera streams and gyro listeners (power & battery conservation)
   * - Navigates directly with from=kotak_ar query parameter
   */
  function launchInteractiveGame(game) {
    if (!game || !game.route) return;
    console.log('[KotakAR] 🎮 Melancarkan Permainan Asal ARSELNEL:', game.title, game.route);

    showToast(`🎮 Membuka "${game.title}"... Sila tunggu.`);

    // 1. Save return session flags
    try {
      sessionStorage.setItem('arselnel_return_to_ar', 'true');
      sessionStorage.setItem('arselnel_last_module', 'kuiz');
      sessionStorage.setItem('arselnel_last_game_id', game.id);
    } catch (e) {
      console.warn('[KotakAR] sessionStorage error:', e);
    }

    // 2. Battery & resource saving: cleanly release camera hardware and stream tracks
    try {
      if (ARState.cameraStream) {
        ARState.cameraStream.getTracks().forEach(track => {
          try { track.stop(); } catch (err) { }
        });
        ARState.cameraStream = null;
      }
      if (ARState.cameraVideo) {
        ARState.cameraVideo.srcObject = null;
      }
    } catch (e) {
      console.warn('[KotakAR] Camera cleanup error:', e);
    }

    // 3. Remove orientation listeners
    if (ARState.pov && ARState.pov.orientationHandler) {
      try {
        window.removeEventListener('deviceorientation', ARState.pov.orientationHandler);
      } catch (e) { }
    }

    // 4. Navigate directly
    const sep = game.route.includes('?') ? '&' : '?';
    const targetUrl = `${game.route}${sep}from=kotak_ar`;
    setTimeout(() => {
      window.location.href = targetUrl;
    }, 120);
  }

  /**
   * Select a quiz and start the interactive runner session
   */
  function selectQuiz(quiz, qIdx = 0) {
    if (!quiz) return;
    ARState.activeQuiz = quiz;
    if (quiz.questions && Array.isArray(quiz.questions) && quiz.questions.length > 0) {
      ARState.quizzes = quiz.questions;
    }

    // Reset quiz session state
    ARState.quizState = {
      currentQuestionIndex: Math.max(0, qIdx),
      score: 0,
      totalQuestions: (ARState.quizzes && ARState.quizzes.length > 0) ? ARState.quizzes.length : 1,
      userAnswers: [],
      isAnswered: false,
      isCompleted: false,
      startTime: Date.now()
    };

    // Toggle views
    if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
    if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');
    if (DOM.activeKuizView) DOM.activeKuizView.classList.remove('hidden');

    if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.add('hidden');
    if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
    if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.remove('hidden');

    renderCurrentQuizQuestion();
    syncPOVQuizContent();

    showToast(`Kuiz dimulakan: ${quiz.title}`);
  }

  /**
   * Render the current question in the active quiz session
   */
  function renderCurrentQuizQuestion() {
    const questions = ARState.quizzes || [];
    const idx = ARState.quizState.currentQuestionIndex;
    const currentQ = questions[idx] || ARState.activeQuiz;
    if (!currentQ) return;

    const total = ARState.quizState.totalQuestions;
    const progressPct = Math.round(((idx + 1) / total) * 100);

    // Update standard DOM
    if (DOM.kuizQuestionCounter) DOM.kuizQuestionCounter.textContent = `Soalan ${idx + 1} / ${total}`;
    if (DOM.kuizTopicBadge) DOM.kuizTopicBadge.textContent = currentQ.topic || 'Sains Tingkatan 1';
    if (DOM.kuizLiveScoreText) DOM.kuizLiveScoreText.textContent = `${ARState.quizState.score} Mata`;
    if (DOM.kuizProgressBar) DOM.kuizProgressBar.style.width = `${progressPct}%`;
    if (DOM.kuizQuestionTitle) DOM.kuizQuestionTitle.textContent = currentQ.title || `Soalan ${idx + 1}`;
    if (DOM.kuizQuestionText) DOM.kuizQuestionText.textContent = currentQ.question || '';

    // Handle image
    if (DOM.kuizImgContainer && DOM.kuizQuestionImg) {
      if (currentQ.image && !currentQ.image.includes('topic2.svg')) {
        DOM.kuizQuestionImg.src = currentQ.image;
        DOM.kuizImgContainer.classList.remove('hidden');
      } else {
        DOM.kuizImgContainer.classList.add('hidden');
      }
    }

    // Populate options
    if (DOM.kuizOptionsGrid) {
      DOM.kuizOptionsGrid.innerHTML = '';
      (currentQ.options || []).forEach((opt, oIdx) => {
        const optLabel = (typeof opt === 'object' && opt.label) ? opt.label : String.fromCharCode(65 + oIdx);
        const optText = (typeof opt === 'object' && opt.text) ? opt.text : String(opt);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-kuiz-option';
        btn.innerHTML = `
          <span class="opt-badge">${optLabel}</span>
          <span class="opt-text">${optText}</span>
        `;
        // Stop propagation so iPad dragging doesn't intercept option selection
        btn.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          submitQuizAnswer(idx, optLabel);
        });
        DOM.kuizOptionsGrid.appendChild(btn);
      });
    }

    // Hide feedback card
    if (DOM.kuizFeedbackCard) DOM.kuizFeedbackCard.classList.add('hidden');

    // Auto-clamp panel
    requestAnimationFrame(() => clampPanelIntoViewport());
  }

  /**
   * Synchronize active question state into POV panel
   */
  function syncPOVQuizContent() {
    const questions = ARState.quizzes || [];
    const idx = ARState.quizState.currentQuestionIndex;
    const currentQ = questions[idx] || ARState.activeQuiz;
    if (!currentQ) return;

    const total = ARState.quizState.totalQuestions;
    const progressPct = Math.round(((idx + 1) / total) * 100);

    if (DOM.povKuizQuestionCounter) DOM.povKuizQuestionCounter.textContent = `Soalan ${idx + 1} / ${total}`;
    if (DOM.povKuizTopicBadge) DOM.povKuizTopicBadge.textContent = currentQ.topic || 'Sains Tingkatan 1';
    if (DOM.povKuizLiveScoreText) DOM.povKuizLiveScoreText.textContent = `${ARState.quizState.score} Mata`;
    if (DOM.povKuizProgressBar) DOM.povKuizProgressBar.style.width = `${progressPct}%`;
    if (DOM.povKuizQuestionTitle) DOM.povKuizQuestionTitle.textContent = currentQ.title || `Soalan ${idx + 1}`;
    if (DOM.povKuizQuestionText) DOM.povKuizQuestionText.textContent = currentQ.question || '';

    if (DOM.povKuizImgContainer && DOM.povKuizQuestionImg) {
      if (currentQ.image && !currentQ.image.includes('topic2.svg')) {
        DOM.povKuizQuestionImg.src = currentQ.image;
        DOM.povKuizImgContainer.classList.remove('hidden');
      } else {
        DOM.povKuizImgContainer.classList.add('hidden');
      }
    }

    if (DOM.povKuizOptionsGrid) {
      DOM.povKuizOptionsGrid.innerHTML = '';
      (currentQ.options || []).forEach((opt, oIdx) => {
        const optLabel = (typeof opt === 'object' && opt.label) ? opt.label : String.fromCharCode(65 + oIdx);
        const optText = (typeof opt === 'object' && opt.text) ? opt.text : String(opt);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-kuiz-option';
        btn.innerHTML = `
          <span class="opt-badge">${optLabel}</span>
          <span class="opt-text">${optText}</span>
        `;
        btn.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          submitQuizAnswer(idx, optLabel);
        });
        DOM.povKuizOptionsGrid.appendChild(btn);
      });
    }

    if (DOM.povKuizFeedbackCard) DOM.povKuizFeedbackCard.classList.add('hidden');
  }

  /**
   * Submit an answer for the current question
   */
  function submitQuizAnswer(qIdx, chosenLabel) {
    if (ARState.quizState.isAnswered) return;
    ARState.quizState.isAnswered = true;

    const questions = ARState.quizzes || [];
    const idx = (typeof qIdx === 'number') ? qIdx : (ARState.quizState.currentQuestionIndex || 0);
    const currentQ = questions[idx] || ARState.activeQuiz;
    if (!currentQ) return;

    let selected = chosenLabel;
    if (selected === undefined || selected === null) {
      if (typeof qIdx === 'string') {
        selected = qIdx;
      } else if (typeof qIdx === 'number') {
        selected = String.fromCharCode(65 + qIdx);
      } else {
        selected = 'A';
      }
    }

    const correctLabel = (currentQ.correctAnswer || (typeof currentQ.correct === 'number' ? String.fromCharCode(65 + currentQ.correct) : 'A')).toUpperCase();
    const isCorrect = (String(selected).toUpperCase() === correctLabel);
    const earnedPoints = isCorrect ? (currentQ.points || 10) : 0;

    ARState.quizState.score += earnedPoints;
    ARState.quizState.userAnswers.push({
      questionIndex: idx,
      questionId: currentQ.id,
      selected: selected,
      correct: correctLabel,
      isCorrect: isCorrect,
      points: earnedPoints
    });

    // Update live score in headers
    if (DOM.kuizLiveScoreText) DOM.kuizLiveScoreText.textContent = `${ARState.quizState.score} Mata`;
    if (DOM.povKuizLiveScoreText) DOM.povKuizLiveScoreText.textContent = `${ARState.quizState.score} Mata`;

    // Highlight options in standard panel
    if (DOM.kuizOptionsGrid) {
      const btns = DOM.kuizOptionsGrid.querySelectorAll('.btn-kuiz-option');
      btns.forEach(btn => {
        btn.classList.add('is-disabled');
        const badge = btn.querySelector('.opt-badge');
        const label = badge ? badge.textContent.trim().toUpperCase() : '';
        if (label === chosenLabel) {
          btn.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
        } else if (label === correctLabel && !isCorrect) {
          btn.classList.add('is-correct');
        }
      });
    }

    // Highlight options in POV panel
    if (DOM.povKuizOptionsGrid) {
      const pBtns = DOM.povKuizOptionsGrid.querySelectorAll('.btn-kuiz-option');
      pBtns.forEach(btn => {
        btn.classList.add('is-disabled');
        const badge = btn.querySelector('.opt-badge');
        const label = badge ? badge.textContent.trim().toUpperCase() : '';
        if (label === chosenLabel) {
          btn.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
        } else if (label === correctLabel && !isCorrect) {
          btn.classList.add('is-correct');
        }
      });
    }

    // Setup feedback message
    const isLastQuestion = (qIdx >= ARState.quizState.totalQuestions - 1);
    const nextBtnText = isLastQuestion ? 'Lihat Keputusan 🏆' : 'Soalan Seterusnya →';

    // Standard Feedback Card
    if (DOM.kuizFeedbackCard) {
      DOM.kuizFeedbackCard.className = `kuiz-feedback-card ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`;
      if (DOM.feedbackIcon) DOM.feedbackIcon.textContent = isCorrect ? 'check_circle' : 'cancel';
      if (DOM.feedbackTitle) DOM.feedbackTitle.textContent = isCorrect ? 'Tepat Sekali! 🎉 (+10 Mata)' : 'Kurang Tepat ❌';
      if (DOM.feedbackExplanation) DOM.feedbackExplanation.textContent = currentQ.explanation || 'Jawapan telah disahkan mengikut silibus KSSM.';
      if (DOM.btnKuizNextText) DOM.btnKuizNextText.textContent = nextBtnText;
      DOM.kuizFeedbackCard.classList.remove('hidden');
    }

    // POV Feedback Card
    if (DOM.povKuizFeedbackCard) {
      DOM.povKuizFeedbackCard.className = `kuiz-feedback-card ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`;
      if (DOM.povFeedbackIcon) DOM.povFeedbackIcon.textContent = isCorrect ? 'check_circle' : 'cancel';
      if (DOM.povFeedbackTitle) DOM.povFeedbackTitle.textContent = isCorrect ? 'Tepat Sekali! 🎉 (+10 Mata)' : 'Kurang Tepat ❌';
      if (DOM.povFeedbackExplanation) DOM.povFeedbackExplanation.textContent = currentQ.explanation || 'Jawapan telah disahkan mengikut silibus KSSM.';
      if (DOM.povBtnKuizNextText) DOM.povBtnKuizNextText.textContent = nextBtnText;
      DOM.povKuizFeedbackCard.classList.remove('hidden');
    }

    requestAnimationFrame(() => clampPanelIntoViewport());
  }

  /**
   * Advance to next question or finalize quiz
   */
  function nextQuizQuestion() {
    const nextIdx = ARState.quizState.currentQuestionIndex + 1;
    if (nextIdx < ARState.quizState.totalQuestions) {
      ARState.quizState.currentQuestionIndex = nextIdx;
      ARState.quizState.isAnswered = false;
      renderCurrentQuizQuestion();
      syncPOVQuizContent();
    } else {
      finishActiveQuiz();
    }
  }

  /**
   * Finalize quiz, calculate score, record attempt, and display result card
   */
  async function finishActiveQuiz() {
    ARState.quizState.isCompleted = true;
    const totalQ = ARState.quizState.totalQuestions;
    const questions = ARState.quizzes || [];
    const totalPoints = questions.reduce((sum, q) => sum + (Number(q.points) || 10), 0) || (totalQ * 10);
    const finalScore = ARState.quizState.score;
    const percentage = Math.min(100, Math.round((finalScore / totalPoints) * 100));

    const correctCount = ARState.quizState.userAnswers.filter(a => a.isCorrect).length;
    const wrongCount = totalQ - correctCount;

    let headline = 'Tahniah! Kuiz Selesai! 🎉';
    let feedback = 'Hebat! Anda telah menguasai konsep ini dengan sangat cemerlang!';
    if (percentage < 60) {
      headline = 'Usaha Yang Baik! 💪';
      feedback = 'Ulang kaji semula nota berkaitan untuk memperkukuh pemahaman anda.';
    } else if (percentage < 80) {
      headline = 'Syabas! Pencapaian Baik! ⭐';
      feedback = 'Anda memahami sebahagian besar fakta sains sel ini dengan baik.';
    }

    // Update standard results DOM
    if (DOM.resultHeadline) DOM.resultHeadline.textContent = headline;
    if (DOM.resultScorePercent) DOM.resultScorePercent.textContent = `${percentage}%`;
    if (DOM.resultScorePoints) DOM.resultScorePoints.textContent = `${finalScore} / ${totalPoints} Mata`;
    if (DOM.resultFeedbackDesc) DOM.resultFeedbackDesc.textContent = feedback;
    if (DOM.resultStatCorrect) DOM.resultStatCorrect.textContent = `${correctCount} Betul`;
    if (DOM.resultStatWrong) DOM.resultStatWrong.textContent = `${wrongCount} Salah`;

    // Update POV results DOM
    if (DOM.povResultHeadline) DOM.povResultHeadline.textContent = headline;
    if (DOM.povResultScorePercent) DOM.povResultScorePercent.textContent = `${percentage}%`;
    if (DOM.povResultScorePoints) DOM.povResultScorePoints.textContent = `${finalScore} / ${totalPoints} Mata`;
    if (DOM.povResultFeedbackDesc) DOM.povResultFeedbackDesc.textContent = feedback;
    if (DOM.povResultStatCorrect) DOM.povResultStatCorrect.textContent = `${correctCount} Betul`;
    if (DOM.povResultStatWrong) DOM.povResultStatWrong.textContent = `${wrongCount} Salah`;

    // Switch view to results card
    if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
    if (DOM.kuizResultView) DOM.kuizResultView.classList.remove('hidden');

    if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
    if (DOM.povKuizResultView) DOM.povKuizResultView.classList.remove('hidden');

    // Save attempt via ARSupabase without schema modification (with double-submission protection)
    if (!ARState._isSavingQuizAttempt) {
      ARState._isSavingQuizAttempt = true;
      const attemptRecord = {
        quizId: (ARState.activeQuiz && ARState.activeQuiz.id) || 'kotak_ar_kuiz_sel',
        score: percentage,
        correct: correctCount,
        total: totalQ,
        durationSeconds: Math.round((Date.now() - ARState.quizState.startTime) / 1000),
        answers: ARState.quizState.userAnswers,
        completedAt: new Date().toISOString()
      };

      try {
        if (window.ARSupabase && typeof window.ARSupabase.saveQuizAttempt === 'function') {
          await window.ARSupabase.saveQuizAttempt(attemptRecord);
          console.log('[KotakAR] Percubaan kuiz berjaya disimpan ke cache/Supabase:', attemptRecord);
        } else {
          // Direct fallback to standard arselnel_quiz_submissions localStorage key
          try {
            const subs = JSON.parse(localStorage.getItem('arselnel_quiz_submissions') || '[]');
            subs.push(attemptRecord);
            localStorage.setItem('arselnel_quiz_submissions', JSON.stringify(subs));
          } catch (_) { }
        }
      } catch (err) {
        console.warn('[KotakAR] Ralat menyimpan percubaan kuiz:', err);
      } finally {
        ARState._isSavingQuizAttempt = false;
      }
    }

    showToast(`🏆 Kuiz Selesai! Skor anda: ${percentage}% (${finalScore} mata)`);
    requestAnimationFrame(() => clampPanelIntoViewport());
  }

  /**
   * Retry current active quiz
   */
  function retryActiveQuiz() {
    selectQuiz(ARState.activeQuiz, 0);
  }

  /**
   * Stop video playback sound and release media player
   */

  /**
   * ==============================================================================
   * FASA 4E-B.2: VIDEO & NOTA INDEPENDENT LIFECYCLE MANAGEMENT
   * Membezakan: pauseVideo, resumeVideo, hideVideoPanel, showVideoPanel, destroyVideoSession
   * Membezakan: hideNotaPanel, showNotaPanel, destroyNotaSession
   * Prinsip Utama: Menukar modul tidak sama dengan memusnahkan sesi video/nota!
   * ==============================================================================
   */

  function sendYouTubeCommand(iframe, func, args = '') {
    if (!iframe || !iframe.contentWindow) return;
    try {
      const payload = JSON.stringify({
        event: 'command',
        func: func,
        args: args ? [args] : ''
      });
      iframe.contentWindow.postMessage(payload, '*');
    } catch (e) {
      console.warn('[VideoLifecycle] Failed to postMessage to iframe:', e);
    }
  }

  function pauseHtml5Video(videoEl) {
    if (videoEl && typeof videoEl.pause === 'function' && !videoEl.paused) {
      videoEl.pause();
    }
  }

  function resumeHtml5Video(videoEl) {
    if (videoEl && typeof videoEl.play === 'function' && videoEl.paused) {
      videoEl.play().catch(err => {
        console.warn('[VideoLifecycle] Autoplay on resume restricted by browser policy:', err);
      });
    }
  }

  function pauseVideo() {
    console.log('[VideoLifecycle] ⏸️ Menjeda video sambil mengekalkan sesi DOM & iframe...');
    // 1. POV Player Frame
    if (DOM.povPlayerFrame) {
      const povVideo = DOM.povPlayerFrame.querySelector('video');
      if (povVideo) pauseHtml5Video(povVideo);
      const povIframe = DOM.povPlayerFrame.querySelector('iframe');
      if (povIframe) sendYouTubeCommand(povIframe, 'pauseVideo');
    }
    // 2. Floating Player Frame
    if (DOM.playerFrame) {
      const floatVideo = DOM.playerFrame.querySelector('video');
      if (floatVideo) pauseHtml5Video(floatVideo);
      const floatIframe = DOM.playerFrame.querySelector('iframe');
      if (floatIframe) sendYouTubeCommand(floatIframe, 'pauseVideo');
    }
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPlaybackState('video', 'paused');
    }
  }

  function resumeVideo() {
    console.log('[VideoLifecycle] ▶️ Menyambung semula video pada sesi sedia ada...');
    if (DOM.povPlayerFrame) {
      const povVideo = DOM.povPlayerFrame.querySelector('video');
      if (povVideo) resumeHtml5Video(povVideo);
      const povIframe = DOM.povPlayerFrame.querySelector('iframe');
      if (povIframe) sendYouTubeCommand(povIframe, 'playVideo');
    }
    if (DOM.playerFrame) {
      const floatVideo = DOM.playerFrame.querySelector('video');
      if (floatVideo) resumeHtml5Video(floatVideo);
      const floatIframe = DOM.playerFrame.querySelector('iframe');
      if (floatIframe) sendYouTubeCommand(floatIframe, 'playVideo');
    }
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPlaybackState('video', 'playing');
    }
  }

  function hideVideoPanel() {
    pauseVideo();
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('video', false);
    }
    if (DOM.povPanelVideo) {
      DOM.povPanelVideo.classList.remove('is-visible');
      DOM.povPanelVideo.classList.add('hidden');
    }
  }

  function showVideoPanel() {
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('video', true);
    }
    if (DOM.povPanelVideo) {
      DOM.povPanelVideo.classList.remove('hidden');
      DOM.povPanelVideo.classList.add('is-visible');
      DOM.povPanelVideo.style.opacity = '1';
      DOM.povPanelVideo.style.visibility = 'visible';
      DOM.povPanelVideo.style.pointerEvents = 'auto';
    }
    if (ARState.activeVideo) {
      if (DOM.activePlayerView) DOM.activePlayerView.classList.add('is-active');
      if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
      syncPOVVideoPlayer(ARState.activeVideo);
    }
  }

  function destroyVideoSession() {
    console.log('[VideoLifecycle] 🛑 Memusnahkan sesi video secara eksplisit atas arahan pengguna...');
    pauseVideo();
    if (DOM.playerFrame) DOM.playerFrame.innerHTML = '';
    if (DOM.povPlayerFrame) DOM.povPlayerFrame.innerHTML = '';
    ARState.activeVideo = null;
    if (ARState.pov) {
      ARState.pov.loadedVideoId = null;
      ARState.pov.isAnchored = false;
    }
    ARState.isPinned = false;

    if (typeof SpatialPanelManager !== 'undefined') {
      const p = SpatialPanelManager.getPanel('video');
      if (p) {
        p.isLoaded = false;
        p.playbackState = 'destroyed';
        p.isVisible = false;
        p.isLocked = false;
        p.placementMode = 'MARKER_MODE';
        p.referenceQuaternion = null;
        p.anchorWorldVector = null;
      }
      SpatialPanelManager.setPanelVisibility('video', false);
      SpatialPanelManager.syncPanelControlUI('video');
    }
    if (DOM.povPanelVideo) {
      DOM.povPanelVideo.classList.add('hidden');
      DOM.povPanelVideo.classList.remove('is-visible', 'is-centered');
      DOM.povPanelVideo.style.opacity = '0';
      DOM.povPanelVideo.style.visibility = 'hidden';
      DOM.povPanelVideo.style.pointerEvents = 'none';
    }
    if (DOM.floatingAnchor) {
      DOM.floatingAnchor.classList.remove('is-visible');
    }
    if (DOM.floatingCard) {
      DOM.floatingCard.classList.remove('is-pinned');
    }
    if (DOM.pinnedToolbar) DOM.pinnedToolbar.classList.add('hidden');
    if (DOM.cardDragBar) DOM.cardDragBar.classList.add('hidden');
    if (DOM.btnPlaceVideo) DOM.btnPlaceVideo.classList.remove('hidden');
    if (DOM.btnLockVideo) DOM.btnLockVideo.classList.add('hidden');
    if (DOM.povBtnAnchor) {
      DOM.povBtnAnchor.classList.remove('is-locked');
      if (DOM.povAnchorIcon) DOM.povAnchorIcon.textContent = 'my_location';
      if (DOM.povAnchorText) DOM.povAnchorText.textContent = 'Letak di Arah Ini';
    }

    // Cooldown 600ms supaya marker video tidak mencetuskan scan serta-merta semasa penutupan manual
    ARState.markerCooldown = ARState.markerCooldown || {};
    ARState.markerCooldown['video'] = Date.now() + 600;

    if (typeof handlePanelClosed === 'function') {
      handlePanelClosed('video');
    }
  }

  function hideNotaPanel() {
    if (DOM.povNotaScrollableBody) {
      ARState.povNotaSavedScrollTop = DOM.povNotaScrollableBody.scrollTop;
    }
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('nota', false);
      SpatialPanelManager.savePanelScroll('nota', ARState.povNotaSavedScrollTop || 0);
    }
    if (DOM.povPanelNota) {
      DOM.povPanelNota.classList.remove('is-visible');
      DOM.povPanelNota.classList.add('hidden');
    }
  }

  function showNotaPanel() {
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('nota', true);
    }
    if (DOM.povPanelNota) {
      DOM.povPanelNota.classList.remove('hidden');
      DOM.povPanelNota.classList.add('is-visible');
      DOM.povPanelNota.style.opacity = '1';
      DOM.povPanelNota.style.visibility = 'visible';
      DOM.povPanelNota.style.pointerEvents = 'auto';
    }
    // Only load from CMS/seed if no note was ever chosen
    if (!ARState.activeNote) {
      if (ARState.notes && ARState.notes.length > 0) {
        selectNote(ARState.notes[0]);
      }
    } else {
      // Note already loaded! Maintain content, page, and scroll without destroying DOM
      if (DOM.activeNotaView) DOM.activeNotaView.classList.remove('hidden');
      if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
      if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
      if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
      if (DOM.povNotaScrollableBody && ARState.povNotaSavedScrollTop !== undefined) {
        DOM.povNotaScrollableBody.scrollTop = ARState.povNotaSavedScrollTop;
      }
    }
  }

  function destroyNotaSession() {
    console.log('[NotaLifecycle] 🛑 Memusnahkan sesi nota secara eksplisit atas arahan pengguna...');
    ARState.activeNote = null;
    if (typeof SpatialPanelManager !== 'undefined') {
      const p = SpatialPanelManager.getPanel('nota');
      if (p) {
        p.isLoaded = false;
        p.isVisible = false;
        p.isLocked = false;
        p.placementMode = 'MARKER_MODE';
        p.referenceQuaternion = null;
        p.anchorWorldVector = null;
      }
      SpatialPanelManager.setPanelVisibility('nota', false);
      SpatialPanelManager.syncPanelControlUI('nota');
    }
    if (DOM.povPanelNota) {
      DOM.povPanelNota.classList.add('hidden');
      DOM.povPanelNota.classList.remove('is-visible', 'is-centered');
      DOM.povPanelNota.style.opacity = '0';
      DOM.povPanelNota.style.visibility = 'hidden';
      DOM.povPanelNota.style.pointerEvents = 'none';
    }
    if (DOM.floatingAnchor && ARState.activeModule === 'nota' && ARState.activePanels.size <= 1) {
      DOM.floatingAnchor.classList.remove('is-visible');
    }
    if (DOM.povNotaBtnAnchor) {
      DOM.povNotaBtnAnchor.classList.remove('is-locked');
      if (DOM.povNotaAnchorIcon) DOM.povNotaAnchorIcon.textContent = 'my_location';
      if (DOM.povNotaAnchorText) DOM.povNotaAnchorText.textContent = 'Letak di Arah Ini';
    }

    // Cooldown 600ms supaya marker nota tidak mencetuskan scan serta-merta semasa penutupan manual
    ARState.markerCooldown = ARState.markerCooldown || {};
    ARState.markerCooldown['nota'] = Date.now() + 600;

    if (typeof handlePanelClosed === 'function') {
      handlePanelClosed('nota');
    }
  }

  // Fasa 4E-C.2: Kuiz Independent Lifecycle
  function hideKuizPanel() {
    if (DOM.povKuizScrollableBody) {
      ARState.povKuizSavedScrollTop = DOM.povKuizScrollableBody.scrollTop;
    }
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('kuiz', false);
      SpatialPanelManager.savePanelScroll('kuiz', ARState.povKuizSavedScrollTop || 0);
    }
    if (DOM.povPanelKuiz) {
      DOM.povPanelKuiz.classList.remove('is-visible');
      DOM.povPanelKuiz.classList.add('hidden');
    }
  }

  function showKuizPanel() {
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('kuiz', true);
    }
    if (DOM.povPanelKuiz) {
      DOM.povPanelKuiz.classList.remove('hidden');
      DOM.povPanelKuiz.classList.add('is-visible');
      DOM.povPanelKuiz.style.opacity = '1';
      DOM.povPanelKuiz.style.visibility = 'visible';
      DOM.povPanelKuiz.style.pointerEvents = 'auto';
    }
    if (!ARState.games || ARState.games.length === 0) {
      loadGamesCatalog();
    }
    if (!GameSessionManager.isGameActive() && !ARState.activeQuiz) {
      renderPOV5GamesCatalog();
      if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.remove('hidden');
    }
  }

  function destroyKuizSession() {
    console.log('[KuizLifecycle] 🛑 Memusnahkan sesi kuiz secara eksplisit atas arahan pengguna...');
    closeEmbeddedGame();
    ARState.activeQuiz = null;
    if (typeof SpatialPanelManager !== 'undefined') {
      const p = SpatialPanelManager.getPanel('kuiz');
      if (p) {
        p.isLoaded = false;
        p.isVisible = false;
        p.isLocked = false;
        p.placementMode = 'MARKER_MODE';
        p.referenceQuaternion = null;
        p.anchorWorldVector = null;
      }
      SpatialPanelManager.setPanelVisibility('kuiz', false);
      SpatialPanelManager.syncPanelControlUI('kuiz');
    }
    if (DOM.povPanelKuiz) {
      DOM.povPanelKuiz.classList.add('hidden');
      DOM.povPanelKuiz.classList.remove('is-visible', 'is-centered');
      DOM.povPanelKuiz.style.opacity = '0';
      DOM.povPanelKuiz.style.visibility = 'hidden';
      DOM.povPanelKuiz.style.pointerEvents = 'none';
    }
    if (DOM.floatingAnchor && ARState.activeModule === 'kuiz' && ARState.activePanels.size <= 1) {
      DOM.floatingAnchor.classList.remove('is-visible');
    }
    if (DOM.povKuizBtnAnchor) {
      DOM.povKuizBtnAnchor.classList.remove('is-locked');
      if (DOM.povKuizAnchorIcon) DOM.povKuizAnchorIcon.textContent = 'my_location';
      if (DOM.povKuizAnchorText) DOM.povKuizAnchorText.textContent = 'Letak di Arah Ini';
    }

    // Cooldown 600ms supaya marker kuiz tidak mencetuskan scan serta-merta semasa penutupan manual
    ARState.markerCooldown = ARState.markerCooldown || {};
    ARState.markerCooldown['kuiz'] = Date.now() + 600;

    if (typeof handlePanelClosed === 'function') {
      handlePanelClosed('kuiz');
    }
  }

  // =========================================================================
  // FASA 4F: SELBOT AI INDEPENDENT LIFECYCLE & PERSISTENT AR CHAT CONTROLLER
  // =========================================================================

  function hideSelbotPanel() {
    if (DOM.selbotArChatFeed) {
      ARState.selbotSavedScrollTop = DOM.selbotArChatFeed.scrollTop;
    }
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('selbot', false);
      SpatialPanelManager.savePanelScroll('selbot', ARState.selbotSavedScrollTop || 0);
    }
    if (DOM.povPanelSelbot) {
      DOM.povPanelSelbot.classList.remove('is-visible');
      DOM.povPanelSelbot.classList.add('hidden');
    }
    if (DOM.selbotArView && ARState.activeModule !== 'selbot') {
      DOM.selbotArView.classList.add('hidden');
    }
  }

  function showSelbotPanel() {
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelVisibility('selbot', true);
    }
    if (DOM.povPanelSelbot) {
      DOM.povPanelSelbot.classList.remove('hidden');
      DOM.povPanelSelbot.classList.add('is-visible');
      DOM.povPanelSelbot.style.opacity = '1';
      DOM.povPanelSelbot.style.visibility = 'visible';
      DOM.povPanelSelbot.style.pointerEvents = 'auto';
    }
    if (DOM.selbotArView && ARState.activeModule === 'selbot') {
      DOM.selbotArView.classList.remove('hidden');
    }
    SelBotARController.init();
  }

  function destroySelbotSession() {
    console.log('[SelBotLifecycle] 🛑 Menutup panel SelBot AI (Sejarah perbualan dikekalkan dengan selamat)...');
    // PENTING (Fasa 6): JANGAN padam sejarah perbualan apabila panel ditutup!
    if (typeof SpatialPanelManager !== 'undefined') {
      const p = SpatialPanelManager.getPanel('selbot');
      if (p) {
        p.isVisible = false;
        p.isLocked = false;
        p.placementMode = 'MARKER_FOLLOW';
        p.referenceQuaternion = null;
        p.anchorWorldVector = null;
      }
      SpatialPanelManager.setPanelVisibility('selbot', false);
      SpatialPanelManager.syncPanelControlUI('selbot');
    }
    if (DOM.povPanelSelbot) {
      DOM.povPanelSelbot.classList.add('hidden');
      DOM.povPanelSelbot.classList.remove('is-visible', 'is-centered');
      DOM.povPanelSelbot.style.opacity = '0';
      DOM.povPanelSelbot.style.visibility = 'hidden';
      DOM.povPanelSelbot.style.pointerEvents = 'none';
    }
    if (DOM.floatingAnchor && ARState.activeModule === 'selbot' && ARState.activePanels.size <= 1) {
      DOM.floatingAnchor.classList.remove('is-visible');
    }
    if (DOM.povSelbotBtnAnchor) {
      DOM.povSelbotBtnAnchor.classList.remove('is-locked');
      if (DOM.povSelbotAnchorIcon) DOM.povSelbotAnchorIcon.textContent = 'my_location';
      if (DOM.povSelbotAnchorText) DOM.povSelbotAnchorText.textContent = 'Letak di Arah Ini';
    }

    ARState.markerCooldown = ARState.markerCooldown || {};
    ARState.markerCooldown['selbot'] = Date.now() + 600;

    if (typeof handlePanelClosed === 'function') {
      handlePanelClosed('selbot');
    }
  }

  const SelBotARController = {
    supabaseClient: null,
    listenersAttached: false,
    authSubscription: null,

    escapeHTML(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    formatReplyHTML(text) {
      let safe = this.escapeHTML(text);
      safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      safe = safe.replace(/\n/g, '<br/>');
      return safe;
    },

    async init() {
      this.attachListenersOnce();

      // Fasa 4F.1: If already initialized for an authenticated user and conversations exist, just re-render
      if (ARState.selbot.initialized && ARState.selbot.conversations.length > 0 && ARState.selbot.currentUserId && ARState.selbot.currentUserId !== 'guest') {
        this.renderMessagesToFeeds();
        this.renderConversationLists();
        return;
      }

      ARState.selbot.initialized = true;
      if (ARState.selbot.messages.length === 0) {
        this.resetToWelcomeUI();
      }

      this.checkBackendStatus();
      await this.initAuthAndHistory();
    },

    attachListenersOnce() {
      if (this.listenersAttached) return;
      this.listenersAttached = true;

      // Send buttons
      if (DOM.btnSelbotArSend) {
        DOM.btnSelbotArSend.addEventListener('click', () => {
          if (DOM.selbotArInput) this.submitQuestion(DOM.selbotArInput.value, false, 'floating');
        });
      }
      if (DOM.btnPovSelbotSend) {
        DOM.btnPovSelbotSend.addEventListener('click', () => {
          if (DOM.povSelbotInput) this.submitQuestion(DOM.povSelbotInput.value, false, 'pov');
        });
      }

      // Enter key on inputs
      if (DOM.selbotArInput) {
        DOM.selbotArInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.submitQuestion(DOM.selbotArInput.value, false, 'floating');
          }
        });
        DOM.selbotArInput.addEventListener('focus', () => this.ensureInputVisible(DOM.selbotArInput, DOM.selbotArChatFeed));
      }
      if (DOM.povSelbotInput) {
        DOM.povSelbotInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.submitQuestion(DOM.povSelbotInput.value, false, 'pov');
          }
        });
        DOM.povSelbotInput.addEventListener('focus', () => this.ensureInputVisible(DOM.povSelbotInput, DOM.povSelbotChatFeed));
      }

      // New Chat buttons
      if (DOM.btnSelbotArNewChat) {
        DOM.btnSelbotArNewChat.addEventListener('click', () => this.startNewConversation());
      }
      if (DOM.btnPovSelbotNewChat) {
        DOM.btnPovSelbotNewChat.addEventListener('click', () => this.startNewConversation());
      }

      // History Toggle & Close buttons
      if (DOM.btnSelbotArHistoryToggle) {
        DOM.btnSelbotArHistoryToggle.addEventListener('click', () => this.toggleHistoryPanel());
      }
      if (DOM.btnPovSelbotHistoryToggle) {
        DOM.btnPovSelbotHistoryToggle.addEventListener('click', () => this.toggleHistoryPanel());
      }
      if (DOM.btnSelbotArHistoryClose) {
        DOM.btnSelbotArHistoryClose.addEventListener('click', () => this.toggleHistoryPanel(false));
      }
      if (DOM.btnPovSelbotHistoryClose) {
        DOM.btnPovSelbotHistoryClose.addEventListener('click', () => this.toggleHistoryPanel(false));
      }

      // Quick Suggestion Chips
      [DOM.selbotArSuggestions, DOM.povSelbotSuggestions].forEach((container) => {
        if (!container) return;
        container.querySelectorAll('.selbot-ar-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            const prompt = chip.getAttribute('data-prompt');
            if (prompt) this.submitQuestion(prompt, false);
          });
        });
      });

      // Mobile virtual keyboard resilience
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => {
          if (document.activeElement === DOM.selbotArInput) {
            this.scrollToBottom(DOM.selbotArChatFeed);
          } else if (document.activeElement === DOM.povSelbotInput) {
            this.scrollToBottom(DOM.povSelbotChatFeed);
          }
        });
      }
    },

    ensureInputVisible(inputEl, feedEl) {
      setTimeout(() => {
        this.scrollToBottom(feedEl);
        try {
          inputEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } catch (_) { }
      }, 220);
    },

    async checkBackendStatus() {
      try {
        const res = await fetch('/api/selbot/chat');
        if (res.ok) {
          const data = await res.json();
          const label = data.configured ? 'AI Aktif (LLM)' : 'Kurikulum T1';
          if (DOM.selbotArStatusBadge) DOM.selbotArStatusBadge.textContent = label;
          if (DOM.povSelbotStatusBadge) DOM.povSelbotStatusBadge.textContent = label;
        }
      } catch (_) {
        if (DOM.selbotArStatusBadge) DOM.selbotArStatusBadge.textContent = 'Mod Kurikulum';
        if (DOM.povSelbotStatusBadge) DOM.povSelbotStatusBadge.textContent = 'Mod Kurikulum';
      }
    },

    async initAuthAndHistory() {
      try {
        // FASA 4F.2: Use Unified SelBotConversationService for single point of truth
        if (window.SelBotConversationService) {
          await window.SelBotConversationService.init();
          this.supabaseClient = window.SelBotConversationService.supabaseClient;
          const uid = window.SelBotConversationService.currentUserId;

          if (uid && uid !== 'guest') {
            if (ARState.selbot.currentUserId && ARState.selbot.currentUserId !== uid) {
              this.clearSensitiveSessionState();
            }
            ARState.selbot.currentUserId = uid;
            this.updateSyncLabels('Tutor Sains Tingkatan 1 • Disegerakkan ke Awan');
            await this.fetchUserConversations();
          } else {
            ARState.selbot.currentUserId = 'guest';
            this.updateSyncLabels('Tutor Sains Tingkatan 1 • Sesi Semasa');
          }

          if (!this.authSubscription) {
            this.authSubscription = window.SelBotConversationService.subscribe((event, data) => {
              if (event === 'conversations:updated') {
                ARState.selbot.conversations = window.SelBotConversationService.conversations;
                this.renderConversationLists();
              } else if (event === 'auth:signed_in') {
                ARState.selbot.currentUserId = data.user?.id;
                this.updateSyncLabels('Tutor Sains Tingkatan 1 • Disegerakkan ke Awan');
                this.fetchUserConversations();
              } else if (event === 'auth:signed_out') {
                this.clearSensitiveSessionState();
              }
            });
          }
          return;
        }

        if (!this.supabaseClient) {
          if (window.ARSupabase && typeof window.ARSupabase.getClient === 'function') {
            this.supabaseClient = await window.ARSupabase.getClient();
          } else if (window.supabase) {
            this.supabaseClient = window.supabase;
          }
        }

        let authUser = null;
        if (this.supabaseClient && this.supabaseClient.auth) {
          try {
            const { data: userData } = await this.supabaseClient.auth.getUser();
            authUser = userData?.user || null;
            if (!authUser) {
              const { data: sessData } = await this.supabaseClient.auth.getSession();
              authUser = sessData?.session?.user || null;
            }
          } catch (_) { }
        }

        // Fasa 4F.1: Secondary fallback to AuthGuard / localStorage if Supabase network call is pending
        if (!authUser) {
          const localUser = (window.AuthGuard && window.AuthGuard.getUser) ? window.AuthGuard.getUser() : null;
          if (localUser && localUser.id && !window.AuthGuard?.isGuest()) {
            authUser = localUser;
          } else {
            try {
              const stored = JSON.parse(localStorage.getItem('arselnel_current_user') || 'null');
              if (stored && stored.id && stored.id !== 'guest') {
                authUser = stored;
              }
            } catch (_) { }
          }
        }

        if (authUser && authUser.id) {
          // If user changed, clear previous user's state first
          if (ARState.selbot.currentUserId && ARState.selbot.currentUserId !== authUser.id) {
            this.clearSensitiveSessionState();
          }
          ARState.selbot.currentUserId = authUser.id;
          this.updateSyncLabels('Tutor Sains Tingkatan 1 • Disegerakkan ke Awan');
          await this.fetchUserConversations();
        } else {
          ARState.selbot.currentUserId = 'guest';
          this.updateSyncLabels('Tutor Sains Tingkatan 1 • Sesi Semasa');
        }

        if (this.supabaseClient && this.supabaseClient.auth && !this.authSubscription) {
          const { data: sub } = this.supabaseClient.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_OUT') {
              this.clearSensitiveSessionState();
            } else if (event === 'SIGNED_IN' && session?.user?.id) {
              if (ARState.selbot.currentUserId !== session.user.id) {
                this.clearSensitiveSessionState();
                ARState.selbot.currentUserId = session.user.id;
                this.updateSyncLabels('Tutor Sains Tingkatan 1 • Disegerakkan ke Awan');
                await this.fetchUserConversations();
              }
            }
          });
          this.authSubscription = sub;
        }
      } catch (err) {
        console.warn('[SelBotAR] initAuthAndHistory notice:', err.message);
      }
    },

    updateSyncLabels(text) {
      if (DOM.selbotArSyncLabel) DOM.selbotArSyncLabel.textContent = text;
      if (DOM.povSelbotSyncLabel) DOM.povSelbotSyncLabel.textContent = text;
    },

    clearSensitiveSessionState() {
      const prevUser = ARState.selbot.currentUserId;
      if (prevUser) {
        try { sessionStorage.removeItem(`arselnel_active_conv_${prevUser}`); } catch (_) { }
      }
      ARState.selbot.currentUserId = null;
      ARState.selbot.activeConversationId = null;
      ARState.selbot.conversations = [];
      ARState.selbot.messages = [];
      ARState.selbot.conversationHistory = [];
      ARState.selbot.lastSentMessage = '';
      this.resetToWelcomeUI();
      this.renderConversationLists();
      this.updateSyncLabels('Sesi ditamatkan • Sila log masuk');
    },

    resetToWelcomeUI() {
      ARState.selbot.messages = [
        {
          id: 'welcome',
          role: 'assistant',
          content: 'Hai, Saintis Muda! Saya **SelBot**, pembantu pembelajaran Sains Tingkatan 1 anda dalam ruang WebAR. Tanyakan apa-apa soalan tentang sel haiwan, sel tumbuhan, atau fungsi organel!',
          modelInfo: 'KSSM Bab 2',
          timeStr: this.getNowTimeStr()
        }
      ];
      this.renderMessagesToFeeds();
    },

    getNowTimeStr() {
      try {
        return new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
      } catch (_) {
        return 'Baru sahaja';
      }
    },

    async fetchUserConversations() {
      const uid = ARState.selbot.currentUserId;
      if (!uid || uid === 'guest') return;

      if (window.SelBotConversationService && uid !== 'guest') {
        try {
          const list = await window.SelBotConversationService.listConversations();
          ARState.selbot.conversations = list || [];
          this.renderConversationLists();

          const targetId = window.SelBotConversationService.activeConversationId || (list[0]?.id || null);
          if (targetId) {
            await this.loadConversation(targetId);
          }
        } catch (svcErr) {
          console.warn('[SelBotAR] fetchUserConversations service notice:', svcErr.message);
        }
        return;
      }

      if (!this.supabaseClient) return;

      try {
        const { data, error } = await this.supabaseClient
          .from('selbot_conversations')
          .select('id, user_id, title, created_at, updated_at')
          .eq('user_id', uid)
          .order('updated_at', { ascending: false })
          .limit(30);

        if (!error && Array.isArray(data)) {
          // Strict client-side ownership guard matching RLS
          ARState.selbot.conversations = data.filter(c => c.user_id === uid);
          this.renderConversationLists();

          const savedConvId = sessionStorage.getItem(`arselnel_active_conv_${uid}`);
          const targetConv = ARState.selbot.conversations.find(c => c.id === savedConvId) || ARState.selbot.conversations[0];

          if (targetConv) {
            await this.loadConversation(targetConv.id);
          }
        }
      } catch (err) {
        console.warn('[SelBotAR] fetchUserConversations notice:', err.message);
      }
    },

    async loadConversation(convId) {
      const uid = ARState.selbot.currentUserId;
      if (!uid || uid === 'guest' || !convId) return;

      if (window.SelBotConversationService && uid !== 'guest') {
        try {
          const msgs = await window.SelBotConversationService.getConversationMessages(convId);
          ARState.selbot.activeConversationId = convId;
          this.renderConversationLists();

          if (Array.isArray(msgs) && msgs.length > 0) {
            ARState.selbot.messages = msgs.map(m => ({
              id: m.id,
              role: m.role === 'user' ? 'user' : 'assistant',
              content: m.content,
              modelInfo: m.model_info || (m.role === 'assistant' ? 'SelBot AI' : ''),
              timeStr: m.created_at ? new Date(m.created_at).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }) : ''
            }));

            ARState.selbot.conversationHistory = msgs.slice(-10).map(m => ({
              role: m.role === 'user' ? 'user' : 'assistant',
              content: m.content
            }));

            this.renderMessagesToFeeds();
          } else {
            this.resetToWelcomeUI();
          }
        } catch (svcErr) {
          console.warn('[SelBotAR] loadConversation service notice:', svcErr.message);
        }
        return;
      }

      if (!this.supabaseClient) return;

      const targetConv = ARState.selbot.conversations.find(c => c.id === convId && c.user_id === uid);
      if (!targetConv) return;

      ARState.selbot.activeConversationId = convId;
      try {
        sessionStorage.setItem(`arselnel_active_conv_${uid}`, convId);
      } catch (_) { }

      this.renderConversationLists();

      try {
        const { data: msgs, error } = await this.supabaseClient
          .from('selbot_messages')
          .select('id, conversation_id, user_id, role, content, model_info, created_at')
          .eq('conversation_id', convId)
          .eq('user_id', uid)
          .order('created_at', { ascending: true });

        if (!error && Array.isArray(msgs) && msgs.length > 0) {
          ARState.selbot.messages = msgs.map(m => ({
            id: m.id,
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content,
            modelInfo: m.model_info || (m.role === 'assistant' ? 'SelBot AI' : ''),
            timeStr: m.created_at ? new Date(m.created_at).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }) : ''
          }));

          ARState.selbot.conversationHistory = msgs.slice(-10).map(m => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content
          }));

          this.renderMessagesToFeeds();
        } else {
          this.resetToWelcomeUI();
        }
      } catch (err) {
        console.warn('[SelBotAR] loadConversation notice:', err.message);
      }
    },

    startNewConversation() {
      const uid = ARState.selbot.currentUserId;
      ARState.selbot.activeConversationId = null;
      ARState.selbot.conversationHistory = [];
      if (uid) {
        try { sessionStorage.removeItem(`arselnel_active_conv_${uid}`); } catch (_) { }
      }
      this.resetToWelcomeUI();
      this.renderConversationLists();
      this.toggleHistoryPanel(false);
      showToast('Perbualan baharu SelBot AI dimulakan.');
    },

    async deleteConversation(convId) {
      const uid = ARState.selbot.currentUserId;
      if (!this.supabaseClient || !uid || uid === 'guest' || !convId) return;

      try {
        const { error } = await this.supabaseClient
          .from('selbot_conversations')
          .delete()
          .eq('id', convId)
          .eq('user_id', uid);

        if (!error) {
          ARState.selbot.conversations = ARState.selbot.conversations.filter(c => c.id !== convId);
          if (ARState.selbot.activeConversationId === convId) {
            this.startNewConversation();
          } else {
            this.renderConversationLists();
          }
          showToast('Rekod perbualan telah dipadam.');
        }
      } catch (err) {
        console.warn('[SelBotAR] deleteConversation notice:', err.message);
      }
    },

    toggleHistoryPanel(forceState) {
      const next = typeof forceState === 'boolean' ? forceState : !ARState.selbot.historyOpen;
      ARState.selbot.historyOpen = next;
      [DOM.selbotArHistoryPanel, DOM.povSelbotHistoryPanel].forEach((panel) => {
        if (!panel) return;
        if (next) panel.classList.remove('hidden');
        else panel.classList.add('hidden');
      });
      if (next) this.renderConversationLists();
    },

    renderConversationLists() {
      const list = ARState.selbot.conversations || [];
      const activeId = ARState.selbot.activeConversationId;

      if (DOM.selbotArHistoryCount) DOM.selbotArHistoryCount.textContent = String(list.length);
      if (DOM.povSelbotHistoryCount) DOM.povSelbotHistoryCount.textContent = String(list.length);

      [DOM.selbotArConvList, DOM.povSelbotConvList].forEach((container) => {
        if (!container) return;
        container.innerHTML = '';

        if (list.length === 0) {
          container.innerHTML = '<div class="selbot-ar-history-empty">Tiada sejarah perbualan lagi. Mulakan soalan sains pertama anda!</div>';
          return;
        }

        list.forEach((conv) => {
          const row = document.createElement('div');
          row.className = `selbot-ar-conv-item${conv.id === activeId ? ' is-active' : ''}`;
          row.innerHTML = `
            <span class="selbot-ar-conv-title">${this.escapeHTML(conv.title || 'Perbualan Sains')}</span>
            <button type="button" class="selbot-ar-conv-del" title="Padam perbualan">×</button>
          `;
          row.addEventListener('click', (e) => {
            if (e.target.closest('.selbot-ar-conv-del')) {
              e.stopPropagation();
              this.deleteConversation(conv.id);
              return;
            }
            this.loadConversation(conv.id);
            this.toggleHistoryPanel(false);
          });
          container.appendChild(row);
        });
      });
    },

    renderMessagesToFeeds() {
      const msgs = ARState.selbot.messages || [];

      [DOM.selbotArChatFeed, DOM.povSelbotChatFeed].forEach((feed) => {
        if (!feed) return;
        feed.innerHTML = '';

        msgs.forEach((m) => {
          const row = document.createElement('div');
          const isUser = m.role === 'user';
          const isErr = !!m.isError;
          row.className = `selbot-msg-row ${isUser ? 'is-user' : 'is-bot'}${isErr ? ' is-error' : ''}`;

          if (isUser) {
            row.innerHTML = `
              <div class="selbot-msg-bubble">
                <div>${this.escapeHTML(m.content)}</div>
                <div class="selbot-msg-meta" style="justify-content:flex-end;">
                  <span>${this.escapeHTML(m.timeStr || '')}</span>
                </div>
              </div>
            `;
          } else if (isErr) {
            row.innerHTML = `
              <img src="../assets/selbot/selbot-avatar.svg" alt="SelBot" class="selbot-msg-avatar" />
              <div class="selbot-msg-bubble">
                <div><strong>⚠️ Ralat Sambungan:</strong> ${this.escapeHTML(m.content)}</div>
                <button type="button" class="btn-selbot-retry">↻ Cuba Lagi</button>
              </div>
            `;
            const retryBtn = row.querySelector('.btn-selbot-retry');
            if (retryBtn) {
              retryBtn.addEventListener('click', () => {
                if (ARState.selbot.lastSentMessage) {
                  ARState.selbot.messages = ARState.selbot.messages.filter(item => item !== m);
                  this.renderMessagesToFeeds();
                  this.submitQuestion(ARState.selbot.lastSentMessage, true);
                }
              });
            }
          } else {
            const badgeHtml = m.modelInfo ? `<span class="selbot-msg-badge">${this.escapeHTML(m.modelInfo)}</span>` : '';
            row.innerHTML = `
              <img src="../assets/selbot/selbot-avatar.svg" alt="SelBot" class="selbot-msg-avatar" />
              <div class="selbot-msg-bubble">
                <div>${this.formatReplyHTML(m.content)}</div>
                <div class="selbot-msg-meta">
                  ${badgeHtml}
                  <span>${this.escapeHTML(m.timeStr || '')}</span>
                </div>
              </div>
            `;
          }

          feed.appendChild(row);
        });

        this.scrollToBottom(feed);
      });
    },

    scrollToBottom(feedEl) {
      if (!feedEl) return;
      requestAnimationFrame(() => {
        feedEl.scrollTop = feedEl.scrollHeight;
      });
    },

    setTypingState(isTyping) {
      ARState.selbot.isRequestInProgress = isTyping;
      [DOM.selbotArTypingIndicator, DOM.povSelbotTypingIndicator].forEach((el) => {
        if (!el) return;
        if (isTyping) el.classList.remove('hidden');
        else el.classList.add('hidden');
      });
      [DOM.btnSelbotArSend, DOM.btnPovSelbotSend].forEach((btn) => {
        if (btn) btn.disabled = isTyping;
      });
      if (isTyping) {
        this.scrollToBottom(DOM.selbotArChatFeed);
        this.scrollToBottom(DOM.povSelbotChatFeed);
      }
    },

    clearUserSessionState() {
      this.clearSensitiveSessionState();
    },

    sendMessage(rawVal, source = 'floating') {
      return this.submitQuestion(rawVal, false, source);
    },

    async submitQuestion(rawVal, isRetry = false) {
      if (!rawVal || ARState.selbot.isRequestInProgress) return;
      const cleanVal = String(rawVal).trim();
      if (!cleanVal) return;

      ARState.selbot.lastSentMessage = cleanVal;

      if (DOM.selbotArInput) DOM.selbotArInput.value = '';
      if (DOM.povSelbotInput) DOM.povSelbotInput.value = '';

      const requestUserId = ARState.selbot.currentUserId;
      let targetConvId = ARState.selbot.activeConversationId;
      const timeStr = this.getNowTimeStr();

      if (!isRetry) {
        ARState.selbot.messages.push({
          id: 'usr_' + Date.now(),
          role: 'user',
          content: cleanVal,
          timeStr
        });
        this.renderMessagesToFeeds();
      }

      this.setTypingState(true);

      // FASA 4F.2: Use Unified SelBotConversationService if available
      if (window.SelBotConversationService && requestUserId && requestUserId !== 'guest') {
        try {
          const res = await window.SelBotConversationService.sendMessage({
            message: cleanVal,
            history: ARState.selbot.conversationHistory
          });

          this.setTypingState(false);
          if (ARState.selbot.currentUserId !== requestUserId) return;

          ARState.selbot.conversationHistory.push({ role: 'user', content: cleanVal });
          ARState.selbot.conversationHistory.push({ role: 'assistant', content: res.reply });
          if (ARState.selbot.conversationHistory.length > 10) {
            ARState.selbot.conversationHistory = ARState.selbot.conversationHistory.slice(-10);
          }

          ARState.selbot.messages.push({
            id: res.messageId,
            role: 'assistant',
            content: res.reply,
            modelInfo: res.modelBadge,
            timeStr: this.getNowTimeStr()
          });
          this.renderMessagesToFeeds();
          ARState.selbot.activeConversationId = res.conversationId;
          ARState.selbot.conversations = window.SelBotConversationService.conversations;
          this.renderConversationLists();
          return;
        } catch (svcErr) {
          console.warn('[SelBotAR] Service send notice:', svcErr.message);
          this.setTypingState(false);
          ARState.selbot.messages.push({
            id: 'err_' + Date.now(),
            role: 'assistant',
            content: svcErr.message || 'Ralat sambungan dengan pelayan SelBot.',
            isError: true,
            timeStr: this.getNowTimeStr()
          });
          this.renderMessagesToFeeds();
          return;
        }
      }

      // 1. Create conversation in Supabase if authenticated and fresh conversation
      if (this.supabaseClient && requestUserId && requestUserId !== 'guest' && !targetConvId) {
        try {
          const autoTitle = cleanVal.length > 36 ? cleanVal.slice(0, 36) + '...' : cleanVal;
          const { data: newConv, error: newConvErr } = await this.supabaseClient
            .from('selbot_conversations')
            .insert({ user_id: requestUserId, title: autoTitle })
            .select()
            .single();

          if (!newConvErr && newConv) {
            targetConvId = newConv.id;
            ARState.selbot.activeConversationId = newConv.id;
            try { sessionStorage.setItem(`arselnel_active_conv_${requestUserId}`, targetConvId); } catch (_) { }
            ARState.selbot.conversations.unshift(newConv);
            this.renderConversationLists();
          }
        } catch (convErr) {
          console.warn('[SelBotAR] Create conv notice:', convErr.message);
        }
      }

      // 2. Save user message to Supabase (skip on retry to avoid duplicating DB user row)
      if (!isRetry && this.supabaseClient && requestUserId && requestUserId !== 'guest' && targetConvId) {
        try {
          await this.supabaseClient
            .from('selbot_messages')
            .insert({
              conversation_id: targetConvId,
              user_id: requestUserId,
              role: 'user',
              content: cleanVal
            });
        } catch (msgErr) {
          console.warn('[SelBotAR] User message save notice:', msgErr.message);
        }
      }

      // 3. Get JWT token if authenticated
      let userToken = '';
      if (this.supabaseClient && this.supabaseClient.auth) {
        try {
          const { data: sessionData } = await this.supabaseClient.auth.getSession();
          userToken = sessionData?.session?.access_token || '';
        } catch (_) { }
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      try {
        const headers = { 'Content-Type': 'application/json' };
        if (userToken) {
          headers['Authorization'] = `Bearer ${userToken}`;
        }

        const response = await fetch('/api/selbot/chat', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            message: cleanVal,
            conversation_id: targetConvId || undefined,
            history: ARState.selbot.conversationHistory
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        const data = await response.json().catch(() => ({}));
        this.setTypingState(false);

        if (ARState.selbot.currentUserId !== requestUserId) {
          return;
        }

        if (response.ok && (data.success || data.reply)) {
          const replyText = data.reply || 'Maaf, saya tidak menerima respons yang lengkap.';
          const modelBadge = data.provider === 'google-gemini' ? 'Gemini AI' :
            data.provider === 'openai' ? 'GPT-4o Mini' :
              data.provider === 'groq' ? 'Groq Llama' :
                'Kurikulum Sains T1';

          ARState.selbot.conversationHistory.push({ role: 'user', content: cleanVal });
          ARState.selbot.conversationHistory.push({ role: 'assistant', content: replyText });
          if (ARState.selbot.conversationHistory.length > 10) {
            ARState.selbot.conversationHistory = ARState.selbot.conversationHistory.slice(-10);
          }

          ARState.selbot.messages.push({
            id: data.message_id || ('bot_' + Date.now()),
            role: 'assistant',
            content: replyText,
            modelInfo: modelBadge,
            timeStr: this.getNowTimeStr()
          });
          this.renderMessagesToFeeds();

          // Client dual-persistence fallback if server did not record assistant message
          if (this.supabaseClient && requestUserId && requestUserId !== 'guest' && targetConvId && !data.saved) {
            try {
              const { error: rpcErr } = await this.supabaseClient.rpc('selbot_record_assistant_message', {
                p_conversation_id: targetConvId,
                p_content: replyText,
                p_model_info: modelBadge
              });
              if (rpcErr) {
                await this.supabaseClient.from('selbot_messages').insert({
                  conversation_id: targetConvId,
                  user_id: requestUserId,
                  role: 'assistant',
                  content: replyText,
                  model_info: modelBadge
                });
              }
            } catch (fbErr) {
              console.warn('[SelBotAR] Fallback assistant save notice:', fbErr.message);
            }
          }

          if (targetConvId) {
            const cur = ARState.selbot.conversations.find(c => c.id === targetConvId);
            if (cur) {
              cur.updated_at = new Date().toISOString();
              // Re-sort so current active conversation is at the top
              ARState.selbot.conversations = [
                cur,
                ...ARState.selbot.conversations.filter(c => c.id !== targetConvId)
              ];
              this.renderConversationLists();
            }
            if (this.supabaseClient && requestUserId && requestUserId !== 'guest') {
              this.supabaseClient
                .from('selbot_conversations')
                .update({ updated_at: new Date().toISOString() })
                .eq('id', targetConvId)
                .eq('user_id', requestUserId)
                .then(() => { })
                .catch(() => { });
            }
          }
        } else {
          const errMsg = data.error || `Ralat pelayan (${response.status}). Sila cuba lagi sebentar lagi.`;
          ARState.selbot.messages.push({
            id: 'err_' + Date.now(),
            role: 'assistant',
            content: errMsg,
            isError: true,
            timeStr: this.getNowTimeStr()
          });
          this.renderMessagesToFeeds();
        }
      } catch (err) {
        clearTimeout(timeoutId);
        this.setTypingState(false);
        const friendlyErr = err.name === 'AbortError'
          ? 'Masa menunggu tamat (respons terlalu lama). Sila cuba lagi.'
          : 'Tidak dapat menghubungi pelayan SelBot. Sila periksa sambungan internet anda.';
        ARState.selbot.messages.push({
          id: 'err_' + Date.now(),
          role: 'assistant',
          content: friendlyErr,
          isError: true,
          timeStr: this.getNowTimeStr()
        });
        this.renderMessagesToFeeds();
      }
    }
  };

  function stopVideoPlayback() {
    // Fasa 4E-B.2: Non-destructive audio & playback silencing. Iframe and session remain intact!
    pauseVideo();
  }

  // =========================================================================
  // FASA 4E-B.2.1: MULTI-PANEL SPATIAL WORKSPACE & ADD SCAN ENGINE
  // =========================================================================

  const SCAN_STATES = {
    IDLE: 'IDLE',
    INITIAL_SCAN: 'INITIAL_SCAN',
    PANEL_ACTIVE: 'PANEL_ACTIVE',
    ADD_PANEL: 'ADD_PANEL'
  };

  /**
   * Set Multi-Panel Scan State
   */
  function setScanState(newState) {
    console.log(`[MultiPanel] 🔄 Perubahan Scan State: ${ARState.scanState} ➔ ${newState}`);
    ARState.scanState = newState;

    if (!DOM.btnAddScan) return;

    if (newState === SCAN_STATES.ADD_PANEL) {
      DOM.btnAddScan.classList.add('scanning-pulse');
      DOM.btnAddScan.innerHTML = `
        <span class="material-symbols-outlined">document_scanner</span>
        <span>Mengimbas Kad AR Baharu...</span>
      `;
      if (DOM.btnCancelScan) DOM.btnCancelScan.classList.remove('hidden');
      showToast('Arahkan kamera ke kad AR seterusnya (cth: Nota) untuk menambah panel.');

      // Semak jika marker seterusnya sudah berada dalam pandangan kamera
      checkCurrentlyVisibleAnchors();
    } else {
      DOM.btnAddScan.classList.remove('scanning-pulse');
      DOM.btnAddScan.innerHTML = `
        <span class="material-symbols-outlined">add_circle</span>
        <span>Tambah Imbasan Baharu</span>
      `;
      if (DOM.btnCancelScan) DOM.btnCancelScan.classList.add('hidden');
    }
    try {
      if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
        window.ARSELNEL_ADAPTIVE_UI.syncContext({ isScanning: newState === SCAN_STATES.ADD_PANEL });
      }
    } catch (_) {}
  }

  /**
   * Semak jika mana-mana anchor marker sasaran sudah kelihatan dalam pandangan kamera
   */
  function checkCurrentlyVisibleAnchors() {
    if (ARState.scanState !== SCAN_STATES.ADD_PANEL) return;

    // Jika pengguna belum mempunyai nota dan marker nota kelihatan
    if (!ARState.activePanels.has('nota')) {
      if (ARState.anchorNota && ARState.anchorNota.group && ARState.anchorNota.group.visible) {
        console.log('[MultiPanel] 🎯 Marker Nota dikesan sedang dalam pandangan kamera!');
        addPanelToSpatialWorkspace('nota');
        return;
      }
    }

    // Jika pengguna belum mempunyai video dan marker video kelihatan
    if (!ARState.activePanels.has('video')) {
      if (ARState.anchorVideo && ARState.anchorVideo.group && ARState.anchorVideo.group.visible) {
        console.log('[MultiPanel] 🎯 Marker Video dikesan sedang dalam pandangan kamera!');
        addPanelToSpatialWorkspace('video');
        return;
      }
    }

    // Jika pengguna belum mempunyai sel berkenaan dan marker kelihatan (Phase 4.2.8: semak kunci per-sel!)
    if (!ARState.activePanels.has('cellquest-animal')) {
      if (ARState.anchorCellQuestAnimal && ARState.anchorCellQuestAnimal.group && ARState.anchorCellQuestAnimal.group.visible) {
        console.log('[MultiPanel] 🎯 Marker Sel Haiwan dikesan sedang dalam pandangan kamera!');
        addPanelToSpatialWorkspace('cellquest', 'animal');
        return;
      }
    }
    if (!ARState.activePanels.has('cellquest-plant')) {
      if (ARState.anchorCellQuestPlant && ARState.anchorCellQuestPlant.group && ARState.anchorCellQuestPlant.group.visible) {
        console.log('[MultiPanel] 🎯 Marker Sel Tumbuhan dikesan sedang dalam pandangan kamera!');
        addPanelToSpatialWorkspace('cellquest', 'plant');
        return;
      }
    }
    if (!ARState.activePanels.has('cellquest') && !ARState.activePanels.has('cellquest-animal') && !ARState.activePanels.has('cellquest-plant')) {
      if (ARState.anchorCellQuest && ARState.anchorCellQuest.group && ARState.anchorCellQuest.group.visible) {
        console.log('[MultiPanel] 🎯 Marker CellQuest 3D dikesan sedang dalam pandangan kamera!');
        addPanelToSpatialWorkspace('cellquest', (typeof CellQuestARController !== 'undefined' ? CellQuestARController.activeCellType : 'animal'));
        return;
      }
    }
  }

  /**
   * Authoritative Marker-to-Module Registry (Phase 2 Emergency Recovery 1.3)
   * Verified against compiled assets/markers/kotak_arselnel.mind targets (0..7)
   */
  const MARKER_REGISTRY = Object.freeze({
    0: { index: 0, module: 'video', cellType: null, label: 'Kad Video', toastFound: 'Kad Video berjaya dikesan!' },
    1: { index: 1, module: 'nota', cellType: null, label: 'Kad Nota', toastFound: 'Kad Nota berjaya dikesan!' },
    2: { index: 2, module: 'kuiz', cellType: null, label: 'Kad Kuiz', toastFound: 'Kad Kuiz berjaya dikesan!' },
    3: { index: 3, module: 'cellquest-animal', cellType: 'animal', label: 'Kad Sel Haiwan', toastFound: 'Kad Sel Haiwan berjaya dikesan!' },
    4: { index: 4, module: 'cellquest-plant', cellType: 'plant', label: 'Kad Sel Tumbuhan', toastFound: 'Kad Sel Tumbuhan berjaya dikesan!' },
    5: { index: 5, module: 'jelajah3d', cellType: null, label: 'Kad Jelajah 3D', toastFound: 'Kad Jelajah 3D berjaya dikesan!' },
    6: { index: 6, module: 'orientasi', cellType: null, label: 'Kad AR Orientasi Dunia', toastFound: 'Kad AR Orientasi Dunia berjaya dikesan!' },
    7: { index: 7, module: 'selbot', cellType: null, label: 'Kad SelBot AI', toastFound: 'Kad SelBot AI berjaya dikesan!' }
  });

  /**
   * Helper: Semak sama ada nama modul ialah salah satu identiti CellQuest 3D
   */
  function isCellQuestModuleId(mod) {
    return mod === 'cellquest' || mod === 'cellquest-animal' || mod === 'cellquest-plant';
  }

  /**
   * Helper: Dapatkan cellType ('animal' | 'plant') daripada panel ID atau parameter
   */
  function resolveCellTypeFromModule(mod, fallbackCellType) {
    if (mod === 'cellquest-plant') return 'plant';
    if (mod === 'cellquest-animal') return 'animal';
    if (fallbackCellType === 'plant' || fallbackCellType === 'animal') return fallbackCellType;
    if (typeof CellQuestARController !== 'undefined' && CellQuestARController.focusedCell) {
      return CellQuestARController.focusedCell;
    }
    return 'animal';
  }

  /**
   * Permulaan mod imbas panel baharu
   */
  function startAddPanelScan() {
    if (typeof CellQuestARController !== 'undefined' && CellQuestARController.organelleInspector && CellQuestARController.organelleInspector.active) {
      CellQuestARController.exitOrganelleInspection();
    }
    const totalCount = ARState.activePanels.size;
    if (totalCount >= 6) {
      showToast('Maksimum modul aktif serentak telah dicapai.');
      return;
    }
    ARState.markerCooldown = {};
    setScanState(SCAN_STATES.ADD_PANEL);
  }

  /**
   * Batal mod imbas panel baharu
   */
  function cancelAddPanelScan() {
    setScanState(SCAN_STATES.PANEL_ACTIVE);
    showToast('Imbasan panel baharu dibatalkan.');
  }

  /**
   * Pengendali Utama Pengesanan Marker (Target Found)
   * Fasa 4E-D.1 & Emergency Recovery 1.3: Authoritative Marker Routing
   */
  function handleTargetFound(targetIndex, moduleName, cellType) {
    // Resolve authoritative mapping from MARKER_REGISTRY whenever targetIndex is valid
    if (typeof window !== 'undefined' && window.ArselnelTour && typeof window.ArselnelTour.closeTour === 'function' && window.ArselnelTour.currentTour) {
      window.ArselnelTour.closeTour();
    }
    const regEntry = (typeof targetIndex === 'number' && MARKER_REGISTRY[targetIndex]) ? MARKER_REGISTRY[targetIndex] : null;
    if (regEntry) {
      if (!moduleName) moduleName = regEntry.module;
      if (regEntry.cellType && !cellType) cellType = regEntry.cellType;
    }

    // Fasa 4E-E.2: Target 5 = Marker Jelajah 3D (Lightweight Intro Panel)
    if (targetIndex === 5 || moduleName === 'jelajah3d') {
      if (typeof GameSessionManager !== 'undefined' && GameSessionManager.isGameActive()) {
        return;
      }
      const now5 = Date.now();
      if (ARState.markerCooldown && ARState.markerCooldown.jelajah3d && now5 < ARState.markerCooldown.jelajah3d) {
        return;
      }
      ARState.targetVisible = true;
      ARState.currentMarkerIndex = 5;
      ARState.lastDetectedTarget = 5;
      if (DOM.diagMarkerStatus) {
        DOM.diagMarkerStatus.textContent = 'Sasaran 5 Dikesan (Jelajah 3D)';
        DOM.diagMarkerStatus.className = 'v ok';
      }
      hideScannerDelayedTips();
      showPostDetectionGuide('jelajah3d');
      openJelajah3DIntroPanel();
      return;
    }

    // Phase 2.8: Target 6 (AR Orientasi Dunia / CellQuest Adventure) permanently removed
    if (targetIndex === 6 || moduleName === 'orientasi') {
      return;
    }

    // Target 7 (SelBot AI) remains deactivated in Kotak ARSELNEL scanner
    if (targetIndex === 7 || moduleName === 'selbot') {
      return;
    }

    if (!moduleName) {
      if (targetIndex === 0) moduleName = 'video';
      else if (targetIndex === 1) moduleName = 'nota';
      else if (targetIndex === 2) moduleName = 'kuiz';
      else if (targetIndex === 3) { moduleName = 'cellquest-animal'; cellType = 'animal'; }
      else if (targetIndex === 4) { moduleName = 'cellquest-plant'; cellType = 'plant'; }
    }

    // Normalisasikan identiti bebas per-sel: Target 3 -> cellquest-animal, Target 4 -> cellquest-plant
    if (isCellQuestModuleId(moduleName)) {
      if (targetIndex === 4 || cellType === 'plant' || moduleName === 'cellquest-plant') {
        moduleName = 'cellquest-plant';
        cellType = 'plant';
      } else {
        moduleName = 'cellquest-animal';
        cellType = 'animal';
      }
    }

    // 🛡️ ISOLATION: Jika permainan aktif, sekat sebarang gangguan marker
    if (GameSessionManager.isGameActive()) {
      console.log(`[KotakAR] 🛡️ Permainan aktif, pengesanan Marker ${moduleName} diabaikan.`);
      return;
    }

    // 🛡️ COOLDOWN: Jika marker baru sahaja ditutup secara manual, sekat pengesanan seketika
    if (ARState.markerCooldown) {
      if (ARState.markerCooldown[moduleName] && Date.now() < ARState.markerCooldown[moduleName]) {
        console.log(`[MultiPanel] ⏳ Marker ${moduleName} dalam tempoh bertenang (cooldown). Diabaikan.`);
        return;
      }
      if (cellType && ARState.markerCooldown[`cellquest_${cellType}`] && Date.now() < ARState.markerCooldown[`cellquest_${cellType}`]) {
        console.log(`[MultiPanel] ⏳ Marker ${moduleName} (${cellType}) dalam tempoh bertenang (cooldown). Diabaikan.`);
        return;
      }
    }

    console.log(`[MultiPanel] 🎯 Marker [${targetIndex}] (${moduleName}${cellType ? ':' + cellType : ''}) dikesan. ScanState semasa: ${ARState.scanState}`);
    clearTimeout(ARState.lostTimeout);
    ARState.isTracking = true;
    ARState.targetVisible = true;
    ARState.currentMarkerIndex = targetIndex;
    ARState.lastDetectedTarget = targetIndex;

    // Bind active anchor and re-parent hologramGroup so 2D screen projection tracks the active marker
    if (moduleName === 'video' && ARState.anchorVideo) ARState.anchor = ARState.anchorVideo;
    else if (moduleName === 'nota' && ARState.anchorNota) ARState.anchor = ARState.anchorNota;
    else if (moduleName === 'kuiz' && ARState.anchorKuiz) ARState.anchor = ARState.anchorKuiz;
    else if (moduleName === 'selbot' && ARState.anchorSelbot) ARState.anchor = ARState.anchorSelbot;

    if (ARState.hologramGroup && ARState.hologramGroup.group && ARState.anchor && ARState.anchor.group) {
      if (ARState.hologramGroup.group.parent !== ARState.anchor.group) {
        ARState.anchor.group.add(ARState.hologramGroup.group);
      }
    }

    // KES 1: Mod Imbas Panel Tambahan (+ Tambah Imbasan Baharu)
    if (ARState.scanState === SCAN_STATES.ADD_PANEL) {
      if (!ARState.activePanels.has(moduleName)) {
        addPanelToSpatialWorkspace(moduleName, cellType);
      } else {
        console.log(`[MultiPanel] ℹ️ Panel/Modul ${moduleName} sudah aktif dalam ruang kerja.`);
        focusPanel(moduleName);
        if (DOM.scannerOverlay) DOM.scannerOverlay.classList.add('hidden');
        setScanState(SCAN_STATES.PANEL_ACTIVE);
        showToast(regEntry ? regEntry.toastFound : 'Panel sudah aktif. Paparan difokuskan.');
      }
      return;
    }

    // KES 2: Panel Sudah Aktif (PANEL_ACTIVE) ATAU modul ini sudah wujud dalam activePanels (Re-Scan)
    if (ARState.activePanels.has(moduleName)) {
      const nameMap = {
        video: 'Video',
        nota: 'Nota',
        kuiz: 'Kuiz',
        cellquest: 'CellQuest 3D',
        'cellquest-animal': 'Sel Haiwan 3D',
        'cellquest-plant': 'Sel Tumbuhan 3D',
        selbot: 'SelBot AI'
      };
      const modLabel = nameMap[moduleName] || moduleName;

      if (isCellQuestModuleId(moduleName)) {
        const type = resolveCellTypeFromModule(moduleName, cellType);
        const targetAnchor = (type === 'plant') ? ARState.anchorCellQuestPlant : ARState.anchorCellQuestAnimal;
        if (targetAnchor) {
          ARState.anchorCellQuest = targetAnchor;
          ARState.anchor = targetAnchor;
        }
        if (typeof CellQuestARController !== 'undefined') {
          // PENGASINGAN KETAT: Hanya kemas kini sel yang diimbas — JANGAN sekali-kali aktifkan sel lain atau Compare Mode!
          CellQuestARController.onCellTargetFound(type);
        }
        if (DOM.scannerOverlay) DOM.scannerOverlay.classList.add('hidden');
        hideScannerDelayedTips();
        focusPanel(moduleName);
        setScanState(SCAN_STATES.PANEL_ACTIVE);
        showToast(regEntry ? regEntry.toastFound : `Panel ${modLabel} telah difokuskan.`);
        return;
      }

      // Check whether panel is in single-panel mode (#floating-ar-anchor) or multi-panel SpatialPanelManager (#pov-panel-[mod])
      const isMulti = ARState.activePanels.size > 1 || (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.isPanelVisible(moduleName));
      let wasHidden = false;

      if (!isMulti && DOM.floatingAnchor && ARState.activePanels.size <= 1) {
        if (ARState.activeModule !== moduleName) {
          switchActiveModule(moduleName);
        }
        wasHidden = !DOM.floatingAnchor.classList.contains('is-visible') || DOM.floatingAnchor.classList.contains('hidden');
        DOM.floatingAnchor.classList.remove('hidden');
        DOM.floatingAnchor.classList.add('is-visible');
        requestAnimationFrame(() => clampPanelIntoViewport());
      } else if (typeof SpatialPanelManager !== 'undefined') {
        const p = SpatialPanelManager.getPanel(moduleName);
        const el = p ? (p.element || document.getElementById(p.elementId)) : null;
        wasHidden = !SpatialPanelManager.isPanelVisible(moduleName) || (el && (el.classList.contains('hidden') || el.style.opacity === '0' || el.style.visibility === 'hidden'));
        SpatialPanelManager.setPanelVisibility(moduleName, true);
        if (el) {
          el.classList.remove('hidden');
          el.classList.add('is-visible');
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.style.pointerEvents = 'auto';
        }
      }

      if (DOM.scannerOverlay) DOM.scannerOverlay.classList.add('hidden');
      hideScannerDelayedTips();
      showPostDetectionGuide(moduleName);
      focusPanel(moduleName);
      setScanState(SCAN_STATES.PANEL_ACTIVE);

      if (wasHidden) {
        showToast(regEntry ? regEntry.toastFound : `Panel ${modLabel} telah dibuka semula.`);
      } else {
        showToast(regEntry ? regEntry.toastFound : `Panel ${modLabel} sudah aktif. Paparan telah difokuskan.`);
      }
      return;
    }

    // KES 3: Jika modul ini belum ada dan panel lain sudah aktif -> Tambah ke ruang kerja spatial & fokuskan modul baharu
    if (ARState.activePanels.size > 0) {
      addPanelToSpatialWorkspace(moduleName, cellType);
      return;
    }

    // KES 4: Initial Scan (atau tiada panel aktif) - PULIHKAN ALIRAN MARKER ASAL
    if (isCellQuestModuleId(moduleName)) {
      const type = resolveCellTypeFromModule(moduleName, cellType);
      const targetAnchor = (type === 'plant') ? ARState.anchorCellQuestPlant : ARState.anchorCellQuestAnimal;
      if (targetAnchor) {
        ARState.anchorCellQuest = targetAnchor;
        ARState.anchor = targetAnchor;
      }
      if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.onCellTargetFound(type);
      }
    }

    switchActiveModule(moduleName);
    ARState.activePanels.add(moduleName);
    setScanState(SCAN_STATES.PANEL_ACTIVE);
    updateMultiPanelUI();

    if (ARSessionRecoveryManager && typeof ARSessionRecoveryManager.setState === 'function') {
      ARSessionRecoveryManager.setState(ARSessionRecoveryManager.State.MARKER_ACTIVE, { module: moduleName });
    }

    if (ARState.systemMode === SYSTEM_MODES.MARKER && !isCellQuestModuleId(moduleName)) {
      if (DOM.scannerOverlay) DOM.scannerOverlay.classList.add('hidden');
      if (DOM.floatingAnchor) {
        DOM.floatingAnchor.classList.remove('hidden');
        DOM.floatingAnchor.classList.add('is-visible');
      }
      requestAnimationFrame(() => clampPanelIntoViewport());
    }
    hideScannerDelayedTips();
    showPostDetectionGuide(isCellQuestModuleId(moduleName) ? 'cellquest' : moduleName);
    focusPanel(moduleName);
    showToast(regEntry ? regEntry.toastFound : `Kad ${moduleName} berjaya dikesan!`);
  }

  /**
   * Pengendali Kehilangan Marker (Target Lost)
   */
  function handleTargetLost(targetIndex, moduleName) {
    if (!moduleName) {
      if (targetIndex === 0) moduleName = 'video';
      else if (targetIndex === 1) moduleName = 'nota';
      else if (targetIndex === 2) moduleName = 'kuiz';
      else if (targetIndex === 3) moduleName = 'cellquest-animal';
      else if (targetIndex === 4) moduleName = 'cellquest-plant';
      else if (targetIndex === 7) moduleName = 'selbot';
    }
    if (ARState.markerCooldown && moduleName) {
      ARState.markerCooldown[moduleName] = 0;
    }
    if (targetIndex === 3 || moduleName === 'cellquest-animal') {
      if (ARState.markerCooldown) ARState.markerCooldown['cellquest_animal'] = 0;
      if (typeof CellQuestARController !== 'undefined' && typeof CellQuestARController.onCellTargetLost === 'function') {
        CellQuestARController.onCellTargetLost('animal');
      }
    } else if (targetIndex === 4 || moduleName === 'cellquest-plant') {
      if (ARState.markerCooldown) ARState.markerCooldown['cellquest_plant'] = 0;
      if (typeof CellQuestARController !== 'undefined' && typeof CellQuestARController.onCellTargetLost === 'function') {
        CellQuestARController.onCellTargetLost('plant');
      }
    }
  }

  /**
   * Helper: Promosikan panel terapung tunggal (#floating-ar-anchor) ke panel bebas SpatialPanelManager
   */
  function promoteFloatingPanelToWorkspace() {
    ['video', 'nota', 'kuiz', 'selbot'].forEach((m) => {
      if (ARState.activePanels.has(m) && typeof SpatialPanelManager !== 'undefined' && !SpatialPanelManager.isPanelVisible(m)) {
        SpatialPanelManager.setPanelVisibility(m, true);
        const p = SpatialPanelManager.getPanel(m);
        if (p && p.placementMode !== 'POV_LOCKED' && p.placementMode !== 'SCREEN_PINNED') {
          SpatialPanelManager.setPlacementMode(m, 'MARKER_FOLLOW');
        }
        if (m === 'video') {
          if (ARState.activeVideo) syncPOVVideoPlayer(ARState.activeVideo);
          else renderPOVVideoCardsList();
        } else if (m === 'nota') {
          if (ARState.activeNote) syncPOVNoteContent();
          else renderPOVNoteCardsList();
        } else if (m === 'kuiz') {
          if (!ARState.activeQuiz && !GameSessionManager.isGameActive()) renderPOV5GamesCatalog();
        } else if (m === 'selbot') {
          SelBotARController.init();
        }
      }
    });
    if (DOM.floatingAnchor) {
      DOM.floatingAnchor.classList.remove('is-visible');
      DOM.floatingAnchor.classList.add('hidden');
    }
  }

  /**
   * Menambah Panel ke Ruang Kerja Spatial (Multi-Panel Persistence)
   * Fasa 4E-D.1: Menyokong parameter pilihan cellType ('animal' | 'plant')
   */
  function addPanelToSpatialWorkspace(moduleName, cellType) {
    console.log(`[MultiPanel] ➕ Menambah modul/panel ${moduleName}${cellType ? ':' + cellType : ''} ke ruang spatial...`);
    promoteFloatingPanelToWorkspace();
    ARState.activePanels.add(moduleName);

    if (moduleName === 'nota') {
      // 1. Jeda audio video secara sopan, sesi iframe kekal utuh
      pauseVideo();

      // 2. Buka panel Nota bebas (#pov-panel-nota) dalam mod MARKER_FOLLOW secara lalai
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setPanelVisibility('nota', true);
        const pNota = SpatialPanelManager.getPanel('nota');
        if (!pNota || (pNota.placementMode !== 'POV_LOCKED' && pNota.placementMode !== 'SCREEN_PINNED')) {
          SpatialPanelManager.setPlacementMode('nota', 'MARKER_FOLLOW');
        }
      }
      if (DOM.povPanelNota) {
        DOM.povPanelNota.classList.remove('hidden', 'is-centered');
        DOM.povPanelNota.classList.add('is-visible');
        DOM.povPanelNota.style.opacity = '1';
        DOM.povPanelNota.style.visibility = 'visible';
        DOM.povPanelNota.style.pointerEvents = 'auto';
      }
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.syncPanelControlUI('nota');
      }

      // 3. Paparkan pemilih atau pembaca Nota
      if (!ARState.activeNote) {
        if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.remove('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
        if (!ARState.notes || ARState.notes.length === 0) {
          loadNotesFromCMS().then(() => {
            renderPOVNoteCardsList();
          });
        } else {
          renderPOVNoteCardsList();
        }
      } else {
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
        if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
        renderNoteContent();
        syncPOVNoteContent();
      }

      showToast('Panel Nota berjaya ditambah ke ruang AR!');
    } else if (moduleName === 'video') {
      // Buka panel Video bebas (#pov-panel-video) dalam mod MARKER_FOLLOW secara lalai
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setPanelVisibility('video', true);
        const pVid = SpatialPanelManager.getPanel('video');
        if (!pVid || (pVid.placementMode !== 'POV_LOCKED' && pVid.placementMode !== 'SCREEN_PINNED')) {
          SpatialPanelManager.setPlacementMode('video', 'MARKER_FOLLOW');
        }
      }
      if (DOM.povPanelVideo) {
        DOM.povPanelVideo.classList.remove('hidden', 'is-centered');
        DOM.povPanelVideo.classList.add('is-visible');
        DOM.povPanelVideo.style.opacity = '1';
        DOM.povPanelVideo.style.visibility = 'visible';
        DOM.povPanelVideo.style.pointerEvents = 'auto';
      }
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.syncPanelControlUI('video');
      }

      if (!ARState.activeVideo) {
        if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.remove('hidden');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (!ARState.videos || ARState.videos.length === 0) {
          loadVideosFromCMS().then(() => {
            renderPOVVideoCardsList();
          });
        } else {
          renderPOVVideoCardsList();
        }
      } else {
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
        if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
        syncPOVVideoPlayer(ARState.activeVideo);
      }

      showToast('Panel Video berjaya ditambah ke ruang AR!');
    } else if (moduleName === 'kuiz') {
      // 1. Jeda video secara sopan jika sedang bermain
      pauseVideo();

      // 2. Buka panel Kuiz bebas (#pov-panel-kuiz) dalam mod MARKER_FOLLOW secara lalai
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setPanelVisibility('kuiz', true);
        const pKuiz = SpatialPanelManager.getPanel('kuiz');
        if (!pKuiz || (pKuiz.placementMode !== 'POV_LOCKED' && pKuiz.placementMode !== 'SCREEN_PINNED')) {
          SpatialPanelManager.setPlacementMode('kuiz', 'MARKER_FOLLOW');
        }
      }
      if (DOM.povPanelKuiz) {
        DOM.povPanelKuiz.classList.remove('hidden', 'is-centered');
        DOM.povPanelKuiz.classList.add('is-visible');
        DOM.povPanelKuiz.style.opacity = '1';
        DOM.povPanelKuiz.style.visibility = 'visible';
        DOM.povPanelKuiz.style.pointerEvents = 'auto';
      }
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.syncPanelControlUI('kuiz');
      }

      // 3. Paparkan pemilih Kuiz / katalog 5 permainan
      if (!ARState.games || ARState.games.length === 0) {
        loadGamesCatalog();
      }
      if (!ARState.activeQuiz && !GameSessionManager.isGameActive()) {
        if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.remove('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
        if (DOM.povEmbeddedGameView) DOM.povEmbeddedGameView.classList.add('hidden');
        renderPOV5GamesCatalog();
      }

      showToast('Panel Kuiz berjaya ditambah ke ruang AR!');
    } else if (isCellQuestModuleId(moduleName)) {
      // 1. Jeda video secara sopan jika sedang bermain
      pauseVideo();

      const type = resolveCellTypeFromModule(moduleName, cellType);
      const canonicalMod = (type === 'plant') ? 'cellquest-plant' : 'cellquest-animal';
      if (moduleName !== canonicalMod) {
        ARState.activePanels.delete(moduleName);
        ARState.activePanels.add(canonicalMod);
        moduleName = canonicalMod;
      }

      // 2. Halakan anchor aktif ke anchor CellQuest yang sepadan
      const targetAnchor = (type === 'plant') ? ARState.anchorCellQuestPlant : ARState.anchorCellQuestAnimal;
      if (targetAnchor) {
        ARState.anchorCellQuest = targetAnchor;
        ARState.anchor = targetAnchor;
      }

      // 3. Aktifkan HANYA sel yang diimbas — JANGAN auto-muat atau ganggu sel yang satu lagi
      if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.onCellTargetFound(type);
      }

      const cellLabel = type === 'plant' ? 'Sel Tumbuhan 3D' : 'Sel Haiwan 3D';
      showToast(`Modul ${cellLabel} berjaya ditambah ke ruang AR!`);
    } else if (moduleName === 'selbot') {
      pauseVideo();
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setPanelVisibility('selbot', true);
        const pSelbot = SpatialPanelManager.getPanel('selbot');
        if (!pSelbot || (pSelbot.placementMode !== 'POV_LOCKED' && pSelbot.placementMode !== 'SCREEN_PINNED')) {
          SpatialPanelManager.setPlacementMode('selbot', 'MARKER_FOLLOW');
        }
      }
      if (DOM.povPanelSelbot) {
        DOM.povPanelSelbot.classList.remove('hidden', 'is-centered');
        DOM.povPanelSelbot.classList.add('is-visible');
        DOM.povPanelSelbot.style.opacity = '1';
        DOM.povPanelSelbot.style.visibility = 'visible';
        DOM.povPanelSelbot.style.pointerEvents = 'auto';
      }
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.syncPanelControlUI('selbot');
      }
      SelBotARController.init();
      showToast('Panel SelBot AI berjaya ditambah ke ruang AR!');
    }

    // Kemas kini bar alat multi-panel
    updateMultiPanelUI();
    hideScannerDelayedTips();
    showPostDetectionGuide(moduleName);
    focusPanel(moduleName);

    // Kembali ke mod aktif
    setScanState(SCAN_STATES.PANEL_ACTIVE);
  }

  /**
   * Menyusun posisi spatial layout sebelah-menyebelah
   */
  function arrangeMultiPanelSpatialLayout() {
    // Neutral spatial layout: kekalkan kedudukan mengikut pilihan pengguna tanpa memaksa kedudukan rigid
    console.log('[MultiPanel] 📐 Multi-panel layout dikekalkan mengikut posisi pilihan pengguna.');
  }

  /**
   * Penyesuaian Kedudukan Responsif Panel POV Setup agar tidak bertindih dengan Multi-Panel Toolbar
   */
  function adjustPOVBannerLayout() {
    if (!DOM.cqPovSetupBanner || DOM.cqPovSetupBanner.classList.contains('hidden')) return;
    const multiBar = DOM.arMultiPanelBar;
    const isMobile = window.innerWidth <= 768;
    let topPx = isMobile ? 16 : 20;
    if (multiBar && !multiBar.classList.contains('hidden')) {
      const rect = multiBar.getBoundingClientRect();
      const calculatedTop = (rect && rect.bottom > 0) ? Math.round(rect.bottom + 8) : (isMobile ? 64 : 68);
      topPx = Math.max(isMobile ? 56 : 60, calculatedTop);
    }
    DOM.cqPovSetupBanner.style.setProperty('--cq-pov-setup-top', `${topPx}px`);
    DOM.cqPovSetupBanner.style.top = `${topPx}px`;
  }
  if (typeof window !== 'undefined') {
    window.adjustPOVBannerLayout = adjustPOVBannerLayout;
  }

  /**
   * Kemas kini UI bar Multi-Panel dan pil status
   */
  function updateMultiPanelUI() {
    if (!DOM.arMultiPanelBar) return;

    const count = ARState.activePanels.size;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('has-multi-bar', count > 0);
    }
    if (count === 0) {
      DOM.arMultiPanelBar.classList.add('hidden');
      adjustPOVBannerLayout();
      return;
    }

    DOM.arMultiPanelBar.classList.remove('hidden');

    if (DOM.multiPanelCountText) {
      const hasCQ = ARState.activePanels.has('cellquest') || ARState.activePanels.has('cellquest-animal') || ARState.activePanels.has('cellquest-plant');
      DOM.multiPanelCountText.textContent = hasCQ ? `${count} Modul Aktif` : `${count} Panel Aktif`;
    }

    if (DOM.multiPanelTagsList) {
      DOM.multiPanelTagsList.innerHTML = '';
      ARState.activePanels.forEach((mod) => {
        if (!mod) return;
        const pill = document.createElement('button');
        pill.type = 'button';
        const pillCssClass = isCellQuestModuleId(mod) ? `pill-${mod} pill-cellquest` : `pill-${mod}`;
        pill.className = `multi-pill ${pillCssClass}`;
        pill.title = `Fokus ke panel ${mod}`;

        let icon = 'widgets';
        let label = mod.toUpperCase();
        if (mod === 'video') { icon = 'smart_display'; label = 'Video'; }
        if (mod === 'nota') { icon = 'auto_stories'; label = 'Nota'; }
        if (mod === 'kuiz') { icon = 'sports_esports'; label = 'Kuiz'; }
        if (mod === 'cellquest') { icon = 'biotech'; label = 'CellQuest 3D'; }
        if (mod === 'cellquest-animal') { icon = 'biotech'; label = 'Sel Haiwan'; }
        if (mod === 'cellquest-plant') { icon = 'eco'; label = 'Sel Tumbuhan'; }
        if (mod === 'selbot') { icon = 'smart_toy'; label = 'SelBot AI'; }

        let isLocked = false;
        if (mod === 'cellquest-animal') {
          isLocked = (typeof CellQuestARController !== 'undefined' && CellQuestARController.cells && CellQuestARController.cells.animal.spatialMode === 'POV_LOCKED');
        } else if (mod === 'cellquest-plant') {
          isLocked = (typeof CellQuestARController !== 'undefined' && CellQuestARController.cells && CellQuestARController.cells.plant.spatialMode === 'POV_LOCKED');
        } else if (mod === 'cellquest') {
          isLocked = (typeof CellQuestARController !== 'undefined' && CellQuestARController.spatialMode === 'POV_LOCKED');
        } else if (typeof SpatialPanelManager !== 'undefined') {
          const p = SpatialPanelManager.getPanel(mod);
          isLocked = (p && p.placementMode === 'POV_LOCKED');
        }
        const lockBadge = isLocked ? ' <span class="pill-lock-icon" title="Kunci Pandangan 360° Aktif">🔒</span>' : '';

        if (mod === ARState.activeModule) {
          pill.classList.add('active-focus');
        }

        pill.innerHTML = `
          <span class="material-symbols-outlined" style="font-size:14px;">${icon}</span>
          <span>${label}${lockBadge}</span>
          <span class="pill-close-btn" data-panel="${mod}" title="Tutup panel ${label}">×</span>
        `;

        pill.addEventListener('click', (e) => {
          if (e.target.classList.contains('pill-close-btn')) {
            e.stopPropagation();
            closePanelFromPill(mod);
          } else {
            focusPanel(mod);
          }
        });

        DOM.multiPanelTagsList.appendChild(pill);
      });
    }

    // Sorok atau paparkan butang "+ Tambah Imbasan Baharu" jika had tercapai (Maksimum 6 Modul)
    if (DOM.btnAddScan) {
      const maxReached = (count >= 6);

      if (maxReached) {
        DOM.btnAddScan.style.opacity = '0.5';
        DOM.btnAddScan.style.pointerEvents = 'none';
        DOM.btnAddScan.title = 'Maksimum modul aktif serentak telah dicapai.';
      } else {
        DOM.btnAddScan.style.opacity = '1';
        DOM.btnAddScan.style.pointerEvents = 'auto';
        DOM.btnAddScan.title = 'Imbas marker baharu untuk menambah modul pembelajaran ke dalam ruang AR';
      }
    }

    adjustPOVBannerLayout();
    try {
      if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
        window.ARSELNEL_ADAPTIVE_UI.syncContext();
      }
    } catch (_) {}
  }

  /**
   * Semak jika panel/modul sedang dikunci dalam ruang pandangan (POV_LOCKED) atau disemat (SCREEN_PINNED)
   */
  function isPanelLockedOrPinned(panelId) {
    if (panelId === 'cellquest-animal') {
      return (typeof CellQuestARController !== 'undefined' &&
        CellQuestARController.cells &&
        CellQuestARController.cells.animal.isActive &&
        (CellQuestARController.cells.animal.spatialMode === 'POV_LOCKED' || CellQuestARController.cells.animal.spatialMode === 'SCREEN_PINNED'));
    }
    if (panelId === 'cellquest-plant') {
      return (typeof CellQuestARController !== 'undefined' &&
        CellQuestARController.cells &&
        CellQuestARController.cells.plant.isActive &&
        (CellQuestARController.cells.plant.spatialMode === 'POV_LOCKED' || CellQuestARController.cells.plant.spatialMode === 'SCREEN_PINNED'));
    }
    if (panelId === 'cellquest') {
      return isPanelLockedOrPinned('cellquest-animal') || isPanelLockedOrPinned('cellquest-plant');
    }
    if (typeof SpatialPanelManager !== 'undefined') {
      const p = SpatialPanelManager.getPanel(panelId);
      if (p && (p.placementMode === 'POV_LOCKED' || p.placementMode === 'SCREEN_PINNED')) {
        return true;
      }
    }
    return false;
  }
  if (typeof window !== 'undefined') {
    window.isPanelLockedOrPinned = isPanelLockedOrPinned;
  }

  /**
   * Fokus atau bawa panel ke depan (Multi-Module Simultaneous POV Locking Architecture)
   * Mengekalkan semua modul yang telah di-POV Lock agar kekal kelihatan serentak dalam dunia 3D.
   */
  function focusPanel(mod) {
    console.log(`[MultiPanel] 🔍 Fokus ke modul: ${mod}`);
    ARState.activeModule = mod;
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setActivePanel(mod);
    }

    const useSpatialPanel =
      ARState.activePanels.size > 1 ||
      ARState.systemMode === SYSTEM_MODES.POV_SETUP ||
      ARState.systemMode === SYSTEM_MODES.POV_LOCKED ||
      (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.isPanelVisible(mod));

    const collapseEl = (el) => {
      if (!el) return;
      el.classList.add('hidden');
      el.classList.remove('is-visible');
      el.style.zIndex = '2000';
    };

    const expandEl = (el, elevatedZIndex = '2200') => {
      if (!el) return;
      el.classList.remove('hidden');
      el.classList.add('is-visible');
      el.style.opacity = '1';
      el.style.visibility = 'visible';
      el.style.pointerEvents = 'auto';
      el.style.zIndex = elevatedZIndex;
      if (!el.style.left || el.style.left === '0px') {
        const safeBounds = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(el) : null;
        const centerY = safeBounds && Number.isFinite(safeBounds.safeCenterY) ? `${Math.round(safeBounds.safeCenterY)}px` : '54%';
        el.style.left = '50%';
        el.style.top = centerY;
        el.style.transform = 'translate(-50%, -50%)';
      }
    };

    // 1. CELLQUEST 3D MODEL & HUD VISIBILITY (Independent per-cell: cellquest-animal & cellquest-plant)
    const isCQFocused = isCellQuestModuleId(mod);
    const isAnyCQLocked = isPanelLockedOrPinned('cellquest-animal') || isPanelLockedOrPinned('cellquest-plant');
    if (isCQFocused) {
      const targetCellType = resolveCellTypeFromModule(mod);
      if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.setFocusedCell(targetCellType);
      }
      if (DOM.topAppHud) DOM.topAppHud.classList.add('hidden');
      if (DOM.cellquestArHud) {
        DOM.cellquestArHud.classList.remove('hidden', 'is-centered');
        DOM.cellquestArHud.style.left = '';
        DOM.cellquestArHud.style.top = '';
        DOM.cellquestArHud.style.transform = '';
        DOM.cellquestArHud.style.zIndex = '2200';
        DOM.cellquestArHud.style.pointerEvents = 'none';
      }
      if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.applyModelPosition();
        CellQuestARController.updateHUDModeUI();
        if (typeof CellQuestARController.syncExplodedDockForActiveCells === 'function') {
          CellQuestARController.syncExplodedDockForActiveCells(targetCellType);
        }
      }
    } else {
      if (DOM.topAppHud) DOM.topAppHud.classList.remove('hidden');
      if (isAnyCQLocked) {
        // Model 3D Sel yang dikunci kekal kelihatan pada orientasi 3D dunia masing-masing
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.applyModelPosition();
        }
        // Sorok HUD 2D skrin penuh agar sentuhan pada kad video/nota aktif tidak disekat
        if (DOM.cellquestArHud) {
          DOM.cellquestArHud.classList.add('hidden');
          DOM.cellquestArHud.style.pointerEvents = 'none';
        }
      } else {
        if (DOM.cellquestArHud) DOM.cellquestArHud.classList.add('hidden');
      }
    }

    // 2. VIDEO PANEL MANAGEMENT
    if (mod === 'video') {
      if (ARState.anchorVideo) ARState.anchor = ARState.anchorVideo;
      if (useSpatialPanel) {
        collapseEl(DOM.floatingAnchor);
        if (DOM.povCard) DOM.povCard.classList.remove('module-nota', 'module-kuiz', 'module-cellquest', 'module-selbot');
        if (DOM.povBtnChangeContentText) DOM.povBtnChangeContentText.textContent = 'Tukar Video';
        if (ARState.activeVideo) {
          if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
          if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
          syncPOVVideoPlayer(ARState.activeVideo);
        } else {
          if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.remove('hidden');
          if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
          renderPOVVideoCardsList();
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.setPanelVisibility('video', true);
          SpatialPanelManager.syncPanelControlUI('video');
        }
        expandEl(DOM.povPanelVideo, '2200');
      } else {
        collapseEl(DOM.povPanelVideo);
        if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
        if (DOM.activeNotaView) DOM.activeNotaView.classList.add('hidden');
        if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
        if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
        if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');
        if (DOM.cellquestSelectionView) DOM.cellquestSelectionView.classList.add('hidden');
        if (DOM.selbotArView) DOM.selbotArView.classList.add('hidden');
        if (ARState.activeVideo) {
          if (DOM.activePlayerView) DOM.activePlayerView.classList.add('is-active');
          if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
        } else {
          if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'flex';
          if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.syncPanelControlUI('video');
        }
        if (DOM.floatingAnchor) {
          DOM.floatingAnchor.classList.remove('hidden');
          DOM.floatingAnchor.classList.add('is-visible');
          DOM.floatingAnchor.style.zIndex = '2200';
        }
      }
    } else {
      if (isPanelLockedOrPinned('video')) {
        // Video kekal kelihatan di orientasi yang dikunci pada zIndex 2100
        if (DOM.povPanelVideo) {
          DOM.povPanelVideo.classList.remove('hidden');
          DOM.povPanelVideo.classList.add('is-visible');
          DOM.povPanelVideo.style.opacity = '1';
          DOM.povPanelVideo.style.visibility = 'visible';
          DOM.povPanelVideo.style.pointerEvents = 'auto';
          DOM.povPanelVideo.style.zIndex = '2100';
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.setPanelVisibility('video', true);
        }
      } else {
        collapseEl(DOM.povPanelVideo);
      }
    }

    // 3. NOTA PANEL MANAGEMENT
    if (mod === 'nota') {
      if (ARState.anchorNota) ARState.anchor = ARState.anchorNota;
      pauseVideo();
      if (useSpatialPanel) {
        collapseEl(DOM.floatingAnchor);
        if (ARState.activeNote) {
          if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
          if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
          syncPOVNoteContent();
        } else {
          if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.remove('hidden');
          if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
          renderPOVNoteCardsList();
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.setPanelVisibility('nota', true);
          SpatialPanelManager.syncPanelControlUI('nota');
        }
        expandEl(DOM.povPanelNota, '2200');
      } else {
        collapseEl(DOM.povPanelNota);
        if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
        if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');
        if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
        if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
        if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');
        if (DOM.cellquestSelectionView) DOM.cellquestSelectionView.classList.add('hidden');
        if (DOM.selbotArView) DOM.selbotArView.classList.add('hidden');
        if (ARState.activeNote) {
          if (DOM.activeNotaView) DOM.activeNotaView.classList.remove('hidden');
          if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
        } else {
          if (DOM.notaSelectionView) DOM.notaSelectionView.classList.remove('hidden');
          if (DOM.activeNotaView) DOM.activeNotaView.classList.add('hidden');
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.syncPanelControlUI('nota');
        }
        if (DOM.floatingAnchor) {
          DOM.floatingAnchor.classList.remove('hidden');
          DOM.floatingAnchor.classList.add('is-visible');
          DOM.floatingAnchor.style.zIndex = '2200';
        }
      }
    } else {
      if (isPanelLockedOrPinned('nota')) {
        // Nota kekal kelihatan di orientasi yang dikunci pada zIndex 2100
        if (DOM.povPanelNota) {
          DOM.povPanelNota.classList.remove('hidden');
          DOM.povPanelNota.classList.add('is-visible');
          DOM.povPanelNota.style.opacity = '1';
          DOM.povPanelNota.style.visibility = 'visible';
          DOM.povPanelNota.style.pointerEvents = 'auto';
          DOM.povPanelNota.style.zIndex = '2100';
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.setPanelVisibility('nota', true);
        }
      } else {
        collapseEl(DOM.povPanelNota);
      }
    }

    // 4. KUIZ & SELBOT
    if (mod === 'kuiz') {
      if (ARState.anchorKuiz) ARState.anchor = ARState.anchorKuiz;
      pauseVideo();
      if (useSpatialPanel) {
        collapseEl(DOM.floatingAnchor);
        expandEl(DOM.povPanelKuiz, '2200');
      } else {
        collapseEl(DOM.povPanelKuiz);
        if (DOM.floatingAnchor) DOM.floatingAnchor.style.zIndex = '2200';
      }
    } else {
      if (!isPanelLockedOrPinned('kuiz')) collapseEl(DOM.povPanelKuiz);
    }

    if (mod === 'selbot') {
      if (ARState.anchorSelbot) ARState.anchor = ARState.anchorSelbot;
      pauseVideo();
      if (useSpatialPanel) {
        collapseEl(DOM.floatingAnchor);
        expandEl(DOM.povPanelSelbot, '2200');
      } else {
        collapseEl(DOM.povPanelSelbot);
        if (DOM.floatingAnchor) DOM.floatingAnchor.style.zIndex = '2200';
      }
    } else {
      if (!isPanelLockedOrPinned('selbot')) collapseEl(DOM.povPanelSelbot);
    }

    if (isCellQuestModuleId(mod)) {
      pauseVideo();
      collapseEl(DOM.floatingAnchor);
    }

    if (DOM.scannerOverlay && (useSpatialPanel || isCellQuestModuleId(mod) || ARState.activePanels.size > 0)) {
      DOM.scannerOverlay.classList.add('hidden');
    }

    // Highlight active pill
    if (DOM.multiPanelTagsList) {
      const pills = DOM.multiPanelTagsList.querySelectorAll('.multi-pill');
      pills.forEach((p) => {
        if (p.classList.contains(`pill-${mod}`)) {
          p.classList.add('active-focus');
        } else {
          p.classList.remove('active-focus');
        }
      });
    }
  }

  /**
   * Menutup panel secara khusus dari pil atau butang tutup
   */
  function closePanelFromPill(mod) {
    console.log(`[MultiPanel] ❌ Menutup modul dari pil: ${mod}`);
    if (mod === 'video') {
      destroyVideoSession();
    } else if (mod === 'nota') {
      destroyNotaSession();
    } else if (mod === 'kuiz') {
      destroyKuizSession();
    } else if (mod === 'selbot') {
      destroySelbotSession();
    } else if (mod === 'cellquest-animal') {
      destroyCellQuestSession('animal');
    } else if (mod === 'cellquest-plant') {
      destroyCellQuestSession('plant');
    } else if (mod === 'cellquest') {
      destroyCellQuestSession();
    }
  }

  /**
   * Menamatkan sesi CellQuest 3D secara bebas per-sel (animal / plant) tanpa menjejaskan sel lain atau Video/Nota
   */
  function destroyCellQuestSession(cellType) {
    const targetType = cellType || (typeof CellQuestARController !== 'undefined' ? CellQuestARController.focusedCell : 'animal');
    const panelId = (targetType === 'plant') ? 'cellquest-plant' : 'cellquest-animal';
    console.log(`[MultiPanel] 🛑 Menutup sesi CellQuest 3D (${targetType}).`);

    if (typeof CellQuestARController !== 'undefined') {
      if (typeof CellQuestARController.deactivateCell === 'function') {
        CellQuestARController.deactivateCell(targetType);
      } else {
        CellQuestARController.deactivate();
      }
    }

    // Berikan tempoh bertenang 600ms bagi marker yang ditutup sahaja
    if (!ARState.markerCooldown) ARState.markerCooldown = {};
    ARState.markerCooldown[panelId] = Date.now() + 600;
    ARState.markerCooldown[`cellquest_${targetType}`] = Date.now() + 600;

    if (ARState.activePanels.has('cellquest')) {
      ARState.activePanels.delete('cellquest');
    }
    handlePanelClosed(panelId);
  }

  /**
   * Pengendali penutupan panel berpusat (Lifecycle Multi-Panel Konsisten)
   */
  function handlePanelClosed(mod) {
    ARState.activePanels.delete(mod);
    console.log(`[MultiPanel] Modul ${mod} ditutup. Baki modul aktif: ${Array.from(ARState.activePanels).join(', ')}`);

    arrangeMultiPanelSpatialLayout();
    updateMultiPanelUI();

    const nameMap = {
      video: 'Video',
      nota: 'Nota',
      kuiz: 'Kuiz',
      cellquest: 'CellQuest 3D',
      'cellquest-animal': 'Sel Haiwan 3D',
      'cellquest-plant': 'Sel Tumbuhan 3D',
      selbot: 'SelBot AI'
    };
    const modLabel = nameMap[mod] || mod;

    if (ARState.activePanels.size === 0) {
      // 1. Semua modul ditutup: kembali ke keadaan sedia imbas asal
      setScanState(SCAN_STATES.INITIAL_SCAN);
      ARState.pov.active = false;
      if (ARState.pov.rafId) {
        cancelAnimationFrame(ARState.pov.rafId);
        ARState.pov.rafId = null;
      }
      setSystemMode(SYSTEM_MODES.MARKER);
      if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.deactivate();
      }
      if (DOM.scannerOverlay) DOM.scannerOverlay.classList.remove('hidden');
      if (DOM.arMultiPanelBar) DOM.arMultiPanelBar.classList.add('hidden');
      ARState.markerCooldown = {};
      hidePostDetectionGuide();
      resetScannerTipsTimer();
      showToast(`Modul ${modLabel} ditutup. Sedia untuk imbasan baharu.`);
    } else {
      // 2. Masih ada modul aktif lain (cth: Nota masih aktif apabila Video ditutup)
      setScanState(SCAN_STATES.PANEL_ACTIVE);
      const remaining = Array.from(ARState.activePanels)[0];
      ARState.activeModule = remaining;
      focusPanel(remaining);
      const remainingLabel = nameMap[remaining] || remaining;
      showToast(`Modul ${modLabel} ditutup. Modul ${remainingLabel} kekal aktif.`);
    }
  }

  /**
   * Seamless Module Switching Engine (Video ↔ Nota ↔ Kuiz ↔ CellQuest)
   */
  function switchActiveModule(mod) {
    // 🛡️ ISOLATION: When an interactive AR game is ACTIVE or LOADING, protect the session!
    if (GameSessionManager.isGameActive()) {
      if (mod === 'kuiz') {
        console.log('[KotakAR] 🛡️ Sesi permainan kuiz sedang aktif. Pertukaran/render semula disekat.');
        return;
      }
      console.log(`[KotakAR] 🛡️ Permainan "${GameSessionManager.activeGameId}" sedang aktif. Pertukaran ke modul "${mod}" diabaikan.`);
      return;
    }

    if (ARState.activeModule === mod && ARState.activeNote && ARState.activeVideo && ARState.activeQuiz) return;
    console.log(`[KotakAR] 🔄 Pertukaran Modul Aktif: ${ARState.activeModule} ➔ ${mod}`);

    if (mod === 'kuiz') {
      ARState.activeModule = 'kuiz';

      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setActivePanel('kuiz');
        if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) {
          SpatialPanelManager.setPanelVisibility('kuiz', true);
          if (!ARState.activePanels || !ARState.activePanels.has('video')) {
            SpatialPanelManager.setPanelVisibility('video', false);
          }
          if (!ARState.activePanels || !ARState.activePanels.has('nota')) {
            SpatialPanelManager.setPanelVisibility('nota', false);
          }
        }
      }

      // 1. Pause video gracefully without destroying session & manage panel visibility
      if (ARState.activePanels && ARState.activePanels.has('video')) {
        pauseVideo();
      } else {
        hideVideoPanel();
      }
      if (ARState.activePanels && ARState.activePanels.has('nota')) {
        // preserve nota panel in workspace
      } else {
        hideNotaPanel();
      }
      if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED || (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.isPanelVisible('kuiz'))) {
        showKuizPanel();
      } else {
        hideKuizPanel();
      }

      // 2. Point active anchor to anchorKuiz
      if (ARState.anchorKuiz) {
        ARState.anchor = ARState.anchorKuiz;
      }

      // 3. Update category tags to Purple theme
      if (DOM.panelCategoryTag) {
        DOM.panelCategoryTag.classList.remove('tag-nota', 'tag-cellquest', 'tag-selbot');
        DOM.panelCategoryTag.classList.add('tag-kuiz');
      }
      if (DOM.panelCategoryIcon) DOM.panelCategoryIcon.textContent = 'sports_esports';
      if (DOM.panelCategoryText) DOM.panelCategoryText.textContent = '3. Kuiz & Permainan ARSELNEL';

      // Update card containers to Purple theme
      if (DOM.floatingCard) {
        DOM.floatingCard.classList.remove('module-nota', 'module-cellquest', 'module-selbot');
        DOM.floatingCard.classList.add('module-kuiz');
      }
      if (DOM.povCard) {
        DOM.povCard.classList.remove('module-nota', 'module-cellquest', 'module-selbot');
        DOM.povCard.classList.add('module-kuiz');
      }

      // Update button labels
      if (DOM.btnChangeContentText) DOM.btnChangeContentText.textContent = 'Tukar Permainan';
      if (DOM.povBtnChangeContentText) DOM.povBtnChangeContentText.textContent = 'Tukar Permainan';

      // Hide SelBot view in single floating panel
      if (DOM.selbotArView) DOM.selbotArView.classList.add('hidden');
      if (!ARState.activePanels || !ARState.activePanels.has('selbot')) {
        hideSelbotPanel();
      }

      // Hide video views ONLY if video is not an active panel
      if (!ARState.activePanels || !ARState.activePanels.has('video')) {
        if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
        if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
      }

      // Hide note views ONLY if nota is not an active panel
      if (!ARState.activePanels || !ARState.activePanels.has('nota')) {
        if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
        if (DOM.activeNotaView) DOM.activeNotaView.classList.add('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
        if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
      }

      // Hide CellQuest views
      if (DOM.cellquestSelectionView) DOM.cellquestSelectionView.classList.add('hidden');
      if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.add('hidden');

      // Fasa 4D-C: Deactivate direct 3D AR mode when in Kuiz mode ONLY if CellQuest is NOT active in multi-panel
      if (typeof CellQuestARController !== 'undefined' && CellQuestARController.isActive && (!ARState.activePanels || !ARState.activePanels.has('cellquest'))) {
        CellQuestARController.deactivate();
      }

      // Hide MCQ runner and results views (always display the 5 games catalog if no active quiz!)
      if (!ARState.activeQuiz) {
        if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
        if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
      }

      // Ensure 5 Original Games are loaded and rendered
      if (!ARState.games || ARState.games.length === 0) {
        loadGamesCatalog();
      }
      if (!GameSessionManager.isGameActive()) {
        render5GamesCatalog();
        renderPOV5GamesCatalog();
        // Display the 5 Games Catalog in Screen-Pinned floating panel
        if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.remove('hidden');
      }

    } else if (mod === 'nota') {
      ARState.activeModule = 'nota';
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setActivePanel('nota');
        if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) {
          SpatialPanelManager.setPanelVisibility('nota', true);
          if (!ARState.activePanels || !ARState.activePanels.has('video')) {
            SpatialPanelManager.setPanelVisibility('video', false);
          }
          if (!ARState.activePanels || !ARState.activePanels.has('kuiz')) {
            SpatialPanelManager.setPanelVisibility('kuiz', false);
          }
        }
      }

      // 1. Pause video gracefully without destroying session & show nota panel
      if (ARState.activePanels && ARState.activePanels.has('video')) {
        pauseVideo();
      } else {
        hideVideoPanel();
      }
      if (ARState.activePanels && ARState.activePanels.has('kuiz')) {
        // preserve kuiz panel in workspace
      } else {
        hideKuizPanel();
      }
      if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED || (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.isPanelVisible('nota'))) {
        showNotaPanel();
      } else {
        hideNotaPanel();
      }

      // 2. Point active anchor to anchorNota
      if (ARState.anchorNota) {
        ARState.anchor = ARState.anchorNota;
      }

      // 3. Update category tags to Teal theme
      if (DOM.panelCategoryTag) {
        DOM.panelCategoryTag.classList.remove('tag-kuiz', 'tag-cellquest', 'tag-selbot');
        DOM.panelCategoryTag.classList.add('tag-nota');
      }
      if (DOM.panelCategoryIcon) DOM.panelCategoryIcon.textContent = 'auto_stories';
      if (DOM.panelCategoryText) DOM.panelCategoryText.textContent = '2. Nota Interaktif';

      // Update single floating card container to Teal theme (NEVER mutate DOM.povCard which belongs to #pov-panel-video!)
      if (DOM.floatingCard) {
        DOM.floatingCard.classList.remove('module-kuiz', 'module-cellquest', 'module-selbot');
        DOM.floatingCard.classList.add('module-nota');
      }

      // Update single floating card button label (NEVER mutate DOM.povBtnChangeContentText which belongs to #pov-panel-video!)
      if (DOM.btnChangeContentText) DOM.btnChangeContentText.textContent = 'Tukar Nota';
      if (DOM.povBtnChangeContentText) DOM.povBtnChangeContentText.textContent = 'Tukar Video';

      // Hide SelBot view in single floating panel
      if (DOM.selbotArView) DOM.selbotArView.classList.add('hidden');
      if (!ARState.activePanels || !ARState.activePanels.has('selbot')) {
        hideSelbotPanel();
      }

      // Always hide Video views inside the shared single floating panel (#floating-ar-anchor) when switching to Nota!
      if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
      if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');

      // Always hide Quiz views inside the shared single floating panel (#floating-ar-anchor)
      if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
      if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
      if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');

      // Hide CellQuest views
      if (DOM.cellquestSelectionView) DOM.cellquestSelectionView.classList.add('hidden');
      if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.add('hidden');

      // Fasa 4D-C: Deactivate direct 3D AR mode when in Nota mode ONLY if no CellQuest cell is active in multi-panel
      const hasAnyCQInNota = ARState.activePanels && (ARState.activePanels.has('cellquest') || ARState.activePanels.has('cellquest-animal') || ARState.activePanels.has('cellquest-plant'));
      if (typeof CellQuestARController !== 'undefined' && CellQuestARController.isActive && !hasAnyCQInNota) {
        CellQuestARController.deactivate();
      }

      // Ensure notes are loaded and selected (with async race-condition guard!)
      if (!ARState.activeNote) {
        if (!ARState.notes || ARState.notes.length === 0) {
          loadNotesFromCMS().then(() => {
            renderNoteSelectionList();
            renderPOVNoteCardsList();
            if (ARState.activeModule === 'nota' && ARState.notes.length > 0) {
              selectNote(ARState.notes[0]);
            }
          });
        } else {
          renderNoteSelectionList();
          renderPOVNoteCardsList();
          selectNote(ARState.notes[0]);
        }
      } else {
        renderNoteContent();
        syncPOVNoteContent();
        if (DOM.activeNotaView) DOM.activeNotaView.classList.remove('hidden');
        if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
        if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
      }

    } else if (mod === 'video') {
      ARState.activeModule = 'video';
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setActivePanel('video');
        if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) {
          SpatialPanelManager.setPanelVisibility('video', true);
          if (!ARState.activePanels || !ARState.activePanels.has('nota')) {
            SpatialPanelManager.setPanelVisibility('nota', false);
          }
          if (!ARState.activePanels || !ARState.activePanels.has('kuiz')) {
            SpatialPanelManager.setPanelVisibility('kuiz', false);
          }
        }
      }

      if (ARState.activePanels && ARState.activePanels.has('nota')) {
        // preserve nota panel in workspace
      } else {
        hideNotaPanel();
      }
      if (ARState.activePanels && ARState.activePanels.has('kuiz')) {
        // preserve kuiz panel in workspace
      } else {
        hideKuizPanel();
      }
      if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) {
        showVideoPanel();
      }
      resumeVideo();

      // Point active anchor to anchorVideo
      if (ARState.anchorVideo) {
        ARState.anchor = ARState.anchorVideo;
      }

      // Restore category tag to Orange theme
      if (DOM.panelCategoryTag) {
        DOM.panelCategoryTag.classList.remove('tag-nota', 'tag-kuiz', 'tag-cellquest', 'tag-selbot');
      }
      if (DOM.panelCategoryIcon) DOM.panelCategoryIcon.textContent = 'smart_display';
      if (DOM.panelCategoryText) DOM.panelCategoryText.textContent = '1. Video Pembelajaran';

      // Remove Teal/Purple/Blue theme from card containers
      if (DOM.floatingCard) {
        DOM.floatingCard.classList.remove('module-nota', 'module-kuiz', 'module-cellquest', 'module-selbot');
      }
      if (DOM.povCard) {
        DOM.povCard.classList.remove('module-nota', 'module-kuiz', 'module-cellquest', 'module-selbot');
      }

      // Restore button labels
      if (DOM.btnChangeContentText) DOM.btnChangeContentText.textContent = 'Tukar Video';
      if (DOM.povBtnChangeContentText) DOM.povBtnChangeContentText.textContent = 'Tukar Video';

      // Hide SelBot view in single floating panel
      if (DOM.selbotArView) DOM.selbotArView.classList.add('hidden');
      if (!ARState.activePanels || !ARState.activePanels.has('selbot')) {
        hideSelbotPanel();
      }

      // Always hide Nota views inside the shared single floating panel (#floating-ar-anchor) when switching to Video!
      if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
      if (DOM.activeNotaView) DOM.activeNotaView.classList.add('hidden');

      // Always hide Quiz views inside the shared single floating panel (#floating-ar-anchor)
      if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
      if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
      if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');

      // Hide CellQuest views
      if (DOM.cellquestSelectionView) DOM.cellquestSelectionView.classList.add('hidden');
      if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.add('hidden');

      // Fasa 4D-C: Deactivate direct 3D AR mode when in Video mode ONLY if no CellQuest cell is active in multi-panel
      const hasAnyCQInVideo = ARState.activePanels && (ARState.activePanels.has('cellquest') || ARState.activePanels.has('cellquest-animal') || ARState.activePanels.has('cellquest-plant'));
      if (typeof CellQuestARController !== 'undefined' && CellQuestARController.isActive && !hasAnyCQInVideo) {
        CellQuestARController.deactivate();
      }

      if (ARState.activeVideo) {
        if (DOM.activePlayerView) DOM.activePlayerView.classList.add('is-active');
        if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
        if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
        syncPOVVideoPlayer(ARState.activeVideo);
      } else {
        if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'flex';
        if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');
        if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.remove('hidden');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (!DOM.videoCardsScroll || DOM.videoCardsScroll.children.length === 0) {
          renderVideoList();
        }
      }

    } else if (isCellQuestModuleId(mod)) {
      ARState.activeModule = mod;

      // 1. Pause video gracefully without destroying session
      pauseVideo();
      // Only hide DOM panels in legacy single-module mode (no multi-panels active)
      if (ARState.activePanels.size <= 1 && !ARState.activePanels.has('video') && !ARState.activePanels.has('nota') && !ARState.activePanels.has('kuiz') && !ARState.activePanels.has('selbot')) {
        hideVideoPanel();
        hideNotaPanel();
        hideKuizPanel();
        hideSelbotPanel();
      }

      // 2. Point active anchor to anchorCellQuest
      if (ARState.anchorCellQuest) {
        ARState.anchor = ARState.anchorCellQuest;
      }

      // 3. Update category tags to Blue theme
      if (DOM.panelCategoryTag) {
        DOM.panelCategoryTag.classList.remove('tag-nota', 'tag-kuiz', 'tag-selbot');
        DOM.panelCategoryTag.classList.add('tag-cellquest');
      }
      if (DOM.panelCategoryIcon) DOM.panelCategoryIcon.textContent = 'view_in_ar';
      if (DOM.panelCategoryText) DOM.panelCategoryText.textContent = '4. CellQuest 3D';

      // Update card containers to Blue theme
      if (DOM.floatingCard) {
        DOM.floatingCard.classList.remove('module-nota', 'module-kuiz', 'module-selbot');
        DOM.floatingCard.classList.add('module-cellquest');
      }
      if (DOM.povCard) {
        DOM.povCard.classList.remove('module-nota', 'module-kuiz', 'module-selbot');
        DOM.povCard.classList.add('module-cellquest');
      }

      if (DOM.selbotArView) DOM.selbotArView.classList.add('hidden');

      // Hide video views ONLY if video is not an active panel
      if (!ARState.activePanels || !ARState.activePanels.has('video')) {
        if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
        if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
      }

      // Hide note views ONLY if nota is not an active panel
      if (!ARState.activePanels || !ARState.activePanels.has('nota')) {
        if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
        if (DOM.activeNotaView) DOM.activeNotaView.classList.add('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
        if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
      }

      // Hide quiz views ONLY if kuiz is not an active panel
      if (!ARState.activePanels || !ARState.activePanels.has('kuiz')) {
        if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
        if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
        if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');
        if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.add('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
        if (DOM.embeddedGameView) DOM.embeddedGameView.classList.add('hidden');
        if (DOM.povEmbeddedGameView) DOM.povEmbeddedGameView.classList.add('hidden');
      }

      // Fasa 4D-C: HIDE cardboard floating panel & POV panel so 3D model appears DIRECTLY in AR camera view!
      if (!ARState.activePanels || !ARState.activePanels.has('video')) {
        if (DOM.floatingAnchor) {
          DOM.floatingAnchor.classList.remove('is-visible');
          DOM.floatingAnchor.classList.add('hidden');
        }
        if (DOM.povAnchor) {
          DOM.povAnchor.classList.remove('is-visible');
          DOM.povAnchor.classList.add('hidden');
        }
      }

      // Activate Direct 3D CellQuest AR Experience
      if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.activate();
      }
    } else if (mod === 'selbot') {
      ARState.activeModule = 'selbot';

      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setActivePanel('selbot');
        if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) {
          SpatialPanelManager.setPanelVisibility('selbot', true);
          if (!ARState.activePanels || !ARState.activePanels.has('video')) {
            SpatialPanelManager.setPanelVisibility('video', false);
          }
          if (!ARState.activePanels || !ARState.activePanels.has('nota')) {
            SpatialPanelManager.setPanelVisibility('nota', false);
          }
          if (!ARState.activePanels || !ARState.activePanels.has('kuiz')) {
            SpatialPanelManager.setPanelVisibility('kuiz', false);
          }
        }
      }

      if (ARState.activePanels && ARState.activePanels.has('video')) {
        pauseVideo();
      } else {
        hideVideoPanel();
      }
      if (!ARState.activePanels || !ARState.activePanels.has('nota')) {
        hideNotaPanel();
      }
      if (!ARState.activePanels || !ARState.activePanels.has('kuiz')) {
        hideKuizPanel();
      }
      if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED || (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.isPanelVisible('selbot'))) {
        showSelbotPanel();
      }

      // Point active anchor to anchorSelbot
      if (ARState.anchorSelbot) {
        ARState.anchor = ARState.anchorSelbot;
      }

      // Update category tags to SelBot Cyan/Teal/Purple theme
      if (DOM.panelCategoryTag) {
        DOM.panelCategoryTag.classList.remove('tag-nota', 'tag-kuiz', 'tag-cellquest');
        DOM.panelCategoryTag.classList.add('tag-selbot');
      }
      if (DOM.panelCategoryIcon) DOM.panelCategoryIcon.textContent = 'smart_toy';
      if (DOM.panelCategoryText) DOM.panelCategoryText.textContent = '8. SelBot AI — Pembantu Sains Pintar';

      // Update card containers to SelBot theme
      if (DOM.floatingCard) {
        DOM.floatingCard.classList.remove('module-nota', 'module-kuiz', 'module-cellquest');
        DOM.floatingCard.classList.add('module-selbot');
      }
      if (DOM.povCard) {
        DOM.povCard.classList.remove('module-nota', 'module-kuiz', 'module-cellquest');
        DOM.povCard.classList.add('module-selbot');
      }

      // Update button labels
      if (DOM.btnChangeContentText) DOM.btnChangeContentText.textContent = 'Sejarah Chat';
      if (DOM.povBtnChangeContentText) DOM.povBtnChangeContentText.textContent = 'Sejarah Chat';

      // Hide video/nota/kuiz/cellquest views inside #floating-card-container
      if (DOM.videoSelectionView) DOM.videoSelectionView.style.display = 'none';
      if (DOM.activePlayerView) DOM.activePlayerView.classList.remove('is-active');
      if (DOM.notaSelectionView) DOM.notaSelectionView.classList.add('hidden');
      if (DOM.activeNotaView) DOM.activeNotaView.classList.add('hidden');
      if (DOM.kuizSelectionView) DOM.kuizSelectionView.classList.add('hidden');
      if (DOM.activeKuizView) DOM.activeKuizView.classList.add('hidden');
      if (DOM.kuizResultView) DOM.kuizResultView.classList.add('hidden');
      if (DOM.embeddedGameView) DOM.embeddedGameView.classList.add('hidden');
      if (DOM.cellquestSelectionView) DOM.cellquestSelectionView.classList.add('hidden');

      if (typeof CellQuestARController !== 'undefined' && CellQuestARController.isActive && (!ARState.activePanels || !ARState.activePanels.has('cellquest'))) {
        CellQuestARController.deactivate();
      }

      // Reveal SelBot AI view inside floating card
      if (DOM.selbotArView) {
        DOM.selbotArView.classList.remove('hidden');
      }
      SelBotARController.init();
    }

    // Fasa 4C.3: Update dynamic scanner prompt whenever active module changes
    if (ARSessionRecoveryManager && typeof ARSessionRecoveryManager.updateScannerUI === 'function') {
      ARSessionRecoveryManager.updateScannerUI();
    }
  }

  /**
   * ========================================================
   * FASA 4D-C: CELLQUEST 3D DIRECT CAMERA AR ENGINE
   * Renders Animal & Plant Cell 3D Models DIRECTLY in camera view
   * Supports 360° Orbit, Pinch-Zoom, Organelle Raycasting, Emissive
   * Highlighting, and KSSM Tingkatan 1 Info Card Presentation.
   * ========================================================
   */
  const CELLQUEST_ORGANELLES = {
    membrane: {
      name: 'Membran Sel',
      icon: '🫧',
      category: 'Lapisan Kawalan Separa Telap',
      description: 'Lapisan nipis yang mengelilingi sel. Membran mengawal pergerakan bahan masuk dan keluar sel.',
      analogy: 'Seperti pintu pagar keselamatan yang memeriksa dan mengawal keluar masuk pelawat.',
      fact: 'Membran sel bersifat separa telap dan terdapat pada kedua-dua sel haiwan dan sel tumbuhan.'
    },
    cytoplasm: {
      name: 'Sitoplasma',
      icon: '💧',
      category: 'Medium Jeli Biokimia',
      description: 'Bahan seperti jeli yang mengisi ruang di dalam sel. Banyak tindak balas biokimia sel berlaku dalam sitoplasma.',
      analogy: 'Seperti lantai kilang tempat semua mesin dan pekerja sel beroperasi menjalankan tugas.',
      fact: 'Organel sel terapung di dalam sitoplasma yang kaya dengan air, garam dan protein terlarut.'
    },
    nucleus: {
      name: 'Nukleus',
      icon: '🧬',
      category: 'Pusat Kawalan & Bahan Genetik',
      description: 'Mengawal semua aktiviti sel dan mengandungi bahan genetik (DNA).',
      analogy: 'Nukleus seperti pusat kawalan atau ibu pejabat sel yang menyelaraskan semua aktiviti.',
      fact: 'Nukleus menyimpan maklumat genetik (DNA) yang diwarisi daripada induk kepada anak.'
    },
    nucleolus: {
      name: 'Nukleolus',
      icon: '🔮',
      category: 'Tapak Pembentukan Ribosom',
      description: 'Struktur tumpat di dalam nukleus yang menghasilkan komponen ribosom (rRNA) untuk sintesis protein.',
      analogy: 'Seperti bengkel khusus di dalam ibu pejabat yang membina mesin pencetak protein (ribosom).',
      fact: 'Nukleolus tidak mempunyai membran tersendiri dan kelihatan gelap di bawah mikroskop elektron.'
    },
    mitochondria: {
      name: 'Mitokondrion',
      icon: '⚡',
      category: 'Penjana Tenaga Sel (ATP)',
      description: 'Mitokondrion ialah tapak respirasi sel untuk membebaskan tenaga dalam bentuk ATP daripada glukosa.',
      analogy: 'Seperti stesen janakuasa elektrik yang membekalkan tenaga kepada seluruh bandar.',
      fact: 'Bentuknya bujur dengan lipatan membran dalam (krista) untuk memaksimumkan luas permukaan respirasi.'
    },
    wall: {
      name: 'Dinding Sel',
      icon: '🧱',
      category: 'Sokongan Struktur Tegar',
      description: 'Lapisan tegar di luar membran sel tumbuhan. Dinding sel menyokong dan melindungi sel serta mengekalkan bentuk tetapnya.',
      analogy: 'Seperti tembok kubu batu yang kukuh melindungi struktur bangunan daripada runtuh.',
      fact: 'Dinding sel tumbuhan terutamanya terdiri daripada gentian selulosa yang kuat dan tegar.'
    },
    chloroplast: {
      name: 'Kloroplas',
      icon: '☀️',
      category: 'Tapak Fotosintesis Hijau',
      description: 'Mengandungi pigmen klorofil dan menjadi tapak fotosintesis untuk menghasilkan glukosa menggunakan tenaga cahaya matahari.',
      analogy: 'Seperti panel solar yang menyerap cahaya suria untuk menghasilkan tenaga makanan.',
      fact: 'Kloroplas terdapat dalam sel tumbuhan hijau sahaja dan tiada dalam sel haiwan.'
    },
    vacuole: {
      name: 'Vakuol',
      icon: '💧',
      category: 'Penyimpanan Sap Sel',
      description: 'Menyimpan sap sel (air, gula dan mineral) serta mengekalkan kesegahan (turgiditi) sel tumbuhan.',
      analogy: 'Seperti tangki simpanan air yang mengekalkan tekanan dan membekalkan cecair berterusan.',
      fact: 'Vakuol tumbuhan bersaiz besar (vakuol pusat), manakala vakuol sel haiwan kecil dan sementara.'
    },
    er: {
      name: 'Retikulum Endoplasma',
      icon: '🛤️',
      category: 'Rangkaian Pengangkutan Sel',
      description: 'Rangkaian kantung membran dalam sel yang mengangkut bahan sintesis seperti protein dan lipid.',
      analogy: 'Seperti sistem lebuh raya atau koridor dalaman yang menghubungkan bahagian-bahagian kilang.',
      fact: 'Jenis kasar mempunyai ribosom pada permukaannya manakala jenis licin tiada ribosom.'
    },
    golgi: {
      name: 'Jasad Golgi',
      icon: '📦',
      category: 'Pusat Pembungkusan & Rembesan',
      description: 'Mengubah suai, menyusun dan membungkus protein serta bahan sel sebelum dihantar ke destinasi tertentu.',
      analogy: 'Seperti pejabat pos atau pusat kurier bungkusan yang membungkus dan mengepos barangan.',
      fact: 'Terdiri daripada timbunan kantung pipih bermembran yang dipanggil sisterna.'
    },
    ribosome: {
      name: 'Ribosom',
      icon: '🟣',
      category: 'Sintesis Protein',
      description: 'Struktur halus yang terlibat dalam sintesis protein sel daripada asid amino.',
      analogy: 'Seperti mesin pencetak atau tukang bina mikro yang menghasilkan bahan binaan sel.',
      fact: 'Ribosom ialah organel yang paling seni dan terdapat secara bebas atau melekat pada RE kasar.'
    },
    centrioles: {
      name: 'Sentriol',
      icon: '🧭',
      category: 'Pembahagian Sel Haiwan',
      description: 'Sepasang struktur silinder kecil yang membantu pembentukan gentian gelendong semasa pembahagian sel haiwan.',
      analogy: 'Seperti tali penarik atau kabel sauh yang menarik kromosom ke kutub bertentangan.',
      fact: 'Sentriol hadir dalam kebanyakan sel haiwan tetapi lazimnya tiada dalam sel tumbuhan aras tinggi.'
    },
    lysosome: {
      name: 'Lisosom',
      icon: '🫧',
      category: 'Pelupusan Sisa & Pertahanan',
      description: 'Vesikel bermembran yang mengandungi enzim hidrolitik untuk mencerna zarah makanan atau menguraikan komponen sel usang.',
      analogy: 'Seperti lori pelupusan sampah atau loji kitar semula yang memusnahkan sisa buangan.',
      fact: 'Lisosom membantu sel mempertahankan diri daripada jangkitan bakteria dengan mencernanya.'
    }
  };

  const ANIMAL_MESH_MAP = {
    CellBody_Inner: 'cytoplasm',
    CellBody_Outer: 'membrane',
    Centrioles_01: 'centrioles',
    Centrioles_02: 'centrioles',
    EndoplasmicReticulum: 'er',
    GolgiApparatus: 'golgi',
    Lysosome_01: 'lysosome',
    Lysosome_02: 'lysosome',
    Mitochondria_OuterMembrane: 'mitochondria',
    Mitochondrion: 'mitochondria',
    Nucleus: 'nucleus',
    Nucleus_Cutaway: 'nucleus',
    Nucleus_Inner: 'nucleus',
    Nucleus_Outer: 'nucleus',
    Sphere001: 'cytoplasm',
    'Sphere.001': 'cytoplasm'
  };

  const PLANT_HOTSPOTS = [
    { id: 'wall', pos: [1.32, 0.45, 0.82], radius: 0.22 },
    { id: 'membrane', pos: [1.18, 0.15, 0.72], radius: 0.18 },
    { id: 'vacuole', pos: [-0.05, 0.18, -0.05], radius: 0.35 },
    { id: 'nucleus', pos: [0.72, 0.36, -0.48], radius: 0.28 },
    { id: 'chloroplast', pos: [-0.82, 0.48, 0.65], radius: 0.24 },
    { id: 'chloroplast', pos: [-0.75, -0.35, -0.55], radius: 0.22 },
    { id: 'mitochondria', pos: [0.55, -0.32, 0.25], radius: 0.20 },
    { id: 'mitochondria', pos: [-0.60, -0.28, 0.20], radius: 0.18 },
    { id: 'cytoplasm', pos: [-0.58, 0.12, 0.58], radius: 0.22 },
    { id: 'er', pos: [0.42, 0.62, -0.25], radius: 0.20 },
    { id: 'golgi', pos: [0.52, -0.08, 0.30], radius: 0.18 },
    { id: 'ribosome', pos: [-0.88, 0.50, 0.78], radius: 0.16 }
  ];

  const CellQuestARController = {
    isActive: false,
    focusedCell: 'animal', // 'animal' | 'plant' (sel yang sedang difokuskan oleh HUD & kawalan)
    showLabels: false,
    selectedOrganelleId: null,
    interactiveObjects: [],
    cachedGltfScenes: { animal: null, plant: null },
    isAutoRotating: false,
    raycaster: null,
    pointer: null,
    isPointerDown: false,
    pointerStart: { x: 0, y: 0, time: 0 },
    lastMove: { x: 0, y: 0 },
    touchMode: 'ROTATE',
    fixedScreenDepth: 2.8,
    pinnedBasePos: new THREE.Vector3(0, 0, -2.8),
    pinnedBaseScale: new THREE.Vector3(1, 1, 1),
    pinnedBaseQuat: new THREE.Quaternion(0, 0, 0, 1),
    pinnedGroup: null,
    isPinnedBeforePOV: false,
    lastPointerEventStr: 'sedia',
    glbLoadStatus: 'Belum Mula',
    currentBoundsStr: '-',
    currentRadiusStr: '-',
    hasTargetLock: false,
    debugCubeMesh: null,
    _lightsAdded: false,
    _pointerListenersInit: false,

    // Fasa 5 Strict Isolation & Independent Per-Cell 3DoF Architecture
    cells: {
      animal: {
        type: 'animal',
        panelId: 'cellquest-animal',
        markerIndex: 3,
        label: 'Sel Haiwan 3D',
        rootGroup: null,
        modelHolder: null,
        anchorGroup: null,
        hologramPedestal: null,
        isDetected: false,
        isActive: false,
        isVisible: false,
        loaded: false,
        trackingState: 'IDLE', // 'IDLE' | 'MARKER_TRACKED' | 'MARKER_LOST'
        spatialMode: 'MARKER_MODE', // 'MARKER_MODE' | 'SCREEN_PINNED' | 'POV_SETUP' | 'POV_LOCKED'
        previousModeBeforePOV: 'MARKER_MODE',
        povAnchorQuat: null,
        povAnchorWorldVector: null,
        povAnchorHeading: { yaw: 0, pitch: 0 },
        lastDeltaYaw: 0,
        lastDeltaPitch: 0,
        lastVCam: null,
        frustumStatus: 'Tidak Aktif',
        rotation: { x: 0, y: 0 },
        scale: 1.0,
        baseFitScale: 1.0,
        dragOffset: new THREE.Vector2(0, 0),
        targetDragOffset: new THREE.Vector2(0, 0),
        dragStartOffset: { x: 0, y: 0 },
        isDragging: false,
        dragFrozenNdc: null,
        highlightRing: null,
        labelsGroup: null,
        fitGroup: null
      },
      plant: {
        type: 'plant',
        panelId: 'cellquest-plant',
        markerIndex: 4,
        label: 'Sel Tumbuhan 3D',
        rootGroup: null,
        modelHolder: null,
        anchorGroup: null,
        hologramPedestal: null,
        isDetected: false,
        isActive: false,
        isVisible: false,
        loaded: false,
        trackingState: 'IDLE',
        spatialMode: 'MARKER_MODE',
        previousModeBeforePOV: 'MARKER_MODE',
        povAnchorQuat: null,
        povAnchorWorldVector: null,
        povAnchorHeading: { yaw: 0, pitch: 0 },
        lastDeltaYaw: 0,
        lastDeltaPitch: 0,
        lastVCam: null,
        frustumStatus: 'Tidak Aktif',
        rotation: { x: 0, y: 0 },
        scale: 1.0,
        baseFitScale: 1.0,
        dragOffset: new THREE.Vector2(0, 0),
        targetDragOffset: new THREE.Vector2(0, 0),
        dragStartOffset: { x: 0, y: 0 },
        isDragging: false,
        dragFrozenNdc: null,
        highlightRing: null,
        labelsGroup: null,
        fitGroup: null
      }
    },

    // Helper: Dapatkan objek state bagi sel semasa atau tertentu
    getCell(cellType) {
      const t = (cellType === 'plant') ? 'plant' : ((cellType === 'animal') ? 'animal' : this.focusedCell);
      return this.cells[t] || this.cells.animal;
    },

    // Backwards-compatible aliases delegating to independent per-cell objects
    get cellState() { return this.cells; },
    get displayMode() { return this.focusedCell; },
    set displayMode(val) { if (val === 'animal' || val === 'plant') this.focusedCell = val; },
    get selectedCell() { return this.focusedCell; },
    set selectedCell(val) { if (val === 'animal' || val === 'plant') this.focusedCell = val; },
    get activeCellType() { return this.focusedCell; },
    set activeCellType(val) { if (val === 'animal' || val === 'plant') this.focusedCell = val; },
    get rootGroup() { return this.getCell().rootGroup; },
    set rootGroup(val) { if (val === null) { this.cells.animal.rootGroup = null; this.cells.plant.rootGroup = null; } else { this.getCell().rootGroup = val; } },
    get modelHolder() { return this.getCell().modelHolder; },
    set modelHolder(val) { if (val === null) { this.cells.animal.modelHolder = null; this.cells.plant.modelHolder = null; } else { this.getCell().modelHolder = val; } },
    get animalHolder() { return this.cells.animal.modelHolder; },
    get plantHolder() { return this.cells.plant.modelHolder; },
    get anchorGroup() { return this.getCell().anchorGroup; },
    set anchorGroup(val) { this.getCell().anchorGroup = val; },
    get hologramPedestal() { return this.getCell().hologramPedestal; },
    set hologramPedestal(val) { if (val === null) { this.cells.animal.hologramPedestal = null; this.cells.plant.hologramPedestal = null; } else { this.getCell().hologramPedestal = val; } },
    get trackingState() { return this.getCell().trackingState; },
    set trackingState(val) { this.getCell().trackingState = val; },
    get spatialMode() { return this.getCell().spatialMode; },
    set spatialMode(val) { this.getCell().spatialMode = val; },
    get previousModeBeforePOV() { return this.getCell().previousModeBeforePOV; },
    set previousModeBeforePOV(val) { this.getCell().previousModeBeforePOV = val; },
    get dragOffset() { return this.getCell().dragOffset; },
    get povAnchorQuat() { return this.getCell().povAnchorQuat; },
    set povAnchorQuat(val) { this.getCell().povAnchorQuat = val; },
    get povAnchorWorldVector() { return this.getCell().povAnchorWorldVector; },
    set povAnchorWorldVector(val) { this.getCell().povAnchorWorldVector = val; },
    get povAnchorHeading() { return this.getCell().povAnchorHeading; },
    set povAnchorHeading(val) { this.getCell().povAnchorHeading = val; },
    get lastDeltaYaw() { return this.getCell().lastDeltaYaw; },
    set lastDeltaYaw(val) { this.getCell().lastDeltaYaw = val; },
    get lastDeltaPitch() { return this.getCell().lastDeltaPitch; },
    set lastDeltaPitch(val) { this.getCell().lastDeltaPitch = val; },
    get frustumStatus() { return this.getCell().frustumStatus; },
    set frustumStatus(val) { this.getCell().frustumStatus = val; },
    get hasLoadedAnimal() { return this.cells.animal.loaded; },
    set hasLoadedAnimal(val) { this.cells.animal.loaded = !!val; },
    get hasLoadedPlant() { return this.cells.plant.loaded; },
    set hasLoadedPlant(val) { this.cells.plant.loaded = !!val; },
    get mode() { return this.spatialMode === 'MARKER_MODE' ? 'MARKER_TRACKED' : this.spatialMode; },
    set mode(val) { this.spatialMode = (val === 'MARKER_TRACKED') ? 'MARKER_MODE' : val; },

    init(scene, anchorGroup, camera, renderer) {
      // Always keep scene/camera/renderer references fresh (handles MindAR restart / late init)
      if (scene || ARState.scene) this.scene = scene || ARState.scene;
      if (camera || ARState.camera) this.camera = camera || ARState.camera;
      if (renderer || ARState.renderer) this.renderer = renderer || ARState.renderer;
      if (this.renderer && window.THREE) {
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 0.95;
      }
      if (this.scene && this.camera && !this.scene.children.includes(this.camera)) {
        this.scene.add(this.camera);
      }
      if (this.cells.animal.rootGroup && this.cells.plant.rootGroup) return; // Prevent multiple attachments
      this.scene = this.scene || (window.THREE ? new THREE.Scene() : null);
      this.camera = this.camera || (window.THREE ? new THREE.PerspectiveCamera(36, 1, 0.05, 1000) : null);
      this.renderer = this.renderer || null;
      if (this.scene && this.camera && !this.scene.children.includes(this.camera)) {
        this.scene.add(this.camera);
      }

      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2();

      const animalAnchorGrp = (ARState.anchorCellQuestAnimal && ARState.anchorCellQuestAnimal.group)
        ? ARState.anchorCellQuestAnimal.group
        : (anchorGroup || (window.THREE ? new THREE.Group() : null));
      const plantAnchorGrp = (ARState.anchorCellQuestPlant && ARState.anchorCellQuestPlant.group)
        ? ARState.anchorCellQuestPlant.group
        : (window.THREE ? new THREE.Group() : null);

      const setupCellRoot = (cell, targetAnchorGrp) => {
        if (cell.rootGroup) return;
        cell.anchorGroup = targetAnchorGrp;
        cell.rootGroup = new THREE.Group();
        cell.rootGroup.name = `CellQuestAR_RootGroup_${cell.type}`;
        cell.rootGroup.visible = false; // Tersembunyi sehingga marker sel ini sendiri dikesan

        cell.modelHolder = new THREE.Group();
        cell.modelHolder.name = `CellQuestAR_ModelHolder_${cell.type}`;
        cell.rootGroup.add(cell.modelHolder);

        // Pencahayaan seimbang diuruskan sekali pada peringkat scene utama (mengelakkan pendedahan berlebihan)

        cell.hologramPedestal = createCellQuestHologramPedestal();
        if (cell.hologramPedestal && cell.hologramPedestal.group) {
          cell.rootGroup.add(cell.hologramPedestal.group);
        }

        if (targetAnchorGrp) {
          targetAnchorGrp.add(cell.rootGroup);
        } else if (this.scene) {
          this.scene.add(cell.rootGroup);
        }
      };

      setupCellRoot(this.cells.animal, animalAnchorGrp);
      setupCellRoot(this.cells.plant, plantAnchorGrp);

      this.pinnedGroup = new THREE.Group();
      this.pinnedGroup.name = 'CellQuestAR_PinnedGroup';
      if (this.scene) {
        this.scene.add(this.pinnedGroup);
      }

      if (!this._pointerListenersInit) {
        this._pointerListenersInit = true;
        this.initPointerInteractions();
      }
      console.log('[CellQuestAR] Engine diinisialisasi dengan Seni Bina Bebas Per-Sel (Animal & Plant Independent 3DoF)');
    },

    initPointerInteractions() {
      const activePointers = new Map();
      let pinchStartDist = 0;
      let pinchStartScale = 1.0;

      const isHUDElement = (el) => {
        if (!el || typeof el.closest !== 'function') return false;
        return !!(
          el.closest('#cq-bottom-controls') ||
          el.closest('#cq-bottom-pov-dock') ||
          el.closest('.cq-hud-header') ||
          el.closest('#cq-pov-setup-banner') ||
          el.closest('#cq-compare-modal') ||
          el.closest('#cq-organelle-card') ||
          el.closest('.pov-spatial-panel') ||
          el.closest('.floating-ar-anchor') ||
          el.closest('#ar-multi-panel-bar') ||
          el.closest('.ar-top-hud') ||
          el.closest('#diagnostics-drawer') ||
          el.closest('#ar-toast') ||
          el.closest('.guided-tour-spotlight-overlay') ||
          el.closest('.guided-tour-tooltip') ||
          el.closest('#arselnel-inspect-gesture-layer') ||
          el.closest('#arselnel-inspector-bar') ||
          el.closest('#arselnel-exploded-dock')
        );
      };

      window.addEventListener('pointerdown', (e) => {
        if (!this.isActive) return;
        if (isHUDElement(e.target)) return;

        activePointers.set(e.pointerId, {
          x: e.clientX,
          y: e.clientY,
          startX: e.clientX,
          startY: e.clientY,
          dragStarted: false,
          time: performance.now()
        });

        this.isPointerDown = true;
        this.lastMove = { x: e.clientX, y: e.clientY };

        const targetState = this.cellState && this.cellState[this.selectedCell];

        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          pinchStartScale = targetState ? targetState.scale : 1.0;
        }

        this.lastPointerEventStr = `down (${Math.round(e.clientX)},${Math.round(e.clientY)}) [ptr:${activePointers.size}]`;
      }, { passive: true });

      window.addEventListener('pointermove', (e) => {
        if (!this.isActive || !this.isPointerDown) return;
        const ptr = activePointers.get(e.pointerId);
        if (!ptr) return;

        ptr.x = e.clientX;
        ptr.y = e.clientY;

        const targetState = this.cellState && this.cellState[this.selectedCell];
        if (!targetState) return;

        if (activePointers.size === 2 && pinchStartDist > 0) {
          const pts = Array.from(activePointers.values());
          const curDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const factor = curDist / pinchStartDist;
          targetState.scale = Math.max(0.45, Math.min(2.8, pinchStartScale * factor));
          if (targetState.modelHolder) targetState.modelHolder.scale.setScalar(targetState.scale);
          this.lastPointerEventStr = `pinch (${Math.round(targetState.scale * 100)}%)`;
          if (e.cancelable) e.preventDefault();
          return;
        }

        if (activePointers.size === 1) {
          const rawDx = e.clientX - ptr.startX;
          const rawDy = e.clientY - ptr.startY;
          const moved = Math.hypot(rawDx, rawDy);

          if (!ptr.dragStarted && moved > 6) {
            ptr.dragStarted = true;
          }

          if (ptr.dragStarted) {
            // 1-finger touch is strictly 3D model rotation; spatial placement uses device orientation (POV_SETUP)
            const dx = e.clientX - this.lastMove.x;
            const dy = e.clientY - this.lastMove.y;
            targetState.rotation.y += dx * 0.01;
            targetState.rotation.x = Math.max(-Math.PI * 0.45, Math.min(Math.PI * 0.45, targetState.rotation.x + dy * 0.01));
            const holder = (this.selectedCell === 'animal') ? this.animalHolder : this.plantHolder;
            if (holder) {
              holder.rotation.y = targetState.rotation.y;
              holder.rotation.x = targetState.rotation.x;
            }
            if (e.cancelable) e.preventDefault();
          }
          this.lastMove = { x: e.clientX, y: e.clientY };
        }
      }, { passive: false });

      const handlePointerEnd = (e) => {
        if (!this.isActive) return;
        const ptr = activePointers.get(e.pointerId);
        if (ptr) {
          const totalMoved = Math.hypot(e.clientX - ptr.startX, e.clientY - ptr.startY);
          const duration = performance.now() - ptr.time;
          const wasDrag = ptr.dragStarted;
          if (!wasDrag && totalMoved < 8 && duration < 380 && activePointers.size === 1) {
            this.handleTapRaycast(e.clientX, e.clientY);
            this.lastPointerEventStr = `tap (${Math.round(e.clientX)},${Math.round(e.clientY)})`;
          }
          activePointers.delete(e.pointerId);
        }
        if (activePointers.size === 0) {
          this.isPointerDown = false;
          pinchStartDist = 0;
        }
      };

      window.addEventListener('pointerup', handlePointerEnd, { passive: true });
      window.addEventListener('pointercancel', (e) => {
        activePointers.delete(e.pointerId);
        if (activePointers.size === 0) {
          this.isPointerDown = false;
          pinchStartDist = 0;
        }
      }, { passive: true });

      // Desktop Mouse Wheel for zoom
      window.addEventListener('wheel', (e) => {
        if (!this.isActive) return;
        if (isHUDElement(e.target)) return;
        if (e.cancelable) e.preventDefault();
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        this.adjustZoom(factor);
      }, { passive: false });
    },

    handleTapRaycast(clientX, clientY) {
      if (!this.renderer || !this.camera) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      // Ensure camera and scene matrices are fresh after marker <-> POV_LOCKED reparenting
      if (this.scene) this.scene.updateMatrixWorld(true);
      this.camera.updateMatrixWorld(true);
      this.raycaster.setFromCamera(this.pointer, this.camera);

      const inspActive = !!(this.organelleInspector && this.organelleInspector.active);
      const inspectedCell = inspActive ? this.organelleInspector.cellType : null;
      if (inspActive && this.organelleInspector.lastGestureEndTime && (performance.now() - this.organelleInspector.lastGestureEndTime) < 280) {
        return; // Suppress ghost click immediately after inspection drag/pinch
      }
      const isActuallyVisible = (obj) => {
        for (let cur = obj; cur; cur = cur.parent) {
          if (cur.visible === false) return false;
        }
        return true;
      };
      const testHolders = [];
      ['animal', 'plant'].forEach((type) => {
        if (inspActive && type === inspectedCell) return; // Exclude inspected cell's hidden original meshes
        const c = this.cells[type];
        if (c && c.isActive && c.rootGroup && c.rootGroup.visible && c.modelHolder && c.modelHolder.visible) {
          testHolders.push(c.modelHolder);
        }
      });
      if (!inspActive && testHolders.length === 0) {
        if (this.animalHolder && this.animalHolder.visible) testHolders.push(this.animalHolder);
        if (this.plantHolder && this.plantHolder.visible) testHolders.push(this.plantHolder);
      }
      if (inspActive && testHolders.length === 0) return;

      const rawHits = this.raycaster.intersectObjects(testHolders, true);
      const hits = rawHits.filter(h => h && h.object && isActuallyVisible(h.object));
      if (inspActive && hits.length === 0) return;

      if (hits.length > 0) {
        const resolveHitMeta = (hit) => {
          let organelleId = null;
          let detectedCellType = null;
          let pickable = false;
          for (let obj = hit.object; obj && obj !== this.modelHolder; obj = obj.parent) {
            if (!organelleId && obj.userData && obj.userData.id) {
              organelleId = obj.userData.id;
              pickable = obj.userData.pickable !== false;
            }
            if (!detectedCellType && obj.userData && obj.userData.cellType) {
              detectedCellType = obj.userData.cellType;
            }
            if (!detectedCellType) {
              if (obj === this.animalHolder) detectedCellType = 'animal';
              if (obj === this.plantHolder) detectedCellType = 'plant';
            }
          }
          const mat = hit.object && hit.object.material
            ? (Array.isArray(hit.object.material) ? hit.object.material[0] : hit.object.material)
            : null;
          const isTransparent = !!(mat && (mat.transparent || (typeof mat.opacity === 'number' && mat.opacity < 0.95)));
          return { hit, organelleId, detectedCellType, pickable, isTransparent };
        };

        const STRUCTURAL_CONTAINER_IDS = new Set(['wall', 'membrane', 'cytoplasm']);
        const resolvedHits = hits.map(resolveHitMeta);
        const verifiedHits = resolvedHits.filter(h => h.pickable && h.organelleId && CELLQUEST_ORGANELLES[h.organelleId]);

        let chosen = verifiedHits[0] || resolvedHits[0];
        if (verifiedHits.length > 1) {
          const first = verifiedHits[0];
          // If ray first hits a transparent mesh or large container (wall/membrane/cytoplasm),
          // prioritize an internal organelle directly behind it along the same ray.
          if (first.isTransparent || STRUCTURAL_CONTAINER_IDS.has(first.organelleId)) {
            const internalHit = verifiedHits.find(h =>
              !STRUCTURAL_CONTAINER_IDS.has(h.organelleId) &&
              (h.hit.distance - first.hit.distance) <= 0.65
            );
            if (internalHit) chosen = internalHit;
          }
        }

        let detectedCellType = chosen.detectedCellType;
        let organelleId = (chosen.pickable && chosen.organelleId) ? chosen.organelleId : null;

        if (!detectedCellType) {
          detectedCellType = (this.displayMode === 'plant') ? 'plant' : 'animal';
        }

        // Alihkan tumpuan kawalan secara automatik ke sel yang disentuh apabila kedua-dua sel aktif
        if (detectedCellType && this.focusedCell !== detectedCellType && this.cells[detectedCellType] && this.cells[detectedCellType].isActive) {
          this.setFocusedCell(detectedCellType);
        }

        if (organelleId && CELLQUEST_ORGANELLES[organelleId]) {
          console.log('[CellQuestAR] 🎯 Organel dipilih:', organelleId, 'pada sel:', detectedCellType);
          this.selectOrganelle(organelleId, detectedCellType);
        } else {
          const cellLabel = (detectedCellType === 'animal') ? 'Sel Haiwan' : 'Sel Tumbuhan';
          showToast(`✨ ${cellLabel} dipilih. Ketik bahagian organel untuk maklumat terperinci.`, 1600);
          this.clearSelection();
        }
      } else {
        this.clearSelection();
      }
    },

    setFocusedCell(cellType) {
      if (cellType !== 'animal' && cellType !== 'plant') return;
      this.focusedCell = cellType;
      const cell = this.cells[cellType];
      if (DOM.cqHudCellName) {
        DOM.cqHudCellName.textContent = cell.label;
      }
      this.updateHUDModeUI();
      this.updateModelsLayout();
      this.syncExplodedDockForActiveCells(cellType);
      try {
        if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
          window.ARSELNEL_ADAPTIVE_UI.syncContext({ activeModule: cell.panelId });
        }
      } catch (_) {}
    },

    activate(cellType) {
      const targetType = (cellType === 'plant' || cellType === 'animal') ? cellType : this.focusedCell;
      this.focusedCell = targetType;
      const cell = this.cells[targetType];
      cell.isActive = true;
      this.isActive = true;
      document.body.classList.add('cellquest-active'); // Enables pointer events on canvas & stabilizes touch

      // Only hide legacy cardboard floating panel if no other multi-panels are active
      if (ARState.activePanels.size <= 1 && !ARState.activePanels.has('video') && !ARState.activePanels.has('nota') && !ARState.activePanels.has('kuiz')) {
        if (DOM.floatingAnchor) DOM.floatingAnchor.classList.add('hidden');
        if (DOM.povAnchor) DOM.povAnchor.classList.add('hidden');
      }
      if (DOM.scannerOverlay) DOM.scannerOverlay.classList.add('hidden');

      // 🛡️ CRITICAL UI FIX: Hide .ar-top-hud when CellQuest HUD is active so top bars never overlap
      if (DOM.topAppHud) {
        DOM.topAppHud.classList.add('hidden');
      }

      // Show CellQuest AR HUD with compact title for focused cell only
      if (DOM.cellquestArHud) DOM.cellquestArHud.classList.remove('hidden');
      if (DOM.cqHudCellName) DOM.cqHudCellName.textContent = cell.label;

      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setPanelLoaded(cell.panelId, true);
        SpatialPanelManager.setPanelVisibility(cell.panelId, true);
        SpatialPanelManager.setPanelLoaded('cellquest', true);
        SpatialPanelManager.setPanelVisibility('cellquest', true);
      }

      // Position models independently
      this.applyModelPosition();
      this.updateHUDModeUI();

      // Load ONLY the targeted cell if not yet loaded (STRICT ISOLATION)
      if (!cell.loaded) {
        this.loadSingleCell(targetType);
      } else {
        this.syncExplodedDockForActiveCells(targetType);
      }
      try {
        if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
          window.ARSELNEL_ADAPTIVE_UI.syncContext({ activeModule: cell.panelId });
        }
      } catch (_) {}
      updateDiagnosticsData();
      console.log(`[CellQuestAR] Mod Direct 3D AR Aktif (${cell.label})`);
    },

    deactivateCell(cellType) {
      const targetType = (cellType === 'plant' || cellType === 'animal') ? cellType : this.focusedCell;
      const cell = this.cells[targetType];
      if (!cell) return;

      cell.isActive = false;
      cell.isDetected = false;
      cell.isVisible = false;
      cell.trackingState = 'IDLE';
      cell.spatialMode = 'MARKER_MODE';
      cell.povAnchorQuat = null;
      cell.povAnchorWorldVector = null;
      cell.lockedWithoutSensor = false;
      cell.hasUserPosition = false;
      cell.isDragging = false;
      cell.dragFrozenNdc = null;
      cell.dragOffset.set(0, 0);
      if (cell.targetDragOffset) cell.targetDragOffset.set(0, 0);
      cell.dragOffset.set(0, 0);

      if (cell.anchorGroup && cell.rootGroup && cell.rootGroup.parent !== cell.anchorGroup) {
        cell.anchorGroup.add(cell.rootGroup);
      }
      if (cell.rootGroup) {
        cell.rootGroup.visible = false;
        cell.rootGroup.position.set(0, 0, 0);
        cell.rootGroup.rotation.set(0, 0, 0);
        cell.rootGroup.scale.set(1, 1, 1);
      }

      if (typeof SpatialPanelManager !== 'undefined') {
        const p = SpatialPanelManager.getPanel(cell.panelId);
        if (p) {
          p.placementMode = 'MARKER_FOLLOW';
          p.isLocked = false;
          p.isVisible = false;
          p.anchorWorldVector = null;
          p.referenceQuaternion = null;
        }
      }

      const otherType = (targetType === 'animal') ? 'plant' : 'animal';
      const otherCell = this.cells[otherType];
      if (otherCell && otherCell.isActive) {
        // Sel lain masih aktif / terkunci -> alihkan fokus tanpa menjejaskannya!
        this.focusedCell = otherType;
        if (DOM.cqHudCellName) DOM.cqHudCellName.textContent = otherCell.label;
        if (DOM.cqPovSetupBanner && otherCell.spatialMode !== 'POV_SETUP') {
          DOM.cqPovSetupBanner.classList.add('hidden');
          if (typeof document !== 'undefined' && document.body) document.body.classList.remove('has-pov-setup');
          if (DOM.cellquestArHud) DOM.cellquestArHud.classList.remove('pov-setup-active');
        }
        this.applyModelPosition();
        this.updateHUDModeUI();
      } else {
        this.isActive = false;
        this.isAutoRotating = false;
        this.clearSelection();
        document.body.classList.remove('cellquest-active');
        if (typeof document !== 'undefined' && document.body) document.body.classList.remove('has-pov-setup');
        if (DOM.cellquestArHud) {
          DOM.cellquestArHud.classList.add('hidden');
          DOM.cellquestArHud.classList.remove('pov-setup-active');
        }
        if (DOM.cqPovSetupBanner) DOM.cqPovSetupBanner.classList.add('hidden');
        if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.add('hidden');
        if (DOM.topAppHud) DOM.topAppHud.classList.remove('hidden');
      }

      this.syncExplodedDockForActiveCells(otherCell && otherCell.isActive ? otherType : null);
      try {
        if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
          window.ARSELNEL_ADAPTIVE_UI.syncContext();
        }
      } catch (_) {}
      updateDiagnosticsData();
      console.log(`[CellQuestAR] Sel ${targetType} ditutup secara bebas.`);
    },

    deactivate() {
      this.deactivateCell('animal');
      this.deactivateCell('plant');
      console.log('[CellQuestAR] Semua sesi CellQuest 3D AR Ditutup');
    },

    // ─────────────────────────────────────────────────────────────
    // Fasa 4D-D.1: Spatial Modes & Interaction Handlers
    // ─────────────────────────────────────────────────────────────

    setTouchMode() {
      // Touch is permanently ROTATE (1-finger orbit rotation, 2-finger pinch zoom, tap organelle selection).
      // Spatial repositioning is exclusively device orientation-based (POV_SETUP -> POV_LOCKED).
      this.touchMode = 'ROTATE';
      if (DOM.cqBtnRotate) DOM.cqBtnRotate.classList.add('is-active');
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('cq-drag-mode');
      }
    },

    async toggleOrientationPlacement(cellType) {
      const cell = this.getCell(cellType);
      if (!cell) return null;
      if (cell.spatialMode === 'POV_SETUP') {
        this.anchorPOVAtCurrentHeading(cell.type);
        return 'POV_LOCKED';
      }
      await this.startPOVSetup(cell.type);
      return 'POV_SETUP';
    },

    async toggleDragMode(cellType) {
      return this.toggleOrientationPlacement(cellType);
    },
    toggleRotate() {
      if (this.touchMode !== 'ROTATE') {
        this.setTouchMode('ROTATE');
      } else {
        this.isAutoRotating = !this.isAutoRotating;
        if (DOM.cqBtnRotate) DOM.cqBtnRotate.classList.add('is-active');
        showToast(this.isAutoRotating ? '🔄 Putaran automatik aktif' : '⏸️ Putaran automatik dijeda', 1500);
      }
    },

    adjustZoom(factor) {
      const state = this.cellState && this.cellState[this.selectedCell];
      if (state) {
        state.scale = Math.max(0.45, Math.min(2.8, state.scale * factor));
        this.updateModelsLayout();
        const cellLabel = this.selectedCell === 'animal' ? 'Sel Haiwan' : 'Sel Tumbuhan';
        showToast(`🔍 Saiz ${cellLabel}: ${Math.round(state.scale * 100)}%`, 1200);
      } else {
        this.userScale = Math.max(0.45, Math.min(2.8, this.userScale * factor));
        if (this.modelHolder) {
          this.modelHolder.scale.setScalar(this.userScale);
        }
        showToast(`🔍 Saiz: ${Math.round(this.userScale * 100)}%`, 1200);
      }
      updateDiagnosticsData();
    },

    setMode(newMode) {
      if (newMode === 'MARKER_TRACKED') {
        this.spatialMode = 'MARKER_MODE';
      } else {
        this.spatialMode = newMode;
      }
      this.applyModelPosition();
      this.updateHUDModeUI();
      updateDiagnosticsData();
    },

    togglePin() {
      if (DOM.cqPovSetupBanner) DOM.cqPovSetupBanner.classList.add('hidden');
      if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.add('hidden');

      if (this.spatialMode === 'POV_LOCKED' || this.spatialMode === 'POV_SETUP') {
        const anyPanelPOV = (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.panels)
          ? Array.from(SpatialPanelManager.panels.values()).some(
            p => p.isVisible && (p.placementMode === 'POV_SETUP' || p.placementMode === 'POV_LOCKED')
          )
          : false;
        if (!anyPanelPOV) {
          ARState.pov.active = false;
          ARState.pov.isAnchored = false;
          if (ARState.pov.rafId) {
            cancelAnimationFrame(ARState.pov.rafId);
            ARState.pov.rafId = null;
          }
        }
      }

      if (this.spatialMode === 'SCREEN_PINNED') {
        // Nyahsemat: Kembali ke penjejakan marker fizikal
        this.spatialMode = 'MARKER_MODE';
        if (this.anchorGroup && this.rootGroup.parent !== this.anchorGroup) {
          this.anchorGroup.add(this.rootGroup);
        }
        this.rootGroup.position.set(0, 0, 0);
        this.rootGroup.rotation.set(0, 0, 0);
        this.rootGroup.scale.set(1, 1, 1);
        this.dragOffset.set(0, 0);

        if (this.trackingState === 'MARKER_TRACKED') {
          this.rootGroup.visible = true;
          if (this.anchorGroup) this.anchorGroup.visible = true;
          if (this.hologramPedestal && this.hologramPedestal.group) this.hologramPedestal.group.visible = true;
          showToast('📌 Model dinyahsemat (mengikuti kad AR fizikal)', 1800);
        } else {
          this.rootGroup.visible = false;
          if (this.anchorGroup) this.anchorGroup.visible = false;
          showToast('📌 Model dinyahsemat. Halakan kamera ke Kad AR CellQuest.', 2200);
        }
      } else {
        // Semat pada skrin
        this.spatialMode = 'SCREEN_PINNED';

        // 🛡️ Pastikan near plane kamera tidak mengehadkan frustum pada jarak model
        if (this.camera && this.camera.near > 0.05) {
          this.camera.near = 0.05;
          this.camera.updateProjectionMatrix();
        }

        if (this.camera && this.rootGroup.parent !== this.camera) {
          this.camera.add(this.rootGroup);
        }
        this.pinnedBasePos.set(0, 0, -this.fixedScreenDepth);
        this.pinnedBaseScale.set(1, 1, 1);
        this.pinnedBaseQuat.set(0, 0, 0, 1);
        this.applyModelPosition();
        this.rootGroup.visible = true;
        if (this.hologramPedestal && this.hologramPedestal.group) {
          this.hologramPedestal.group.visible = false;
        }
        showToast('📌 Model disemat pada skrin! Kamera kekal aktif.', 2000);
        maybeShowPOVInteractiveGuide();
      }
      this.updateHUDModeUI();
      updateDiagnosticsData();
    },

    ensurePOVFrustum() {
      if (ARState.scene && this.scene !== ARState.scene) this.scene = ARState.scene;
      if (ARState.camera && this.camera !== ARState.camera) {
        this.camera = ARState.camera;
        // Re-attach any POV-locked/pinned cells to the live camera instance
        ['animal', 'plant'].forEach((t) => {
          const c = this.cells[t];
          if (c && c.rootGroup && (c.spatialMode === 'POV_LOCKED' || c.spatialMode === 'POV_SETUP' || c.spatialMode === 'SCREEN_PINNED')) {
            if (c.rootGroup.parent !== this.camera) this.camera.add(c.rootGroup);
          }
        });
      }
      if (ARState.renderer && this.renderer !== ARState.renderer) this.renderer = ARState.renderer;
      if (this.scene && this.camera && !this.scene.children.includes(this.camera)) {
        this.scene.add(this.camera);
      }
      if (this.camera) {
        let needsProjUpdate = false;
        if (this.camera.near > 0.1) {
          this.camera.near = 0.1;
          needsProjUpdate = true;
        }
        // MindAR 1.1.5 can directly overwrite camera.projectionMatrix with near=10 without updating camera.near!
        // Check projectionMatrix.elements[14] = -(2*far*near)/(far-near) -> for near=10 it's ~ -20, for near=0.1 it's ~ -0.2
        const pe = this.camera.projectionMatrix && this.camera.projectionMatrix.elements;
        if (pe && Math.abs(pe[14]) > 2.0) {
          this.camera.near = 0.1;
          needsProjUpdate = true;
        }
        if (needsProjUpdate && typeof this.camera.updateProjectionMatrix === 'function') {
          this.camera.updateProjectionMatrix();
        }
      }
      const D = this.fixedScreenDepth || 2.8;
      const peNow = this.camera && this.camera.projectionMatrix && this.camera.projectionMatrix.elements;
      const fovVRad = (((this.camera && this.camera.fov) ? this.camera.fov : 45) * Math.PI) / 180;
      const aspect = (this.camera && Number.isFinite(this.camera.aspect) && this.camera.aspect > 0)
        ? this.camera.aspect
        : ((typeof window !== 'undefined' && window.innerHeight > 0) ? (window.innerWidth / window.innerHeight) : 0.5);
      // Read exact frustum half-extents directly from projectionMatrix (handles MindAR calibrated matrices accurately)
      const camHalfH = (peNow && Math.abs(peNow[5]) > 0.01) ? (D / Math.abs(peNow[5])) : (D * Math.tan(fovVRad / 2));
      const camHalfW = (peNow && Math.abs(peNow[0]) > 0.01) ? (D / Math.abs(peNow[0])) : (camHalfH * aspect);
      return { D, camHalfW, camHalfH, aspect };
    },

    captureVisiblePoseBeforeLock(cell) {
      if (!cell || !cell.rootGroup || !this.camera || !window.THREE || cell.hasUserPosition) return;
      if (cell.spatialMode !== 'MARKER_MODE') return;
      if (cell.trackingState !== 'MARKER_TRACKED' || !cell.anchorGroup || !cell.anchorGroup.visible) return;
      try {
        if (this.scene) this.scene.updateMatrixWorld(true);
        this.camera.updateMatrixWorld(true);
        const worldPos = new THREE.Vector3();
        (cell.modelHolder || cell.rootGroup).getWorldPosition(worldPos);
        const ndc = worldPos.clone().project(this.camera);
        if (Number.isFinite(ndc.x) && Number.isFinite(ndc.y) && ndc.z >= -1 && ndc.z <= 1) {
          const { camHalfW, camHalfH } = this.ensurePOVFrustum();
          // Preserve visible screen offset gently clamped inside safe viewing region so model never jumps off-screen
          const clampedX = Math.max(-0.45, Math.min(0.45, ndc.x));
          const clampedY = Math.max(-0.35, Math.min(0.35, ndc.y));
          cell.dragOffset.set(clampedX * camHalfW, clampedY * camHalfH);
        }
      } catch (e) {
        console.warn('[CellQuestAR] captureVisiblePoseBeforeLock warning:', e);
      }
    },

    async ensureSensorPermission() {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        if (ARState.pov.permissionGranted) return true;
        try {
          const response = await DeviceOrientationEvent.requestPermission();
          if (response === 'granted') {
            ARState.pov.permissionGranted = true;
            // Re-attach listeners on iOS Safari now that permission is granted
            ARState.pov.listenersAttached = false;
            setupPOVSensorListeners();
            return true;
          } else {
            showToast('⚠️ Keizinan sensor orientasi ditolak. Model tetap dikunci di ruang pandangan.', 2500);
            return false;
          }
        } catch (err) {
          console.warn('[CellQuestAR] Ralat keizinan sensor:', err);
          return false;
        }
      }
      return true;
    },

    async togglePOVMode(cellType) {
      const cell = this.getCell(cellType);
      if (cell.spatialMode === 'POV_LOCKED') {
        this.exitPOV(cell.type);
      } else if (cell.spatialMode === 'POV_SETUP') {
        this.cancelPOVSetup(cell.type);
      } else {
        // Match Video & Nota 1-tap functional POV Lock: preserve current visible pose & immediately lock in 3DoF
        await this.lockPOVImmediate(cell.type);
      }
    },

    async lockPOVImmediate(cellType) {
      const type = (cellType === 'plant' || cellType === 'animal') ? cellType : this.focusedCell;
      this.focusedCell = type;
      const cell = this.cells[type];
      if (!cell) return;

      // 1. Keep manual scale/rotation intact and center directional anchor cleanly (zero screen-space drag drift)
      cell.dragOffset.set(0, 0);
      if (cell.targetDragOffset) cell.targetDragOffset.set(0, 0);
      cell.previousModeBeforePOV = cell.spatialMode;

      // 2. Ensure camera frustum & scene attachment are valid for 3D POV rendering
      this.ensurePOVFrustum();
      if (this.camera && cell.rootGroup && cell.rootGroup.parent !== this.camera) {
        this.camera.add(cell.rootGroup);
      }

      // 3. Activate central 3DoF sensor & render subsystem
      ARState.pov.active = true;
      ARState.pov.isAnchored = true;
      initThreeHelpers();
      setupPOVSensorListeners();
      startPOVRenderLoop();

      // Track if sensor had not delivered a live reading yet so first packet rebases smoothly without jump
      cell.lockedWithoutSensor = !(ARState.pov.hasSensor || ARState.pov.isSimulated);

      if (window.THREE) {
        if (!ARState.pov.currentQuaternion) {
          ARState.pov.currentQuaternion = new THREE.Quaternion();
        }
        cell.povAnchorQuat = ARState.pov.currentQuaternion.clone();
        cell.povAnchorWorldVector = new THREE.Vector3(0, 0, -1).applyQuaternion(cell.povAnchorQuat);
      }
      cell.povAnchorHeading = {
        yaw: Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0,
        pitch: Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0
      };

      cell.spatialMode = 'POV_LOCKED';
      cell.isActive = true;
      cell.isVisible = true;
      if (cell.hologramPedestal && cell.hologramPedestal.group) {
        cell.hologramPedestal.group.visible = false;
      }

      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('has-pov-setup');
      }
      if (DOM.cellquestArHud) {
        DOM.cellquestArHud.classList.remove('pov-setup-active');
      }
      if (DOM.cqPovSetupBanner) DOM.cqPovSetupBanner.classList.add('hidden');
      if (DOM.cqHintPill && !this.selectedOrganelleId) {
        DOM.cqHintPill.classList.remove('hidden');
      }

      if (typeof SpatialPanelManager !== 'undefined') {
        const pCell = SpatialPanelManager.getPanel(cell.panelId);
        if (pCell) {
          pCell.placementMode = 'POV_LOCKED';
          pCell.isLocked = true;
          pCell.isVisible = true;
          pCell.anchorWorldVector = cell.povAnchorWorldVector ? cell.povAnchorWorldVector.clone() : null;
          pCell.referenceQuaternion = cell.povAnchorQuat ? cell.povAnchorQuat.clone() : null;
        }
        const pAlias = SpatialPanelManager.getPanel('cellquest');
        if (pAlias) {
          pAlias.placementMode = 'POV_LOCKED';
          pAlias.isLocked = true;
          pAlias.isVisible = true;
          pAlias.anchorWorldVector = cell.povAnchorWorldVector ? cell.povAnchorWorldVector.clone() : null;
          pAlias.referenceQuaternion = cell.povAnchorQuat ? cell.povAnchorQuat.clone() : null;
        }
      }

      updateMultiPanelUI();
      this.applyModelPosition();
      this.updateHUDModeUI();
      updateDiagnosticsData();
      showToast(`🔒 ${cell.label} dikunci (POV 3DoF)! Anda boleh gerakkan telefon dengan bebas.`, 2400);

      // Request iOS sensor permission if needed (auto-rebase ensures zero jump when sensor starts streaming)
      await this.ensureSensorPermission();
    },

    async startPOVSetup(cellType) {
      const type = (cellType === 'plant' || cellType === 'animal') ? cellType : this.focusedCell;
      this.focusedCell = type;
      const cell = this.cells[type];
      if (!cell) return;

      const wasLocked = (cell.spatialMode === 'POV_LOCKED');
      cell.previousModeBeforePOV = cell.spatialMode;
      if (wasLocked) {
        cell.previousAnchorQuat = cell.povAnchorQuat ? cell.povAnchorQuat.clone() : null;
        cell.previousAnchorWorldVector = cell.povAnchorWorldVector ? cell.povAnchorWorldVector.clone() : null;
        cell.previousAnchorHeading = cell.povAnchorHeading ? { ...cell.povAnchorHeading } : null;
      } else {
        cell.previousAnchorQuat = null;
        cell.previousAnchorWorldVector = null;
        cell.previousAnchorHeading = null;
      }

      // Clear any residual offset so model follows phone viewing direction smoothly and centers identically to POV_LOCKED
      cell.dragOffset.set(0, 0);
      if (cell.targetDragOffset) cell.targetDragOffset.set(0, 0);

      // Ensure camera frustum & scene attachment are valid for 3D POV placement (also fixes MindAR near=10)
      const { D, camHalfH } = this.ensurePOVFrustum();
      const safeY = this.getSafeViewportYOffset(camHalfH);

      // Attach ONLY this cell's rootGroup to camera while user physically aims the phone
      if (this.camera && cell.rootGroup && cell.rootGroup.parent !== this.camera) {
        this.camera.add(cell.rootGroup);
      }
      if (cell.rootGroup) {
        cell.rootGroup.position.set(0, safeY, -D);
        cell.rootGroup.rotation.set(0, 0, 0);
        cell.rootGroup.scale.set(1, 1, 1);
        cell.rootGroup.visible = true;
      }
      cell.frustumStatus = 'Dalam Skrin (Menghalakan)';
      if (cell.hologramPedestal && cell.hologramPedestal.group) {
        cell.hologramPedestal.group.visible = false;
      }
      this.hideOffscreenPointerCached();

      cell.spatialMode = 'POV_SETUP';
      cell.isActive = true;
      cell.isVisible = true;
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.add('has-pov-setup');
      }
      if (DOM.cellquestArHud) {
        DOM.cellquestArHud.classList.add('pov-setup-active');
      }
      if (DOM.cqHintPill) {
        DOM.cqHintPill.classList.add('hidden');
      }

      // Activate central POV sensor subsystem
      ARState.pov.active = true;
      initThreeHelpers();
      setupPOVSensorListeners();
      startPOVRenderLoop();

      if (DOM.cqPovSetupTitle) {
        DOM.cqPovSetupTitle.textContent = wasLocked ? `Alih Arah: ${cell.label}` : `Kunci Pandangan: ${cell.label}`;
      }
      if (DOM.cqPovSetupBanner) {
        DOM.cqPovSetupBanner.classList.remove('hidden');
        adjustPOVBannerLayout();
        requestAnimationFrame(() => adjustPOVBannerLayout());
      }
      if (DOM.cqPovDeadSensorBox) DOM.cqPovDeadSensorBox.classList.add('hidden');

      this.updatePOVBannerSensorStatus();
      this.applyModelPosition();
      this.updateHUDModeUI();
      updateDiagnosticsData();
      if (typeof SpatialPanelManager !== 'undefined') {
        const pCell = SpatialPanelManager.getPanel(cell.panelId);
        if (pCell) {
          pCell.placementMode = 'POV_SETUP';
          pCell.isLocked = false;
          pCell.isVisible = true;
        }
        const pAlias = SpatialPanelManager.getPanel('cellquest');
        if (pAlias) {
          pAlias.placementMode = 'POV_SETUP';
          pAlias.isLocked = false;
          pAlias.isVisible = true;
        }
      }
      updateMultiPanelUI();
      maybeShowPOVInteractiveGuide();
      showToast(`🎯 ${cell.label}: Halakan peranti ke arah pilihan dan tekan "Letak di Arah Ini"`, 2500);

      await this.ensureSensorPermission();
    },

    anchorPOVAtCurrentHeading(cellType) {
      const type = (cellType === 'plant' || cellType === 'animal') ? cellType : this.focusedCell;
      this.focusedCell = type;
      const cell = this.cells[type];
      if (!cell) return;
      if (cell.spatialMode !== 'POV_SETUP' && cell.spatialMode !== 'POV_LOCKED') {
        cell.previousModeBeforePOV = cell.spatialMode;
      }

      this.ensurePOVFrustum();
      if (this.camera && cell.rootGroup && cell.rootGroup.parent !== this.camera) {
        this.camera.add(cell.rootGroup);
      }

      // Ensure central POV state is active
      ARState.pov.active = true;
      ARState.pov.isAnchored = true;
      initThreeHelpers();
      setupPOVSensorListeners();
      startPOVRenderLoop();

      // Clear residual drag offset so anchor is 100% pure 3DoF orientation (matches Notes & Video)
      cell.dragOffset.set(0, 0);
      if (cell.targetDragOffset) cell.targetDragOffset.set(0, 0);
      cell.previousAnchorQuat = null;
      cell.previousAnchorWorldVector = null;
      cell.previousAnchorHeading = null;

      // Save independent 3DoF orientation anchor ONLY for this cell
      cell.lockedWithoutSensor = !(ARState.pov.hasSensor || ARState.pov.isSimulated);
      if (window.THREE) {
        if (!ARState.pov.currentQuaternion) {
          ARState.pov.currentQuaternion = new THREE.Quaternion();
        }
        cell.povAnchorQuat = ARState.pov.currentQuaternion.clone();
        cell.povAnchorWorldVector = new THREE.Vector3(0, 0, -1).applyQuaternion(cell.povAnchorQuat);
      }

      cell.povAnchorHeading = {
        yaw: Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0,
        pitch: Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0
      };

      cell.spatialMode = 'POV_LOCKED';
      cell.isActive = true;
      cell.isVisible = true;
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('has-pov-setup');
      }
      if (DOM.cellquestArHud) {
        DOM.cellquestArHud.classList.remove('pov-setup-active');
      }
      if (DOM.cqHintPill && !this.selectedOrganelleId) {
        DOM.cqHintPill.classList.remove('hidden');
      }

      if (DOM.cqPovSetupBanner) DOM.cqPovSetupBanner.classList.add('hidden');

      if (typeof SpatialPanelManager !== 'undefined') {
        const pCell = SpatialPanelManager.getPanel(cell.panelId);
        if (pCell) {
          pCell.placementMode = 'POV_LOCKED';
          pCell.isLocked = true;
          pCell.isVisible = true;
          pCell.anchorWorldVector = cell.povAnchorWorldVector ? cell.povAnchorWorldVector.clone() : null;
          pCell.referenceQuaternion = cell.povAnchorQuat ? cell.povAnchorQuat.clone() : null;
        }
        const pAlias = SpatialPanelManager.getPanel('cellquest');
        if (pAlias) {
          pAlias.placementMode = 'POV_LOCKED';
          pAlias.isLocked = true;
          pAlias.isVisible = true;
          pAlias.anchorWorldVector = cell.povAnchorWorldVector ? cell.povAnchorWorldVector.clone() : null;
          pAlias.referenceQuaternion = cell.povAnchorQuat ? cell.povAnchorQuat.clone() : null;
        }
      }
      updateMultiPanelUI();

      this.applyModelPosition();
      this.updateHUDModeUI();
      this.syncExplodedDockForActiveCells(type);
      try {
        if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
          window.ARSELNEL_ADAPTIVE_UI.syncContext({ activeModule: cell.panelId });
        }
      } catch (_) {}
      updateDiagnosticsData();
      showToast(`🧭 ${cell.label} dikunci pada arah ${Math.round(cell.povAnchorHeading.yaw)}°!`, 2200);
    },

    cancelPOVSetup(cellType) {
      const type = (cellType === 'plant' || cellType === 'animal') ? cellType : this.focusedCell;
      const cell = this.cells[type];
      if (!cell) return;

      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('has-pov-setup');
      }
      if (DOM.cellquestArHud) {
        DOM.cellquestArHud.classList.remove('pov-setup-active');
      }
      if (DOM.cqHintPill && !this.selectedOrganelleId) {
        DOM.cqHintPill.classList.remove('hidden');
      }
      if (DOM.cqPovSetupBanner) DOM.cqPovSetupBanner.classList.add('hidden');
      this.hideOffscreenPointerCached();

      // If user was repositioning an already POV_LOCKED cell, restore its prior 3DoF anchor seamlessly!
      if (cell.previousModeBeforePOV === 'POV_LOCKED' && cell.previousAnchorWorldVector) {
        cell.spatialMode = 'POV_LOCKED';
        cell.povAnchorQuat = cell.previousAnchorQuat ? cell.previousAnchorQuat.clone() : cell.povAnchorQuat;
        cell.povAnchorWorldVector = cell.previousAnchorWorldVector.clone();
        cell.povAnchorHeading = cell.previousAnchorHeading ? { ...cell.previousAnchorHeading } : cell.povAnchorHeading;
        cell.previousAnchorQuat = null;
        cell.previousAnchorWorldVector = null;
        cell.previousAnchorHeading = null;

        if (typeof SpatialPanelManager !== 'undefined') {
          const pCell = SpatialPanelManager.getPanel(cell.panelId);
          if (pCell) {
            pCell.placementMode = 'POV_LOCKED';
            pCell.isLocked = true;
            pCell.anchorWorldVector = cell.povAnchorWorldVector.clone();
            pCell.referenceQuaternion = cell.povAnchorQuat ? cell.povAnchorQuat.clone() : null;
          }
        }
        updateMultiPanelUI();
        this.applyModelPosition();
        this.updateHUDModeUI();
        this.syncExplodedDockForActiveCells(type);
        updateDiagnosticsData();
        showToast(`Pengalihan arah ${cell.label} dibatalkan. Kedudukan asal dikekalkan.`, 1600);
        return;
      }

      cell.spatialMode = 'MARKER_MODE';
      if (typeof SpatialPanelManager !== 'undefined') {
        const pCell = SpatialPanelManager.getPanel(cell.panelId);
        if (pCell) {
          pCell.placementMode = 'MARKER_FOLLOW';
          pCell.isLocked = false;
        }
        const otherLocked = this.cells[type === 'animal' ? 'plant' : 'animal'].spatialMode === 'POV_LOCKED';
        const pAlias = SpatialPanelManager.getPanel('cellquest');
        if (pAlias && !otherLocked) {
          pAlias.placementMode = 'MARKER_FOLLOW';
          pAlias.isLocked = false;
        }
      }
      if (!cell.isDetected && cell.trackingState === 'MARKER_LOST') {
        if (cell.rootGroup) cell.rootGroup.visible = false;
        cell.isVisible = false;
        cell.trackingState = 'MARKER_LOST';
        if (cell.anchorGroup) cell.anchorGroup.visible = false;
      }
      this.applyModelPosition();
      this.syncVisibilityWithEligibility();

      const anyPanelPOV = (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.panels)
        ? Array.from(SpatialPanelManager.panels.values()).some(
          p => p.isVisible && (p.placementMode === 'POV_SETUP' || p.placementMode === 'POV_LOCKED')
        )
        : false;
      const anyCellPOV = this.cells.animal.spatialMode === 'POV_LOCKED' || this.cells.plant.spatialMode === 'POV_LOCKED';
      if (!anyPanelPOV && !anyCellPOV && ARState.cameraActive) {
        ARState.pov.active = false;
        ARState.pov.isAnchored = false;
        if (ARState.pov.rafId) {
          cancelAnimationFrame(ARState.pov.rafId);
          ARState.pov.rafId = null;
        }
      }

      updateDiagnosticsData();
      showToast('Penyediaan Kunci Pandangan dibatalkan', 1500);
    },

    exitPOV(cellType) {
      const type = (cellType === 'plant' || cellType === 'animal') ? cellType : this.focusedCell;
      const cell = this.cells[type];

      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('has-pov-setup');
      }
      if (DOM.cellquestArHud) {
        DOM.cellquestArHud.classList.remove('pov-setup-active');
      }
      if (DOM.cqHintPill && !this.selectedOrganelleId) {
        DOM.cqHintPill.classList.remove('hidden');
      }
      if (DOM.cqPovSetupBanner) DOM.cqPovSetupBanner.classList.add('hidden');
      if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.add('hidden');

      cell.spatialMode = 'MARKER_MODE';
      cell.povAnchorQuat = null;
      cell.povAnchorWorldVector = null;
      cell.lockedWithoutSensor = false;
      cell.dragOffset.set(0, 0);
      if (typeof SpatialPanelManager !== 'undefined') {
        const pCell = SpatialPanelManager.getPanel(cell.panelId);
        if (pCell) {
          pCell.placementMode = 'MARKER_FOLLOW';
          pCell.isLocked = false;
          pCell.anchorWorldVector = null;
          pCell.referenceQuaternion = null;
        }
        const otherLocked = this.cells[type === 'animal' ? 'plant' : 'animal'].spatialMode === 'POV_LOCKED';
        const pAlias = SpatialPanelManager.getPanel('cellquest');
        if (pAlias && !otherLocked) {
          pAlias.placementMode = 'MARKER_FOLLOW';
          pAlias.isLocked = false;
        }
      }
      if (!cell.isDetected && cell.trackingState === 'MARKER_LOST') {
        if (cell.rootGroup) cell.rootGroup.visible = false;
        cell.isVisible = false;
        cell.trackingState = 'MARKER_LOST';
        if (cell.anchorGroup) cell.anchorGroup.visible = false;
      }
      this.applyModelPosition();
      this.syncVisibilityWithEligibility();

      const anyPanelPOV = (typeof SpatialPanelManager !== 'undefined' && SpatialPanelManager.panels)
        ? Array.from(SpatialPanelManager.panels.values()).some(
          p => p.isVisible && (p.placementMode === 'POV_SETUP' || p.placementMode === 'POV_LOCKED')
        )
        : false;
      const anyCellPOV = this.cells.animal.spatialMode === 'POV_LOCKED' || this.cells.plant.spatialMode === 'POV_LOCKED';
      if (!anyPanelPOV && !anyCellPOV && ARState.cameraActive) {
        ARState.pov.active = false;
        ARState.pov.isAnchored = false;
        if (ARState.pov.rafId) {
          cancelAnimationFrame(ARState.pov.rafId);
          ARState.pov.rafId = null;
        }
      }

      updateDiagnosticsData();
      showToast(`🧭 ${cell.label}: Keluar dari Mod Kunci Pandangan`, 1800);
    },

    recalibratePOV(cellType) {
      const cell = this.getCell(cellType);
      if (cell.spatialMode === 'POV_LOCKED') {
        if (window.THREE && ARState.pov.currentQuaternion) {
          cell.povAnchorQuat = ARState.pov.currentQuaternion.clone();
        } else if (window.THREE) {
          cell.povAnchorQuat = new THREE.Quaternion();
        }
        if (window.THREE && cell.povAnchorQuat) {
          cell.povAnchorWorldVector = new THREE.Vector3(0, 0, -1).applyQuaternion(cell.povAnchorQuat);
        }
        cell.povAnchorHeading = {
          yaw: Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0,
          pitch: Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0
        };
        cell.dragOffset.set(0, 0);
        this.applyModelPosition();
        updateDiagnosticsData();
        showToast(`🎯 ${cell.label} dikalibrasi semula ke tengah`, 1500);
      }
    },

    updatePOVBannerSensorStatus() {
      if (!DOM.cqPovSetupBanner || DOM.cqPovSetupBanner.classList.contains('hidden')) return;

      const hasSensor = ARState.pov.hasSensor || ARState.pov.isSimulated;
      if (DOM.cqPovStatusDot) {
        DOM.cqPovStatusDot.className = 'cq-status-dot-sm' + (hasSensor ? '' : ' is-warning');
      }
      if (DOM.cqPovSensorText) {
        if (hasSensor) {
          DOM.cqPovSensorText.textContent = 'Giroskop Aktif • Gerakkan telefon untuk memilih arah';
        } else {
          DOM.cqPovSensorText.textContent = 'Menyambung Giroskop...';
        }
      }
    },

    recenterModel() {
      const state = this.cellState && this.cellState[this.selectedCell];
      if (state) {
        state.dragOffset.set(0, 0);
      }
      this.dragOffset.set(0, 0);
      this.pinnedBasePos.x = 0;
      this.pinnedBasePos.y = 0;
      if (this.spatialMode === 'POV_LOCKED') {
        this.recalibratePOV();
      } else {
        this.applyModelPosition();
        const cellLabel = this.selectedCell === 'animal' ? 'Sel Haiwan' : 'Sel Tumbuhan';
        showToast(`🎯 ${cellLabel} dibawa ke tengah`, 1500);
      }
      this.updateModelsLayout();
      updateDiagnosticsData();
    },

    resetView() {
      this.userRotation = { x: 0, y: 0 };
      this.userScale = 1.0;
      this.isAutoRotating = false;
      this.dragOffset.set(0, 0);
      this.pinnedBasePos.x = 0;
      this.pinnedBasePos.y = 0;

      if (this.cellState) {
        if (this.cellState.animal) {
          this.cellState.animal.rotation = { x: 0, y: 0 };
          this.cellState.animal.scale = 1.0;
          this.cellState.animal.dragOffset.set(0, 0);
        }
        if (this.cellState.plant) {
          this.cellState.plant.rotation = { x: 0, y: 0 };
          this.cellState.plant.scale = 1.0;
          this.cellState.plant.dragOffset.set(0, 0);
        }
      }

      if (this.modelHolder) {
        this.modelHolder.rotation.set(0, 0, 0);
        this.modelHolder.scale.setScalar(1.0);
      }

      if (this.spatialMode === 'POV_LOCKED') {
        this.recalibratePOV();
      }

      this.applyModelPosition();
      this.updateModelsLayout();
      if (DOM.cqBtnRotate) DOM.cqBtnRotate.classList.toggle('is-active', this.touchMode === 'ROTATE');
      showToast('↺ Orientasi, kedudukan & saiz asal dikembalikan', 1800);
      updateDiagnosticsData();
    },

    updateHUDModeUI() {
      // Butang Semat
      const isPinned = (this.spatialMode === 'SCREEN_PINNED');
      if (DOM.cqBtnPin) DOM.cqBtnPin.classList.toggle('is-pinned', isPinned);
      if (DOM.cqPinIcon) DOM.cqPinIcon.textContent = isPinned ? 'keep_off' : 'push_pin';
      if (DOM.cqPinLabel) DOM.cqPinLabel.textContent = isPinned ? 'Nyahsemat' : 'Semat Model';

      // Butang Kunci POV & Alih Arah (Orientasi Peranti - setara Nota & Video)
      const isPOVLocked = (this.spatialMode === 'POV_LOCKED');
      const isPOVSetup = (this.spatialMode === 'POV_SETUP');
      if (DOM.cqBtnPOV) {
        DOM.cqBtnPOV.classList.toggle('is-locked', isPOVLocked);
        DOM.cqBtnPOV.classList.toggle('is-active', isPOVSetup);
      }
      if (DOM.cqPovIcon) {
        DOM.cqPovIcon.textContent = isPOVLocked ? 'lock_open' : (isPOVSetup ? 'cancel' : 'explore');
      }
      if (DOM.cqPovLabel) {
        DOM.cqPovLabel.textContent = isPOVLocked ? 'Keluar Pandangan' : (isPOVSetup ? 'Batal' : 'Kunci Pandangan');
      }
      if (DOM.cqBtnDrag) {
        DOM.cqBtnDrag.classList.toggle('is-active', isPOVSetup);
        DOM.cqBtnDrag.classList.remove('is-dragging');
      }
      if (DOM.cqDragIcon) {
        DOM.cqDragIcon.textContent = isPOVSetup ? 'my_location' : 'screen_rotation';
      }
      if (DOM.cqDragLabel) {
        DOM.cqDragLabel.textContent = isPOVSetup
          ? 'Letak di Arah Ini'
          : (isPOVLocked ? 'Alih Arah' : 'Alih Arah');
      }

      // Phase 2.6: Update Bottom POV Control Dock (Active Cell Identification + Independent Lock Status)
      const activeType = (this.focusedCell === 'plant') ? 'plant' : 'animal';
      const activeLabel = (activeType === 'plant') ? 'Sel Tumbuhan' : 'Sel Haiwan';
      if (DOM.cqBottomPovDock) {
        DOM.cqBottomPovDock.setAttribute('data-cell', activeType);
      }
      if (DOM.cqDockCellName) {
        DOM.cqDockCellName.textContent = activeLabel;
      }
      if (DOM.cqDockLockBadge) {
        const isEnLang = !!(window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function' && window.ArselnelI18n.getLang() === 'en');
        const badgeText = isPOVLocked
          ? (isEnLang ? '🔒 Locked (3DoF)' : '🔒 Terkunci (3DoF)')
          : (isPOVSetup
              ? (isEnLang ? '🧭 Repositioning…' : '🧭 Alih Arah...')
              : (isEnLang ? '📍 Following AR Card' : '📍 Ikut Kad AR'));
        DOM.cqDockLockBadge.textContent = badgeText;
        DOM.cqDockLockBadge.classList.toggle('is-locked', isPOVLocked);
      }
      if (DOM.cqDockQuickSwitch) {
        const bothActive = !!(this.cells && this.cells.plant && this.cells.plant.isActive && this.cells.animal && this.cells.animal.isActive);
        DOM.cqDockQuickSwitch.classList.toggle('hidden', !bothActive);
        if (DOM.cqSwitchPlant) DOM.cqSwitchPlant.classList.toggle('is-selected', activeType === 'plant');
        if (DOM.cqSwitchAnimal) DOM.cqSwitchAnimal.classList.toggle('is-selected', activeType === 'animal');
      }

      // Status Badge
      if (this.spatialMode === 'SCREEN_PINNED') {
        if (DOM.cqStatusText) DOM.cqStatusText.textContent = 'Semat pada Skrin';
        if (DOM.cqTrackingStatus) {
          const dot = DOM.cqTrackingStatus.querySelector('.cq-status-dot');
          if (dot) dot.style.background = '#06b6d4';
        }
      } else if (this.spatialMode === 'POV_LOCKED') {
        if (DOM.cqStatusText) DOM.cqStatusText.textContent = 'Kunci Pandangan (3DoF)';
        if (DOM.cqTrackingStatus) {
          const dot = DOM.cqTrackingStatus.querySelector('.cq-status-dot');
          if (dot) dot.style.background = '#8b5cf6';
        }
      } else if (this.spatialMode === 'POV_SETUP') {
        if (DOM.cqStatusText) DOM.cqStatusText.textContent = 'Menyediakan Pandangan...';
        if (DOM.cqTrackingStatus) {
          const dot = DOM.cqTrackingStatus.querySelector('.cq-status-dot');
          if (dot) dot.style.background = '#38bdf8';
        }
      } else {
        const isTracked = (this.trackingState === 'MARKER_TRACKED') && this.anchorGroup && this.anchorGroup.visible;
        if (DOM.cqStatusText) DOM.cqStatusText.textContent = isTracked ? 'Kad AR Dikesan' : 'Menunggu Kad AR...';
        if (DOM.cqTrackingStatus) {
          const dot = DOM.cqTrackingStatus.querySelector('.cq-status-dot');
          if (dot) dot.style.background = isTracked ? '#22c55e' : '#f59e0b';
        }
      }
    },

    computeCellLiveNdc(cell) {
      if (!window.THREE || !cell) return null;
      if (!this._scratchQuat) this._scratchQuat = new THREE.Quaternion();
      if (!this._scratchVec) this._scratchVec = new THREE.Vector3();

      const aspect = (this.camera && Number.isFinite(this.camera.aspect) && this.camera.aspect > 0)
        ? this.camera.aspect
        : ((typeof window !== 'undefined' && window.innerHeight > 0) ? (window.innerWidth / window.innerHeight) : 0.5);
      const povTanHalfH = 0.63707026; // Math.tan(65 * PI / 360)
      const povTanHalfV = povTanHalfH / (aspect || 0.5);

      const vCam = this._scratchVec;
      if (cell.povAnchorWorldVector && ARState.pov.currentQuaternion) {
        this._scratchQuat.copy(ARState.pov.currentQuaternion).invert();
        vCam.copy(cell.povAnchorWorldVector).applyQuaternion(this._scratchQuat);
      } else {
        const curYaw = Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0;
        const curPitch = Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0;
        const anchorYaw = cell.povAnchorHeading ? cell.povAnchorHeading.yaw : 0;
        const anchorPitch = cell.povAnchorHeading ? cell.povAnchorHeading.pitch : 0;
        const radY = (shortestAngleDelta(curYaw, anchorYaw) * Math.PI) / 180;
        const radP = (shortestAngleDelta(curPitch, anchorPitch) * Math.PI) / 180;
        vCam.set(-Math.sin(radY) * Math.cos(radP), -Math.sin(radP), -Math.cos(radY) * Math.cos(radP));
      }

      const deltaYaw = Math.atan2(vCam.x, -vCam.z) * 57.2957795;
      const deltaPitch = Math.atan2(vCam.y, -vCam.z) * 57.2957795;
      const isInFront = (vCam.z < -0.05);
      const ndcX = isInFront ? Math.max(-2.2, Math.min(2.2, vCam.x / (-vCam.z * povTanHalfH))) : 0;
      const ndcY = isInFront ? Math.max(-2.2, Math.min(2.2, vCam.y / (-vCam.z * povTanHalfV))) : 0;
      return { vCam, deltaYaw, deltaPitch, isInFront, ndcX, ndcY };
    },

    applyModelPosition() {
      const { D, camHalfW, camHalfH } = this.ensurePOVFrustum();
      const safeY = this.getSafeViewportYOffset(camHalfH);
      let focusedOffscreenData = null;

      for (let i = 0; i < 2; i++) {
        const type = i === 0 ? 'animal' : 'plant';
        const cell = this.cells[type];
        if (!cell || !cell.rootGroup) continue;

        if (!cell.isActive) {
          if (cell.rootGroup.visible) cell.rootGroup.visible = false;
          cell.isVisible = false;
          continue;
        }

        if (cell.spatialMode === 'SCREEN_PINNED' || cell.spatialMode === 'POV_SETUP') {
          if (this.camera && cell.rootGroup.parent !== this.camera) {
            this.camera.add(cell.rootGroup);
          }
          // Identical (0, safeY, -D) & scale 1.0 as POV_LOCKED at anchor heading => ZERO jump on confirmation!
          cell.rootGroup.position.set(0, safeY, -D);
          cell.rootGroup.rotation.set(0, 0, 0);
          cell.rootGroup.scale.set(1, 1, 1);
          cell.rootGroup.visible = true;
          cell.isVisible = true;
          cell.frustumStatus = (cell.spatialMode === 'POV_SETUP') ? 'Dalam Skrin (Menghalakan)' : 'Dalam Skrin (Disemat)';
          if (cell.hologramPedestal && cell.hologramPedestal.group) {
            cell.hologramPedestal.group.visible = false;
          }
        } else if (cell.spatialMode === 'POV_LOCKED') {
          if (this.camera && cell.rootGroup.parent !== this.camera) {
            this.camera.add(cell.rootGroup);
          }

          if (cell.lockedWithoutSensor && (ARState.pov.hasSensor || ARState.pov.isSimulated) && ARState.pov.currentQuaternion && window.THREE) {
            cell.povAnchorQuat = ARState.pov.currentQuaternion.clone();
            cell.povAnchorWorldVector = new THREE.Vector3(0, 0, -1).applyQuaternion(cell.povAnchorQuat);
            cell.povAnchorHeading = {
              yaw: Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0,
              pitch: Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0
            };
            cell.lockedWithoutSensor = false;
          }

          let ndcX = 0, ndcY = 0, deltaYaw = 0, deltaPitch = 0, isInFront = true, vCamX = 0;
          const live = this.computeCellLiveNdc(cell);
          if (live) {
            ndcX = live.ndcX;
            ndcY = live.ndcY;
            deltaYaw = live.deltaYaw;
            deltaPitch = live.deltaPitch;
            isInFront = live.isInFront;
            vCamX = live.vCam.x;
          }

          cell.lastDeltaYaw = deltaYaw;
          cell.lastDeltaPitch = deltaPitch;

          if (type === this.focusedCell) {
            ARState.pov.deltaYaw = deltaYaw;
            ARState.pov.deltaPitch = deltaPitch;
          }

          const cellVis = (typeof window !== 'undefined' && window.ARS_POV_STABILIZER && typeof window.ARS_POV_STABILIZER.evaluateCellVisibility === 'function')
            ? window.ARS_POV_STABILIZER.evaluateCellVisibility(type, live && live.vCam ? live.vCam.z : -1, isInFront)
            : { visible: isInFront };
          if (cellVis.visible) {
            const posX = ndcX * camHalfW;
            const posY = (ndcY * camHalfH) + safeY;
            cell.rootGroup.position.set(posX, posY, -D);
            cell.rootGroup.rotation.set(0, 0, 0);
            cell.rootGroup.scale.set(1, 1, 1);
            cell.rootGroup.visible = true;
            cell.isVisible = true;
            cell.frustumStatus = 'Dalam Skrin (Pandangan 3DoF)';

            if (type === this.focusedCell && isCellQuestModuleId(ARState.activeModule)) {
              const effOffscreen = Math.abs(ndcX) > 1.12 || Math.abs(ndcY) > 1.12;
              focusedOffscreenData = { deltaYaw, deltaPitch, vCamX, isInFront, effOffscreen };
            }
          } else {
            cell.rootGroup.visible = false;
            cell.isVisible = false;
            cell.frustumStatus = 'Di Belakang Kamera';
            if (type === this.focusedCell && isCellQuestModuleId(ARState.activeModule)) {
              focusedOffscreenData = { deltaYaw, deltaPitch, vCamX, isInFront: false, effOffscreen: true };
            }
          }

          if (cell.hologramPedestal && cell.hologramPedestal.group) {
            cell.hologramPedestal.group.visible = false;
          }
        } else {
          // MARKER_MODE
          const targetAnchorGrp = (type === 'plant' && ARState.anchorCellQuestPlant)
            ? ARState.anchorCellQuestPlant.group
            : ((type === 'animal' && ARState.anchorCellQuestAnimal) ? ARState.anchorCellQuestAnimal.group : cell.anchorGroup);
          if (targetAnchorGrp) {
            cell.anchorGroup = targetAnchorGrp;
            if (cell.rootGroup.parent !== targetAnchorGrp) {
              targetAnchorGrp.add(cell.rootGroup);
            }
          }
          cell.rootGroup.position.set(cell.dragOffset.x, cell.dragOffset.y, 0);
          cell.rootGroup.rotation.set(0, 0, 0);
          cell.rootGroup.scale.set(1, 1, 1);
          if (cell.hologramPedestal && cell.hologramPedestal.group) {
            cell.hologramPedestal.group.visible = true;
          }
          const isTracked = (cell.trackingState === 'MARKER_TRACKED');
          cell.rootGroup.visible = isTracked;
          cell.isVisible = isTracked;
          cell.frustumStatus = isTracked ? 'Dalam Skrin (Kad AR)' : 'Kad AR Hilang';
          if (cell.anchorGroup) {
            cell.anchorGroup.visible = isTracked;
          }
        }
      }

      const focusedCellObj = this.getCell();
      if (focusedOffscreenData && focusedCellObj.spatialMode === 'POV_LOCKED' && (!DOM.cqPovSetupBanner || DOM.cqPovSetupBanner.classList.contains('hidden'))) {
        this.updateOffscreenPointer(
          focusedOffscreenData.deltaYaw,
          focusedOffscreenData.deltaPitch,
          focusedOffscreenData.vCamX,
          focusedOffscreenData.isInFront,
          focusedOffscreenData.effOffscreen
        );
      } else if (isCellQuestModuleId(ARState.activeModule)) {
        this.hideOffscreenPointerCached();
      }
    },

    hideOffscreenPointerCached() {
      if (window.ARSELNEL_DIRECTION_POINTER) {
        window.ARSELNEL_DIRECTION_POINTER.report('cell', null);
        return;
      }
      if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.add('hidden');
    },

    updateOffscreenPointer(deltaYaw, deltaPitch, vCamX, isInFront, effOffscreen) {
      if (window.ARSELNEL_DIRECTION_POINTER) {
        window.ARSELNEL_DIRECTION_POINTER.report('cell', {
          targetId: 'cell:' + (this.activeCellType || 'animal'),
          noun: 'Model',
          deltaYaw,
          deltaPitch,
          vCamX,
          isInFront,
          effOffscreen
        });
      }
    },

    createHighlightRing(cellType) {
      if (!window.THREE) return null;
      const ringGeo = new THREE.RingGeometry(0.55, 0.63, 32);
      const ringColor = (cellType === 'animal') ? 0x06b6d4 : 0x10b981;
      const ringMat = new THREE.MeshBasicMaterial({
        color: ringColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = -0.38;
      ringMesh.name = `HighlightRing_${cellType}`;
      ringMesh.visible = false;
      return ringMesh;
    },

    createOrganelleLabelSprite(text, id, cellType) {
      if (typeof document === 'undefined' || !window.THREE) return null;
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Draw background pill
      ctx.fillStyle = cellType === 'animal' ? 'rgba(15, 23, 42, 0.88)' : 'rgba(6, 78, 59, 0.88)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(6, 6, 244, 52, 26);
      } else {
        ctx.rect(6, 6, 244, 52);
      }
      ctx.fill();

      // Border outline
      ctx.lineWidth = 3;
      ctx.strokeStyle = cellType === 'animal' ? '#38bdf8' : '#34d399';
      ctx.stroke();

      // Label text
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 32);

      const texture = new THREE.CanvasTexture(canvas);
      texture.minFilter = THREE.LinearFilter;
      const mat = new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(0.48, 0.12, 1);
      sprite.userData = { id, cellType, pickable: true };
      return sprite;
    },

    createLabelsGroup(cellType) {
      if (!window.THREE) return null;
      const group = new THREE.Group();
      group.name = `Labels_${cellType}`;

      const labelsData = cellType === 'animal' ? [
        { text: 'Membran Sel', id: 'membrane', pos: [0, 0.52, 0.1] },
        { text: 'Nukleus', id: 'nucleus', pos: [-0.08, 0.22, 0] },
        { text: 'Sitoplasma', id: 'cytoplasm', pos: [0.36, 0.12, 0] },
        { text: 'Mitokondria', id: 'mitochondria', pos: [0.34, -0.25, 0.1] },
        { text: 'Sentriol', id: 'centrioles', pos: [-0.32, -0.28, 0.1] }
      ] : [
        { text: 'Dinding Sel', id: 'wall', pos: [-0.52, 0.42, 0] },
        { text: 'Membran Sel', id: 'membrane', pos: [-0.34, 0.22, 0] },
        { text: 'Nukleus', id: 'nucleus', pos: [0.35, 0.22, 0] },
        { text: 'Kloroplas', id: 'chloroplast', pos: [-0.35, -0.22, 0.12] },
        { text: 'Vakuol Besar', id: 'vacuole', pos: [0, 0.08, 0] },
        { text: 'Mitokondria', id: 'mitochondria', pos: [0.28, -0.24, 0.12] }
      ];

      labelsData.forEach(item => {
        const sprite = this.createOrganelleLabelSprite(item.text, item.id, cellType);
        if (sprite) {
          sprite.position.set(...item.pos);
          group.add(sprite);
          this.interactiveObjects.push(sprite);
        }
      });

      group.visible = this.showLabels;
      return group;
    },

    updateModelsLayout() {
      ['animal', 'plant'].forEach((type) => {
        const cell = this.cells[type];
        if (!cell || !cell.modelHolder) return;

        // STRICT ISOLATION: Model holder hanya kelihatan jika sel ini benar-benar diaktifkan melalui imbasan kadnya!
        cell.modelHolder.visible = !!cell.isActive;
        cell.modelHolder.position.set(0, 0, 0);
        cell.modelHolder.scale.setScalar(cell.scale);
        cell.modelHolder.rotation.x = cell.rotation.x;
        cell.modelHolder.rotation.y = cell.rotation.y;

        if (type === 'animal') {
          if (this.animalHighlightRing) this.animalHighlightRing.visible = false;
          if (this.animalLabelsGroup) this.animalLabelsGroup.visible = this.showLabels && cell.isActive;
        } else {
          if (this.plantHighlightRing) this.plantHighlightRing.visible = false;
          if (this.plantLabelsGroup) this.plantLabelsGroup.visible = this.showLabels && cell.isActive;
        }
      });
    },

    loadModel(cellType) {
      // STRICT MARKER ISOLATION: Compare Mode TIDAK BOLEH sekali-kali auto-memaparkan atau auto-memuatkan sel yang belum diimbas!
      if (cellType === 'compare') {
        const animalLocked = this.cells.animal.isActive && this.cells.animal.spatialMode === 'POV_LOCKED';
        const plantLocked = this.cells.plant.isActive && this.cells.plant.spatialMode === 'POV_LOCKED';

        if (!animalLocked || !plantLocked) {
          showToast('⚖️ Untuk membandingkan kedua-dua sel, sila imbas Kad Sel Haiwan dan Kad Sel Tumbuhan secara berasingan dan kunci pandangan setiap sel.', 3800);
        } else {
          showToast('⚖️ Kedua-dua sel telah dikunci pandangan! Pusingkan peranti untuk membandingkan Sel Haiwan & Sel Tumbuhan.', 3000);
        }
        updateDiagnosticsData();
        return;
      }

      if (cellType !== 'animal' && cellType !== 'plant') return;
      this.focusedCell = cellType;
      const cell = this.cells[cellType];
      cell.isActive = true;
      this.clearSelection();

      // Re-anchor ke marker fizikal sel ini sendiri jika dalam MARKER_MODE
      if (cell.spatialMode === 'MARKER_MODE') {
        const targetAnchor = (cellType === 'plant') ? ARState.anchorCellQuestPlant : ARState.anchorCellQuestAnimal;
        if (targetAnchor && targetAnchor.group) {
          ARState.anchorCellQuest = targetAnchor;
          cell.anchorGroup = targetAnchor.group;
          if (cell.rootGroup && cell.rootGroup.parent !== targetAnchor.group && cell.rootGroup.parent !== this.camera) {
            targetAnchor.group.add(cell.rootGroup);
          }
        }
      }

      if (DOM.cqHudCellName) {
        DOM.cqHudCellName.textContent = cell.label;
      }

      this.updateModelsLayout();

      if (!cell.loaded) {
        this.loadSingleCell(cellType);
      } else {
        this.syncExplodedDockForActiveCells(cellType);
        updateDiagnosticsData();
      }
    },

    loadSingleCell(cellType) {
      if (this.cachedGltfScenes[cellType]) {
        console.log(`[CellQuestAR] Menggunakan model cache memori: ${cellType}`);
        this.glbLoadStatus = `Berjaya (Cache Memori)`;
        this.buildModel(cellType, this.cachedGltfScenes[cellType]);
        updateDiagnosticsData();
        return;
      }

      // Show loading spinner
      this.glbLoadStatus = 'Memuatkan (0%)...';
      if (DOM.cqLoadingSpinner) DOM.cqLoadingSpinner.classList.remove('hidden');
      if (DOM.cqSpinnerText) {
        DOM.cqSpinnerText.textContent = cellType === 'animal'
          ? 'Memuatkan Model 3D Sel Haiwan (2.8 MB)...'
          : 'Memuatkan Model 3D Sel Tumbuhan (12.8 MB)...';
      }
      updateDiagnosticsData();

      const modelUrl = cellType === 'animal' ? '/models/animal_cell_final.glb' : '/models/plant_cell_arselnel.glb';
      console.log(`[CellQuestAR] Memuatkan GLB: ${modelUrl}`);

      if (window.THREE && typeof THREE.GLTFLoader === 'function') {
        const loader = new THREE.GLTFLoader();
        loader.load(
          modelUrl,
          (gltf) => {
            this.cachedGltfScenes[cellType] = gltf.scene;
            this.buildModel(cellType, gltf.scene);
            this.glbLoadStatus = `Berjaya (${this.interactiveObjects.length} mesh)`;
            if (DOM.cqLoadingSpinner) DOM.cqLoadingSpinner.classList.add('hidden');
            showToast(`✨ Model 3D ${cellType === 'animal' ? 'Sel Haiwan' : 'Sel Tumbuhan'} sedia!`, 2000);
            updateDiagnosticsData();
          },
          (xhr) => {
            if (xhr.lengthComputable && DOM.cqSpinnerText) {
              const pct = Math.round((xhr.loaded / xhr.total) * 100);
              this.glbLoadStatus = `Memuatkan (${pct}%)`;
              DOM.cqSpinnerText.textContent = `Memuatkan ${cellType === 'animal' ? 'Sel Haiwan' : 'Sel Tumbuhan'} (${pct}%)...`;
              updateDiagnosticsData();
            }
          },
          (err) => {
            console.warn('[CellQuestAR] Ralat memuatkan fail GLB, membina sandaran prosedural 3D:', err);
            this.glbLoadStatus = `Gagal: ${err && err.message ? err.message : 'Ralat Fail'} (Sandaran Aktif)`;
            this.buildProceduralBackup(cellType);
            if (DOM.cqLoadingSpinner) DOM.cqLoadingSpinner.classList.add('hidden');
            showToast(`✨ Model 3D ${cellType === 'animal' ? 'Sel Haiwan' : 'Sel Tumbuhan'} aktif!`, 2000);
            updateDiagnosticsData();
          }
        );
      } else {
        console.warn('[CellQuestAR] THREE.GLTFLoader belum sedia, membina sandaran prosedural 3D');
        this.glbLoadStatus = 'GLTFLoader Tiada (Sandaran Aktif)';
        this.buildProceduralBackup(cellType);
        if (DOM.cqLoadingSpinner) DOM.cqLoadingSpinner.classList.add('hidden');
        updateDiagnosticsData();
      }
    },

    computeResponsiveTargetSize() {
      const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1024;
      const vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 768;
      const { camHalfW, camHalfH } = this.ensurePOVFrustum();
      // Derive actual screen frustum width from live viewport aspect (handles MindAR video-aspect overrides)
      const viewHalfW = Math.min(camHalfW, camHalfH * (vw / Math.max(200, vh)));
      const topSafePx = (vw <= 768 || vh <= 460) ? 100 : 112;
      const botSafePx = vh <= 460 ? 44 : 56;
      const usableFracY = Math.max(0.42, (vh - topSafePx - botSafePx) / Math.max(240, vh));
      const usableH = (camHalfH * 2) * usableFracY;
      const usableW = (viewHalfW * 2) * 0.78;
      const minUsable = Math.min(usableW, usableH);
      // Fit entire 3D bounding box (including tilted corners) comfortably inside the usable AR viewport
      return Math.max(0.24, Math.min(0.90, minUsable * 0.58));
    },

    getSafeViewportYOffset(camHalfH) {
      const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1024;
      const vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 768;
      const topSafePx = (vw <= 768 || vh <= 460) ? 100 : 112;
      const botSafePx = vh <= 460 ? 44 : 56;
      const offsetFrac = -((topSafePx - botSafePx) / (2 * Math.max(300, vh)));
      return Math.max(-0.16, Math.min(0, offsetFrac * (camHalfH * 2)));
    },

    updateResponsiveFit() {
      const targetSize = this.computeResponsiveTargetSize();
      const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1024;
      const vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 768;
      const isNarrowPortrait = vw <= 480 && vh > vw;
      ['animal', 'plant'].forEach((type) => {
        const cell = this.cells[type];
        if (!cell || !cell.fitGroup || !cell.rawMaxDim || !cell.rawCenter) return;
        const typeFactor = (type === 'plant' && isNarrowPortrait) ? 0.86 : 1.0;
        const fit = (targetSize * typeFactor) / cell.rawMaxDim;
        cell.fitGroup.scale.setScalar(fit);
        cell.fitGroup.position.set(-cell.rawCenter.x * fit, -cell.rawCenter.y * fit, -cell.rawCenter.z * fit);
        cell.baseFitScale = fit;
      });
      this.applyModelPosition();
    },

    buildModel(cellType, gltfScene) {
      const targetHolder = (cellType === 'animal') ? this.animalHolder : this.plantHolder;
      if (!targetHolder) return;

      while (targetHolder.children.length > 0) {
        const child = targetHolder.children[0];
        targetHolder.remove(child);
      }

      this.interactiveObjects = this.interactiveObjects.filter(obj => !obj.userData || obj.userData.cellType !== cellType);

      const instance = gltfScene.clone(true);

      // Responsive bounding-box fitting based on usable viewport area & camera frustum
      const bounds = new THREE.Box3().setFromObject(instance);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const cellObj = this.cells[cellType];
      if (cellObj) {
        cellObj.rawSize = size.clone();
        cellObj.rawCenter = center.clone();
        cellObj.rawMaxDim = maxDim;
      }
      const targetSize = this.computeResponsiveTargetSize();
      const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1024;
      const vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 768;
      const plantMobileFactor = (cellType === 'plant' && vw <= 480 && vh > vw) ? 0.86 : 1.0;
      const fit = (targetSize * plantMobileFactor) / maxDim;

      this.currentBoundsStr = `[${size.x.toFixed(1)}, ${size.y.toFixed(1)}, ${size.z.toFixed(1)}]`;
      this.currentRadiusStr = `${(maxDim * 0.5 * fit).toFixed(2)} unit`;

      const fitGroup = new THREE.Group();
      fitGroup.name = `CellQuest_${cellType}_Fit`;
      fitGroup.scale.setScalar(fit);
      fitGroup.position.set(-center.x * fit, -center.y * fit, -center.z * fit);
      fitGroup.add(instance);
      targetHolder.add(fitGroup);
      if (cellObj) {
        cellObj.fitGroup = fitGroup;
        cellObj.baseFitScale = fit;
      }

      if (cellType === 'animal') {
        instance.traverse((node) => {
          if (!node.isMesh) return;
          node.frustumCulled = false;

          let id = '';
          for (let p = node; p && p !== instance.parent; p = p.parent) {
            if (ANIMAL_MESH_MAP[p.name]) {
              id = ANIMAL_MESH_MAP[p.name];
              break;
            }
          }
          if (!id && ANIMAL_MESH_MAP[node.name]) {
            id = ANIMAL_MESH_MAP[node.name];
          }

          node.userData = {
            ...node.userData,
            id,
            cellType: 'animal',
            pickable: !!id,
            baseEmissive: node.material && node.material.emissive ? node.material.emissive.getHex() : 0,
            baseEmissiveIntensity: node.material ? (node.material.emissiveIntensity || 0) : 0
          };

          if (node.material) {
            const cloneMat = (m) => {
              const c = m.clone();
              c.side = THREE.DoubleSide;
              if (c.map) c.map.encoding = THREE.sRGBEncoding;
              return c;
            };
            node.material = Array.isArray(node.material) ? node.material.map(cloneMat) : cloneMat(node.material);
          }

          this.interactiveObjects.push(node);
        });

        this.animalHighlightRing = this.createHighlightRing('animal');
        if (this.animalHighlightRing) targetHolder.add(this.animalHighlightRing);
        this.animalLabelsGroup = this.createLabelsGroup('animal');
        if (this.animalLabelsGroup) targetHolder.add(this.animalLabelsGroup);
        this.hasLoadedAnimal = true;

      } else if (cellType === 'plant') {
        // Authoritative verified mapping from plant_cell_organelle_map.json & GLB extras
        // Accepts ONLY source_named, visual_verified, and manual_verified statuses!
        const VERIFIED_PLANT_STATUSES = new Set(['source_named', 'visual_verified', 'manual_verified']);
        const CANONICAL_PLANT_ORG_MAP = {
          golgi_apparatus: 'golgi',
          endoplasmic_reticulum: 'er',
          mitochondrion: 'mitochondria',
          nucleus: 'nucleus',
          nucleolus: 'nucleolus',
          cell_wall: 'wall',
          cell_membrane: 'membrane',
          cytoplasm: 'cytoplasm',
          vacuole: 'vacuole',
          chloroplast: 'chloroplast',
          ribosome: 'ribosome'
        };
        const VERIFIED_PLANT_NODE_MAP = {
          golgi_apparatus_001: 'golgi',
          golgi_apparatus_002: 'golgi',
          endoplasmic_reticulum_002: 'er',
          mitochondrion_001: 'mitochondria',
          mitochondrion_002: 'mitochondria',
          mitochondrion_003: 'mitochondria',
          mitochondrion_004: 'mitochondria',
          mitochondrion_005: 'mitochondria'
        };

        const resolveVerifiedPlantOrganelle = (meshNode) => {
          for (let p = meshNode; p && p !== instance.parent; p = p.parent) {
            const ud = p.userData || {};
            if (VERIFIED_PLANT_STATUSES.has(ud.identificationStatus) && ud.organelleId) {
              const mapped = CANONICAL_PLANT_ORG_MAP[ud.organelleId];
              if (mapped) return { id: mapped, status: ud.identificationStatus, nodeName: p.name };
            }
            if (p.name && VERIFIED_PLANT_NODE_MAP[p.name]) {
              return { id: VERIFIED_PLANT_NODE_MAP[p.name], status: 'source_named', nodeName: p.name };
            }
            if (ud.identificationStatus && !VERIFIED_PLANT_STATUSES.has(ud.identificationStatus)) {
              return { id: '', status: ud.identificationStatus, nodeName: p.name };
            }
          }
          return { id: '', status: 'unidentified', nodeName: meshNode.name || '' };
        };

        instance.traverse((node) => {
          if (!node.isMesh) return;
          node.frustumCulled = false;

          const resolved = resolveVerifiedPlantOrganelle(node);

          // Preserve original materials, colours & textures; clone only for reversible highlight
          if (node.material) {
            const cloneMat = (m) => {
              const c = m.clone();
              c.side = THREE.DoubleSide;
              if (c.map) c.map.encoding = THREE.sRGBEncoding;
              return c;
            };
            node.material = Array.isArray(node.material) ? node.material.map(cloneMat) : cloneMat(node.material);
          }

          const materials = node.material ? (Array.isArray(node.material) ? node.material : [node.material]) : [];
          node.userData = {
            ...node.userData,
            id: resolved.id,
            identificationStatus: resolved.status,
            sourceNodeName: resolved.nodeName,
            cellType: 'plant',
            pickable: !!resolved.id,
            baseEmissive: materials.map(m => (m && m.emissive ? m.emissive.getHex() : 0)),
            baseEmissiveIntensity: materials.map(m => (m && typeof m.emissiveIntensity === 'number' ? m.emissiveIntensity : 0))
          };

          this.interactiveObjects.push(node);
        });

        this.plantHighlightRing = this.createHighlightRing('plant');
        if (this.plantHighlightRing) targetHolder.add(this.plantHighlightRing);
        this.plantLabelsGroup = null; // No permanent floating labels on the 3D plant cell model
        this.hasLoadedPlant = true;
      }

      this.updateModelsLayout();
      this.rootGroup.visible = true;
      updateDiagnosticsData();
      this.attachExplodedViewIfEnabled(cellType, instance);
      console.log(`[CellQuestAR] Model ${cellType} dibina dengan ${this.interactiveObjects.length} komponen interaktif`);
    },

    // Phase 4.1.1 — Independent per-cell Exploded View hook (strictly gated by Feature Flag)
    preloadExplodedViewIfEnabled() {
      if (!global.ArselnelFeatureFlags || !global.ArselnelFeatureFlags.isEnabled("explodedView")) return;
      global.ArselnelFeatureFlags.loadScriptsSequentially([
        "../assets/js/immersive/cell-organelle-groups.js",
        "../assets/js/immersive/ar-exploded-view.js",
        "../assets/js/immersive/immersive-ui-dock.js"
      ]).catch(() => {});
    },

    syncExplodedDockForActiveCells(preferredType) {
      if (this.explodedDock && typeof this.explodedDock.setSuspended === 'function') {
        this.explodedDock.setSuspended('no-visible-cell', !this.hasAnyEligibleCell());
      }
      if (!this.explodedDock) return;
      const animalOn = !!(this.cells.animal && this.cells.animal.isActive && this.explodedControllers && this.explodedControllers.animal && this.explodedControllers.animal.getState().attached);
      const plantOn = !!(this.cells.plant && this.cells.plant.isActive && this.explodedControllers && this.explodedControllers.plant && this.explodedControllers.plant.getState().attached);
      const inspectActive = !!(this.organelleInspector && this.organelleInspector.active);
      if (!inspectActive) {
        this.explodedDock.setSuspended("organelle-inspect", false);
      }
      if (preferredType && this.explodedControllers && this.explodedControllers[preferredType]) {
        this.explodedDock.setActiveKey(preferredType);
      } else if (animalOn && !plantOn) {
        this.explodedDock.setActiveKey("animal");
      } else if (plantOn && !animalOn) {
        this.explodedDock.setActiveKey("plant");
      }
      this.explodedDock.renderCellTabs();
      this.explodedDock.syncFromActive();
      this.explodedDock.syncVisibility(animalOn || plantOn);
      if (animalOn || plantOn) {
        this.explodedDock.updateDynamicPosition();
      }
    },

    attachExplodedViewIfEnabled(cellType, modelInstance) {
      if (!global.ArselnelFeatureFlags || !global.ArselnelFeatureFlags.isEnabled("explodedView")) return;
      if (!this.explodedControllers) this.explodedControllers = { animal: null, plant: null };
      const scripts = [
        "../assets/js/immersive/cell-organelle-groups.js",
        "../assets/js/immersive/ar-exploded-view.js",
        "../assets/js/immersive/immersive-ui-dock.js"
      ];
      const inspectEnabled = !!(global.ArselnelFeatureFlags && global.ArselnelFeatureFlags.isEnabled("organelleInspection"));
      if (inspectEnabled) scripts.push("../assets/js/immersive/ar-organelle-inspector.js");
      const livingEnabled = !!(global.ArselnelFeatureFlags && global.ArselnelFeatureFlags.isEnabled("livingCell"));
      if (livingEnabled) scripts.push("../assets/js/immersive/ar-living-cell.js");
      global.ArselnelFeatureFlags.loadScriptsSequentially(scripts).then(() => {
        if (!global.ArExplodedViewController) return;
        if (!this.explodedDock && global.ImmersiveExplodedDock) {
          this.explodedDock = new global.ImmersiveExplodedDock({
            context: "kotak",
            callbacks: {
              onResetView: () => {
                const c = this.explodedDock.getActiveController();
                if (c) c.reset();
              }
            }
          });
        }
        if (!this.explodedControllers[cellType]) {
          this.explodedControllers[cellType] = new global.ArExplodedViewController({
            instanceId: "kotak-" + cellType,
            onChange: () => { if (this.explodedDock) this.explodedDock.syncFromActive(); }
          });
        }
        this.explodedControllers[cellType].attachModel(modelInstance, cellType);
        if (this.explodedDock) {
          this.explodedDock.registerController(cellType, this.explodedControllers[cellType]);
          this.syncExplodedDockForActiveCells(cellType);
        }
        if (inspectEnabled && global.ArOrganelleInspector && !this.organelleInspector) {
          this.organelleInspector = new global.ArOrganelleInspector({
            context: "kotak",
            callbacks: {
              onStartLiving: ({ organelleId }) => {
                if (!global.ArLivingCellAnimator || !this.organelleInspector || !this.organelleInspector.arPivot) return false;
                if (!this.livingAnimator) {
                  this.livingAnimator = new global.ArLivingCellAnimator({
                    context: "kotak",
                    onStepChange: (info) => { if (this.organelleInspector) this.organelleInspector.updateLivingCaption(info); }
                  });
                }
                const box = new THREE.Box3().setFromObject(this.organelleInspector.arPivot);
                const sz = box.isEmpty() ? new THREE.Vector3(0.4, 0.4, 0.4) : box.getSize(new THREE.Vector3());
                const baseScale = this.organelleInspector.arBaseScale || 1;
                const localR = Math.max(0.06, (sz.length() * 0.45) / baseScale);
                return this.livingAnimator.start({ organelleId, mountParent: this.organelleInspector.arPivot, centerLocal: new THREE.Vector3(0, 0, 0), radius: localR });
              },
              onLivingPause: () => { if (this.livingAnimator) this.livingAnimator.pause(); },
              onLivingResume: () => { if (this.livingAnimator) this.livingAnimator.resume(); },
              onLivingReplay: () => { if (this.livingAnimator) this.livingAnimator.replay(); },
              onLivingPrev: () => { if (this.livingAnimator) this.livingAnimator.prevStep(); },
              onLivingNext: () => { if (this.livingAnimator) this.livingAnimator.nextStep(); },
              onLivingSetMode: (m) => { if (this.livingAnimator) this.livingAnimator.setMode(m); },
              onLivingSpeak: () => { if (this.livingAnimator) this.livingAnimator.speakCurrentStep(); },
              onStopLiving: () => { if (this.livingAnimator) this.livingAnimator.stop(); },
              getLivingStepInfo: () => (this.livingAnimator ? this.livingAnimator.getCurrentStepInfo() : null),
              onToggleVariant: (nextVar) => { if (this._lastInspectCtx) this.enterOrganelleInspection(this._lastInspectCtx.oid, this._lastInspectCtx.cType, nextVar); },
              onExit: () => {
                if (this.explodedDock) {
                  this.explodedDock.setSuspended("organelle-inspect", false);
                  this.explodedDock.updateDynamicPosition();
                }
              }
            }
          });
          const orgCard = document.getElementById("cq-organelle-card");
          if (orgCard && !document.getElementById("kotak-explore-organelle-btn")) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "kotak-explore-organelle-btn";
            btn.className = "ars-insp-trigger-btn";
            btn.textContent = (global.ArselnelI18n && global.ArselnelI18n.getLang() === "en") ? "🔬 Explore Organelle" : "🔬 Terokai Organel";
            btn.addEventListener("click", () => this.enterOrganelleInspection(this.selectedOrganelleId, this.selectedOrganelleCell || this.focusedCell));
            orgCard.appendChild(btn);
          }
        }
      }).catch((err) => {
        console.warn("[CellQuestAR] Exploded View lazy-load skipped:", err.message);
      });
    },

    enterOrganelleInspection(organelleId, cellType, variant = "cutaway") {
      const oid = organelleId || this.selectedOrganelleId;
      const cType = cellType || this.selectedOrganelleCell || this.focusedCell || "animal";
      if (!oid || !this.organelleInspector) return false;
      const cellObj = this.cells[cType];
      if (!cellObj || !cellObj.fitGroup) return false;
      let targetMeshes = [];
      let hasBoth = false;
      const expCtrl = this.explodedControllers && this.explodedControllers[cType];
      if (expCtrl && expCtrl.registry && global.CellOrganelleGroups && global.CellOrganelleGroups.selectPreferredGroup) {
        const chosen = global.CellOrganelleGroups.selectPreferredGroup(expCtrl.registry, oid, variant);
        if (chosen && chosen.members.length > 0) targetMeshes = chosen.members.map(m => m.node);
        hasBoth = global.CellOrganelleGroups.hasBothVariants(expCtrl.registry, oid);
      }
      if (!targetMeshes.length) {
        targetMeshes = this.interactiveObjects.filter(m => m && m.userData && m.userData.id === oid && m.userData.cellType === cType);
      }
      if (!targetMeshes.length) return false;
      const orgMeta = CELLQUEST_ORGANELLES[oid];
      const orgName = orgMeta ? orgMeta.name : oid;
      if (DOM.cqOrganelleCard) DOM.cqOrganelleCard.classList.add('hidden');
      if (typeof document !== 'undefined' && document.body) document.body.classList.remove('cq-organelle-open');
      this.isPointerDown = false;
      this.clearSelection();
      this._lastInspectCtx = { oid, cType };
      const entered = this.organelleInspector.enterInspection({
        organelleId: oid,
        organelleName: orgName,
        cellType: cType,
        organelleMeshes: targetMeshes,
        fitGroup: cellObj.fitGroup,
        mountParent: cellObj.rootGroup || cellObj.fitGroup.parent,
        variant,
        hasVariantToggle: hasBoth
      });
      if (entered && this.explodedDock) {
        this.explodedDock.setSuspended("organelle-inspect", true);
      }
      return entered;
    },

    exitOrganelleInspection() {
      if (!this.organelleInspector || !this.organelleInspector.active) return false;
      return this.organelleInspector.exitInspection();
    },

    buildProceduralBackup(cellType) {
      const targetHolder = (cellType === 'animal') ? this.animalHolder : this.plantHolder;
      if (!targetHolder) return;

      while (targetHolder.children.length > 0) {
        const c = targetHolder.children[0];
        targetHolder.remove(c);
      }

      this.interactiveObjects = this.interactiveObjects.filter(obj => !obj.userData || obj.userData.cellType !== cellType);

      const holder = new THREE.Group();
      holder.position.z += 0.35;
      const isMobile = (typeof window !== 'undefined' && window.innerWidth <= 768);
      if (isMobile) {
        holder.scale.setScalar(0.58);
      }

      this.currentBoundsStr = '[1.2, 0.9, 0.9]';
      this.currentRadiusStr = '0.72 unit';

      const addSphere = (id, pos, radius, color, opacity = 1) => {
        const geo = new THREE.SphereGeometry(radius, 24, 18);
        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.5,
          transparent: opacity < 1,
          opacity,
          side: THREE.DoubleSide
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(...pos);
        mesh.frustumCulled = false;
        mesh.userData = { id, cellType, pickable: true, baseEmissive: 0, baseEmissiveIntensity: 0 };
        holder.add(mesh);
        this.interactiveObjects.push(mesh);
        return mesh;
      };

      if (cellType === 'animal') {
        // Membrane & Cytoplasm
        addSphere('membrane', [0, 0, 0], 0.72, 0x13a99c, 0.45);
        addSphere('cytoplasm', [0, 0, 0], 0.68, 0x8ddbd3, 0.25);
        // Nucleus
        addSphere('nucleus', [-0.08, 0.08, 0], 0.24, 0x8e4cc4);
        // Mitochondria
        addSphere('mitochondria', [0.35, -0.18, 0.1], 0.11, 0xe66a35);
        addSphere('mitochondria', [-0.32, -0.2, -0.1], 0.1, 0xe66a35);
        // Vacuole
        addSphere('vacuole', [-0.25, 0.28, 0.15], 0.09, 0x38a9c6, 0.7);
        // Centrioles
        addSphere('centrioles', [-0.28, -0.28, 0.12], 0.08, 0xf0b429);
        // Lysosome
        addSphere('lysosome', [0.38, 0.18, -0.1], 0.07, 0xe985b8);

        this.animalHighlightRing = this.createHighlightRing('animal');
        if (this.animalHighlightRing) targetHolder.add(this.animalHighlightRing);
        this.animalLabelsGroup = this.createLabelsGroup('animal');
        if (this.animalLabelsGroup) targetHolder.add(this.animalLabelsGroup);
        this.hasLoadedAnimal = true;
      } else {
        // Plant cell box wall
        const wallGeo = new THREE.BoxGeometry(1.2, 0.85, 0.85);
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x348a4d, roughness: 0.4, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
        const wallMesh = new THREE.Mesh(wallGeo, wallMat);
        wallMesh.frustumCulled = false;
        wallMesh.userData = { id: 'wall', cellType, pickable: true, baseEmissive: 0, baseEmissiveIntensity: 0 };
        holder.add(wallMesh);
        this.interactiveObjects.push(wallMesh);

        addSphere('membrane', [0, 0, 0], 0.45, 0x13a99c, 0.35);
        addSphere('vacuole', [-0.02, 0.05, 0], 0.22, 0x38a9c6, 0.65);
        addSphere('nucleus', [0.32, 0.15, -0.1], 0.14, 0x8e4cc4);
        addSphere('chloroplast', [-0.35, 0.18, 0.15], 0.11, 0x4c9b36);
        addSphere('chloroplast', [-0.32, -0.16, -0.15], 0.1, 0x4c9b36);
        addSphere('mitochondria', [0.24, -0.18, 0.12], 0.09, 0xe66a35);

        this.plantHighlightRing = this.createHighlightRing('plant');
        if (this.plantHighlightRing) targetHolder.add(this.plantHighlightRing);
        this.plantLabelsGroup = this.createLabelsGroup('plant');
        if (this.plantLabelsGroup) targetHolder.add(this.plantLabelsGroup);
        this.hasLoadedPlant = true;
      }

      targetHolder.add(holder);
      this.attachExplodedViewIfEnabled(cellType, holder);
      this.updateModelsLayout();
      this.rootGroup.visible = true;
      updateDiagnosticsData();
    },

    toggleDebugCube() {
      if (this.debugCubeMesh) {
        this.modelHolder.remove(this.debugCubeMesh);
        if (this.debugCubeMesh.geometry) this.debugCubeMesh.geometry.dispose();
        if (this.debugCubeMesh.material) this.debugCubeMesh.material.dispose();
        this.debugCubeMesh = null;
        showToast('Kiub Debug 3D dimatikan', 1500);
        updateDiagnosticsData();
        return false;
      } else {
        const geo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
        const mat = new THREE.MeshStandardMaterial({
          color: 0x00ffcc,
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 0.85,
          emissive: 0x005544,
          emissiveIntensity: 0.8,
          side: THREE.DoubleSide
        });
        this.debugCubeMesh = new THREE.Mesh(geo, mat);
        this.debugCubeMesh.position.set(0, 0, 0.35);
        this.debugCubeMesh.frustumCulled = false;
        this.modelHolder.add(this.debugCubeMesh);
        showToast('✨ Kiub Debug 3D dipaparkan!', 2000);
        updateDiagnosticsData();
        return true;
      }
    },

    clearModelHolder() {
      if (this.animalHolder) {
        while (this.animalHolder.children.length > 0) {
          const child = this.animalHolder.children[0];
          this.animalHolder.remove(child);
        }
      }
      if (this.plantHolder) {
        while (this.plantHolder.children.length > 0) {
          const child = this.plantHolder.children[0];
          this.plantHolder.remove(child);
        }
      }
      this.interactiveObjects = [];
      this.debugCubeMesh = null;
      this.hasLoadedAnimal = false;
      this.hasLoadedPlant = false;
    },

    selectOrganelle(id, cellType) {
      const org = CELLQUEST_ORGANELLES[id];
      if (!org) return;
      if (this.organelleInspector && this.organelleInspector.active && (!cellType || this.organelleInspector.cellType === cellType)) {
        return; // Strictly locked to inspected organelle — never pop up info card behind FOKUS ORGANEL
      }

      // Remove highlight from any previously selected organelle before highlighting the new one
      this.clearSelection();

      this.selectedOrganelleId = id;
      this.selectedOrganelleCell = cellType || this.selectedCell;

      // Apply immediate non-destructive highlight to all meshes belonging to this verified organelle
      this.interactiveObjects.forEach((m) => {
        if (m.userData && m.userData.id === id && (!cellType || m.userData.cellType === cellType)) {
          const materials = Array.isArray(m.material) ? m.material : [m.material];
          materials.forEach((mat) => {
            if (mat && mat.emissive) {
              mat.emissive.setHex(0xffd166);
              mat.emissiveIntensity = 0.65;
            }
          });
        }
      });

      if (DOM.cqCardIcon) { if (window.ArselnelOrganelleIcons && typeof window.ArselnelOrganelleIcons.render === 'function') { DOM.cqCardIcon.innerHTML = window.ArselnelOrganelleIcons.render(id, { size: 28, decorative: false }); } else { DOM.cqCardIcon.textContent = org.icon; } }
      const typeBadge = cellType ? (cellType === 'animal' ? ' (Sel Haiwan)' : ' (Sel Tumbuhan)') : '';
      if (DOM.cqCardName) DOM.cqCardName.textContent = org.name.toUpperCase() + typeBadge;
      if (DOM.cqCardCategory) DOM.cqCardCategory.textContent = org.category;
      if (DOM.cqCardFunction) DOM.cqCardFunction.textContent = org.description;
      if (DOM.cqCardAnalogy) DOM.cqCardAnalogy.textContent = org.analogy;
      if (DOM.cqCardFact) DOM.cqCardFact.textContent = org.fact;

      if (DOM.cqOrganelleCard) DOM.cqOrganelleCard.classList.remove('hidden');
      if (DOM.cqHintPill) DOM.cqHintPill.classList.add('hidden');
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.add('cq-organelle-open');
      if (this.explodedDock) this.explodedDock.syncOrganelleCardSuspension();
      }

      showToast(`${org.icon} ${org.name} dipilih`, 1800);
    },

    clearSelection() {
      this.selectedOrganelleId = null;
      if (DOM.cqOrganelleCard) DOM.cqOrganelleCard.classList.add('hidden');
      if (DOM.cqHintPill) DOM.cqHintPill.classList.remove('hidden');
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('cq-organelle-open');
      if (this.explodedDock) { this.explodedDock.syncOrganelleCardSuspension(); this.explodedDock.updateDynamicPosition(); }
      }

      // Restore base emissive on all objects
      this.interactiveObjects.forEach((m) => {
        const materials = Array.isArray(m.material) ? m.material : [m.material];
        const baseColors = Array.isArray(m.userData.baseEmissive) ? m.userData.baseEmissive : [m.userData.baseEmissive || 0];
        const baseIntensities = Array.isArray(m.userData.baseEmissiveIntensity) ? m.userData.baseEmissiveIntensity : [m.userData.baseEmissiveIntensity || 0];
        materials.forEach((mat, i) => {
          if (mat && mat.emissive) {
            mat.emissive.setHex(baseColors[i] || 0);
            mat.emissiveIntensity = baseIntensities[i] || 0;
          }
        });
      });
    },

    onCellTargetFound(cellType) {
      const type = (cellType === 'plant') ? 'plant' : 'animal';
      const cell = this.cells[type];
      if (!cell) return;

      // Pastikan enjin sudah diinisialisasi
      if (!this.cells.animal.rootGroup || !this.cells.plant.rootGroup) {
        this.init(ARState.scene, ARState.anchorCellQuest ? ARState.anchorCellQuest.group : null, ARState.camera, ARState.renderer);
      }

      cell.isDetected = true;
      cell.isActive = true;
      cell.isVisible = true;
      cell.trackingState = 'MARKER_TRACKED';
      if (DOM.cellquestArHud) DOM.cellquestArHud.classList.remove('hidden');
      if (DOM.cqBottomPovDock) DOM.cqBottomPovDock.classList.remove('hidden');
      if (DOM.cqHintPill && !this.selectedOrganelleId) DOM.cqHintPill.classList.remove('hidden');
      if (this.explodedDock && typeof this.explodedDock.setSuspended === 'function') {
        this.explodedDock.setSuspended('no-visible-cell', false);
      }
      this.hasTargetLock = true;
      this.focusedCell = type;

      if (cell.spatialMode === 'MARKER_MODE') {
        const targetAnchor = (type === 'plant') ? ARState.anchorCellQuestPlant : ARState.anchorCellQuestAnimal;
        if (targetAnchor && targetAnchor.group) {
          cell.anchorGroup = targetAnchor.group;
          cell.anchorGroup.visible = true;
          if (cell.rootGroup && cell.rootGroup.parent !== cell.anchorGroup) {
            cell.anchorGroup.add(cell.rootGroup);
          }
        }
        if (cell.rootGroup) cell.rootGroup.visible = true;
        if (cell.hologramPedestal && cell.hologramPedestal.group) cell.hologramPedestal.group.visible = true;
      }

      this.activate(type);
      updateDiagnosticsData();
    },

    isCellEligible(cellType) {
      const type = (cellType === 'plant') ? 'plant' : 'animal';
      const c = this.cells && this.cells[type];
      if (!c) return false;
      return Boolean(c.isVisible || c.spatialMode === 'POV_LOCKED' || c.spatialMode === 'POV_SETUP' || c.spatialMode === 'SCREEN_PINNED' || (c.isActive && c.trackingState !== 'MARKER_LOST'));
    },

    hasAnyEligibleCell() {
      return this.isCellEligible('animal') || this.isCellEligible('plant');
    },

    syncVisibilityWithEligibility() {
      const aElig = this.isCellEligible('animal');
      const pElig = this.isCellEligible('plant');
      const anyElig = aElig || pElig;

      if (!anyElig) {
        if (DOM.cellquestArHud) DOM.cellquestArHud.classList.add('hidden');
        if (DOM.cqBottomPovDock) DOM.cqBottomPovDock.classList.add('hidden');
        if (DOM.cqBottomControls) DOM.cqBottomControls.classList.add('hidden');
        if (DOM.cqHintPill) DOM.cqHintPill.classList.add('hidden');
        if (DOM.cqOrganellePanel) DOM.cqOrganellePanel.classList.add('hidden');
        if (DOM.cqDockQuickSwitch) DOM.cqDockQuickSwitch.classList.add('hidden');
        if (this.explodedDock && typeof this.explodedDock.setSuspended === 'function') {
          this.explodedDock.setSuspended('no-visible-cell', true);
        }
        if (typeof updateMultiPanelUI === 'function') updateMultiPanelUI();
        if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
          window.ARSELNEL_ADAPTIVE_UI.syncContext();
        }
        if (window.ARSELNEL_TV_NOTES && typeof window.ARSELNEL_TV_NOTES._syncScannerOverlayVisibility === 'function') {
          window.ARSELNEL_TV_NOTES._syncScannerOverlayVisibility();
        }
        return false;
      }

      // At least one cell is eligible: transfer focus if focused cell was lost
      if (!this.isCellEligible(this.focusedCell)) {
        this.focusedCell = aElig ? 'animal' : 'plant';
      }
      if (DOM.cellquestArHud) DOM.cellquestArHud.classList.remove('hidden');
      if (DOM.cqBottomPovDock) DOM.cqBottomPovDock.classList.remove('hidden');
      if (DOM.cqDockQuickSwitch) DOM.cqDockQuickSwitch.classList.toggle('hidden', !(aElig && pElig));
      if (this.explodedDock && typeof this.explodedDock.setSuspended === 'function') {
        this.explodedDock.setSuspended('no-visible-cell', false);
      }
      this.updateHUDModeUI();
      if (typeof this.syncExplodedDockForActiveCells === 'function') {
        this.syncExplodedDockForActiveCells(this.focusedCell);
      }
      if (typeof updateMultiPanelUI === 'function') updateMultiPanelUI();
      if (window.ARSELNEL_ADAPTIVE_UI && typeof window.ARSELNEL_ADAPTIVE_UI.syncContext === 'function') {
        window.ARSELNEL_ADAPTIVE_UI.syncContext();
      }
      return true;
    },

    onCellTargetLost(cellType) {
      const type = (cellType === 'plant') ? 'plant' : 'animal';
      const cell = this.cells[type];
      if (!cell) return;

      cell.isDetected = false;
      cell.trackingState = 'MARKER_LOST';
      if (cell.spatialMode === 'MARKER_MODE') {
        if (cell.rootGroup) cell.rootGroup.visible = false;
        cell.isVisible = false;
        if (cell.anchorGroup) cell.anchorGroup.visible = false;
      } else {
        // POV_SETUP / POV_LOCKED / SCREEN_PINNED mengekalkan model sel ini aktif walaupun marker tiada
        if (cell.rootGroup) cell.rootGroup.visible = true;
      }
      this.syncVisibilityWithEligibility();
      updateDiagnosticsData();
    },

    onTargetFound() {
      this.onCellTargetFound(this.focusedCell);
    },

    onTargetLost() {
      this.onCellTargetLost(this.focusedCell);
    },

    update(time) {
      if (!this.isActive) return;
      const now = Number.isFinite(time) ? time : performance.now();
      const dt = this._lastUpdateTime ? Math.min(0.05, Math.max(0.001, (now - this._lastUpdateTime) / 1000)) : 0.016;
      this._lastUpdateTime = now;
      this._lastMindarTick = now;

      const anyInPOV = (this.cells.animal.spatialMode === 'POV_LOCKED' || this.cells.animal.spatialMode === 'POV_SETUP' ||
        this.cells.plant.spatialMode === 'POV_LOCKED' || this.cells.plant.spatialMode === 'POV_SETUP');

      if (anyInPOV) {
        initThreeHelpers();
        updateSmoothedQuaternion(dt);
        updatePOVHeadingFromQuaternion();
      }

      // Kemas kini kedudukan & orientasi setiap sel secara bebas
      this.applyModelPosition();

      const focusedCell = this.getCell();
      if (focusedCell.spatialMode === 'POV_SETUP') {
        this.updatePOVBannerSensorStatus();
      }

      // Auto-rotation pada sel yang difokuskan sahaja
      if (this.isAutoRotating && focusedCell && focusedCell.modelHolder) {
        focusedCell.rotation.y += 0.01;
        focusedCell.modelHolder.rotation.y = focusedCell.rotation.y;
      }

      // Pulse hologram pedestals bagi mana-mana sel dalam MARKER_MODE
      ['animal', 'plant'].forEach((type) => {
        const c = this.cells[type];
        if (c.isActive && c.hologramPedestal && c.hologramPedestal.ringMesh && c.spatialMode === 'MARKER_MODE' && c.trackingState === 'MARKER_TRACKED') {
          const p = 1.0 + Math.sin(time * 0.004) * 0.06;
          c.hologramPedestal.ringMesh.scale.set(p, p, 1);
        }
      });

      // Emissive pulse on selected organelle (strictly scoped to the selected cell)
      if (this.selectedOrganelleId) {
        const pulse = 0.5 + 0.4 * Math.sin(time * 0.006);
        this.interactiveObjects.forEach((m) => {
          if (m.userData && m.userData.id === this.selectedOrganelleId && (!this.selectedOrganelleCell || m.userData.cellType === this.selectedOrganelleCell)) {
            const materials = Array.isArray(m.material) ? m.material : [m.material];
            materials.forEach((mat) => {
              if (mat && mat.emissive) {
                mat.emissive.setHex(0xffd166); // Gold glow
                mat.emissiveIntensity = pulse;
              }
            });
          }
        });
      }

      // Phase 4.1 — Tick independent Exploded View controllers inside existing render loop
      if (this.explodedControllers) {
        const dtSec = this._lastExplodeTick ? Math.min(0.05, Math.max(0.004, (time - this._lastExplodeTick) * 0.001)) : 0.016;
        this._lastExplodeTick = time;
        if (this.explodedControllers.animal) this.explodedControllers.animal.tick(dtSec);
        if (this.explodedControllers.plant) this.explodedControllers.plant.tick(dtSec);
        if (this.livingAnimator) this.livingAnimator.tick(dtSec);
      }
    }
  };

  /**
   * Setup 3D Holographic Base on the marker in Three.js
   */
  function create3DHologramBase() {
    const group = new THREE.Group();

    // 1. Glowing Neon Boundary Square around Marker (1 unit = 1 marker width)
    const lineGeo = new THREE.BufferGeometry();
    const s = 0.52;
    const vertices = new Float32Array([
      -s, -s, 0, s, -s, 0,
      s, -s, 0, s, s, 0,
      s, s, 0, -s, s, 0,
      -s, s, 0, -s, -s, 0
    ]);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xff7a00,
      linewidth: 3,
      transparent: true,
      opacity: 0.95
    });
    const frameMesh = new THREE.LineSegments(lineGeo, lineMat);
    group.add(frameMesh);

    // 2. Corner Target Brackets (Sci-fi feel)
    const cs = 0.12;
    const bracketGeo = new THREE.BufferGeometry();
    const bVerts = new Float32Array([
      // Top-left
      -s, s - cs, 0, -s, s, 0, -s, s, 0, -s + cs, s, 0,
      // Top-right
      s - cs, s, 0, s, s, 0, s, s, 0, s, s - cs, 0,
      // Bottom-right
      s, -s + cs, 0, s, -s, 0, s, -s, 0, s - cs, -s, 0,
      // Bottom-left
      -s + cs, -s, 0, -s, -s, 0, -s, -s, 0, -s, -s + cs, 0
    ]);
    bracketGeo.setAttribute('position', new THREE.BufferAttribute(bVerts, 3));
    const bracketMat = new THREE.LineBasicMaterial({ color: 0x2dd4bf, linewidth: 4 });
    const brackets = new THREE.LineSegments(bracketGeo, bracketMat);
    group.add(brackets);

    // 3. Central Pulsing Hologram Beacon Disk
    const circleGeo = new THREE.RingGeometry(0.08, 0.28, 32);
    const circleMat = new THREE.MeshBasicMaterial({
      color: 0xff7a00,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.4
    });
    const beaconMesh = new THREE.Mesh(circleGeo, circleMat);
    beaconMesh.position.z = 0.02;
    group.add(beaconMesh);

    // 4. Upward Hologram Projector Light Beam
    const cylinderGeo = new THREE.CylinderGeometry(0.24, 0.12, 0.4, 32, 1, true);
    cylinderGeo.rotateX(Math.PI / 2);
    cylinderGeo.translate(0, 0, 0.2);
    const cylinderMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    const beamMesh = new THREE.Mesh(cylinderGeo, cylinderMat);
    group.add(beamMesh);

    return { group, beaconMesh, frameMesh };
  }

  /**
   * Setup 3D Sci-Fi Hologram Pedestal for CellQuest 3D Marker (Target 3)
   */
  function createCellQuestHologramPedestal() {
    const group = new THREE.Group();
    group.name = 'CellQuest_HologramPedestal';

    const s = 0.52;
    // 1. Neon blue square frame
    const lineGeo = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      -s, -s, 0.01, s, -s, 0.01,
      s, -s, 0.01, s, s, 0.01,
      s, s, 0.01, -s, s, 0.01,
      -s, s, 0.01, -s, -s, 0.01
    ]);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      linewidth: 3,
      transparent: true,
      opacity: 0.95
    });
    const frameMesh = new THREE.LineSegments(lineGeo, lineMat);
    group.add(frameMesh);

    // 2. Cyan corner target brackets
    const cs = 0.12;
    const bracketGeo = new THREE.BufferGeometry();
    const bVerts = new Float32Array([
      -s, s - cs, 0.015, -s, s, 0.015, -s, s, 0.015, -s + cs, s, 0.015,
      s - cs, s, 0.015, s, s, 0.015, s, s, 0.015, s, s - cs, 0.015,
      s, -s + cs, 0.015, s, -s, 0.015, s, -s, 0.015, s - cs, -s, 0.015,
      -s + cs, -s, 0.015, -s, -s, 0.015, -s, -s, 0.015, -s, -s + cs, 0.015
    ]);
    bracketGeo.setAttribute('position', new THREE.BufferAttribute(bVerts, 3));
    const bracketMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 4 });
    const brackets = new THREE.LineSegments(bracketGeo, bracketMat);
    group.add(brackets);

    // 3. Central glowing blue emitter ring
    const circleGeo = new THREE.RingGeometry(0.12, 0.38, 36);
    const circleMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45
    });
    const ringMesh = new THREE.Mesh(circleGeo, circleMat);
    ringMesh.position.z = 0.02;
    group.add(ringMesh);

    // 4. Outer dashed projection circle
    const outerRingGeo = new THREE.RingGeometry(0.42, 0.46, 36);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3
    });
    const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRingMesh.position.z = 0.02;
    group.add(outerRingMesh);

    return { group, ringMesh, outerRingMesh };
  }

  // System Modes (Single Active State Architecture)
  const SYSTEM_MODES = {
    MARKER: 'MARKER',                 // Scanning / floating on marker
    SCREEN_PINNED: 'SCREEN_PINNED',   // Pinned on screen (draggable)
    POV_SETUP: 'POV_SETUP',           // In POV mode, aiming towards desired target (CENTERED, NO SPATIAL DRIFT)
    POV_LOCKED: 'POV_LOCKED'          // Anchored on 3D spatial heading (active gyro projection)
  };

  /**
   * Transition System State explicitly to prevent overlapping panels and unexpected drift
   */
  function setSystemMode(newMode) {
    ARState.systemMode = newMode;
    console.log('[KotakAR] 🔄 Mod Sistem:', newMode);

    // Update diagnostics badge
    if (DOM.diagMode) DOM.diagMode.textContent = newMode;

    if (newMode === SYSTEM_MODES.POV_SETUP) {
      // 1. Hide original video floating anchor completely
      if (DOM.floatingAnchor) {
        DOM.floatingAnchor.classList.add('hidden');
        DOM.floatingAnchor.classList.remove('is-visible');
      }
      if (DOM.scannerOverlay) {
        DOM.scannerOverlay.classList.add('hidden');
      }

      // 2. Reveal appropriate POV panel (Video, Nota, Kuiz, or SelBot) via SpatialPanelManager
      if (typeof SpatialPanelManager !== 'undefined') {
        const hasVideo = ARState.activePanels && ARState.activePanels.has('video');
        const hasNota = ARState.activePanels && ARState.activePanels.has('nota');
        const hasKuiz = ARState.activePanels && ARState.activePanels.has('kuiz');
        const hasSelbot = ARState.activePanels && ARState.activePanels.has('selbot');

        // Manage SelBot POV Panel (Fasa 4F.1)
        if (hasSelbot || ARState.activeModule === 'selbot') {
          SpatialPanelManager.setPanelVisibility('selbot', true);
          if (DOM.povPanelSelbot) {
            const pSel = SpatialPanelManager.getPanel('selbot');
            if (!pSel || pSel.placementMode !== 'POV_LOCKED') {
              DOM.povPanelSelbot.classList.add('is-centered');
              DOM.povPanelSelbot.style.left = '50%';
              DOM.povPanelSelbot.style.top = (typeof getSafeAreaBounds === 'function' ? `${Math.round(getSafeAreaBounds(DOM.povPanelSelbot).safeCenterY)}px` : '55%');
              DOM.povPanelSelbot.style.transform = 'translate(-50%, -50%)';
            }
            DOM.povPanelSelbot.style.opacity = '1';
            DOM.povPanelSelbot.style.visibility = 'visible';
            DOM.povPanelSelbot.style.pointerEvents = 'auto';
          }
          if (typeof SelBotARController !== 'undefined') {
            SelBotARController.init();
          }
        } else {
          SpatialPanelManager.setPanelVisibility('selbot', false);
        }

        // Manage Kuiz POV Panel
        if (hasKuiz || ARState.activeModule === 'kuiz') {
          SpatialPanelManager.setPanelVisibility('kuiz', true);
          if (DOM.povPanelKuiz) {
            const pKuiz = SpatialPanelManager.getPanel('kuiz');
            if (!pKuiz || pKuiz.placementMode !== 'POV_LOCKED') {
              DOM.povPanelKuiz.classList.add('is-centered');
              DOM.povPanelKuiz.style.left = '50%';
              DOM.povPanelKuiz.style.top = (typeof getSafeAreaBounds === 'function' ? `${Math.round(getSafeAreaBounds(DOM.povPanelKuiz).safeCenterY)}px` : '55%');
              DOM.povPanelKuiz.style.transform = 'translate(-50%, -50%)';
            }
            DOM.povPanelKuiz.style.opacity = '1';
            DOM.povPanelKuiz.style.visibility = 'visible';
            DOM.povPanelKuiz.style.pointerEvents = 'auto';
          }
        } else {
          SpatialPanelManager.setPanelVisibility('kuiz', false);
        }

        // Manage Nota POV Panel
        if (hasNota || ARState.activeModule === 'nota') {
          SpatialPanelManager.setPanelVisibility('nota', true);
          if (DOM.povPanelNota) {
            const pNota = SpatialPanelManager.getPanel('nota');
            if (!pNota || pNota.placementMode !== 'POV_LOCKED') {
              DOM.povPanelNota.classList.add('is-centered');
              DOM.povPanelNota.style.left = '50%';
              DOM.povPanelNota.style.top = (typeof getSafeAreaBounds === 'function' ? `${Math.round(getSafeAreaBounds(DOM.povPanelNota).safeCenterY)}px` : '55%');
              DOM.povPanelNota.style.transform = 'translate(-50%, -50%)';
            }
            DOM.povPanelNota.style.opacity = '1';
          }
        } else {
          SpatialPanelManager.setPanelVisibility('nota', false);
        }

        // Manage Video POV Panel
        if (hasVideo || (!hasNota && !hasKuiz && !hasSelbot && ARState.activeModule === 'video')) {
          SpatialPanelManager.setPanelVisibility('video', true);
          if (DOM.povPanelVideo) {
            const pVid = SpatialPanelManager.getPanel('video');
            if (!pVid || pVid.placementMode !== 'POV_LOCKED') {
              DOM.povPanelVideo.classList.add('is-centered');
              DOM.povPanelVideo.style.left = '50%';
              DOM.povPanelVideo.style.top = (typeof getSafeAreaBounds === 'function' ? `${Math.round(getSafeAreaBounds(DOM.povPanelVideo).safeCenterY)}px` : '55%');
              DOM.povPanelVideo.style.transform = 'translate(-50%, -50%)';
            }
            DOM.povPanelVideo.style.opacity = '1';
          }
        } else if (ARState.activeModule !== 'video' && !hasVideo) {
          SpatialPanelManager.setPanelVisibility('video', false);
        }
      } else {
        if (DOM.povAnchor) {
          DOM.povAnchor.classList.remove('hidden');
          DOM.povAnchor.classList.add('is-visible', 'is-centered');
          DOM.povAnchor.style.left = '50%';
          DOM.povAnchor.style.top = (typeof getSafeAreaBounds === 'function' ? `${Math.round(getSafeAreaBounds(DOM.povAnchor).safeCenterY)}px` : '55%');
          DOM.povAnchor.style.transform = 'translate(-50%, -50%)';
          DOM.povAnchor.style.opacity = '1';
        }
      }

      // 3. Keep legacy recovery bar hidden (Multi-Panel Bar is active)
      if (DOM.povFixedRecoveryBar) {
        DOM.povFixedRecoveryBar.classList.add('hidden');
      }

      // 4. Hide off-screen pointer
      if (DOM.povOffscreenPointer) {
        DOM.povOffscreenPointer.classList.add('hidden');
      }

      // 5. Setup / Reset Button States
      ARState.pov.isAnchored = false;
      if (DOM.povBtnAnchor) {
        DOM.povBtnAnchor.classList.remove('is-locked', 'hidden');
        if (DOM.povAnchorIcon) DOM.povAnchorIcon.textContent = 'my_location';
        if (DOM.povAnchorText) DOM.povAnchorText.textContent = 'Letak di Arah Ini';
      }
      if (DOM.povNotaBtnAnchor) {
        DOM.povNotaBtnAnchor.classList.remove('is-locked', 'hidden');
        if (DOM.povNotaAnchorIcon) DOM.povNotaAnchorIcon.textContent = 'my_location';
        if (DOM.povNotaAnchorText) DOM.povNotaAnchorText.textContent = 'Letak di Arah Ini';
      }
      if (DOM.povKuizBtnAnchor) {
        DOM.povKuizBtnAnchor.classList.remove('is-locked', 'hidden');
        if (DOM.povKuizAnchorIcon) DOM.povKuizAnchorIcon.textContent = 'my_location';
        if (DOM.povKuizAnchorText) DOM.povKuizAnchorText.textContent = 'Letak di Arah Ini';
      }
      if (DOM.povSelbotBtnAnchor) {
        DOM.povSelbotBtnAnchor.classList.remove('is-locked', 'hidden');
        if (DOM.povSelbotAnchorIcon) DOM.povSelbotAnchorIcon.textContent = 'my_location';
        if (DOM.povSelbotAnchorText) DOM.povSelbotAnchorText.textContent = 'Letak di Arah Ini';
      }
      if (DOM.povValStatus) {
        DOM.povValStatus.textContent = 'Halakan peranti ke arah pilihan';
        DOM.povValStatus.style.color = '#38bdf8';
      }
      if (DOM.povNotaValStatus) {
        DOM.povNotaValStatus.textContent = 'Halakan peranti ke arah pilihan';
        DOM.povNotaValStatus.style.color = '#38bdf8';
      }
      if (DOM.povKuizValStatus) {
        DOM.povKuizValStatus.textContent = 'Halakan peranti ke arah pilihan';
        DOM.povKuizValStatus.style.color = '#c084fc';
      }
      if (DOM.povSelbotValStatus) {
        DOM.povSelbotValStatus.textContent = 'Halakan peranti ke arah pilihan';
        DOM.povSelbotValStatus.style.color = '#06b6d4';
      }
      if (DOM.povStatusBanner) {
        if (DOM.povBannerIcon) DOM.povBannerIcon.textContent = 'sensors';
        if (DOM.povBannerText) DOM.povBannerText.textContent = 'Halakan peranti ke arah pilihan, kemudian tekan "Letak di Arah Ini".';
      }
      if (DOM.povNotaStatusBanner) {
        if (DOM.povNotaBannerIcon) DOM.povNotaBannerIcon.textContent = 'sensors';
        if (DOM.povNotaBannerText) DOM.povNotaBannerText.textContent = 'Halakan peranti ke arah pilihan, kemudian tekan "Letak di Arah Ini".';
      }
      if (DOM.povKuizStatusBanner) {
        if (DOM.povKuizBannerIcon) DOM.povKuizBannerIcon.textContent = 'sensors';
        if (DOM.povKuizBannerText) DOM.povKuizBannerText.textContent = 'Halakan peranti ke arah pilihan, kemudian tekan "Letak di Arah Ini".';
      }
      if (DOM.povSelbotStatusBanner) {
        if (DOM.povSelbotBannerIcon) DOM.povSelbotBannerIcon.textContent = 'sensors';
        if (DOM.povSelbotBannerText) DOM.povSelbotBannerText.textContent = 'Halakan peranti ke arah pilihan, kemudian tekan "Letak di Arah Ini".';
      }
      if (DOM.floatingPovStatusText) {
        DOM.floatingPovStatusText.textContent = 'Halakan peranti ke arah pilihan';
      }
      if (DOM.povBannerActions) DOM.povBannerActions.classList.add('hidden');
      if (DOM.povNotaBannerActions) DOM.povNotaBannerActions.classList.add('hidden');
      if (DOM.povKuizBannerActions) DOM.povKuizBannerActions.classList.add('hidden');
      if (DOM.povSelbotBannerActions) DOM.povSelbotBannerActions.classList.add('hidden');

      // 6. Update stepwise back button HUD
      if (DOM.backHudText) DOM.backHudText.textContent = 'Semat Skrin';
      if (DOM.backHudIcon) DOM.backHudIcon.textContent = 'arrow_back';

    } else if (newMode === SYSTEM_MODES.POV_LOCKED) {
      // Anchored spatial mode: Remove .is-centered so projected transforms can position it
      if (DOM.povAnchor) {
        DOM.povAnchor.classList.remove('is-centered');
      }
      if (DOM.povPanelNota) {
        DOM.povPanelNota.classList.remove('is-centered');
      }
      if (DOM.povPanelKuiz) {
        DOM.povPanelKuiz.classList.remove('is-centered');
      }
      if (DOM.povPanelSelbot) {
        DOM.povPanelSelbot.classList.remove('is-centered');
      }
      if (DOM.povFixedRecoveryBar) {
        DOM.povFixedRecoveryBar.classList.add('hidden');
      }
      if (DOM.backHudText) DOM.backHudText.textContent = 'Tetapan Pandangan';

    } else if (newMode === SYSTEM_MODES.SCREEN_PINNED) {
      // Return to Screen-Pinned Mode
      ARState.pov.active = false;
      if (ARState.pov.rafId) {
        cancelAnimationFrame(ARState.pov.rafId);
        ARState.pov.rafId = null;
      }

      // Hide POV components (Video, Nota, Kuiz, SelBot)
      if (typeof SpatialPanelManager !== 'undefined') {
        SpatialPanelManager.setPanelVisibility('video', false);
        SpatialPanelManager.setPanelVisibility('nota', false);
        SpatialPanelManager.setPanelVisibility('kuiz', false);
        SpatialPanelManager.setPanelVisibility('selbot', false);
      }
      if (DOM.povAnchor) {
        DOM.povAnchor.classList.add('hidden');
        DOM.povAnchor.classList.remove('is-visible', 'is-centered');
      }
      if (DOM.povPanelNota) {
        DOM.povPanelNota.classList.add('hidden');
        DOM.povPanelNota.classList.remove('is-visible', 'is-centered');
      }
      if (DOM.povPanelKuiz) {
        DOM.povPanelKuiz.classList.add('hidden');
        DOM.povPanelKuiz.classList.remove('is-visible', 'is-centered');
      }
      if (DOM.povPanelSelbot) {
        DOM.povPanelSelbot.classList.add('hidden');
        DOM.povPanelSelbot.classList.remove('is-visible', 'is-centered');
      }
      if (DOM.povFixedRecoveryBar) {
        DOM.povFixedRecoveryBar.classList.add('hidden');
      }
      if (DOM.povOffscreenPointer) {
        DOM.povOffscreenPointer.classList.add('hidden');
      }
      if (DOM.povSimController) {
        DOM.povSimController.classList.add('hidden');
      }

      // Show floating panel in pinned mode
      if (DOM.floatingAnchor) {
        DOM.floatingAnchor.classList.remove('hidden');
        DOM.floatingAnchor.classList.add('is-visible');
      }
      placeVideoOnScreen(true);

      // Update back button HUD
      if (DOM.backHudText) DOM.backHudText.textContent = 'Imbas Kad AR';

    } else if (newMode === SYSTEM_MODES.MARKER) {
      // Return to standard marker scanning
      ARState.isPinned = false;
      ARState.pov.active = false;
      if (ARState.pov.rafId) {
        cancelAnimationFrame(ARState.pov.rafId);
        ARState.pov.rafId = null;
      }

      if (DOM.povAnchor) {
        DOM.povAnchor.classList.add('hidden');
        DOM.povAnchor.classList.remove('is-visible', 'is-centered');
      }
      if (DOM.povFixedRecoveryBar) {
        DOM.povFixedRecoveryBar.classList.add('hidden');
      }
      if (DOM.povOffscreenPointer) {
        DOM.povOffscreenPointer.classList.add('hidden');
      }
      if (DOM.povSimController) {
        DOM.povSimController.classList.add('hidden');
      }

      if (DOM.floatingCard) {
        DOM.floatingCard.classList.remove('is-pinned');
      }
      if (DOM.cardDragBar) DOM.cardDragBar.classList.add('hidden');
      if (DOM.pinnedToolbar) DOM.pinnedToolbar.classList.add('hidden');
      if (DOM.btnPlaceVideo) DOM.btnPlaceVideo.classList.remove('hidden');
      if (DOM.btnLockVideo) DOM.btnLockVideo.classList.add('hidden');

      if (!ARState.isTracking) {
        if (DOM.floatingAnchor) {
          DOM.floatingAnchor.classList.remove('is-visible');
        }
        if (DOM.scannerOverlay) {
          DOM.scannerOverlay.classList.remove('hidden');
          resetScannerTipsTimer();
        }
      }

      // Update back button HUD
      if (DOM.backHudText) DOM.backHudText.textContent = 'Kembali ke ARSELNEL';
    }
  }

  /**
   * Safe Area & Viewport Clamping Bounds Helper for iPad Safari & Mobile Viewports
   */
  function getSafeAreaBounds(targetEl) {
    const isSmall = window.innerWidth <= 640 || window.innerHeight <= 700;
    const topInset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sat') || '0', 10) || 0;
    const botInset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sab') || '0', 10) || 0;

    let hudClearance = isSmall ? 124 : 132;
    if (DOM.topAppHud && !DOM.topAppHud.classList.contains('hidden')) {
      const hudRect = DOM.topAppHud.getBoundingClientRect();
      if (hudRect && hudRect.bottom > 0) {
        hudClearance = Math.max(hudClearance, Math.round(hudRect.bottom + 8));
      }
    }
    if (DOM.arMultiPanelBar && !DOM.arMultiPanelBar.classList.contains('hidden')) {
      const barRect = DOM.arMultiPanelBar.getBoundingClientRect();
      if (barRect && barRect.bottom > 0) {
        hudClearance = Math.max(hudClearance, Math.round(barRect.bottom + 8));
      }
    }

    const topSafe = Math.max(hudClearance, topInset + hudClearance);
    const botSafe = Math.max(isSmall ? 10 : 18, botInset + (isSmall ? 10 : 18));
    const leftSafe = isSmall ? 8 : 16;
    const rightSafe = isSmall ? 8 : 16;

    const availH = Math.max(180, Math.floor(window.innerHeight - topSafe - botSafe));
    const measureCard = (targetEl && targetEl.querySelector && targetEl.querySelector('.floating-card-container')) || targetEl || DOM.floatingCard;
    if (measureCard && measureCard.style) {
      measureCard.style.setProperty('--ar-panel-max-h', `${availH}px`);
    }
    const cardRect = measureCard ? measureCard.getBoundingClientRect() : { width: 0, height: 0 };
    const fallbackW = Math.min(window.innerWidth - (leftSafe + rightSafe), 420);
    const fallbackH = Math.min(window.innerHeight - topSafe - botSafe, 440);
    const cardW = (cardRect && cardRect.width > 40) ? cardRect.width : fallbackW;
    const cardH = (cardRect && cardRect.height > 40) ? cardRect.height : fallbackH;

    const halfW = cardW / 2;
    const halfH = cardH / 2;

    const minX = leftSafe + halfW;
    const maxX = window.innerWidth - rightSafe - halfW;

    const minY = topSafe + halfH;
    const maxY = window.innerHeight - botSafe - halfH;

    return {
      topSafe,
      botSafe,
      leftSafe,
      rightSafe,
      cardW,
      cardH,
      halfW,
      halfH,
      minX,
      maxX,
      minY,
      maxY,
      safeCenterY: (minY > maxY) ? (topSafe + halfH) : ((topSafe + (window.innerHeight - botSafe)) / 2)
    };
  }

  /**
   * Project 3D Marker coordinates to 2D Screen for smooth floating panel placement
   */
  function updateFloatingPanelPosition() {
    if (!ARState.anchor || !ARState.camera) return;

    // In Screen-Pinned Mode, POV Mode, or during manual drag, do NOT let marker tracking overwrite student placement
    if (ARState.isPinned || ARState.isDragging || ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) return;

    if (ARState.isTracking) {
      const markerWorldPos = new THREE.Vector3();
      const activeGroup = (ARState.anchor && ARState.anchor.group)
        ? ARState.anchor.group
        : (ARState.hologramGroup && ARState.hologramGroup.group ? ARState.hologramGroup.group : null);
      if (activeGroup) {
        activeGroup.updateMatrixWorld(true);
        activeGroup.getWorldPosition(markerWorldPos);
      }
      // Subtle hovering offset directly at marker plane without displacing card into header
      markerWorldPos.y += 0.05;

      // Project 3D coordinates to Screen Space [-1 to 1]
      const screenPos = markerWorldPos.clone().project(ARState.camera);

      // Convert to CSS Pixel coordinates
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      const px = (screenPos.x * halfW) + halfW;
      const py = (-(screenPos.y * halfH)) + halfH;

      const bounds = getSafeAreaBounds(DOM.floatingCard);

      if (bounds.minX >= bounds.maxX) {
        ARState.targetScreenX = halfW;
      } else {
        ARState.targetScreenX = Math.max(bounds.minX, Math.min(bounds.maxX, px));
      }

      if (bounds.minY >= bounds.maxY) {
        ARState.targetScreenY = bounds.safeCenterY;
      } else {
        ARState.targetScreenY = Math.max(bounds.minY, Math.min(bounds.maxY, py));
      }
    }

    const vpChanged = (ARState.lastFloatVpW !== window.innerWidth || ARState.lastFloatVpH !== window.innerHeight);
    if (vpChanged) {
      ARState.lastFloatVpW = window.innerWidth;
      ARState.lastFloatVpH = window.innerHeight;
      ARState.currentScreenX = ARState.targetScreenX;
      ARState.currentScreenY = ARState.targetScreenY;
    } else {
      // Smooth LERP interpolation
      ARState.currentScreenX += (ARState.targetScreenX - ARState.currentScreenX) * ARState.lerpFactor;
      ARState.currentScreenY += (ARState.targetScreenY - ARState.currentScreenY) * ARState.lerpFactor;
    }

    if (DOM.floatingAnchor) {
      DOM.floatingAnchor.style.left = `${ARState.currentScreenX}px`;
      DOM.floatingAnchor.style.top = `${ARState.currentScreenY}px`;
    }
  }

  /**
   * Fasa 4E-F.1.2: Kemas kini unjuran kedudukan spatial semua panel (MARKER_FOLLOW, SCREEN_PINNED, dll.)
   */
  function updateSpatialPanelsPosition() {
    // 1. Panel terapung tunggal (#floating-ar-anchor)
    if (DOM.floatingAnchor && ARState.activePanels.size <= 1 && DOM.floatingAnchor.classList.contains('is-visible')) {
      updateFloatingPanelPosition();
    }

    // 2. Multi-panel dalam SpatialPanelManager (#pov-panel-video, #pov-panel-nota, #pov-panel-kuiz)
    if (typeof SpatialPanelManager !== 'undefined') {
      const panels = SpatialPanelManager.getAllPanels();
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      const lerpFactor = ARState.lerpFactor || 0.25;

      panels.forEach((p) => {
        if (!p.isVisible || isCellQuestModuleId(p.id)) return;
        const el = p.element || document.getElementById(p.elementId);
        if (!el) return;

        const mode = p.placementMode || 'MARKER_FOLLOW';

        if (mode === 'MARKER_FOLLOW' || mode === 'MARKER_MODE' || mode === 'MARKER') {
          // Cari anchor sepadan bagi panel ini
          let anchor = null;
          if (p.id === 'video') anchor = ARState.anchorVideo || ARState.anchor;
          else if (p.id === 'nota') anchor = ARState.anchorNota;
          else if (p.id === 'kuiz') anchor = ARState.anchorKuiz;
          else if (p.id === 'selbot') anchor = ARState.anchorSelbot;

          const isVisible = anchor && anchor.group && anchor.group.visible;
          const vpChanged = (p.lastVpW !== window.innerWidth || p.lastVpH !== window.innerHeight);

          if (isVisible && ARState.camera && anchor.group) {
            // Kad kelihatan -> unjurkan kedudukan 3D marker ke piksel 2D skrin
            anchor.group.updateMatrixWorld(true);
            const markerWorldPos = new THREE.Vector3();
            anchor.group.getWorldPosition(markerWorldPos);
            markerWorldPos.y += 0.05; // Offset melayang sedikit di atas marker

            const screenPos = markerWorldPos.clone().project(ARState.camera);

            const px = (screenPos.x * halfW) + halfW + (p.dragOffset?.x || 0);
            const py = (-(screenPos.y * halfH)) + halfH + (p.dragOffset?.y || 0);

            if (vpChanged || typeof p.currentScreenX !== 'number' || isNaN(p.currentScreenX)) {
              p.lastVpW = window.innerWidth;
              p.lastVpH = window.innerHeight;
              p.currentScreenX = px;
              p.currentScreenY = py;
            } else {
              p.currentScreenX += (px - p.currentScreenX) * lerpFactor;
              p.currentScreenY += (py - p.currentScreenY) * lerpFactor;
            }
          } else {
            // Jika kad tidak sedang dikesan oleh kamera (cth: ditukar melalui pil modul aktif),
            // kekalkan panel yang sedang difokuskan kelihatan dan berada di tengah kawasan selamat viewport
            const boundsFallback = getSafeAreaBounds(el);
            if (vpChanged || typeof p.currentScreenX !== 'number' || isNaN(p.currentScreenX)) {
              p.lastVpW = window.innerWidth;
              p.lastVpH = window.innerHeight;
              p.currentScreenX = halfW + (p.dragOffset?.x || 0);
              p.currentScreenY = boundsFallback.safeCenterY + (p.dragOffset?.y || 0);
            }
          }

          const bounds = getSafeAreaBounds(el);
          const safeX = (bounds.minX >= bounds.maxX)
            ? halfW
            : Math.max(bounds.minX, Math.min(bounds.maxX, p.currentScreenX));
          const safeY = (bounds.minY >= bounds.maxY)
            ? bounds.safeCenterY
            : Math.max(bounds.minY, Math.min(bounds.maxY, p.currentScreenY));

          if (p.id !== 'cellquest') {
            el.classList.remove('is-centered');
            if (p.id !== 'cellquest') {
              el.style.left = `${safeX}px`;
              el.style.top = `${safeY}px`;
              el.style.transform = 'translate(-50%, -50%)';
            }
          }
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.style.pointerEvents = 'auto';
        } else if (mode === 'SCREEN_PINNED') {
          // Panel disemat pada skrin: pastikan kekal kelihatan walaupun kad hilang
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.style.pointerEvents = 'auto';
        }
        // POV_SETUP dan POV_LOCKED diuruskan oleh renderSinglePOVFrame()
      });
    }
  }

  /**
   * Resolve marker .mind file URL robustly across any URL structure
   */
  function getMarkerMindUrl() {
    const loc = window.location;
    const versionTag = 'v=4.3.3-tv-cells';
    if (loc.pathname.includes('/kotak_arselnel')) {
      const rootPart = loc.pathname.substring(0, loc.pathname.indexOf('/kotak_arselnel') + '/kotak_arselnel'.length);
      return `${loc.origin}${rootPart}/assets/markers/kotak_arselnel.mind?${versionTag}`;
    }
    return new URL(`assets/markers/kotak_arselnel.mind?${versionTag}`, loc.href).href;
  }

  /**
   * Reset previous MindAR tracking session before restart or navigation
   */
  function cleanupSession() {
    if (ARState.renderer) {
      try {
        ARState.renderer.setAnimationLoop(null);
      } catch (e) { }
    }
    if (DOM.container) {
      const videos = DOM.container.querySelectorAll('video');
      videos.forEach((v) => {
        try {
          v.pause();
          if (v.srcObject && typeof v.srcObject.getTracks === 'function') {
            v.srcObject.getTracks().forEach((track) => track.stop());
          }
          v.srcObject = null;
        } catch (e) { }
      });
    }
    if (ARState.cameraStream && typeof ARState.cameraStream.getTracks === 'function') {
      try {
        ARState.cameraStream.getTracks().forEach((track) => track.stop());
      } catch (e) { }
      ARState.cameraStream = null;
    }
    if (ARState.mindarThree) {
      try {
        ARState.mindarThree.stop();
      } catch (e) { }
      ARState.mindarThree = null;
    }
    if (DOM.container) {
      DOM.container.innerHTML = '';
    }
    if (typeof CellQuestARController !== 'undefined') {
      CellQuestARController.rootGroup = null;
      CellQuestARController.modelHolder = null;
      CellQuestARController.hologramPedestal = null;
      CellQuestARController.debugCubeMesh = null;
      CellQuestARController.hasTargetLock = false;
    }
    ARState.isTracking = false;
  }

  // Dev-only initialization diagnostics (accessible via DevTools: window.__ARSELNEL_INIT_DIAG__)
  const INIT_DIAG = {
    stage: 'IDLE',
    startedAt: 0,
    durationMs: 0,
    cameraPermission: 'unknown',
    videoReady: false,
    mindarStatus: 'idle',
    assetStatus: 'idle',
    webglSupported: null,
    errors: [],
    setStage(stage, extra = {}) {
      this.stage = stage;
      if (stage === 'DOM_READY' || !this.startedAt) this.startedAt = Date.now();
      this.durationMs = Date.now() - this.startedAt;
      Object.assign(this, extra);
      if (typeof window !== 'undefined') window.__ARSELNEL_INIT_DIAG__ = this;
    },
    recordError(err, source = 'init') {
      const msg = (err && err.message) ? err.message : String(err || 'Unknown error');
      this.errors.push({ time: Date.now(), source, code: (err && (err.code || err.name)) || '', message: msg });
      if (this.errors.length > 20) this.errors.shift();
      this.durationMs = this.startedAt ? (Date.now() - this.startedAt) : 0;
      if (typeof window !== 'undefined') window.__ARSELNEL_INIT_DIAG__ = this;
    }
  };
  if (typeof window !== 'undefined') {
    window.__ARSELNEL_INIT_DIAG__ = INIT_DIAG;
    window.addEventListener('error', (ev) => INIT_DIAG.recordError(ev.error || ev.message, 'window.error'));
    window.addEventListener('unhandledrejection', (ev) => INIT_DIAG.recordError(ev.reason, 'unhandledrejection'));
  }

  /**
   * Start MindAR with camera permission check, timeout protection & secure context handling
   */
  async function startMindARTracking() {
    INIT_DIAG.setStage('CHECKING_SECURE_CONTEXT', { mindarStatus: 'starting' });
    const isLocal = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
    if (!window.isSecureContext && !isLocal) {
      const err = new Error('Pelayar telefon memerlukan HTTPS untuk menggunakan kamera WebAR.');
      err.code = 'SECURE_CONTEXT_REQUIRED';
      throw err;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const err = new Error('Pelayar ini tidak menyokong akses kamera (navigator.mediaDevices tidak tersedia).');
      err.code = 'NO_MEDIA_DEVICES';
      throw err;
    }

    if (DOM.loadingDesc) {
      DOM.loadingDesc.innerHTML = 'Memohon akses kamera... Sila klik <strong>"Allow / Benarkan"</strong> pada tetingkap pelayar jika dipaparkan.';
    }
    INIT_DIAG.setStage('REQUESTING_CAMERA', { cameraPermission: 'prompting' });

    const timeoutMs = (ARState && Number.isFinite(ARState.initTimeoutMs) && ARState.initTimeoutMs > 0)
      ? ARState.initTimeoutMs
      : 15000;
    let timeoutTimer = null;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutTimer = setTimeout(() => {
        const tErr = new Error('Kamera atau enjin AR mengambil masa terlalu lama untuk dimulakan. Sila semak kebenaran kamera dan cuba lagi.');
        tErr.code = 'CAMERA_TIMEOUT';
        reject(tErr);
      }, timeoutMs);
    });

    try {
      INIT_DIAG.setStage('STARTING_MINDAR');
      await Promise.race([
        ARState.mindarThree.start(),
        timeoutPromise
      ]);

      INIT_DIAG.setStage('WAITING_VIDEO', { cameraPermission: 'granted' });
      // 🛡️ Safari iPadOS Safeguards: Force video playback attributes and ensure stream plays
      const videoEl = DOM.container ? DOM.container.querySelector('video') : null;
      if (videoEl) {
        videoEl.setAttribute('playsinline', '');
        videoEl.setAttribute('webkit-playsinline', '');
        videoEl.setAttribute('autoplay', '');
        videoEl.muted = true;
        videoEl.style.zIndex = '1';
        if (videoEl.srcObject) ARState.cameraStream = videoEl.srcObject;
        if (videoEl.paused) {
          try {
            await videoEl.play();
            console.log('[KotakAR] Safari camera video stream berjaya dimulakan secara eksplisit.');
          } catch (pErr) {
            console.warn('[KotakAR] video.play() amaran:', pErr);
          }
        }
        INIT_DIAG.videoReady = !videoEl.paused || videoEl.readyState >= 2;
      }
      INIT_DIAG.setStage('READY', { mindarStatus: 'running' });
      ARState.lastErrorMsg = null;
    } catch (startErr) {
      let normalized = startErr;
      if (!normalized) {
        normalized = new Error('Akses kamera tidak dibenarkan atau disekat.');
        normalized.code = 'NotAllowedError';
      } else if (typeof normalized === 'string') {
        normalized = new Error(normalized);
      }
      if (normalized.name === 'NotAllowedError' || normalized.code === 'NotAllowedError') {
        INIT_DIAG.cameraPermission = 'denied';
      }
      INIT_DIAG.setStage('FAILED', { mindarStatus: 'failed' });
      INIT_DIAG.recordError(normalized, 'startMindARTracking');
      ARState.lastErrorMsg = normalized.message;
      // Clean up any partial stream/instance on failure or timeout so retry starts fresh
      try { cleanupSession(); } catch (_) {}
      throw normalized;
    } finally {
      if (timeoutTimer) clearTimeout(timeoutTimer);
    }
  }

  let isInitializingMindAR = false;

  /**
   * Initialize MindAR Image Tracking Session
   */
  async function initMindAR() {
    if (isInitializingMindAR) {
      console.warn('[KotakAR] ⚠️ initMindAR() sedang berjalan. Panggilan serentak disekat.');
      return;
    }
    isInitializingMindAR = true;
    try {
      console.log('[KotakAR] Memulakan MindAR Image Tracking Engine...');
      ARState.mindarInitCount = (ARState.mindarInitCount || 0) + 1;
      cleanupSession();
      ARState.lastErrorMsg = null;

      if (!window.MINDAR || !window.MINDAR.IMAGE || !window.MINDAR.IMAGE.MindARThree) {
        throw new Error('Pustaka MindAR Three.js tidak ditemui. Sila semak sambungan internet.');
      }

      // Ensure THREE is globally mapped from MindAR
      if (!window.THREE && window.MINDAR.IMAGE.THREE) {
        window.THREE = window.MINDAR.IMAGE.THREE;
      }
      const THREE = window.THREE;

      const markerMindUrl = getMarkerMindUrl();
      console.log('[KotakAR] Menggunakan fail marker:', markerMindUrl);

    // Pre-flight check marker .mind asset reachability (with 8s timeout) so 404/network issues surface clearly
    INIT_DIAG.setStage('CHECKING_MARKER_ASSET', { assetStatus: 'checking' });
    if (DOM.loadingDesc) {
      DOM.loadingDesc.textContent = 'Memeriksa fail sasaran AR & menyediakan enjin MindAR...';
    }
    if (typeof fetch === 'function') {
      try {
        const ac = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        const tId = ac ? setTimeout(() => ac.abort(), 8000) : null;
        const resp = await fetch(markerMindUrl, { method: 'HEAD', cache: 'no-store', signal: ac ? ac.signal : undefined });
        if (tId) clearTimeout(tId);
        if (resp && !resp.ok && resp.status !== 405) {
          const mErr = new Error(`Fail sasaran kad AR tidak ditemui (HTTP ${resp.status}). Sila cuba lagi.`);
          mErr.code = 'MARKER_ASSET_MISSING';
          INIT_DIAG.setStage('FAILED', { assetStatus: `HTTP_${resp.status}` });
          throw mErr;
        }
        INIT_DIAG.assetStatus = 'ok';
      } catch (fetchErr) {
        if (fetchErr && fetchErr.code === 'MARKER_ASSET_MISSING') throw fetchErr;
        // Network abort or HEAD blocked -> log and let MindAR attempt GET directly
        console.warn('[KotakAR] Semakan awal marker .mind amaran:', fetchErr);
        INIT_DIAG.assetStatus = 'head_fallback';
      }
    }

    // Check WebGL availability before creating MindARThree
    try {
      const testCanvas = document.createElement('canvas');
      const glCtx = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      INIT_DIAG.webglSupported = !!glCtx;
      if (!glCtx) {
        const glErr = new Error('Pelayar ini tidak dapat memulakan konteks WebGL 3D. Sila tutup tab lain dan cuba lagi.');
        glErr.code = 'WEBGL_UNAVAILABLE';
        throw glErr;
      }
    } catch (glCheckErr) {
      if (glCheckErr && glCheckErr.code === 'WEBGL_UNAVAILABLE') throw glCheckErr;
    }

    INIT_DIAG.setStage('CREATING_MINDAR');
      ARState.mindarThree = new window.MINDAR.IMAGE.MindARThree({
        container: DOM.container,
        imageTargetSrc: markerMindUrl,
        maxTrack: 2,
        uiLoading: 'no',
        uiScanning: 'no',
        filterMinCF: 0.001,
        filterBeta: 1000,
        warmupTolerance: 5,
        missTolerance: 5
      });

      const { renderer, scene, camera } = ARState.mindarThree;
      ARState.renderer = renderer;
      ARState.scene = scene;
      ARState.camera = camera;

      // Fasa 4D-D.1: Ensure camera is explicitly added to Three.js scene so pinned/screen children render
      if (!scene.children.includes(camera)) {
        scene.add(camera);
      }

      // 🛡️ Fasa 4D-D.1: Hook resize() to ensure camera.near is ALWAYS 0.1 (never clipped at 10.0)
      const origMindARResize = ARState.mindarThree.resize.bind(ARState.mindarThree);
      ARState.mindarThree.resize = function () {
        try {
          origMindARResize();
        } catch (e) { }
        if (ARState.camera && ARState.camera.near > 0.1) {
          ARState.camera.near = 0.1;
          ARState.camera.updateProjectionMatrix();
        }
      };
      if (ARState.camera && ARState.camera.near > 0.1) {
        ARState.camera.near = 0.1;
        ARState.camera.updateProjectionMatrix();
      }

      // Balanced studio lighting + ACESFilmic tone mapping (preserves original GLB colours & organelle contrast)
      if (renderer) {
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.95;
      }
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
      scene.add(ambientLight);
      const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.55);
      scene.add(hemiLight);
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.75);
      keyLight.position.set(4, 8, 6);
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.28);
      fillLight.position.set(-5, -3, 4);
      scene.add(fillLight);

      // Target 0 = VIDEO MARKER
      ARState.anchorVideo = ARState.mindarThree.addAnchor(0);
      // Target 1 = NOTA MARKER
      ARState.anchorNota = ARState.mindarThree.addAnchor(1);
      // Target 2 = KUIZ & PERMAINAN MARKER
      ARState.anchorKuiz = ARState.mindarThree.addAnchor(2);
      // Target 3 = SEL HAIWAN (CELLQUEST 3D)
      ARState.anchorCellQuestAnimal = ARState.mindarThree.addAnchor(3);
      // Target 4 = SEL TUMBUHAN (CELLQUEST 3D)
      ARState.anchorCellQuestPlant = ARState.mindarThree.addAnchor(4);
      // Target 5 = JELAJAH 3D (MAKMAL EKSPLORASI 3D INTRO PANEL)
      ARState.anchorJelajah3D = ARState.mindarThree.addAnchor(5);
      // Target 6 (AR Orientasi Dunia) & Target 7 (SelBot AI) permanently deactivated; Indexes 0..5 retained intact
      if (DOM.diagMarkerMindStatus) {
        DOM.diagMarkerMindStatus.textContent = '5 Sasaran Aktif';
        DOM.diagMarkerMindStatus.className = 'v ok';
      }
      if (ARState.anchorJelajah3D) {
        ARState.anchorJelajah3D.onTargetFound = () => {
          if (GameSessionManager.isGameActive()) return;
          console.info('[KotakAR] MindAR Target 5 (Makmal Sel 3D) FOUND');
          clearTimeout(ARState.hysteresisTimer);
          handleTargetFound(5, 'jelajah3d');
        };
        ARState.anchorJelajah3D.onTargetLost = () => {
          if (GameSessionManager.isGameActive()) return;
          console.info('[KotakAR] MindAR Target 5 (Makmal Sel 3D) LOST');
        };
      }
      // FASA PEMBERSIHAN KOTAK ARSELNEL: Target 7 (SelBot AI) dinyahaktifkan sepenuhnya
      if (ARState.anchorSelbot) {
        ARState.anchorSelbot.onTargetFound = () => { };
        ARState.anchorSelbot.onTargetLost = () => { };
      }
      // Rujukan anchor CellQuest aktif semasa (lalai: Sel Haiwan)
      ARState.anchorCellQuest = ARState.anchorCellQuestAnimal;

      // Fasa 4D-C: Initialize CellQuest 3D Controller on Anchor 3
      if (typeof CellQuestARController !== 'undefined' && typeof CellQuestARController.init === 'function') {
        CellQuestARController.init(ARState.scene, ARState.anchorCellQuest.group, ARState.camera, ARState.renderer);
      }

      // Default primary anchor pointer
      ARState.anchor = ARState.activeModule === 'nota' ? ARState.anchorNota : (ARState.activeModule === 'cellquest' ? ARState.anchorCellQuest : ARState.anchorVideo);

      ARState.hologramGroup = create3DHologramBase();
      if (ARState.hologramGroup && ARState.hologramGroup.group) {
        ARState.anchorVideo.group.add(ARState.hologramGroup.group);
      }

      // Target 0 (Video) Found Event
      ARState.anchorVideo.onTargetFound = () => {
        // 🛡️ ISOLATION: If a game session is active, ignore other markers to prevent interruption
        if (GameSessionManager.isGameActive()) {
          console.log('[KotakAR] 🛡️ Permainan aktif, pengesanan Marker Video diabaikan.');
          return;
        }
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('video', 'TRACKED');
        if (typeof window !== 'undefined' && window.ARSELNEL_TV && window.ARSELNEL_TV.getState().slots[0] && window.ARSELNEL_TV.getState().slots[0].focusMode) {
          clearTimeout(ARState.lostTimeout);
          window.ARSELNEL_TV.onTargetFound(0, ARState.anchorVideo);
          return;
        }
        handleTargetFound(0, 'video');
      };

      // Target 0 (Video) Lost Event with Debounce Hysteresis
      ARState.anchorVideo.onTargetLost = () => {
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('video', 'LOST');
        if (typeof window !== 'undefined' && window.ARSELNEL_TV && window.ARSELNEL_TV.getState().slots[0] && window.ARSELNEL_TV.getState().slots[0].focusMode) {
          clearTimeout(ARState.lostTimeout);
          window.ARSELNEL_TV.onTargetLost(0);
          return;
        }
        console.log('[KotakAR] ⏳ Marker Video hilang dari pandangan...');
        clearTimeout(ARState.lostTimeout);
        if (ARState.markerCooldown) ARState.markerCooldown['video'] = 0;

        ARState.lostTimeout = setTimeout(() => {
          if (ARState.activeModule === 'video') {
            ARState.isTracking = false;
            console.log('[KotakAR] Marker Video disahkan hilang.');

            if (ARSessionRecoveryManager && typeof ARSessionRecoveryManager.setState === 'function') {
              ARSessionRecoveryManager.setState(ARSessionRecoveryManager.State.SCANNING);
            }

            const pVid = (typeof SpatialPanelManager !== 'undefined') ? SpatialPanelManager.getPanel('video') : null;
            const modeVid = pVid ? pVid.placementMode : (ARState.isPinned ? 'SCREEN_PINNED' : 'MARKER_FOLLOW');
            const isPovActive = (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED || modeVid === 'POV_SETUP' || modeVid === 'POV_LOCKED');

            if (!isPovActive && (modeVid === 'MARKER_FOLLOW' || modeVid === 'MARKER_MODE' || modeVid === 'MARKER')) {
              hidePostDetectionGuide();
              if (DOM.povPanelVideo) {
                DOM.povPanelVideo.style.opacity = '0';
                DOM.povPanelVideo.style.visibility = 'hidden';
                DOM.povPanelVideo.style.pointerEvents = 'none';
              }
              if (DOM.floatingAnchor && ARState.activePanels.size <= 1) DOM.floatingAnchor.classList.remove('is-visible');
              if (DOM.scannerOverlay && ARState.activePanels.size <= 1) DOM.scannerOverlay.classList.remove('hidden');
              showToast('Kad AR tidak dikesan. Imbas semula untuk memaparkan panel.', 2400);
            }
          }
        }, ARState.HYSTERESIS_DELAY);
      };

      // Target 1 (Nota) Found Event
      ARState.anchorNota.onTargetFound = () => {
        // 🛡️ ISOLATION: If a game session is active, ignore other markers to prevent interruption
        if (GameSessionManager.isGameActive()) {
          console.log('[KotakAR] 🛡️ Permainan aktif, pengesanan Marker Nota diabaikan.');
          return;
        }
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('nota', 'TRACKED');
        handleTargetFound(1, 'nota');
        if (typeof window !== 'undefined' && window.ARSELNEL_TV_NOTES && typeof window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound === 'function') {
          window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
        }
      };

      // Target 1 (Nota) Lost Event with Authoritative Hysteresis & Full UI Cleanup (Phase 4.3.7)
      ARState.anchorNota.onTargetLost = () => {
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('nota', 'LOST');
        console.log('[KotakAR] ⏳ Marker Nota hilang dari pandangan...');
        clearTimeout(ARState.lostTimeout);
        if (ARState.markerCooldown) ARState.markerCooldown['nota'] = 0;
        if (typeof window !== 'undefined' && window.ARSELNEL_TV_NOTES && typeof window.ARSELNEL_TV_NOTES.onNativeNotesTargetLost === 'function') {
          window.ARSELNEL_TV_NOTES.onNativeNotesTargetLost(ARState.HYSTERESIS_DELAY);
        }
      };

      // Phase 4.3.1 — Target 2: ARSELNEL TV Video 02 (Dual Natural Image Target B)
      if (ARState.anchorKuiz) {
        ARState.anchorKuiz.onTargetFound = () => {
          if (GameSessionManager.isGameActive()) return;
          if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('video', 'TRACKED');
          if (typeof window !== 'undefined' && window.ARSELNEL_TV) {
            window.ARSELNEL_TV.onTargetFound(2, ARState.anchorKuiz);
          }
        };
        ARState.anchorKuiz.onTargetLost = () => {
          if (typeof window !== 'undefined' && window.ARSELNEL_TV) {
            window.ARSELNEL_TV.onTargetLost(2);
          }
        };
      }

      // Target 3 (Sel Haiwan 3D) Found Event
      ARState.anchorCellQuestAnimal.onTargetFound = () => {
        if (!ARState.cameraActive || GameSessionManager.isGameActive()) {
          return;
        }
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('animal', 'TRACKED');
        handleTargetFound(3, 'cellquest-animal', 'animal');
        if (typeof window !== 'undefined' && window.ARSELNEL_TV_CELLS) window.ARSELNEL_TV_CELLS.onCellTargetFound('animal');
      };

      // Target 3 (Sel Haiwan 3D) Lost Event with Debounce Hysteresis
      ARState.anchorCellQuestAnimal.onTargetLost = () => {
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('animal', 'LOST');
        console.log('[KotakAR] ⏳ Marker Sel Haiwan hilang dari sasaran langsung...');
        clearTimeout(ARState.lostTimeoutAnimal);
        if (ARState.markerCooldown) {
          ARState.markerCooldown['cellquest-animal'] = 0;
          ARState.markerCooldown['cellquest_animal'] = 0;
        }

        ARState.lostTimeoutAnimal = setTimeout(() => {
          console.log('[KotakAR] Marker Sel Haiwan hilang disahkan selepas tempoh hysteresis.');
          if (typeof CellQuestARController !== 'undefined' && typeof CellQuestARController.onCellTargetLost === 'function') {
            CellQuestARController.onCellTargetLost('animal');
            if (typeof window !== 'undefined' && window.ARSELNEL_TV_CELLS) window.ARSELNEL_TV_CELLS.onCellTargetLost('animal');
          }
        }, ARState.HYSTERESIS_DELAY);
      };

      // Target 4 (Sel Tumbuhan 3D) Found Event
      ARState.anchorCellQuestPlant.onTargetFound = () => {
        if (!ARState.cameraActive || GameSessionManager.isGameActive()) {
          return;
        }
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('plant', 'TRACKED');
        handleTargetFound(4, 'cellquest-plant', 'plant');
        if (typeof window !== 'undefined' && window.ARSELNEL_TV_CELLS) window.ARSELNEL_TV_CELLS.onCellTargetFound('plant');
      };

      // Target 4 (Sel Tumbuhan 3D) Lost Event with Debounce Hysteresis
      ARState.anchorCellQuestPlant.onTargetLost = () => {
        if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) window.ARS_POV_STABILIZER.reportMarkerState('plant', 'LOST');
        console.log('[KotakAR] ⏳ Marker Sel Tumbuhan hilang dari sasaran langsung...');
        clearTimeout(ARState.lostTimeoutPlant);
        if (ARState.markerCooldown) {
          ARState.markerCooldown['cellquest-plant'] = 0;
          ARState.markerCooldown['cellquest_plant'] = 0;
        }

        ARState.lostTimeoutPlant = setTimeout(() => {
          console.log('[KotakAR] Marker Sel Tumbuhan hilang disahkan selepas tempoh hysteresis.');
          if (typeof CellQuestARController !== 'undefined' && typeof CellQuestARController.onCellTargetLost === 'function') {
            CellQuestARController.onCellTargetLost('plant');
            if (typeof window !== 'undefined' && window.ARSELNEL_TV_CELLS) window.ARSELNEL_TV_CELLS.onCellTargetLost('plant');
          }
        }, ARState.HYSTERESIS_DELAY);
      };

      // Keserasian ke belakang untuk rujukan anchorCellQuest tunggal
      if (ARState.anchorCellQuest) {
        ARState.anchorCellQuest.onTargetFound = ARState.anchorCellQuestAnimal.onTargetFound;
        ARState.anchorCellQuest.onTargetLost = ARState.anchorCellQuestAnimal.onTargetLost;
      }

      // Start camera stream safely
      await startMindARTracking();
      ARState.cameraActive = true;
      if (ARSessionRecoveryManager && typeof ARSessionRecoveryManager.setState === 'function') {
        ARSessionRecoveryManager.setState(ARSessionRecoveryManager.State.SCANNING);
      }
      resetScannerTipsTimer();
      console.log('[KotakAR] MindAR Tracking aktif dan sedia.');

      // Start render loop
      renderer.setAnimationLoop(() => {
        // Pulse 3D beacon
        if (ARState.hologramGroup && ARState.hologramGroup.beaconMesh) {
          const time = performance.now() * 0.003;
          ARState.hologramGroup.beaconMesh.rotation.z = time * 0.5;
          const scale = 1 + Math.sin(time * 2) * 0.08;
          ARState.hologramGroup.beaconMesh.scale.set(scale, scale, scale);
        }

      updateSpatialPanelsPosition();
      // Only adjust camera.near when a 3D cell is actively in POV/pinned camera-space mode;
      // preserve MindAR's calibrated projectionMatrix untouched during normal marker tracking.
      const anyCellInCameraSpace = typeof CellQuestARController !== 'undefined' && CellQuestARController.isActive && (
        (CellQuestARController.cells.animal && CellQuestARController.cells.animal.isActive && CellQuestARController.cells.animal.spatialMode !== 'MARKER_MODE') ||
        (CellQuestARController.cells.plant && CellQuestARController.cells.plant.isActive && CellQuestARController.cells.plant.spatialMode !== 'MARKER_MODE')
      );
      if (anyCellInCameraSpace && camera) {
        const camPe = camera.projectionMatrix && camera.projectionMatrix.elements;
        if (camera.near > 0.1 || (camPe && Math.abs(camPe[14]) > 2.0)) {
          camera.near = 0.1;
          camera.updateProjectionMatrix();
        }
      }
      renderer.render(scene, camera);
    });
    } catch (initErr) {
      console.error('[KotakAR] Ralat kritikal semasa initMindAR:', initErr);
      ARState.lastErrorMsg = initErr.message || String(initErr);
      throw initErr;
    } finally {
      isInitializingMindAR = false;
    }
  }

  /**
   * Simulation mode allows full testing even without a working camera
   */
  function startSimulationMode() {
    console.log('[KotakAR] 🎮 Mengaktifkan Mod Simulasi (Tanpa Kamera)...');

    // Stop any hanging mindar camera stream
    cleanupSession();

    ARState.pov.isSimulated = true;
    ARState.pov.hasSensor = true;

    // Hide overlays
    if (DOM.loadingScreen) DOM.loadingScreen.classList.add('hidden');
    if (DOM.scannerOverlay) DOM.scannerOverlay.classList.add('hidden');

    // Display floating panel in center of view
    if (DOM.floatingAnchor) {
      DOM.floatingAnchor.classList.add('is-visible');
      ARState.targetScreenX = window.innerWidth / 2;
      ARState.targetScreenY = window.innerHeight / 2;
      ARState.currentScreenX = window.innerWidth / 2;
      ARState.currentScreenY = window.innerHeight / 2;
      DOM.floatingAnchor.style.left = `${ARState.currentScreenX}px`;
      DOM.floatingAnchor.style.top = `${ARState.currentScreenY}px`;
    }

    showToast('🎮 Mod Simulasi Aktif — Terokai video sains tanpa kamera!');
  }

  /**
   * Render clear, actionable error screen with Retry and Simulation Mode options
   */
  function renderErrorScreen(err) {
    if (!DOM.loadingScreen) return;

    const code = (err && (err.code || err.name)) || '';
    const rawMsg = (err && err.message) || (typeof err === 'string' ? err : '');

    let title = 'Kamera atau Enjin AR Gagal Dimulakan';
    let icon = 'videocam_off';
    let desc = 'Kamera atau enjin AR gagal dimulakan. Sila semak kebenaran kamera dan cuba lagi.';

    const isLocal = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);

    if (code === 'SECURE_CONTEXT_REQUIRED' || (!window.isSecureContext && !isLocal)) {
      title = 'Sambungan HTTPS Diperlukan';
      icon = 'lock';
      const httpsUrl = window.location.origin.replace('http:', 'https:').replace(':3000', ':3443') + window.location.pathname;
      desc = `Pelayar telefon mudah alih mewajibkan sambungan HTTPS selamat untuk menggunakan kamera WebAR.<br><br>
              Sila buka pautan HTTPS ini pada telefon anda:<br>
              <strong style="color:var(--ars-orange);word-break:break-all;">${httpsUrl}</strong>`;
    } else if (code === 'CAMERA_TIMEOUT') {
      title = 'Menunggu Kebenaran Kamera';
      icon = 'schedule';
      desc = 'Kamera atau enjin AR mengambil masa terlalu lama untuk dimulakan. Sila semak kebenaran kamera dan cuba lagi.';
    } else if (code === 'MARKER_ASSET_MISSING') {
      title = 'Fail Sasaran AR Tidak Ditemui';
      icon = 'broken_image';
      desc = rawMsg || 'Fail sasaran kad AR tidak dapat dimuat turun. Sila semak sambungan internet dan cuba lagi.';
    } else if (code === 'WEBGL_UNAVAILABLE') {
      title = 'Grafik 3D WebGL Tidak Tersedia';
      icon = 'warning';
      desc = rawMsg || 'Pelayar tidak dapat memulakan konteks WebGL 3D. Sila tutup tab lain dan cuba lagi.';
    } else if (code === 'NotAllowedError' || code === 'PermissionDeniedError' || rawMsg.toLowerCase().includes('not allowed') || rawMsg.toLowerCase().includes('permission')) {
      title = 'Kebenaran Kamera Disekat';
      icon = 'block';
      desc = 'Akses kamera tidak dibenarkan oleh pelayar. Sila klik ikon kamera/kunci pada palang URL pelayar anda, pilih <strong>"Allow / Benarkan"</strong>, kemudian klik butang <strong>"Cuba Lagi"</strong>.';
    } else if (code === 'NotFoundError' || code === 'DevicesNotFoundError' || rawMsg.toLowerCase().includes('not found')) {
      title = 'Kamera Tidak Ditemui';
      icon = 'no_photography';
      desc = 'Tiada peranti kamera dikesan pada komputer atau telefon ini. Anda boleh menggunakan <strong>Mod Simulasi</strong> untuk terus menguji.';
    } else if (rawMsg) {
      desc = rawMsg;
    }

    DOM.loadingScreen.classList.remove('hidden');
    DOM.loadingScreen.innerHTML = `
      <div style="width:64px;height:64px;border-radius:50%;background:rgba(239,68,68,0.15);display:flex;align-items:center;justify-content:center;margin-bottom:16px;">
        <span class="material-symbols-outlined" style="font-size:36px;color:#ef4444;">${icon}</span>
      </div>
      <div class="overlay-title" style="color:#ffffff;">${title}</div>
      <div class="overlay-desc" style="margin-bottom:24px;">${desc}</div>

      <div class="overlay-actions">
        <button type="button" class="ar-hud-btn" id="btn-retry-init" style="background:var(--ars-orange);border-color:var(--ars-orange);color:#fff;font-weight:700;">
          <span class="material-symbols-outlined">refresh</span>
          <span>Cuba Lagi</span>
        </button>

        <button type="button" class="ar-hud-btn" id="btn-simulation-mode" style="background:rgba(13,148,136,0.25);border-color:var(--ars-teal);color:#2dd4bf;font-weight:700;">
          <span class="material-symbols-outlined">play_circle</span>
          <span>Mod Simulasi (Uji Tanpa Kamera)</span>
        </button>

        <a href="../halaman_utama/code.html" class="ar-hud-btn" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.15);color:#94a3b8;">
          <span class="material-symbols-outlined">home</span>
          <span>Kembali ke ARSELNEL</span>
        </a>
      </div>
    `;

    // Hook retry button (cleans up any previous camera stream / MindAR instance before retrying)
    const btnRetry = document.getElementById('btn-retry-init');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        try { cleanupSession(); } catch (_) {}
        DOM.loadingScreen.innerHTML = `
          <div class="spinner-cube"></div>
          <div class="overlay-title">Menyediakan Kotak ARSELNEL</div>
          <p class="overlay-desc" id="loading-desc">Memulakan semula kamera dan enjin pengesanan...</p>
        `;
        cacheDOM();
        init();
      });
    }

    // Hook simulation button
    const btnSim = document.getElementById('btn-simulation-mode');
    if (btnSim) {
      btnSim.addEventListener('click', () => {
        startSimulationMode();
      });
    }
  }

  /**
   * ==============================================================================
   * FASA 3: SCREEN-PINNED MODE, RESPONSIVE RESIZE, DRAG & LOCK ARCHITECTURE
   * ==============================================================================
   */

  /**
   * Clamp floating panel coordinates firmly inside safe viewport bounds so header and footer NEVER cut off
   */
  function clampPanelIntoViewport() {
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.getAllPanels().forEach((p) => {
        if (!p.isVisible || p.placementMode === 'POV_LOCKED') return;
        const el = p.element || document.getElementById(p.elementId);
        if (!el) return;
        const cardEl = el.querySelector('.pov-card-container') || el;
        const rect = cardEl.getBoundingClientRect();
        const halfW = (rect.width || 360) / 2;
        const halfH = (rect.height || 440) / 2;
        const padX = 12;
        const topSafe = 115;
        const botSafe = 16;
        const minX = halfW + padX;
        const maxX = Math.max(minX, window.innerWidth - halfW - padX);
        const minY = topSafe + halfH;
        const maxY = Math.max(minY, window.innerHeight - botSafe - halfH);
        let cx = p.pinnedX || (window.innerWidth / 2);
        let cy = p.pinnedY || (window.innerHeight / 2);
        if (window.innerWidth < 600) {
          cx = window.innerWidth / 2;
        } else {
          cx = Math.max(minX, Math.min(maxX, cx));
        }
        cy = Math.max(minY, Math.min(maxY, cy));
        p.pinnedX = cx;
        p.pinnedY = cy;
        el.style.left = `${Math.round(cx)}px`;
        el.style.top = `${Math.round(cy)}px`;
        el.style.transform = 'translate(-50%, -50%)';
      });
    }

    if (!DOM.floatingAnchor || !DOM.floatingCard) return;
    // In POV Mode, panel is world-locked and must be allowed to move freely out of FOV
    if (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED) return;

    const bounds = getSafeAreaBounds();

    let clampedX = ARState.currentScreenX;
    let clampedY = ARState.currentScreenY;

    let minX = bounds.minX;
    let maxX = bounds.maxX;
    if (minX > maxX) {
      clampedX = window.innerWidth - bounds.rightSafe - bounds.halfW;
    } else {
      clampedX = Math.max(minX, Math.min(maxX, clampedX));
    }

    let minY = bounds.minY;
    let maxY = bounds.maxY;
    if (minY > maxY) {
      // Screen height is tight; anchor safely at top so card header is NEVER clipped behind top HUD
      clampedY = bounds.topSafe + bounds.halfH;
    } else {
      clampedY = Math.max(minY, Math.min(maxY, clampedY));
    }

    ARState.targetScreenX = clampedX;
    ARState.targetScreenY = clampedY;
    ARState.currentScreenX = clampedX;
    ARState.currentScreenY = clampedY;

    DOM.floatingAnchor.style.left = `${clampedX}px`;
    DOM.floatingAnchor.style.top = `${clampedY}px`;
  }

  /**
   * Activate Screen-Pinned Mode
   */
  function placeVideoOnScreen(force = false) {
    if (ARState.isPinned && !force) return;
    ARState.systemMode = SYSTEM_MODES.SCREEN_PINNED;
    ARState.isPinned = true;
    ARState.isLocked = false;
    if (!force) maybeShowPOVInteractiveGuide();

    // Fasa 4F.1: Sync with SpatialPanelManager so active panel is registered as SCREEN_PINNED
    if (typeof SpatialPanelManager !== 'undefined') {
      const activeMod = ARState.activeModule || 'video';
      const p = SpatialPanelManager.getPanel(activeMod);
      if (p) {
        p.placementMode = 'SCREEN_PINNED';
        p.isLocked = false;
      }
      SpatialPanelManager.syncPanelControlUI(activeMod);
    }

    // Reveal pinned toolbar, drag bar, and lock button
    if (DOM.floatingCard) {
      DOM.floatingCard.classList.add('is-pinned');
    }
    if (DOM.cardDragBar) {
      DOM.cardDragBar.classList.remove('hidden', 'is-locked');
    }
    if (DOM.pinnedToolbar) {
      DOM.pinnedToolbar.classList.remove('hidden');
    }
    if (DOM.btnPlaceVideo) {
      DOM.btnPlaceVideo.classList.add('hidden');
    }
    if (DOM.btnLockVideo) {
      DOM.btnLockVideo.classList.remove('hidden', 'is-locked');
      if (DOM.lockBtnIcon) DOM.lockBtnIcon.textContent = 'lock';
      if (DOM.lockBtnText) DOM.lockBtnText.textContent = 'Kunci Kedudukan';
    }
    if (DOM.dragLockBadge) {
      DOM.dragLockBadge.classList.remove('is-locked');
      if (DOM.dragLockIcon) DOM.dragLockIcon.textContent = 'lock_open';
      if (DOM.dragLockText) DOM.dragLockText.textContent = 'Boleh Dialih';
    }
    if (DOM.trackingText) {
      DOM.trackingText.textContent = 'Tersemat pada Skrin';
    }
    if (DOM.trackingPing) {
      DOM.trackingPing.style.background = '#10b981';
      DOM.trackingPing.style.boxShadow = '0 0 10px #10b981';
    }

    // Auto-clamp so that newly revealed controls never push footer off-screen
    requestAnimationFrame(() => {
      clampPanelIntoViewport();
    });

    const modLabel = (ARState.activeModule === 'nota') ? 'Nota' : (ARState.activeModule === 'kuiz' ? 'Kuiz' : (ARState.activeModule === 'selbot' ? 'SelBot AI' : 'Video'));
    showToast(`📌 ${modLabel} disematkan ke skrin! Anda boleh seret panel atau ubah saiz.`);
  }

  /**
   * Toggle Lock Position / Alih Semula
   */
  function toggleLockPosition() {
    if (!ARState.isPinned) return;

    ARState.isLocked = !ARState.isLocked;

    if (ARState.isLocked) {
      // Locked state: disable dragging
      if (DOM.btnLockVideo) {
        DOM.btnLockVideo.classList.add('is-locked');
        if (DOM.lockBtnIcon) DOM.lockBtnIcon.textContent = 'lock_open';
        if (DOM.lockBtnText) DOM.lockBtnText.textContent = 'Alih Semula';
      }
      if (DOM.cardDragBar) {
        DOM.cardDragBar.classList.add('is-locked');
      }
      if (DOM.dragLockBadge) {
        DOM.dragLockBadge.classList.add('is-locked');
        if (DOM.dragLockIcon) DOM.dragLockIcon.textContent = 'lock';
        if (DOM.dragLockText) DOM.dragLockText.textContent = 'Dikunci';
      }
      showToast('🔒 Kedudukan panel dikunci!');
    } else {
      // Unlocked state: allow dragging
      if (DOM.btnLockVideo) {
        DOM.btnLockVideo.classList.remove('is-locked');
        if (DOM.lockBtnIcon) DOM.lockBtnIcon.textContent = 'lock';
        if (DOM.lockBtnText) DOM.lockBtnText.textContent = 'Kunci Kedudukan';
      }
      if (DOM.cardDragBar) {
        DOM.cardDragBar.classList.remove('is-locked');
      }
      if (DOM.dragLockBadge) {
        DOM.dragLockBadge.classList.remove('is-locked');
        if (DOM.dragLockIcon) DOM.dragLockIcon.textContent = 'lock_open';
        if (DOM.dragLockText) DOM.dragLockText.textContent = 'Boleh Dialih';
      }
      showToast('🔓 Panel sedia untuk dialihkan!');
    }
  }

  /**
   * Change Panel Size Preset: S, M, L
   */
  function setPanelSize(size) {
    if (!['small', 'medium', 'large'].includes(size)) return;
    ARState.panelSize = size;

    if (DOM.floatingCard) {
      DOM.floatingCard.classList.remove('size-small', 'size-medium', 'size-large');
      DOM.floatingCard.classList.add(`size-${size}`);
      // Clear manual inline width set by freeform corner resize
      DOM.floatingCard.style.width = '';
    }

    // Update active button indicator
    [DOM.btnSizeS, DOM.btnSizeM, DOM.btnSizeL].forEach(btn => {
      if (!btn) return;
      if (btn.getAttribute('data-size') === size) {
        btn.classList.add('is-active');
      } else {
        btn.classList.remove('is-active');
      }
    });

    // Auto-clamp immediately so Size L never overflows bottom of screen
    requestAnimationFrame(() => {
      clampPanelIntoViewport();
    });

    const labels = { small: 'Kecil (S)', medium: 'Sederhana (M)', large: 'Besar (L)' };
    showToast(`📐 Saiz panel: ${labels[size]}`);
  }

  /**
   * Close Panel gracefully
   */
  function closePanel() {
    if (ARState.activeGame) {
      closeEmbeddedGame();
    }
    if (ARState.activeModule === 'nota') {
      destroyNotaSession();
    } else if (ARState.activeModule === 'kuiz') {
      destroyKuizSession();
    } else if (ARState.activeModule === 'selbot') {
      destroySelbotSession();
    } else if (ARState.activeModule === 'cellquest') {
      if (typeof destroyCellQuestSession === 'function') {
        destroyCellQuestSession();
      } else if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.deactivate();
      }
    } else {
      destroyVideoSession();
    }
  }

  /**
   * Toggle Camera Stream Power (Battery Saver Mode)
   */
  function toggleCameraPower() {
    ARState.cameraActive = !ARState.cameraActive;

    // Toggle camera hardware tracks without affecting video playback or orientation reference
    if (DOM.container) {
      const videoEl = DOM.container.querySelector('video');
      if (videoEl && videoEl.srcObject && typeof videoEl.srcObject.getVideoTracks === 'function') {
        const tracks = videoEl.srcObject.getVideoTracks();
        tracks.forEach(track => {
          track.enabled = ARState.cameraActive;
        });
      }
      if (!ARState.cameraActive) {
        DOM.container.classList.add('camera-off');
      } else {
        DOM.container.classList.remove('camera-off');
      }
    }

    if (!ARState.cameraActive) {
      // Kamera ditutup: paparan latar belakang kosong gelap neutral tanpa sebarang persekitaran/animasi latar belakang.
      // Kekalkan hanya modul terkunci (Video, Nota, Sel Haiwan, Sel Tumbuhan) dan penderia 3DoF sedia ada.
      if (DOM.scannerOverlay) {
        DOM.scannerOverlay.classList.add('hidden');
      }

      // Always-available Global Top HUD camera toggle
      if (DOM.btnGlobalToggleCam) {
        DOM.btnGlobalToggleCam.classList.add('is-cam-off');
        DOM.btnGlobalToggleCam.setAttribute('aria-label', 'Buka Kamera');
      }
      if (DOM.globalCamIcon) DOM.globalCamIcon.textContent = 'videocam';
      if (DOM.globalCamText) DOM.globalCamText.textContent = 'Buka Kamera';

      // Pinned toolbar toggle
      if (DOM.btnToggleCam) DOM.btnToggleCam.classList.add('is-cam-off');
      if (DOM.camToggleIcon) DOM.camToggleIcon.textContent = 'videocam';
      if (DOM.camToggleText) DOM.camToggleText.textContent = 'Buka Kamera';

      // POV toolbar toggle
      if (DOM.povBtnToggleCam) DOM.povBtnToggleCam.classList.add('is-cam-off');
      if (DOM.povCamIcon) DOM.povCamIcon.textContent = 'videocam';
      if (DOM.povCamText) DOM.povCamText.textContent = 'Buka Kamera';

      // Fixed recovery bar toggle
      if (DOM.povRecCam) DOM.povRecCam.classList.add('is-cam-off');
      if (DOM.povRecCamIcon) DOM.povRecCamIcon.textContent = 'videocam';
      if (DOM.povRecCamText) DOM.povRecCamText.textContent = 'Buka Kamera';

      // CellQuest HUD toggle
      if (DOM.cqBtnToggleCam) DOM.cqBtnToggleCam.classList.add('is-cam-off');
      if (DOM.cqCamIcon) DOM.cqCamIcon.textContent = 'videocam';
      if (DOM.cqCamText) DOM.cqCamText.textContent = 'Buka Kamera';

      showToast('🔋 Kamera ditutup. Panel terkunci kekal aktif.');
    } else {
      // Kamera dibuka semula: pulihkan paparan imbasan jika tiada panel aktif
      if (DOM.scannerOverlay && (!ARState.activePanels || ARState.activePanels.size === 0) && !(typeof window !== 'undefined' && ((window.ARSELNEL_TV && window.ARSELNEL_TV.isSuppressingScanner()) || (window.ARSELNEL_TV_NOTES && window.ARSELNEL_TV_NOTES.isSuppressingScanner())))) {
        DOM.scannerOverlay.classList.remove('hidden');
      }

      // Always-available Global Top HUD camera toggle
      if (DOM.btnGlobalToggleCam) {
        DOM.btnGlobalToggleCam.classList.remove('is-cam-off');
        DOM.btnGlobalToggleCam.setAttribute('aria-label', 'Tutup Kamera');
      }
      if (DOM.globalCamIcon) DOM.globalCamIcon.textContent = 'videocam_off';
      if (DOM.globalCamText) DOM.globalCamText.textContent = 'Tutup Kamera';

      // Pinned toolbar toggle
      if (DOM.btnToggleCam) DOM.btnToggleCam.classList.remove('is-cam-off');
      if (DOM.camToggleIcon) DOM.camToggleIcon.textContent = 'videocam_off';
      if (DOM.camToggleText) DOM.camToggleText.textContent = 'Tutup Kamera';

      // POV toolbar toggle
      if (DOM.povBtnToggleCam) DOM.povBtnToggleCam.classList.remove('is-cam-off');
      if (DOM.povCamIcon) DOM.povCamIcon.textContent = 'videocam_off';
      if (DOM.povCamText) DOM.povCamText.textContent = 'Tutup Kamera';

      // Fixed recovery bar toggle
      if (DOM.povRecCam) DOM.povRecCam.classList.remove('is-cam-off');
      if (DOM.povRecCamIcon) DOM.povRecCamIcon.textContent = 'videocam_off';
      if (DOM.povRecCamText) DOM.povRecCamText.textContent = 'Tutup Kamera';

      // CellQuest HUD toggle
      if (DOM.cqBtnToggleCam) DOM.cqBtnToggleCam.classList.remove('is-cam-off');
      if (DOM.cqCamIcon) DOM.cqCamIcon.textContent = 'videocam_off';
      if (DOM.cqCamText) DOM.cqCamText.textContent = 'Tutup Kamera';

      showToast('📹 Kamera dibuka semula.');
    }

    updateDiagnosticsData();
  }

  /**
   * Setup Drag & Resize Pointer Handlers
   */
  function initDragHandlers() {
    const handleDragStart = (e) => {
      if (!ARState.isPinned || ARState.isLocked) return;

      // Crucial: Only drag from header or drag bar; ignore scrollable body and sticky footer
      if (e.target.closest('#panel-scrollable-body') || e.target.closest('#panel-sticky-footer')) {
        return;
      }
      if (e.target.closest('button') || e.target.closest('a') || e.target.closest('.corner-resize-handle')) {
        return;
      }
      // If user tapped directly on lock badge, allow click toggle without initiating drag
      if (e.target.closest('#drag-lock-badge')) {
        return;
      }

      if (e.cancelable) e.preventDefault();

      ARState.isDragging = true;
      ARState.dragStartX = e.clientX;
      ARState.dragStartY = e.clientY;

      // Normalize panel coordinates directly from viewport bounding client rect
      if (DOM.floatingAnchor) {
        const aRect = DOM.floatingAnchor.getBoundingClientRect();
        if (aRect.width > 0 && aRect.height > 0) {
          ARState.currentScreenX = aRect.left + (aRect.width / 2);
          ARState.currentScreenY = aRect.top + (aRect.height / 2);
        }
      }
      ARState.initialPanelX = ARState.currentScreenX;
      ARState.initialPanelY = ARState.currentScreenY;

      if (DOM.floatingCard) {
        DOM.floatingCard.classList.add('is-dragging');
      }

      // Capture pointer for continuous smooth dragging across iPad Safari viewport
      if (e.target && typeof e.target.setPointerCapture === 'function') {
        try {
          e.target.setPointerCapture(e.pointerId);
          ARState._dragPointerTarget = e.target;
          ARState._dragPointerId = e.pointerId;
        } catch (_) { }
      }

      window.addEventListener('pointermove', handleDragMove, { passive: false });
      window.addEventListener('pointerup', handleDragEnd);
      window.addEventListener('pointercancel', handleDragEnd);
    };

    const handleDragMove = (e) => {
      if (!ARState.isDragging) return;
      if (e.cancelable) e.preventDefault();

      const deltaX = e.clientX - ARState.dragStartX;
      const deltaY = e.clientY - ARState.dragStartY;

      const bounds = getSafeAreaBounds();

      let newX = ARState.initialPanelX + deltaX;
      let newY = ARState.initialPanelY + deltaY;

      let minX = bounds.minX;
      let maxX = bounds.maxX;
      if (minX > maxX) {
        minX = window.innerWidth - bounds.rightSafe - bounds.halfW;
        maxX = bounds.leftSafe + bounds.halfW;
      }
      newX = Math.max(Math.min(minX, maxX), Math.min(Math.max(minX, maxX), newX));

      let minY = bounds.minY;
      let maxY = bounds.maxY;
      if (minY > maxY) {
        minY = window.innerHeight - bounds.botSafe - bounds.halfH;
        maxY = bounds.topSafe + bounds.halfH;
      }
      newY = Math.max(Math.min(minY, maxY), Math.min(Math.max(minY, maxY), newY));

      ARState.targetScreenX = newX;
      ARState.targetScreenY = newY;
      ARState.currentScreenX = newX;
      ARState.currentScreenY = newY;

      if (DOM.floatingAnchor) {
        DOM.floatingAnchor.style.left = `${newX}px`;
        DOM.floatingAnchor.style.top = `${newY}px`;
      }
    };

    const handleDragEnd = (e) => {
      if (!ARState.isDragging) return;
      ARState.isDragging = false;

      if (ARState._dragPointerTarget && typeof ARState._dragPointerTarget.releasePointerCapture === 'function') {
        try {
          ARState._dragPointerTarget.releasePointerCapture(ARState._dragPointerId);
        } catch (_) { }
        ARState._dragPointerTarget = null;
      }

      if (DOM.floatingCard) {
        DOM.floatingCard.classList.remove('is-dragging');
      }

      window.removeEventListener('pointermove', handleDragMove);
      window.removeEventListener('pointerup', handleDragEnd);
      window.removeEventListener('pointercancel', handleDragEnd);

      clampPanelIntoViewport();
    };

    if (DOM.cardDragBar) {
      DOM.cardDragBar.addEventListener('pointerdown', handleDragStart);
    }
    if (DOM.cardHeader) {
      DOM.cardHeader.addEventListener('pointerdown', (e) => {
        if (ARState.isPinned) handleDragStart(e);
      });
    }

    // Fasa 4C.4: Freeform 2D Corner Resize Grips (X, Y, Diagonal, Double-Tap Maximize)
    setupCornerResizeGrip(DOM.cornerResizeHandle, DOM.floatingCard, false);
    setupCornerResizeGrip(DOM.povCornerResizeHandle, DOM.povCard, true);
    if (DOM.povNotaCornerResizeHandle && DOM.povNotaCard) {
      setupCornerResizeGrip(DOM.povNotaCornerResizeHandle, DOM.povNotaCard, true);
    }

    // Fasa 4E-B.1: Event Listeners for Nota Independent POV Panel
    if (DOM.povNotaSizeS) DOM.povNotaSizeS.addEventListener('click', () => setPOVPanelSize('small', 'nota'));
    if (DOM.povNotaSizeM) DOM.povNotaSizeM.addEventListener('click', () => setPOVPanelSize('medium', 'nota'));
    if (DOM.povNotaSizeL) DOM.povNotaSizeL.addEventListener('click', () => setPOVPanelSize('large', 'nota'));
    if (DOM.povNotaBtnToggleCam) DOM.povNotaBtnToggleCam.addEventListener('click', toggleCameraPower);
    if (DOM.povNotaBtnStartPOV) {
      DOM.povNotaBtnStartPOV.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try {
            const perm = await DeviceOrientationEvent.requestPermission();
            if (perm === 'granted') ARState.pov.permissionGranted = true;
          } catch (_) {}
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.lockPanelImmediate('nota');
        } else {
          startPOVMode();
        }
      });
    }
    if (DOM.povNotaBtnAnchor) {
      DOM.povNotaBtnAnchor.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          const pNota = SpatialPanelManager.getPanel('nota');
          if (pNota && pNota.placementMode === 'POV_LOCKED') {
            SpatialPanelManager.startPanelReposition('nota');
          } else {
            SpatialPanelManager.lockPanelPOV('nota');
          }
        } else {
          anchorPOVAtCurrentHeading();
        }
      });
    }
    if (DOM.povNotaBtnCancel) {
      DOM.povNotaBtnCancel.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.cancelPanelPOV('nota');
        } else {
          exitPOVMode(false);
        }
      });
    }
    if (DOM.povNotaBtnExitPOV) {
      DOM.povNotaBtnExitPOV.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.exitPanelPOV('nota');
        } else {
          exitPOVMode(false);
        }
      });
    }
    if (DOM.povNotaBtnChangeContent) {
      DOM.povNotaBtnChangeContent.addEventListener('click', () => {
        if (!DOM.povNotaSelectionView) return;
        const isHidden = DOM.povNotaSelectionView.classList.contains('hidden');
        if (isHidden) {
          DOM.povNotaSelectionView.classList.remove('hidden');
          if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
          renderPOVNoteCardsList();
          showToast('Pilih nota baharu daripada senarai.');
        } else {
          DOM.povNotaSelectionView.classList.add('hidden');
          if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
        }
      });
    }
    if (DOM.povNotaBtnClose) {
      DOM.povNotaBtnClose.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        destroyNotaSession();
      });
    }

    // Fasa 4E-C.2: Event Listeners for Kuiz Independent POV Panel
    if (DOM.povKuizCornerResizeHandle && DOM.povKuizCard) {
      setupCornerResizeGrip(DOM.povKuizCornerResizeHandle, DOM.povKuizCard, true);
    }
    if (DOM.povKuizSizeS) DOM.povKuizSizeS.addEventListener('click', () => setPOVPanelSize('small', 'kuiz'));
    if (DOM.povKuizSizeM) DOM.povKuizSizeM.addEventListener('click', () => setPOVPanelSize('medium', 'kuiz'));
    if (DOM.povKuizSizeL) DOM.povKuizSizeL.addEventListener('click', () => setPOVPanelSize('large', 'kuiz'));
    if (DOM.povKuizBtnToggleCam) DOM.povKuizBtnToggleCam.addEventListener('click', toggleCameraPower);
    if (DOM.povKuizBtnStartPOV) {
      DOM.povKuizBtnStartPOV.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.enterPanelPOVSetup('kuiz');
        } else {
          startPOVMode();
        }
      });
    }
    if (DOM.povKuizBtnAnchor) {
      DOM.povKuizBtnAnchor.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.togglePanelLock('kuiz');
        } else {
          anchorPOVAtCurrentHeading('kuiz');
        }
      });
    }
    if (DOM.povKuizBtnChangeContent) {
      DOM.povKuizBtnChangeContent.addEventListener('click', () => {
        if (!DOM.povKuizSelectionView) return;
        const isHidden = DOM.povKuizSelectionView.classList.contains('hidden');
        if (isHidden) {
          DOM.povKuizSelectionView.classList.remove('hidden');
          if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
          if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
          if (DOM.povEmbeddedGameView) DOM.povEmbeddedGameView.classList.add('hidden');
          renderPOV5GamesCatalog();
          showToast('Pilih kuiz atau permainan baharu daripada senarai.');
        } else {
          DOM.povKuizSelectionView.classList.add('hidden');
          if (ARState.activeQuiz && DOM.povActiveKuizView) {
            DOM.povActiveKuizView.classList.remove('hidden');
          } else if (GameSessionManager.isGameActive() && DOM.povEmbeddedGameView) {
            DOM.povEmbeddedGameView.classList.remove('hidden');
          }
        }
      });
    }
    if (DOM.povKuizBtnBackPinned) {
      DOM.povKuizBtnBackPinned.addEventListener('click', () => {
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.togglePinMode('kuiz');
        } else {
          exitPOVMode(true);
        }
      });
    }
    if (DOM.povKuizBtnClose) {
      DOM.povKuizBtnClose.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        destroyKuizSession();
      });
    }

    // Fasa 4F: Event Listeners for SelBot AI Independent POV Panel
    if (DOM.povSelbotCornerResizeHandle && DOM.povSelbotCard) {
      setupCornerResizeGrip(DOM.povSelbotCornerResizeHandle, DOM.povSelbotCard, true);
    }
    if (DOM.povSelbotSizeS) DOM.povSelbotSizeS.addEventListener('click', () => setPOVPanelSize('small', 'selbot'));
    if (DOM.povSelbotSizeM) DOM.povSelbotSizeM.addEventListener('click', () => setPOVPanelSize('medium', 'selbot'));
    if (DOM.povSelbotSizeL) DOM.povSelbotSizeL.addEventListener('click', () => setPOVPanelSize('large', 'selbot'));
    if (DOM.povSelbotBtnToggleCam) DOM.povSelbotBtnToggleCam.addEventListener('click', toggleCameraPower);
    if (DOM.povSelbotBtnStartPOV) {
      DOM.povSelbotBtnStartPOV.addEventListener('click', async (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try {
            const perm = await DeviceOrientationEvent.requestPermission();
            if (perm === 'granted') {
              ARState.pov.permissionGranted = true;
            }
          } catch (err) {
            console.warn('[KotakAR-POV] Izin sensor ditolak atau ralat:', err);
          }
        }
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.enterPanelPOVSetup('selbot');
        } else {
          startPOVMode();
        }
      });
    }
    if (DOM.povSelbotBtnAnchor) {
      DOM.povSelbotBtnAnchor.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.togglePanelLock('selbot');
        } else {
          anchorPOVAtCurrentHeading('selbot');
        }
      });
    }
    if (DOM.povSelbotBtnChangeContent) {
      DOM.povSelbotBtnChangeContent.addEventListener('click', () => {
        SelBotARController.toggleHistoryPanel();
      });
    }
    if (DOM.povSelbotBtnBackPinned) {
      DOM.povSelbotBtnBackPinned.addEventListener('click', () => {
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.togglePinMode('selbot');
        } else {
          exitPOVMode(true);
        }
      });
    }
    if (DOM.povSelbotBtnClose) {
      DOM.povSelbotBtnClose.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        destroySelbotSession();
      });
    }
  }

  /**
   * Fasa 4C.4: Universal Corner Resize Grip Engine (2D Width & Height + Diagonal + Double-Tap)
   */
  function setupCornerResizeGrip(handle, targetCard, isPOV = false) {
    if (!handle || !targetCard) return;
    if (handle.getAttribute('data-panel') === 'video' || handle.getAttribute('data-panel') === 'nota') {
      if (typeof ARSpatialResize !== 'undefined') ARSpatialResize.init();
      return;
    }
    if (handle.dataset.arsCornerBound === '1') return;
    handle.dataset.arsCornerBound = '1';

    let lastTapTime = 0;

    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();

      // Double-tap or double-click to toggle Maximize
      const now = performance.now();
      if ((now - lastTapTime) < 320) {
        lastTapTime = 0;
        toggleMaximizePanel();
        return;
      }
      lastTapTime = now;

      if (handle.setPointerCapture) {
        try { handle.setPointerCapture(e.pointerId); } catch (err) { }
      }

      ARState.isResizing = true;
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = targetCard.getBoundingClientRect();
      const startW = rect.width;
      const startH = rect.height;

      targetCard.classList.add('is-dragging', 'is-custom-resized');

      const wrapper = isPOV ? DOM.povEmbeddedIframeWrapper : DOM.embeddedIframeWrapper;

      const handleResizeMove = (ev) => {
        if (!ARState.isResizing) return;
        ev.preventDefault();

        const dX = ev.clientX - startX;
        const dY = ev.clientY - startY;

        const isNotaOrVideoFocus = ARState.activeModule === 'nota' || ARState.activeModule === 'video' || (document.body && document.body.classList.contains('ars-content-focus'));
        if (isNotaOrVideoFocus) {
          const baseW = Math.min(480, Math.max(280, (window.innerWidth || 390) - 24));
          const minW = Math.round(baseW * 0.5);
          const maxW = Math.round(baseW * 3.0);
          const delta = Math.abs(dX) >= Math.abs(dY) ? dX * 2 : dY * 2;
          const newW = Math.max(minW, Math.min(maxW, Math.round(startW + delta)));
          const scaleRatio = +(newW / baseW).toFixed(2);

          targetCard.classList.add('is-spatial-expanded', 'is-custom-resized');
          targetCard.style.setProperty('--ar-spatial-w', `${newW}px`);
          targetCard.style.width = `${newW}px`;
          targetCard.style.height = 'auto';
          targetCard.style.maxWidth = newW > (window.innerWidth || 390) - 16 ? 'none' : '';
          targetCard.style.maxHeight = 'none';
          targetCard.setAttribute('data-spatial-mode', scaleRatio > 1.25 ? 'immersive' : 'free');
          targetCard.setAttribute('data-spatial-scale', scaleRatio.toFixed(2));

          if (window.ARSELNEL_ADAPTIVE_UI) {
            if (typeof window.ARSELNEL_ADAPTIVE_UI._syncFocusScaleReadout === 'function') {
              window.ARSELNEL_ADAPTIVE_UI._syncFocusScaleReadout();
            }
            if (ARState.activeModule === 'nota' && typeof window.ARSELNEL_ADAPTIVE_UI._syncFocusNotaNav === 'function') {
              window.ARSELNEL_ADAPTIVE_UI._syncFocusNotaNav();
            }
          }
          return;
        }

        const bounds = getSafeAreaBounds();
        const maxAllowedW = Math.max(300, window.innerWidth - (bounds.leftSafe + bounds.rightSafe));
        const maxAllowedH = Math.max(320, window.innerHeight - (bounds.topSafe + bounds.botSafe));

        // Diagonal / 2D expansion around center anchor
        const newW = Math.max(280, Math.min(maxAllowedW, startW + dX * 2));
        const newH = Math.max(320, Math.min(maxAllowedH, startH + dY * 2));

        targetCard.style.width = `${newW}px`;
        targetCard.style.height = `${newH}px`;
        targetCard.style.maxHeight = `${maxAllowedH}px`;

        // Proportionally scale embedded iframe height so game fills available card space
        if (wrapper) {
          const headerH = DOM.panelHeader ? DOM.panelHeader.offsetHeight : 54;
          const footerH = DOM.panelFooter ? DOM.panelFooter.offsetHeight : 54;
          wrapper.style.height = `${Math.max(260, newH - headerH - footerH - 64)}px`;
        }

        if (!isPOV) {
          clampPanelIntoViewport();
        }
      };

      const handleResizeEnd = () => {
        ARState.isResizing = false;
        targetCard.classList.remove('is-dragging');
        if (handle.releasePointerCapture) {
          try { handle.releasePointerCapture(e.pointerId); } catch (err) { }
        }
        window.removeEventListener('pointermove', handleResizeMove);
        window.removeEventListener('pointerup', handleResizeEnd);
        window.removeEventListener('pointercancel', handleResizeEnd);

        if (!isPOV) {
          clampPanelIntoViewport();
        }
      };

      window.addEventListener('pointermove', handleResizeMove, { passive: false });
      window.addEventListener('pointerup', handleResizeEnd);
      window.addEventListener('pointercancel', handleResizeEnd);
    });
  }

  /**
   * ==============================================================================
   * FASA 3C: STABILIZED 3DoF GYROSCOPE POV LOCK ENGINE (IPAD SAFARI OPTIMIZED)
   * ==============================================================================
   */

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;

  let _Q_MINUS_HALF_PI_X = null;
  let _Z_AXIS = null;
  let _WORLD_FORWARD = null;
  let _WORLD_UP = null;
  let _EARTH_TO_THREE = null;

  function initThreeHelpers() {
    if (window.THREE && !_Q_MINUS_HALF_PI_X) {
      _Q_MINUS_HALF_PI_X = new window.THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
      _Z_AXIS = new window.THREE.Vector3(0, 0, 1);
      _WORLD_FORWARD = new window.THREE.Vector3(0, 0, -1);
      _WORLD_UP = new window.THREE.Vector3(0, 1, 0);

      // Coordinate change: Earth (X:East, Y:North, Z:Up) -> Three.js (X:East, Y:Up, Z:-North)
      _EARTH_TO_THREE = new window.THREE.Matrix4().set(
        1, 0, 0, 0,
        0, 0, 1, 0,
        0, -1, 0, 0,
        0, 0, 0, 1
      );

      // Support direct smoothAlpha assignment for simulator and test backwards-compatibility
      let _sA = ARState.pov.smoothAlpha || 0;
      let _isInternalSync = false;

      try {
        Object.defineProperty(ARState.pov, 'smoothAlpha', {
          get() { return _sA; },
          set(val) {
            _sA = Number.isFinite(val) ? val : 0;
            if (_isInternalSync) return;
            _isInternalSync = true;
            try {
              ARState.pov.currentYaw = _sA;
              if (ARState.pov.isSimulated && typeof applySimAngles === 'function') {
                applySimAngles(_sA, ARState.pov.simPitch || 0);
              }
            } finally {
              _isInternalSync = false;
            }
          },
          configurable: true
        });
      } catch (e) { }

      // Support direct smoothBeta assignment for pitch testing backwards-compatibility
      let _sB = ARState.pov.smoothBeta || 0;
      try {
        Object.defineProperty(ARState.pov, 'smoothBeta', {
          get() { return _sB; },
          set(val) {
            _sB = Number.isFinite(val) ? val : 0;
            if (_isInternalSync) return;
            _isInternalSync = true;
            try {
              ARState.pov.currentPitch = _sB;
              if (ARState.pov.isSimulated && typeof applySimAngles === 'function') {
                applySimAngles(ARState.pov.simYaw || 0, _sB);
              }
            } finally {
              _isInternalSync = false;
            }
          },
          configurable: true
        });
      } catch (e) { }
    }
  }

  /**
   * Shortest angle delta between current and anchor in degrees [-180, 180]
   * Ensures smooth wraparound across the 0° / 360° boundary
   */
  function shortestAngleDelta(current, anchor) {
    return ((current - anchor + 540) % 360) - 180;
  }

  function initPOVVirtualCamera() {
    if (window.THREE && !ARState.pov.virtualCamera) {
      ARState.pov.virtualCamera = new window.THREE.PerspectiveCamera(
        65,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
    }
  }

  async function requestSensorPermission() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const permissionState = await DeviceOrientationEvent.requestPermission();
        if (permissionState === 'granted') {
          ARState.pov.permissionGranted = true;
          return true;
        } else {
          console.warn('[KotakAR-POV] Izin sensor iOS ditolak:', permissionState);
          return false;
        }
      } catch (err) {
        console.warn('[KotakAR-POV] Ralat kebenaran iOS:', err);
        return false;
      }
    }
    return true; // Android / Desktop
  }

  function isMobileOrTabletDevice() {
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const ua = navigator.userAgent || '';
    const isMobileUa = /iPhone|iPad|iPod|Android|Mobile/i.test(ua);
    const isIPadOS = (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return isTouch && (isMobileUa || isIPadOS);
  }

  function getScreenOrientationAngle() {
    let angle = null;
    if (typeof window.orientation !== 'undefined' && Number.isFinite(window.orientation)) {
      angle = window.orientation;
    }
    if (angle === null && window.screen && window.screen.orientation && Number.isFinite(window.screen.orientation.angle)) {
      angle = window.screen.orientation.angle;
    }
    if (angle === -90) angle = 270;
    const isLandscape = (typeof window !== 'undefined' && window.innerWidth > window.innerHeight);
    if (isLandscape && (angle === 0 || angle === 180 || angle === null)) {
      angle = 90;
    } else if (!isLandscape && (angle === 90 || angle === 270)) {
      angle = 0;
    }
    return angle || 0;
  }

  /**
   * Mathematically accurate transformation from DeviceOrientation to Camera World Quaternion
   * Utilizes W3C Earth rotation matrix to completely eliminate Euler gimbal lock on iPad Safari
   */
  function computeDeviceCameraQuaternion(alphaDeg, betaDeg, gammaDeg, screenAngleDeg) {
    initThreeHelpers();
    if (!window.THREE) return null;

    const a = (Number.isFinite(alphaDeg) ? alphaDeg : 0) * DEG2RAD;
    const b = (Number.isFinite(betaDeg) ? betaDeg : 0) * DEG2RAD;
    const g = (Number.isFinite(gammaDeg) ? gammaDeg : 0) * DEG2RAD;
    const orient = (Number.isFinite(screenAngleDeg) ? screenAngleDeg : 0) * DEG2RAD;

    const cX = Math.cos(b);
    const cY = Math.cos(g);
    const cZ = Math.cos(a);
    const sX = Math.sin(b);
    const sY = Math.sin(g);
    const sZ = Math.sin(a);

    // W3C Device-to-Earth matrix (R = Rz * Rx * Ry)
    const m = new window.THREE.Matrix4().set(
      cZ * cY - sZ * sX * sY, -cX * sZ, cY * sZ * sX + cZ * sY, 0,
      cY * sZ + cZ * sX * sY, cX * cZ, sZ * sY - cZ * cY * sX, 0,
      -cX * sY, sX, cX * cY, 0,
      0, 0, 0, 1
    );

    // Screen rotation compensation in device coordinates
    const mCamToDevice = new window.THREE.Matrix4().set(
      Math.cos(orient), Math.sin(orient), 0, 0,
      -Math.sin(orient), Math.cos(orient), 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    );

    const mCamToEarth = new window.THREE.Matrix4().multiplyMatrices(m, mCamToDevice);
    const mCamToThree = new window.THREE.Matrix4().multiplyMatrices(_EARTH_TO_THREE, mCamToEarth);

    return new window.THREE.Quaternion().setFromRotationMatrix(mCamToThree);
  }

  /**
   * Derive heading, pitch, and roll in real-world degrees from the current camera quaternion
   */
  function updatePOVHeadingFromQuaternion() {
    initThreeHelpers();
    if (!window.THREE || !ARState.pov.currentQuaternion) return;

    // Camera line-of-sight in world space
    const fwdWorld = _WORLD_FORWARD.clone().applyQuaternion(ARState.pov.currentQuaternion);

    // Azimuth / Yaw in [0, 360) degrees
    const yaw = (Math.atan2(fwdWorld.x, -fwdWorld.z) * RAD2DEG + 360) % 360;
    // Pitch inclination in [-90, 90] degrees
    const pitch = Math.asin(Math.max(-1, Math.min(1, fwdWorld.y))) * RAD2DEG;

    // Camera UP vector in world space for roll
    const upWorld = _WORLD_UP.clone().applyQuaternion(ARState.pov.currentQuaternion);
    const roll = Math.atan2(upWorld.x, upWorld.y) * RAD2DEG;

    ARState.pov.currentYaw = Number.isFinite(yaw) ? yaw : 0;
    ARState.pov.currentPitch = Number.isFinite(pitch) ? pitch : 0;
    ARState.pov.currentRoll = Number.isFinite(roll) ? roll : 0;
    ARState.pov.smoothAlpha = ARState.pov.currentYaw;
    ARState.pov.smoothBeta = ARState.pov.currentPitch;
    ARState.pov.smoothGamma = ARState.pov.currentRoll;
  }

  /**
   * Quaternion SLERP filter with micro-jitter deadband
   */
  function updateSmoothedQuaternion(dtSec) {
    if (!ARState.pov.targetQuaternion) return;

    if (!ARState.pov.currentQuaternion) {
      ARState.pov.currentQuaternion = ARState.pov.targetQuaternion.clone();
      return;
    }

    const dot = Math.abs(ARState.pov.currentQuaternion.dot(ARState.pov.targetQuaternion));
    const angleRad = 2 * Math.acos(Math.min(1, Math.max(0, dot)));
    const angleDeg = angleRad * RAD2DEG;

    // Deadband for tiny sensor noise (< 0.12 deg)
    if (angleDeg > 0.12) {
      const dt = (typeof window !== 'undefined' && window.ARS_POV_STABILIZER && typeof window.ARS_POV_STABILIZER.computeSlerpDt === 'function')
        ? window.ARS_POV_STABILIZER.computeSlerpDt(dtSec)
        : ((Number.isFinite(dtSec) && dtSec > 0) ? Math.min(0.05, Math.max(0.004, dtSec)) : 0.016);
      if (dt <= 0) return;
      // Frame-rate-independent exponential SLERP: snappy on fast turns, smooth on gentle pans (60Hz & 120Hz consistent)
      const lambda = Math.min(36, Math.max(14, angleDeg * 1.6));
      const t = Math.min(0.85, 1 - Math.exp(-lambda * dt));
      ARState.pov.currentQuaternion.slerp(ARState.pov.targetQuaternion, t);
    }
  }

  function handleDeviceOrientation(e) {
    if (ARState.pov.isSimulated) {
      return;
    }
    let rawA, rawB, rawG;
    if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER && typeof window.ARS_POV_STABILIZER.filterOrientationEvent === 'function') {
      const filtered = window.ARS_POV_STABILIZER.filterOrientationEvent(e);
      if (!filtered || !filtered.accept) return;
      rawA = filtered.alpha;
      rawB = filtered.beta;
      rawG = filtered.gamma;
    } else {
      if (!e || e.alpha === null || e.alpha === undefined || !Number.isFinite(e.alpha) || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) {
        return;
      }
      rawA = e.alpha;
      rawB = e.beta;
      rawG = e.gamma;
    }

    ARState.pov.hasSensor = true;
    ARState.pov.isSimulated = false;
    ARState.pov.eventCount = (ARState.pov.eventCount || 0) + 1;
    ARState.pov.rawAlpha = rawA;
    ARState.pov.rawBeta = rawB;
    ARState.pov.rawGamma = rawG;

    // Hide error banner actions if sensor has resumed delivering events
    if (DOM.povBannerActions) DOM.povBannerActions.classList.add('hidden');
    if (DOM.povNotaBannerActions) DOM.povNotaBannerActions.classList.add('hidden');
    if (DOM.povKuizBannerActions) DOM.povKuizBannerActions.classList.add('hidden');

    const screenAngle = getScreenOrientationAngle();
    ARState.pov.screenAngle = screenAngle;

    initThreeHelpers();
    if (window.THREE) {
      const qTarget = computeDeviceCameraQuaternion(rawA, rawB, rawG, screenAngle);
      if (qTarget) {
        ARState.pov.targetQuaternion = qTarget;
        if (!ARState.pov.currentQuaternion) {
          ARState.pov.currentQuaternion = qTarget.clone();
        } else {
          updateSmoothedQuaternion();
        }
        updatePOVHeadingFromQuaternion();
      }
    }

    // Update sensor badge
    if (DOM.povSensorText) {
      DOM.povSensorText.textContent = 'Giroskop Aktif';
    }
    if (DOM.povSensorPing) {
      DOM.povSensorPing.style.background = '#10b981';
      DOM.povSensorPing.style.boxShadow = '0 0 10px #10b981';
    }

    // Phase 4.2.14: Complete any pending one-tap lock immediately once first valid stabilized pose arrives
    if (typeof SpatialPanelManager !== 'undefined' && ARState.pov.currentQuaternion) {
      SpatialPanelManager.getAllPanels().forEach((pan) => {
        if (pan && pan.pendingImmediateLock) {
          pan.pendingImmediateLock = false;
          SpatialPanelManager.lockPanelPOV(pan.id);
        }
      });
    }

    updateDiagnosticsData();
  }

  function handleScreenOrientationChange() {
    const angle = getScreenOrientationAngle();
    ARState.pov.screenAngle = angle;
    console.log('[KotakAR-POV] 🔄 Orientasi skrin berubah:', angle);

    if (ARState.pov.hasSensor && Number.isFinite(ARState.pov.rawAlpha)) {
      const q = computeDeviceCameraQuaternion(ARState.pov.rawAlpha, ARState.pov.rawBeta, ARState.pov.rawGamma, angle);
      if (q) {
        ARState.pov.targetQuaternion = q;
        if (ARState.pov.currentQuaternion) {
          ARState.pov.currentQuaternion.copy(q);
        }
      }
    }
    updateDiagnosticsData();
  }

  function setupPOVSensorListeners() {
    if (ARState.pov.listenersAttached) return;
    if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER) {
      window.ARS_POV_STABILIZER.resetSession();
      if (ARState.renderer && ARState.renderer.domElement) {
        window.ARS_POV_STABILIZER.attachWebGLMonitor(ARState.renderer.domElement);
      }
    }

    window.addEventListener('deviceorientation', handleDeviceOrientation, true);
    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute', handleDeviceOrientation, true);
    }
    window.addEventListener('orientationchange', handleScreenOrientationChange);
    if (window.screen && window.screen.orientation && typeof window.screen.orientation.addEventListener === 'function') {
      window.screen.orientation.addEventListener('change', handleScreenOrientationChange);
    }

    ARState.pov.listenersAttached = true;

    // Verify after 850ms if physical sensor responded
    setTimeout(() => {
      if (!ARState.pov.hasSensor && ARState.pov.active) {
        if (isMobileOrTabletDevice()) {
          console.warn('[KotakAR-POV] Peranti mudah alih dikesan tetapi sensor tidak aktif.');
          if (DOM.povSensorText) DOM.povSensorText.textContent = 'Sensor Tidak Aktif';
          if (DOM.povSensorPing) {
            DOM.povSensorPing.style.background = '#ef4444';
            DOM.povSensorPing.style.boxShadow = '0 0 8px #ef4444';
          }
          if (DOM.povBannerText) {
            DOM.povBannerText.textContent = '⚠️ Sensor orientasi tidak aktif. Sila benarkan sensor atau guna mod Semat Skrin.';
          }
          if (DOM.povNotaBannerText) {
            DOM.povNotaBannerText.textContent = '⚠️ Sensor orientasi tidak aktif. Sila benarkan sensor atau guna mod Semat Skrin.';
          }
          if (DOM.povKuizBannerText) {
            DOM.povKuizBannerText.textContent = '⚠️ Sensor orientasi tidak aktif. Sila benarkan sensor atau guna mod Semat Skrin.';
          }
          if (DOM.povBannerActions) DOM.povBannerActions.classList.remove('hidden');
          if (DOM.povNotaBannerActions) DOM.povNotaBannerActions.classList.remove('hidden');
          if (DOM.povKuizBannerActions) DOM.povKuizBannerActions.classList.remove('hidden');
          showToast('⚠️ Sensor giroskop tidak membalas. Sila pastikan sensor dibenarkan di Tetapan pelayar.', 4000);
        } else {
          console.log('[KotakAR-POV] Komputer riba dikesan. Mengaktifkan mod simulasi giroskop desktop.');
          ARState.pov.isSimulated = true;
          if (DOM.povSensorText) DOM.povSensorText.textContent = 'Simulasi Desktop';
          if (DOM.povSensorPing) {
            DOM.povSensorPing.style.background = '#38bdf8';
            DOM.povSensorPing.style.boxShadow = '0 0 8px #38bdf8';
          }
          if (DOM.povSimController) DOM.povSimController.classList.remove('hidden');
          if (typeof SpatialPanelManager !== 'undefined') {
            initThreeHelpers();
            if (!ARState.pov.currentQuaternion && window.THREE) {
              ARState.pov.currentQuaternion = new window.THREE.Quaternion();
            }
            SpatialPanelManager.getAllPanels().forEach((pan) => {
              if (pan && pan.pendingImmediateLock) {
                pan.pendingImmediateLock = false;
                SpatialPanelManager.lockPanelPOV(pan.id);
              }
            });
          }
          showToast('ℹ️ Komputer riba dikesan. Mod simulasi giroskop diaktifkan.');
        }
      }
    }, 850);
  }

  function cleanupPOVListeners() {
    if (!ARState.pov.listenersAttached) return;
    window.removeEventListener('deviceorientation', handleDeviceOrientation, true);
    if ('ondeviceorientationabsolute' in window) {
      window.removeEventListener('deviceorientationabsolute', handleDeviceOrientation, true);
    }
    window.removeEventListener('orientationchange', handleScreenOrientationChange);
    if (window.screen && window.screen.orientation && typeof window.screen.orientation.removeEventListener === 'function') {
      window.screen.orientation.removeEventListener('change', handleScreenOrientationChange);
    }
    ARState.pov.listenersAttached = false;
  }

  /**
   * Fasa C: Synchronize Real Interactive Video Player inside POV Panel
   * Preserves ongoing playback without reloading iframe or video element
   */
  function syncPOVVideoPlayer(video) {
    if (!video) return;
    ARState.activeVideo = video;
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.setPanelLoaded('video', true);
      SpatialPanelManager.setPlaybackState('video', 'playing');
    }

    const vidKey = video.id || video.url || 'default_vid';

    // Update Video Title & Description
    if (DOM.povPlayerTitle) DOM.povPlayerTitle.textContent = video.title || 'Video Pembelajaran';
    if (DOM.povPlayerDesc) DOM.povPlayerDesc.textContent = video.description || 'Penerangan video pembelajaran sains ARSELNEL.';

    // Synchronize to main player labels as well
    if (DOM.playerTitle) DOM.playerTitle.textContent = video.title || 'Video Pembelajaran';
    if (DOM.playerDesc) DOM.playerDesc.textContent = video.description || 'Penerangan video pembelajaran sains ARSELNEL.';

    // Embed Video into POV Frame ONLY if not already loaded
    if (DOM.povPlayerFrame && (ARState.pov.loadedVideoId !== vidKey || !DOM.povPlayerFrame.hasChildNodes())) {
      DOM.povPlayerFrame.innerHTML = '';
      const url = (video.url || '').trim();

      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const embedUrl = window.CMSAdapter && typeof window.CMSAdapter.normalizeVideoUrl === 'function'
          ? window.CMSAdapter.normalizeVideoUrl(url)
          : url.replace('watch?v=', 'embed/').split('&')[0];

        DOM.povPlayerFrame.innerHTML = `
          <iframe 
            src="${embedUrl}?autoplay=1&enablejsapi=1&rel=0&playsinline=1" 
            title="${video.title || 'Video POV'}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowfullscreen>
          </iframe>
        `;
      } else if (url) {
        DOM.povPlayerFrame.innerHTML = `
          <video controls autoplay playsinline poster="${video.thumbnail || ''}">
            <source src="${url}" type="video/mp4">
            <source src="${url}" type="video/webm">
            Pelayar anda tidak menyokong tag video HTML5.
          </video>
        `;
      }

      ARState.pov.loadedVideoId = vidKey;
    }

    // Ensure Active Player View is displayed and Selection View is hidden
    if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
    if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
  }

  /**
   * Fasa C + Phase 2.9: Render Video Selection Cards inside POV Panel
   */
  function renderPOVVideoCardsList() {
    if (!DOM.povVideoCardsScroll) return;
    ARContentLibrary.renderVideoLibraryInto(
      DOM.povVideoLibControls || document.getElementById('pov-video-lib-controls'),
      DOM.povVideoCardsScroll,
      true
    );
  }

  async function startPOVMode() {
    console.log('[KotakAR] 🚀 Memulakan Mod Kunci Pandangan...');

    // 1. Terminate any ongoing drag gesture
    ARState.isDragging = false;
    if (DOM.floatingCard) {
      DOM.floatingCard.classList.remove('is-dragging');
    }

    // 2. Safely prompt for iOS sensor permission without ever falling back to SCREEN_PINNED on denial
    if (!ARState.pov.permissionGranted) {
      try {
        await requestSensorPermission();
      } catch (err) {
        console.warn('[KotakAR-POV] Ralat semasa meminta kebenaran sensor:', err);
      }
    }

    ARState.pov.active = true;
    initThreeHelpers();
    initPOVVirtualCamera();
    maybeShowPOVInteractiveGuide();

    // 3. Prepare active content based on activeModule (Kuiz, Nota, SelBot, or Video)
    if (ARState.activeModule === 'selbot') {
      if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
      if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
      if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
      if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
      if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
      if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.add('hidden');
      if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
      if (DOM.povSelbotView) DOM.povSelbotView.classList.remove('hidden');

      if (typeof SelBotARController !== 'undefined') {
        SelBotARController.init();
      }
      if (DOM.povSelbotValStatus) {
        DOM.povSelbotValStatus.textContent = ARState.pov.anchored
          ? `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`
          : 'Menghalakan';
        DOM.povSelbotValStatus.style.color = ARState.pov.anchored ? '#10b981' : '#38bdf8';
      }
      if (DOM.povSelbotStatusBanner) {
        if (DOM.povSelbotBannerIcon) DOM.povSelbotBannerIcon.textContent = ARState.pov.anchored ? 'check_circle' : 'sensors';
        if (DOM.povSelbotBannerText) {
          DOM.povSelbotBannerText.textContent = ARState.pov.anchored
            ? 'Orientasi dikunci! Pusingkan peranti ke kiri/kanan/atas/bawah untuk menguji Pandangan 360°.'
            : 'Halakan peranti ke arah sasaran, kemudian tekan "Letak di Arah Ini".';
        }
      }
    } else if (ARState.activeModule === 'kuiz') {
      // Hide Video views completely
      if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
      if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');
      // Hide Nota views completely
      if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
      if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');
      // Hide MCQ runner views completely
      if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
      if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');

      // Render & Show 5 Original Games Catalog in POV mode
      renderPOV5GamesCatalog();
      if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.remove('hidden');

      if (DOM.povCard) {
        DOM.povCard.classList.remove('module-nota');
        DOM.povCard.classList.add('module-kuiz');
      }
      if (DOM.povBtnChangeContentText) DOM.povBtnChangeContentText.textContent = 'Tukar Permainan';

      // Set initial telemetry HUD values
      if (DOM.povKuizValStatus) {
        DOM.povKuizValStatus.textContent = ARState.pov.anchored
          ? `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`
          : 'Menghalakan';
        DOM.povKuizValStatus.style.color = ARState.pov.anchored ? '#10b981' : '#38bdf8';
      }
      if (DOM.povKuizStatusBanner) {
        if (DOM.povKuizBannerIcon) DOM.povKuizBannerIcon.textContent = ARState.pov.anchored ? 'check_circle' : 'sensors';
        if (DOM.povKuizBannerText) {
          DOM.povKuizBannerText.textContent = ARState.pov.anchored
            ? 'Orientasi dikunci! Pusingkan peranti ke kiri/kanan/atas/bawah untuk menguji Pandangan 360°.'
            : 'Halakan peranti ke arah sasaran, kemudian tekan "Letak di Arah Ini".';
        }
      }

    } else if (ARState.activeModule === 'nota') {
      if (!ARState.activeNote) {
        ARState.activeNote = (ARState.notes && ARState.notes.length > 0) ? ARState.notes[0] : null;
        if (ARState.activeNote) {
          selectNote(ARState.activeNote);
        }
      } else {
        // Preserve active note page and zoom without resetting
        syncPOVNoteContent();
      }
      renderPOVNoteCardsList();

      if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
      if (DOM.povNotaSelectionView) DOM.povNotaSelectionView.classList.add('hidden');

    } else {
      if (!ARState.activeVideo) {
        ARState.activeVideo = (ARState.videos && ARState.videos.length > 0) ? ARState.videos[0] : null;
      }
      if (ARState.activeVideo) {
        syncPOVVideoPlayer(ARState.activeVideo);
      }
      renderPOVVideoCardsList();

      if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
      if (DOM.povVideoSelectionView) DOM.povVideoSelectionView.classList.add('hidden');

      if (DOM.povCard) {
        DOM.povCard.classList.remove('module-nota', 'module-kuiz');
      }
      if (DOM.povBtnChangeContentText) DOM.povBtnChangeContentText.textContent = 'Tukar Video';
    }

    // 4. Set mode firmly to POV_SETUP (Centered view, Letak di Arah Ini revealed)
    const activeMod = ARState.activeModule || 'video';
    if (typeof SpatialPanelManager !== 'undefined') {
      const p = SpatialPanelManager.getPanel(activeMod);
      if (p) {
        p.placementMode = 'POV_SETUP';
        p.isLocked = false;
      }
    }
    setSystemMode(SYSTEM_MODES.POV_SETUP);
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.syncPanelControlUI(activeMod);
    }

    setupPOVSensorListeners();
    startPOVRenderLoop();

    showToast('🧭 Halakan peranti ke arah pilihan dan tekan "Letak di Arah Ini".');
  }

  function exitPOVMode() {
    const activeMod = ARState.activeModule || 'video';
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.exitPanelPOV(activeMod);
    }
    setSystemMode(SYSTEM_MODES.MARKER);
    showToast('Mod Kunci Pandangan ditutup.');
  }

  function bringPOVPanelToCenter() {
    setSystemMode(SYSTEM_MODES.POV_SETUP);
    showToast('🎯 Panel dikembalikan ke tengah skrin!');
  }

  function anchorPOVAtCurrentHeading() {
    const specificPanelId = (arguments.length > 0 && typeof arguments[0] === 'string') ? arguments[0] : null;
    if (ARState.systemMode !== SYSTEM_MODES.POV_SETUP && ARState.systemMode !== SYSTEM_MODES.POV_LOCKED) {
      return;
    }

    // Safety guard: If orientation sensor has NOT delivered physical readings and is not simulated
    if (!ARState.pov.hasSensor && !ARState.pov.isSimulated) {
      console.warn('[KotakAR-POV] ⚠️ Kunci POV disekat kerana tiada data sensor fizikal.');
      if (DOM.povValStatus) {
        DOM.povValStatus.textContent = 'Sensor Tidak Aktif';
        DOM.povValStatus.style.color = '#ef4444';
      }
      if (DOM.povNotaValStatus) {
        DOM.povNotaValStatus.textContent = 'Sensor Tidak Aktif';
        DOM.povNotaValStatus.style.color = '#ef4444';
      }
      if (DOM.povKuizValStatus) {
        DOM.povKuizValStatus.textContent = 'Sensor Tidak Aktif';
        DOM.povKuizValStatus.style.color = '#ef4444';
      }
      if (DOM.povSelbotValStatus) {
        DOM.povSelbotValStatus.textContent = 'Sensor Tidak Aktif';
        DOM.povSelbotValStatus.style.color = '#ef4444';
      }
      if (DOM.povBannerText) {
        DOM.povBannerText.textContent = '⚠️ Sensor tidak aktif. Sila benarkan sensor atau gunakan Semat Skrin.';
      }
      if (DOM.povNotaBannerText) {
        DOM.povNotaBannerText.textContent = '⚠️ Sensor tidak aktif. Sila benarkan sensor atau gunakan Semat Skrin.';
      }
      if (DOM.povKuizBannerText) {
        DOM.povKuizBannerText.textContent = '⚠️ Sensor tidak aktif. Sila benarkan sensor atau gunakan Semat Skrin.';
      }
      if (DOM.povSelbotBannerText) {
        DOM.povSelbotBannerText.textContent = '⚠️ Sensor tidak aktif. Sila benarkan sensor atau gunakan Semat Skrin.';
      }
      if (DOM.povBannerActions) DOM.povBannerActions.classList.remove('hidden');
      if (DOM.povNotaBannerActions) DOM.povNotaBannerActions.classList.remove('hidden');
      if (DOM.povKuizBannerActions) DOM.povKuizBannerActions.classList.remove('hidden');
      if (DOM.povSelbotBannerActions) DOM.povSelbotBannerActions.classList.remove('hidden');
      showToast('⚠️ Sensor orientasi belum aktif. Tekan "Cuba Semula" atau kembali ke Semat Skrin.', 4000);
      return;
    }

    const panelId = specificPanelId || (ARState.activeModule === 'nota' ? 'nota' : (ARState.activeModule === 'kuiz' ? 'kuiz' : (ARState.activeModule === 'selbot' ? 'selbot' : 'video')));
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.togglePanelLock(panelId);
      return;
    }

    if (!ARState.pov.isAnchored) {
      initThreeHelpers();
      if (!ARState.pov.currentQuaternion) {
        ARState.pov.currentQuaternion = new window.THREE.Quaternion();
      }

      ARState.pov.isAnchored = true;
      // 1. Save reference anchor quaternion
      ARState.pov.anchorQuaternion = ARState.pov.currentQuaternion.clone();

      // 2. Compute anchor forward direction vector in world space
      ARState.pov.anchorWorldVector = _WORLD_FORWARD.clone().applyQuaternion(ARState.pov.anchorQuaternion);

      // 3. Save anchor yaw and pitch for HUD display & diagnostics
      ARState.pov.anchorYaw = ARState.pov.currentYaw;
      ARState.pov.anchorPitch = ARState.pov.currentPitch;
      ARState.pov.anchorAlpha = ARState.pov.rawAlpha;
      ARState.pov.anchorBeta = ARState.pov.rawBeta;

      setSystemMode(SYSTEM_MODES.POV_LOCKED);

      if (DOM.povBtnAnchor) {
        DOM.povBtnAnchor.classList.add('is-locked');
        if (DOM.povAnchorIcon) DOM.povAnchorIcon.textContent = 'refresh';
        if (DOM.povAnchorText) DOM.povAnchorText.textContent = 'Alih / Letak Semula';
      }
      if (DOM.povValStatus) {
        DOM.povValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
        DOM.povValStatus.style.color = '#10b981';
      }
      if (DOM.povNotaValStatus) {
        DOM.povNotaValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
        DOM.povNotaValStatus.style.color = '#10b981';
      }
      if (DOM.povKuizValStatus) {
        DOM.povKuizValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
        DOM.povKuizValStatus.style.color = '#10b981';
      }
      if (DOM.povSelbotValStatus) {
        DOM.povSelbotValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
        DOM.povSelbotValStatus.style.color = '#10b981';
      }
      if (DOM.povStatusBanner) {
        if (DOM.povBannerIcon) DOM.povBannerIcon.textContent = 'check_circle';
        if (DOM.povBannerText) DOM.povBannerText.textContent = 'Orientasi dikunci! Pusingkan peranti ke kiri/kanan/atas/bawah untuk menguji Pandangan 360°.';
      }
      if (DOM.povNotaStatusBanner) {
        if (DOM.povNotaBannerIcon) DOM.povNotaBannerIcon.textContent = 'check_circle';
        if (DOM.povNotaBannerText) DOM.povNotaBannerText.textContent = 'Orientasi dikunci! Pusingkan peranti ke kiri/kanan/atas/bawah untuk menguji Pandangan 360°.';
      }
      if (DOM.povKuizStatusBanner) {
        if (DOM.povKuizBannerIcon) DOM.povKuizBannerIcon.textContent = 'check_circle';
        if (DOM.povKuizBannerText) DOM.povKuizBannerText.textContent = 'Orientasi dikunci! Pusingkan peranti ke kiri/kanan/atas/bawah untuk menguji Pandangan 360°.';
      }
      if (DOM.povSelbotStatusBanner) {
        if (DOM.povSelbotBannerIcon) DOM.povSelbotBannerIcon.textContent = 'check_circle';
        if (DOM.povSelbotBannerText) DOM.povSelbotBannerText.textContent = 'Orientasi dikunci! Pusingkan peranti ke kiri/kanan/atas/bawah untuk menguji Pandangan 360°.';
      }

      showToast('🎯 Kunci Pandangan berjaya dikunci pada arah pilihan. POV berjaya dikunci pada arah pilihan.');
    } else {
      // Re-anchor (brings back to POV_SETUP so user can re-aim)
      bringPOVPanelToCenter();
    }
  }

  function recalibratePOV() {
    if (ARState.systemMode !== SYSTEM_MODES.POV_SETUP && ARState.systemMode !== SYSTEM_MODES.POV_LOCKED) return;
    initThreeHelpers();
    if (!ARState.pov.currentQuaternion) return;

    ARState.pov.anchorQuaternion = ARState.pov.currentQuaternion.clone();
    ARState.pov.anchorWorldVector = _WORLD_FORWARD.clone().applyQuaternion(ARState.pov.anchorQuaternion);
    ARState.pov.anchorYaw = ARState.pov.currentYaw;
    ARState.pov.anchorPitch = ARState.pov.currentPitch;
    ARState.pov.anchorAlpha = ARState.pov.rawAlpha;
    ARState.pov.anchorBeta = ARState.pov.rawBeta;
    ARState.pov.deltaYaw = 0;
    ARState.pov.deltaPitch = 0;

    // Fasa 4F.1: Also recalibrate active panel in SpatialPanelManager
    if (typeof SpatialPanelManager !== 'undefined') {
      const activeMod = ARState.activeModule || 'video';
      const p = SpatialPanelManager.getPanel(activeMod);
      if (p && p.placementMode === 'POV_LOCKED') {
        p.referenceQuaternion = ARState.pov.anchorQuaternion.clone();
        p.anchorWorldVector = ARState.pov.anchorWorldVector.clone();
        p.anchorYaw = ARState.pov.anchorYaw;
        p.anchorPitch = ARState.pov.anchorPitch;
      }
    }

    if (DOM.povValStatus) {
      DOM.povValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
    }
    if (DOM.povNotaValStatus) {
      DOM.povNotaValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
    }
    if (DOM.povKuizValStatus) {
      DOM.povKuizValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
    }
    if (DOM.povSelbotValStatus) {
      DOM.povSelbotValStatus.textContent = `Terkunci (${Math.round(ARState.pov.anchorYaw)}°)`;
    }
    showToast('🧭 Orientasi rujukan dikalibrasi semula ke arah semasa!');
  }

/* PHASE_210_SPATIAL_RESIZE_START */
  const ARSpatialResize = (() => {
    const MIN_SCALE = 0.5;
    const MAX_SCALE = 3.0;
    const MIN_W = 240;
    const MAX_W = 2200;
    const MIN_H = 260;
    const MAX_H = 2400;
    const BASE_DIMS = {
      video: { width: 480, height: 500 },
      nota: { width: 480, height: 560 }
    };

    let _lastGlobalBarSig = '';
    let _initialized = false;

    function getCardEl(panelId) {
      if (panelId === 'video') return DOM.povCard || document.getElementById('pov-card-container');
      if (panelId === 'nota') return DOM.povNotaCard || document.getElementById('pov-nota-card-container');
      return null;
    }

    function getAnchorEl(panelId) {
      if (panelId === 'video') return DOM.povPanelVideo || document.getElementById('pov-panel-video');
      if (panelId === 'nota') return DOM.povPanelNota || document.getElementById('pov-panel-nota');
      return null;
    }

    function ensureState(panelId) {
      if (typeof SpatialPanelManager === 'undefined') return null;
      const p = SpatialPanelManager.getPanel(panelId);
      if (!p) return null;
      if (!p.spatial) {
        const base = BASE_DIMS[panelId] || { width: 480, height: 540 };
        p.spatial = {
          sizeMode: 'medium',
          scale: 1.0,
          customWidth: null,
          customHeight: null,
          baseWidth: base.width,
          baseHeight: base.height,
          isExpanded: false
        };
      }
      return p.spatial;
    }

    function getToolbarEls(panelId) {
      const prefix = panelId === 'nota' ? 'pov-nota' : 'pov';
      return {
        s: document.getElementById(`${prefix}-size-s`),
        m: document.getElementById(`${prefix}-size-m`),
        l: document.getElementById(`${prefix}-size-l`),
        free: document.getElementById(`${prefix}-size-free`),
        immersive: document.getElementById(`${prefix}-size-immersive`),
        scaleWrap: document.getElementById(`${prefix}-spatial-scale-wrap`),
        scaleReadout: document.getElementById(`${prefix}-scale-readout`),
        btnReset: document.getElementById(`${prefix}-btn-reset-size`),
        btnCenter: document.getElementById(`${prefix}-btn-center-panel`)
      };
    }

    function syncToolbarUI(panelId) {
      const st = ensureState(panelId);
      if (!st) return;
      const els = getToolbarEls(panelId);
      const map = {
        small: els.s,
        medium: els.m,
        large: els.l,
        free: els.free,
        immersive: els.immersive
      };
      Object.entries(map).forEach(([k, btn]) => {
        if (!btn) return;
        btn.classList.toggle('is-active', st.sizeMode === k);
      });

      if (els.scaleWrap) {
        const showScale = st.sizeMode === 'immersive' || st.sizeMode === 'free' || st.isExpanded;
        els.scaleWrap.classList.toggle('hidden', !showScale);
        els.scaleWrap.querySelectorAll('.btn-scale-chip').forEach((chip) => {
          const sc = parseFloat(chip.getAttribute('data-scale') || '1');
          chip.classList.toggle('is-active', Math.abs(st.scale - sc) < 0.08);
        });
      }
      if (els.scaleReadout) {
        els.scaleReadout.textContent = `${Math.round(st.scale * 100)}%`;
      }
    }

    function applyPreset(panelId, size) {
      const st = ensureState(panelId);
      const card = getCardEl(panelId);
      if (!st || !card) return;
      st.sizeMode = size;
      st.scale = 1.0;
      st.customWidth = null;
      st.customHeight = null;
      st.isExpanded = false;

      card.classList.remove('is-spatial-expanded', 'is-custom-resized');
      card.style.removeProperty('--ar-spatial-w');
      card.style.removeProperty('--ar-spatial-h');
      card.style.width = '';
      card.style.height = '';
      card.style.maxWidth = '';
      card.style.maxHeight = '';
      card.setAttribute('data-spatial-mode', size);
      card.setAttribute('data-spatial-scale', '1.00');

      syncToolbarUI(panelId);
      syncGlobalBar(true);
    }

    function setFreeMode(panelId) {
      const st = ensureState(panelId);
      const card = getCardEl(panelId);
      if (!st || !card) return;
      const rect = card.getBoundingClientRect();
      st.sizeMode = 'free';
      st.isExpanded = true;
      st.customWidth = Math.max(MIN_W, Math.round(rect.width || st.baseWidth));
      st.customHeight = Math.max(MIN_H, Math.round(rect.height || st.baseHeight));
      st.scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, +(st.customWidth / st.baseWidth).toFixed(2)));

      card.classList.add('is-spatial-expanded', 'is-custom-resized');
      card.style.setProperty('--ar-spatial-w', `${st.customWidth}px`);
      card.style.setProperty('--ar-spatial-h', `${st.customHeight}px`);
      card.style.width = `${st.customWidth}px`;
      card.style.height = `${st.customHeight}px`;
      card.style.maxWidth = 'none';
      card.style.maxHeight = 'none';
      card.setAttribute('data-spatial-mode', 'free');
      card.setAttribute('data-spatial-scale', st.scale.toFixed(2));

      syncToolbarUI(panelId);
      syncGlobalBar(true);
      showToast('✋ Saiz Bebas aktif — tarik bucu atau sisi panel untuk membesarkan panel.');
    }

    function setImmersiveScale(panelId, targetScale = 1.5) {
      const st = ensureState(panelId);
      const card = getCardEl(panelId);
      if (!st || !card) return;
      const clampedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Number(targetScale) || 1.5));
      st.sizeMode = 'immersive';
      st.scale = +clampedScale.toFixed(2);
      st.isExpanded = clampedScale > 1.01;
      st.customWidth = Math.max(MIN_W, Math.min(MAX_W, Math.round(st.baseWidth * st.scale)));
      st.customHeight = Math.max(MIN_H, Math.min(MAX_H, Math.round(st.baseHeight * st.scale)));

      card.classList.add('is-spatial-expanded', 'is-custom-resized');
      card.style.setProperty('--ar-spatial-w', `${st.customWidth}px`);
      card.style.setProperty('--ar-spatial-h', `${st.customHeight}px`);
      card.style.width = `${st.customWidth}px`;
      card.style.height = `${st.customHeight}px`;
      card.style.maxWidth = 'none';
      card.style.maxHeight = 'none';
      card.setAttribute('data-spatial-mode', 'immersive');
      card.setAttribute('data-spatial-scale', st.scale.toFixed(2));

      syncToolbarUI(panelId);
      syncGlobalBar(true);
      if (typeof renderSinglePOVFrame === 'function' && ARState.pov.active) {
        renderSinglePOVFrame();
      }
      showToast(`🎬 Mod Imersif (${Math.round(st.scale * 100)}%): Gerakkan peranti untuk meneroka bahagian panel.`);
    }

    function applyCustomDimensions(panelId, widthPx, heightPx) {
      const st = ensureState(panelId);
      const card = getCardEl(panelId);
      if (!st || !card) return;
      const w = Math.max(MIN_W, Math.min(MAX_W, Math.round(widthPx)));
      const h = Math.max(MIN_H, Math.min(MAX_H, Math.round(heightPx)));
      const sc = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.max(w / st.baseWidth, h / st.baseHeight)));

      st.sizeMode = sc > 1.25 ? 'immersive' : 'free';
      st.customWidth = w;
      st.customHeight = h;
      st.scale = +sc.toFixed(2);
      st.isExpanded = true;

      card.classList.add('is-spatial-expanded', 'is-custom-resized');
      card.style.setProperty('--ar-spatial-w', `${w}px`);
      card.style.setProperty('--ar-spatial-h', `${h}px`);
      card.style.width = `${w}px`;
      card.style.height = `${h}px`;
      card.style.maxWidth = 'none';
      card.style.maxHeight = 'none';
      card.setAttribute('data-spatial-mode', st.sizeMode);
      card.setAttribute('data-spatial-scale', st.scale.toFixed(2));

      syncToolbarUI(panelId);
      syncGlobalBar(true);
    }

    function resetSize(panelId) {
      if (typeof setPOVPanelSize === 'function') {
        setPOVPanelSize('medium', panelId);
      } else {
        applyPreset(panelId, 'medium');
      }
      if (typeof renderSinglePOVFrame === 'function' && ARState.pov.active) {
        renderSinglePOVFrame();
      }
      showToast('↺ Saiz panel ditetapkan semula ke saiz normal (100%).');
    }

    function recenterPanel(panelId) {
      if (typeof SpatialPanelManager === 'undefined') return;
      const p = SpatialPanelManager.getPanel(panelId);
      const anchorEl = getAnchorEl(panelId);
      if (!p) return;

      p.dragOffset = { x: 0, y: 0 };
      if (p.placementMode === 'POV_LOCKED') {
        initThreeHelpers();
        if (ARState.pov.currentQuaternion && _WORLD_FORWARD) {
          p.referenceQuaternion = ARState.pov.currentQuaternion.clone();
          p.anchorWorldVector = _WORLD_FORWARD.clone().applyQuaternion(p.referenceQuaternion).normalize();
          p.anchorYaw = Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0;
          p.anchorPitch = Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0;
        }
        if (typeof renderSinglePOVFrame === 'function') renderSinglePOVFrame();
      } else if (anchorEl) {
        const safeBounds = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(anchorEl) : null;
        const centerY = safeBounds && Number.isFinite(safeBounds.safeCenterY) ? `${Math.round(safeBounds.safeCenterY)}px` : '54%';
        anchorEl.style.left = '50%';
        anchorEl.style.top = centerY;
        anchorEl.style.transform = 'translate(-50%, -50%)';
      }
      syncGlobalBar(true);
      showToast('🎯 Panel dipusatkan semula ke arah pandangan semasa.');
    }

    function bindHandle(handleEl, panelId, axis) {
      if (!handleEl || handleEl.dataset.phase210Bound === '1') return;
      handleEl.dataset.phase210Bound = '1';

      handleEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const card = getCardEl(panelId);
        if (!card) return;

        if (handleEl.setPointerCapture) {
          try { handleEl.setPointerCapture(e.pointerId); } catch (_) {}
        }

        ARState.isResizing = true;
        card.classList.add('is-spatial-resizing', 'is-spatial-expanded', 'is-custom-resized');

        const startX = e.clientX;
        const startY = e.clientY;
        const rect = card.getBoundingClientRect();
        const startW = Math.max(MIN_W, rect.width || BASE_DIMS[panelId].width);
        const startH = Math.max(MIN_H, rect.height || BASE_DIMS[panelId].height);
        const aspect = startW / Math.max(1, startH);
        let rafPending = false;
        let pendingW = startW;
        let pendingH = startH;

        const commitFrame = () => {
          rafPending = false;
          applyCustomDimensions(panelId, pendingW, pendingH);
        };

        const onMove = (ev) => {
          if (!ARState.isResizing) return;
          ev.preventDefault();
          const dX = ev.clientX - startX;
          const dY = ev.clientY - startY;

          if (axis === 'y') {
            pendingW = startW;
            pendingH = startH + dY * 2;
          } else if (axis === 'top') {
            pendingW = startW;
            pendingH = startH - dY * 2;
          } else if (axis === 'x') {
            pendingW = startW + dX * 2;
            pendingH = startH;
          } else if (axis === 'left') {
            pendingW = startW - dX * 2;
            pendingH = startH;
          } else {
            // Corner proportional resize
            const scaleDelta = Math.abs(dX) >= Math.abs(dY)
              ? (startW + dX * 2) / startW
              : (startH + dY * 2) / startH;
            const clampedFactor = Math.max(0.45, Math.min(3.5, scaleDelta));
            pendingW = startW * clampedFactor;
            pendingH = startH * clampedFactor;
          }

          if (!rafPending) {
            rafPending = true;
            requestAnimationFrame(commitFrame);
          }
        };

        const onEnd = () => {
          ARState.isResizing = false;
          card.classList.remove('is-spatial-resizing');
          if (handleEl.releasePointerCapture) {
            try { handleEl.releasePointerCapture(e.pointerId); } catch (_) {}
          }
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onEnd);
          window.removeEventListener('pointercancel', onEnd);
          if (typeof renderSinglePOVFrame === 'function' && ARState.pov.active) {
            renderSinglePOVFrame();
          }
        };

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onEnd);
        window.addEventListener('pointercancel', onEnd);
      });
    }

    function getActiveSpatialTarget() {
      if (typeof SpatialPanelManager === 'undefined') return null;
      const candidates = ['nota', 'video'].filter((id) => {
        const p = SpatialPanelManager.getPanel(id);
        return p && p.isVisible;
      });
      if (candidates.length === 0) return null;
      if (candidates.includes(ARState.activeModule)) return ARState.activeModule;
      const expanded = candidates.find((id) => {
        const p = SpatialPanelManager.getPanel(id);
        return p && (p.spatial?.isExpanded || p.isOffscreen);
      });
      return expanded || candidates[0];
    }

    function syncGlobalBar(force = false) {
      const bar = document.getElementById('ar-spatial-global-bar');
      if (!bar || typeof SpatialPanelManager === 'undefined') return;

      const targetId = getActiveSpatialTarget();
      const p = targetId ? SpatialPanelManager.getPanel(targetId) : null;
      const shouldShow = Boolean(
        p && p.isVisible && (
          (p.spatial && p.spatial.isExpanded) ||
          (p.placementMode === 'POV_LOCKED' && p.isOffscreen)
        )
      );

      const scalePct = p && p.spatial ? Math.round(p.spatial.scale * 100) : 100;
      const sig = `${shouldShow}|${targetId}|${scalePct}|${p?.isOffscreen ? 1 : 0}`;
      if (!force && sig === _lastGlobalBarSig) return;
      _lastGlobalBarSig = sig;

      bar.classList.toggle('hidden', !shouldShow);
      if (!shouldShow) return;

      bar.setAttribute('data-active-panel', targetId);
      const labelEl = document.getElementById('spatial-global-active-label');
      if (labelEl) {
        const name = targetId === 'nota' ? 'Nota' : 'Video';
        const suffix = p.isOffscreen ? ' • Luar Paparan' : '';
        labelEl.textContent = `${name} • ${scalePct}%${suffix}`;
      }
    }

    function init() {
      if (_initialized) return;
      _initialized = true;

      ['video', 'nota'].forEach((panelId) => {
        const els = getToolbarEls(panelId);
        if (els.free) els.free.addEventListener('click', () => setFreeMode(panelId));
        if (els.immersive) els.immersive.addEventListener('click', () => {
          const st = ensureState(panelId);
          const nextScale = (st && st.sizeMode === 'immersive' && st.scale >= 1.45) ? st.scale : 1.5;
          setImmersiveScale(panelId, nextScale);
        });
        if (els.btnReset) els.btnReset.addEventListener('click', () => resetSize(panelId));
        if (els.btnCenter) els.btnCenter.addEventListener('click', () => recenterPanel(panelId));

        if (els.scaleWrap) {
          els.scaleWrap.querySelectorAll('.btn-scale-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
              const sc = parseFloat(chip.getAttribute('data-scale') || '1.5');
              setImmersiveScale(panelId, sc);
            });
          });
        }

        const prefix = panelId === 'nota' ? 'pov-nota' : 'pov';
        bindHandle(document.getElementById(`${prefix}-resize-top`), panelId, 'top');
        bindHandle(document.getElementById(`${prefix}-resize-left`), panelId, 'left');
        bindHandle(document.getElementById(`${prefix}-resize-bottom`), panelId, 'y');
        bindHandle(document.getElementById(`${prefix}-resize-right`), panelId, 'x');
        bindHandle(document.getElementById(`${prefix}-corner-resize-handle`), panelId, 'xy');
      });

      const gReset = document.getElementById('spatial-global-reset-size');
      const gRecenter = document.getElementById('spatial-global-recenter');
      const gExit = document.getElementById('spatial-global-exit-pov');
      if (gReset) gReset.addEventListener('click', () => {
        const t = getActiveSpatialTarget();
        if (t) resetSize(t);
      });
      if (gRecenter) gRecenter.addEventListener('click', () => {
        const t = getActiveSpatialTarget();
        if (t) recenterPanel(t);
      });
      if (gExit) gExit.addEventListener('click', () => {
        const t = getActiveSpatialTarget();
        if (t && typeof SpatialPanelManager !== 'undefined') {
          resetSize(t);
          SpatialPanelManager.exitPanelPOV(t);
        }
      });
    }

    return {
      init,
      ensureState,
      applyPreset,
      setFreeMode,
      setImmersiveScale,
      applyCustomDimensions,
      resetSize,
      recenterPanel,
      syncToolbarUI,
      syncGlobalBar,
      getState: (panelId) => ensureState(panelId)
    };
  })();

  if (typeof window !== 'undefined') {
    window.ARSpatialResize = ARSpatialResize;
  }
/* PHASE_210_SPATIAL_RESIZE_END */

  function setPOVPanelSize(size, targetPanel = null) {
    if (!['small', 'medium', 'large'].includes(size)) return;
    ARState.pov.size = size;

    if (!targetPanel || targetPanel === 'video') {
      if (DOM.povCard) {
        DOM.povCard.classList.remove('size-small', 'size-medium', 'size-large');
        DOM.povCard.classList.add(`size-${size}`);
      }
      [DOM.povSizeS, DOM.povSizeM, DOM.povSizeL].forEach(btn => {
        if (!btn) return;
        if (btn.getAttribute('data-size') === size) {
          btn.classList.add('is-active');
        } else {
          btn.classList.remove('is-active');
        }
      });
      if (typeof SpatialPanelManager !== 'undefined') SpatialPanelManager.setPanelSize('video', size);
      if (typeof ARSpatialResize !== 'undefined') ARSpatialResize.applyPreset('video', size);
    }

    if (!targetPanel || targetPanel === 'nota') {
      if (DOM.povNotaCard) {
        DOM.povNotaCard.classList.remove('size-small', 'size-medium', 'size-large');
        DOM.povNotaCard.classList.add(`size-${size}`);
      }
      [DOM.povNotaSizeS, DOM.povNotaSizeM, DOM.povNotaSizeL].forEach(btn => {
        if (!btn) return;
        if (btn.getAttribute('data-size') === size) {
          btn.classList.add('is-active');
        } else {
          btn.classList.remove('is-active');
        }
      });
      if (typeof SpatialPanelManager !== 'undefined') SpatialPanelManager.setPanelSize('nota', size);
      if (typeof ARSpatialResize !== 'undefined') ARSpatialResize.applyPreset('nota', size);
    }

    if (!targetPanel || targetPanel === 'kuiz') {
      if (DOM.povKuizCard) {
        DOM.povKuizCard.classList.remove('size-small', 'size-medium', 'size-large');
        DOM.povKuizCard.classList.add(`size-${size}`);
      }
      [DOM.povKuizSizeS, DOM.povKuizSizeM, DOM.povKuizSizeL].forEach(btn => {
        if (!btn) return;
        if (btn.getAttribute('data-size') === size) {
          btn.classList.add('is-active');
        } else {
          btn.classList.remove('is-active');
        }
      });
      if (typeof SpatialPanelManager !== 'undefined') SpatialPanelManager.setPanelSize('kuiz', size);
    }

    if (!targetPanel || targetPanel === 'selbot') {
      if (DOM.povSelbotCard) {
        DOM.povSelbotCard.classList.remove('size-small', 'size-medium', 'size-large');
        DOM.povSelbotCard.classList.add(`size-${size}`);
      }
      [DOM.povSelbotSizeS, DOM.povSelbotSizeM, DOM.povSelbotSizeL].forEach(btn => {
        if (!btn) return;
        if (btn.getAttribute('data-size') === size) {
          btn.classList.add('is-active');
        } else {
          btn.classList.remove('is-active');
        }
      });
      if (typeof SpatialPanelManager !== 'undefined') SpatialPanelManager.setPanelSize('selbot', size);
    }

    const labels = { small: 'Kecil (S)', medium: 'Sederhana (M)', large: 'Besar (L)' };
    showToast(`📐 Saiz POV: ${labels[size]}`);
  }

  function renderSinglePOVFrame() {
    if (!ARState.pov.active) return;

    initThreeHelpers();
    updateSmoothedQuaternion();
    updatePOVHeadingFromQuaternion();

      const curYaw = Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw : 0;
      const curPitch = Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch : 0;

      // Update telemetry numbers (Video, Nota, Kuiz, and SelBot views)
      if (DOM.povValYaw) DOM.povValYaw.textContent = `${curYaw.toFixed(1)}°`;
      if (DOM.povValPitch) DOM.povValPitch.textContent = `${curPitch.toFixed(1)}°`;
      if (DOM.povNotaValYaw) DOM.povNotaValYaw.textContent = `${curYaw.toFixed(1)}°`;
      if (DOM.povNotaValPitch) DOM.povNotaValPitch.textContent = `${curPitch.toFixed(1)}°`;
      if (DOM.povKuizValYaw) DOM.povKuizValYaw.textContent = `${curYaw.toFixed(1)}°`;
      if (DOM.povKuizValPitch) DOM.povKuizValPitch.textContent = `${curPitch.toFixed(1)}°`;
      if (DOM.povSelbotValYaw) DOM.povSelbotValYaw.textContent = `${curYaw.toFixed(1)}°`;
      if (DOM.povSelbotValPitch) DOM.povSelbotValPitch.textContent = `${curPitch.toFixed(1)}°`;

      // Rotate compass needle if present
      if (DOM.povNeedle) {
        DOM.povNeedle.style.transform = `rotate(${360 - curYaw}deg)`;
      }

      const screenW = window.innerWidth;
      const screenH = window.innerHeight;

      // Camera horizontal FOV ~65 degrees
      const fovHRad = (65 * Math.PI) / 180;
      const tanHalfFovH = Math.tan(fovHRad / 2);
      const aspect = screenW / screenH;
      const tanHalfFovV = tanHalfFovH / aspect;

      const panelsToRender = (typeof SpatialPanelManager !== 'undefined')
        ? SpatialPanelManager.getAllPanels()
        : [{ id: 'video', isVisible: true, placementMode: ARState.systemMode, element: DOM.povAnchor, anchorWorldVector: ARState.pov.anchorWorldVector }];

      let anyPanelLocked = false;
      let offscreenPanelForPointer = null;

      panelsToRender.forEach((p) => {
        if (isCellQuestModuleId(p.id)) {
          if (p.placementMode === 'POV_LOCKED') anyPanelLocked = true;
          return;
        }
        const el = p.element || (typeof document !== 'undefined' ? document.getElementById(p.elementId) : null);
        if (!p.isVisible) {
          if (el) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
          }
          return;
        }
        if (!el) return;

        // Effective placement mode: if p has specific placementMode use it, otherwise fall back to ARState.systemMode
        const mode = p.placementMode || ARState.systemMode;

        if (mode === 'POV_SETUP' || mode === 'POV_LOCK_WAITING') {
          if (p.id !== 'cellquest') {
            if (!el.classList.contains('is-centered')) {
              el.classList.add('is-centered');
            }
            const safeBounds = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(el) : null;
            const centerY = safeBounds && Number.isFinite(safeBounds.safeCenterY) ? `${Math.round(safeBounds.safeCenterY)}px` : '54%';
            el.style.left = '50%';
            el.style.top = centerY;
            el.style.transform = 'translate(-50%, -50%)';
          }
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.style.pointerEvents = 'auto';
        } else if (mode === 'POV_LOCKED') {
          anyPanelLocked = true;
          el.classList.remove('is-centered');

          const anchorVec = p.anchorWorldVector || ARState.pov.anchorWorldVector;
          if (anchorVec && ARState.pov.currentQuaternion) {
            const qCamInv = ARState.pov.currentQuaternion.clone().invert();
            const vCam = anchorVec.clone().applyQuaternion(qCamInv);

            const deltaYaw = Math.atan2(vCam.x, -vCam.z) * RAD2DEG;
            const deltaPitch = Math.atan2(vCam.y, -vCam.z) * RAD2DEG;
            p.deltaYaw = deltaYaw;
            p.deltaPitch = deltaPitch;

            if (p.id === 'video' || ARState.activeModule === p.id) {
              ARState.pov.deltaYaw = deltaYaw;
              ARState.pov.deltaPitch = deltaPitch;
            }

            const isExpandedSpatial = Boolean(p.spatial && p.spatial.isExpanded);
            const cardEl = p.id === 'nota' ? DOM.povNotaCard : (p.id === 'video' ? DOM.povCard : null);
            const halfW = (isExpandedSpatial && cardEl) ? Math.max(240, cardEl.offsetWidth / 2) : 220;
            const halfH = (isExpandedSpatial && cardEl) ? Math.max(240, cardEl.offsetHeight / 2) : 240;

            // Fasa 4E-B.2.4 + Phase 2.10: Front plane threshold prevents singularity near 90 deg
            const isInFront = vCam.z < (isExpandedSpatial ? -0.15 : -0.05);
            let projX, projY, isOffscreen;

            const safeBoundsLock = typeof getSafeAreaBounds === 'function' ? getSafeAreaBounds(el) : null;
            const baseCenterY = (safeBoundsLock && Number.isFinite(safeBoundsLock.safeCenterY)) ? safeBoundsLock.safeCenterY : (screenH / 2);
            if (!isInFront) {
              const dirX = vCam.x >= 0 ? 1 : -1;
              const dirY = vCam.y >= 0 ? 1 : -1;
              projX = (screenW / 2) + dirX * (screenW * 0.7);
              projY = (screenH / 2) - dirY * (screenH * 0.7);
            } else {
              const ndcLimit = isExpandedSpatial ? 3.2 : 2.5;
              const rawNdcX = vCam.x / (-vCam.z * tanHalfFovH);
              const rawNdcY = vCam.y / (-vCam.z * tanHalfFovV);
              const ndcX = Math.max(-ndcLimit, Math.min(ndcLimit, rawNdcX));
              const ndcY = Math.max(-ndcLimit, Math.min(ndcLimit, rawNdcY));
              projX = (screenW / 2) + (ndcX * (screenW / 2)) + (p.dragOffset?.x || 0);
              projY = baseCenterY - (ndcY * (screenH / 2)) + (p.dragOffset?.y || 0);
            }

            if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER && typeof window.ARS_POV_STABILIZER.evaluatePanelVisibility === 'function') {
              const visRes = window.ARS_POV_STABILIZER.evaluatePanelVisibility({
                id: p.id, isInFront, vCamZ: vCam.z, deltaYaw, deltaPitch, projX, projY, screenW, screenH, halfW, halfH, isExpandedSpatial
              });
              isOffscreen = visRes.isOffscreen;
            } else if (!isInFront) {
              isOffscreen = true;
            } else if (isExpandedSpatial) {
              const leftEdge = projX - halfW;
              const rightEdge = projX + halfW;
              const topEdge = projY - halfH;
              const bottomEdge = projY + halfH;
              isOffscreen = (rightEdge < -40 || leftEdge > screenW + 40 ||
                             bottomEdge < -40 || topEdge > screenH + 40 ||
                             Math.abs(deltaYaw) > 78 || Math.abs(deltaPitch) > 72);
            } else {
              isOffscreen = (projX < -120 || projX > screenW + 120 ||
                             projY < -120 || projY > screenH + 120 ||
                             Math.abs(deltaYaw) > 38 || Math.abs(deltaPitch) > 38);
            }

            if (isOffscreen) {
              el.style.opacity = '0';
              el.style.visibility = 'hidden';
              el.style.pointerEvents = 'none';
            } else {
              el.style.opacity = '1';
              el.style.visibility = 'visible';
              el.style.pointerEvents = 'auto';
            }

            // Dynamic clamp bounds allow enlarged panels to pan across off-screen regions smoothly
            const clampPadX = isExpandedSpatial ? Math.max(250, halfW + 180) : 250;
            const clampPadY = isExpandedSpatial ? Math.max(250, halfH + 180) : 250;
            const safeX = Math.max(-clampPadX, Math.min(screenW + clampPadX, Number.isFinite(projX) ? projX : screenW / 2));
            const safeY = Math.max(-clampPadY, Math.min(screenH + clampPadY, Number.isFinite(projY) ? projY : screenH / 2));

            if (p.id !== 'cellquest') {
              el.style.left = `${safeX}px`;
              el.style.top = `${safeY}px`;
              el.style.transform = 'translate(-50%, -50%)';
            }

            p.isOffscreen = isOffscreen;
            p.projX = safeX;
            p.projY = safeY;

            if (isOffscreen && (!offscreenPanelForPointer || p.isActive || ARState.activeModule === p.id)) {
              offscreenPanelForPointer = { panel: p, vCam, deltaYaw, deltaPitch, isInFront };
            }
          }
        }
      });

      if (typeof ARSpatialResize !== 'undefined') {
        ARSpatialResize.syncGlobalBar(false);
      }

      if (!anyPanelLocked) {
        if (window.ARSELNEL_DIRECTION_POINTER) window.ARSELNEL_DIRECTION_POINTER.report('panel', null);
        if (DOM.diagPanelVis) DOM.diagPanelVis.textContent = 'TENGAH';
      } else {
        if (DOM.diagPanelVis) {
          DOM.diagPanelVis.textContent = offscreenPanelForPointer ? 'LUAR FOV' : 'DALAM FOV';
        }
        const anyCellDragging = typeof CellQuestARController !== 'undefined' && ((CellQuestARController.cells.animal && CellQuestARController.cells.animal.isDragging) || (CellQuestARController.cells.plant && CellQuestARController.cells.plant.isDragging));
        if (!anyCellDragging && offscreenPanelForPointer && window.ARSELNEL_DIRECTION_POINTER) {
          const { panel, deltaYaw, deltaPitch, vCam, isInFront } = offscreenPanelForPointer;
          window.ARSELNEL_DIRECTION_POINTER.report('panel', {
            targetId: 'panel:' + (panel && panel.id ? panel.id : 'locked'),
            noun: 'Panel',
            deltaYaw,
            deltaPitch,
            vCamX: vCam ? vCam.x : 0,
            isInFront,
            effOffscreen: true
          });
        } else if (window.ARSELNEL_DIRECTION_POINTER) {
          window.ARSELNEL_DIRECTION_POINTER.report('panel', null);
        }
      }

      // Sync 3D CellQuest POV-locked models ONLY if MindAR animation loop is not actively ticking (avoids duplicate work)
      if (typeof CellQuestARController !== 'undefined' && CellQuestARController.isActive) {
        const mindarStale = !CellQuestARController._lastMindarTick || (performance.now() - CellQuestARController._lastMindarTick) > 60;
        if (mindarStale) {
          const hasLockedCell =
            (CellQuestARController.cells.animal && CellQuestARController.cells.animal.spatialMode === 'POV_LOCKED') ||
            (CellQuestARController.cells.plant && CellQuestARController.cells.plant.spatialMode === 'POV_LOCKED');
          if (hasLockedCell) {
            CellQuestARController.update(performance.now());
          }
        }
      }

      // Phase 4.2.12: Report frame telemetry & check prolonged sensor stall
      if (typeof window !== 'undefined' && window.ARS_POV_STABILIZER && typeof window.ARS_POV_STABILIZER.onRenderFrame === 'function') {
        const anyCellLocked = typeof CellQuestARController !== 'undefined' && CellQuestARController.cells && (
          (CellQuestARController.cells.animal && CellQuestARController.cells.animal.spatialMode === 'POV_LOCKED') ||
          (CellQuestARController.cells.plant && CellQuestARController.cells.plant.spatialMode === 'POV_LOCKED')
        );
        window.ARS_POV_STABILIZER.onRenderFrame({
          yaw: curYaw,
          pitch: curPitch,
          roll: Number.isFinite(ARState.pov.currentRoll) ? ARState.pov.currentRoll : 0,
          anchorYaw: Number.isFinite(ARState.pov.anchorYaw) ? ARState.pov.anchorYaw : 0,
          anchorPitch: Number.isFinite(ARState.pov.anchorPitch) ? ARState.pov.anchorPitch : 0,
          deltaYaw: Number.isFinite(ARState.pov.deltaYaw) ? ARState.pov.deltaYaw : 0,
          deltaPitch: Number.isFinite(ARState.pov.deltaPitch) ? ARState.pov.deltaPitch : 0,
          anyLocked: anyPanelLocked || anyCellLocked,
          isSimulated: Boolean(ARState.pov.isSimulated)
        });
      }

      // Update diagnostics drawer if open
      if (DOM.diagnosticsDrawer && !DOM.diagnosticsDrawer.classList.contains('hidden')) {
        updateDiagnosticsData();
      }
  }

  function startPOVRenderLoop() {
    if (ARState.pov.rafId) {
      cancelAnimationFrame(ARState.pov.rafId);
    }

    const render = () => {
      renderSinglePOVFrame();
      ARState.pov.rafId = requestAnimationFrame(render);
    };

    ARState.pov.rafId = requestAnimationFrame(render);
  }

  /**
   * Helper function to apply simulated 2-axis angles (Yaw & Pitch)
   */
  function applySimAngles(yawDeg, pitchDeg) {
    initThreeHelpers();
    const yaw = parseFloat(yawDeg) || 0;
    const pitch = parseFloat(pitchDeg) || 0;

    ARState.pov.simYaw = yaw;
    ARState.pov.simPitch = pitch;

    if (DOM.povSimAngleBadge) {
      DOM.povSimAngleBadge.textContent = `${Math.round(yaw)}° / ${Math.round(pitch)}°`;
    }
    if (DOM.povSimSlider) {
      DOM.povSimSlider.value = yaw;
    }
    if (DOM.povSimPitchSlider) {
      DOM.povSimPitchSlider.value = pitch;
    }

    const yawRad = yaw * DEG2RAD;
    const pitchRad = pitch * DEG2RAD;

    // Simulated 2-axis rotation: Yaw about world UP, Pitch about camera right (X)
    const qYaw = new window.THREE.Quaternion().setFromAxisAngle(_WORLD_UP, -yawRad);
    const qPitch = new window.THREE.Quaternion().setFromAxisAngle(new window.THREE.Vector3(1, 0, 0), pitchRad);
    const q = qYaw.clone().multiply(qPitch);

    ARState.pov.targetQuaternion = q;
    if (!ARState.pov.currentQuaternion) {
      ARState.pov.currentQuaternion = q.clone();
    } else {
      ARState.pov.currentQuaternion.copy(q);
    }
    ARState.pov.hasSensor = true;
    ARState.pov.isSimulated = true;
    updatePOVHeadingFromQuaternion();
    updateDiagnosticsData();
    renderSinglePOVFrame();
  }

  function setupPOVDesktopSimulator() {
    if (!DOM.povSimSlider && !DOM.povSimPitchSlider) return;

    // Yaw Slider listener
    if (DOM.povSimSlider) {
      DOM.povSimSlider.addEventListener('input', (e) => {
        applySimAngles(e.target.value, ARState.pov.simPitch || 0);
      });
    }

    // Pitch Slider listener
    if (DOM.povSimPitchSlider) {
      DOM.povSimPitchSlider.addEventListener('input', (e) => {
        applySimAngles(ARState.pov.simYaw || 0, e.target.value);
      });
    }

    // Yaw buttons
    if (DOM.povSimLeft) {
      DOM.povSimLeft.addEventListener('click', () => {
        const cur = (parseFloat(DOM.povSimSlider.value) || 0) - 45;
        applySimAngles(Math.max(-180, cur), ARState.pov.simPitch || 0);
      });
    }

    if (DOM.povSimCenter) {
      DOM.povSimCenter.addEventListener('click', () => {
        applySimAngles(0, ARState.pov.simPitch || 0);
      });
    }

    if (DOM.povSimRight) {
      DOM.povSimRight.addEventListener('click', () => {
        const cur = (parseFloat(DOM.povSimSlider.value) || 0) + 45;
        applySimAngles(Math.min(180, cur), ARState.pov.simPitch || 0);
      });
    }

    // Pitch buttons
    if (DOM.povSimDown) {
      DOM.povSimDown.addEventListener('click', () => {
        const cur = (parseFloat(ARState.pov.simPitch) || 0) - 30;
        applySimAngles(ARState.pov.simYaw || 0, Math.max(-80, cur));
      });
    }

    if (DOM.povSimPitchCenter) {
      DOM.povSimPitchCenter.addEventListener('click', () => {
        applySimAngles(ARState.pov.simYaw || 0, 0);
      });
    }

    if (DOM.povSimUp) {
      DOM.povSimUp.addEventListener('click', () => {
        const cur = (parseFloat(ARState.pov.simPitch) || 0) + 30;
        applySimAngles(ARState.pov.simYaw || 0, Math.min(80, cur));
      });
    }

    if (DOM.btnToggleSimCollapse) {
      DOM.btnToggleSimCollapse.addEventListener('click', () => {
        if (!DOM.povSimController) return;
        DOM.povSimController.classList.toggle('is-collapsed');
        const isCollapsed = DOM.povSimController.classList.contains('is-collapsed');
        if (DOM.simCollapseIcon) {
          DOM.simCollapseIcon.textContent = isCollapsed ? 'keyboard_arrow_left' : 'keyboard_arrow_down';
        }
      });
    }
  }

  /**
   * Sensor Diagnostics Drawer Controller
   */
  let diagIntervalId = null;
  function toggleDiagnosticsDrawer() {
    if (!DOM.diagnosticsDrawer) return;
    DOM.diagnosticsDrawer.classList.toggle('hidden');
    if (!DOM.diagnosticsDrawer.classList.contains('hidden')) {
      updateDiagnosticsData(true);
      if (diagIntervalId) clearInterval(diagIntervalId);
      diagIntervalId = setInterval(() => updateDiagnosticsData(true), 400);
    } else {
      if (diagIntervalId) {
        clearInterval(diagIntervalId);
        diagIntervalId = null;
      }
    }
  }

  function updateDiagnosticsData(force = false) {
    if (!force && (!DOM.diagnosticsDrawer || DOM.diagnosticsDrawer.classList.contains('hidden'))) return;

    const ua = navigator.userAgent || '';
    let dev = 'Komputer (Windows/Mac/Linux)';
    if (/iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) dev = 'iPad (iPadOS)';
    else if (/iPhone/i.test(ua)) dev = 'iPhone (iOS)';
    else if (/Android/i.test(ua)) dev = 'Peranti Android';

    let browser = 'Chrome/Chromium';
    if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Apple Safari';
    else if (/Firefox/i.test(ua)) browser = 'Mozilla Firefox';
    else if (/Edg/i.test(ua)) browser = 'Microsoft Edge';

    const screenAngle = ARState.pov.screenAngle || 0;
    const orientType = (screenAngle === 90 || screenAngle === -90 || screenAngle === 270) ? 'Landskap' : 'Potret';

    if (DOM.diagDevice) DOM.diagDevice.textContent = dev;
    if (DOM.diagBrowser) DOM.diagBrowser.textContent = browser;
    if (DOM.diagScreenOrient) DOM.diagScreenOrient.textContent = `${screenAngle}° (${orientType})`;
    if (DOM.diagPermission) DOM.diagPermission.textContent = ARState.pov.permissionGranted ? 'DIBENARKAN' : (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission ? 'PERLU KEBENARAN' : 'LALAI');
    if (DOM.diagSensorActive) DOM.diagSensorActive.textContent = ARState.pov.hasSensor ? (ARState.pov.isSimulated ? 'SIMULASI' : 'AKTIF') : 'TIDAK AKTIF';
    if (DOM.diagEventCount) DOM.diagEventCount.textContent = `${ARState.pov.eventCount || 0} acara`;

    // Extended diagnostics (Fasa 4B.4 Shared Controller)
    if (DOM.diagModule) DOM.diagModule.textContent = (ARState.activeModule || 'video').toUpperCase();
    if (DOM.diagLastUpdate) DOM.diagLastUpdate.textContent = new Date().toLocaleTimeString();
    if (DOM.diagPanelPos) {
      const px = Math.round(ARState.currentScreenX || (window.innerWidth / 2));
      const py = Math.round(ARState.currentScreenY || (window.innerHeight / 2));
      DOM.diagPanelPos.textContent = `${px}px, ${py}px`;
    }
    if (DOM.diagTransform) {
      const activeEl = (ARState.systemMode === SYSTEM_MODES.POV_SETUP || ARState.systemMode === SYSTEM_MODES.POV_LOCKED)
        ? DOM.povAnchor
        : DOM.floatingAnchor;
      DOM.diagTransform.textContent = activeEl ? (activeEl.style.transform || 'translate(-50%, -50%)') : 'none';
    }

    // Raw readings
    const rA = Number.isFinite(ARState.pov.rawAlpha) ? ARState.pov.rawAlpha.toFixed(1) : '0.0';
    const rB = Number.isFinite(ARState.pov.rawBeta) ? ARState.pov.rawBeta.toFixed(1) : '0.0';
    const rG = Number.isFinite(ARState.pov.rawGamma) ? ARState.pov.rawGamma.toFixed(1) : '0.0';
    if (DOM.diagRawAngles) DOM.diagRawAngles.textContent = `${rA}°, ${rB}°, ${rG}°`;

    // Normalized filtered readings
    const y = Number.isFinite(ARState.pov.currentYaw) ? ARState.pov.currentYaw.toFixed(1) : '0.0';
    const p = Number.isFinite(ARState.pov.currentPitch) ? ARState.pov.currentPitch.toFixed(1) : '0.0';
    const r = Number.isFinite(ARState.pov.currentRoll) ? ARState.pov.currentRoll.toFixed(1) : '0.0';
    if (DOM.diagYaw) DOM.diagYaw.textContent = `${y}°`;
    if (DOM.diagPitch) DOM.diagPitch.textContent = `${p}°`;
    if (DOM.diagRoll) DOM.diagRoll.textContent = `${r}°`;

    // Anchor reference
    if (DOM.diagAnchor) {
      if (typeof CellQuestARController !== 'undefined' && CellQuestARController.spatialMode === 'POV_LOCKED' && CellQuestARController.povAnchorHeading) {
        const aY = Number.isFinite(CellQuestARController.povAnchorHeading.yaw) ? CellQuestARController.povAnchorHeading.yaw.toFixed(1) : '0.0';
        const aP = Number.isFinite(CellQuestARController.povAnchorHeading.pitch) ? CellQuestARController.povAnchorHeading.pitch.toFixed(1) : '0.0';
        DOM.diagAnchor.textContent = `${aY}°, ${aP}° (CellQuest)`;
      } else if (ARState.pov.isAnchored) {
        const aY = Number.isFinite(ARState.pov.anchorYaw) ? ARState.pov.anchorYaw.toFixed(1) : '0.0';
        const aP = Number.isFinite(ARState.pov.anchorPitch) ? ARState.pov.anchorPitch.toFixed(1) : '0.0';
        DOM.diagAnchor.textContent = `${aY}°, ${aP}°`;
      } else {
        DOM.diagAnchor.textContent = 'Belum ditetapkan';
      }
    }

    // Delta angles
    let dY = '0.0';
    let dP = '0.0';
    if (typeof CellQuestARController !== 'undefined' && CellQuestARController.spatialMode === 'POV_LOCKED') {
      dY = Number.isFinite(CellQuestARController.lastDeltaYaw) ? CellQuestARController.lastDeltaYaw.toFixed(1) : '0.0';
      dP = Number.isFinite(CellQuestARController.lastDeltaPitch) ? CellQuestARController.lastDeltaPitch.toFixed(1) : '0.0';
    } else {
      dY = Number.isFinite(ARState.pov.deltaYaw) ? ARState.pov.deltaYaw.toFixed(1) : '0.0';
      dP = Number.isFinite(ARState.pov.deltaPitch) ? ARState.pov.deltaPitch.toFixed(1) : '0.0';
    }
    if (DOM.diagDeltaYaw) DOM.diagDeltaYaw.textContent = `${dY}°`;
    if (DOM.diagDeltaPitch) DOM.diagDeltaPitch.textContent = `${dP}°`;

    if (DOM.diagMode) DOM.diagMode.textContent = ARState.systemMode;
    if (DOM.diagCam) DOM.diagCam.textContent = ARState.cameraActive ? 'AKTIF' : 'DITUTUP';
    if (DOM.diagPanelVis) {
      if (ARState.systemMode === SYSTEM_MODES.POV_SETUP) {
        DOM.diagPanelVis.textContent = 'TENGAH';
      } else if (ARState.systemMode === SYSTEM_MODES.POV_LOCKED) {
        DOM.diagPanelVis.textContent = ARState.pov.isOffscreen ? 'LUAR FOV' : 'DALAM FOV';
      } else {
        DOM.diagPanelVis.textContent = 'SEMAT/MARKER';
      }
    }

    if (typeof SpatialPanelManager !== 'undefined') {
      const pVid = SpatialPanelManager.getPanel('video');
      const pNot = SpatialPanelManager.getPanel('nota');
      if (DOM.diagVideoStatus) {
        if (!pVid || !pVid.isVisible) {
          DOM.diagVideoStatus.textContent = 'TIDAK AKTIF';
        } else {
          DOM.diagVideoStatus.textContent = `${pVid.placementMode} (${Math.round(pVid.anchorYaw || 0)}°)`;
        }
      }
      if (DOM.diagNotaStatus) {
        if (!pNot || !pNot.isVisible) {
          DOM.diagNotaStatus.textContent = 'TIDAK AKTIF';
        } else {
          DOM.diagNotaStatus.textContent = `${pNot.placementMode} (${Math.round(pNot.anchorYaw || 0)}°)`;
        }
      }
    }

    // Fasa 4E-D.1.1: Live Camera & MindAR WebAR Telemetry
    const videoEl = DOM.container ? DOM.container.querySelector('video') : null;
    if (DOM.diagCamStatus) {
      if (!ARState.cameraActive) {
        DOM.diagCamStatus.textContent = 'DITUTUP';
      } else if (videoEl && !videoEl.paused && videoEl.readyState >= 2) {
        DOM.diagCamStatus.textContent = 'BERFUNGSI (AKTIF)';
      } else if (videoEl && videoEl.paused) {
        DOM.diagCamStatus.textContent = 'TERHENTI (JEDA)';
      } else {
        DOM.diagCamStatus.textContent = 'MEMUATKAN...';
      }
    }
    if (DOM.diagVideoDim) {
      if (videoEl && videoEl.videoWidth > 0) {
        DOM.diagVideoDim.textContent = `${videoEl.videoWidth} x ${videoEl.videoHeight}`;
      } else {
        DOM.diagVideoDim.textContent = '0 x 0';
      }
    }
    if (DOM.diagVideoReady) {
      if (videoEl) {
        const readyStates = ['0 (TIADA DATA)', '1 (METADATA SEDIA)', '2 (DATA SEMASA)', '3 (DATA SETERUSNYA)', '4 (DATA MENCUKUPI)'];
        DOM.diagVideoReady.textContent = readyStates[videoEl.readyState] || `${videoEl.readyState}`;
      } else {
        DOM.diagVideoReady.textContent = 'Tiada Elemen Video';
      }
    }
    if (DOM.diagMindarStatus) {
      if (!ARState.mindarThree) {
        DOM.diagMindarStatus.textContent = 'BELUM DIMULAKAN';
      } else if (ARState.isTracking) {
        DOM.diagMindarStatus.textContent = 'PENGESANAN AKTIF';
      } else {
        DOM.diagMindarStatus.textContent = 'MENUNGGU SASARAN';
      }
    }
    if (DOM.diagMarkerMindStatus) {
      DOM.diagMarkerMindStatus.textContent = '6 Sasaran Aktif';
    }
    if (DOM.diagWebglStatus) {
      const gl = ARState.renderer ? ARState.renderer.getContext() : null;
      if (gl) {
        const isLost = typeof gl.isContextLost === 'function' ? gl.isContextLost() : false;
        DOM.diagWebglStatus.textContent = isLost ? 'Konteks Terputus' : 'Normal (WebGL)';
      } else {
        DOM.diagWebglStatus.textContent = 'Tiada Konteks WebGL';
      }
    }
    if (DOM.diagLastError) {
      DOM.diagLastError.textContent = ARState.lastErrorMsg || 'Tiada Ralat';
    }

    // Fasa 4D-C.1 & 4D-D.1: Live CellQuest 3D Telemetry
    if (typeof CellQuestARController !== 'undefined') {
      if (DOM.diagCqGlbStatus) DOM.diagCqGlbStatus.textContent = CellQuestARController.glbLoadStatus || 'Belum Mula';
      if (DOM.diagCqActiveModel) DOM.diagCqActiveModel.textContent = CellQuestARController.activeCellType === 'animal' ? 'Sel Haiwan' : 'Sel Tumbuhan';
      if (DOM.diagCqTrackingState) DOM.diagCqTrackingState.textContent = CellQuestARController.trackingState || 'MENUNGGU';
      if (DOM.diagCqInteractionMode) DOM.diagCqInteractionMode.textContent = `${CellQuestARController.touchMode} (${CellQuestARController.spatialMode})`;
      if (DOM.diagCqPinEnabled) DOM.diagCqPinEnabled.textContent = CellQuestARController.spatialMode === 'SCREEN_PINNED' ? 'YA (Disemat)' : 'TIDAK';
      if (DOM.diagCqSpatialMode) DOM.diagCqSpatialMode.textContent = CellQuestARController.spatialMode;
      if (DOM.diagCqAnchorHeading) {
        const h = CellQuestARController.povAnchorHeading;
        DOM.diagCqAnchorHeading.textContent = (CellQuestARController.spatialMode === 'POV_LOCKED' && h)
          ? `Yaw:${Math.round(h.yaw)}°, Pitch:${Math.round(h.pitch)}°`
          : '-';
      }
      if (DOM.diagCqVCam) {
        if (CellQuestARController.lastVCam) {
          const v = CellQuestARController.lastVCam;
          DOM.diagCqVCam.textContent = `X:${v.x.toFixed(2)}, Y:${v.y.toFixed(2)}, Z:${v.z.toFixed(2)}`;
        } else {
          DOM.diagCqVCam.textContent = '-';
        }
      }
      if (DOM.diagCqDelta) {
        const dy = Number.isFinite(CellQuestARController.lastDeltaYaw) ? CellQuestARController.lastDeltaYaw.toFixed(1) : '0.0';
        const dp = Number.isFinite(CellQuestARController.lastDeltaPitch) ? CellQuestARController.lastDeltaPitch.toFixed(1) : '0.0';
        DOM.diagCqDelta.textContent = `ΔY:${dy}°, ΔP:${dp}°`;
      }
      if (DOM.diagCqCamNearFar && CellQuestARController.camera) {
        DOM.diagCqCamNearFar.textContent = `${CellQuestARController.camera.near} / ${CellQuestARController.camera.far}`;
      }
      if (DOM.diagCqFrustum) {
        DOM.diagCqFrustum.textContent = CellQuestARController.frustumStatus || 'Dalam Skrin';
      }
      if (DOM.diagCqParent && CellQuestARController.rootGroup) {
        DOM.diagCqParent.textContent = CellQuestARController.rootGroup.parent ? (CellQuestARController.rootGroup.parent.name || CellQuestARController.rootGroup.parent.type) : 'TIADA';
      }
      if (DOM.diagCqMeshCount) DOM.diagCqMeshCount.textContent = `${CellQuestARController.interactiveObjects.length} mesh`;
      if (DOM.diagCqPos && CellQuestARController.rootGroup) {
        const p = CellQuestARController.rootGroup.position;
        DOM.diagCqPos.textContent = `X:${p.x.toFixed(2)}, Y:${p.y.toFixed(2)}, Z:${p.z.toFixed(2)}`;
      }
      if (DOM.diagCqScale && CellQuestARController.rootGroup) {
        const s = CellQuestARController.userScale || 1.0;
        DOM.diagCqScale.textContent = `${s.toFixed(2)}x`;
      }
      if (DOM.diagCqPointerEvent) DOM.diagCqPointerEvent.textContent = CellQuestARController.lastPointerEventStr || '-';
      if (DOM.diagCqBounds) {
        DOM.diagCqBounds.textContent = CellQuestARController.currentBoundsStr || '-';
      }
      if (DOM.diagCqRadius) {
        DOM.diagCqRadius.textContent = CellQuestARController.currentRadiusStr || '-';
      }
      if (DOM.diagCqAnchor) {
        const isTargetTracked = (CellQuestARController.trackingState === 'MARKER_TRACKED') && ARState.anchorCellQuest && ARState.anchorCellQuest.group && ARState.anchorCellQuest.group.visible;
        DOM.diagCqAnchor.textContent = isTargetTracked 
          ? 'Terkunci (Sasaran 3)' 
          : (CellQuestARController.spatialMode === 'SCREEN_PINNED' ? 'Semat pada Skrin' : (CellQuestARController.spatialMode === 'POV_LOCKED' ? 'Kunci Pandangan' : 'Hilang'));
      }
      if (DOM.diagCqWebgl) {
        const gl = ARState.renderer ? ARState.renderer.getContext() : null;
        const isLost = gl && typeof gl.isContextLost === 'function' ? gl.isContextLost() : false;
        DOM.diagCqWebgl.textContent = isLost ? 'Konteks Terputus!' : 'Normal (WebGL)';
      }
    }

    // Fasa 4E-B.2.4 Diagnostics: Logging for Viewport, Camera Video, Canvas, and Root
    const isDebugActive = (typeof window !== 'undefined') && (window.__AR_DEBUG_MODE__ || (new URLSearchParams(window.location.search)).get('debug') === '1' || force);
    if (isDebugActive && (!updateDiagnosticsData._lastLogTime || Date.now() - updateDiagnosticsData._lastLogTime > 2500)) {
      updateDiagnosticsData._lastLogTime = Date.now();
      const arContainer = document.getElementById('ar-container');
      const camVideo = arContainer ? arContainer.querySelector('video') : null;
      const camCanvas = arContainer ? arContainer.querySelector('canvas') : null;
      const hudBar = document.getElementById('ar-multi-panel-bar');
      const glCtx = ARState.renderer ? ARState.renderer.getContext() : null;
      const isContextLost = glCtx && typeof glCtx.isContextLost === 'function' ? glCtx.isContextLost() : false;

      console.log('[Fasa 4E-B.2.4 Diag]', {
        viewport: {
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          visualW: window.visualViewport ? window.visualViewport.width : null,
          visualH: window.visualViewport ? window.visualViewport.height : null,
          scrollW: document.documentElement.scrollWidth,
          scrollH: document.documentElement.scrollHeight
        },
        arContainerRect: arContainer ? arContainer.getBoundingClientRect() : null,
        camVideoRect: camVideo ? camVideo.getBoundingClientRect() : null,
        camCanvasRect: camCanvas ? camCanvas.getBoundingClientRect() : null,
        hudRect: hudBar ? hudBar.getBoundingClientRect() : null,
        webglContextStatus: isContextLost ? 'CONTEXT_LOST' : 'ACTIVE_OK',
        activePanelsCount: (typeof SpatialPanelManager !== 'undefined') ? SpatialPanelManager.getActivePanelsCount() : 1
      });
    }
  }

  /**
   * Stepwise Navigation & Exit Confirmation Dialog
   */
  function handleStepwiseBack() {
    const mode = ARState.systemMode;
    if (mode === SYSTEM_MODES.POV_LOCKED) {
      // Step back to POV_SETUP (re-centering panel)
      bringPOVPanelToCenter();
    } else if (mode === SYSTEM_MODES.POV_SETUP) {
      // Step back to SCREEN_PINNED
      exitPOVMode(true);
    } else if (mode === SYSTEM_MODES.SCREEN_PINNED) {
      // Step back to MARKER scanner
      setSystemMode(SYSTEM_MODES.MARKER);
      showToast('Mod Semat Skrin ditutup. Mengimbas kad AR semula.');
    } else {
      // In MARKER scanner, show exit confirmation dialog
      showExitConfirmDialog();
    }
  }

  // PHASE 5.2.8.3: Unified, Hysteresis-Stabilised Direction Pointer Controller
  const DirectionPointerController = (() => {
    const sources = { panel: null, cell: null };
    const state = {
      visible: false, shownAt: 0, dir: '', dirChangedAt: 0,
      lastDomTextAt: 0, lastRoundedDeg: -1, lastText: '',
      smoothYaw: null, smoothPitch: null, lockedTargetId: null, toggleCount: 0
    };
    const wrapDeg180 = (deg) => ((deg + 180) % 360 + 360) % 360 - 180;
    const lerpAngleDeg = (prev, next, alpha) => (prev === null || !Number.isFinite(prev)) ? wrapDeg180(next) : wrapDeg180(prev + wrapDeg180(next - prev) * alpha);
    const isSuppressed = () => {
      if (typeof document === 'undefined' || !document.body) return false;
      const cl = document.body.classList;
      return cl.contains('ars-inspect-active') || cl.contains('ars-modal-active') || cl.contains('ars-lang-open');
    };
    const pickCandidate = () => {
      const p = sources.panel, c = sources.cell;
      const isOff = (cand) => {
        if (!cand) return false;
        const ay = Math.abs(wrapDeg180(cand.deltaYaw || 0));
        const ap = Math.abs(cand.deltaPitch || 0);
        if (state.visible && state.lockedTargetId === cand.targetId) return (!cand.isInFront) || ay > 24 || ap > 20;
        return (!cand.isInFront) || (cand.effOffscreen === true && (ay >= 30 || ap >= 24)) || ay >= 36 || ap >= 28;
      };
      const pOff = isOff(p), cOff = isOff(c);
      if (!pOff && !cOff) return null;
      if (state.lockedTargetId) {
        if (pOff && p.targetId === state.lockedTargetId) return p;
        if (cOff && c.targetId === state.lockedTargetId) return c;
      }
      if (pOff && cOff) return (ARState && (ARState.activeModule === 'sel_haiwan' || ARState.activeModule === 'sel_tumbuhan')) ? c : p;
      return pOff ? p : c;
    };
    const applyHide = (now, force) => {
      if (!state.visible && (!DOM.povOffscreenPointer || DOM.povOffscreenPointer.classList.contains('hidden'))) return;
      if (!force && (now - state.shownAt) < 450) return;
      state.visible = false; state.lockedTargetId = null; state.smoothYaw = null; state.smoothPitch = null; state.toggleCount++;
      if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.add('hidden');
    };
    const evaluate = (nowMs) => {
      const now = typeof nowMs === 'number' ? nowMs : performance.now();
      if (isSuppressed()) { applyHide(now, true); return; }
      const cand = pickCandidate();
      if (!cand) { applyHide(now, false); return; }
      if (state.lockedTargetId !== cand.targetId) {
        state.lockedTargetId = cand.targetId;
        state.smoothYaw = wrapDeg180(cand.deltaYaw || 0);
        state.smoothPitch = cand.deltaPitch || 0;
      } else {
        state.smoothYaw = lerpAngleDeg(state.smoothYaw, cand.deltaYaw || 0, 0.28);
        state.smoothPitch = state.smoothPitch + ((cand.deltaPitch || 0) - state.smoothPitch) * 0.28;
      }
      const ay = Math.abs(state.smoothYaw), ap = Math.abs(state.smoothPitch);
      const isEn = window.ArselnelI18n && window.ArselnelI18n.getLang() === 'en';
      const noun = isEn ? (cand.noun === 'Model' ? 'Model' : 'Panel') : (cand.noun || 'Panel');
      let nextDir = 'at-right', arrow = 'arrow_forward', deg = Math.round(ay);
      if (ap > ay + 6 && cand.isInFront && ap >= 25) {
        deg = Math.round(ap);
        nextDir = state.smoothPitch > 0 ? 'at-top' : 'at-bottom';
        arrow = state.smoothPitch > 0 ? 'arrow_upward' : 'arrow_downward';
      } else if (state.smoothYaw < 0 || (!cand.isInFront && (cand.vCamX || 0) < 0)) {
        nextDir = 'at-left'; arrow = 'arrow_back';
      }
      let effectiveDir = state.dir || nextDir;
      if (nextDir !== effectiveDir && (!state.visible || (now - state.dirChangedAt) >= 250)) {
        effectiveDir = nextDir; state.dirChangedAt = now;
      }
      const labels = isEn
        ? { 'at-left': `${noun} on Left (${deg}°)`, 'at-right': `${noun} on Right (${deg}°)`, 'at-top': `${noun} Above (${deg}°)`, 'at-bottom': `${noun} Below (${deg}°)` }
        : { 'at-left': `${noun} di Kiri (${deg}°)`, 'at-right': `${noun} di Kanan (${deg}°)`, 'at-top': `${noun} di Atas (${deg}°)`, 'at-bottom': `${noun} di Bawah (${deg}°)` };
      const text = labels[effectiveDir] || labels['at-right'];
      if (!state.visible) {
        state.visible = true; state.shownAt = now; state.dirChangedAt = now; state.toggleCount++;
        if (DOM.povOffscreenPointer) DOM.povOffscreenPointer.classList.remove('hidden');
      }
      if (DOM.povOffscreenPointer && state.dir !== effectiveDir) {
        DOM.povOffscreenPointer.classList.remove('at-top', 'at-bottom', 'at-left', 'at-right');
        DOM.povOffscreenPointer.classList.add(effectiveDir);
        if (DOM.povPointerArrow) DOM.povPointerArrow.textContent = arrow;
        state.dir = effectiveDir;
      }
      const degChanged = Math.abs(deg - state.lastRoundedDeg) >= 2 || state.lastText === '';
      if (DOM.povPointerBearing && (now - state.lastDomTextAt >= 90) && (degChanged || state.lastText !== text)) {
        DOM.povPointerBearing.textContent = text;
        state.lastRoundedDeg = deg; state.lastText = text; state.lastDomTextAt = now;
      }
    };
    return {
      report(k, data, nowMs) { sources[k] = data || null; evaluate(nowMs); },
      reset() { sources.panel = null; sources.cell = null; state.toggleCount = 0; applyHide(performance.now(), true); },
      getState() { return { ...state }; }
    };
  })();
  window.ARSELNEL_DIRECTION_POINTER = DirectionPointerController;

  function syncModalActiveClass() {
    if (typeof document === 'undefined' || !document.body) return;
    const anyModalOpen = [
      DOM.jelajah3dModalBackdrop,
      DOM.jelajah3dIntroBackdrop || document.getElementById('jelajah3d-marker-intro-backdrop'),
      DOM.exitModalBackdrop
    ].some((el) => el && !el.classList.contains('hidden'));
    document.body.classList.toggle('ars-modal-active', anyModalOpen);
    if (anyModalOpen) DirectionPointerController.report('panel', null);
  }

  function showExitConfirmDialog() {
    if (DOM.exitModalBackdrop) {
      DOM.exitModalBackdrop.classList.remove('hidden');
      syncModalActiveClass();
    }
  }

  function hideExitConfirmDialog() {
    if (DOM.exitModalBackdrop) {
      DOM.exitModalBackdrop.classList.add('hidden');
      syncModalActiveClass();
    }
  }

  /**
   * Fasa 4E-E.1: Jelajah 3D — Makmal Eksplorasi 3D Integration Lifecycle
   */
  const JELAJAH_3D_ROUTE = '/cellquest/adventure.html?mode=3d&from=kotak';

  function openJelajah3DIntroPanel() {
    const backdrop = DOM.jelajah3dIntroBackdrop || document.getElementById('jelajah3d-marker-intro-backdrop');
    if (backdrop) {
      if (!backdrop.classList.contains('hidden')) return true;
      backdrop.classList.remove('hidden');
    }
    ARState.jelajah3dIntroOpen = true;
    syncModalActiveClass();
    return true;
  }

  function closeJelajah3DIntroPanel(applyCooldown = true) {
    const backdrop = DOM.jelajah3dIntroBackdrop || document.getElementById('jelajah3d-marker-intro-backdrop');
    if (backdrop) {
      backdrop.classList.add('hidden');
    }
    ARState.jelajah3dIntroOpen = false;
    if (applyCooldown) {
      if (!ARState.markerCooldown) ARState.markerCooldown = {};
      ARState.markerCooldown.jelajah3d = Date.now() + 2500;
    }
    syncModalActiveClass();
    return true;
  }

  function startJelajah3DFromIntroPanel() {
    closeJelajah3DIntroPanel(false);
    return launchJelajah3D(false);
  }

  function showJelajah3DConfirmDialog() {
    if (!DOM.jelajah3dModalBackdrop) return;
    if (!DOM.jelajah3dModalBackdrop.classList.contains('hidden')) return;
    DOM.jelajah3dModalBackdrop.classList.remove('hidden');
    syncModalActiveClass();
  }

  function hideJelajah3DConfirmDialog() {
    if (DOM.jelajah3dModalBackdrop) {
      DOM.jelajah3dModalBackdrop.classList.add('hidden');
    }
    if (!ARState.markerCooldown) ARState.markerCooldown = {};
    ARState.markerCooldown.jelajah3d = Date.now() + 2500;
    syncModalActiveClass();
  }

  function confirmLaunchJelajah3D() {
    hideJelajah3DConfirmDialog();

    // 1. Save return metadata in sessionStorage
    try {
      sessionStorage.setItem('arselnel_return_to_kotak', 'true');
      sessionStorage.setItem('arselnel_kotak_last_module', ARState.activeModule || 'video');
      sessionStorage.setItem('arselnel_kotak_return_url', '/kotak_arselnel/code.html');
    } catch (e) {
      console.warn('[KotakAR] Gagal menyimpan status sessionStorage:', e);
    }

    // 2. Cleanly stop active video, embedded game, or CellQuest 3D session
    try {
      pauseVideo();
    } catch (e) {}
    if (ARState.activeGame) {
      try {
        closeEmbeddedGame();
      } catch (e) {}
    }
    if (typeof CellQuestARController !== 'undefined' && CellQuestARController.isActive) {
      try {
        destroyCellQuestSession();
      } catch (e) {}
    }

    // 3. Remove orientation/gyroscope listeners & cancel POV animation frame
    try {
      cleanupPOVListeners();
      if (ARState.pov && ARState.pov.rafId) {
        cancelAnimationFrame(ARState.pov.rafId);
        ARState.pov.rafId = null;
      }
    } catch (e) {}

    // 4. Stop MindAR, camera MediaStreamTracks, and Three.js animation loop
    cleanupSession();

    // 5. Navigate to canonical Jelajah 3D or AR Orientasi Dunia game route
    const targetRoute = ARState.pendingExternalRoute || JELAJAH_3D_ROUTE;
    ARState.pendingExternalRoute = null;
    window.location.href = targetRoute;
  }

  function launchJelajah3D(forceImmediate = false) {
    ARState.pendingExternalRoute = JELAJAH_3D_ROUTE;
    const modalTitle = document.getElementById('jelajah3d-modal-title');
    const modalDesc = document.getElementById('jelajah3d-modal-desc');
    if (modalTitle) modalTitle.textContent = 'Buka Makmal Sel (3D)?';
    if (modalDesc) modalDesc.textContent = 'Kamera AR dan overlay aktif semasa akan ditutup sebentar supaya Makmal Eksplorasi 3D berjalan lancar. Anda boleh kembali ke Kotak ARSELNEL pada bila-bila masa.';
    if (DOM.btnJelajah3dConfirm) DOM.btnJelajah3dConfirm.textContent = 'Mula Jelajah 3D';

    const hasActiveOverlays = !!(ARState.activePanels && ARState.activePanels.size > 0);
    if (!forceImmediate && hasActiveOverlays && DOM.jelajah3dModalBackdrop) {
      showJelajah3DConfirmDialog();
      return false;
    }
    confirmLaunchJelajah3D();
    return true;
  }

  // Phase 2.8: AR Orientasi Dunia / CellQuest Adventure removed; Makmal Sel (/cellquest/code.html) is the retained 3D lab.

  /**
   * Fasa 4D-B: CellQuest 3D Placeholder Choice Handler
   */
  function handleCellChoice(cellType) {
    const typeLabel = cellType === 'animal' ? 'Sel Haiwan' : 'Sel Tumbuhan';
    const icon = cellType === 'animal' ? '🐾' : '🌿';
    const msg = `${icon} ${typeLabel}: Model 3D akan diaktifkan dalam Fasa 4D-C.`;
    showToast(msg, 3000);
    if (DOM.cellquestStatusNoticeText) DOM.cellquestStatusNoticeText.textContent = msg;
    if (DOM.povCellquestStatusNoticeText) DOM.povCellquestStatusNoticeText.textContent = msg;
  }

  /**
   * Event Listeners Setup
   */
  function initListeners() {
    // Stepwise Back Navigation
    if (DOM.btnBackDashboard) {
      DOM.btnBackDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        handleStepwiseBack();
      });
    }

    // Always-available Global Camera Toggle in Top HUD
    if (DOM.btnGlobalToggleCam) {
      DOM.btnGlobalToggleCam.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleCameraPower();
      });
    }

    // Developer-only Diagnostics Access (Ctrl+Shift+D or ?debug=1 / ?diag=1)
    if (DOM.btnCloseDiagnostics) {
      DOM.btnCloseDiagnostics.addEventListener('click', toggleDiagnosticsDrawer);
    }
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        toggleDiagnosticsDrawer();
      }
    });
    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('debug') === '1' || urlParams.get('diag') === '1') {
        if (DOM.diagnosticsDrawer) DOM.diagnosticsDrawer.classList.remove('hidden');
      }
    } catch (e) {}

    // Exit Confirmation Dialog Actions
    if (DOM.btnExitCancel) {
      DOM.btnExitCancel.addEventListener('click', hideExitConfirmDialog);
    }
    if (DOM.btnExitConfirm) {
      DOM.btnExitConfirm.addEventListener('click', () => {
        cleanupSession();
        window.location.href = '../halaman_utama/code.html';
      });
    }

    // Fasa 4E-E.1: Jelajah 3D Confirmation Modal Actions (dipicu melalui Kad AR Target 5)
    if (DOM.btnJelajah3dCancel) {
      DOM.btnJelajah3dCancel.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        hideJelajah3DConfirmDialog();
      });
    }
    if (DOM.btnJelajah3dConfirm) {
      DOM.btnJelajah3dConfirm.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        confirmLaunchJelajah3D();
      });
    }

    // Direct tap/click to focus locked spatial panels
    ['pov-panel-video', 'pov-panel-nota'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('pointerdown', (e) => {
          if (e.target && (e.target.closest('button') || e.target.closest('input') || e.target.closest('a'))) {
            return;
          }
          const mod = id === 'pov-panel-video' ? 'video' : 'nota';
          if (ARState.activeModule !== mod) {
            focusPanel(mod);
          }
        }, { passive: true });
      }
    });

    // Fasa 4E-B.2.1: Multi-Panel Toolbar listeners (+ Tambah Imbasan Baharu)
    if (DOM.btnAddScan) {
      DOM.btnAddScan.addEventListener('click', (e) => {
        e.stopPropagation();
        startAddPanelScan();
      });
    }
    if (DOM.btnCancelScan) {
      DOM.btnCancelScan.addEventListener('click', (e) => {
        e.stopPropagation();
        cancelAddPanelScan();
      });
    }

    // Fixed Floating Recovery Bar Controls
    if (DOM.povRecCenter) {
      DOM.povRecCenter.addEventListener('click', bringPOVPanelToCenter);
    }
    if (DOM.povRecRecalibrate) {
      DOM.povRecRecalibrate.addEventListener('click', recalibratePOV);
    }
    if (DOM.povRecCam) {
      DOM.povRecCam.addEventListener('click', toggleCameraPower);
    }
    if (DOM.povRecBackPinned) {
      DOM.povRecBackPinned.addEventListener('click', () => exitPOVMode(true));
    }
    if (DOM.povRecClose) {
      DOM.povRecClose.addEventListener('click', () => exitPOVMode(false));
    }

    // Change Video button
    if (DOM.btnChangeVideo) {
      DOM.btnChangeVideo.addEventListener('click', () => {
        if (ARState.activeModule === 'selbot') {
          if (typeof SelBotARController !== 'undefined') {
            SelBotARController.toggleHistoryPanel();
          }
          return;
        }
        returnToSelectionList();
      });
    }

    // Close Panel button
    if (DOM.btnClosePanel) {
      DOM.btnClosePanel.addEventListener('click', (e) => {
        e.stopPropagation();
        closePanel();
      });
    }

    // Place Video button (Fasa 3 Screen-Pinned Mode)
    if (DOM.btnPlaceVideo) {
      DOM.btnPlaceVideo.addEventListener('click', (e) => {
        e.stopPropagation();
        placeVideoOnScreen();
      });
    }

    // Fasa 3C & 4B.4: Gyroscope POV Lock Buttons with Synchronous iOS Permission Request
    const handleStartPOVUserGesture = async (e, mod) => {
      if (e && e.stopPropagation) e.stopPropagation();
      const targetMod = mod || ARState.activeModule || 'video';
      // On iOS 13+ Safari, requestPermission MUST be called synchronously in direct response to user gesture
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const perm = await DeviceOrientationEvent.requestPermission();
          if (perm === 'granted') {
            ARState.pov.permissionGranted = true;
          }
        } catch (err) {
          console.warn('[KotakAR-POV] Izin sensor ditolak atau ralat:', err);
        }
      }
      if (typeof SpatialPanelManager !== 'undefined') {
        if (targetMod === 'video' || targetMod === 'nota') {
          SpatialPanelManager.lockPanelImmediate(targetMod);
        } else {
          SpatialPanelManager.enterPanelPOVSetup(targetMod);
        }
      } else {
        startPOVMode();
      }
    };

    if (DOM.btnStartPOV) {
      DOM.btnStartPOV.addEventListener('click', (e) => handleStartPOVUserGesture(e, ARState.activeModule || 'video'));
    }
    if (DOM.btnAnchorPOV) {
      DOM.btnAnchorPOV.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const targetMod = ARState.activeModule || 'video';
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.lockPanelPOV(targetMod);
        } else {
          anchorPOVAtCurrentHeading();
        }
      });
    }
    if (DOM.btnCancelPOV) {
      DOM.btnCancelPOV.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const targetMod = ARState.activeModule || 'video';
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.cancelPanelPOV(targetMod);
        } else {
          exitPOVMode(false);
        }
      });
    }
    if (DOM.btnExitPOV) {
      DOM.btnExitPOV.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const targetMod = ARState.activeModule || 'video';
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.exitPanelPOV(targetMod);
        } else {
          exitPOVMode(false);
        }
      });
    }

    if (DOM.btnSwitchToPOV) {
      DOM.btnSwitchToPOV.addEventListener('click', (e) => handleStartPOVUserGesture(e, ARState.activeModule || 'video'));
    }

    // Fasa 4B.4: Guidance Banner Action Buttons (Retry Sensor)
    const handleRetrySensorClick = async (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const perm = await DeviceOrientationEvent.requestPermission();
          if (perm === 'granted') {
            ARState.pov.permissionGranted = true;
            showToast('✅ Sensor orientasi dibenarkan!');
          }
        } catch (_) {}
      }
      setupPOVSensorListeners();
      showToast('🔄 Mengimbas semula sensor orientasi...');
    };

    if (DOM.povBtnRetrySensor) {
      DOM.povBtnRetrySensor.addEventListener('click', handleRetrySensorClick);
    }
    if (DOM.povNotaBtnRetrySensor) {
      DOM.povNotaBtnRetrySensor.addEventListener('click', handleRetrySensorClick);
    }
    if (DOM.povKuizBtnRetrySensor) {
      DOM.povKuizBtnRetrySensor.addEventListener('click', handleRetrySensorClick);
    }
    if (DOM.povSelbotBtnRetrySensor) {
      DOM.povSelbotBtnRetrySensor.addEventListener('click', handleRetrySensorClick);
    }

    // POV Multi-Panel Video Controls
    if (DOM.povBtnStartPOV) {
      DOM.povBtnStartPOV.addEventListener('click', (e) => handleStartPOVUserGesture(e, 'video'));
    }
    if (DOM.povBtnAnchor) {
      DOM.povBtnAnchor.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          const pVid = SpatialPanelManager.getPanel('video');
          if (pVid && pVid.placementMode === 'POV_LOCKED') {
            SpatialPanelManager.startPanelReposition('video');
          } else {
            SpatialPanelManager.lockPanelPOV('video');
          }
        } else {
          anchorPOVAtCurrentHeading();
        }
      });
    }
    if (DOM.povBtnCancel) {
      DOM.povBtnCancel.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.cancelPanelPOV('video');
        } else {
          exitPOVMode(false);
        }
      });
    }
    if (DOM.povBtnExitPOV) {
      DOM.povBtnExitPOV.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.exitPanelPOV('video');
        } else {
          exitPOVMode(false);
        }
      });
    }
    if (DOM.povBtnChangeVideo) {
      DOM.povBtnChangeVideo.addEventListener('click', () => {
        if (ARState.activeModule === 'kuiz') {
          if (!DOM.povKuizSelectionView) return;
          DOM.povKuizSelectionView.classList.remove('hidden');
          if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
          if (DOM.povKuizResultView) DOM.povKuizResultView.classList.add('hidden');
          renderPOV5GamesCatalog();
          if (DOM.povScrollableBody) DOM.povScrollableBody.scrollTop = 0;
          showToast('Pilih permainan sains ARSELNEL.');
        } else if (ARState.activeModule === 'nota') {
          if (!DOM.povNotaSelectionView) return;
          const isHidden = DOM.povNotaSelectionView.classList.contains('hidden');
          if (isHidden) {
            DOM.povNotaSelectionView.classList.remove('hidden');
            if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
            renderPOVNoteCardsList();
            showToast('Pilih nota baharu daripada senarai.');
          } else {
            DOM.povNotaSelectionView.classList.add('hidden');
            if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
          }
        } else {
          if (!DOM.povVideoSelectionView) return;
          const isHidden = DOM.povVideoSelectionView.classList.contains('hidden');
          if (isHidden) {
            DOM.povVideoSelectionView.classList.remove('hidden');
            if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
            renderPOVVideoCardsList();
            showToast('Pilih video baharu daripada senarai.');
          } else {
            DOM.povVideoSelectionView.classList.add('hidden');
            if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
          }
        }
      });
    }

    // Fasa 4C: Kuiz Tab Buttons & Runner Listeners (Standard & POV)
    if (DOM.tabKuizObjective) DOM.tabKuizObjective.addEventListener('click', () => switchQuizTab('objective'));
    if (DOM.tabKuizGames) DOM.tabKuizGames.addEventListener('click', () => switchQuizTab('games'));
    if (DOM.povTabKuizObjective) DOM.povTabKuizObjective.addEventListener('click', () => switchQuizTab('objective'));
    if (DOM.povTabKuizGames) DOM.povTabKuizGames.addEventListener('click', () => switchQuizTab('games'));

    if (DOM.btnKuizNext) DOM.btnKuizNext.addEventListener('click', nextQuizQuestion);
    if (DOM.povBtnKuizNext) DOM.povBtnKuizNext.addEventListener('click', nextQuizQuestion);

    if (DOM.btnResultRetry) DOM.btnResultRetry.addEventListener('click', retryActiveQuiz);
    if (DOM.povBtnResultRetry) DOM.povBtnResultRetry.addEventListener('click', retryActiveQuiz);
    if (DOM.btnResultChoose) DOM.btnResultChoose.addEventListener('click', returnToSelectionList);
    if (DOM.povBtnResultChoose) DOM.povBtnResultChoose.addEventListener('click', returnToSelectionList);

    // Fasa 4B: Nota Pagination Controls (Standard & POV)
    if (DOM.btnNotaPrev) DOM.btnNotaPrev.addEventListener('click', prevNotePage);
    if (DOM.btnNotaNext) DOM.btnNotaNext.addEventListener('click', nextNotePage);
    if (DOM.povBtnNotaPrev) DOM.povBtnNotaPrev.addEventListener('click', prevNotePage);
    if (DOM.povBtnNotaNext) DOM.povBtnNotaNext.addEventListener('click', nextNotePage);

    // Fasa 4B: Nota Zoom Controls (Standard & POV)
    if (DOM.btnNotaZoomIn) DOM.btnNotaZoomIn.addEventListener('click', zoomInNote);
    if (DOM.btnNotaZoomOut) DOM.btnNotaZoomOut.addEventListener('click', zoomOutNote);
    if (DOM.btnNotaZoomReset) DOM.btnNotaZoomReset.addEventListener('click', resetZoomNote);

    if (DOM.povBtnNotaZoomIn) DOM.povBtnNotaZoomIn.addEventListener('click', zoomInNote);
    if (DOM.povBtnNotaZoomOut) DOM.povBtnNotaZoomOut.addEventListener('click', zoomOutNote);
    if (DOM.povBtnNotaZoomReset) DOM.povBtnNotaZoomReset.addEventListener('click', resetZoomNote);
    if (DOM.povBtnRecalibrate) {
      DOM.povBtnRecalibrate.addEventListener('click', () => {
        recalibratePOV();
      });
    }
    if (DOM.povBtnBackPinned) {
      DOM.povBtnBackPinned.addEventListener('click', () => {
        if (typeof SpatialPanelManager !== 'undefined') {
          SpatialPanelManager.togglePinMode('video');
        } else {
          exitPOVMode(true);
        }
      });
    }
    if (DOM.povBtnClose) {
      DOM.povBtnClose.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        destroyVideoSession();
      });
    }
    if (DOM.povBtnToggleCam) {
      DOM.povBtnToggleCam.addEventListener('click', () => {
        toggleCameraPower();
      });
    }

    // POV Size Preset buttons
    if (DOM.povSizeS) {
      DOM.povSizeS.addEventListener('click', () => setPOVPanelSize('small'));
    }
    if (DOM.povSizeM) {
      DOM.povSizeM.addEventListener('click', () => setPOVPanelSize('medium'));
    }
    if (DOM.povSizeL) {
      DOM.povSizeL.addEventListener('click', () => setPOVPanelSize('large'));
    }

    // Setup desktop gyro angle simulator
    setupPOVDesktopSimulator();

    // Lock Position button (Fasa 3 Lock & Re-position)
    if (DOM.btnLockVideo) {
      DOM.btnLockVideo.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleLockPosition();
      });
    }

    // Drag Lock Badge on Drag Handle Bar (tap to toggle lock)
    if (DOM.dragLockBadge) {
      DOM.dragLockBadge.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleLockPosition();
      });
    }

    // Battery-saver Camera Toggle button (Fasa 3)
    if (DOM.btnToggleCam) {
      DOM.btnToggleCam.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCameraPower();
      });
    }

    // Size Preset buttons S, M, L (Fasa 3)
    if (DOM.btnSizeS) {
      DOM.btnSizeS.addEventListener('click', (e) => {
        e.stopPropagation();
        setPanelSize('small');
      });
    }
    if (DOM.btnSizeM) {
      DOM.btnSizeM.addEventListener('click', (e) => {
        e.stopPropagation();
        setPanelSize('medium');
      });
    }
    if (DOM.btnSizeL) {
      DOM.btnSizeL.addEventListener('click', (e) => {
        e.stopPropagation();
        setPanelSize('large');
      });
    }

    // Fasa 4C.3: Embedded AR Game View & Focus Mode Listeners
    if (DOM.btnCloseEmbeddedGame) {
      DOM.btnCloseEmbeddedGame.addEventListener('click', (e) => {
        e.stopPropagation();
        closeEmbeddedGame();
      });
    }
    if (DOM.povBtnCloseEmbeddedGame) {
      DOM.povBtnCloseEmbeddedGame.addEventListener('click', (e) => {
        e.stopPropagation();
        closeEmbeddedGame();
      });
    }
    if (DOM.btnToggleGameFocus) {
      DOM.btnToggleGameFocus.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleGameFocusMode();
      });
    }
    if (DOM.povBtnToggleGameFocus) {
      DOM.povBtnToggleGameFocus.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleGameFocusMode();
      });
    }

    // Fasa 4D-B: CellQuest 3D Placeholder Choice Listeners
    if (DOM.btnChoiceAnimal) {
      DOM.btnChoiceAnimal.addEventListener('click', (e) => {
        e.stopPropagation();
        handleCellChoice('animal');
      });
    }
    if (DOM.btnChoicePlant) {
      DOM.btnChoicePlant.addEventListener('click', (e) => {
        e.stopPropagation();
        handleCellChoice('plant');
      });
    }
    if (DOM.povBtnChoiceAnimal) {
      DOM.povBtnChoiceAnimal.addEventListener('click', (e) => {
        e.stopPropagation();
        handleCellChoice('animal');
      });
    }
    if (DOM.povBtnChoicePlant) {
      DOM.povBtnChoicePlant.addEventListener('click', (e) => {
        e.stopPropagation();
        handleCellChoice('plant');
      });
    }

    // Fasa 4D-C & 4E-C.3A: Direct AR CellQuest 3D Overlay Listeners
    if (DOM.cqHudBtnBack) {
      DOM.cqHudBtnBack.addEventListener('click', (e) => {
        e.stopPropagation();
        destroyCellQuestSession();
      });
    }

    if (DOM.cqBtnAnimal) {
      DOM.cqBtnAnimal.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.loadModel('animal');
        }
      });
    }

    if (DOM.cqBtnPlant) {
      DOM.cqBtnPlant.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.loadModel('plant');
        }
      });
    }

    // Fasa HOTFIX 1.0: Mod Perbandingan Dwi-Sel (Compare Mode)
    if (DOM.cqBtnCompare) {
      DOM.cqBtnCompare.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.loadModel('compare');
        }
      });
    }

    if (DOM.cqSelectAnimal) {
      DOM.cqSelectAnimal.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.setSelectedCell('animal');
        }
      });
    }

    if (DOM.cqSelectPlant) {
      DOM.cqSelectPlant.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.setSelectedCell('plant');
        }
      });
    }

    // Fasa HOTFIX 1.0: Label Organel Sains KSSM
    if (DOM.cqBtnLabels) {
      DOM.cqBtnLabels.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.toggleLabels();
        }
      });
    }

    // Fasa HOTFIX 1.0: Modal Dialog Persamaan & Perbezaan
    if (DOM.cqBtnDiffModal) {
      DOM.cqBtnDiffModal.addEventListener('click', (e) => {
        e.stopPropagation();
        if (DOM.cqCompareModal) DOM.cqCompareModal.classList.remove('hidden');
      });
    }

    if (DOM.cqBtnCloseCompare) {
      DOM.cqBtnCloseCompare.addEventListener('click', (e) => {
        e.stopPropagation();
        if (DOM.cqCompareModal) DOM.cqCompareModal.classList.add('hidden');
      });
    }

    if (DOM.cqBtnDoneCompare) {
      DOM.cqBtnDoneCompare.addEventListener('click', (e) => {
        e.stopPropagation();
        if (DOM.cqCompareModal) DOM.cqCompareModal.classList.add('hidden');
      });
    }

    if (DOM.cqCompareModal) {
      DOM.cqCompareModal.addEventListener('click', (e) => {
        if (e.target === DOM.cqCompareModal) {
          DOM.cqCompareModal.classList.add('hidden');
        }
      });
    }

    if (DOM.cqTabDiff) {
      DOM.cqTabDiff.addEventListener('click', (e) => {
        e.stopPropagation();
        DOM.cqTabDiff.classList.add('is-active');
        if (DOM.cqTabSim) DOM.cqTabSim.classList.remove('is-active');
        if (DOM.cqViewDiff) DOM.cqViewDiff.classList.remove('hidden');
        if (DOM.cqViewSim) DOM.cqViewSim.classList.add('hidden');
      });
    }

    if (DOM.cqTabSim) {
      DOM.cqTabSim.addEventListener('click', (e) => {
        e.stopPropagation();
        DOM.cqTabSim.classList.add('is-active');
        if (DOM.cqTabDiff) DOM.cqTabDiff.classList.remove('is-active');
        if (DOM.cqViewSim) DOM.cqViewSim.classList.remove('hidden');
        if (DOM.cqViewDiff) DOM.cqViewDiff.classList.add('hidden');
      });
    }

    if (DOM.cqBtnRotate) {
      DOM.cqBtnRotate.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.toggleRotate();
        }
      });
    }

    // Revised Phase 2.5: Alih Arah (Device Orientation-Based Placement) Listener
    if (DOM.cqBtnDrag) {
      DOM.cqBtnDrag.addEventListener('click', (e) => {
        e.stopPropagation();
        // Synchronous iOS Safari user-gesture gyroscope permission request
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try {
            DeviceOrientationEvent.requestPermission().then((state) => {
              if (state === 'granted') {
                ARState.pov.permissionGranted = true;
                ARState.pov.listenersAttached = false;
                setupPOVSensorListeners();
                if (typeof CellQuestARController !== 'undefined') {
                  CellQuestARController.updatePOVBannerSensorStatus();
                }
              }
            }).catch((err) => {
              console.warn('[CellQuestAR] DeviceOrientation permission error:', err);
            });
          } catch (err) {}
        }
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.toggleOrientationPlacement();
        }
      });
    }

    // Fasa 4D-D: Semat Model (Screen Pinned) Listener
    if (DOM.cqBtnPin) {
      DOM.cqBtnPin.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.togglePin();
        }
      });
    }

    // Fasa 4D-D: Kunci POV 3DoF Listener
    if (DOM.cqBtnPOV) {
      DOM.cqBtnPOV.addEventListener('click', (e) => {
        e.stopPropagation();
        // 🛡️ CRITICAL iOS Safari: Synchronous user gesture permission request
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try {
            DeviceOrientationEvent.requestPermission().then((state) => {
              if (state === 'granted') {
                ARState.pov.permissionGranted = true;
                ARState.pov.listenersAttached = false;
                setupPOVSensorListeners();
                if (typeof CellQuestARController !== 'undefined') {
                  CellQuestARController.updatePOVBannerSensorStatus();
                }
              }
            }).catch((err) => {
              console.warn('[CellQuestAR] DeviceOrientation permission error:', err);
            });
          } catch (err) {}
        }
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.togglePOVMode();
        }
      });
    }

    if (DOM.cqBtnZoomIn) {
      DOM.cqBtnZoomIn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.adjustZoom(1.18);
        }
      });
    }

    if (DOM.cqBtnZoomOut) {
      DOM.cqBtnZoomOut.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.adjustZoom(0.82);
        }
      });
    }

    if (DOM.cqBtnReset) {
      DOM.cqBtnReset.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.resetView();
        }
      });
    }

    // Fasa 4D-D: Bawa Model ke Tengah Listener
    if (DOM.cqBtnRecenter) {
      DOM.cqBtnRecenter.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.recenterModel();
        }
      });
    }

    if (DOM.cqSwitchPlant) {
      DOM.cqSwitchPlant.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof focusPanel === 'function') {
          focusPanel('cellquest-plant');
        } else if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.setFocusedCell('plant');
        }
      });
    }

    if (DOM.cqSwitchAnimal) {
      DOM.cqSwitchAnimal.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof focusPanel === 'function') {
          focusPanel('cellquest-animal');
        } else if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.setFocusedCell('animal');
        }
      });
    }

    if (DOM.cqCardClose) {
      DOM.cqCardClose.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.clearSelection();
        }
      });
    }

    // Fasa 4D-C.1: Diagnostics Drawer & Debug Cube Listeners in CellQuest HUD
    if (DOM.cqHudBtnDiagnostics) {
      DOM.cqHudBtnDiagnostics.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDiagnosticsDrawer();
      });
    }

    if (DOM.diagBtnToggleDebugCube) {
      DOM.diagBtnToggleDebugCube.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.toggleDebugCube();
        }
      });
    }

    // Fasa 4E-E.2: Jelajah 3D Marker Intro Panel Listeners (Target Index 5)
    if (DOM.btnJelajah3dIntroStart) {
      DOM.btnJelajah3dIntroStart.addEventListener('click', (e) => {
        e.stopPropagation();
        startJelajah3DFromIntroPanel();
      });
    }

    if (DOM.btnJelajah3dIntroClose) {
      DOM.btnJelajah3dIntroClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeJelajah3DIntroPanel(true);
      });
    }

    if (DOM.jelajah3dIntroBackdrop) {
      DOM.jelajah3dIntroBackdrop.addEventListener('click', (e) => {
        if (e.target === DOM.jelajah3dIntroBackdrop) {
          closeJelajah3DIntroPanel(true);
        }
      });
    }

    // Phase 2.8: Target Index 6 (AR Orientasi Dunia) listeners removed

    // Fasa 4D-D.2: CellQuest POV Setup Banner Listeners
    if (DOM.cqBtnPovAnchor) {
      DOM.cqBtnPovAnchor.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.anchorPOVAtCurrentHeading();
        }
      });
    }

    if (DOM.cqBtnPovCancel) {
      DOM.cqBtnPovCancel.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.cancelPOVSetup();
        }
      });
    }

    if (DOM.cqBtnPovRetry) {
      DOM.cqBtnPovRetry.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try {
            DeviceOrientationEvent.requestPermission().then((state) => {
              if (state === 'granted') {
                ARState.pov.permissionGranted = true;
                setupPOVSensorListeners();
                if (typeof CellQuestARController !== 'undefined') {
                  CellQuestARController.updatePOVBannerSensorStatus();
                }
              }
            }).catch(err => console.warn(err));
          } catch (err) {}
        }
        setupPOVSensorListeners();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.updatePOVBannerSensorStatus();
        }
      });
    }

    if (DOM.cqBtnPovUsePin) {
      DOM.cqBtnPovUsePin.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof CellQuestARController !== 'undefined') {
          CellQuestARController.cancelPOVSetup();
          CellQuestARController.togglePin();
        }
      });
    }

    if (DOM.cqBtnToggleCam) {
      DOM.cqBtnToggleCam.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        toggleCameraPower();
      });
    }

    // Initialize unified pointer drag & resize handlers
    initDragHandlers();

    // Auto-clamp when screen rotates or resizes
    window.addEventListener('resize', () => {
      clampPanelIntoViewport();
      adjustPOVBannerLayout();
      if (typeof CellQuestARController !== 'undefined') {
        CellQuestARController.updateResponsiveFit();
        CellQuestARController.updateModelsLayout();
      }
      updateDiagnosticsData();
    });

    // Fasa 4E-F.1: Onboarding, Panduan Selepas Kesan & Panduan Kunci Pandangan Listeners
    if (DOM.btnOpenUserGuide) {
      DOM.btnOpenUserGuide.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.KotakPanduan && typeof window.KotakPanduan.openMenu === 'function') {
          window.KotakPanduan.openMenu('interaktif');
        } else if (window.ArselnelTour && typeof window.ArselnelTour.startTour === 'function') {
          window.ArselnelTour.startTour('kotak_arselnel', true);
        } else {
          openOnboardingModal(0);
        }
      });
    }
    if (DOM.btnOnboardingNext) {
      DOM.btnOnboardingNext.addEventListener('click', (e) => {
        e.stopPropagation();
        nextOnboardingStep();
      });
    }
    if (DOM.btnOnboardingPrev) {
      DOM.btnOnboardingPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        prevOnboardingStep();
      });
    }
    if (DOM.btnOnboardingSkip) {
      DOM.btnOnboardingSkip.addEventListener('click', (e) => {
        e.stopPropagation();
        skipOnboarding();
      });
    }
    if (DOM.btnOnboardingStart) {
      DOM.btnOnboardingStart.addEventListener('click', (e) => {
        e.stopPropagation();
        finishOnboarding();
      });
    }
    if (DOM.btnDismissPostDetect) {
      DOM.btnDismissPostDetect.addEventListener('click', (e) => {
        e.stopPropagation();
        hidePostDetectionGuide();
      });
    }
    if (DOM.btnPovGuidePrev) {
      DOM.btnPovGuidePrev.addEventListener('click', (e) => {
        e.stopPropagation();
        if (_povGuideStepIndex > 0) renderPOVGuideStep(_povGuideStepIndex - 1);
      });
    }
    if (DOM.btnPovGuideNext) {
      DOM.btnPovGuideNext.addEventListener('click', (e) => {
        e.stopPropagation();
        if (_povGuideStepIndex < POV_GUIDE_STEPS.length - 1) {
          renderPOVGuideStep(_povGuideStepIndex + 1);
        } else {
          dismissPOVInteractiveGuide();
        }
      });
    }
    if (DOM.btnPovGuideSkip) {
      DOM.btnPovGuideSkip.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissPOVInteractiveGuide();
      });
    }

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => {
        clampPanelIntoViewport();
      });
      window.visualViewport.addEventListener('scroll', () => {
        clampPanelIntoViewport();
      });
    }

    // Safe exit on window unload
    window.addEventListener('beforeunload', () => {
      cleanupSession();
    });
  }

  // =========================================================================
  // FASA 4E-F.1: PANDUAN INTERAKTIF & ONBOARDING KOTAK ARSELNEL (BM)
  // =========================================================================
  const ONBOARDING_STORAGE_KEY = 'arselnel_kotak_onboarding_v1';
  const POV_GUIDE_STORAGE_KEY = 'arselnel_kotak_pov_guide_v1';
  const _memoryGuideStorage = {};

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return Object.prototype.hasOwnProperty.call(_memoryGuideStorage, key) ? _memoryGuideStorage[key] : null;
    }
  }

  function safeSetStorage(key, value) {
    _memoryGuideStorage[key] = value;
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Fallback memori sudah dikemas kini
    }
  }

  function hasCompletedOnboarding() {
    return safeGetStorage(ONBOARDING_STORAGE_KEY) === 'completed';
  }

  function hasCompletedPOVGuide() {
    return safeGetStorage(POV_GUIDE_STORAGE_KEY) === 'completed';
  }

  const ONBOARDING_STEPS = [
    {
      icon: 'view_in_ar',
      title: 'Selamat Datang ke Kotak ARSELNEL!',
      desc: 'Terokai pembelajaran Sains Tingkatan 1 secara Realiti Terimbuh (AR) menggunakan kad AR khas pada Kotak ARSELNEL anda.',
      tip: 'Pastikan anda berada di tempat yang terang supaya kamera dapat membaca kad AR dengan jelas.'
    },
    {
      icon: 'photo_camera',
      title: 'Benarkan Akses Kamera',
      desc: 'Apabila anda menekan "Mula Mengimbas" di hujung panduan ini, pelayar akan memohon kebenaran kamera untuk mengimbas kad AR.',
      tip: 'Klik "Allow / Benarkan" apabila tetingkap kebenaran kamera muncul pada skrin anda.'
    },
    {
      icon: 'qr_code_scanner',
      title: 'Cara Mengimbas Kad AR',
      desc: 'Halakan kamera pada jarak kira-kira 20–30 cm dari kad AR. Pastikan keseluruhan corak kad kelihatan jelas di dalam bingkai pengimbas.',
      tip: 'Elakkan silau cahaya langsung pada kad supaya kamera dapat mengesan kad dengan lebih pantas.'
    },
    {
      icon: 'dashboard_customize',
      title: '6 Kad Pembelajaran Interaktif',
      desc: 'Anda boleh mengimbas kad Video Pembelajaran, Nota Interaktif, Model 3D Sel Haiwan, Model 3D Sel Tumbuhan, Makmal Eksplorasi 3D atau AR Orientasi Dunia.',
      tip: 'Gunakan butang "Papar Kad AR" di bar atas untuk melihat atau mencetak kesemua 6 kad AR.'
    },
    {
      icon: 'push_pin',
      title: 'Semat Skrin & Kunci Pandangan',
      desc: 'Tekan "Semat pada Skrin" untuk menetapkan panel di skrin tanpa kad, atau "Kunci Pandangan" untuk meletakkan panel di ruang sekeliling 360°.',
      tip: 'Anda boleh menekan "Tutup Kamera" semasa membaca nota atau menonton video untuk menjimatkan bateri.'
    },
    {
      icon: 'rocket_launch',
      title: 'Sedia untuk Meneroka!',
      desc: 'Semua panduan asas telah selesai! Tekan butang "Mula Mengimbas" di bawah untuk mengaktifkan kamera dan mengimbas kad AR pertama anda.',
      tip: 'Panduan ini sentiasa boleh dibuka semula melalui butang "Panduan Pengguna" di penjuru kanan atas.'
    }
  ];

  let _onboardingStepIndex = 0;

  function renderOnboardingStep(index) {
    const total = ONBOARDING_STEPS.length;
    _onboardingStepIndex = Math.max(0, Math.min(index, total - 1));
    const step = ONBOARDING_STEPS[_onboardingStepIndex];
    const isFirst = _onboardingStepIndex === 0;
    const isLast = _onboardingStepIndex === total - 1;

    if (DOM.onboardingProgressText) DOM.onboardingProgressText.textContent = `${_onboardingStepIndex + 1}/${total}`;
    if (DOM.onboardingProgressFill) DOM.onboardingProgressFill.style.width = `${((_onboardingStepIndex + 1) / total) * 100}%`;
    if (DOM.onboardingVisualIcon) DOM.onboardingVisualIcon.textContent = step.icon;
    if (DOM.onboardingTitle) DOM.onboardingTitle.textContent = step.title;
    if (DOM.onboardingDesc) DOM.onboardingDesc.textContent = step.desc;
    if (DOM.onboardingTipText) DOM.onboardingTipText.textContent = step.tip;

    if (DOM.onboardingStepDots) {
      const dots = DOM.onboardingStepDots.querySelectorAll('.onboarding-dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === _onboardingStepIndex);
        dot.classList.toggle('is-done', i < _onboardingStepIndex);
      });
    }

    if (DOM.btnOnboardingPrev) DOM.btnOnboardingPrev.classList.toggle('hidden', isFirst);
    if (DOM.btnOnboardingNext) DOM.btnOnboardingNext.classList.toggle('hidden', isLast);
    if (DOM.btnOnboardingStart) DOM.btnOnboardingStart.classList.toggle('hidden', !isLast);
  }

  function openOnboardingModal(stepIndex = 0) {
    hideScannerDelayedTips();
    renderOnboardingStep(stepIndex);
    if (DOM.loadingScreen) {
      DOM.loadingScreen.classList.add('hidden');
    }
    if (DOM.onboardingBackdrop) {
      DOM.onboardingBackdrop.classList.remove('hidden');
    }
  }

  async function completeOnboardingFlow() {
    safeSetStorage(ONBOARDING_STORAGE_KEY, 'completed');
    if (DOM.onboardingBackdrop) {
      DOM.onboardingBackdrop.classList.add('hidden');
    }

    if (!ARState.mindarThree && !isInitializingMindAR) {
      try {
        if (DOM.loadingScreen) {
          DOM.loadingScreen.classList.remove('hidden');
        }
        await initMindAR();
        if (DOM.loadingScreen) {
          DOM.loadingScreen.classList.add('hidden');
        }
      } catch (err) {
        console.error('[Onboarding] Gagal memulakan MindAR selepas onboarding:', err);
        renderErrorScreen(err);
      }
    } else {
      resetScannerTipsTimer();
      showToast('Teruskan mengimbas kad AR Kotak ARSELNEL.', 2200);
    }
  }

  function closeOnboardingModal() {
    return completeOnboardingFlow();
  }

  function nextOnboardingStep() {
    if (_onboardingStepIndex < ONBOARDING_STEPS.length - 1) {
      renderOnboardingStep(_onboardingStepIndex + 1);
    }
  }

  function prevOnboardingStep() {
    if (_onboardingStepIndex > 0) {
      renderOnboardingStep(_onboardingStepIndex - 1);
    }
  }

  function skipOnboarding() {
    return completeOnboardingFlow();
  }

  function finishOnboarding() {
    return completeOnboardingFlow();
  }

  let _scannerTipsTimer = null;

  function showScannerDelayedTips() {
    const onboardingOpen = DOM.onboardingBackdrop && !DOM.onboardingBackdrop.classList.contains('hidden');
    const scannerHidden = !DOM.scannerOverlay || DOM.scannerOverlay.classList.contains('hidden');
    if (onboardingOpen || scannerHidden || ARState.isTracking) return;
    if (DOM.scannerTipsBox) {
      DOM.scannerTipsBox.classList.remove('hidden');
    }
  }

  function hideScannerDelayedTips() {
    clearTimeout(_scannerTipsTimer);
    _scannerTipsTimer = null;
    if (DOM.scannerTipsBox) {
      DOM.scannerTipsBox.classList.add('hidden');
    }
  }

  function resetScannerTipsTimer(delayMs = 8000) {
    hideScannerDelayedTips();
    if (ARState.activePanels && ARState.activePanels.size > 0 && ARState.scanState !== SCAN_STATES.ADD_PANEL) {
      return;
    }
    _scannerTipsTimer = setTimeout(() => {
      showScannerDelayedTips();
    }, delayMs);
  }

  const POST_DETECT_TIPS = {
    video: {
      icon: 'smart_display',
      title: 'Kad AR Berjaya Dikesan!',
      text: 'Pilih video sains di bawah untuk mula menonton. Tekan "Kunci Pandangan" untuk menetapkan panel dalam ruang 360°.'
    },
    nota: {
      icon: 'auto_stories',
      title: 'Kad AR Berjaya Dikesan!',
      text: 'Pilih topik nota dan gunakan butang zum (+) atau halaman untuk membaca dengan lebih selesa.'
    },
    kuiz: {
      icon: 'sports_esports',
      title: 'Kad AR Berjaya Dikesan!',
      text: 'Pilih kuiz atau permainan sains Tingkatan 1 daripada senarai untuk mula bermain.'
    },
    cellquest: {
      icon: 'view_in_ar',
      title: 'Kad AR Berjaya Dikesan!',
      text: 'Seret model 3D untuk memutar, ketik organel untuk fakta KSSM, atau tekan "Kunci Pandangan" untuk ruang 360°.'
    },
    jelajah3d: {
      icon: 'explore',
      title: 'Kad AR Berjaya Dikesan!',
      text: 'Panel pengenalan Makmal Eksplorasi 3D dibuka. Tekan "Mula Jelajah 3D" untuk memulakan penerokaan.'
    },
    orientasi_dunia: {
      icon: 'public',
      title: 'Kad AR Berjaya Dikesan!',
      text: 'Panel AR Orientasi Dunia dibuka. Tekan "Mula AR Orientasi Dunia" untuk meneroka 8 stesen organel 360°.'
    },
    selbot: {
      icon: 'smart_toy',
      title: 'Kad AR SelBot AI Dikesan!',
      text: 'Tanyakan sebarang soalan tentang sel haiwan, sel tumbuhan atau organel.'
    }
  };

  let _postDetectTimer = null;

  function showPostDetectionGuide(moduleKey = 'video') {
    const info = POST_DETECT_TIPS[moduleKey] || POST_DETECT_TIPS.video;
    if (DOM.postDetectIcon) DOM.postDetectIcon.textContent = info.icon;
    if (DOM.postDetectTitle) DOM.postDetectTitle.textContent = info.title;
    if (DOM.postDetectSubtitle) DOM.postDetectSubtitle.textContent = info.text;

    // Prevent overlapping floating panels / multi-panel bar when an expanded content panel is already open
    const hasExpandedPanel = ARState.activePanels && (
      ARState.activePanels.has('video') ||
      ARState.activePanels.has('nota') ||
      ARState.activePanels.has('kuiz') ||
      ARState.activePanels.has('selbot') ||
      ARState.activePanels.size > 0
    );
    if (hasExpandedPanel && moduleKey !== 'jelajah3d' && moduleKey !== 'orientasi_dunia') {
      hidePostDetectionGuide();
      return;
    }

    if (DOM.postDetectGuide) {
      DOM.postDetectGuide.classList.remove('hidden');
    }
    clearTimeout(_postDetectTimer);
    _postDetectTimer = setTimeout(() => {
      hidePostDetectionGuide();
    }, 2400);
  }

  function hidePostDetectionGuide() {
    clearTimeout(_postDetectTimer);
    _postDetectTimer = null;
    if (DOM.postDetectGuide) {
      DOM.postDetectGuide.classList.add('hidden');
    }
  }

  const POV_GUIDE_STEPS = [
    {
      title: 'Apa itu Kunci Pandangan 360°?',
      desc: '"Kunci Pandangan" meletakkan panel atau model 3D di ruang sekeliling anda menggunakan sensor orientasi peranti.'
    },
    {
      title: 'Pegang Peranti Menghadap Arah Selesa',
      desc: 'Pegang iPad atau telefon menghadap arah ruang yang selesa sebelum anda mengunci kedudukan panel.'
    },
    {
      title: 'Ketik "Letak di Arah Ini"',
      desc: 'Ketik butang "Letak di Arah Ini" untuk mengunci kedudukan panel pada arah pilihan anda.'
    },
    {
      title: 'Gerakkan Peranti untuk Melihat Panel',
      desc: 'Cuba pusing ke kiri atau kanan, kemudian kembali ke arah asal — panel akan kekal di tempatnya dalam ruang 360°.'
    },
    {
      title: 'Klik "Tutup Kamera" untuk Jimat Bateri',
      desc: 'Tekan "Tutup Kamera" apabila tidak perlu mengimbas lagi supaya bateri lebih jimat sambil anda terus belajar.'
    }
  ];

  let _povGuideStepIndex = 0;

  function renderPOVGuideStep(index) {
    const total = POV_GUIDE_STEPS.length;
    _povGuideStepIndex = Math.max(0, Math.min(index, total - 1));
    const step = POV_GUIDE_STEPS[_povGuideStepIndex];
    const isFirst = _povGuideStepIndex === 0;
    const isLast = _povGuideStepIndex === total - 1;

    if (DOM.povGuideStepBadge) DOM.povGuideStepBadge.textContent = `Langkah ${_povGuideStepIndex + 1}/${total}`;
    if (DOM.povGuideTitle) DOM.povGuideTitle.textContent = step.title;
    if (DOM.povGuideDesc) DOM.povGuideDesc.textContent = step.desc;

    if (DOM.povGuideDots) {
      const dots = DOM.povGuideDots.querySelectorAll('.pov-dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === _povGuideStepIndex);
        dot.classList.toggle('is-done', i < _povGuideStepIndex);
      });
    }

    if (DOM.btnPovGuidePrev) DOM.btnPovGuidePrev.classList.toggle('hidden', isFirst);
    if (DOM.btnPovGuideNext) DOM.btnPovGuideNext.textContent = isLast ? 'Selesai' : 'Seterusnya';
  }

  function showPOVInteractiveGuide(stepIndex = 0) {
    renderPOVGuideStep(stepIndex);
    if (DOM.povInteractiveGuide) {
      DOM.povInteractiveGuide.classList.remove('hidden');
    }
  }

  function dismissPOVInteractiveGuide() {
    safeSetStorage(POV_GUIDE_STORAGE_KEY, 'completed');
    if (DOM.povInteractiveGuide) {
      DOM.povInteractiveGuide.classList.add('hidden');
    }
  }

  function maybeShowPOVInteractiveGuide() {
    if (!hasCompletedPOVGuide()) {
      showPOVInteractiveGuide(0);
    }
  }

  /**
   * Main Module Bootstrap
   */
  async function init() {
    cacheDOM();
    // Fasa 4E-B.1: Initialize SpatialPanelManager for dual independent DOM panels
    if (typeof SpatialPanelManager !== 'undefined') {
      SpatialPanelManager.init();
    }
    initListeners();

    // Fasa 4C.3: Initialize session recovery listeners and update dynamic prompt
    if (ARSessionRecoveryManager) {
      ARSessionRecoveryManager.initLifecycleListeners();
      ARSessionRecoveryManager.updateScannerUI();
    }

    let returnedFromJelajah = false;
    let isReturning = false;
    let lastMod = null;
    try {
      returnedFromJelajah = sessionStorage.getItem('arselnel_returned_from_jelajah3d') === 'true'
        || (new URLSearchParams(window.location.search)).get('returned') === 'jelajah3d';
      isReturning = sessionStorage.getItem('arselnel_return_to_ar') === 'true';
      lastMod = sessionStorage.getItem('arselnel_last_module');
    } catch (_) {}

    try {
      INIT_DIAG.setStage('DOM_READY');
      INIT_DIAG.setStage('CMS_ASYNC');
      Promise.allSettled([
        loadVideosFromCMS(),
        loadNotesFromCMS(),
        loadQuizzesFromCMS(),
        loadGamesCatalog()
      ]).then(() => {
        try {
          renderVideoList();
          renderNoteSelectionList();
          render5GamesCatalog();
          renderPOV5GamesCatalog();
        } catch (renderErr) {
          console.warn('[KotakAR] CMS render warning:', renderErr);
        }
      });

      await initMindAR();

      // Hide loading screen smoothly as soon as MindAR is initialized
      if (DOM.loadingScreen) {
        DOM.loadingScreen.classList.add('hidden');
      }

      // Check if student returned from an interactive ARSELNEL game or Jelajah 3D
      try {
        if (returnedFromJelajah) {
          sessionStorage.removeItem('arselnel_returned_from_jelajah3d');
          showToast('✨ Kembali ke Kotak ARSELNEL — Sedia mengimbas 7 kad AR!');
        }

        if (isReturning && lastMod === 'kuiz') {
          sessionStorage.removeItem('arselnel_return_to_ar');
          switchActiveModule('kuiz');
          placeVideoOnScreen(); // Open floating card in screen pinned mode
          showToast('✨ Kembali ke Kotak ARSELNEL — Kuiz & Permainan');
        }
      } catch (e) {
        console.warn('[KotakAR] Return check error:', e);
      }

      // Hide loading screen smoothly
      if (DOM.loadingScreen) {
        DOM.loadingScreen.classList.add('hidden');
      }

      // Pre-Scan Guide Enhancement: Do NOT auto-launch Bahagian A over camera/Panduan menu;
      // students choose their section explicitly from the Panduan menu.
    } catch (err) {
      console.error('[KotakAR] Ralat inisialisasi:', err);
      renderErrorScreen(err);
    }
  }

  /**
   * Unified SharedARPanelController (Fasa 4B.4 Golden Reference)
   * Video & Nota share the exact same controller, 2D drag physics, 3DoF POV lock engine,
   * sensor pipeline, telemetry, and orientation transforms.
   */
  const SharedARPanelController = {
    setContent(module, content) {
      if (module === 'video') {
        switchActiveModule('video');
        const vid = content || ARState.activeVideo || (ARState.videos && ARState.videos.length > 0 ? ARState.videos[0] : null);
        if (vid) {
          selectVideo(vid);
          syncPOVVideoPlayer(vid);
        }
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.remove('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.add('hidden');
      } else if (module === 'nota') {
        switchActiveModule('nota');
        const not = content || ARState.activeNote || (ARState.notes && ARState.notes.length > 0 ? ARState.notes[0] : null);
        if (not) {
          selectNote(not);
          syncPOVNoteContent();
        }
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.remove('hidden');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.add('hidden');
      } else if (module === 'kuiz') {
        switchActiveModule('kuiz');
        if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.remove('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
        if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.add('hidden');
      } else if (module === 'cellquest') {
        switchActiveModule('cellquest');
        if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.remove('hidden');
        if (DOM.povKuizSelectionView) DOM.povKuizSelectionView.classList.add('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
      } else if (module === 'selbot') {
        switchActiveModule('selbot');
        if (typeof SelBotARController !== 'undefined') {
          SelBotARController.init();
        }
        if (DOM.povSelbotView) DOM.povSelbotView.classList.remove('hidden');
        if (DOM.povActivePlayerView) DOM.povActivePlayerView.classList.add('hidden');
        if (DOM.povActiveNotaView) DOM.povActiveNotaView.classList.add('hidden');
        if (DOM.povActiveKuizView) DOM.povActiveKuizView.classList.add('hidden');
        if (DOM.povCellquestSelectionView) DOM.povCellquestSelectionView.classList.add('hidden');
      }
    },
    enterScreenPinned() {
      placeVideoOnScreen();
    },
    setDragEnabled(enabled) {
      ARState.isLocked = !enabled;
      if (DOM.btnLockVideo) {
        if (!enabled) {
          DOM.btnLockVideo.classList.add('is-locked');
          if (DOM.lockBtnIcon) DOM.lockBtnIcon.textContent = 'lock_open';
          if (DOM.lockBtnText) DOM.lockBtnText.textContent = 'Alih Semula';
        } else {
          DOM.btnLockVideo.classList.remove('is-locked');
          if (DOM.lockBtnIcon) DOM.lockBtnIcon.textContent = 'lock';
          if (DOM.lockBtnText) DOM.lockBtnText.textContent = 'Kunci Kedudukan';
        }
      }
    },
    enterPOVSetup() {
      return startPOVMode();
    },
    lockPOV() {
      anchorPOVAtCurrentHeading();
    },
    updateOrientation(alpha, beta, gamma) {
      handleDeviceOrientation({ alpha, beta, gamma });
    },
    applySimAngles(yaw, pitch) {
      applySimAngles(yaw, pitch);
    },
    returnToScreenPinned() {
      exitPOVMode(true);
    },
    recenter() {
      bringPOVPanelToCenter();
    },
    dispose() {
      cleanupPOVListeners();
      if (ARState.pov.rafId) {
        cancelAnimationFrame(ARState.pov.rafId);
        ARState.pov.rafId = null;
      }
    }
  };

  // Export to global scope
  global.SharedARPanelController = SharedARPanelController;

  global.KotakARSELNEL = {
    ensureNativeFocusResizeReady: (...a) => ensureNativeFocusResizeReady(...a),
    init,
    state: ARState,
    ARState: ARState,
    modes: SYSTEM_MODES,
    SharedARPanelController,
    setSystemMode,
    selectVideo,
    returnToSelectionList,
    showToast,
    startSimulationMode,
    placeVideoOnScreen,
    toggleLockPosition,
    setPanelSize,
    toggleCameraPower,
    // Fasa 3C Exports
    startPOVMode,
    exitPOVMode,
    bringPOVPanelToCenter,
    anchorPOVAtCurrentHeading,
    recalibratePOV,
    setPOVPanelSize,
    syncPOVVideoPlayer,
    renderPOVVideoCardsList,
    applySimAngles,
    handleStepwiseBack,
    toggleDiagnosticsDrawer,
    showExitConfirmDialog,
    hideExitConfirmDialog,
    shortestAngleDelta,
    computeDeviceCameraQuaternion,
    getScreenOrientationAngle,
    handleScreenOrientationChange,
    updateDiagnosticsData,
    // Fasa 4B Exports
    switchActiveModule,
    selectNote,
    zoomInNote,
    zoomOutNote,
    resetZoomNote,
    prevNotePage,
    nextNotePage,
    loadNotesFromCMS,
    renderNoteSelectionList,
    getSafeAreaBounds,
    clampPanelIntoViewport,
    // Fasa 4C Exports
    loadQuizzesFromCMS,
    loadGamesCatalog,
    render5GamesCatalog,
    renderPOV5GamesCatalog,
    renderQuizSelectionList,
    renderPOVQuizCardsList,
    selectQuiz,
    submitQuizAnswer,
    nextQuizQuestion,
    finishActiveQuiz,
    retryActiveQuiz,
    switchQuizTab,
    launchInteractiveGame,
    // Fasa 4C.3 Exports
    ARSessionRecoveryManager,
    createMinimalGameRowElement,
    startEmbeddedGame,
    closeEmbeddedGame,
    toggleGameFocusMode,
    // Fasa 4C.4 Exports
    GameSessionManager,
    toggleMaximizePanel,
    // Fasa 4D-B Exports
    handleCellChoice,
    // Fasa 4D-C Exports
    CellQuestARController,
    CELLQUEST_ORGANELLES,
    // Fasa 4E-B.1 Exports
    SpatialPanelManager,
    // Fasa 4E-B.2 Lifecycle Exports
    pauseVideo,
    resumeVideo,
    hideVideoPanel,
    showVideoPanel,
    destroyVideoSession,
    hideNotaPanel,
    showNotaPanel,
    destroyNotaSession,
    // Fasa 4E-C.2 Kuiz Lifecycle Exports
    hideKuizPanel,
    showKuizPanel,
    destroyKuizSession,
    // Fasa 4F SelBot AI Lifecycle Exports
    SelBotARController,
    hideSelbotPanel,
    showSelbotPanel,
    destroySelbotSession,
    // Fasa 4E-C.3A CellQuest Lifecycle Exports
    destroyCellQuestSession,
    // Fasa 4E-B.2.1 Multi-Panel Exports
    startAddPanelScan,
    cancelAddPanelScan,
    handleTargetFound,
    handleTargetLost,
    addPanelToSpatialWorkspace,
    arrangeMultiPanelSpatialLayout,
    updateMultiPanelUI,
    focusPanel,
    handlePanelClosed,
    setScanState,
    SCAN_STATES,
    // Fasa 4E-E.1 & E.2 Jelajah 3D Integration Exports
    launchJelajah3D,
    confirmLaunchJelajah3D,
    showJelajah3DConfirmDialog,
    hideJelajah3DConfirmDialog,
    openJelajah3DIntroPanel,
    closeJelajah3DIntroPanel,
    startJelajah3DFromIntroPanel,
    // Phase 2.8: AR Orientasi Dunia exports removed
    cleanupSession,
    JELAJAH_3D_ROUTE,
    // Fasa 4E-F.1 Onboarding & Guidance Exports
    ONBOARDING_STORAGE_KEY,
    POV_GUIDE_STORAGE_KEY,
    hasCompletedOnboarding,
    hasCompletedPOVGuide,
    openOnboardingModal,
    closeOnboardingModal,
    nextOnboardingStep,
    prevOnboardingStep,
    skipOnboarding,
    finishOnboarding,
    showScannerDelayedTips,
    hideScannerDelayedTips,
    resetScannerTipsTimer,
    showPostDetectionGuide,
    hidePostDetectionGuide,
    showPOVInteractiveGuide,
    dismissPOVInteractiveGuide,
    // Fasa 4E-F.1.2 Three Spatial Modes & Tracking Exports
    updateSpatialPanelsPosition,
    SpatialPanelManager,
    SYSTEM_MODES,
    getPanelElement: (id) => (id === 'pov-ar-anchor' || id === 'pov-panel-video' || id === 'video')
      ? DOM.povPanelVideo
      : (id === 'pov-panel-nota' || id === 'nota')
        ? DOM.povPanelNota
        : (id === 'pov-panel-kuiz' || id === 'kuiz')
          ? DOM.povPanelKuiz
          : (id === 'pov-panel-selbot' || id === 'selbot')
            ? DOM.povPanelSelbot
            : document.getElementById(id)
  };

  // Expose global helpers for direct testing & interactive triggers
  global.ARSessionRecoveryManager = ARSessionRecoveryManager;
  global.startEmbeddedGame = startEmbeddedGame;
  global.closeEmbeddedGame = closeEmbeddedGame;
  global.toggleGameFocusMode = toggleGameFocusMode;
  global.GameSessionManager = GameSessionManager;
  global.toggleMaximizePanel = toggleMaximizePanel;
  global.handleCellChoice = handleCellChoice;
  global.CellQuestARController = CellQuestARController;
  global.CELLQUEST_ORGANELLES = CELLQUEST_ORGANELLES;
  global.CellQuestARController = CellQuestARController;
  if (CellQuestARController && typeof CellQuestARController.preloadExplodedViewIfEnabled === "function") {
    CellQuestARController.preloadExplodedViewIfEnabled();
  }
  global.SpatialPanelManager = SpatialPanelManager;
  global.pauseVideo = pauseVideo;
  global.resumeVideo = resumeVideo;
  global.hideVideoPanel = hideVideoPanel;
  global.showVideoPanel = showVideoPanel;
  global.destroyVideoSession = destroyVideoSession;
  global.hideNotaPanel = hideNotaPanel;
  global.showNotaPanel = showNotaPanel;
  global.destroyNotaSession = destroyNotaSession;
  global.hideKuizPanel = hideKuizPanel;
  global.showKuizPanel = showKuizPanel;
  global.destroyKuizSession = destroyKuizSession;
  global.SelBotARController = SelBotARController;
  global.hideSelbotPanel = hideSelbotPanel;
  global.showSelbotPanel = showSelbotPanel;
  global.destroySelbotSession = destroySelbotSession;
  global.destroyCellQuestSession = destroyCellQuestSession;
  global.selectQuiz = selectQuiz;
  global.submitQuizAnswer = submitQuizAnswer;
  global.nextQuizQuestion = nextQuizQuestion;
  global.finishActiveQuiz = finishActiveQuiz;
  global.retryActiveQuiz = retryActiveQuiz;
  global.selectVideo = selectVideo;
  global.selectNote = selectNote;
  global.applySimAngles = applySimAngles;
  global.recalibratePOV = recalibratePOV;
  global.renderSinglePOVFrame = renderSinglePOVFrame;
  global.startPOVMode = startPOVMode;
  global.exitPOVMode = exitPOVMode;
  global.anchorPOVAtCurrentHeading = anchorPOVAtCurrentHeading;
  global.bringPOVPanelToCenter = bringPOVPanelToCenter;
  // Fasa 4E-B.2.1 Multi-Panel Global Helpers
  global.startAddPanelScan = startAddPanelScan;
  global.cancelAddPanelScan = cancelAddPanelScan;
  global.handleTargetFound = handleTargetFound;
  global.handleTargetLost = handleTargetLost;
  global.addPanelToSpatialWorkspace = addPanelToSpatialWorkspace;
  global.arrangeMultiPanelSpatialLayout = arrangeMultiPanelSpatialLayout;
  global.updateMultiPanelUI = updateMultiPanelUI;
  global.focusPanel = focusPanel;
  global.handlePanelClosed = handlePanelClosed;
  global.setScanState = setScanState;
  global.SCAN_STATES = SCAN_STATES;
  global.ARState = ARState;
  global.launchJelajah3D = launchJelajah3D;
  global.confirmLaunchJelajah3D = confirmLaunchJelajah3D;
  global.openJelajah3DIntroPanel = openJelajah3DIntroPanel;
  global.closeJelajah3DIntroPanel = closeJelajah3DIntroPanel;
  global.startJelajah3DFromIntroPanel = startJelajah3DFromIntroPanel;
  global.openOnboardingModal = openOnboardingModal;
  global.closeOnboardingModal = closeOnboardingModal;
  global.showPostDetectionGuide = showPostDetectionGuide;
  global.showPOVInteractiveGuide = showPOVInteractiveGuide;
  global.updateSpatialPanelsPosition = updateSpatialPanelsPosition;
  global.SpatialPanelManager = SpatialPanelManager;
  global.SYSTEM_MODES = SYSTEM_MODES;
  global.MARKER_REGISTRY = MARKER_REGISTRY;
  global.toggleCameraPower = toggleCameraPower;
  global.startPOVRenderLoop = startPOVRenderLoop;
  global.toggleDiagnosticsDrawer = toggleDiagnosticsDrawer;

  function ensureNativeFocusResizeReady(panelId = 'nota') {
    if (typeof ARSpatialResize !== 'undefined' && typeof ARSpatialResize.init === 'function') {
      ARSpatialResize.init();
    }
    if (DOM.cornerResizeHandle && DOM.floatingCard) {
      setupCornerResizeGrip(DOM.cornerResizeHandle, DOM.floatingCard, false);
    }
    if (panelId === 'nota' && DOM.povNotaCornerResizeHandle && DOM.povNotaCard) {
      setupCornerResizeGrip(DOM.povNotaCornerResizeHandle, DOM.povNotaCard, true);
    }
    if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = '../assets/vendor/pdfjs/pdf.worker.min.js';
    }
    return true;
  }

  global.ensureNativeFocusResizeReady = ensureNativeFocusResizeReady;
  if (global.KotakARSELNEL) {
    global.KotakARSELNEL.ensureNativeFocusResizeReady = ensureNativeFocusResizeReady;
  }

  // Early PDF.js worker path setup (zero PDF bytes preloaded)
  if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = '../assets/vendor/pdfjs/pdf.worker.min.js';
  }

  // Live BM/EN sync for Notes page indicator & loading text
  if (window.ArselnelI18n && typeof window.ArselnelI18n.onChange === 'function') {
    window.ArselnelI18n.onChange((lang) => {
      if (ARState.activeNote) updateNoteHeaderAndBadges(ARState.activeNote);
      const txt = lang === 'en' ? 'Loading PDF document…' : 'Memuatkan dokumen PDF…';
      document.querySelectorAll('.ars-pdf-loading-text').forEach((el) => { el.textContent = txt; });
    });
  }

  // Auto boot when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})(typeof window !== 'undefined' ? window : this);


