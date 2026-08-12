'use strict';
/* =========================================================================
   TypeQuest — script.js
   Vanilla JS typing trainer: game engine, gamification, persistence, audio.
   Organized in sections:
     1. Data: sentences, achievements, tips
     2. State + localStorage persistence
     3. Audio (Web Audio API)
     4. DOM references + small utils
     5. Screen navigation
     6. Welcome / name form
     7. Mode selection
     8. Game engine (start/input/timer/pause/end)
     9. Results screen
     10. Achievements screen
     11. Progress screen
     12. Tips screen
     13. Toasts / confetti
     14. Init
   ========================================================================= */

(function () {

  /* =========================================================================
     1. DATA
     ========================================================================= */

  // Practice sentences. `category` is "beginner" (home-row focused, used only
  // by the Beginner Lessons mode) or "general" (used by Speed Sprint,
  // Accuracy Challenge and Endless Practice). 40 sentences total (>= 30 req).
  var SENTENCES = [
    // ---- Beginner: home-row / very simple words ----
    { text: 'ask dad a sad lad has a flag', difficulty: 'easy', category: 'beginner' },
    { text: 'a lad has a glass; add a flask', difficulty: 'easy', category: 'beginner' },
    { text: 'gas half a glass all as a salad', difficulty: 'easy', category: 'beginner' },
    { text: 'jack has a small glass flask', difficulty: 'easy', category: 'beginner' },
    { text: 'a lass asks dad for a salad', difficulty: 'medium', category: 'beginner' },
    { text: 'half a glass falls; ask dad for cash', difficulty: 'medium', category: 'beginner' },
    { text: 'add a dash of salt to the flask', difficulty: 'medium', category: 'beginner' },
    { text: 'the lad had a glass of milk after school', difficulty: 'hard', category: 'beginner' },
    { text: 'dad asked us to wash the dishes and mop the floor', difficulty: 'hard', category: 'beginner' },
    { text: 'a happy puppy ran across the grassy yard today', difficulty: 'hard', category: 'beginner' },

    // ---- General: easy ----
    { text: 'The cat sat on the warm mat.', difficulty: 'easy', category: 'general' },
    { text: 'I like to read fun books every day.', difficulty: 'easy', category: 'general' },
    { text: 'We play games in the park after school.', difficulty: 'easy', category: 'general' },
    { text: 'My dog runs fast and jumps high.', difficulty: 'easy', category: 'general' },
    { text: 'The sun is bright and the sky is blue.', difficulty: 'easy', category: 'general' },
    { text: 'She likes to draw cats and dogs.', difficulty: 'easy', category: 'general' },
    { text: 'He can swim in the pool all day.', difficulty: 'easy', category: 'general' },
    { text: 'Birds fly high above the green trees.', difficulty: 'easy', category: 'general' },
    { text: 'We eat lunch at noon with our friends.', difficulty: 'easy', category: 'general' },
    { text: 'The little fish swims in the pond.', difficulty: 'easy', category: 'general' },

    // ---- General: medium ----
    { text: 'After school, Maya and her brother rode their bikes to the library.', difficulty: 'medium', category: 'general' },
    { text: 'The weather today is sunny, warm, and perfect for a picnic.', difficulty: 'medium', category: 'general' },
    { text: 'Our teacher gave us a fun project about planets and stars.', difficulty: 'medium', category: 'general' },
    { text: 'I need to buy apples, bread, milk, and cheese from the store.', difficulty: 'medium', category: 'general' },
    { text: 'The old wooden bridge creaked as we walked across it slowly.', difficulty: 'medium', category: 'general' },
    { text: 'During summer vacation, we visited the beach, the zoo, and a museum.', difficulty: 'medium', category: 'general' },
    { text: 'My favorite hobbies are painting, singing, and playing the piano.', difficulty: 'medium', category: 'general' },
    { text: 'The chef added salt, pepper, and herbs to the simmering soup.', difficulty: 'medium', category: 'general' },
    { text: 'Every morning, the birds sing loudly outside my bedroom window.', difficulty: 'medium', category: 'general' },
    { text: 'We watched a movie, ate popcorn, and laughed until midnight.', difficulty: 'medium', category: 'general' },

    // ---- General: hard ----
    { text: 'The scientist carefully examined the ancient artifact, noting its unusual, intricate carvings.', difficulty: 'hard', category: 'general' },
    { text: '"Hurry up!" she shouted, "we are going to miss the train if you do not move faster!"', difficulty: 'hard', category: 'general' },
    { text: "Despite the storm's ferocity, the sailors navigated skillfully through the turbulent, churning waves.", difficulty: 'hard', category: 'general' },
    { text: "The committee's decision, though controversial, was ultimately approved by a narrow majority vote.", difficulty: 'hard', category: 'general' },
    { text: 'Photosynthesis is the process by which plants convert sunlight, water, and carbon dioxide into energy.', difficulty: 'hard', category: 'general' },
    { text: '"Is this the right way?" asked Tom, glancing nervously at the fork in the winding trail.', difficulty: 'hard', category: 'general' },
    { text: "The entrepreneur's innovative strategy revolutionized the industry, generating unprecedented growth.", difficulty: 'hard', category: 'general' },
    { text: 'Quantum mechanics describes the peculiar, counterintuitive behavior of particles at the subatomic level.', difficulty: 'hard', category: 'general' },
    { text: 'Although exhausted, the marathon runner pushed through the final mile with remarkable determination.', difficulty: 'hard', category: 'general' },
    { text: 'The archaeologists unearthed pottery, tools, and jewelry dating back nearly three thousand years.', difficulty: 'hard', category: 'general' }
  ];

  // Fixed, ordered progression used by the Beginner Quest Path screen —
  // same pool as Beginner Lessons mode, but as a stable sequence of steps.
  var BEGINNER_SENTENCES = SENTENCES.filter(function (s) { return s.category === 'beginner'; });

  // Achievement badge definitions. `condition` receives the persisted state
  // and returns true when the badge should be unlocked.
  var ACHIEVEMENTS = [
    { id: 'first_steps', name: 'First Steps', icon: '🎯', desc: 'Complete your first challenge.', condition: function (s) { return s.totalChallenges >= 1; } },
    { id: 'century', name: 'Century Typer', icon: '💯', desc: 'Type 100 total words.', condition: function (s) { return s.totalWordsTyped >= 100; } },
    { id: 'wordsmith', name: 'Wordsmith', icon: '📚', desc: 'Type 1,000 total words.', condition: function (s) { return s.totalWordsTyped >= 1000; } },
    { id: 'speedy', name: 'Speedy Fingers', icon: '⚡', desc: 'Reach 30 WPM in a challenge.', condition: function (s) { return s.bestWPM >= 30; } },
    { id: 'lightning', name: 'Lightning Hands', icon: '🌩️', desc: 'Reach 60 WPM in a challenge.', condition: function (s) { return s.bestWPM >= 60; } },
    { id: 'sharpshooter', name: 'Sharpshooter', icon: '🏹', desc: 'Score 100% accuracy in a challenge.', condition: function (s) { return s.bestAccuracy >= 100; } },
    { id: 'combo_master', name: 'Combo Master', icon: '🔥', desc: 'Reach a combo streak of 20.', condition: function (s) { return s.maxCombo >= 20; } },
    { id: 'streak_3', name: 'On a Roll', icon: '📅', desc: 'Practice 3 days in a row.', condition: function (s) { return s.streak >= 3; } },
    { id: 'streak_7', name: 'Dedicated', icon: '🏆', desc: 'Practice 7 days in a row.', condition: function (s) { return s.streak >= 7; } },
    { id: 'level_5', name: 'Rising Star', icon: '⭐', desc: 'Reach player level 5.', condition: function (s) { return getLevelInfo(s.xp).level >= 5; } },
    { id: 'level_10', name: 'Typing Master', icon: '👑', desc: 'Reach player level 10.', condition: function (s) { return getLevelInfo(s.xp).level >= 10; } },
    { id: 'star_collector', name: 'Star Collector', icon: '🌟', desc: 'Earn 30 total stars.', condition: function (s) { return s.totalStars >= 30; } },
    { id: 'marathoner', name: 'Marathoner', icon: '🏃', desc: 'Complete 20 challenges.', condition: function (s) { return s.totalChallenges >= 20; } },
    { id: 'flawless', name: 'Flawless', icon: '💎', desc: 'Finish a challenge with all 3 hearts and 100% accuracy.', condition: function (s) { return s.hadFlawlessRun === true; } },
    { id: 'path_pioneer', name: 'Path Pioneer', icon: '🗺️', desc: 'Complete every step of the Beginner Quest Path.', condition: function (s) { return Array.isArray(s.beginnerPathStars) && s.beginnerPathStars.filter(Boolean).length >= BEGINNER_SENTENCES.length; } },
    { id: 'goal_getter', name: 'Goal Getter', icon: '🥅', desc: 'Hit your daily XP goal.', condition: function (s) { return s.dailyGoalHitCount >= 1; } }
  ];

  var TIPS = [
    { icon: '🖐️', title: 'Anchor on home row', text: 'Rest your fingers on ASDF (left hand) and JKL; (right hand) so they always know the way back.' },
    { icon: '👀', title: "Don't look down", text: 'Keep your eyes on the screen, not the keyboard. It feels slow at first but pays off fast.' },
    { icon: '🐢', title: 'Slow down to speed up', text: 'Accuracy first, speed second. Fixing mistakes costs more time than typing carefully.' },
    { icon: '🧘', title: 'Sit up straight', text: 'Good posture and relaxed shoulders reduce fatigue during longer practice sessions.' },
    { icon: '🔟', title: 'Use all ten fingers', text: 'Assign each finger its own zone of keys instead of hunting and pecking with two.' },
    { icon: '📆', title: 'Practice a little daily', text: 'Ten focused minutes every day beats one long session once a week.' },
    { icon: '🔁', title: 'Repeat tricky words', text: 'Notice a word that keeps tripping you up? Retype it a few times on its own.' },
    { icon: '💨', title: 'Breathe and relax', text: 'Tense hands slow you down. Keep your wrists loose and floating above the keys.' },
    { icon: '🎯', title: 'Aim for rhythm, not bursts', text: 'A steady, even pace beats typing in fast bursts followed by pauses.' },
    { icon: '🌙', title: 'Take breaks', text: 'Short breaks between sessions help your muscle memory actually stick.' }
  ];

  /* =========================================================================
     2. STATE + PERSISTENCE
     ========================================================================= */

  var STORAGE_KEY = 'typequest_save_v1';

  function defaultState() {
    return {
      version: 1,
      playerName: '',
      xp: 0,
      streak: 0,
      longestStreak: 0,
      lastPlayedDate: null,
      bestWPM: 0,
      bestAccuracy: 0,
      totalChallenges: 0,
      totalWordsTyped: 0,
      totalTimePracticed: 0, // seconds
      totalStars: 0,
      maxCombo: 0,
      hadFlawlessRun: false,
      achievements: {},
      history: [], // { date, wpm, accuracy, mode, difficulty, stars }
      beginnerPathStars: [], // stars earned per Quest Path step, index-aligned to BEGINNER_SENTENCES
      dailyGoalXp: 50,
      dailyXpEarnedToday: 0,
      dailyXpDate: null,
      dailyGoalHitCount: 0,
      practiceDates: [], // "YYYY-MM-DD", capped to last 30
      settings: { soundEnabled: true }
    };
  }

  var state = defaultState();

  // Defensive load: merges saved data over defaults and tolerates corrupted
  // JSON or disabled storage (private browsing, quota errors, etc).
  function loadState() {
    var fresh = defaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) { state = fresh; return; }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') { state = fresh; return; }
      state = fresh;
      Object.keys(fresh).forEach(function (key) {
        if (parsed[key] !== undefined && parsed[key] !== null) {
          state[key] = parsed[key];
        }
      });
      if (typeof state.settings !== 'object' || state.settings === null) state.settings = fresh.settings;
      if (typeof state.achievements !== 'object' || state.achievements === null) state.achievements = {};
      if (!Array.isArray(state.history)) state.history = [];
    } catch (err) {
      console.warn('TypeQuest: could not read saved progress, starting fresh.', err);
      state = fresh;
      showToast('Saved progress could not be read — starting fresh.', 'warn');
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('TypeQuest: could not save progress.', err);
      showToast('Progress could not be saved on this device.', 'warn');
    }
  }

  // Level curve: each level requires a bit more XP than the last.
  function xpForLevel(level) {
    return 100 + (level - 1) * 50;
  }

  function getLevelInfo(totalXp) {
    var level = 1;
    var remaining = Math.max(0, totalXp || 0);
    var guard = 0;
    while (remaining >= xpForLevel(level) && guard < 500) {
      remaining -= xpForLevel(level);
      level += 1;
      guard += 1;
    }
    return { level: level, xpIntoLevel: remaining, xpNeeded: xpForLevel(level) };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function daysBetweenISO(a, b) {
    var da = new Date(a + 'T00:00:00');
    var db = new Date(b + 'T00:00:00');
    return Math.round((db - da) / 86400000);
  }

  // Called once per completed challenge to update the daily streak.
  function registerDailyPlay() {
    var today = todayISO();
    if (state.lastPlayedDate === today) return;
    if (state.lastPlayedDate) {
      var diff = daysBetweenISO(state.lastPlayedDate, today);
      state.streak = diff === 1 ? state.streak + 1 : 1;
    } else {
      state.streak = 1;
    }
    state.lastPlayedDate = today;
    if (state.streak > state.longestStreak) state.longestStreak = state.streak;
  }

  // Tracks which calendar days had at least one completed challenge, for the
  // Progress screen's week strip. Capped so the array can't grow unbounded.
  function recordPracticeDate() {
    var today = todayISO();
    if (state.practiceDates.indexOf(today) === -1) {
      state.practiceDates.push(today);
      if (state.practiceDates.length > 30) state.practiceDates = state.practiceDates.slice(-30);
    }
  }

  // Adds XP toward today's daily goal, resetting the counter on a new day.
  // Returns true the moment the goal is first reached for the day.
  function registerDailyXp(amount) {
    var today = todayISO();
    if (state.dailyXpDate !== today) {
      state.dailyXpDate = today;
      state.dailyXpEarnedToday = 0;
    }
    var wasComplete = state.dailyXpEarnedToday >= state.dailyGoalXp;
    state.dailyXpEarnedToday += amount;
    var nowComplete = state.dailyXpEarnedToday >= state.dailyGoalXp;
    if (!wasComplete && nowComplete) {
      state.dailyGoalHitCount = (state.dailyGoalHitCount || 0) + 1;
      return true;
    }
    return false;
  }

  /* =========================================================================
     3. AUDIO (Web Audio API — no external files)
     ========================================================================= */

  var audioCtx = null;
  function getAudioCtx() {
    if (!state.settings.soundEnabled) return null;
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // Plays a single tone with a short attack/decay envelope so it doesn't click.
  function playTone(freq, duration, type, gainPeak, delay) {
    var ctx = getAudioCtx();
    if (!ctx) return;
    var startAt = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.18, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  }

  function playSequence(notes) {
    // notes: [{freq, duration, type, gain, delay}]
    notes.forEach(function (n) { playTone(n.freq, n.duration, n.type, n.gain, n.delay); });
  }

  var Sound = {
    correctChar: function () { playTone(720, 0.06, 'sine', 0.09); },
    wrongChar: function () { playTone(140, 0.16, 'square', 0.12); },
    comboTierUp: function () { playSequence([{ freq: 520, duration: 0.09, delay: 0 }, { freq: 780, duration: 0.12, delay: 0.07 }]); },
    heartLost: function () { playSequence([{ freq: 300, duration: 0.14, type: 'sawtooth', gain: 0.1 }, { freq: 180, duration: 0.2, type: 'sawtooth', gain: 0.1, delay: 0.09 }]); },
    challengeComplete: function () {
      playSequence([
        { freq: 523.25, duration: 0.14, delay: 0 },
        { freq: 659.25, duration: 0.14, delay: 0.12 },
        { freq: 783.99, duration: 0.22, delay: 0.24 }
      ]);
    },
    levelUp: function () {
      playSequence([
        { freq: 392.0, duration: 0.12, delay: 0 },
        { freq: 523.25, duration: 0.12, delay: 0.1 },
        { freq: 659.25, duration: 0.12, delay: 0.2 },
        { freq: 987.77, duration: 0.3, delay: 0.3 }
      ]);
    },
    achievement: function () {
      playSequence([
        { freq: 880, duration: 0.09, delay: 0 },
        { freq: 1108.73, duration: 0.09, delay: 0.08 },
        { freq: 1318.51, duration: 0.2, delay: 0.16 }
      ]);
    },
    click: function () { playTone(440, 0.05, 'triangle', 0.07); },
    pause: function () { playTone(330, 0.1, 'triangle', 0.08); }
  };

  /* =========================================================================
     4. DOM REFERENCES + UTILS
     ========================================================================= */

  var $ = function (id) { return document.getElementById(id); };

  var el = {
    topbar: $('topbar'),
    navHomeBtn: $('navHomeBtn'),
    streakCount: $('streakCount'),
    playerLevelBadge: $('playerLevelBadge'),
    miniXpFill: $('miniXpFill'),
    soundToggleBtn: $('soundToggleBtn'),
    hamburgerBtn: $('hamburgerBtn'),
    mobileNav: $('mobileNav'),

    screens: {
      welcome: $('screen-welcome'),
      modes: $('screen-modes'),
      path: $('screen-path'),
      game: $('screen-game'),
      results: $('screen-results'),
      achievements: $('screen-achievements'),
      progress: $('screen-progress'),
      tips: $('screen-tips')
    },

    nameForm: $('nameForm'),
    playerNameInput: $('playerNameInput'),
    nameError: $('nameError'),

    modesPlayerName: $('modesPlayerName'),
    difficultyGroup: $('difficultyGroup'),
    modeGrid: document.querySelector('.mode-grid'),

    questPath: $('questPath'),
    pathCompleteBanner: $('pathCompleteBanner'),
    pathBackBtn: $('pathBackBtn'),
    mascotGame: $('mascotGame'),
    mascotResults: $('mascotResults'),

    gameModeTitle: $('gameModeTitle'),
    gameDiffTag: $('gameDiffTag'),
    heartsDisplay: $('heartsDisplay'),
    statTime: $('statTime'),
    statWpm: $('statWpm'),
    statAccuracy: $('statAccuracy'),
    statMistakes: $('statMistakes'),
    statCombo: $('statCombo'),
    statComboCard: document.querySelector('.stat-combo'),
    statBestWpm: $('statBestWpm'),
    challengeProgressFill: $('challengeProgressFill'),
    comboPop: $('comboPop'),
    sentenceDisplay: $('sentenceDisplay'),
    typingInput: $('typingInput'),
    typingHint: $('typingHint'),

    pauseBtn: $('pauseBtn'),
    restartBtn: $('restartBtn'),
    skipBtn: $('skipBtn'),
    menuBtn: $('menuBtn'),
    pauseOverlay: $('pauseOverlay'),
    resumeBtn: $('resumeBtn'),
    confettiLayer: $('confettiLayer'),

    resultsTitle: $('resultsTitle'),
    resultsSubtitle: $('resultsSubtitle'),
    starsRow: $('starsRow'),
    resWpm: $('resWpm'),
    resAccuracy: $('resAccuracy'),
    resTime: $('resTime'),
    resMistakes: $('resMistakes'),
    resCombo: $('resCombo'),
    resXp: $('resXp'),
    accuracyGoalBanner: $('accuracyGoalBanner'),
    levelUpBanner: $('levelUpBanner'),
    levelUpNumber: $('levelUpNumber'),
    motivationMessages: $('motivationMessages'),
    unlockedAchievements: $('unlockedAchievements'),
    unlockedList: $('unlockedList'),
    nextChallengeBtn: $('nextChallengeBtn'),
    tryAgainBtn: $('tryAgainBtn'),
    changeModeBtn: $('changeModeBtn'),
    resultsMenuBtn: $('resultsMenuBtn'),

    achievementsGrid: $('achievementsGrid'),
    achievementsProgress: $('achievementsProgress'),

    progressPlayerName: $('progressPlayerName'),
    progressLevelLabel: $('progressLevelLabel'),
    xpFillLg: $('xpFillLg'),
    xpCaption: $('xpCaption'),
    progBestWpm: $('progBestWpm'),
    progBestAccuracy: $('progBestAccuracy'),
    progTotalChallenges: $('progTotalChallenges'),
    progTotalWords: $('progTotalWords'),
    progTotalTime: $('progTotalTime'),
    progStreak: $('progStreak'),
    progLongestStreak: $('progLongestStreak'),
    progTotalStars: $('progTotalStars'),
    historyChart: $('historyChart'),
    resetProgressBtn: $('resetProgressBtn'),

    goalRingFill: $('goalRingFill'),
    goalRingValue: $('goalRingValue'),
    goalRingTarget: $('goalRingTarget'),
    streakStrip: $('streakStrip'),

    tipsGrid: $('tipsGrid'),

    srLiveRegion: $('srLiveRegion'),
    toastContainer: $('toastContainer')
  };

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function formatTime(totalSeconds) {
    var s = Math.max(0, Math.round(totalSeconds));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }
  function announce(msg) { el.srLiveRegion.textContent = msg; }
  function pickRandom(arr, excludeText) {
    if (arr.length === 0) return null;
    if (arr.length === 1) return arr[0];
    var choice;
    var guard = 0;
    do {
      choice = arr[Math.floor(Math.random() * arr.length)];
      guard += 1;
    } while (excludeText && choice.text === excludeText && guard < 20);
    return choice;
  }

  // ---- Mascot "Kip" mood control ----
  var MOOD_CLASSES = ['mood-idle', 'mood-happy', 'mood-sad', 'mood-celebrate'];
  function setMascotMood(mascotEl, mood) {
    if (!mascotEl) return;
    MOOD_CLASSES.forEach(function (c) { mascotEl.classList.remove(c); });
    mascotEl.classList.add('mood-' + mood);
  }
  function pulseMascot(mascotEl) {
    if (!mascotEl) return;
    mascotEl.classList.remove('kip-pulse');
    void mascotEl.offsetWidth; // restart the animation
    mascotEl.classList.add('kip-pulse');
  }
  var mascotIdleTimer = null;
  function reactMascot(mascotEl, mood) {
    setMascotMood(mascotEl, mood);
    pulseMascot(mascotEl);
    window.clearTimeout(mascotIdleTimer);
    mascotIdleTimer = window.setTimeout(function () { setMascotMood(mascotEl, 'idle'); }, 1500);
  }

  /* =========================================================================
     5. SCREEN NAVIGATION
     ========================================================================= */

  var currentScreen = 'welcome';

  function showScreen(name) {
    Object.keys(el.screens).forEach(function (key) {
      el.screens[key].hidden = key !== name;
    });
    currentScreen = name;
    el.topbar.hidden = name === 'welcome';
    closeMobileNav();

    document.querySelectorAll('.navlink').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.nav === name || (name === 'game' && btn.dataset.nav === 'modes') || (name === 'results' && btn.dataset.nav === 'modes'));
    });

    if (name === 'achievements') renderAchievements();
    if (name === 'progress') renderProgress();
    if (name === 'tips') renderTips();
    if (name === 'path') renderPath();
    if (name === 'modes') el.modesPlayerName.textContent = state.playerName || 'Champion';

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function navigateTo(name) {
    if (currentScreen === 'game') stopChallenge(false);
    showScreen(name);
  }

  function closeMobileNav() {
    el.mobileNav.hidden = true;
    el.hamburgerBtn.setAttribute('aria-expanded', 'false');
  }

  document.querySelectorAll('[data-nav]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      Sound.click();
      navigateTo(btn.dataset.nav);
    });
  });

  el.navHomeBtn.addEventListener('click', function () {
    Sound.click();
    navigateTo(hasStartedPlaying ? 'modes' : 'welcome');
  });

  el.hamburgerBtn.addEventListener('click', function () {
    var isOpen = !el.mobileNav.hidden;
    el.mobileNav.hidden = isOpen;
    el.hamburgerBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  /* =========================================================================
     6. WELCOME / NAME FORM
     ========================================================================= */

  var hasStartedPlaying = false;

  el.nameForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = el.playerNameInput.value.trim();
    if (!name) {
      el.nameError.textContent = 'Please enter a name so we can track your progress.';
      el.playerNameInput.classList.add('input-error');
      el.playerNameInput.focus();
      return;
    }
    if (name.length > 20) name = name.slice(0, 20);
    el.playerNameInput.classList.remove('input-error');
    el.nameError.textContent = '';
    state.playerName = name;
    saveState();
    hasStartedPlaying = true;
    Sound.click();
    refreshHeader();
    showScreen('modes');
  });

  el.playerNameInput.addEventListener('input', function () {
    if (el.nameError.textContent) {
      el.nameError.textContent = '';
      el.playerNameInput.classList.remove('input-error');
    }
  });

  /* =========================================================================
     7. MODE SELECTION
     ========================================================================= */

  var selectedDifficulty = 'easy';

  el.difficultyGroup.addEventListener('click', function (e) {
    var btn = e.target.closest('.diff-btn');
    if (!btn) return;
    selectedDifficulty = btn.dataset.difficulty;
    document.querySelectorAll('.diff-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === btn));
    });
    Sound.click();
  });

  document.querySelectorAll('.mode-card').forEach(function (card) {
    card.addEventListener('click', function () {
      Sound.click();
      if (card.dataset.mode === 'beginner') {
        showScreen('path');
      } else {
        startChallenge(card.dataset.mode, selectedDifficulty);
      }
    });
  });

  el.pathBackBtn.addEventListener('click', function () {
    Sound.click();
    showScreen('modes');
  });

  // Renders the winding node path for Beginner Lessons: each node unlocks
  // once the previous one has been completed at least once.
  function renderPath() {
    el.questPath.innerHTML = '';
    var stars = state.beginnerPathStars || [];
    BEGINNER_SENTENCES.forEach(function (sentence, i) {
      var earned = stars[i] || 0;
      var unlocked = i === 0 || (stars[i - 1] || 0) > 0;
      var node = document.createElement('button');
      node.type = 'button';
      node.className = 'path-node' +
        (unlocked ? '' : ' locked') +
        (earned > 0 ? ' done' : '') +
        (unlocked && earned === 0 ? ' next' : '');
      node.disabled = !unlocked;
      node.setAttribute('aria-label', 'Step ' + (i + 1) + (unlocked ? '' : ' (locked)') + (earned ? ', ' + earned + ' stars earned' : ''));
      node.innerHTML =
        '<span class="path-node-inner">' + (unlocked ? (i + 1) : '🔒') + '</span>' +
        '<span class="path-node-stars">' + (earned > 0 ? '⭐'.repeat(earned) : '') + '</span>';
      if (unlocked) {
        node.addEventListener('click', function () { Sound.click(); startPathNode(i); });
      }
      el.questPath.appendChild(node);
    });
    var completedCount = stars.filter(Boolean).length;
    el.pathCompleteBanner.hidden = completedCount < BEGINNER_SENTENCES.length;
  }

  /* =========================================================================
     8. GAME ENGINE
     ========================================================================= */

  var MODE_META = {
    beginner: { label: 'Beginner Lessons', category: 'beginner', baseTimeMult: 1.3 },
    speedSprint: { label: 'Speed Sprint', category: 'general', baseTimeMult: null }, // fixed 30s
    accuracyChallenge: { label: 'Accuracy Challenge', category: 'general', baseTimeMult: 1.5 },
    endless: { label: 'Endless Practice', category: 'general', baseTimeMult: null } // untimed per-sentence
  };
  var BASE_TIME = { easy: 60, medium: 45, hard: 30 };
  var SPEED_SPRINT_DURATION = 30;

  // Live game session state.
  var game = {
    mode: null,
    difficulty: 'easy',
    target: '',
    typed: '',
    startTime: null,
    elapsedBeforePause: 0,
    timerId: null,
    status: 'idle', // idle | ready | active | paused | finished
    mistakes: 0,
    correctCount: 0,
    typedCount: 0,
    combo: 0,
    maxCombo: 0,
    comboTier: 1,
    hearts: 3,
    timeLimit: null, // seconds, null = untimed
    lastSentenceText: '',
    endlessSentencesCompleted: 0,
    usedSentencePool: [],
    pathNodeIndex: null // set when this challenge is a Beginner Quest Path step
  };

  // True while the player is inside the Quest Path flow, so Menu/Home return
  // to the path overview instead of the general mode-select screen.
  var inPathContext = false;

  function getSentencePool(mode, difficulty) {
    var category = MODE_META[mode].category;
    return SENTENCES.filter(function (s) { return s.category === category && s.difficulty === difficulty; });
  }

  function buildTarget(mode, difficulty) {
    if (mode === 'speedSprint') {
      // Long streamed text so 30s of fast typing never runs out.
      var pool = getSentencePool(mode, difficulty);
      var parts = [];
      var lastText = '';
      for (var i = 0; i < 8; i++) {
        var pick = pickRandom(pool, lastText);
        if (!pick) break;
        parts.push(pick.text);
        lastText = pick.text;
      }
      return parts.join(' ');
    }
    var pool = getSentencePool(mode, difficulty);
    var pick = pickRandom(pool, game.lastSentenceText);
    return pick ? pick.text : 'The quick brown fox jumps over the lazy dog.';
  }

  function computeTimeLimit(mode, difficulty) {
    if (mode === 'speedSprint') return SPEED_SPRINT_DURATION;
    if (mode === 'endless') return null;
    var mult = MODE_META[mode].baseTimeMult || 1;
    return Math.round(BASE_TIME[difficulty] * mult);
  }

  function startChallenge(mode, difficulty) {
    inPathContext = false;
    beginChallenge(mode, difficulty, buildTarget(mode, difficulty), null);
  }

  function startPathNode(index) {
    var sentence = BEGINNER_SENTENCES[index];
    if (!sentence) return;
    inPathContext = true;
    beginChallenge('beginner', sentence.difficulty, sentence.text, index);
  }

  function restartCurrentChallenge() {
    if (game.pathNodeIndex != null) {
      startPathNode(game.pathNodeIndex);
    } else {
      startChallenge(game.mode, game.difficulty);
    }
  }

  function beginChallenge(mode, difficulty, target, pathIndex) {
    hasStartedPlaying = true;
    game.mode = mode;
    game.difficulty = difficulty;
    game.target = target;
    game.pathNodeIndex = pathIndex;
    game.lastSentenceText = game.target;
    game.typed = '';
    game.startTime = null;
    game.elapsedBeforePause = 0;
    game.status = 'ready';
    game.mistakes = 0;
    game.correctCount = 0;
    game.typedCount = 0;
    game.combo = 0;
    game.maxCombo = 0;
    game.comboTier = 1;
    game.hearts = 3;
    game.timeLimit = computeTimeLimit(mode, difficulty);
    game.endlessSentencesCompleted = 0;
    previousValue = '';

    el.gameModeTitle.textContent = pathIndex != null
      ? MODE_META[mode].label + ' · Step ' + (pathIndex + 1) + '/' + BEGINNER_SENTENCES.length
      : MODE_META[mode].label;
    el.gameDiffTag.textContent = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    el.skipBtn.hidden = mode === 'speedSprint' || pathIndex != null;
    el.pauseBtn.textContent = '⏸ Pause';
    el.pauseOverlay.hidden = true;
    setMascotMood(el.mascotGame, 'idle');

    renderHearts();
    el.statCombo.textContent = 'x1';
    el.statComboCard.classList.remove('combo-hot');
    updateLiveStats();
    el.challengeProgressFill.style.width = '0%';
    el.typingInput.disabled = false;
    el.typingInput.value = '';
    el.typingInput.maxLength = game.target.length;

    renderSentence();
    showScreen('game');
    el.typingInput.focus();
  }

  function renderHearts() {
    var hearts = el.heartsDisplay.querySelectorAll('.heart');
    hearts.forEach(function (h, idx) {
      var lost = idx >= game.hearts;
      h.classList.toggle('lost', lost);
    });
    el.heartsDisplay.setAttribute('aria-label', game.hearts + ' lives remaining');
  }

  function renderSentence() {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < game.target.length; i++) {
      var ch = game.target[i];
      var span = document.createElement('span');
      span.className = 'char' + (ch === ' ' ? ' space' : '');
      span.textContent = ch;
      frag.appendChild(span);
    }
    el.sentenceDisplay.innerHTML = '';
    el.sentenceDisplay.appendChild(frag);
    charSpans = el.sentenceDisplay.querySelectorAll('.char');
    markCurrentChar(0);
  }

  var charSpans = null;
  function markCurrentChar(index) {
    if (!charSpans || charSpans.length !== game.target.length) {
      charSpans = el.sentenceDisplay.querySelectorAll('.char');
    }
    charSpans.forEach(function (span, i) {
      span.classList.remove('current');
      if (i === index) span.classList.add('current');
    });
    var currentSpan = charSpans[index];
    if (currentSpan && currentSpan.scrollIntoView) {
      currentSpan.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  function updateComboDisplay() {
    var tier = 1 + Math.floor(game.combo / 10);
    if (tier > 4) tier = 4;
    el.statCombo.textContent = 'x' + tier;
    el.statComboCard.classList.toggle('combo-hot', tier >= 3);
    if (tier !== game.comboTier) {
      game.comboTier = tier;
      if (tier > 1) {
        Sound.comboTierUp();
        popCombo('Combo x' + tier + '!');
        reactMascot(el.mascotGame, 'celebrate');
      }
    }
  }

  function popCombo(text) {
    el.comboPop.textContent = text;
    el.comboPop.classList.remove('show');
    // Force reflow so the animation can restart.
    void el.comboPop.offsetWidth;
    el.comboPop.classList.add('show');
  }

  function currentWpmAccuracy() {
    var elapsedSec = getElapsedSeconds();
    var minutes = Math.max(elapsedSec / 60, 1 / 60);
    var wpm = Math.round((game.typedCount / 5) / minutes);
    var accuracy = game.typedCount > 0 ? Math.round((game.correctCount / game.typedCount) * 100) : 100;
    return { wpm: isFinite(wpm) ? Math.max(0, wpm) : 0, accuracy: accuracy, elapsedSec: elapsedSec };
  }

  function getElapsedSeconds() {
    if (!game.startTime) return game.elapsedBeforePause;
    return game.elapsedBeforePause + (Date.now() - game.startTime) / 1000;
  }

  function updateLiveStats() {
    var stats = currentWpmAccuracy();
    el.statTime.textContent = formatTime(game.timeLimit != null ? Math.max(0, game.timeLimit - stats.elapsedSec) : stats.elapsedSec);
    el.statWpm.textContent = stats.wpm;
    el.statAccuracy.textContent = stats.accuracy + '%';
    el.statMistakes.textContent = game.mistakes;
    el.statBestWpm.textContent = Math.max(state.bestWPM, stats.wpm);

    if (game.mode !== 'endless') {
      var pct = game.target.length ? clamp((game.typed.length / game.target.length) * 100, 0, 100) : 0;
      el.challengeProgressFill.style.width = pct + '%';
    } else if (game.timeLimit == null) {
      el.challengeProgressFill.style.width = '100%';
    }
  }

  function startTimerLoop() {
    stopTimerLoop();
    game.timerId = window.setInterval(function () {
      updateLiveStats();
      if (game.timeLimit != null) {
        var remaining = game.timeLimit - getElapsedSeconds();
        if (remaining <= 0) {
          finishChallenge('timeUp');
        }
      }
    }, 200);
  }
  function stopTimerLoop() {
    if (game.timerId) {
      window.clearInterval(game.timerId);
      game.timerId = null;
    }
  }

  // Core typing handler — compares input.value against the target text.
  var previousValue = '';
  el.typingInput.addEventListener('input', function () {
    if (game.status === 'finished' || game.status === 'paused') return;
    var value = el.typingInput.value;

    if (game.status === 'ready') {
      game.status = 'active';
      game.startTime = Date.now();
      startTimerLoop();
    }

    var isBackspace = value.length < previousValue.length;
    if (!isBackspace && value.length > previousValue.length) {
      // Score every newly-added character (normally just one per keystroke,
      // but this stays correct even if an input method delivers several at once).
      var hadMistake = false;
      for (var idx = previousValue.length; idx < value.length; idx++) {
        var typedChar = value[idx];
        var targetChar = game.target[idx];
        game.typedCount += 1;
        if (typedChar === targetChar) {
          game.correctCount += 1;
          game.combo += 1;
          if (game.combo > game.maxCombo) game.maxCombo = game.combo;
          Sound.correctChar();
        } else {
          game.mistakes += 1;
          game.combo = 0;
          loseHeart();
          Sound.wrongChar();
          hadMistake = true;
        }
      }
      if (hadMistake) {
        el.typingInput.classList.add('shake');
        window.setTimeout(function () { el.typingInput.classList.remove('shake'); }, 350);
        reactMascot(el.mascotGame, 'sad');
      } else {
        reactMascot(el.mascotGame, 'happy');
      }
      updateComboDisplay();
    }

    game.typed = value;
    previousValue = value;
    updateCharMarks();
    markCurrentChar(value.length);
    updateLiveStats();

    if (value.length >= game.target.length) {
      finishChallenge('completed');
    } else if (game.mode === 'speedSprint' && value.length > game.target.length - 40) {
      extendSpeedSprintTarget();
    }
  });

  function extendSpeedSprintTarget() {
    var pool = getSentencePool('speedSprint', game.difficulty);
    var pick = pickRandom(pool, game.lastSentenceText);
    if (!pick) return;
    game.lastSentenceText = pick.text;
    game.target += ' ' + pick.text;
    el.typingInput.maxLength = game.target.length;
    renderSentence();
    // Re-apply already-typed marks after re-render.
    updateCharMarks();
    markCurrentChar(game.typed.length);
  }

  function updateCharMarks() {
    if (!charSpans || charSpans.length !== game.target.length) {
      charSpans = el.sentenceDisplay.querySelectorAll('.char');
    }
    var typed = game.typed;
    for (var i = 0; i < charSpans.length; i++) {
      var span = charSpans[i];
      if (i < typed.length) {
        var ok = typed[i] === game.target[i];
        span.classList.toggle('correct', ok);
        span.classList.toggle('incorrect', !ok);
      } else {
        span.classList.remove('correct', 'incorrect');
      }
    }
  }

  function loseHeart() {
    if (game.hearts <= 0) return;
    game.hearts -= 1;
    renderHearts();
    var hearts = el.heartsDisplay.querySelectorAll('.heart');
    var lostHeart = hearts[game.hearts];
    if (lostHeart) {
      lostHeart.classList.remove('lost');
      void lostHeart.offsetWidth;
      lostHeart.classList.add('lost');
    }
    if (game.hearts === 0) Sound.heartLost();
  }

  // Prevent copy/paste/drag into the typing field.
  ['paste', 'copy', 'cut', 'drop'].forEach(function (evt) {
    el.typingInput.addEventListener(evt, function (e) { e.preventDefault(); });
  });
  el.typingInput.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---- Controls: pause / resume / restart / skip / menu ----
  el.pauseBtn.addEventListener('click', function () {
    if (game.status === 'active') pauseChallenge();
    else if (game.status === 'paused') resumeChallenge();
  });
  el.resumeBtn.addEventListener('click', resumeChallenge);

  function pauseChallenge() {
    if (game.status !== 'active') return;
    game.status = 'paused';
    game.elapsedBeforePause = getElapsedSeconds();
    game.startTime = null;
    stopTimerLoop();
    el.pauseOverlay.hidden = false;
    el.pauseBtn.textContent = '▶ Resume';
    el.typingInput.disabled = true;
    Sound.pause();
  }
  function resumeChallenge() {
    if (game.status !== 'paused') return;
    game.status = 'active';
    game.startTime = Date.now();
    startTimerLoop();
    el.pauseOverlay.hidden = true;
    el.pauseBtn.textContent = '⏸ Pause';
    el.typingInput.disabled = false;
    el.typingInput.focus();
  }

  el.restartBtn.addEventListener('click', function () {
    Sound.click();
    restartCurrentChallenge();
  });

  el.skipBtn.addEventListener('click', function () {
    Sound.click();
    startChallenge(game.mode, game.difficulty);
  });

  function backToHub() {
    showScreen(inPathContext ? 'path' : 'modes');
  }

  el.menuBtn.addEventListener('click', function () {
    Sound.click();
    stopChallenge(false);
    backToHub();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && currentScreen === 'game') {
      if (game.status === 'active') pauseChallenge();
      else if (game.status === 'paused') resumeChallenge();
    }
  });

  function stopChallenge(finished) {
    stopTimerLoop();
    if (!finished) {
      game.status = 'idle';
    }
  }

  /* =========================================================================
     9. FINISHING A CHALLENGE + RESULTS
     ========================================================================= */

  var lastResult = null;

  function finishChallenge(reason) {
    if (game.status === 'finished') return;
    game.status = 'finished';
    stopTimerLoop();
    el.typingInput.disabled = true;

    // Endless mode: celebrate briefly then auto-advance to a fresh sentence
    // instead of ending the whole session.
    if (game.mode === 'endless' && reason === 'completed') {
      game.endlessSentencesCompleted += 1;
      spawnConfetti(18);
      Sound.challengeComplete();
      var priorTyped = game.typedCount;
      var priorCorrect = game.correctCount;
      var priorMistakes = game.mistakes;
      var priorElapsed = getElapsedSeconds();
      var priorMaxCombo = game.maxCombo;
      window.setTimeout(function () {
        if (currentScreen !== 'game') return;
        var nextTarget = buildTarget('endless', game.difficulty);
        game.lastSentenceText = nextTarget;
        game.target = nextTarget;
        game.typed = '';
        previousValue = '';
        game.status = 'active';
        game.startTime = Date.now();
        game.elapsedBeforePause = priorElapsed;
        game.typedCount = priorTyped;
        game.correctCount = priorCorrect;
        game.mistakes = priorMistakes;
        game.maxCombo = priorMaxCombo;
        el.typingInput.disabled = false;
        el.typingInput.value = '';
        el.typingInput.maxLength = game.target.length;
        renderSentence();
        startTimerLoop();
        el.typingInput.focus();
      }, 900);
      return;
    }

    var stats = currentWpmAccuracy();
    var elapsedSec = stats.elapsedSec;
    var wordsTyped = Math.round(game.typedCount / 5);
    var isNewRecordWpm = stats.wpm > state.bestWPM;
    var isNewRecordAccuracy = stats.accuracy > state.bestAccuracy;

    var stars = 0;
    if (game.typedCount > 0) {
      stars = 1;
      if (stats.accuracy >= 85) stars += 1;
      if (stats.accuracy >= 97 && game.hearts >= 2) stars += 1;
    }

    var xpEarned = Math.round(
      game.correctCount * 1 +
      stats.wpm * 0.5 +
      (stats.accuracy >= 95 ? 50 : stats.accuracy >= 90 ? 25 : 0) +
      game.maxCombo * 0.5
    );
    xpEarned = Math.max(5, xpEarned);

    var levelBefore = getLevelInfo(state.xp).level;
    state.xp += xpEarned;
    var levelInfo = getLevelInfo(state.xp);
    var leveledUp = levelInfo.level > levelBefore;

    if (stats.wpm > state.bestWPM) state.bestWPM = stats.wpm;
    if (stats.accuracy > state.bestAccuracy) state.bestAccuracy = stats.accuracy;
    if (game.maxCombo > state.maxCombo) state.maxCombo = game.maxCombo;
    state.totalChallenges += 1;
    state.totalWordsTyped += wordsTyped;
    state.totalTimePracticed += Math.round(elapsedSec);
    state.totalStars += stars;
    if (stats.accuracy === 100 && game.hearts === 3) state.hadFlawlessRun = true;

    if (game.pathNodeIndex != null) {
      if (stars > (state.beginnerPathStars[game.pathNodeIndex] || 0)) {
        state.beginnerPathStars[game.pathNodeIndex] = stars;
      }
    }

    registerDailyPlay();
    recordPracticeDate();
    var goalJustHit = registerDailyXp(xpEarned);

    state.history.push({
      date: todayISO(),
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      mode: game.mode,
      difficulty: game.difficulty,
      stars: stars
    });
    if (state.history.length > 12) state.history = state.history.slice(-12);

    var newlyUnlocked = ACHIEVEMENTS.filter(function (a) {
      return !state.achievements[a.id] && a.condition(state);
    });
    newlyUnlocked.forEach(function (a) { state.achievements[a.id] = true; });

    saveState();
    refreshHeader();

    lastResult = {
      mode: game.mode, difficulty: game.difficulty, wpm: stats.wpm, accuracy: stats.accuracy,
      elapsedSec: elapsedSec, mistakes: game.mistakes, maxCombo: game.maxCombo, hearts: game.hearts,
      stars: stars, xpEarned: xpEarned, leveledUp: leveledUp, level: levelInfo.level,
      isNewRecordWpm: isNewRecordWpm, isNewRecordAccuracy: isNewRecordAccuracy,
      newlyUnlocked: newlyUnlocked, reason: reason, typedCount: game.typedCount,
      pathNodeIndex: game.pathNodeIndex, goalJustHit: goalJustHit
    };

    spawnConfetti(28);
    Sound.challengeComplete();
    if (leveledUp) window.setTimeout(function () { Sound.levelUp(); }, 500);
    if (newlyUnlocked.length) window.setTimeout(function () { Sound.achievement(); }, 900);
    if (goalJustHit) window.setTimeout(function () { showToast('🥅 Daily goal reached! Amazing work.', 'success'); }, 300);

    window.setTimeout(function () { renderResults(lastResult); showScreen('results'); }, 550);
  }

  function renderResults(r) {
    var passed95 = r.accuracy >= 95;
    if (r.mode === 'accuracyChallenge') {
      el.resultsTitle.textContent = passed95 ? '🎯 Accuracy Goal Reached!' : 'Almost There!';
    } else if (r.reason === 'timeUp') {
      el.resultsTitle.textContent = "⏰ Time's Up!";
    } else {
      el.resultsTitle.textContent = '🎉 Challenge Complete!';
    }
    el.resultsSubtitle.textContent = r.pathNodeIndex != null
      ? MODE_META[r.mode].label + ' · Step ' + (r.pathNodeIndex + 1) + '/' + BEGINNER_SENTENCES.length
      : MODE_META[r.mode].label + ' · ' + r.difficulty.charAt(0).toUpperCase() + r.difficulty.slice(1);

    el.starsRow.querySelectorAll('.star').forEach(function (s, idx) {
      s.classList.toggle('earned', idx < r.stars);
    });

    var bigWin = r.stars >= 3 || r.leveledUp;
    document.getElementById('screen-results').querySelector('.results-card').classList.toggle('celebrate-mode', bigWin);
    setMascotMood(el.mascotResults, r.stars >= 2 ? 'celebrate' : r.stars >= 1 ? 'happy' : 'sad');
    if (bigWin) pulseMascot(el.mascotResults);

    el.resWpm.textContent = r.wpm;
    el.resAccuracy.textContent = r.accuracy + '%';
    el.resTime.textContent = formatTime(r.elapsedSec);
    el.resMistakes.textContent = r.mistakes;
    el.resCombo.textContent = 'x' + Math.min(4, 1 + Math.floor(r.maxCombo / 10));
    el.resXp.textContent = '+' + r.xpEarned + ' XP';

    if (r.mode === 'accuracyChallenge') {
      el.accuracyGoalBanner.hidden = false;
      el.accuracyGoalBanner.className = 'accuracy-goal ' + (passed95 ? 'pass' : 'fail');
      el.accuracyGoalBanner.textContent = passed95
        ? 'You hit the 95% accuracy goal — excellent control!'
        : 'Goal was 95% accuracy — you reached ' + r.accuracy + '%. Try again!';
    } else {
      el.accuracyGoalBanner.hidden = true;
    }

    if (r.leveledUp) {
      el.levelUpBanner.hidden = false;
      el.levelUpNumber.textContent = 'Level ' + r.level;
    } else {
      el.levelUpBanner.hidden = true;
    }

    var messages = [];
    if (r.isNewRecordWpm && r.wpm > 0) messages.push('🚀 New speed record!');
    if (r.accuracy === 100) messages.push('💯 Perfect accuracy!');
    if (r.maxCombo >= 10) messages.push('🎵 Great rhythm!');
    if (r.hearts === 3 && r.typedCount > 0) messages.push('🛡️ Flawless run — no hearts lost!');
    if (messages.length === 0) messages.push(r.typedCount === 0 ? 'Give it a go — start typing next time!' : '👍 Keep going!');
    el.motivationMessages.innerHTML = '';
    messages.forEach(function (m) {
      var div = document.createElement('div');
      div.className = 'msg';
      div.textContent = m;
      el.motivationMessages.appendChild(div);
    });
    announce(messages.join('. '));

    if (r.newlyUnlocked.length) {
      el.unlockedAchievements.hidden = false;
      el.unlockedList.innerHTML = '';
      r.newlyUnlocked.forEach(function (a) {
        var badge = document.createElement('div');
        badge.className = 'unlocked-badge';
        badge.innerHTML = '<span aria-hidden="true">' + a.icon + '</span> ' + escapeHtml(a.name);
        el.unlockedList.appendChild(badge);
      });
    } else {
      el.unlockedAchievements.hidden = true;
    }
  }

  el.nextChallengeBtn.addEventListener('click', function () {
    Sound.click();
    if (lastResult.pathNodeIndex != null) {
      var next = lastResult.pathNodeIndex + 1;
      if (next < BEGINNER_SENTENCES.length) {
        startPathNode(next);
      } else {
        showScreen('path');
      }
    } else {
      startChallenge(lastResult.mode, lastResult.difficulty);
    }
  });
  el.tryAgainBtn.addEventListener('click', function () {
    Sound.click();
    if (lastResult.pathNodeIndex != null) {
      startPathNode(lastResult.pathNodeIndex);
    } else {
      startChallenge(lastResult.mode, lastResult.difficulty);
    }
  });
  el.changeModeBtn.addEventListener('click', function () {
    Sound.click();
    showScreen('modes');
  });
  el.resultsMenuBtn.addEventListener('click', function () {
    Sound.click();
    backToHub();
  });

  /* =========================================================================
     10. ACHIEVEMENTS SCREEN
     ========================================================================= */

  function renderAchievements() {
    el.achievementsGrid.innerHTML = '';
    var unlockedCount = 0;
    ACHIEVEMENTS.forEach(function (a) {
      var unlocked = !!state.achievements[a.id];
      if (unlocked) unlockedCount += 1;
      var card = document.createElement('div');
      card.className = 'badge-card' + (unlocked ? '' : ' locked');
      card.innerHTML =
        '<div class="badge-icon" aria-hidden="true">' + (unlocked ? a.icon : '🔒') + '</div>' +
        '<div class="badge-name">' + escapeHtml(a.name) + '</div>' +
        '<div class="badge-desc">' + escapeHtml(a.desc) + '</div>' +
        (unlocked ? '' : '<div class="badge-lock">Locked</div>');
      el.achievementsGrid.appendChild(card);
    });
    el.achievementsProgress.textContent = unlockedCount + ' / ' + ACHIEVEMENTS.length + ' unlocked';
  }

  /* =========================================================================
     11. PROGRESS SCREEN
     ========================================================================= */

  function renderProgress() {
    var levelInfo = getLevelInfo(state.xp);
    el.progressPlayerName.textContent = state.playerName || 'Champion';
    el.progressLevelLabel.textContent = 'Level ' + levelInfo.level;
    var pct = clamp((levelInfo.xpIntoLevel / levelInfo.xpNeeded) * 100, 0, 100);
    el.xpFillLg.style.width = pct + '%';
    el.xpCaption.textContent = levelInfo.xpIntoLevel + ' / ' + levelInfo.xpNeeded + ' XP to next level';

    el.progBestWpm.textContent = state.bestWPM;
    el.progBestAccuracy.textContent = state.bestAccuracy + '%';
    el.progTotalChallenges.textContent = state.totalChallenges;
    el.progTotalWords.textContent = state.totalWordsTyped;
    el.progTotalTime.textContent = Math.round(state.totalTimePracticed / 60) + 'm';
    el.progStreak.textContent = state.streak + ' 🔥';
    el.progLongestStreak.textContent = state.longestStreak + ' 🔥';
    el.progTotalStars.textContent = state.totalStars + ' ⭐';

    el.historyChart.innerHTML = '';
    if (state.history.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.id = 'historyEmpty';
      empty.textContent = 'Complete a challenge to see your WPM history here.';
      el.historyChart.appendChild(empty);
    } else {
      var maxWpm = Math.max.apply(null, state.history.map(function (h) { return h.wpm; }).concat([1]));
      state.history.forEach(function (h) {
        var wrap = document.createElement('div');
        wrap.className = 'history-bar-wrap';
        var bar = document.createElement('div');
        bar.className = 'history-bar';
        bar.style.height = clamp((h.wpm / maxWpm) * 100, 4, 100) + '%';
        bar.title = h.wpm + ' WPM · ' + h.accuracy + '% · ' + h.mode;
        var label = document.createElement('span');
        label.className = 'history-bar-label';
        label.textContent = h.wpm;
        wrap.appendChild(bar);
        wrap.appendChild(label);
        el.historyChart.appendChild(wrap);
      });
    }

    renderDailyGoal();
    renderStreakStrip();
  }

  var GOAL_RING_R = 42;
  var GOAL_RING_CIRC = 2 * Math.PI * GOAL_RING_R;
  function renderDailyGoal() {
    var today = todayISO();
    var earned = state.dailyXpDate === today ? state.dailyXpEarnedToday : 0;
    var goal = state.dailyGoalXp || 50;
    var pct = clamp(earned / goal, 0, 1);
    el.goalRingFill.style.strokeDasharray = String(GOAL_RING_CIRC);
    el.goalRingFill.style.strokeDashoffset = String(GOAL_RING_CIRC * (1 - pct));
    el.goalRingValue.textContent = earned;
    el.goalRingTarget.textContent = goal;
    document.querySelectorAll('.goal-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.goal) === goal));
    });
  }

  function renderStreakStrip() {
    el.streakStrip.innerHTML = '';
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var practiced = state.practiceDates.indexOf(iso) !== -1;
      var box = document.createElement('div');
      box.className = 'streak-day' + (practiced ? ' lit' : '') + (i === 0 ? ' today' : '');
      box.innerHTML =
        '<span class="streak-day-flame" aria-hidden="true">' + (practiced ? '🔥' : '·') + '</span>' +
        '<span class="streak-day-label">' + escapeHtml(d.toLocaleDateString(undefined, { weekday: 'narrow' })) + '</span>';
      box.setAttribute('title', iso + (practiced ? ' — practiced' : ' — no practice'));
      el.streakStrip.appendChild(box);
    }
  }

  document.querySelectorAll('.goal-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.dailyGoalXp = Number(b.dataset.goal);
      saveState();
      renderDailyGoal();
      Sound.click();
    });
  });

  el.resetProgressBtn.addEventListener('click', function () {
    var confirmed = window.confirm('Reset all TypeQuest progress? This cannot be undone.');
    if (!confirmed) return;
    var name = state.playerName;
    state = defaultState();
    state.playerName = name;
    saveState();
    refreshHeader();
    renderProgress();
    showToast('Progress has been reset.', 'success');
  });

  /* =========================================================================
     12. TIPS SCREEN
     ========================================================================= */

  function renderTips() {
    if (el.tipsGrid.children.length) return; // static content, render once
    TIPS.forEach(function (t) {
      var card = document.createElement('div');
      card.className = 'tip-card';
      card.innerHTML =
        '<div class="tip-icon" aria-hidden="true">' + t.icon + '</div>' +
        '<div><div class="tip-title">' + escapeHtml(t.title) + '</div>' +
        '<div class="tip-text">' + escapeHtml(t.text) + '</div></div>';
      el.tipsGrid.appendChild(card);
    });
  }

  /* =========================================================================
     13. HEADER / TOASTS / CONFETTI
     ========================================================================= */

  function refreshHeader() {
    var levelInfo = getLevelInfo(state.xp);
    el.playerLevelBadge.textContent = 'Lv ' + levelInfo.level;
    var pct = clamp((levelInfo.xpIntoLevel / levelInfo.xpNeeded) * 100, 0, 100);
    el.miniXpFill.style.width = pct + '%';
    el.streakCount.textContent = state.streak;
  }

  el.soundToggleBtn.addEventListener('click', function () {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    el.soundToggleBtn.textContent = state.settings.soundEnabled ? '🔊' : '🔇';
    el.soundToggleBtn.setAttribute('aria-pressed', String(state.settings.soundEnabled));
    el.soundToggleBtn.setAttribute('aria-label', state.settings.soundEnabled ? 'Sound on. Toggle sound off.' : 'Sound off. Toggle sound on.');
    saveState();
    if (state.settings.soundEnabled) Sound.click();
  });

  function showToast(message, type) {
    var toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' toast-' + type : '');
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    window.setTimeout(function () { toast.remove(); }, 3000);
  }

  var CONFETTI_COLORS = ['#3fb1ff', '#a855f7', '#ffd93d', '#33e08a', '#ff5c72'];
  function spawnConfetti(count) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (var i = 0; i < count; i++) {
      var piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      piece.style.animationDuration = (1.6 + Math.random() * 1.2) + 's';
      piece.style.animationDelay = (Math.random() * 0.4) + 's';
      piece.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
      el.confettiLayer.appendChild(piece);
      (function (p) {
        window.setTimeout(function () { p.remove(); }, 3200);
      })(piece);
    }
  }

  /* =========================================================================
     14. INIT
     ========================================================================= */

  function init() {
    loadState();
    refreshHeader();
    el.soundToggleBtn.textContent = state.settings.soundEnabled ? '🔊' : '🔇';
    el.soundToggleBtn.setAttribute('aria-pressed', String(state.settings.soundEnabled));

    if (state.playerName) {
      el.playerNameInput.value = state.playerName;
    }

    showScreen('welcome');
    el.playerNameInput.focus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
