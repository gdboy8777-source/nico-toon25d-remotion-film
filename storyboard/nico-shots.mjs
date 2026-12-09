// Shot table: positions are narration-line indices (fraction = inside that line). One entry = one beat (<= 5 s). Order == narration order.
// Keys: e/f faces (subject/partner)  s speaker(0|1)  g/g2 gestures  z gaze  at spots  wi wide-rig  bg extras 0-3  clk party clock (min since 22:00)
// Storyboard shot numbers are noted as  // 00N .   Everything the narrator says that is NOT dialogue never gets lip-sync.
const A = 'aula', C = 'corridoio', I = 'ingresso', N = 'cameraNico', BN = 'bagnoNico', BM = 'bagnoMatteo', P = 'casaMatteo';
const S = [];
const B = (a, b, env, fr, who, o = {}) => S.push({a, b, env, fr, who, ...o});

// positions
const SF = [-0.9, 1.7], NK = [-1.9, 2.6], NA = [-2.4, 3.0], SA = [-1.4, 2.2], FPS = [1.6, 0.6], FPL = [2.5, 0.1], LZ = 'lorenzo';
const ING_N = [0.2, 4.6], ING_L = [-1.4, 3.4], SOF_D = [1.55, 1.2];
// the SAME recorded clip is used in shot 003 and again in shot 053
const SOFA = [-4.4, -1.2], AM1 = [-4.4, -0.3], AM2 = [-4.4, -2.2];
const CLIP_A = {fr: 'two', who: ['sofia', 'amica1'], at: [SOFA, AM1], az: 270, e: 'laugh', f: 'laugh', ex: [{look: 'amica2', at: AM2, face: 'laugh'}], sit: [true, true]};
const CLIP_B = {fr: 'close', who: ['sofia'], at: [SOFA], az: 270, dist: 1.8, e: 'amused', s: 0, sit: [true]};
const CLIP_Q = {fr: 'close', who: ['sofia'], at: [SOFA], az: 270, dist: 1.8, e: 'laugh', sit: [true]}; // same framing, no speech (narrator only)
const CLIP_C = {fr: 'two', who: ['sofia', 'amica1'], at: [SOFA, AM1], az: 270, e: 'smug', f: 'laugh', s: 0, ex: [{look: 'amica2', at: AM2, face: 'laugh'}], sit: [true, true]};
const STORY_V = {env: P, fr: 'two', who: ['sofia', 'nicoDopo'], at: [[-0.9, 1.7], [-1.75, 1.85]], az: 0, e: 'smile', f: 'smile', bg: 0};
const WALK_NC = ['nicoA', 'nicoB'];

/* ===== SEQ 01 — cold open: the final Friday, 23:53 (001-005) ===== */
B(0, 1, P, 'wide', ['nico'], {at: ['wall'], wi: 0, bg: 3, clk: 113, e: 'attentive', prop: 'phone'}); // 001
B(1, 2, P, 'phone', ['nico'], {at: ['wall'], ph: {ui: 'timer', label: 'TRASFORMAZIONE IN SCADENZA', big: '7 MIN', warn: true}, prop: 'phone', clk: 113}); // 005
B(2, 2.5, P, 'close', ['nico'], {at: ['wall'], e: 'worried', prop: 'phone', z: 'down', clk: 113, tone: 'dark'});
B(2.5, 3, P, 'two', ['sofia', 'lorenzo'], {at: [FPS, FPL], e: 'smile', f: 'smug', bg: 2, clk: 113});
B(3, 4, P, 'phone', ['nico'], {at: ['wall'], ph: {ui: 'lock', title: 'Gabri', body: 'Ti ha inviato un video', time: '23:53'}, prop: 'phone'}); // 002
B(4, 6, P, 'phone', ['nico'], {at: ['wall'], ph: {ui: 'video'}, v: CLIP_A}); // 003
B(6, 7, P, 'phone', ['nico'], {at: ['wall'], ph: {ui: 'video'}, v: CLIP_Q, cam: 'push'});
B(7, 7.5, P, 'phone', ['nico'], {at: ['wall'], ph: {ui: 'video'}, v: CLIP_B});
B(7.5, 8, P, 'phone', ['nico'], {at: ['wall'], ph: {ui: 'video'}, v: CLIP_C});
B(8, 9, P, 'close', ['nico'], {at: ['wall'], e: 'deadpan', prop: 'phone', z: 'down', tone: 'dark'}); // 004
B(9, 10, P, 'close', ['nico'], {at: ['wall'], e: 'sad', prop: 'phone', z: 'down', rack: true, tone: 'dark'});
B(10, 11, P, 'two', ['sofia', 'lorenzo'], {at: [FPS, FPL], e: 'smile', f: 'smug', bg: 2, clk: 113});
B(11, 12, P, 'close', ['nico'], {at: ['wall'], e: 'sad', z: 'away', tone: 'dark', clk: 113});

/* ===== SEQ 02 — the invisible boy (006-012) ===== */
B(12, 13, A, 'wide', ['nico'], {wi: 1, bg: 3, e: 'bored', tod: 'day', tone: 'cool', tr: 'fade'}); // 006
B(13, 14, A, 'close', ['nico'], {e: 'bored', bg: 2, tod: 'day', tone: 'cool'});
B(14, 15, A, 'close', ['nico'], {e: 'awkward', bg: 1, tod: 'day', tone: 'cool', az: 160});
B(15, 16, A, 'ots', ['nico', 'tx3'], {at: ['nico', [1.9, 0.95]], e: 'pensive', tod: 'day', tone: 'cool', bg: 1}); // 007
B(16, 17, A, 'close', ['nico'], {e: 'sad', z: 'down', tod: 'day', tone: 'cool', bg: 1});
B(17, 17.55, A, 'two', ['nico', 'leo'], {e: 'attentive', f: 'amused', tod: 'day', tone: 'cool'});
B(17.55, 18, A, 'wide', ['nico'], {wi: 0, bg: 3, e: 'sad', tod: 'day', tone: 'cool'});
B(18, 19, A, 'close', ['nico'], {e: 'awkward', g: 'hold', tod: 'day', tone: 'cool', bg: 1});
B(19, 20, A, 'two', ['nico', 'leo'], {e: 'attentive', f: 'attentive', tod: 'day', tone: 'cool'});
B(20, 22, C, 'walk', ['sofia'], {walk: [[0.2, -7.6], [0.2, -2.6]], ex: [{look: 'amica1', at: [-0.5, -7.2]}, {look: 'amica2', at: [0.9, -7.9]}, {look: 'nico', at: 'nicoFar', face: 'sad'}], e: 'neutral', prop: 'phone', tod: 'day', tone: 'cool', tr: 'fade'}); // 008
B(22, 22.55, C, 'close', ['sofia'], {at: [[0.2, -3.0]], e: 'neutral', prop: 'phone', z: 'down', tod: 'day', tone: 'cool'});
B(22.55, 23, C, 'two', ['sofia', 'amica1'], {at: ['sofia', 'amica1'], e: 'smug', f: 'amused', tod: 'day', tone: 'cool'});
B(23, 24, C, 'close', ['nico'], {at: [[0.3, -3.6]], e: 'wistful', z: 'away', tod: 'day', tone: 'cool'}); // 009 (as narrated: he only ever wrote to her)
B(24, 26, C, 'phone', ['nico'], {at: [[0.3, -3.6]], ph: {ui: 'chat', name: 'Sofia', msgs: [['out', 'Ehi Sofia, hai capito l\'esercizio di mate?', 0.2], ['seen', 'Visualizzato 14:02', 1.8]]}, tod: 'day'});
B(26, 26.55, N, 'close', ['nico'], {e: 'bored', prop: 'phone', tod: 'night', tone: 'cool', tr: 'fade'}); // 010
B(26.55, 27, N, 'wide', ['nico'], {wi: 0, e: 'bored', prop: 'phone', tod: 'night'});
B(27, 28, N, 'close', ['nico'], {e: 'curious', prop: 'phone', tod: 'night', az: 20});
B(28, 29, N, 'phone', ['nico'], {ph: {ui: 'ad', q: 'Vuoi diventare la persona più attraente della tua scuola?'}, tod: 'night'}); // 011
B(29, 31, N, 'phone', ['nico'], {ph: {ui: 'ad', q: 'Vuoi diventare la persona più attraente della tua scuola?', cta: 'PROVA GRATUITA — 7 GIORNI', ctaAt: 0.4, hl: 'cta', small: true}, tod: 'night'}); // 012
B(31, 33, N, 'close', ['nico'], {e: 'amused', prop: 'phone', z: 'down', tod: 'night', az: -20});
B(33, 34, N, 'close', ['nico'], {e: 'curious', prop: 'phone', rack: true, tod: 'night'});
B(34, 35, N, 'phone', ['nico'], {ph: {ui: 'ad', q: 'Scopri cosa succede quando nessuno riesce più a ignorarti.', cta: 'PROVA GRATUITA — 7 GIORNI', ctaAt: 0.1, hl: 'q', small: true}, tod: 'night'});

/* ===== SEQ 03 — activation (013-015) ===== */
B(35, 36, N, 'phone', ['nico'], {hand: 'two', ph: {ui: 'scan', span: 5.25, off: 0}, v: {env: N, fr: 'close', who: ['nico'], at: ['nico'], az: 0, dist: 1.7, fov: 30, e: 'neutral'}, tod: 'night'}); // 013
B(36, 37, N, 'phone', ['nico'], {hand: 'two', ph: {ui: 'scan', span: 5.25, off: 2.61}, v: {env: N, fr: 'close', who: ['nico'], at: ['nico'], az: 0, dist: 1.7, fov: 30, e: 'neutral'}, tod: 'night'});
B(37, 39, N, 'phone', ['nico'], {ph: {ui: 'ask', q: 'Vuoi attivare la trasformazione?'}, tod: 'night'}); // 014
B(39, 40, N, 'phone', ['nico'], {ph: {ui: 'ask', q: 'Vuoi attivare la trasformazione?', press: 2.1}, tod: 'night'});
B(40, 41, N, 'phone', ['nico'], {ph: {ui: 'black'}, tod: 'night'});
B(41, 43, N, 'phone', ['nico'], {ph: {ui: 'sched', l1: 'Trasformazione programmata', l2: 'ore 00:00', l3: '7 giorni'}, tod: 'night'}); // 015

/* ===== SEQ 04 — the new Nico (016-023) ===== */
B(43, 44, BN, 'mirror', ['nico', 'nico'], {at: ['mirror'], e: 'tired', tr: 'fade', tone: 'cool', prop: undefined}); // 016
B(44, 45, BN, 'mirror', ['nico', 'nico'], {at: ['mirror'], e: 'attentive', tone: 'cool', g: 'rest'});
B(45, 46, BN, 'mirror', ['nico', 'nico'], {at: ['mirror'], e: 'stunned', tone: 'cool', cam: 'push'});
B(46, 47, BN, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'awe', tone: 'cool'}); // 017
B(47, 48, BN, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'awe', g: 'up', cam: 'truckL'});
B(48, 49, BN, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'curious', g: 'think'});
B(49, 50, BN, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'pensive', g: 'think', cam: 'pull'});
B(50, 51, BN, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'awe', cam: 'push'});
B(51, 53, BN, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'curious', prop: 'phone', cam: 'truckR'});
B(53, 54, BN, 'phone', ['nicoDopo'], {at: ['mirror'], ph: {ui: 'timer', label: 'TRASFORMAZIONE ATTIVA', big: '6g 23h', small: 'RIMANENTI'}}); // 018
B(54, 56, BN, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'confused', cam: 'pull'});
B(56, 57, I, 'walk', ['nicoDopo'], {walk: ['nicoA', 'nicoB'], cam: 'side', e: 'attentive', tod: 'day', tone: 'rich', bg: 3, tr: 'fade'}); // 019
B(57, 58, C, 'walk', ['nicoDopo'], {walk: [[0.3, 3.0], [0.1, -2.0]], ex: [{look: 'ragazza1', at: [1.1, -1.2], face: 'curious'}, {look: 'ragazza2', at: [1.3, -0.4], face: 'curious'}], e: 'attentive', tod: 'day', tone: 'rich', bg: 2});
B(58, 59, C, 'two', ['ragazza1', 'ragazza2'], {at: ['ragazza1', 'ragazza2'], e: 'curious', f: 'curious', tod: 'day'}); // 020
B(59, 60, C, 'close', ['ragazza1'], {at: ['ragazza1'], s: 0, e: 'curious', tod: 'day'});
B(60, 61, C, 'close', ['ragazza2'], {at: ['ragazza2'], e: 'curious', tod: 'day'});
B(61, 62, C, 'close', ['ragazza2'], {at: ['ragazza2'], s: 0, e: 'surprise', tod: 'day'});
B(62, 63, A, 'walk', ['nicoDopo'], {walk: [[-4.0, -3.4], [-3.0, -2.7]], cam: 'side', e: 'attentive', tod: 'day', tone: 'rich', bg: 2});
B(63, 64, A, 'two', ['leo', 'nicoDopo'], {at: ['leo', 'nico'], e: 'stunned', f: 'attentive', tod: 'day', tone: 'rich'}); // 021
B(64, 65, A, 'close', ['leo'], {at: ['leo'], s: 0, e: 'surprise', g: 'up', tod: 'day', tone: 'rich'});
B(65, 66, A, 'close', ['nicoDopo'], {at: ['nico'], s: 0, e: 'confused', tod: 'day', tone: 'rich'});
B(66, 67, A, 'close', ['leo'], {at: ['leo'], s: 0, e: 'amused', g: 'purse', tod: 'day', tone: 'rich'});
B(67, 68, A, 'walk', ['sofia'], {walk: [[0.0, -0.6], SOF_D], cam: 'side', ex: [{look: 'nicoDopo', at: 'nico', sit: true, face: 'attentive'}], e: 'smile', prop: 'phone', tod: 'day', tone: 'rich', bg: 2}); // 022
B(68, 69, A, 'ots', ['sofia', 'nicoDopo'], {at: [SOF_D, 'nico'], s: 0, e: 'smile', tod: 'day', tone: 'rich'});
B(69, 70, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'shy', z: 'partner', tod: 'day', tone: 'rich'});
B(70, 71, A, 'close', ['nicoDopo'], {at: ['nico'], s: 0, e: 'shy', tod: 'day', tone: 'rich'});
B(71, 72, A, 'close', ['sofia'], {at: [SOF_D], e: 'smile', tod: 'day', tone: 'rich'});
B(72, 73, A, 'ots', ['sofia', 'nicoDopo'], {at: [SOF_D, 'nico'], s: 0, e: 'flirty', tod: 'day', tone: 'rich'});
B(73, 74, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'dreamy', z: 'away', tod: 'day', tone: 'rich'}); // 023
B(74, 75, A, 'two', ['leo', 'nicoDopo'], {at: ['leo', 'nico'], e: 'amused', f: 'determined', tod: 'day', tone: 'rich'});

/* ===== SEQ 05 — sudden popularity (024-028) ===== */
B(75, 76, C, 'walk', ['nicoDopo'], {walk: WALK_NC, cam: 'side', e: 'attentive', bg: 3, tone: 'rich', tod: 'day', tr: 'whip'});
B(76, 77, C, 'phone', ['nicoDopo'], {at: ['nicoB'], ph: {ui: 'feed', items: [['Giulia M.', 'vuole seguirti'], ['Ale_97', 'ti ha inviato una richiesta'], ['Chiara F.', 'vuole seguirti']]}, tod: 'day'}); // 024
B(77, 79, C, 'phone', ['nicoDopo'], {at: ['nicoB'], ph: {ui: 'chat', name: 'Chiara F.', color: '#a85a8a', msgs: [['in', 'Ma sei single?', 1.5]]}, tod: 'day'});
B(79, 80, C, 'close', ['nicoDopo'], {at: ['nicoB'], e: 'amused', prop: 'phone', tod: 'day', tone: 'rich', bg: 1});
B(80, 81, C, 'walk', ['ragazza1'], {walk: [[1.0, -6.0], [0.7, -1.6]], ex: [{look: 'nicoDopo', at: [-1.2, -3.2], face: 'attentive'}], e: 'smile', tod: 'day', tone: 'rich'}); // 025
B(81, 82, C, 'ots', ['ragazza1', 'nicoDopo'], {at: [[0.5, -1.3], [-0.4, -2.8]], s: 0, e: 'smile', tod: 'day', tone: 'rich'});
B(82, 83, C, 'close', ['nicoDopo'], {at: [[-0.4, -2.8]], e: 'confused', tod: 'day', tone: 'rich'});
B(83, 84, C, 'close', ['nicoDopo'], {at: [[-0.4, -2.8]], e: 'suspicious', z: 'partner', tod: 'day', tone: 'rich'});
B(84, 85, C, 'phone', ['nicoDopo'], {at: ['nicoB'], ph: {ui: 'followers', from: 312, to: 4800, steps: 3, span: 3.4}, tod: 'day'}); // 026
B(85, 87, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'smile', prop: 'phone', tod: 'day', tone: 'rich', bg: 1}); // 027
B(87, 89, A, 'phone', ['nicoDopo'], {at: ['nico'], ph: {ui: 'chat', name: 'Sofia', msgs: [['in', 'Che fai sabato sera?', 0.15], ['out', 'Non lo so ancora. Perché?', 1.75]]}, tod: 'day'});
B(89, 90, A, 'phone', ['nicoDopo'], {at: ['nico'], ph: {ui: 'chat', name: 'Sofia', msgs: [['in', 'Che fai sabato sera?', 0], ['out', 'Non lo so ancora. Perché?', 0], ['in', 'Vieni alla festa di Matteo. Ci sarò anch\'io.', 0.3]]}, tod: 'day'});
B(90, 93, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'dreamy', prop: 'phone', tod: 'day', tone: 'rich'});
B(93, 94, A, 'two', ['leo', 'nicoDopo'], {at: ['leo', 'nico'], e: 'curious', f: 'dreamy', tod: 'day', tone: 'rich'}); // 028
B(94, 95, A, 'close', ['leo'], {at: ['leo'], s: 0, e: 'curious', tod: 'day'});
B(95, 96, A, 'close', ['nicoDopo'], {at: ['nico'], s: 0, e: 'smirk', tod: 'day'});
B(96, 97, A, 'close', ['leo'], {at: ['leo'], s: 0, e: 'skeptical', tod: 'day'});
B(97, 98, A, 'close', ['nicoDopo'], {at: ['nico'], s: 0, e: 'confused', tod: 'day'});
B(98, 99, A, 'ots', ['leo', 'nicoDopo'], {at: ['leo', 'nico'], s: 0, e: 'wistful', tod: 'day'});
B(99, 100, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'smug', z: 'down', tod: 'day'});
B(100, 101, C, 'wide', ['nicoDopo'], {at: ['nicoB'], bg: 3, e: 'proud', tone: 'rich', tod: 'day', wi: 0});
B(101, 102, C, 'close', ['nicoDopo'], {at: ['nicoB'], e: 'determined', tone: 'rich', tod: 'day', bg: 2});

/* ===== SEQ 06 — the first party, Saturday (029-038) ===== */
B(102, 103, P, 'walk', ['nicoDopo'], {walk: ['door', NA], e: 'attentive', clk: 25, tone: 'rich', tr: 'fade', bg: 2}); // 029
B(103, 104, P, 'wide', ['nicoDopo'], {at: [NA], wi: 1, bg: 3, clk: 25, e: 'awe', tone: 'rich'}); // 030
B(104, 105, P, 'walk', ['sofia'], {walk: [[1.2, 0.4], SA], ex: [{look: 'nicoDopo', at: NA, face: 'attentive'}], e: 'smile', clk: 25, bg: 2, tone: 'rich'});
B(105, 106, P, 'two', ['sofia', 'nicoDopo'], {at: [SA, NA], s: 0, e: 'smile', f: 'shy', bg: 2, clk: 25, tone: 'rich'}); // 031
B(106, 107, P, 'close', ['nicoDopo'], {at: [NA], s: 0, e: 'proud', clk: 25});
B(107, 108, P, 'two', ['sofia', 'nicoDopo'], {at: [SA, NA], e: 'laugh', f: 'laugh', bg: 2, clk: 25, tone: 'rich'});
B(108, 109, P, 'two', ['sofia', 'nicoDopo'], {at: [SA, NA], e: 'flirty', f: 'shy', g: 'hold', clk: 25, bg: 1});
B(109, 110, P, 'ots', ['sofia', 'nicoDopo'], {at: [SF, NK], s: 0, e: 'smile', clk: 25}); // 032
B(110, 111, P, 'close', ['nicoDopo'], {at: [NK], s: 0, e: 'curious', clk: 25});
B(111, 112, P, 'ots', ['sofia', 'nicoDopo'], {at: [SF, NK], s: 0, e: 'smile', clk: 25});
B(112, 113, P, 'wide', ['lorenzo'], {at: [LZ], ex: [{look: 'tx3', at: [3.9, -3.2], face: 'amused'}, {look: 'tx5', at: [2.9, -3.1], face: 'attentive'}], wi: 0, rack: true, e: 'smug', clk: 25, bg: 1});
B(113, 114, P, 'close', ['lorenzo'], {at: [LZ], e: 'haughty', clk: 25});
B(114, 116, P, 'close', ['sofia'], {at: [SF], e: 'offended', clk: 25}); // 033
B(116, 116.5, P, 'close', ['sofia'], {at: [SF], s: 0, e: 'offended', clk: 25, g: 'purse'});
B(116.5, 117, P, 'ots', ['sofia', 'nicoDopo'], {at: [SF, NK], s: 0, e: 'pout', clk: 25});
B(117, 118, P, 'close', ['nicoDopo'], {at: [NK], s: 0, e: 'confused', clk: 25});
B(118, 119, P, 'close', ['sofia'], {at: [SF], e: 'flirty', clk: 25});
B(119, 120, P, 'two', ['sofia', 'nicoDopo'], {at: [SF, NK], s: 0, e: 'flirty', f: 'attentive', clk: 25, g: 'hold'}); // 034
B(120, 121, P, 'close', ['nicoDopo'], {at: [NK], e: 'suspicious', clk: 25});
B(121, 122, P, 'close', ['nicoDopo'], {at: [NK], s: 0, e: 'skeptical', clk: 25});
B(122, 123, P, 'ots', ['sofia', 'nicoDopo'], {at: [SF, NK], s: 0, e: 'smug', clk: 25});
B(123, 125, P, 'close', ['nicoDopo'], {at: [NK], e: 'worried', z: 'down', clk: 25}); // 035
B(125, 126, P, 'wide', ['nicoDopo'], {at: [NK], wi: 2, bg: 3, e: 'nervous', clk: 25});
B(126, 127, P, 'wide', ['lorenzo'], {at: [LZ], wi: 0, rack: true, e: 'suspicious', clk: 25, bg: 2});
B(127, 128, P, 'close', ['lorenzo'], {at: [LZ], e: 'suspicious', z: 'camera', clk: 25});
B(128, 129, P, 'close', ['nicoDopo'], {at: [NK], e: 'determined', clk: 25});
B(129, 131, P, 'phone', ['sofia'], {at: [SF], hand: 'one', skin: '#e8bf9c', ph: {ui: 'story', text: ''}, v: STORY_V, clk: 25}); // 036
B(131, 133, P, 'phone', ['sofia'], {at: [SF], hand: 'one', skin: '#e8bf9c', ph: {ui: 'story', text: 'Finalmente qualcuno che mi capisce.', react: 0}, v: STORY_V, clk: 25});
B(133, 134, P, 'phone', ['sofia'], {at: [SF], hand: 'one', skin: '#e8bf9c', ph: {ui: 'story', text: 'Finalmente qualcuno che mi capisce.', react: 340}, v: STORY_V, clk: 25});
B(134, 135, P, 'walk', ['lorenzo'], {walk: [LZ, [2.9, -0.4]], cam: 'side', e: 'haughty', clk: 25}); // 037
B(135, 136, P, 'close', ['sofia'], {at: [SF], e: 'smug', prop: 'phone', z: 'down', clk: 25}); // 038
B(136, 137, P, 'two', ['nicoDopo', 'sofia'], {at: [NK, SF], e: 'smile', f: 'smug', clk: 25, bg: 1});
B(137, 138, P, 'close', ['sofia'], {at: [SF], e: 'haughty', clk: 25, tone: 'dark'});

/* ===== SEQ 07 — the overheard confession, Monday (039-044) ===== */
B(138, 139, C, 'walk', ['nicoDopo'], {walk: ['nicoA', 'nicoB'], cam: 'side', e: 'attentive', tone: 'tense', tod: 'day', bg: 2, tr: 'fade'}); // 039
B(139, 140, C, 'two', ['sofia', 'amica1'], {at: ['sofia', 'amica1'], ex: [{look: 'amica2', at: 'amica2', face: 'laugh'}], e: 'amused', f: 'laugh', tone: 'tense', tod: 'day'});
B(140, 141, C, 'walk', ['nicoDopo'], {walk: [[0.2, -3.0], [0.2, -5.2]], e: 'attentive', tone: 'tense', tod: 'day'});
B(141, 142, C, 'close', ['nicoDopo'], {at: [[0.4, -5.4]], e: 'worried', z: 'partner', tone: 'tense', tod: 'day', az: 20});
B(142, 143, C, 'close', ['amica1'], {at: ['amica1'], s: 0, e: 'curious', tone: 'tense', tod: 'day'}); // 040
B(143, 144, C, 'close', ['sofia'], {at: ['sofia'], e: 'laugh', tone: 'tense', tod: 'day'});
B(144, 145, C, 'close', ['sofia'], {at: ['sofia'], s: 0, e: 'smug', tone: 'tense', tod: 'day'});
B(145, 146, C, 'close', ['amica2'], {at: ['amica2'], s: 0, e: 'amused', tone: 'tense', tod: 'day'});
B(146, 147, C, 'two', ['sofia', 'amica1'], {at: ['sofia', 'amica1'], s: 0, e: 'smug', f: 'amused', tone: 'tense', tod: 'day'}); // 041
B(147, 148, C, 'two', ['amica1', 'amica2'], {at: ['amica1', 'amica2'], e: 'laugh', f: 'laugh', tone: 'tense', tod: 'day'});
B(148, 149, C, 'close', ['amica1'], {at: ['amica1'], s: 0, e: 'curious', tone: 'tense', tod: 'day'});
B(149, 150, C, 'close', ['sofia'], {at: ['sofia'], s: 0, e: 'smug', tone: 'tense', tod: 'day'});
B(150, 151, C, 'close', ['nicoDopo'], {at: [[0.3, -5.4]], e: 'gloom', z: 'down', tone: 'tense', tod: 'day', az: 20});
B(151, 152, C, 'walk', ['nicoDopo'], {walk: [[0.1, -7.0], [0.1, -4.6]], e: 'gloom', tone: 'tense', tod: 'day'}); // 042
B(152, 153, C, 'close', ['nicoDopo'], {at: [[0.1, -3.4]], e: 'gloom', prop: 'phone', tone: 'tense', tod: 'day'});
B(153, 155, C, 'phone', ['nicoDopo'], {at: [[0.1, -3.4]], ph: {ui: 'chat', name: 'Sofia', msgs: [['in', 'Ehi, stasera ci sei?', 0.2]]}, tone: 'tense', tod: 'day'}); // 043
B(155, 157, C, 'phone', ['nicoDopo'], {at: [[0.1, -3.4]], ph: {ui: 'chat', name: 'Sofia', msgs: [['in', 'Ehi, stasera ci sei?', 0], ['out', 'Lascia perdere.', 1.7]]}, tone: 'tense', tod: 'day'});
B(157, 159, C, 'phone', ['nicoDopo'], {at: [[0.1, -3.4]], ph: {ui: 'chat', name: 'Sofia', msgs: [['in', 'Ehi, stasera ci sei?', 0], ['out', 'Lascia perdere.', 0], ['seen', 'Visualizzato', 0.3], ['in', 'Ma che ti prende?', 1.9]]}, tone: 'tense', tod: 'day'});
B(159, 160, C, 'phone', ['nicoDopo'], {at: [[0.1, -3.4]], ph: {ui: 'chat', name: 'Sofia', msgs: [['in', 'Ehi, stasera ci sei?', 0], ['out', 'Lascia perdere.', 0], ['in', 'Ma che ti prende?', 0], ['out', 'Lo sai benissimo.', 0.2]]}, tone: 'tense', tod: 'day'});
B(160, 161, C, 'close', ['nicoDopo'], {at: [[0.1, -3.4]], e: 'deadpan', prop: 'phone', tone: 'tense', tod: 'day'});
B(161, 161.55, C, 'phone', ['nicoDopo'], {at: [[0.1, -3.4]], ph: {ui: 'chat', name: 'Sofia', msgs: [['out', 'Lo sai benissimo.', 0], ['in', 'Nico, non ti ho mai detto che stavamo insieme.', 0.3], ['in', 'Non montarti la testa.', 2.0]]}, tone: 'tense', tod: 'day'});
B(161.55, 162, C, 'close', ['nicoDopo'], {at: [[0.1, -3.4]], e: 'gloom', prop: 'phone', z: 'down', tone: 'tense', tod: 'day'});
B(162, 163, C, 'close', ['nicoDopo'], {at: [[0.1, -3.4]], e: 'gloom', prop: 'phone', tone: 'tense', tod: 'day', az: -20});
B(163, 164, C, 'close', ['nicoDopo'], {at: [[0.5, -2.6]], e: 'worried', z: 'partner', tone: 'tense', tod: 'day'}); // 044
B(164, 165, C, 'two', ['lorenzo', 'nicoDopo'], {at: [[-0.5, -3.5], [0.5, -2.6]], e: 'haughty', f: 'worried', tone: 'tense', tod: 'day'});
B(165, 166, C, 'close', ['lorenzo'], {at: [[-0.5, -3.5]], s: 0, e: 'smirk', tone: 'tense', tod: 'day'});
B(166, 167, C, 'close', ['nicoDopo'], {at: [[0.5, -2.6]], s: 0, e: 'suspicious', tone: 'tense', tod: 'day'});
B(167, 168, C, 'close', ['lorenzo'], {at: [[-0.5, -3.5]], e: 'smirk', tone: 'tense', tod: 'day'});
B(168, 169, C, 'ots', ['lorenzo', 'nicoDopo'], {at: [[-0.5, -3.5], [0.5, -2.6]], s: 0, e: 'haughty', tone: 'tense', tod: 'day'});
B(169, 170, C, 'close', ['nicoDopo'], {at: [[0.5, -2.6]], s: 0, e: 'confused', tone: 'tense', tod: 'day'});
B(170, 171, C, 'two', ['lorenzo', 'nicoDopo'], {at: [[-0.5, -3.5], [0.5, -2.6]], s: 0, e: 'haughty', f: 'gloom', tone: 'tense', tod: 'day'});
B(171, 172, C, 'walk', ['lorenzo'], {walk: [[-0.5, -3.5], [-0.4, -5.1]], ex: [{look: 'nicoDopo', at: [0.5, -2.6], face: 'gloom'}], e: 'smirk', tone: 'tense', tod: 'day'});
B(172, 174, C, 'close', ['nicoDopo'], {at: [[0.5, -2.6]], e: 'gloom', z: 'down', tone: 'tense', tod: 'day', az: 15});
B(174, 175, C, 'close', ['nicoDopo'], {at: [[0.5, -2.6]], e: 'pensive', z: 'away', tone: 'tense', tod: 'day', az: -15});

/* ===== SEQ 08 — the internet turns on him, Tuesday (045-050) ===== */
B(175, 177, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'awkward', prop: 'phone', tone: 'tense', tod: 'day', tr: 'fade'}); // 045
B(177, 178, A, 'phone', ['nicoDopo'], {at: ['nico'], ph: {ui: 'meme', caption: ''}, v: {env: A, fr: 'two', who: ['nico', 'nicoDopo'], at: [[1.0, 0.6], [2.2, 0.6]], az: 180, e: 'neutral', f: 'smile', dist: 3.1}, tone: 'tense', tod: 'day'});
B(178, 179, A, 'phone', ['nicoDopo'], {at: ['nico'], ph: {ui: 'meme', caption: ''}, v: {env: A, fr: 'two', who: ['nico', 'nicoDopo'], at: [[1.0, 0.6], [2.2, 0.6]], az: 180, e: 'neutral', f: 'smile', dist: 3.1}, tone: 'tense', tod: 'day'});
B(179, 180, A, 'phone', ['nicoDopo'], {at: ['nico'], ph: {ui: 'meme', caption: 'Aggiornamento disponibile: Nico 2.0'}, v: {env: A, fr: 'two', who: ['nico', 'nicoDopo'], at: [[1.0, 0.6], [2.2, 0.6]], az: 180, e: 'neutral', f: 'smile', dist: 3.1}, tone: 'tense', tod: 'day'});
B(180, 182, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'amused', prop: 'phone', tone: 'tense', tod: 'day'});
B(182, 184, A, 'phone', ['nicoDopo'], {at: ['nico'], ph: {ui: 'comments', items: [['marco.b', 'Ma è davvero lui?'], ['giada_22', 'Sembra un\'altra persona.']], gap: 1.7}, tone: 'tense', tod: 'day'}); // 046
B(184, 185, A, 'phone', ['nicoDopo'], {at: ['nico'], ph: {ui: 'comments', items: [['marco.b', 'Ma è davvero lui?'], ['giada_22', 'Sembra un\'altra persona.'], ['luca.p', 'Secondo me usa qualche filtro.']], pre: 2, gap: 0.3}, tone: 'tense', tod: 'day'});
B(185, 186, A, 'close', ['nicoDopo'], {at: ['nico'], e: 'worried', prop: 'phone', rack: true, tone: 'tense', tod: 'day'});
B(186, 187, C, 'walk', ['nicoDopo'], {walk: ['nicoA', 'nicoB'], cam: 'side', ex: [{look: 'tx2', at: [1.2, -0.5], prop: 'phone', face: 'amused'}, {look: 'tx6', at: [-1.0, -1.6], prop: 'phone', face: 'curious'}], e: 'nervous', tone: 'tense', tod: 'day', bg: 3}); // 047
B(187, 188, C, 'close', ['nicoDopo'], {at: [[0.1, -1.5]], e: 'nervous', z: 'away', tone: 'tense', tod: 'day', bg: 2, ex: [{look: 'tx4', at: [-0.8, 0.6], prop: 'phone'}]});
B(188, 189, A, 'close', ['leo'], {at: ['leo'], e: 'gloom', tone: 'tense', tod: 'day'});
B(189, 190, I, 'wide', ['nicoDopo'], {at: [ING_N], ex: [{look: 'leo', at: ING_L, face: 'sad'}], wi: 0, e: 'worried', tone: 'tense', tod: 'day', bg: 1}); // 048
B(190, 191, I, 'two', ['nicoDopo', 'leo'], {at: [[0.5, 4.4], ING_L], s: 0, e: 'worried', f: 'sad', tone: 'tense', tod: 'day'});
B(191, 192, I, 'close', ['leo'], {at: [ING_L], e: 'gloom', tone: 'tense', tod: 'day'});
B(192, 193, I, 'close', ['leo'], {at: [ING_L], s: 0, e: 'grumpy', tone: 'tense', tod: 'day'});
B(193, 194, I, 'close', ['nicoDopo'], {at: [ING_N], s: 0, e: 'sheepish', tone: 'tense', tod: 'day'});
B(194, 194.5, I, 'ots', ['leo', 'nicoDopo'], {at: [ING_L, [0.5, 4.4]], s: 0, e: 'offended', tone: 'tense', tod: 'day'}); // 049
B(194.5, 195, I, 'close', ['leo'], {at: [ING_L], s: 0, e: 'grumpy', tone: 'tense', tod: 'day'});
B(195, 196, I, 'close', ['nicoDopo'], {at: [ING_N], e: 'gloom', z: 'down', tone: 'tense', tod: 'day'});
B(196, 197, I, 'close', ['leo'], {at: [ING_L], e: 'sad', z: 'away', tone: 'tense', tod: 'day'});
B(197, 198, I, 'close', ['leo'], {at: [ING_L], s: 0, e: 'sad', tone: 'tense', tod: 'day'});
B(198, 199, I, 'walk', ['leo'], {walk: [ING_L, [-3.0, 4.2]], cam: 'side', ex: [{look: 'nicoDopo', at: ING_N, face: 'gloom'}], e: 'sad', tone: 'tense', tod: 'day'});
B(199, 200, N, 'wide', ['nicoDopo'], {wi: 0, e: 'gloom', prop: 'phone', tod: 'night', tone: 'dark', tr: 'fade'}); // 050
B(200, 201, N, 'close', ['nicoDopo'], {e: 'gloom', prop: 'phone', tod: 'night', tone: 'dark', az: 15});
B(201, 202, N, 'phone', ['nicoDopo'], {ph: {ui: 'timer', label: 'PROVA ATTIVA', big: '1g 12h', small: 'RIMANENTI'}, tod: 'night'});
B(202, 203, N, 'close', ['nicoDopo'], {e: 'worried', z: 'down', tod: 'night', tone: 'dark', az: -15});

/* ===== SEQ 09 — the final party: the same room, the same opening angle (051-059) ===== */
B(203, 205, P, 'wide', ['nicoDopo'], {at: ['wall'], wi: 0, bg: 3, clk: 112, e: 'attentive', prop: 'phone', tone: 'dark', tr: 'fade'}); // 051 (matches 001)
B(205, 206, P, 'close', ['nicoDopo'], {at: ['wall'], e: 'nervous', prop: 'phone', clk: 112, tone: 'dark'});
B(206, 207, P, 'wide', ['sofia'], {at: [FPS], ex: [{look: 'lorenzo', at: FPL, face: 'smug'}, {look: 'nicoDopo', at: 'wall', face: 'sad'}], wi: 0, rack: true, e: 'amused', clk: 112, bg: 2}); // 052
B(207, 208, P, 'close', ['nicoDopo'], {at: ['wall'], e: 'sad', z: 'partner', clk: 112, tone: 'dark'});
B(208, 209, P, 'two', ['sofia', 'lorenzo'], {at: [FPS, FPL], e: 'amused', f: 'smug', clk: 112, bg: 1});
B(209, 211, P, 'two', ['sofia', 'lorenzo'], {at: [FPS, FPL], e: 'flirty', f: 'smug', clk: 113, bg: 1, g2: 'hold'});
B(211, 212, P, 'close', ['nicoDopo'], {at: ['wall'], e: 'worried', prop: 'phone', clk: 113, tone: 'dark'});
B(212, 213, P, 'phone', ['nicoDopo'], {at: ['wall'], ph: {ui: 'lock', title: 'Sofia ha pubblicato un video', body: 'Guarda ora', time: '23:54'}, prop: 'phone', clk: 114});
B(213, 214, P, 'phone', ['nicoDopo'], {at: ['wall'], ph: {ui: 'video'}, v: CLIP_A, clk: 114}); // 053 — the SAME clip as 003
B(214, 215, P, 'phone', ['nicoDopo'], {at: ['wall'], ph: {ui: 'video'}, v: CLIP_C, clk: 114});
B(215, 216, P, 'wide', ['nicoDopo'], {at: ['wall'], wi: 0, clk: 116, bg: 2, e: 'sad', tone: 'final'}); // 055 time passes: clock, fewer guests
B(216, 218, P, 'phone', ['nicoDopo'], {at: ['wall'], ph: {ui: 'comments', items: [['giorgia.v', 'Povero Nico.'], ['andre_09', 'Ma davvero pensava che lei fosse interessata?']], gap: 1.5}, clk: 116});
B(218, 219, P, 'phone', ['nicoDopo'], {at: ['wall'], ph: {ui: 'comments', items: [['giorgia.v', 'Povero Nico.'], ['andre_09', 'Ma davvero pensava che lei fosse interessata?'], ['sam.t', 'Che figura.']], pre: 2, gap: 0.2}, clk: 118});
B(219, 220, P, 'wide', ['nicoDopo'], {at: ['wall'], wi: 0, clk: 119, bg: 1, e: 'gloom', tone: 'final', prop: 'phone'}); // 054
B(220, 221, P, 'phone', ['nicoDopo'], {at: ['wall'], ph: {ui: 'timer', label: 'TRASFORMAZIONE IN SCADENZA', big: '30 SEC', warn: true}, prop: 'phone', clk: 119}); // 057
B(221, 222, P, 'walk', ['nicoDopo'], {walk: [[2.4, 3.2], [2.8, 4.7]], cam: 'side', e: 'gloom', clk: 119, tone: 'final', bg: 1}); // 056
B(222, 223, BM, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'worried', tone: 'dark', tr: 'fade'});
B(223, 224, BM, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'sad', tone: 'dark', g: 'cross'});
B(224, 225, BM, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'gloom', tone: 'dark', cam: 'push'});
B(225, 226, BM, 'phone', ['nicoDopo'], {at: ['mirror'], ph: {ui: 'timer', label: 'TRASFORMAZIONE IN SCADENZA', big: '10 SEC', warn: true}}); // 058
B(226, 226.5, BM, 'mirror', ['nicoDopo', 'nicoDopo'], {at: ['mirror'], e: 'nervous', tone: 'dark', cam: 'hand'});
B(226.5, 227, BM, 'mirror', ['nico', 'nico'], {at: ['mirror'], e: 'stunned', tone: 'dark', cam: 'push'});
B(227, 228, BM, 'phone', ['nico'], {at: ['mirror'], ph: {ui: 'timer', label: 'TRASFORMAZIONE IN SCADENZA', big: '3', warn: true}});
B(228, 229, BM, 'phone', ['nico'], {at: ['mirror'], ph: {ui: 'timer', label: 'TRASFORMAZIONE IN SCADENZA', big: '2', warn: true}});
B(229, 230, BM, 'phone', ['nico'], {at: ['mirror'], ph: {ui: 'timer', label: 'TRASFORMAZIONE IN SCADENZA', big: '1', warn: true}});
B(230, 231, BM, 'mirror', ['nico', 'nico'], {at: ['mirror'], e: 'sad', tone: 'dark', cam: 'pull'});
B(231, 232, BM, 'phone', ['nico'], {at: ['mirror'], ph: {ui: 'black', text: 'TRASFORMAZIONE TERMINATA', size: 20, at: 0.3}});
B(232, 233, P, 'walk', ['nico'], {walk: [[2.7, 4.6], [1.7, 3.4]], cam: 'side', e: 'gloom', clk: 121, tone: 'final', bg: 2, tr: 'fade'}); // 059
B(233, 234, P, 'close', ['ragazza1'], {at: [[0.6, 2.2]], e: 'curious', clk: 121, tone: 'final'});
B(234, 235, P, 'two', ['ragazza1', 'ragazza2'], {at: [[0.6, 2.2], [1.5, 2.0]], e: 'suspicious', f: 'curious', clk: 121, tone: 'final'});
B(235, 236, P, 'close', ['ragazza1'], {at: [[0.6, 2.2]], s: 0, e: 'confused', clk: 121, tone: 'final'});
B(236, 237, P, 'close', ['tx5'], {at: [[1.6, 1.6]], e: 'laugh', clk: 121, tone: 'final'});
B(237, 238, P, 'ots', ['sofia', 'nico'], {at: [[0.9, 0.8], [-0.4, 2.9]], e: 'attentive', clk: 121, tone: 'final'});
B(238, 239, P, 'two', ['sofia', 'lorenzo'], {at: [FPS, FPL], e: 'smile', f: 'smug', clk: 121, tone: 'final'});
B(239, 241, P, 'close', ['nico'], {at: [[-0.4, 2.9]], e: 'gloom', z: 'down', clk: 121, tone: 'dark'});
B(241, 242, P, 'wide', ['nico'], {at: ['wall'], wi: 0, bg: 3, clk: 121, tone: 'final', e: 'gloom'});

/* ===== SEQ 10 — Monday: the next transformation (060-067) ===== */
B(242, 244, A, 'wide', ['nico'], {wi: 1, bg: 3, e: 'bored', tod: 'day', tone: 'final', tr: 'fade'}); // 060 (same composition as 006)
B(244, 245, A, 'close', ['nico'], {at: ['nico'], e: 'sad', prop: 'phone', tod: 'day', tone: 'final'}); // 061
B(245, 246, A, 'phone', ['nico'], {at: ['nico'], ph: {ui: 'followers', from: 4800, to: 3900, views: 100482, span: 3.2}, tod: 'day'});
B(246, 247, A, 'close', ['leo'], {at: [[-2.6, 0.7]], e: 'gloom', sit: [true], tod: 'day', tone: 'final'}); // 062
B(247, 248, A, 'wide', ['nico'], {wi: 0, bg: 3, e: 'gloom', tod: 'day', tone: 'final'});
B(248, 250, A, 'close', ['nico'], {at: ['nico'], e: 'bored', z: 'away', tod: 'day', tone: 'final'});
B(250, 251, A, 'close', ['nico'], {at: ['nico'], e: 'tired', prop: 'phone', tod: 'day', tone: 'final'}); // 063
B(251, 253, A, 'phone', ['nico'], {at: ['nico'], ph: {ui: 'timer', label: 'LA TUA PROVA', big: 'FINITA', sub: 'La tua prova è terminata.'}, tod: 'day'});
B(253, 254, A, 'close', ['nico'], {at: ['nico'], e: 'curious', prop: 'phone', tod: 'day', tone: 'final'});
B(254, 255, A, 'phone', ['nico'], {at: ['nico'], ph: {ui: 'ask', q: 'Vuoi assegnare la prossima trasformazione a qualcun altro?', sub: 'La tua prova è terminata.', away: true}, tod: 'day'});
B(255, 257, A, 'close', ['nico'], {at: ['nico'], e: 'deadpan', prop: 'phone', tod: 'day', tone: 'final'});
B(257, 257.5, A, 'wide', ['primoAnno'], {at: ['primo'], wi: 1, bg: 2, e: 'bored', prop: 'phone', tod: 'day', tone: 'final'}); // 064
B(257.5, 258, A, 'close', ['primoAnno'], {at: ['primo'], e: 'bored', prop: 'phone', z: 'down', tod: 'day', tone: 'final', az: 180});
B(258, 259, A, 'ots', ['primoAnno', 'nico'], {at: ['primo', 'nico'], e: 'bored', tod: 'day', tone: 'final'});
B(259, 260, A, 'close', ['primoAnno'], {at: ['primo'], e: 'curious', prop: 'phone', tod: 'day', tone: 'final', az: 180}); // 065
B(260, 261, A, 'close', ['primoAnno'], {at: ['primo'], e: 'attentive', prop: 'phone', tod: 'day', tone: 'final', az: 160});
B(261, 262, A, 'phone', ['primoAnno'], {at: ['primo'], skin: '#dcae88', ph: {ui: 'ad', q: 'Vuoi diventare il ragazzo più attraente della scuola?', cta: 'PROVA GRATUITA — 7 GIORNI', ctaAt: 1.4, small: true}, tod: 'day'});
B(262, 263, A, 'close', ['primoAnno'], {at: ['primo'], e: 'nervous', prop: 'phone', z: 'down', tod: 'day', tone: 'final', az: 180});
B(263, 264, A, 'close', ['primoAnno'], {at: ['primo'], e: 'sheepish', z: 'away', tod: 'day', tone: 'final', az: 165});
B(264, 265, A, 'wide', ['primoAnno'], {at: ['primo'], wi: 1, bg: 3, e: 'sheepish', tod: 'day', tone: 'final'});
B(265, 266, A, 'phone', ['primoAnno'], {at: ['primo'], skin: '#dcae88', ph: {ui: 'ask', q: 'Vuoi attivare la trasformazione?', press: 1.0}, tod: 'day'});
B(266, 267, A, 'phone', ['primoAnno'], {at: ['primo'], skin: '#dcae88', ph: {ui: 'black'}, tod: 'day'}); // 066
B(267, 269, A, 'phone', ['primoAnno'], {at: ['primo'], skin: '#dcae88', ph: {ui: 'black', text: 'NUOVA TRASFORMAZIONE ATTIVATA.', size: 22, at: 0.6}, tod: 'day'});
B(269, 271, A, 'card', ['nico'], {card: {lines: [], ring: true, accent: '#b79bff'}});
B(271, 272, A, 'card', ['nico'], {card: {lines: ['E tu?'], sizes: [110], accent: '#b79bff'}}); // 067
B(272, 272.5, A, 'card', ['nico'], {card: {lines: ['Accetteresti di diventare il ragazzo più attraente della scuola,'], sizes: [54]}});
B(272.5, 273, A, 'card', ['nico'], {card: {lines: ['Accetteresti di diventare il ragazzo più attraente della scuola,', 'sapendo che tutto potrebbe finire così?'], sizes: [54, 54]}});
B(273, 274, A, 'card', ['nico'], {card: {lines: ['Scrivi la tua risposta nei commenti.'], sizes: [60], accent: '#b79bff', fadeOut: true}});

export default S;
