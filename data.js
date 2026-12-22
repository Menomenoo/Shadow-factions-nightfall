/* Shadow Factions: Nightfall — full catalog data (v19 parity)
   No secrets here. Prices are the proposed EGP starting prices from the
   draft terms (simulated top-up only — no real money moves in this build).
   Every item has a real 3D image in assets/ (img = file stem, no extension;
   the renderer tries .webp then .png). No emoji placeholders for items. */
window.NIGHTFALL_DATA = {
  factions: [
    { id:'shadow', name:'صيادو الظل', bonus:'+15% هجوم / فرصة حرجة', desc:'حُرّاس الليل الذين لا يراهم أحد. تربّوا في أزقة المدينة المظلمة على قانون واحد: الضربة الأولى هي الأخيرة. لا يعرف أحد وجوههم — ولا حتى هم أنفسهم.', img:'faction-shadow' },
    { id:'tech', name:'حرّاس التقنية', bonus:'+15% ذهب / مخبأ', desc:'بناة المدينة الحديدية وحماة أسرارها. حوّلوا العلم إلى سلاح، والآلات إلى جيش لا ينام. من يملك التقنية يملك نايتفل — ومن يعاديهم يجد طائراتهم فوق رأسه قبل أن يرفع سيفه.', img:'faction-tech' },
    { id:'blood', name:'سحرة الدم', bonus:'+15% طاقة / مهارة', desc:'أقدم سحرة المدينة وأخطرهم. يشربون من دماء أعدائهم ليحوّلوها إلى قوة، وكل قطرة دم تُراق في نايتفل تزيد سحرهم اشتعالًا. القمر الدموي هو إلههم، والليل هو معبدهم.', img:'faction-blood' },
    { id:'void', name:'أسياد العدم', bonus:'فصيل سري — يُفتح بشروط خفية', desc:'لا أحد يعرف من أين جاؤوا — ولا أحد عاد ليحكي. يقولون إنهم كانوا الفصيل الأول قبل أن يبتلعهم الفراغ، وإنهم عادوا ليستردّوا مدينة لم تعد تذكرهم. من يفتح هذا الفصيل لا يعود كما كان.', img:'faction-void', secret:true },
  ],
  avatars: [
    { id:'av1', name:'صياد الظلال', img:'av1-shadow-hunter' }, { id:'av2', name:'حارسة التقنية', img:'av2-tech-guardian' },
    { id:'av3', name:'ساحرة الدم', img:'av3-blood-witch' }, { id:'av4', name:'سيد العدم', img:'av4-void-lord' },
    { id:'av5', name:'ملكة الليل', img:'av5-night-queen' }, { id:'av6', name:'محارب النيون', img:'av6-neon-warrior' },
    { id:'av7', name:'سيد الدم', img:'av7-blood-lord' }, { id:'av8', name:'عميلة الشبح', img:'av8-ghost-agent' },
    { id:'av9', name:'ملك الصقيع', img:'event-frost-king', frostShop:true }, /* v129.18 — صورة حدث الصقيع: تُفتح من متجر الحدث فقط (120 عملة)، الإعدادات تقفلها قبل الشراء */
  ],
  weapons: [
    /* v45 — the market catalog rebuilt from Mina's 30 screenshots of the
       ORIGINAL (2026-12-02, see v45-catalog.md): same names, tiers,
       per-stat bonuses (`stats` = ordered [stat, bonus] pairs, display
       order = the card's order, primary stat first), quotes and
       confirmed prices. `power` is the rank power on the card (the sum
       of the bonuses) AND the input to the v25 gear formulas — those
       formulas were reverse-engineered from Meno's observed totals
       (attack 38 / speed 14 / defense 25 / stamina 14 / crit 23,
       power 516 @ L5), so `power` is NOT recomputed from `stats` for
       relics/gadgets/crafted where the two differ. Prices without a
       screenshot are interpolated on the confirmed price curve and
       flagged in v45-catalog.md — do not present them as confirmed. */
    { id:'w-rusty-pistol', name:'مسدس صدئ', rank:1, power:1, price:120, kind:'gold', img:'w-rusty-pistol', tier:'شائع', stats:[['attack',1]], quote:'يصدر صوتًا أكثر مما يصيب.' },
    { id:'w-back-alley-knife', name:'سكين الأزقة الخلفية', rank:2, power:3, price:240, kind:'gold', img:'w-back-alley-knife', tier:'شائع', stats:[['attack',2],['speed',1]], quote:'صغيرة، صامتة، وكافية.' },
    { id:'w-rust-shard-blade', name:'نصل الشظية الصدئ', rank:3, power:2, price:180, kind:'gold', img:'w-rust-shard-blade', tier:'شائع', stats:[['attack',2]], quote:'انتُزع من حرب عصابات على الأرصفة.' },
    { id:'w-neon-tanto', name:'تانتو النيون', rank:4, power:4, price:300, kind:'gold', img:'w-neon-tanto', tier:'شائع', stats:[['attack',3],['speed',1]], quote:'حدّه يطنّ عند 40 هرتز.' },
    { id:'w-dock-axe', name:'فأس عامل الأرصفة', rank:5, power:4, price:320, kind:'gold', img:'w-dock-axe', tier:'شائع', stats:[['attack',4]], quote:'بُنيت لتفكيك الصناديق، والسفن، والناس.' },
    { id:'w-compound-bow', name:'قوس الصيد المركّب', rank:6, power:7, price:540, kind:'gold', img:'w-compound-bow', tier:'ممتاز', stats:[['attack',5],['speed',2]], quote:'لا صوت سوى حفيف الوتر.' },
    { id:'w-enchanted-staff', name:'عصا الملف المسحور', rank:7, power:9, price:900, kind:'gold', img:'w-enchanted-staff', tier:'ممتاز', stats:[['crit',7],['attack',2]], quote:'عتاد قياسي لسحرة الدم.' },
    { id:'w-void-rifle', name:'بندقية مستدعي الفراغ', rank:8, power:8, price:720, kind:'gold', img:'w-void-rifle', tier:'ممتاز', stats:[['attack',6],['crit',2]], quote:'تطلق رصاصات تهمس.' },
    { id:'w-twin-neon', name:'سيوف النيون المزدوجة', rank:9, power:10, price:1100, kind:'gold', img:'w-twin-neon', tier:'ممتاز', stats:[['attack',7],['speed',3]], quote:'تصلان يتوهجان بلونين مختلفين — كي يعرفوا من قتلهم.' },
    { id:'w-reaper-scythe', name:'منجل الحاصد الصامت', rank:10, power:12, price:1500, kind:'gold', img:'w-reaper-scythe', tier:'نادر', stats:[['attack',10],['speed',2]], quote:'الحصاد في نايتفال لا علاقة له بالقمح.' },
    { id:'w-crimson-executioner', name:'الجلّاد القرمزي', rank:11, power:14, price:2000, kind:'gold', img:'w-crimson-executioner', tier:'نادر', stats:[['attack',11],['crit',3]], quote:'مالك واحد. مئة نهاية.' },
    { id:'w-lunar-plasma', name:'قاذف البلازما القمري', rank:12, power:15, price:2400, kind:'gold', img:'w-lunar-plasma', tier:'نادر', stats:[['attack',12],['crit',3]], quote:'يحرق الهواء قبل أن يحرق الهدف.' },
    { id:'w13', name:'نصل بُعد الفراغ', rank:13, power:19, price:0, kind:'nemesis', img:'w13-dimensional-blade', tier:'ملحمي', stats:[['attack',15],['crit',4]], quote:'حدّه موجود في مكانين في وقت واحد.', obtain:'سلسلة نصل بُعد الفراغ' }, /* v129.17 (market audit نصوص-م1) — سطر «يُحصَل عليه من» */
    { id:'w-starwar-hammer', name:'مطرقة حرب النجوم', rank:14, power:19, price:3950, kind:'gold', img:'w-starwar-hammer', tier:'ملحمي', stats:[['attack',17],['stamina',2]], quote:'وزنها كنجم صغير منطفئ.' },
    { id:'w-doom-launcher', name:'قاذفة ليل القيامة', rank:15, power:30, price:6200, kind:'gold', img:'w-doom-launcher', tier:'أسطوري', stats:[['attack',18],['speed',6],['crit',6]], quote:'قوة تنافس أسلحة الشحن، وثمنها لعبٌ لا مال.' }, /* v129.17 (market audit مانع 1) — حذف ادعاء الظهور المحدود بدورة: السلاح دائم في السوق بلا أي كود دوران */
    { id:'w-worldsend-bow', name:'قوس نهاية العالم', rank:16, power:33, price:0, kind:'exclusive', img:'w-worldsend-bow', tier:'أسطوري', stats:[['attack',18],['speed',10],['crit',5]], quote:'قوسٌ صُنع لسهم واحد أخير.', obtain:'غير متاح حالياً — سيُعلن مصدره لاحقاً' }, /* v129.17 (market audit نصوص-م1) — حذف الجزء المقطوع من الاقتباس: لا سلسلة بهذا الاسم في اللعبة (قرار مينا معلّق منذ v45) */
    { id:'w-first-king-blade', name:'نصل أول ملك', rank:17, power:32, price:0, kind:'exclusive', img:'w-first-king-blade', tier:'أسطوري', stats:[['attack',21],['speed',5],['crit',6]], quote:'سيف أول ملوك نايتفال. لا يُشترى — يُستحق.', obtain:'غير متاح حالياً — سيُعلن مصدره لاحقاً' }, /* v129.17 (market audit نصوص-م1) — سطر «يُحصَل عليه من»؛ السلسلة نفسها غير مبنية بعد (قرار مينا معلّق منذ v45) */
    { id:'w-black-fate-spear', name:'رمح القدر الأسود', rank:18, power:26, price:5400, kind:'gold', img:'w-black-fate-spear', tier:'أسطوري', stats:[['attack',20],['crit',6]], quote:'السلاح الأسطوري الذي أنهى حرب الفصائل الأولى. يُقال إنه يختار حامله.' },
    { id:'w17', name:'سيف بطل الفصيل', rank:19, power:33, price:0, kind:'exclusive', img:'w17-guild-champion-sword', tier:'أسطوري', stats:[['attack',20],['speed',7],['crit',6]], quote:'سلاح حصري لا يُشترى — يُمنح فقط لبطل الفصيل كل أسبوع.', obtain:'بطل الفصيل الأسبوعي' }, /* v129.17 (market audit نصوص-م1) — سطر «يُحصَل عليه من» */
    /* Chain reward (not in the market): سيف الشفق — its price/tier are
       not in the screenshots; kind 'exclusive' so it shows with the
       prizes, never for sale. */
    { id:'w14', name:'سيف الشفق', power:30, price:0, kind:'exclusive', img:'w14-twilight-sword', quote:'شفقٌ أخير قبل الفجر — لمن أكمل الطريق.', obtain:'سلسلة سيف الشفق' }, /* v129.17 (market audit نصوص-م1) — كان بلا اقتباس أصلاً؛ أُضيف اقتباس + سطر «يُحصَل عليه من» */
    { id:'w-frost-king-blade', name:'نصل ملك الصقيع', power:28, price:0, kind:'exclusive', img:'w-frost-king-blade', tier:'أسطوري', stats:[['attack',16],['speed',7],['crit',5]], quote:'تاجٌ ذاب… وبقي النصل.', obtain:'متجر حدث أسبوع الصقيع — 350 عملة صقيع' }, /* v129.18 — سلاح حدث الصقيع الحصري (قوة 28، لا يُباع) */
    { id:'w20-tournament', name:'سيف بطل الدوري', power:37, price:0, kind:'exclusive', img:'p4-king-sword', quote:'سيفٌ لا يُمنح إلا لمتصدر دوري النقاط الأسبوعي.', obtain:'دوري النقاط الأسبوعي — المركز الأول' }, /* v129.17 (market audit نصوص-م1) — كان بلا اقتباس أصلاً؛ أُضيف اقتباس + سطر «يُحصَل عليه من» */
    { id:'p1', name:'نصل الفجر الأسطوري', power:34, price:240, kind:'shard', img:'p1-dawn-blade' }, /* v129.16 (E-1) — 300→240◆: the old top shard weapons undercut the new L20 tier (w52 p45/300◆) — same inversion class as E-1 */
    { id:'p2', name:'قوس القمر الدامي', power:35, price:255, kind:'shard', img:'p2-blood-moon-bow' }, /* v129.16 (E-1) — 345→255◆ */
    { id:'p3', name:'مطرقة الفراغ', power:36, price:285, kind:'shard', img:'p3-void-hammer' }, /* v129.17.1 — 270→285◆: فوق w62 (قوة 36 ذهب) في أيام الشظايا، وتحت w52 */
    { id:'p4', name:'سيف ملك المدينة', power:38, price:300, kind:'shard', img:'p4-king-sword' }, /* v129.17.1 — 285→300◆: أقوى من w62 وأعلى منه في أيام الشظايا، وفجوة 30◆ تحت w52 (330◆) */
    /* v129.13 — Wave 1 weapon ladder (v2 §1): 5 tiers L20/30/50/75/100
       (1 gold + 1 shard each) + 2 gap weapons L9/L11. Every new weapon
       carries an explicit minLevel (marketReqLevel takes the max of the
       power formula and minLevel). Sell = half price in buying currency. */
    { id:'w-dusk-fire-sword', name:'سيف غروب النار', power:33, price:10000, kind:'gold', img:'w61-dusk-fire-sword', tier:'أسطوري', stats:[['attack',26],['speed',4],['crit',3]], quote:'يغرب معه كل أملٍ في النجاة.', minLevel:9 },
    { id:'w-night-meteor-launcher', name:'قاذفة نيزك الليل', power:36, price:20000, kind:'gold', img:'w62-night-meteor-launcher', tier:'أسطوري', stats:[['attack',28],['speed',5],['crit',3]], quote:'يسقط من السماء قبل أن تسمع صوته.', minLevel:11 },
    { id:'w-night-hurricane-axe', name:'فأس إعصار الليل', power:42, price:100000, kind:'gold', img:'w51-night-hurricane-axe', tier:'أسطوري', stats:[['attack',34],['speed',5],['crit',3]], quote:'يعصف بكل من يقف في طريقه.', minLevel:20 }, /* v129.16 (E-1) — gold UNCHANGED: 100,000 = 5 days of active gold income at L20 (days-parity rule, design v2 §2.3) */
    { id:'w-dawn-falcon-bow', name:'قوس صقر الفجر', power:45, price:330, kind:'shard', img:'w52-dawn-falcon-bow', tier:'أسطوري', stats:[['attack',36],['speed',6],['crit',3]], quote:'سهمه يسبق الفجر نفسه.', minLevel:20 }, /* v129.17 (E-9) — 300→330◆: at 300◆ w52 cost 6.67◆/power, cheaper per point than p1–p4 (7.06–7.50), so p4 (285◆) was a dead step at L20 (only 15◆ for +7 power). At 330◆ w52 is 7.33◆/power and 12.2 days ≈ 2.4× the gold anchor's 5 days — still inside the §2.3 days-parity band; p4 keeps a real 45◆ gap below it. (v129.16 E-1: 600→300◆) */
    { id:'w-full-moon-staff', name:'عصا نور البدر', power:47, price:350, kind:'shard', img:'w148-full-moon-staff', tier:'أسطوري', stats:[['attack',37],['speed',6],['crit',4]], quote:'ضوء البدر يهدي ضرباتها.', minLevel:25 }, /* v129.16 (E-1) — 800→350◆ */
    { id:'w-storm-king-sword', name:'سيف ملك العواصف', power:48, price:150000, kind:'gold', img:'w53-storm-king-sword', tier:'أسطوري', stats:[['attack',38],['speed',6],['crit',4]], quote:'من يحمله يحكم العاصفة.', minLevel:30 }, /* v129.16 (E-1) — 250,000→150,000: 6.8 days of gold income at L30 */
    { id:'w-dragon-heart-hammer', name:'مطرقة قلب التنين', power:52, price:400, kind:'shard', img:'w54-dragon-heart-hammer', tier:'أسطوري', stats:[['attack',42],['stamina',6],['crit',4]], quote:'في قلبها نار تنينٍ حي.', minLevel:30 }, /* v129.16 (E-1) — 1000→400◆: 14.3 days ≈ 2× the gold weapon's 6.8 days */
    { id:'w-night-whisper-blade', name:'نصل همس الليل', power:55, price:500, kind:'shard', img:'w149-night-whisper-blade', tier:'أسطوري', stats:[['attack',44],['speed',6],['crit',5]], quote:'تسمعه بعد أن يقطع.', minLevel:40 }, /* v129.16 (E-1) — 1200→500◆ */
    { id:'w-eternity-guard-spear', name:'رمح حارس الأبدية', power:56, price:300000, kind:'gold', img:'w55-eternity-guard-spear', tier:'خرافي', stats:[['attack',44],['speed',7],['crit',5]], quote:'حارسٌ لم يغادر بوابته منذ ألف عام.', minLevel:50 }, /* v129.16 (E-1) — 600,000→300,000: 10 days of gold income at L50 */
    { id:'w-king-wraith-blade', name:'نصل شبح الملك', power:60, price:600, kind:'shard', img:'w56-king-wraith-blade', tier:'خرافي', stats:[['attack',48],['speed',7],['crit',5]], quote:'شبح ملك لا ينام أبدًا.', minLevel:50 }, /* v129.16 (E-1) — 1500→600◆: 20 days ≈ 2× the gold weapon's 10 days */
    { id:'w-sky-wrath-axe', name:'فأس غضب السماء', power:63, price:750, kind:'shard', img:'w150-sky-wrath-axe', tier:'خرافي', stats:[['attack',51],['stamina',7],['crit',5]], quote:'غضبها يهز السماء.', minLevel:60 }, /* v129.16 (E-1) — 1800→750◆ */
    { id:'w-soul-reaper-scythe', name:'منجل حصاد الأرواح', power:64, price:500000, kind:'gold', img:'w57-soul-reaper-scythe', tier:'خرافي', stats:[['attack',51],['speed',8],['crit',5]], quote:'يحصد الأرواح قبل الأجساد.', minLevel:75 }, /* v129.16 (E-1) — 1,500,000→500,000: 13.2 days of gold income at L75 */
    { id:'w-void-throne-staff', name:'عصا عرش الفراغ', power:68, price:900, kind:'shard', img:'w58-void-throne-staff', tier:'خرافي', stats:[['attack',54],['crit',8],['speed',6]], quote:'من الفراغ جاءت العروش.', minLevel:75 }, /* v129.16 (E-1) — 2100→900◆: 28 days ≈ 2× the gold weapon's 13.2 days */
    { id:'w-darkness-heir-sword', name:'سيف وريث الظلام', power:71, price:1100, kind:'shard', img:'w151-darkness-heir-sword', tier:'خرافي', stats:[['attack',57],['speed',8],['crit',6]], quote:'ورث ظلاماً لا ينتهي.', minLevel:85 }, /* v129.16 (E-1) — 2500→1100◆ */
    { id:'w-night-emperor-sword', name:'سيف إمبراطور الليل', power:72, price:900000, kind:'gold', img:'w59-night-emperor-sword', tier:'إلهي', stats:[['attack',57],['speed',9],['crit',6]], quote:'سيفٌ لا يُرفع إلا مرة واحدة في العمر.', minLevel:100 }, /* v129.16 (E-1) — 3,000,000→900,000: 20 days of gold income at L100 */
    { id:'w-doom-star-launcher', name:'قاذفة نجم الفناء', power:76, price:1500, kind:'shard', img:'w60-doom-star-launcher', tier:'إلهي', stats:[['attack',60],['speed',9],['crit',7]], quote:'نجمٌ سقط ليُنهي كل الحروب.', minLevel:100 }, /* v129.16 (E-1) — 12000→1500◆: 43 days ≈ 2× the gold weapon's 20 days */
    /* v129.17 — full ladder Waves 2+3+4a+4b (Mina 2026-12-10 20:36 «خلى سلاح لكل مستوى عشان مش يبقى فى فجوة»): 85 gold filler weapons, one per gap level — every level 1–100 now opens a weapon. Prices are the MONOTONIC recomputation (v129.17 price-stabilization pass): the design doc's filler tables sawtoothed (L21 p43/55,000 < L20 tier p42/100,000 — strict gold domination), so fillers now span (prev tier anchor, next tier anchor), strictly increasing. Anchors unchanged (days-parity §2.3). Stats per design §6 templates (sum = power); tied powers on consecutive levels use variant B (attack −2, secondary +2) so the mix always differs. */
    { id:'w-dawn-lightning-sword', name:'سيف برق الفجر', power:21, price:4000, kind:'gold', img:'w63-dawn-lightning-sword', tier:'ملحمي', stats:[['attack',17],['speed',3],['crit',1]], quote:'برق الفجر يسبق الشمس.', minLevel:5 },
    { id:'w-sandstorm-axe', name:'فأس عاصفة الرمال', power:31, price:6500, kind:'gold', img:'w64-sandstorm-axe', tier:'أسطوري', stats:[['attack',25],['stamina',3],['crit',3]], quote:'عاصفة رمال تبتلع القوافل.', minLevel:8 },
    { id:'w-soul-hunter-bow', name:'قوس صياد الأرواح', power:34, price:14000, kind:'gold', img:'w65-soul-hunter-bow', tier:'أسطوري', stats:[['attack',27],['speed',5],['crit',2]], quote:'يصطاد الروح قبل الجسد.', minLevel:10 },
    { id:'w-fort-guard-spear', name:'رمح حارس الحصن', power:39, price:35000, kind:'gold', img:'w66-fort-guard-spear', tier:'أسطوري', stats:[['attack',31],['speed',4],['crit',4]], quote:'حارس الحصن لا ينام.', minLevel:14 },
    { id:'w-mountain-heart-hammer', name:'مطرقة قلب الجبل', power:39, price:40000, kind:'gold', img:'w67-mountain-heart-hammer', tier:'أسطوري', stats:[['attack',32],['stamina',4],['crit',3]], quote:'قلب الجبل ينبض غضبًا.', minLevel:15 },
    { id:'w-moon-shadow-blade', name:'نصل ظل القمر', power:40, price:45000, kind:'gold', img:'w68-moon-shadow-blade', tier:'أسطوري', stats:[['attack',32],['speed',5],['crit',3]], quote:'ظل القمر يقطع بصمت.', minLevel:16 },
    { id:'w-night-harvest-scythe', name:'منجل حصاد الليل', power:40, price:50000, kind:'gold', img:'w69-night-harvest-scythe', tier:'أسطوري', stats:[['attack',32],['speed',4],['crit',4]], quote:'يحصد قبل أن يشعر أحد.', minLevel:17 },
    { id:'w-deep-fire-staff', name:'عصا نار الأعماق', power:41, price:55000, kind:'gold', img:'w70-deep-fire-staff', tier:'أسطوري', stats:[['attack',33],['speed',4],['crit',4]], quote:'قوتها من أعماق العالم.', minLevel:18 },
    { id:'w-black-thunder-launcher', name:'قاذفة الرعد الأسود', power:41, price:65000, kind:'gold', img:'w71-black-thunder-launcher', tier:'أسطوري', stats:[['attack',32],['speed',6],['crit',3]], quote:'صوتها يسبق دمارها.', minLevel:19 },
    { id:'w-sand-sultan-sword', name:'سيف سلطان الرمال', power:43, price:105000, kind:'gold', img:'w72-sand-sultan-sword', tier:'أسطوري', stats:[['attack',34],['speed',5],['crit',4]], quote:'سلطان الرمال لا يرحم العطشى.', minLevel:21 },
    { id:'w-bone-breaker-axe', name:'فأس كاسر العظام', power:43, price:110000, kind:'gold', img:'w73-bone-breaker-axe', tier:'أسطوري', stats:[['attack',35],['stamina',4],['crit',4]], quote:'يكسر العظم قبل الدرع.', minLevel:22 },
    { id:'w-falcon-eye-bow', name:'قوس عين الصقر', power:44, price:115000, kind:'gold', img:'w74-falcon-eye-bow', tier:'أسطوري', stats:[['attack',34],['speed',6],['crit',4]], quote:'عين صقر لا ترمش.', minLevel:23 },
    { id:'w-sky-lightning-spear', name:'رمح برق السماء', power:44, price:120000, kind:'gold', img:'w75-sky-lightning-spear', tier:'أسطوري', stats:[['attack',35],['speed',4],['crit',5]], quote:'يصل قبل أن تراه.', minLevel:24 },
    { id:'w-fire-mountain-hammer', name:'مطرقة جبل النار', power:44, price:125000, kind:'gold', img:'w76-fire-mountain-hammer', tier:'أسطوري', stats:[['attack',36],['stamina',4],['crit',4]], quote:'جبل نار يهوي عليك.', minLevel:25 },
    { id:'w-storm-lord-blade', name:'نصل سيد العاصفة', power:44, price:130000, kind:'gold', img:'w77-storm-lord-blade', tier:'أسطوري', stats:[['attack',35],['speed',5],['crit',4]], quote:'عاصفة تسبق صوت الرعد.', minLevel:26 },
    { id:'w-serpent-eye-dagger', name:'خنجر عين الأفعى', power:44, price:135000, kind:'gold', img:'w78-serpent-eye-dagger', tier:'أسطوري', stats:[['attack',33],['speed',7],['crit',4]], quote:'صغير، صامت، وقاتل.', minLevel:27 },
    { id:'w-ancient-wisdom-staff', name:'عصا حكمة القدماء', power:44, price:140000, kind:'gold', img:'w79-ancient-wisdom-staff', tier:'أسطوري', stats:[['attack',35],['speed',4],['crit',5]], quote:'حكمة القدماء تهمس ليلًا.', minLevel:28 },
    { id:'w-north-star-launcher', name:'قاذفة نجم الشمال', power:44, price:145000, kind:'gold', img:'w80-north-star-launcher', tier:'أسطوري', stats:[['attack',34],['speed',6],['crit',4]], quote:'نجم الشمال يسقط نارًا.', minLevel:29 },
    { id:'w-desert-crown-sword', name:'سيف تاج الصحراء', power:49, price:160000, kind:'gold', img:'w81-desert-crown-sword', tier:'أسطوري', stats:[['attack',39],['speed',6],['crit',4]], quote:'تاج الصحراء يُنتزع بالدم.', minLevel:31 },
    { id:'w-earthquake-axe', name:'فأس زلزال الأرض', power:49, price:167000, kind:'gold', img:'w82-earthquake-axe', tier:'أسطوري', stats:[['attack',40],['stamina',5],['crit',4]], quote:'زلزال يمشي على قدمين.', minLevel:32 },
    { id:'w-dawn-eagle-bow', name:'قوس نسر الفجر', power:49, price:174000, kind:'gold', img:'w83-dawn-eagle-bow', tier:'أسطوري', stats:[['attack',38],['speed',7],['crit',4]], quote:'نسر الفجر ينقض أولًا.', minLevel:33 },
    { id:'w-throne-guard-spear', name:'رمح حارس العرش', power:49, price:181000, kind:'gold', img:'w84-throne-guard-spear', tier:'أسطوري', stats:[['attack',39],['speed',5],['crit',5]], quote:'حارس العرش يقف أبدًا.', minLevel:34 },
    { id:'w-volcano-fire-hammer', name:'مطرقة نار البركان', power:49, price:188000, kind:'gold', img:'w85-volcano-fire-hammer', tier:'أسطوري', stats:[['attack',40],['stamina',5],['crit',4]], quote:'نار البركان تسحق الحجر.', minLevel:35 },
    { id:'w-desert-wraith-blade', name:'نصل شبح الصحراء', power:50, price:195000, kind:'gold', img:'w86-desert-wraith-blade', tier:'أسطوري', stats:[['attack',40],['speed',6],['crit',4]], quote:'شبح الصحراء لا يترك أثرًا.', minLevel:36 },
    { id:'w-death-king-scythe', name:'منجل ملك الموت', power:50, price:202000, kind:'gold', img:'w87-death-king-scythe', tier:'أسطوري', stats:[['attack',40],['speed',5],['crit',5]], quote:'ملك الموت يحصد بنفسه.', minLevel:37 },
    { id:'w-ice-throne-staff', name:'عصا عرش الجليد', power:50, price:209000, kind:'gold', img:'w88-ice-throne-staff', tier:'أسطوري', stats:[['attack',38],['speed',7],['crit',5]], quote:'عرش الجليد يجمّد الدم.', minLevel:38 },
    { id:'w-dragon-eye-launcher', name:'قاذفة عين التنين', power:50, price:216000, kind:'gold', img:'w89-dragon-eye-launcher', tier:'أسطوري', stats:[['attack',39],['speed',7],['crit',4]], quote:'عين التنين ترمي اللهب.', minLevel:39 },
    { id:'w-shadow-ruler-sword', name:'سيف حاكم الظلال', power:50, price:223000, kind:'gold', img:'w90-shadow-ruler-sword', tier:'أسطوري', stats:[['attack',40],['speed',6],['crit',4]], quote:'حاكم الظلال لا يظهر نهارًا.', minLevel:40 },
    { id:'w-storm-reaper-axe', name:'فأس حاصد العواصف', power:50, price:230000, kind:'gold', img:'w91-storm-reaper-axe', tier:'أسطوري', stats:[['attack',41],['stamina',5],['crit',4]], quote:'يحصد العواصف كما يحصد الرؤوس.', minLevel:41 },
    { id:'w-fate-arrow-bow', name:'قوس سهم القدر', power:50, price:237000, kind:'gold', img:'w92-fate-arrow-bow', tier:'أسطوري', stats:[['attack',39],['speed',7],['crit',4]], quote:'سهمه لا يخطئ هدفه.', minLevel:42 },
    { id:'w-skybolt-spear', name:'رمح صاعقة السماء', power:51, price:244000, kind:'gold', img:'w93-skybolt-spear', tier:'أسطوري', stats:[['attack',41],['speed',5],['crit',5]], quote:'صاعقة سماء بلا غيوم.', minLevel:43 },
    { id:'w-world-rock-hammer', name:'مطرقة صخرة العالم', power:51, price:251000, kind:'gold', img:'w94-world-rock-hammer', tier:'أسطوري', stats:[['attack',42],['stamina',5],['crit',4]], quote:'صخرة العالم تسقط مرة.', minLevel:44 },
    { id:'w-dark-eye-blade', name:'نصل عين الظلام', power:51, price:258000, kind:'gold', img:'w95-dark-eye-blade', tier:'أسطوري', stats:[['attack',41],['speed',6],['crit',4]], quote:'يقطع ما لا يُرى.', minLevel:45 },
    { id:'w-night-lord-dagger', name:'خنجر سيد الليل', power:51, price:265000, kind:'gold', img:'w96-night-lord-dagger', tier:'أسطوري', stats:[['attack',39],['speed',8],['crit',4]], quote:'سيد الليل يطعن صامتًا.', minLevel:46 },
    { id:'w-dragon-fire-staff', name:'عصا نار التنين', power:51, price:272000, kind:'gold', img:'w97-dragon-fire-staff', tier:'أسطوري', stats:[['attack',41],['speed',5],['crit',5]], quote:'نار تنين نائم تستيقظ.', minLevel:47 },
    { id:'w-sky-meteor-launcher', name:'قاذفة شهاب السماء', power:51, price:279000, kind:'gold', img:'w98-sky-meteor-launcher', tier:'أسطوري', stats:[['attack',40],['speed',7],['crit',4]], quote:'شهاب السماء يمحو الحصون.', minLevel:48 },
    { id:'w-kings-glory-sword', name:'سيف مجد الملوك', power:51, price:286000, kind:'gold', img:'w99-kings-glory-sword', tier:'أسطوري', stats:[['attack',41],['speed',6],['crit',4]], quote:'مجد الملوك يُكتب بالحديد.', minLevel:49 },
    { id:'w-shadow-king-sword', name:'سيف ملك الظلال', power:57, price:310000, kind:'gold', img:'w100-shadow-king-sword', tier:'خرافي', stats:[['attack',46],['speed',7],['crit',4]], quote:'حدّه يحسم المعارك قبل أن تبدأ.', minLevel:51 },
    { id:'w-hell-volcano-axe', name:'فأس بركان الجحيم', power:57, price:318000, kind:'gold', img:'w101-hell-volcano-axe', tier:'خرافي', stats:[['attack',47],['stamina',6],['crit',4]], quote:'بركان الجحيم بين يديك.', minLevel:52 },
    { id:'w-moon-eye-bow', name:'قوس عين القمر', power:57, price:326000, kind:'gold', img:'w102-moon-eye-bow', tier:'خرافي', stats:[['attack',44],['speed',8],['crit',5]], quote:'عين القمر تراك ليلًا.', minLevel:53 },
    { id:'w-sea-lord-spear', name:'رمح سيد البحار', power:57, price:334000, kind:'gold', img:'w103-sea-lord-spear', tier:'خرافي', stats:[['attack',46],['speed',6],['crit',5]], quote:'سيد البحار يطعن كالموج.', minLevel:54 },
    { id:'w-mountain-bolt-hammer', name:'مطرقة صاعقة الجبل', power:57, price:342000, kind:'gold', img:'w104-mountain-bolt-hammer', tier:'خرافي', stats:[['attack',47],['stamina',6],['crit',4]], quote:'صاعقة الجبل تهز القمم.', minLevel:55 },
    { id:'w-ghost-face-blade', name:'نصل وجه الشبح', power:57, price:350000, kind:'gold', img:'w105-ghost-face-blade', tier:'خرافي', stats:[['attack',46],['speed',7],['crit',4]], quote:'وجه بلا ملامح، حدّ بلا رحمة.', minLevel:56 },
    { id:'w-dark-wing-scythe', name:'منجل جناح الظلام', power:57, price:358000, kind:'gold', img:'w106-dark-wing-scythe', tier:'خرافي', stats:[['attack',46],['speed',6],['crit',5]], quote:'جناح الظلام يمر فيسقطون.', minLevel:57 },
    { id:'w-dark-crown-staff', name:'عصا تاج الظلام', power:57, price:366000, kind:'gold', img:'w107-dark-crown-staff', tier:'خرافي', stats:[['attack',44],['speed',8],['crit',5]], quote:'تاج الظلام يختار صاحبه.', minLevel:58 },
    { id:'w-death-star-launcher', name:'قاذفة نجم الموت', power:58, price:374000, kind:'gold', img:'w108-death-star-launcher', tier:'خرافي', stats:[['attack',45],['speed',8],['crit',5]], quote:'نجم الموت يلمع أخيرًا.', minLevel:59 },
    { id:'w-void-sultan-sword', name:'سيف سلطان الفراغ', power:58, price:382000, kind:'gold', img:'w109-void-sultan-sword', tier:'خرافي', stats:[['attack',46],['speed',7],['crit',5]], quote:'سلطان الفراغ يحكم العدم.', minLevel:60 },
    { id:'w-mountain-breaker-axe', name:'فأس كاسر الجبال', power:58, price:390000, kind:'gold', img:'w110-mountain-breaker-axe', tier:'خرافي', stats:[['attack',48],['stamina',6],['crit',4]], quote:'ثقله وحده كافٍ.', minLevel:61 },
    { id:'w-eagle-eye-bow', name:'قوس عين النسر', power:58, price:398000, kind:'gold', img:'w111-eagle-eye-bow', tier:'خرافي', stats:[['attack',45],['speed',8],['crit',5]], quote:'عين نسر تحسم من بعيد.', minLevel:62 },
    { id:'w-castle-guard-spear', name:'رمح حارس القلعة', power:58, price:406000, kind:'gold', img:'w112-castle-guard-spear', tier:'خرافي', stats:[['attack',46],['speed',6],['crit',6]], quote:'حارس القلعة آخر من يسقط.', minLevel:63 },
    { id:'w-quake-heart-hammer', name:'مطرقة قلب الزلزال', power:58, price:414000, kind:'gold', img:'w113-quake-heart-hammer', tier:'خرافي', stats:[['attack',48],['stamina',6],['crit',4]], quote:'قلب الزلزال يدق تحتك.', minLevel:64 },
    { id:'w-dark-lightning-blade', name:'نصل برق الظلام', power:58, price:422000, kind:'gold', img:'w114-dark-lightning-blade', tier:'خرافي', stats:[['attack',46],['speed',7],['crit',5]], quote:'برق أسود يشق الليل.', minLevel:65 },
    { id:'w-poison-lord-dagger', name:'خنجر سيد السموم', power:58, price:430000, kind:'gold', img:'w115-poison-lord-dagger', tier:'خرافي', stats:[['attack',44],['speed',9],['crit',5]], quote:'سيد السموم يبتسم أخيرًا.', minLevel:66 },
    { id:'w-hell-fire-staff', name:'عصا نار الجحيم', power:59, price:438000, kind:'gold', img:'w116-hell-fire-staff', tier:'خرافي', stats:[['attack',47],['speed',6],['crit',6]], quote:'نار الجحيم ترقص حولها.', minLevel:67 },
    { id:'w-storm-flame-launcher', name:'قاذفة لهيب العاصفة', power:59, price:446000, kind:'gold', img:'w117-storm-flame-launcher', tier:'خرافي', stats:[['attack',46],['speed',8],['crit',5]], quote:'لهيب العاصفة يبتلع الصفوف.', minLevel:68 },
    { id:'w-hell-king-sword', name:'سيف ملك الجحيم', power:59, price:454000, kind:'gold', img:'w118-hell-king-sword', tier:'خرافي', stats:[['attack',47],['speed',7],['crit',5]], quote:'ملك الجحيم يضحك أخيرًا.', minLevel:69 },
    { id:'w-quake-lord-axe', name:'فأس سيد الزلازل', power:59, price:462000, kind:'gold', img:'w119-quake-lord-axe', tier:'خرافي', stats:[['attack',48],['stamina',6],['crit',5]], quote:'سيد الزلازل يهز الأرض.', minLevel:70 },
    { id:'w-death-arrow-bow', name:'قوس سهم الموت', power:59, price:470000, kind:'gold', img:'w120-death-arrow-bow', tier:'خرافي', stats:[['attack',46],['speed',8],['crit',5]], quote:'سهم الموت لا يعود.', minLevel:71 },
    { id:'w-end-dawn-spear', name:'رمح فجر النهاية', power:59, price:478000, kind:'gold', img:'w121-end-dawn-spear', tier:'خرافي', stats:[['attack',47],['speed',6],['crit',6]], quote:'فجر النهاية يخترق الظلام.', minLevel:72 },
    { id:'w-world-heart-hammer', name:'مطرقة قلب العالم', power:59, price:486000, kind:'gold', img:'w122-world-heart-hammer', tier:'خرافي', stats:[['attack',48],['stamina',6],['crit',5]], quote:'قلب العالم يرتجف خوفًا.', minLevel:73 },
    { id:'w-hell-flame-blade', name:'نصل لهيب الجحيم', power:59, price:494000, kind:'gold', img:'w123-hell-flame-blade', tier:'خرافي', stats:[['attack',47],['speed',7],['crit',5]], quote:'لهيب الجحيم يلتهم الحديد.', minLevel:74 },
    { id:'w-shadow-emperor-sword', name:'سيف إمبراطور الظلال', power:65, price:516000, kind:'gold', img:'w124-shadow-emperor-sword', tier:'خرافي', stats:[['attack',52],['speed',8],['crit',5]], quote:'إمبراطور الظلال يأمر فيسقطون.', minLevel:76 },
    { id:'w-end-storm-axe', name:'فأس عاصفة النهاية', power:65, price:532000, kind:'gold', img:'w125-end-storm-axe', tier:'خرافي', stats:[['attack',53],['stamina',6],['crit',6]], quote:'عاصفة النهاية لا تهدأ.', minLevel:77 },
    { id:'w-north-eagle-bow', name:'قوس نسر الشمال', power:65, price:548000, kind:'gold', img:'w126-north-eagle-bow', tier:'خرافي', stats:[['attack',51],['speed',9],['crit',5]], quote:'نسر الشمال يصيب في الثلج.', minLevel:78 },
    { id:'w-throne-lion-spear', name:'رمح أسد العرش', power:65, price:564000, kind:'gold', img:'w127-throne-lion-spear', tier:'خرافي', stats:[['attack',52],['speed',6],['crit',7]], quote:'أسد العرش يزأر بالحديد.', minLevel:79 },
    { id:'w-world-doom-hammer', name:'مطرقة دمار العالم', power:65, price:580000, kind:'gold', img:'w128-world-doom-hammer', tier:'خرافي', stats:[['attack',53],['stamina',6],['crit',6]], quote:'ضربة واحدة تكفي.', minLevel:80 },
    { id:'w-night-wraith-blade', name:'نصل شبح الليل', power:65, price:596000, kind:'gold', img:'w129-night-wraith-blade', tier:'خرافي', stats:[['attack',52],['speed',8],['crit',5]], quote:'شبح الليل يزور بلا دعوة.', minLevel:81 },
    { id:'w-death-fang-dagger', name:'خنجر ناب الموت', power:65, price:612000, kind:'gold', img:'w130-death-fang-dagger', tier:'خرافي', stats:[['attack',50],['speed',10],['crit',5]], quote:'ناب الموت يعض مرة.', minLevel:82 },
    { id:'w-dark-wisdom-staff', name:'عصا حكمة الظلام', power:65, price:628000, kind:'gold', img:'w131-dark-wisdom-staff', tier:'خرافي', stats:[['attack',52],['speed',6],['crit',7]], quote:'حكمة الظلام ثمنها غالٍ.', minLevel:83 },
    { id:'w-hell-star-launcher', name:'قاذفة نجم الجحيم', power:66, price:644000, kind:'gold', img:'w132-hell-star-launcher', tier:'خرافي', stats:[['attack',51],['speed',9],['crit',6]], quote:'نجم الجحيم يحرق الأفق.', minLevel:84 },
    { id:'w-eternity-king-sword', name:'سيف ملك الخلود', power:66, price:660000, kind:'gold', img:'w133-eternity-king-sword', tier:'خرافي', stats:[['attack',53],['speed',8],['crit',5]], quote:'ملك الخلود لا يعرف الهزيمة.', minLevel:85 },
    { id:'w-death-wind-axe', name:'فأس ريح الموت', power:66, price:676000, kind:'gold', img:'w134-death-wind-axe', tier:'خرافي', stats:[['attack',54],['stamina',7],['crit',5]], quote:'ريح الموت تحمل اسمه.', minLevel:86 },
    { id:'w-eternity-moon-bow', name:'قوس قمر الخلود', power:66, price:692000, kind:'gold', img:'w135-eternity-moon-bow', tier:'خرافي', stats:[['attack',51],['speed',9],['crit',6]], quote:'قمر الخلود شاهد على صيدك.', minLevel:87 },
    { id:'w-eternity-light-spear', name:'رمح نور الخلود', power:66, price:708000, kind:'gold', img:'w136-eternity-light-spear', tier:'خرافي', stats:[['attack',53],['speed',7],['crit',6]], quote:'نور الخلود يثقب الليل.', minLevel:88 },
    { id:'w-death-soul-hammer', name:'مطرقة روح الموت', power:66, price:724000, kind:'gold', img:'w137-death-soul-hammer', tier:'خرافي', stats:[['attack',54],['stamina',7],['crit',5]], quote:'روح الموت تثقل يدك.', minLevel:89 },
    { id:'w-eternity-dawn-blade', name:'نصل فجر الخلود', power:66, price:740000, kind:'gold', img:'w138-eternity-dawn-blade', tier:'خرافي', stats:[['attack',53],['speed',8],['crit',5]], quote:'فجر لا ينتهي، حدّ لا يصدأ.', minLevel:90 },
    { id:'w-death-shadow-dagger', name:'خنجر ظل الموت', power:66, price:756000, kind:'gold', img:'w139-death-shadow-dagger', tier:'خرافي', stats:[['attack',51],['speed',10],['crit',5]], quote:'ظل الموت أقرب مما تظن.', minLevel:91 },
    { id:'w-eternity-ember-staff', name:'عصا جمر الخلود', power:67, price:772000, kind:'gold', img:'w140-eternity-ember-staff', tier:'خرافي', stats:[['attack',54],['speed',7],['crit',6]], quote:'جمر الخلود لا ينطفئ.', minLevel:92 },
    { id:'w-eternity-meteor-launcher', name:'قاذفة شهاب الخلود', power:67, price:788000, kind:'gold', img:'w141-eternity-meteor-launcher', tier:'خرافي', stats:[['attack',52],['speed',9],['crit',6]], quote:'شهاب الخلود لا يبرد.', minLevel:93 },
    { id:'w-eternity-sultan-sword', name:'سيف سلطان الخلود', power:67, price:804000, kind:'gold', img:'w142-eternity-sultan-sword', tier:'خرافي', stats:[['attack',54],['speed',8],['crit',5]], quote:'سلطان الخلود عرشه أبدي.', minLevel:94 },
    { id:'w-eternity-mountain-axe', name:'فأس جبل الخلود', power:67, price:820000, kind:'gold', img:'w143-eternity-mountain-axe', tier:'خرافي', stats:[['attack',55],['stamina',7],['crit',5]], quote:'جبل الخلود لا ينحني.', minLevel:95 },
    { id:'w-eternity-eagle-bow', name:'قوس نسر الخلود', power:67, price:836000, kind:'gold', img:'w144-eternity-eagle-bow', tier:'خرافي', stats:[['attack',52],['speed',9],['crit',6]], quote:'نسر الخلود لا يخطئ فريسته.', minLevel:96 },
    { id:'w-eternity-hero-spear', name:'رمح بطل الخلود', power:67, price:852000, kind:'gold', img:'w145-eternity-hero-spear', tier:'خرافي', stats:[['attack',54],['speed',7],['crit',6]], quote:'بطل الخلود لا يتراجع.', minLevel:97 },
    { id:'w-eternity-crush-hammer', name:'مطرقة سحق الخلود', power:67, price:868000, kind:'gold', img:'w146-eternity-crush-hammer', tier:'خرافي', stats:[['attack',55],['stamina',7],['crit',5]], quote:'سحق الخلود بلا نهاية.', minLevel:98 },
    { id:'w-eternity-eye-blade', name:'نصل عين الخلود', power:67, price:884000, kind:'gold', img:'w147-eternity-eye-blade', tier:'خرافي', stats:[['attack',54],['speed',8],['crit',5]], quote:'عين الخلود ترى نهايتك.', minLevel:99 },
    /* v62 — first top-up bonus weapon (never sold, never in the trader):
       strong but not top-tier (power 25 < p1's 34 and the tournament
       sword's 37). power = sum of stats, like all weapons. */
    { id:'w-first-topup', name:'سيف الشحنة الأولى', power:25, price:0, kind:'first-topup', img:'w-first-topup', tier:'ملحمي', stats:[['attack',25],['crit',8]], quote:'أول شحنة تستحق سلاحاً يليق بها.' } /* v129.17 (playtest #2) — stats now equal the granted bonuses (attack = power 25, crit = floor(25/3) = 8): the old [20,5] was never granted, so the card understated the sword by +132 total power. */,
    /* v55 — trader-exclusive weapons (kind 'trader'): sold ONLY by the
       wandering trader, never in the Market (market sections filter on
       kind). Gold power 12-19, shard power 20-29 — all cheaper AND
       weaker than p1 (240 ◆ → 34), so no shard trap. `cur` is the trader
       currency (gold/shard). */
    { id:'wt1', name:'سيف رمال الصحراء', power:12, price:1200, kind:'trader', cur:'gold', img:'w-t1-sand-blade', tier:'نادر', stats:[['attack',10],['speed',2]], quote:'شُحذ في رمالٍ لا تعرف الليل.' },
    { id:'wt2', name:'رمح عاصفة الشرق', power:14, price:1700, kind:'trader', cur:'gold', img:'w-t2-storm-spear', tier:'نادر', stats:[['attack',12],['crit',2]], quote:'يضرب قبل أن يُسمع صوته.' },
    { id:'wt3', name:'مطرقة قمم الجبال', power:17, price:2600, kind:'trader', cur:'gold', img:'w-t3-peak-hammer', tier:'ملحمي', stats:[['attack',15],['stamina',2]], quote:'حملها حارسُ قمةٍ لم ينزل منها قط.' },
    { id:'wt4', name:'قوس ظلال الغابة', power:20, price:120, kind:'trader', cur:'shard', img:'w-t4-forest-bow', tier:'ملحمي', stats:[['attack',17],['speed',3]], quote:'سهامه لا تُرى — تُحسّ فقط.' },
    { id:'wt5', name:'نصل دم التنين', power:24, price:180, kind:'trader', cur:'shard', img:'w-t5-dragon-blade', tier:'ملحمي', stats:[['attack',20],['crit',4]], quote:'ما زال دافئاً بدم آخر تنين.' },
    { id:'wt6', name:'عصا نجمة الشمال', power:29, price:230 /* v129.17 — 255→230: p29/255 was dominated by market p1 (p34/240◆) for L12+; trader sequence stays monotonic 225→230 */, kind:'trader', cur:'shard', img:'w-t6-north-star', tier:'أسطوري', stats:[['attack',24],['crit',5]], quote:'تهتدي بها النجوم حين تضلّ طريقها.' },
    { id:'wt7', name:'خنجر سمّ الأفعى', power:13, price:1400, kind:'trader', cur:'gold', img:'w-t7-venom-dagger', tier:'نادر', stats:[['attack',11],['speed',2]], quote:'جرحٌ واحد يكفي.' },
    { id:'wt8', name:'فأس حرب الرعد', power:16, price:2400, kind:'trader', cur:'gold', img:'w-t8-thunder-axe', tier:'ملحمي', stats:[['attack',14],['crit',2]], quote:'صوته يسبق ضربته.' },
    { id:'wt9', name:'رمح أمواج البحر', power:22, price:150, kind:'trader', cur:'shard', img:'w-t9-sea-trident', tier:'ملحمي', stats:[['attack',19],['speed',3]], quote:'من أعماقٍ لا تصلها الشمس.' },
    { id:'wt10', name:'سيف القمر الفضي', power:27, price:225, kind:'trader', cur:'shard', img:'w-t10-moon-blade', tier:'ملحمي', stats:[['attack',22],['crit',5]], quote:'يقطع في ضوء القمر كما في الظلام.' },
    /* v56 — trader weapon LIBRARY: 20 more exclusive weapons (wt11–wt30,
       10 gold + 10 shard) so the trader library totals 30 (15 gold +
       15 shard), rotating 3/day over a 30-day cycle. Same bands as v55:
       gold power 12–19 at 1200–3000, shard power 20–29 at 120–260 —
       all cheaper AND weaker than p1, so no shard trap. */
    { id:'wt11', name:'سيف لهب العنقاء', power:12, price:1200, kind:'trader', cur:'gold', img:'w-t11-phoenix-blade', tier:'نادر', stats:[['attack',10],['crit',2]], quote:'من رماد عنقاءٍ لا تموت.' },
    { id:'wt12', name:'خنجر ظلال الليل', power:13, price:1400, kind:'trader', cur:'gold', img:'w-t12-night-dagger', tier:'نادر', stats:[['attack',11],['speed',2]], quote:'يضرب من حيث لا تنظر.' },
    { id:'wt13', name:'رمح برق الصحراء', power:14, price:1700, kind:'trader', cur:'gold', img:'w-t13-desert-spear', tier:'نادر', stats:[['attack',12],['speed',2]], quote:'برقٌ محبوس في رمح.' },
    { id:'wt14', name:'فأس جليد الشمال', power:15, price:2000, kind:'trader', cur:'gold', img:'w-t14-ice-axe', tier:'نادر', stats:[['attack',13],['stamina',2]], quote:'باردٌ كليالي الشمال الطويلة.' },
    { id:'wt15', name:'مطرقة زلزال الأرض', power:15, price:2100, kind:'trader', cur:'gold', img:'w-t15-quake-hammer', tier:'نادر', stats:[['attack',13],['stamina',2]], quote:'كل ضربةٍ تهزّ الأرض تحتك.' },
    { id:'wt16', name:'قوس صياد النجوم', power:16, price:2400, kind:'trader', cur:'gold', img:'w-t16-star-bow', tier:'ملحمي', stats:[['attack',14],['speed',2]], quote:'سهامه تتبع النجوم.' },
    { id:'wt17', name:'سيف الملوك', power:17, price:2600, kind:'trader', cur:'gold', img:'w-t17-kings-blade', tier:'ملحمي', stats:[['attack',15],['crit',2]], quote:'صُنع لتاجٍ واحد فقط.' },
    { id:'wt18', name:'صولجان العاصفة الذهبية', power:18, price:2800, kind:'trader', cur:'gold', img:'w-t18-storm-scepter', tier:'ملحمي', stats:[['attack',16],['crit',2]], quote:'العاصفة تطيعه.' },
    { id:'wt19', name:'سيف دماء الفجر', power:18, price:2900, kind:'trader', cur:'gold', img:'w-t19-dawn-blade', tier:'ملحمي', stats:[['attack',16],['crit',2]], quote:'يشرب أول ضوءٍ كل فجر.' },
    { id:'wt20', name:'رمح حارس البوابة', power:19, price:3000, kind:'trader', cur:'gold', img:'w-t20-gate-spear', tier:'ملحمي', stats:[['attack',17],['stamina',2]], quote:'لم يعبر أحدٌ من بوابته حيّاً.' },
    { id:'wt21', name:'قوس أرواح المقبرة', power:20, price:120, kind:'trader', cur:'shard', img:'w-t21-ghost-bow', tier:'ملحمي', stats:[['attack',17],['speed',3]], quote:'سهامه تمرّ عبر الجدران.' },
    { id:'wt22', name:'خنجر عين الشيطان', power:21, price:135, kind:'trader', cur:'shard', img:'w-t22-demon-dagger', tier:'ملحمي', stats:[['attack',18],['crit',3]], quote:'يرى ضعفك قبل أن تراه.' },
    { id:'wt23', name:'سيف لهب الجحيم', power:22, price:150, kind:'trader', cur:'shard', img:'w-t23-hellfire-sword', tier:'ملحمي', stats:[['attack',19],['crit',3]], quote:'نارٌ لا تنطفئ.' },
    { id:'wt24', name:'عصا ساحر الظلام', power:23, price:165, kind:'trader', cur:'shard', img:'w-t24-dark-staff', tier:'ملحمي', stats:[['attack',20],['crit',3]], quote:'يهمس بتعاويذ منسية.' },
    { id:'wt25', name:'فأس روح الذئب', power:24, price:180, kind:'trader', cur:'shard', img:'w-t25-wolf-axe', tier:'ملحمي', stats:[['attack',20],['crit',4]], quote:'يعوي مع كل ضربة.' },
    { id:'wt26', name:'رمح ملك الأشباح', power:25, price:195, kind:'trader', cur:'shard', img:'w-t26-ghost-spear', tier:'ملحمي', stats:[['attack',22],['speed',3]], quote:'يحكم جيشاً لا يُرى.' },
    { id:'wt27', name:'نصل القمر الدموي', power:26, price:210, kind:'trader', cur:'shard', img:'w-t27-blood-moon-blade', tier:'ملحمي', stats:[['attack',22],['crit',4]], quote:'يستيقظ فقط في ليلة القمر الدموي.' },
    { id:'wt28', name:'مطرقة قلب البركان', power:27, price:225, kind:'trader', cur:'shard', img:'w-t28-volcano-hammer', tier:'ملحمي', stats:[['attack',22],['crit',5]], quote:'في قلبها جمرة بركانٍ حي.' },
    { id:'wt29', name:'سيف سيد العاصفة', power:28, price:230 /* v129.17 (E-8) — 240→230: p28/240 tied market p1 (p34/240◆) while weaker; now below p1, tail stays monotonic 225→230→235 */, kind:'trader', cur:'shard', img:'w-t29-storm-lord-sword', tier:'أسطوري', stats:[['attack',23],['crit',5]], quote:'البرق يركع لصاحبه.' },
    { id:'wt30', name:'عصا تاج الظلال', power:29, price:235 /* v129.17 (E-8) — 255→235: p29/255 cost 15◆ MORE than market p1 (p34/240◆) while weaker; now below p1 */, kind:'trader', cur:'shard', img:'w-t30-shadow-crown-staff', tier:'أسطوري', stats:[['attack',24],['crit',5]], quote:'تاجٌ من ظلالٍ على رأس سيدها.' },
    /* v129.22 — trader EXCLUSIVES tx1–tx10 (Mina 2026-12-12 «عاوز تطورو
       بالحصرية», spec trader-exclusives-2026-12-12 §2): one per level
       band 5–100, power = gold weapon of the band +2 (always below the
       shard weapon), nominal price P = §2.6 equation ×1.25 exclusivity
       premium, paid mixed: goldPrice = round(0.85P) gold + stonePrice
       shadow stones. Once per lifetime (ownership read from inventory;
       selling allows a later full-price rebuy, no loop — sell-back is
       half the GOLD part only, stones never refunded). kind stays
       'trader' so the player-market ban and enhance base (= P) hold. */
    { id:'tx1', name:'خنجر تاجر الرمال', power:25, price:6300, goldPrice:5355, stonePrice:3, kind:'trader', cur:'gold', exclusive:true, minLevel:5, img:'w-tx1-sand-trader-dagger', tier:'ملحمي', stats:[['attack',20],['speed',5]], quote:'خنجر من يبيع كل شيء — إلا نفسه.' },
    { id:'tx2', name:'سيف قافلة الليل', power:38, price:26400, goldPrice:22440, stonePrice:3, kind:'trader', cur:'gold', exclusive:true, minLevel:12, img:'w-tx2-night-caravan-sword', tier:'أسطوري', stats:[['attack',31],['crit',7]], quote:'حارس القافلة لا ينام.' },
    { id:'tx3', name:'رمح حارس القافلة', power:44, price:131000, goldPrice:111350, stonePrice:4, kind:'trader', cur:'gold', exclusive:true, minLevel:20, img:'w-tx3-caravan-guard-spear', tier:'أسطوري', stats:[['attack',36],['stamina',8]], quote:'رايته تعني: هذه البضاعة محمية.' },
    { id:'tx4', name:'فأس سيد الطرق', power:50, price:195000, goldPrice:165750, stonePrice:5, kind:'trader', cur:'gold', exclusive:true, minLevel:30, img:'w-tx4-road-lord-axe', tier:'خرافي', stats:[['attack',41],['stamina',9]], quote:'كل الطرق تدفع له ضريبة.' },
    { id:'tx5', name:'قوس عين الصحراء', power:54, price:275000, goldPrice:233750, stonePrice:5, kind:'trader', cur:'gold', exclusive:true, minLevel:40, img:'w-tx5-desert-eye-bow', tier:'خرافي', stats:[['attack',44],['speed',10]], quote:'عينه ترى الهدف قبل أن تراه أنت.' },
    { id:'tx6', name:'مطرقة بوابة الملح', power:58, price:388000, goldPrice:329800, stonePrice:6, kind:'trader', cur:'gold', exclusive:true, minLevel:50, img:'w-tx6-salt-gate-hammer', tier:'خرافي', stats:[['attack',47],['stamina',11]], quote:'بوابة الملح لا تُفتح — تُكسر.' },
    { id:'tx7', name:'نصل مرآة السراب', power:61, price:466000, goldPrice:396100, stonePrice:7, kind:'trader', cur:'gold', exclusive:true, minLevel:60, img:'w-tx7-mirage-mirror-blade', tier:'خرافي', stats:[['attack',50],['crit',11]], quote:'آخر ما يراه العدو: وجهه.' },
    { id:'tx8', name:'عصا نجم القوافل', power:66, price:645000, goldPrice:548250, stonePrice:8, kind:'trader', cur:'gold', exclusive:true, minLevel:75, img:'w-tx8-caravan-star-staff', tier:'خرافي', stats:[['attack',54],['crit',12]], quote:'به تهتدي القوافل في أحلك الليالي.' },
    { id:'tx9', name:'سيف خزنة التاجر', power:69, price:818000, goldPrice:695300, stonePrice:8, kind:'trader', cur:'gold', exclusive:true, minLevel:85, img:'w-tx9-merchant-vault-sword', tier:'خرافي', stats:[['attack',56],['crit',13]], quote:'مفتاح الخزنة وسيفها في قطعة واحدة.' },
    { id:'tx10', name:'منجل ليل القوافل', power:74, price:1156000, goldPrice:982600, stonePrice:9, kind:'trader', cur:'gold', exclusive:true, minLevel:100, img:'w-tx10-night-harvest-scythe', tier:'خرافي', stats:[['attack',60],['crit',14]], quote:'يحصد ما زرعه الظلام.' },
  ],
  armors: [
    /* v45 — from the original's screenshots: 3 armors only. بدلة نسيج
       الكيفلار has no visible tier badge in any screenshot, so its
       tier is derived from power (شائع). `power` = the defense bonus,
       which also feeds the v25 armor formulas (defense full, stamina
       power/2.5 — reproduces the real تحمّل for 2 of the 3 armors). */
    { id:'a-kevlar', name:'بدلة نسيج الكيفلار', power:3, price:280, kind:'gold', img:'a-kevlar-vest', stats:[['defense',3],['stamina',1]] },
    { id:'a-guard-plates', name:'درع ألواح الحرّاس', power:6, price:760, kind:'gold', img:'a-guard-plates', tier:'ممتاز', stats:[['defense',6],['stamina',3]], quote:'فائض حرّاس التقنية، ما زال دافئًا.' },
    { id:'a-abyss-plate', name:'بدلة درع الأعماق', power:11, price:2100, kind:'gold', img:'a-abyss-plate', tier:'نادر', stats:[['defense',11],['stamina',4]], quote:'صُقّحت تحت الكاتدرائية القديمة.' },
    /* v59 — shard armors (Mina asked for every type in gold AND shards).
       Same power band as the gold armors (3–11) extended to 14, priced
       on the shard scale like the shard weapons (300–800 ◆); v129.14 (L-7) — shard gear is deliberately cheaper per power than gold gear (31–46%): a top-up incentive, not a pricing error; defense =
       power and stamina ≈ power/2.5, like the gold armors. */
    { id:'a-dragon-scales', name:'درع حراشف التنين', power:8, price:110, kind:'shard', img:'a-shard-1-dragon-scales', tier:'ممتاز', stats:[['defense',8],['stamina',3]], quote:'حراشف تنينٍ لم يهزم قط.' },
    { id:'a-storm-heart', name:'درع قلب العاصفة', power:11, price:210, kind:'shard', img:'a-shard-2-storm-heart', tier:'نادر', stats:[['defense',11],['stamina',4]], quote:'في قلبه عاصفة محبوسة.' },
    { id:'a-void-lord', name:'درع سيد الفراغ', power:14, price:230, kind:'shard', img:'a-shard-3-void-lord', tier:'ملحمي', stats:[['defense',14],['stamina',5]], quote:'فراغٌ مصقول على هيئة درع.' }, /* v129.14 — رفع 192→230: كان أرخص من a-storm-heart (قوة 11 بـ210◆) رغم قوته الأعلى؛ السلم الآن رتيب. */
    /* v62 — first top-up bonus armor (never sold, never in the trader):
       defense 10 sits in the strong band, below the top gold armor
       (a-abyss-plate, 11); stamina = power/2.5 like the gold armors. */
    { id:'a-first-topup', name:'درع الشحنة الأولى', power:10, price:0, kind:'first-topup', img:'a-first-topup', tier:'ملحمي', stats:[['defense',10],['stamina',4]], quote:'درعٌ لا يُشترى — يُهدى لمن يشحن أول مرة.' },
    /* v129.26 — gear ladder waves 1+2 (L1-30, one gold piece per level +
       shard tiers 20/30; generator hidden_files/gear-ladder-gen.cjs,
       spec gear-ladder-spec-2026-12-12 adapted to 4 gear categories) */
    { id:'armor-l4', name:'درع الظل', power:14, price:2460, kind:'gold', img:'armor-l4', tier:'شائع', stats:[['defense',14],['stamina',6]], quote:'يصدّ ضربات الظل قبل أن تصل إليك.', minLevel:4 },
    { id:'armor-l5', name:'بدلة الظل', power:15, price:2880, kind:'gold', img:'armor-l5', tier:'ممتاز', stats:[['defense',15],['stamina',6]], quote:'صُقل في ورش الليل القديمة.', minLevel:5 },
    { id:'armor-l6', name:'صدرية الظل', power:16, price:3380, kind:'gold', img:'armor-l6', tier:'ممتاز', stats:[['defense',16],['stamina',6]], quote:'من يرتديه يسمع همس العاصفة.', minLevel:6 },
    { id:'armor-l7', name:'هيكل الظل', power:17, price:3960, kind:'gold', img:'armor-l7', tier:'ممتاز', stats:[['defense',17],['stamina',7]], quote:'ثقيل كذاكرة الفراغ، صلب كوعدها.', minLevel:7 },
    { id:'armor-l8', name:'زرد الظل', power:18, price:4640, kind:'gold', img:'armor-l8', tier:'ممتاز', stats:[['defense',18],['stamina',7]], quote:'نجا صاحبه الأول من معركة الدم.', minLevel:8 },
    { id:'armor-l9', name:'درع ألواح الظل', power:18, price:5430, kind:'gold', img:'armor-l9', tier:'ممتاز', stats:[['defense',17],['stamina',8]], quote:'ألواحه تحفظ أسماء من سقطوا عند الصقيع.', minLevel:9 },
    { id:'armor-l10', name:'بدلة قتال الظل', power:19, price:6360, kind:'gold', img:'armor-l10', tier:'نادر', stats:[['defense',19],['stamina',8]], quote:'يصدّ ضربات الرماد قبل أن تصل إليك.', minLevel:10 },
    { id:'armor-l11', name:'درع حراشف الظل', power:19, price:7450, kind:'gold', img:'armor-l11', tier:'نادر', stats:[['defense',18],['stamina',9]], quote:'صُقل في ورش البرق القديمة.', minLevel:11 },
    { id:'armor-l12', name:'صدرية حديدية الظل', power:20, price:8730, kind:'gold', img:'armor-l12', tier:'نادر', stats:[['defense',20],['stamina',8]], quote:'من يرتديه يسمع همس القمر.', minLevel:12 },
    { id:'armor-l13', name:'هيكل خارجي الظل', power:20, price:10230, kind:'gold', img:'armor-l13', tier:'نادر', stats:[['defense',19],['stamina',9]], quote:'ثقيل كذاكرة التنين، صلب كوعدها.', minLevel:13 },
    { id:'armor-l14', name:'درع قشور الظل', power:21, price:11990, kind:'gold', img:'armor-l14', tier:'نادر', stats:[['defense',21],['stamina',8]], quote:'نجا صاحبه الأول من معركة الأعماق.', minLevel:14 },
    { id:'armor-l15', name:'بدلة صفائح الظل', power:21, price:14040, kind:'gold', img:'armor-l15', tier:'نادر', stats:[['defense',20],['stamina',9]], quote:'ألواحه تحفظ أسماء من سقطوا عند النار.', minLevel:15 },
    { id:'armor-l16', name:'درع الليل', power:22, price:16450, kind:'gold', img:'armor-l16', tier:'نادر', stats:[['defense',22],['stamina',9]], quote:'يصدّ ضربات الجليد قبل أن تصل إليك.', minLevel:16 },
    { id:'armor-l17', name:'بدلة الليل', power:22, price:19280, kind:'gold', img:'armor-l17', tier:'نادر', stats:[['defense',21],['stamina',10]], quote:'صُقل في ورش الرعد القديمة.', minLevel:17 },
    { id:'armor-l18', name:'صدرية الليل', power:22, price:22580, kind:'gold', img:'armor-l18', tier:'نادر', stats:[['defense',20],['stamina',11]], quote:'من يرتديه يسمع همس النجوم.', minLevel:18 },
    { id:'armor-l19', name:'هيكل الليل', power:23, price:26460, kind:'gold', img:'armor-l19', tier:'نادر', stats:[['defense',23],['stamina',9]], quote:'ثقيل كذاكرة الهاوية، صلب كوعدها.', minLevel:19 },
    { id:'armor-l20', name:'زرد الليل', power:23, price:31000, kind:'gold', img:'armor-l20', tier:'ملحمي', stats:[['defense',22],['stamina',10]], quote:'نجا صاحبه الأول من معركة الفجر.', minLevel:20 },
    { id:'armor-l21', name:'درع ألواح الليل', power:23, price:32280, kind:'gold', img:'armor-l21', tier:'ملحمي', stats:[['defense',21],['stamina',11]], quote:'ألواحه تحفظ أسماء من سقطوا عند الغروب.', minLevel:21 },
    { id:'armor-l22', name:'بدلة قتال الليل', power:24, price:33620, kind:'gold', img:'armor-l22', tier:'ملحمي', stats:[['defense',24],['stamina',10]], quote:'يصدّ ضربات العظام قبل أن تصل إليك.', minLevel:22 },
    { id:'armor-l23', name:'درع حراشف الليل', power:24, price:35010, kind:'gold', img:'armor-l23', tier:'ملحمي', stats:[['defense',23],['stamina',11]], quote:'صُقل في ورش الحديد القديمة.', minLevel:23 },
    { id:'armor-l24', name:'صدرية حديدية الليل', power:24, price:36460, kind:'gold', img:'armor-l24', tier:'ملحمي', stats:[['defense',22],['stamina',12]], quote:'من يرتديه يسمع همس الذهب.', minLevel:24 },
    { id:'armor-l25', name:'هيكل خارجي الليل', power:25, price:37970, kind:'gold', img:'armor-l25', tier:'ملحمي', stats:[['defense',25],['stamina',10]], quote:'ثقيل كذاكرة الفضة، صلب كوعدها.', minLevel:25 },
    { id:'armor-l26', name:'درع قشور الليل', power:25, price:39540, kind:'gold', img:'armor-l26', tier:'ملحمي', stats:[['defense',24],['stamina',11]], quote:'نجا صاحبه الأول من معركة النحاس.', minLevel:26 },
    { id:'armor-l27', name:'بدلة صفائح الليل', power:25, price:41170, kind:'gold', img:'armor-l27', tier:'ملحمي', stats:[['defense',23],['stamina',12]], quote:'ألواحه تحفظ أسماء من سقطوا عند الأوبسيديان.', minLevel:27 },
    { id:'armor-l28', name:'درع العاصفة', power:26, price:42880, kind:'gold', img:'armor-l28', tier:'ملحمي', stats:[['defense',26],['stamina',10]], quote:'يصدّ ضربات الياقوت قبل أن تصل إليك.', minLevel:28 },
    { id:'armor-l29', name:'بدلة العاصفة', power:26, price:44650, kind:'gold', img:'armor-l29', tier:'ملحمي', stats:[['defense',25],['stamina',11]], quote:'صُقل في ورش الزمرد القديمة.', minLevel:29 },
    { id:'armor-l30', name:'صدرية العاصفة', power:26, price:46500, kind:'gold', img:'armor-l30', tier:'ملحمي', stats:[['defense',24],['stamina',12]], quote:'من يرتديه يسمع همس اللؤلؤ.', minLevel:30 },
    { id:'armor-s20', name:'بدلة قتال التنين الدموي', power:25, price:375, kind:'shard', img:'armor-s20', tier:'ملحمي', stats:[['defense',25],['stamina',10]], quote:'ألواحه تحفظ أسماء من سقطوا عند القمر.', minLevel:20 },
    { id:'armor-s30', name:'درع حراشف التنين الدموي', power:29, price:435, kind:'shard', img:'armor-s30', tier:'ملحمي', stats:[['defense',29],['stamina',12]], quote:'يصدّ ضربات التنين قبل أن تصل إليك.', minLevel:30 },
  ],
  gloves: [
    /* v59 — NEW category: gauntlets. Gold gloves follow the weapon
       price curve (power = sum of stats, like weapons); shard gloves
       are premium (power 9–15 at 300–700 ◆, all weaker than p1's 34).
       Gloves feed the attack bonus when equipped (see gearBonus). */
    { id:'gl-shadow-leather', name:'قفازا جلد الظل', power:2, price:220, kind:'gold', img:'gl1-shadow-leather', tier:'شائع', stats:[['attack',1],['speed',1]], quote:'خفيفة كالهمس، قاسية كالليل.' },
    { id:'gl-alley-iron', name:'قفازا حديد الأزقة', power:4, price:550, kind:'gold', img:'gl2-alley-iron', tier:'شائع', stats:[['attack',3],['speed',1]], quote:'صُقلا في ورش الأرصفة.' },
    { id:'gl-neon-killer', name:'قفازا النيون القاتل', power:7, price:1300, kind:'gold', img:'gl3-neon-killer', tier:'ممتاز', stats:[['attack',5],['crit',2]], quote:'تتوهجان قبل كل ضربة.' },
    { id:'gl-wolf-claws', name:'قفازا مخالب الذئب', power:9, price:130, kind:'shard', img:'gl4-wolf-claws', tier:'نادر', stats:[['attack',7],['speed',2]], quote:'مخالب لا تعرف الرحمة.' },
    { id:'gl-blood-lord', name:'قفازا سيد الدم', power:12, price:173, kind:'shard', img:'gl5-blood-lord', tier:'نادر', stats:[['attack',9],['crit',3]], quote:'تشرب دم كل من تلمسه.' },
    { id:'gl-void-fist', name:'قفازا قبضة العدم', power:15, price:217, kind:'shard', img:'gl6-void-fist', tier:'ملحمي', stats:[['attack',12],['crit',3]], quote:'قبضة من فراغٍ لا يرحم.' },
    /* v129.26 — gear ladder waves 1+2 (L1-30, one gold piece per level +
       shard tiers 20/30; generator hidden_files/gear-ladder-gen.cjs,
       spec gear-ladder-spec-2026-12-12 adapted to 4 gear categories) */
    { id:'gloves-l3', name:'قفازا نيران الظل', power:10, price:1520, kind:'gold', img:'gloves-l3', tier:'شائع', stats:[['attack',8],['speed',2]], quote:'قبضته من الظل لا ترحم.', minLevel:3 },
    { id:'gloves-l4', name:'قفازا صقيع الظل', power:11, price:1780, kind:'gold', img:'gloves-l4', tier:'شائع', stats:[['attack',9],['crit',2]], quote:'يضرب أسرع من ظل الليل.', minLevel:4 },
    { id:'gloves-l5', name:'قفازا برق الظل', power:12, price:2080, kind:'gold', img:'gloves-l5', tier:'ممتاز', stats:[['attack',10],['speed',2]], quote:'مخالبه حُفرت في صخور العاصفة.', minLevel:5 },
    { id:'gloves-l6', name:'قفازا عظام الظل', power:12, price:2440, kind:'gold', img:'gloves-l6', tier:'ممتاز', stats:[['attack',9],['crit',3]], quote:'من يلبسه يقاتل بروح الفراغ.', minLevel:6 },
    { id:'gloves-l7', name:'قفازا حراشف الظل', power:13, price:2850, kind:'gold', img:'gloves-l7', tier:'ممتاز', stats:[['attack',10],['speed',3]], quote:'أصابعه تعرف نقاط ضعف الدم.', minLevel:7 },
    { id:'gloves-l8', name:'قفازا الليل', power:14, price:3340, kind:'gold', img:'gloves-l8', tier:'ممتاز', stats:[['attack',11],['crit',3]], quote:'لا يفلت من قبضته حتى الصقيع.', minLevel:8 },
    { id:'gloves-l9', name:'قفازا مخالب الليل', power:14, price:3910, kind:'gold', img:'gloves-l9', tier:'ممتاز', stats:[['attack',10],['speed',4]], quote:'قبضته من الرماد لا ترحم.', minLevel:9 },
    { id:'gloves-l10', name:'قفازا قبضة الليل', power:15, price:4570, kind:'gold', img:'gloves-l10', tier:'نادر', stats:[['attack',12],['crit',3]], quote:'يضرب أسرع من ظل البرق.', minLevel:10 },
    { id:'gloves-l11', name:'قفازا حديد الليل', power:15, price:5350, kind:'gold', img:'gloves-l11', tier:'نادر', stats:[['attack',11],['speed',4]], quote:'مخالبه حُفرت في صخور القمر.', minLevel:11 },
    { id:'gloves-l12', name:'قفازا جلد الليل', power:16, price:6260, kind:'gold', img:'gloves-l12', tier:'نادر', stats:[['attack',13],['crit',3]], quote:'من يلبسه يقاتل بروح التنين.', minLevel:12 },
    { id:'gloves-l13', name:'قفازا أشواك الليل', power:16, price:7320, kind:'gold', img:'gloves-l13', tier:'نادر', stats:[['attack',12],['speed',4]], quote:'أصابعه تعرف نقاط ضعف الأعماق.', minLevel:13 },
    { id:'gloves-l14', name:'قفازا سلاسل الليل', power:16, price:8570, kind:'gold', img:'gloves-l14', tier:'نادر', stats:[['attack',11],['crit',5]], quote:'لا يفلت من قبضته حتى النار.', minLevel:14 },
    { id:'gloves-l15', name:'قفازا نيران الليل', power:17, price:10030, kind:'gold', img:'gloves-l15', tier:'نادر', stats:[['attack',14],['speed',3]], quote:'قبضته من الجليد لا ترحم.', minLevel:15 },
    { id:'gloves-l16', name:'قفازا صقيع الليل', power:17, price:11730, kind:'gold', img:'gloves-l16', tier:'نادر', stats:[['attack',13],['crit',4]], quote:'يضرب أسرع من ظل الرعد.', minLevel:16 },
    { id:'gloves-l17', name:'قفازا برق الليل', power:18, price:13730, kind:'gold', img:'gloves-l17', tier:'نادر', stats:[['attack',14],['speed',4]], quote:'مخالبه حُفرت في صخور النجوم.', minLevel:17 },
    { id:'gloves-l18', name:'قفازا عظام الليل', power:18, price:16070, kind:'gold', img:'gloves-l18', tier:'نادر', stats:[['attack',13],['crit',5]], quote:'من يلبسه يقاتل بروح الهاوية.', minLevel:18 },
    { id:'gloves-l19', name:'قفازا حراشف الليل', power:18, price:18800, kind:'gold', img:'gloves-l19', tier:'نادر', stats:[['attack',12],['speed',6]], quote:'أصابعه تعرف نقاط ضعف الفجر.', minLevel:19 },
    { id:'gloves-l20', name:'قفازا العاصفة', power:19, price:22000, kind:'gold', img:'gloves-l20', tier:'ملحمي', stats:[['attack',15],['crit',4]], quote:'لا يفلت من قبضته حتى الغروب.', minLevel:20 },
    { id:'gloves-l21', name:'قفازا مخالب العاصفة', power:19, price:22910, kind:'gold', img:'gloves-l21', tier:'ملحمي', stats:[['attack',14],['speed',5]], quote:'قبضته من العظام لا ترحم.', minLevel:21 },
    { id:'gloves-l22', name:'قفازا قبضة العاصفة', power:19, price:23860, kind:'gold', img:'gloves-l22', tier:'ملحمي', stats:[['attack',13],['crit',6]], quote:'يضرب أسرع من ظل الحديد.', minLevel:22 },
    { id:'gloves-l23', name:'قفازا حديد العاصفة', power:19, price:24850, kind:'gold', img:'gloves-l23', tier:'ملحمي', stats:[['attack',12],['speed',7]], quote:'مخالبه حُفرت في صخور الذهب.', minLevel:23 },
    { id:'gloves-l24', name:'قفازا جلد العاصفة', power:20, price:25870, kind:'gold', img:'gloves-l24', tier:'ملحمي', stats:[['attack',16],['crit',4]], quote:'من يلبسه يقاتل بروح الفضة.', minLevel:24 },
    { id:'gloves-l25', name:'قفازا أشواك العاصفة', power:20, price:26940, kind:'gold', img:'gloves-l25', tier:'ملحمي', stats:[['attack',15],['speed',5]], quote:'أصابعه تعرف نقاط ضعف النحاس.', minLevel:25 },
    { id:'gloves-l26', name:'قفازا سلاسل العاصفة', power:20, price:28060, kind:'gold', img:'gloves-l26', tier:'ملحمي', stats:[['attack',14],['crit',6]], quote:'لا يفلت من قبضته حتى الأوبسيديان.', minLevel:26 },
    { id:'gloves-l27', name:'قفازا نيران العاصفة', power:21, price:29220, kind:'gold', img:'gloves-l27', tier:'ملحمي', stats:[['attack',17],['speed',4]], quote:'قبضته من الياقوت لا ترحم.', minLevel:27 },
    { id:'gloves-l28', name:'قفازا صقيع العاصفة', power:21, price:30430, kind:'gold', img:'gloves-l28', tier:'ملحمي', stats:[['attack',16],['crit',5]], quote:'يضرب أسرع من ظل الزمرد.', minLevel:28 },
    { id:'gloves-l29', name:'قفازا برق العاصفة', power:21, price:31690, kind:'gold', img:'gloves-l29', tier:'ملحمي', stats:[['attack',15],['speed',6]], quote:'مخالبه حُفرت في صخور اللؤلؤ.', minLevel:29 },
    { id:'gloves-l30', name:'قفازا عظام العاصفة', power:21, price:33000, kind:'gold', img:'gloves-l30', tier:'ملحمي', stats:[['attack',14],['crit',7]], quote:'من يلبسه يقاتل بروح الكهرمان.', minLevel:30 },
    { id:'gloves-s20', name:'قفازا قبضة الأعماق الدموي', power:21, price:315, kind:'shard', img:'gloves-s20', tier:'ملحمي', stats:[['attack',17],['crit',4]], quote:'قبضته من التنين لا ترحم.', minLevel:20 },
    { id:'gloves-s30', name:'قفازا حديد الأعماق الدموي', power:23, price:345, kind:'shard', img:'gloves-s30', tier:'ملحمي', stats:[['attack',18],['speed',5]], quote:'يضرب أسرع من ظل الأعماق.', minLevel:30 },
  ],
  boots: [
    /* v59 — NEW category: armored boots. Boots feed the speed bonus
       when equipped (see gearBonus). Same price bands as gloves. */
    { id:'bt-wanderer', name:'حذاءا جلد المتجول', power:2, price:220, kind:'gold', img:'bt1-wanderer-leather', tier:'شائع', stats:[['speed',2]], quote:'قطعا المدينة ألف مرة.' },
    { id:'bt-light-steel', name:'حذاءا الفولاذ الخفيف', power:5, price:750, kind:'gold', img:'bt2-light-steel', tier:'ممتاز', stats:[['speed',3],['defense',2]], quote:'فولاذ لا يثقلك.' },
    { id:'bt-night-hunter', name:'حذاءا صياد الليل', power:8, price:1500, kind:'gold', img:'bt3-night-hunter', tier:'ممتاز', stats:[['speed',6],['defense',2]], quote:'خطوات لا تُسمع.' },
    { id:'bt-wind-wings', name:'حذاءا أجنحة الريح', power:10, price:149, kind:'shard', img:'bt4-wind-wings', tier:'نادر', stats:[['speed',8],['stamina',2]], quote:'تركض مع الريح نفسها.' },
    { id:'bt-moon-shadow', name:'حذاءا ظل القمر', power:13, price:194, kind:'shard', img:'bt5-moon-shadow', tier:'نادر', stats:[['speed',10],['defense',3]], quote:'ظلّك يسبقك بخطوة.' },
    { id:'bt-neon-storm', name:'حذاءا عاصفة النيون', power:16, price:239, kind:'shard', img:'bt6-neon-storm', tier:'ملحمي', stats:[['speed',12],['crit',4]], quote:'برقٌ تحت قدميك.' },
    /* v129.26 — gear ladder waves 1+2 (L1-30, one gold piece per level +
       shard tiers 20/30; generator hidden_files/gear-ladder-gen.cjs,
       spec gear-ladder-spec-2026-12-12 adapted to 4 gear categories) */
    { id:'boots-l3', name:'حذاءا فولاذ الظل', power:11, price:1740, kind:'gold', img:'boots-l3', tier:'شائع', stats:[['speed',8],['defense',3]], quote:'خطواته تسبق ريح الظل.', minLevel:3 },
    { id:'boots-l4', name:'حذاءا جلد الظل', power:12, price:2020, kind:'gold', img:'boots-l4', tier:'شائع', stats:[['speed',9],['stamina',3]], quote:'يركض فوق أسطح الليل بلا صوت.', minLevel:4 },
    { id:'boots-l5', name:'حذاءا أشواك الظل', power:13, price:2350, kind:'gold', img:'boots-l5', tier:'ممتاز', stats:[['speed',10],['defense',3]], quote:'لا يترك أثراً، كأشباح العاصفة.', minLevel:5 },
    { id:'boots-l6', name:'حذاءا سلاسل الظل', power:13, price:2720, kind:'gold', img:'boots-l6', tier:'ممتاز', stats:[['speed',9],['stamina',4]], quote:'قطع به صاحبه صحراء الفراغ.', minLevel:6 },
    { id:'boots-l7', name:'حذاءا نيران الظل', power:14, price:3160, kind:'gold', img:'boots-l7', tier:'ممتاز', stats:[['speed',11],['defense',3]], quote:'نعلاه من جلد وحوش الدم.', minLevel:7 },
    { id:'boots-l8', name:'حذاءا صقيع الظل', power:14, price:3670, kind:'gold', img:'boots-l8', tier:'ممتاز', stats:[['speed',10],['stamina',4]], quote:'أسرع من برق الصقيع نفسه.', minLevel:8 },
    { id:'boots-l9', name:'حذاءا برق الظل', power:15, price:4260, kind:'gold', img:'boots-l9', tier:'ممتاز', stats:[['speed',11],['defense',4]], quote:'خطواته تسبق ريح الرماد.', minLevel:9 },
    { id:'boots-l10', name:'حذاءا عظام الظل', power:15, price:4950, kind:'gold', img:'boots-l10', tier:'نادر', stats:[['speed',10],['stamina',5]], quote:'يركض فوق أسطح البرق بلا صوت.', minLevel:10 },
    { id:'boots-l11', name:'حذاءا حراشف الظل', power:16, price:5740, kind:'gold', img:'boots-l11', tier:'نادر', stats:[['speed',12],['defense',4]], quote:'لا يترك أثراً، كأشباح القمر.', minLevel:11 },
    { id:'boots-l12', name:'حذاءا الليل', power:16, price:6670, kind:'gold', img:'boots-l12', tier:'نادر', stats:[['speed',11],['stamina',5]], quote:'قطع به صاحبه صحراء التنين.', minLevel:12 },
    { id:'boots-l13', name:'حذاءا أجنحة الليل', power:17, price:7740, kind:'gold', img:'boots-l13', tier:'نادر', stats:[['speed',13],['defense',4]], quote:'نعلاه من جلد وحوش الأعماق.', minLevel:13 },
    { id:'boots-l14', name:'حذاءا مخالب الليل', power:17, price:8990, kind:'gold', img:'boots-l14', tier:'نادر', stats:[['speed',12],['stamina',5]], quote:'أسرع من برق النار نفسه.', minLevel:14 },
    { id:'boots-l15', name:'حذاءا فولاذ الليل', power:17, price:10430, kind:'gold', img:'boots-l15', tier:'نادر', stats:[['speed',11],['defense',6]], quote:'خطواته تسبق ريح الجليد.', minLevel:15 },
    { id:'boots-l16', name:'حذاءا جلد الليل', power:18, price:12110, kind:'gold', img:'boots-l16', tier:'نادر', stats:[['speed',14],['stamina',4]], quote:'يركض فوق أسطح الرعد بلا صوت.', minLevel:16 },
    { id:'boots-l17', name:'حذاءا أشواك الليل', power:18, price:14060, kind:'gold', img:'boots-l17', tier:'نادر', stats:[['speed',13],['defense',5]], quote:'لا يترك أثراً، كأشباح النجوم.', minLevel:17 },
    { id:'boots-l18', name:'حذاءا سلاسل الليل', power:19, price:16320, kind:'gold', img:'boots-l18', tier:'نادر', stats:[['speed',14],['stamina',5]], quote:'قطع به صاحبه صحراء الهاوية.', minLevel:18 },
    { id:'boots-l19', name:'حذاءا نيران الليل', power:19, price:18950, kind:'gold', img:'boots-l19', tier:'نادر', stats:[['speed',13],['defense',6]], quote:'نعلاه من جلد وحوش الفجر.', minLevel:19 },
    { id:'boots-l20', name:'حذاءا صقيع الليل', power:19, price:22000, kind:'gold', img:'boots-l20', tier:'ملحمي', stats:[['speed',12],['stamina',7]], quote:'أسرع من برق الغروب نفسه.', minLevel:20 },
    { id:'boots-l21', name:'حذاءا برق الليل', power:19, price:22910, kind:'gold', img:'boots-l21', tier:'ملحمي', stats:[['speed',11],['defense',8]], quote:'خطواته تسبق ريح العظام.', minLevel:21 },
    { id:'boots-l22', name:'حذاءا عظام الليل', power:20, price:23860, kind:'gold', img:'boots-l22', tier:'ملحمي', stats:[['speed',15],['stamina',5]], quote:'يركض فوق أسطح الحديد بلا صوت.', minLevel:22 },
    { id:'boots-l23', name:'حذاءا حراشف الليل', power:20, price:24850, kind:'gold', img:'boots-l23', tier:'ملحمي', stats:[['speed',14],['defense',6]], quote:'لا يترك أثراً، كأشباح الذهب.', minLevel:23 },
    { id:'boots-l24', name:'حذاءا العاصفة', power:20, price:25870, kind:'gold', img:'boots-l24', tier:'ملحمي', stats:[['speed',13],['stamina',7]], quote:'قطع به صاحبه صحراء الفضة.', minLevel:24 },
    { id:'boots-l25', name:'حذاءا أجنحة العاصفة', power:21, price:26940, kind:'gold', img:'boots-l25', tier:'ملحمي', stats:[['speed',16],['defense',5]], quote:'نعلاه من جلد وحوش النحاس.', minLevel:25 },
    { id:'boots-l26', name:'حذاءا مخالب العاصفة', power:21, price:28060, kind:'gold', img:'boots-l26', tier:'ملحمي', stats:[['speed',15],['stamina',6]], quote:'أسرع من برق الأوبسيديان نفسه.', minLevel:26 },
    { id:'boots-l27', name:'حذاءا فولاذ العاصفة', power:21, price:29220, kind:'gold', img:'boots-l27', tier:'ملحمي', stats:[['speed',14],['defense',7]], quote:'خطواته تسبق ريح الياقوت.', minLevel:27 },
    { id:'boots-l28', name:'حذاءا جلد العاصفة', power:21, price:30430, kind:'gold', img:'boots-l28', tier:'ملحمي', stats:[['speed',13],['stamina',8]], quote:'يركض فوق أسطح الزمرد بلا صوت.', minLevel:28 },
    { id:'boots-l29', name:'حذاءا أشواك العاصفة', power:22, price:31690, kind:'gold', img:'boots-l29', tier:'ملحمي', stats:[['speed',17],['defense',5]], quote:'لا يترك أثراً، كأشباح اللؤلؤ.', minLevel:29 },
    { id:'boots-l30', name:'حذاءا سلاسل العاصفة', power:22, price:33000, kind:'gold', img:'boots-l30', tier:'ملحمي', stats:[['speed',16],['stamina',6]], quote:'قطع به صاحبه صحراء الكهرمان.', minLevel:30 },
    { id:'boots-s20', name:'حذاءا عظام التنين الدموي', power:21, price:315, kind:'shard', img:'boots-s20', tier:'ملحمي', stats:[['speed',16],['stamina',5]], quote:'خطواته تسبق ريح التنين.', minLevel:20 },
    { id:'boots-s30', name:'حذاءا حراشف التنين الدموي', power:24, price:360, kind:'shard', img:'boots-s30', tier:'ملحمي', stats:[['speed',18],['defense',6]], quote:'يركض فوق أسطح الأعماق بلا صوت.', minLevel:30 },
  ],
  helmets: [
    /* v59 — NEW category: helmets. Helmets feed the defense bonus when
       equipped (see gearBonus). Same price bands as gloves/boots. */
    { id:'hm-shadow-hood', name:'قلنسوة صياد الظل', power:3, price:300, kind:'gold', img:'hm1-shadow-hood', tier:'شائع', stats:[['defense',2],['crit',1]], quote:'تخفي وجهك، لا خطواتك.' },
    { id:'hm-neon-visor', name:'خوذة حارس النيون', power:5, price:800, kind:'gold', img:'hm2-neon-visor', tier:'ممتاز', stats:[['defense',3],['crit',2]], quote:'عيناها ترى في الظلام.' },
    { id:'hm-blood-mask', name:'قناع سيد الدم', power:8, price:1600, kind:'gold', img:'hm3-blood-mask', tier:'ممتاز', stats:[['defense',5],['crit',3]], quote:'قناعٌ شرب دماء أصحابه.' },
    { id:'hm-void-helm', name:'خوذة سيد العدم', power:11, price:169, kind:'shard', img:'hm4-void-helm', tier:'نادر', stats:[['defense',7],['crit',4]], quote:'من الفراغ جاءت، وإليه تعود.' },
    { id:'hm-blood-crown', name:'تاج ملك الدم', power:14, price:215, kind:'shard', img:'hm5-blood-crown', tier:'ملحمي', stats:[['defense',9],['crit',5]], quote:'تاجٌ لا يليق إلا بملك.' },
    { id:'hm-void-storm', name:'خوذة عاصفة الفراغ', power:17, price:261, kind:'shard', img:'hm6-void-storm-helm', tier:'ملحمي', stats:[['defense',11],['crit',6]], quote:'داخلها عاصفة لا تهدأ.' },
    /* v129.26 — gear ladder waves 1+2 (L1-30, one gold piece per level +
       shard tiers 20/30; generator hidden_files/gear-ladder-gen.cjs,
       spec gear-ladder-spec-2026-12-12 adapted to 4 gear categories) */
    { id:'helmet-l3', name:'قناع حديدي الظل', power:11, price:1860, kind:'gold', img:'helmet-l3', tier:'شائع', stats:[['defense',7],['crit',4]], quote:'عيناه ترصدان الظل من بعيد.', minLevel:3 },
    { id:'helmet-l4', name:'خوذة أجنحة الظل', power:12, price:2170, kind:'gold', img:'helmet-l4', tier:'شائع', stats:[['defense',8],['crit',4]], quote:'من تحته لا يُرى وجهك، بل خوفهم من الليل.', minLevel:4 },
    { id:'helmet-l5', name:'تاج حرب الظل', power:13, price:2530, kind:'gold', img:'helmet-l5', tier:'ممتاز', stats:[['defense',8],['crit',5]], quote:'صُنع على مقاس ملوك العاصفة.', minLevel:5 },
    { id:'helmet-l6', name:'قلنسوة جلدية الظل', power:14, price:2950, kind:'gold', img:'helmet-l6', tier:'ممتاز', stats:[['defense',9],['crit',5]], quote:'يهمس لك بأسرار الفراغ في القتال.', minLevel:6 },
    { id:'helmet-l7', name:'خوذة مصقولة الظل', power:14, price:3430, kind:'gold', img:'helmet-l7', tier:'ممتاز', stats:[['defense',8],['crit',6]], quote:'قرناه من وحوش الدم النادرة.', minLevel:7 },
    { id:'helmet-l8', name:'قناع عظمي الظل', power:15, price:4000, kind:'gold', img:'helmet-l8', tier:'ممتاز', stats:[['defense',10],['crit',5]], quote:'لا ينكسر، كعهد الصقيع القديم.', minLevel:8 },
    { id:'helmet-l9', name:'خوذة تاجية الظل', power:15, price:4660, kind:'gold', img:'helmet-l9', tier:'ممتاز', stats:[['defense',9],['crit',6]], quote:'عيناه ترصدان الرماد من بعيد.', minLevel:9 },
    { id:'helmet-l10', name:'خوذة الليل', power:16, price:5430, kind:'gold', img:'helmet-l10', tier:'نادر', stats:[['defense',10],['crit',6]], quote:'من تحته لا يُرى وجهك، بل خوفهم من البرق.', minLevel:10 },
    { id:'helmet-l11', name:'قناع الليل', power:16, price:6320, kind:'gold', img:'helmet-l11', tier:'نادر', stats:[['defense',9],['crit',7]], quote:'صُنع على مقاس ملوك القمر.', minLevel:11 },
    { id:'helmet-l12', name:'قلنسوة الليل', power:17, price:7370, kind:'gold', img:'helmet-l12', tier:'نادر', stats:[['defense',11],['crit',6]], quote:'يهمس لك بأسرار التنين في القتال.', minLevel:12 },
    { id:'helmet-l13', name:'تاج الليل', power:17, price:8580, kind:'gold', img:'helmet-l13', tier:'نادر', stats:[['defense',10],['crit',7]], quote:'قرناه من وحوش الأعماق النادرة.', minLevel:13 },
    { id:'helmet-l14', name:'خوذة قرون الليل', power:18, price:10000, kind:'gold', img:'helmet-l14', tier:'نادر', stats:[['defense',12],['crit',6]], quote:'لا ينكسر، كعهد النار القديم.', minLevel:14 },
    { id:'helmet-l15', name:'قناع حديدي الليل', power:18, price:11650, kind:'gold', img:'helmet-l15', tier:'نادر', stats:[['defense',11],['crit',7]], quote:'عيناه ترصدان الجليد من بعيد.', minLevel:15 },
    { id:'helmet-l16', name:'خوذة أجنحة الليل', power:19, price:13570, kind:'gold', img:'helmet-l16', tier:'نادر', stats:[['defense',12],['crit',7]], quote:'من تحته لا يُرى وجهك، بل خوفهم من الرعد.', minLevel:16 },
    { id:'helmet-l17', name:'تاج حرب الليل', power:19, price:15810, kind:'gold', img:'helmet-l17', tier:'نادر', stats:[['defense',11],['crit',8]], quote:'صُنع على مقاس ملوك النجوم.', minLevel:17 },
    { id:'helmet-l18', name:'قلنسوة جلدية الليل', power:19, price:18420, kind:'gold', img:'helmet-l18', tier:'نادر', stats:[['defense',10],['crit',9]], quote:'يهمس لك بأسرار الهاوية في القتال.', minLevel:18 },
    { id:'helmet-l19', name:'خوذة مصقولة الليل', power:20, price:21460, kind:'gold', img:'helmet-l19', tier:'نادر', stats:[['defense',13],['crit',7]], quote:'قرناه من وحوش الفجر النادرة.', minLevel:19 },
    { id:'helmet-l20', name:'قناع عظمي الليل', power:20, price:25000, kind:'gold', img:'helmet-l20', tier:'ملحمي', stats:[['defense',12],['crit',8]], quote:'لا ينكسر، كعهد الغروب القديم.', minLevel:20 },
    { id:'helmet-l21', name:'خوذة تاجية الليل', power:20, price:26030, kind:'gold', img:'helmet-l21', tier:'ملحمي', stats:[['defense',11],['crit',9]], quote:'عيناه ترصدان العظام من بعيد.', minLevel:21 },
    { id:'helmet-l22', name:'خوذة العاصفة', power:21, price:27110, kind:'gold', img:'helmet-l22', tier:'ملحمي', stats:[['defense',14],['crit',7]], quote:'من تحته لا يُرى وجهك، بل خوفهم من الحديد.', minLevel:22 },
    { id:'helmet-l23', name:'قناع العاصفة', power:21, price:28230, kind:'gold', img:'helmet-l23', tier:'ملحمي', stats:[['defense',13],['crit',8]], quote:'صُنع على مقاس ملوك الذهب.', minLevel:23 },
    { id:'helmet-l24', name:'قلنسوة العاصفة', power:21, price:29400, kind:'gold', img:'helmet-l24', tier:'ملحمي', stats:[['defense',12],['crit',9]], quote:'يهمس لك بأسرار الفضة في القتال.', minLevel:24 },
    { id:'helmet-l25', name:'تاج العاصفة', power:22, price:30620, kind:'gold', img:'helmet-l25', tier:'ملحمي', stats:[['defense',14],['crit',8]], quote:'قرناه من وحوش النحاس النادرة.', minLevel:25 },
    { id:'helmet-l26', name:'خوذة قرون العاصفة', power:22, price:31890, kind:'gold', img:'helmet-l26', tier:'ملحمي', stats:[['defense',13],['crit',9]], quote:'لا ينكسر، كعهد الأوبسيديان القديم.', minLevel:26 },
    { id:'helmet-l27', name:'قناع حديدي العاصفة', power:22, price:33210, kind:'gold', img:'helmet-l27', tier:'ملحمي', stats:[['defense',12],['crit',10]], quote:'عيناه ترصدان الياقوت من بعيد.', minLevel:27 },
    { id:'helmet-l28', name:'خوذة أجنحة العاصفة', power:22, price:34580, kind:'gold', img:'helmet-l28', tier:'ملحمي', stats:[['defense',11],['crit',11]], quote:'من تحته لا يُرى وجهك، بل خوفهم من الزمرد.', minLevel:28 },
    { id:'helmet-l29', name:'تاج حرب العاصفة', power:23, price:36010, kind:'gold', img:'helmet-l29', tier:'ملحمي', stats:[['defense',15],['crit',8]], quote:'صُنع على مقاس ملوك اللؤلؤ.', minLevel:29 },
    { id:'helmet-l30', name:'قلنسوة جلدية العاصفة', power:23, price:37500, kind:'gold', img:'helmet-l30', tier:'ملحمي', stats:[['defense',14],['crit',9]], quote:'يهمس لك بأسرار الكهرمان في القتال.', minLevel:30 },
    { id:'helmet-s20', name:'خوذة الأعماق الدموي', power:22, price:330, kind:'shard', img:'helmet-s20', tier:'ملحمي', stats:[['defense',14],['crit',8]], quote:'عيناه ترصدان التنين من بعيد.', minLevel:20 },
    { id:'helmet-s30', name:'قناع الأعماق الدموي', power:25, price:375, kind:'shard', img:'helmet-s30', tier:'ملحمي', stats:[['defense',16],['crit',9]], quote:'من تحته لا يُرى وجهك، بل خوفهم من الأعماق.', minLevel:30 },
  ],
  crafted: [
    /* v45 — the original's workshop: 4 ملحمي pieces, 1500 🪙 + 12 🪨
       each. `slot` is the gear slot a crafted piece equips into (the
       original lets you equip crafted gear — نصل ملك الليل is Meno's
       equipped weapon). `power` stays the v25 formula input (see the
       weapons comment) — c1/c2 keep the values their old entries had
       (16/16), c3/c4 keep 18/24. */
    /* v69 — crafting costs now scale with the piece's power (they were
       flat 12 🪨 + 1500 🪙 for all four): weaker pieces are cheaper to
       craft, the strongest costs the most. */
    { id:'c4', name:'هيكل الشبح الخارجي', power:24, price:0, kind:'craft', img:'c4-ghost-exoskeleton', scrap:12, gold:8000, /* v129.26.1 economy audit: 2000->8000 (power 24 vs market armor 33,620; still ~50% craft discount after stones) */ slot:'armor', tier:'ملحمي', stats:[['speed',15],['defense',5]], quote:'ترتديه فتصبح المدينة أبطأ منك.' },
    { id:'c1', name:'نصل ملك الليل', power:16, price:0, kind:'craft', img:'c1-night-king-blade', scrap:8, gold:1000, slot:'weapon', tier:'ملحمي', stats:[['attack',16],['crit',5]], quote:'صانعه حدّاد لم يرَ الشمس منذ عقد. أُصنع فقط — من صنع يديك.' },
    { id:'c2', name:'درع قلب المدينة', power:16, price:0, kind:'craft', img:'c2-city-heart-armor', scrap:8, gold:1000, slot:'armor', tier:'ملحمي', stats:[['defense',16],['stamina',6]], quote:'ألواح مصهورة من خزائن الفصائل الثلاث معًا.' },
    { id:'c5', name:'نصل نايتفل المصنوع', power:34, price:0, kind:'craft', img:'c1-night-king-blade', scrap:20, gold:9000, slot:'weapon', tier:'أسطوري', stats:[['attack',30],['crit',8]], quote:'صناعة نهاية اللعبة — لمن جمع أحجار الظل.' },
    { id:'c6', name:'درع قلب المدينة الأعظم', power:36, price:0, kind:'craft', img:'c2-city-heart-armor', scrap:24, gold:12000, slot:'armor', tier:'أسطوري', stats:[['defense',30],['stamina',10]], quote:'أقوى ما تصنعه يداك.' },
  ],
  /* v45 — deal of the day (عروض اليوم المحدودة, −40%, rotates daily):
     the 3 deals from the original's screenshots, in the screenshots'
     order. Each deal is a discount on a regular catalog item. */
  deals: [
    { itemId:'a-kevlar', price:168, oldPrice:280 },
    { itemId:'w-rust-shard-blade', price:108, oldPrice:180 },
    { itemId:'bt-wanderer', price:132, oldPrice:220 } /* v129.26 — was r-metro (relics cancelled, Mina 5 categories) */,
  ],
  /* v128 — potions (Mina approved 2026-12-07): 8 potions in 4 categories.
     Timed potions last 4h, ONE active per category (buying another of the
     same category replaces it, fresh 4h). Energy potions grant instantly,
     capped at max energy. NO potion grants shadow stones or blood shards
     — there is no such field on any potion, and __buyPotion never touches
     state.scrap/state.shards except as payment. */
  potions: [
    { id:'p-en-small', name:'جرعة البرق الصغير', cat:'energy', effect:'+10 طاقة فوراً', short:'+10 طاقة', price:1130, scaleBase:900, /* v129.26.1: round10(380 x contract factor); price field = L13 preview */ kind:'gold', level:1, img:'potion-en-small', amount:10, durH:0 },
    { id:'p-en-big', name:'جرعة البرق الكبير', cat:'energy', effect:'+25 طاقة فوراً', short:'+25 طاقة', price:2770, scaleBase:2200, /* v129.26.1: round10(950 x contract factor) = 1200 at L13 */ kind:'gold', level:3, img:'potion-en-big', amount:25, durH:0 },
    { id:'p-en-full', name:'قلب العاصفة', cat:'energy', effect:'تعبئة كاملة للطاقة فوراً', short:'طاقة كاملة', price:25, kind:'shard', level:5, img:'potion-en-full', amount:0, durH:0, refill:true },
    { id:'p-dark-shadow', name:'إكسير الظل الداكن', cat:'combat', effect:'+10% قوة المبارزة لمدة 4 ساعات', short:'+10% قوة المبارزة', price:300, kind:'gold', level:2, img:'potion-dark-shadow', durH:4 },
    { id:'p-void-blood', name:'دم سيد العدم', cat:'combat', effect:'+15% قوة ضد خصمك الشخصي لمدة 4 ساعات', short:'+15% ضد خصمك الشخصي', price:100 /* v129.17 (E-5) — 500→100: EV ~50 gold, was ~10x overpriced */ /* v129.17 (market audit نصوص-م6) — الاسم الأجنبي للخصم لا يظهر في أي مكان آخر؛ الاسم الموحّد «خصمك الشخصي» */, kind:'gold', level:5, img:'potion-void-blood', durH:4 },
    { id:'p-golden-contracts', name:'نبيذ العقود الذهبي', cat:'wealth', effect:'+15% ذهب العقود لمدة 4 ساعات', short:'+15% ذهب العقود', price:400, scaleBase:320, /* v129.26.1: round10(320 x contract factor) = 400 at L13 */ kind:'gold', level:3, img:'potion-golden-contracts', durH:4 },
    { id:'p-wisdom', name:'إكسير الحكمة', cat:'wealth', effect:'+20% خبرة لمدة 4 ساعات', short:'+20% خبرة', price:900, kind:'gold', level:3, img:'potion-wisdom', durH:4 },
    { id:'p-blood-banner', name:'راية الدم', cat:'war', effect:'+10% نقاط حرب لمدة 4 ساعات', short:'+10% نقاط حرب', price:1200, kind:'gold', level:4, img:'potion-blood-banner', durH:4 },
  ],
  /* v110 — companions are PER-FACTION now (Mina, 2026-12-06 22:12:
     6 per faction, each themed to express its faction). Same 6 roles,
     same prices, same bonuses — balance unchanged, only names + art
     differ per faction. Roles: 1 gold +10%, 2 XP +10%, 3 attack +8,
     4 defense +8, 5 crit +5%, 6 energy +5. Old shared ids cp1–cp6 are
     migrated to the player's faction role-equivalent in sanitizeState. */
  companions: [
    /* SHADOW — cat / raven / wolf / dragon art reused (v108 3D); gargoyle + panther new. */
    { id:'cp-shadow-1', name:'قط الظلال', bonus:'+10% ذهب', price:400, kind:'gold', img:'cp1-shadow-cat', faction:'shadow', role:'gold', desc:'قط صغير يتحرك في الظلام — يعرف أين يختبئ الذهب.' },
    { id:'cp-shadow-2', name:'غراب الليل', bonus:'+10% خبرة', price:600, kind:'gold', img:'cp2-night-raven', faction:'shadow', role:'xp', desc:'غراب يرى كل شيء من فوق المدينة.' },
    { id:'cp-shadow-3', name:'ذئب الظل', bonus:'+8 هجوم', price:900, kind:'gold', img:'cp3-shadow-wolf', faction:'shadow', role:'attack', desc:'ذئب وفيّ يقاتل بجانبك في أصعب المعارك.' },
    { id:'cp-shadow-4', name:'حارس الظل الحجري', bonus:'+8 دفاع', price:1200, kind:'gold', img:'cp-shadow-gargoyle', faction:'shadow', role:'defense', desc:'تمثال حجري حيّ يحرسك من الكمائن — جلده أصلب من الفولاذ.' },
    { id:'cp-shadow-5', name:'نمر الظل', bonus:'<svg class="ic ic-target" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><circle cx="12" cy="12" r="6.5" fill="#E9DFFC"/><path d="M15.5 5.5a6.5 6.5 0 1 0 0 13 5.2 5.2 0 0 1 0-13Z" fill="#D4AF37"/><circle cx="12" cy="12" r="3.2" fill="#C0392B"/><circle cx="12" cy="12" r="1.2" fill="#F5D76E"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3" stroke="#D4AF37" stroke-width="2"/></svg> +5% فرصة ضربة حاسمة', price:220, kind:'shard', img:'cp-shadow-panther', faction:'shadow', role:'crit', desc:'نمر أسود ينقضّ من الظلام — ضربته تأتي حيث لا تتوقعها.' },
    { id:'cp-shadow-6', name:'تنين الليل الصغير', bonus:'+5 طاقة قصوى', price:300, kind:'shard', img:'cp6-night-dragon', faction:'shadow', role:'energy', desc:'تنين صغير يتنفس ناراً زرقاء ويحرسك ليلاً.' },
    /* TECH — drone art reused (v108 3D); the other 5 new. */
    { id:'cp-tech-1', name:'روبوت الكنز', bonus:'+10% ذهب', price:400, kind:'gold', img:'cp-tech-treasure-bot', faction:'tech', role:'gold', desc:'روبوت صغير يشمّ رائحة الذهب من بعيد.' },
    { id:'cp-tech-2', name:'بومة البيانات', bonus:'+10% خبرة', price:600, kind:'gold', img:'cp-tech-data-owl', faction:'tech', role:'xp', desc:'بومة آلية تحلّل كل شيء وتعلّمك أسرع.' },
    { id:'cp-tech-3', name:'ميكا قتالية', bonus:'+8 هجوم', price:900, kind:'gold', img:'cp-tech-combat-mech', faction:'tech', role:'attack', desc:'ميكا قتالية بسيف بلازما — لا تعرف التراجع.' },
    { id:'cp-tech-4', name:'درون الحارس التقني', bonus:'+8 دفاع', price:1200, kind:'gold', img:'cp4-tech-drone', faction:'tech', role:'defense', desc:'درون تقني يمسح المنطقة ويحميك من الكمائن.' },
    { id:'cp-tech-5', name:'قناص آلي', bonus:'<svg class="ic ic-target" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><circle cx="12" cy="12" r="6.5" fill="#E9DFFC"/><path d="M15.5 5.5a6.5 6.5 0 1 0 0 13 5.2 5.2 0 0 1 0-13Z" fill="#D4AF37"/><circle cx="12" cy="12" r="3.2" fill="#C0392B"/><circle cx="12" cy="12" r="1.2" fill="#F5D76E"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3" stroke="#D4AF37" stroke-width="2"/></svg> +5% فرصة ضربة حاسمة', price:220, kind:'shard', img:'cp-tech-sniper-bot', faction:'tech', role:'crit', desc:'قناص آلي لا يخطئ — عينه الحمراء ترى نقطة الضعف.' },
    { id:'cp-tech-6', name:'نواة الطاقة', bonus:'+5 طاقة قصوى', price:300, kind:'shard', img:'cp-tech-power-core', faction:'tech', role:'energy', desc:'نواة طاقة متوهجة تمدّك بطاقة لا تنتهي.' },
    /* BLOOD — imp art reused (v108 3D); the other 5 new. */
    { id:'cp-blood-1', name:'عفريت الكنز', bonus:'+10% ذهب', price:400, kind:'gold', img:'cp-blood-treasure-goblin', faction:'blood', role:'gold', desc:'عفريت أحمر صغير يجمع الذهب بشراهة.' },
    { id:'cp-blood-2', name:'خفاش الدم', bonus:'+10% خبرة', price:600, kind:'gold', img:'cp-blood-bat', faction:'blood', role:'xp', desc:'خفاش قرمزي يرى في الظلام ويقودك للفريسة.' },
    { id:'cp-blood-3', name:'كلب الدم', bonus:'+8 هجوم', price:900, kind:'gold', img:'cp-blood-hound', faction:'blood', role:'attack', desc:'كلب دم شرس لا يترك فريسته أبداً.' },
    { id:'cp-blood-4', name:'غولم الدم', bonus:'+8 دفاع', price:1200, kind:'gold', img:'cp-blood-golem', faction:'blood', role:'defense', desc:'غولم ضخم من حجر الدم — جدار لا يُخترق.' },
    { id:'cp-blood-5', name:'عفريت الدم', bonus:'<svg class="ic ic-target" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><circle cx="12" cy="12" r="6.5" fill="#E9DFFC"/><path d="M15.5 5.5a6.5 6.5 0 1 0 0 13 5.2 5.2 0 0 1 0-13Z" fill="#D4AF37"/><circle cx="12" cy="12" r="3.2" fill="#C0392B"/><circle cx="12" cy="12" r="1.2" fill="#F5D76E"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3" stroke="#D4AF37" stroke-width="2"/></svg> +5% فرصة ضربة حاسمة', price:220, kind:'shard', img:'cp5-blood-imp', faction:'blood', role:'crit', desc:'مخلوق صغير بضحكة شريرة — يعرف أين تنغز الضربة القاتلة.' },
    { id:'cp-blood-6', name:'عنقاء الدم', bonus:'+5 طاقة قصوى', price:300, kind:'shard', img:'cp-blood-phoenix', faction:'blood', role:'energy', desc:'عنقاء قرمزية بأجنحة من لهب — تحترق وتولد من جديد.' },
    /* VOID (secret 4th faction) — all 6 new. */
    { id:'cp-void-1', name:'وميض العدم', bonus:'+10% ذهب', price:400, kind:'gold', img:'cp-void-wisp', faction:'void', role:'gold', desc:'وميض بنفسجي صغير يلتقط الذهب من بين الأبعاد.' },
    { id:'cp-void-2', name:'ثعبان العدم', bonus:'+10% خبرة', price:600, kind:'gold', img:'cp-void-serpent', faction:'void', role:'xp', desc:'ثعبان بنجمة على جلده — يرى ما لا يراه أحد.' },
    { id:'cp-void-3', name:'شبح العدم', bonus:'+8 هجوم', price:900, kind:'gold', img:'cp-void-wraith', faction:'void', role:'attack', desc:'شبح مقنّع بمنجل من طاقة العدم — ضربته تأتي من الفراغ.' },
    { id:'cp-void-4', name:'عين العدم', bonus:'+8 دفاع', price:1200, kind:'gold', img:'cp-void-eye', faction:'void', role:'defense', desc:'عين عملاقة تراقب كل شيء — لا يمرّ منها أي هجوم.' },
    { id:'cp-void-5', name:'شيطان العدم', bonus:'<svg class="ic ic-target" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><circle cx="12" cy="12" r="6.5" fill="#E9DFFC"/><path d="M15.5 5.5a6.5 6.5 0 1 0 0 13 5.2 5.2 0 0 1 0-13Z" fill="#D4AF37"/><circle cx="12" cy="12" r="3.2" fill="#C0392B"/><circle cx="12" cy="12" r="1.2" fill="#F5D76E"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3" stroke="#D4AF37" stroke-width="2"/></svg> +5% فرصة ضربة حاسمة', price:220, kind:'shard', img:'cp-void-fiend', faction:'void', role:'crit', desc:'شيطان صغير بقرون بنفسجية — يعرف أضعف نقطة في العدو.' },
    { id:'cp-void-6', name:'ليفياثان العدم', bonus:'+5 طاقة قصوى', price:300, kind:'shard', img:'cp-void-leviathan', faction:'void', role:'energy', desc:'ليفياثان عملاق من أعماق العدم — طاقته بلا حدود.' },
    /* v129.22 — trader-exclusive companion (spec §3): faction-neutral,
       sold ONLY by the wandering trader for 50,000 gold + 10 shadow
       stones at level 15, once per lifetime. Role 'stones': +15% shadow
       stone drop chance, +2%/upgrade level to +35% at level 10 (only
       while ACTIVE, like every companion). faction:'trader' keeps it out
       of the per-faction shop list; owned owls still render in مقرّي. */
    { id:'cp-trader-owl', name:'بومة القافلة', bonus:'+15% فرصة سقوط أحجار الظل', price:50000, goldPrice:50000, stonePrice:10, kind:'gold', img:'cp-trader-owl', faction:'trader', role:'stones', minLevel:15, exclusive:true, desc:'بومة القوافل تعرف أين تسقط أحجار الظل — تتبعها واجمع أكثر.' },
  ],
  hideoutBuildings: [
    { id:'vault', name:'الخزنة الرئيسية', img:'hideout-vault' },
    { id:'security', name:'شبكة الأمان', img:'hideout-security' },
    { id:'altar', name:'مذبح الدم / المفاعل', img:'hideout-altar' },
  ],
  /* v125 — hideout rooms (8): same mechanics for every faction, but each
     faction sees its own NAME + description (Mina: «عاوز لكل فصيل حاجة
     مختلفة»). v126 — room images: vault/watch/moon keep the v114/v117
     per-faction art; den/forge/watch/nemesis/library/sanctum got proper
     16/9 room art (hideout-<room>-<faction>.webp), resolved in app.js
     (hideoutRoomImg). The old weapon/companion/portrait fallbacks are gone. */
  hideoutRooms: [
    { id:'vault',
      names:{ shadow:'وكر الكنز', tech:'البنك الآلي', blood:'خزنة الدم', void:'خزنة الفراغ' },
      desc:{ shadow:'كنزك مدفون في الظل — محمي من الغارات، وفائدته تنمو كل يوم.',
             tech:'خزنة آلية بأقفال كمومية — ذهبك محمي، وفائدته تتراكم كل يوم.',
             blood:'خزنة الدم تحفظ ذهبك وتسقيه من قوة الدم فينمو.',
             void:'ذهبك مخفيّ بين الأبعاد — لا يصل إليه أحد، وينمو بصمت.' } },
    { id:'den',
      names:{ shadow:'وكر الظلال', tech:'حظيرة الآلات', blood:'عش الوحوش', void:'عش الفراغ' },
      desc:{ shadow:'مرافقوك ينامون في الظلال ويستيقظون أقوى.',
             tech:'حظيرة آلية تشحن مرافقيك وتقوّي مكافآتهم.',
             blood:'وحوشك تعيش هنا وتتغذى على طاقة الدم.',
             void:'مرافقوك يسبحون في الفراغ ويعودون أشد بأساً.' } },
    { id:'forge',
      names:{ shadow:'مصهر الظل', tech:'مصنع الأسلحة', blood:'مصهر الدم', void:'مصهر العدم' },
      desc:{ shadow:'مصهر الظل يرخص الذهب في صناعة الأسلحة الملحمية.',
             tech:'مصنع الأسلحة يصنع بأقل تكلفة ذهب في المدينة.',
             blood:'مصهر الدم يرخص صناعة الأسلحة بالذهب — الأحجار كما هي.',
             void:'مصهر العدم يطوي تكلفة الذهب في الصناعة.' } },
    { id:'watch',
      names:{ shadow:'عين الظل', tech:'برج المراقبة', blood:'عين الدم', void:'عين العدم' },
      desc:{ shadow:'عين الظل ترى قوة مالك كل حي وفرصتك ضده قبل التحدي.',
             tech:'برج المراقبة يحسب قوة المالك وفرصة الفوز بدقة.',
             blood:'عين الدم ترى قوة كل مالك حي قبل أن تهاجمه.',
             void:'عين العدم تخترق الفراغ وتكشف قوة المالك وفرصتك.' } },
    { id:'nemesis',
      names:{ shadow:'قاعة سيف الظل', tech:'ساحة داريو', blood:'قاعة فاليريا', void:'قاعة ظل العدم' },
      desc:{ shadow:'تدرّب على ظل سيف الظل — مكافآت قتاله تزيد مع كل مستوى.',
             tech:'حلبة داريو — تدرّب على أسلوب داريو فولت قبل المواجهة.',
             blood:'قاعة فاليريا — تدرّب على حركاتها قبل أن تواجهها.',
             void:'قاعة ظل العدم — واجه ظله وتعلّم قبل المعركة الحقيقية.' } },
    { id:'moon',
      names:{ shadow:'مذبح القمر', tech:'مفاعل القمر', blood:'مذبح القمر الدموي', void:'مذبح العدم' },
      desc:{ shadow:'مذبح القمر — في ليلة البدر تتضاعف فائدة خزنتك ومكافآت خصمك.',
             tech:'مفاعل القمر — ليلة البدر تشحن فائدتك ومكافآتك.',
             blood:'مذبح القمر الدموي — ليلة البدر تفيض دماً وذهباً.',
             void:'مذبح العدم — ليلة البدر تفتح أبواب العدم لمكافآت أكبر.' } },
    { id:'library',
      names:{ shadow:'مكتبة العقود', tech:'أرشيف العقود', blood:'سجل الدم', void:'سجل العدم' },
      desc:{ shadow:'مكتبة العقود — عقود أدقّ وذهب أكثر من كل عقد.',
             tech:'أرشيف العقود — بيانات العقود ترفع ذهبها.',
             blood:'سجل الدم — عقود مكتوبة بالدم تدفع أكثر.',
             void:'سجل العدم — عقود من الفراغ بذهب لا ينقطع.' } },
    { id:'sanctum',
      names:{ shadow:'معبد الظل', tech:'النواة', blood:'معبد الدم', void:'بوابة العدم' },
      desc:{ shadow:'معبد الظل — صلاتك للظل ترفع نقاط حرب فصيلك.',
             tech:'النواة — قلب التقنية يضخ نقاط حرب إضافية لفصيلك.',
             blood:'معبد الدم — قرابين الدم ترفع نقاط حرب فصيلك.',
             void:'بوابة العدم — من يعبرها يمنح فصيله نقاط حرب من الفراغ.' } },
  ],
  shardPacks: [
    { id:'s50', shards:50, egp:30, usd:0.99 }, { id:'s120', shards:120, egp:60, usd:1.99 },
    { id:'s300', shards:300, egp:140, usd:4.99, best:true }, { id:'s650', shards:650, egp:280, usd:9.99 },
    { id:'s1500', shards:1500, egp:600, usd:19.99 },
  ],
  /* v69 — shard→gold exchange REMOVED (it was a trap: 200 ◆ = 3000 🪙
     ≈ 20 minutes of contracts). Shards are never converted to gold. */
  districts: [
    { id:'downtown', name:'وسط المدينة', bonus:'+5% ذهب العقود للفصيل المسيطر' },
    { id:'docks', name:'الأرصفة الصناعية', bonus:'+5% ذهب مسروق في الغارات للفصيل المسيطر' },
    { id:'plaza', name:'ساحة التقنية', bonus:'+5% خبرة من العقود للفصيل المسيطر' },
    { id:'cathedral', name:'الكاتدرائية القديمة', bonus:'+5% خبرة من العقود للفصيل المسيطر' }, /* v119 (H-08) — its «+5% ضرر مهارات» bonus was deleted (no skill-damage path exists in combat); v129.14 (M-13) — now +5% contract XP for the controlling faction, like the plaza. */
    { id:'subway', name:'مترو الأنفاق', bonus:'+1 طاقة قصوى للفصيل المسيطر' },
  ],
  giftCodes: { NIGHTFALL: { gold:500, shards:20 }, MOON: { gold:300, shards:15 } },
  factionSkills: {
    shadow: { name:'ضربة الاغتيال', desc:'إن فزت في مبارزة حقيقية: +80 ذهب. انتظار دقيقة.' },
    tech: { name:'تفجير النيون', desc:'إن فزت: +50 ذهب +1 شظية. انتظار دقيقة.' },
    blood: { name:'نزيف الدم القرمزي', desc:'إن فزت: +50 ذهب و+30 صحة. انتظار دقيقة.' },
    void: { name:'قبضة العدم', desc:'إن فزت: +50 ذهب و+5 طاقة. انتظار دقيقة.' },
  },
  legendChains: [
    { id:'void-blade', name:'سلسلة نصل بُعد الفراغ', reward:'w13', rewardName:'نصل بُعد الفراغ',
      stages:[
        { key:'nemesis', desc:'اهزم خصمك الشخصي مرة واحدة' },
        { key:'raids3', desc:'اربح 3 غارات' },
        { key:'level8', desc:'وصول إلى المستوى 8' },
      ] },
    { id:'twilight', name:'سلسلة سيف الشفق', reward:'w14', rewardName:'سيف الشفق',
      stages:[
        { key:'contracts10', desc:'أكمل 10 عقود' },
        { key:'pvp5', desc:'اربح 5 مبارزات حقيقية ضد لاعبين متصلين (التدريب والتحديات لا تُحسب)' },
        { key:'level10', desc:'وصول إلى المستوى 10' },
      ] },
  ],
  chapters: [
    { title:'الفصل 1: صحوة الظلال', text:'استيقظت المدينة على همسٍ غريب، واختارك الظل لتكون صياداً في نايتفل.' },
    { title:'الفصل 2: شوارع النيون', text:'في أزقة النيون تعلّمت أولى قواعد البقاء: لا تثق بأحد بعد منتصف الليل.' },
    { title:'الفصل 3: دماء الكاتدرائية', text:'تحت الكاتدرائية القديمة وجدت أثراً لسحرة الدم — وقوةً لم تكن تتوقعها.' },
    { title:'الفصل 4: عين العدم', text:'نظر إليك العدم، ولأول مرة شعرت أن شيئاً ما ينظر إليك من الفراغ.' },
    { title:'الفصل 5: حرب الأحياء', text:'اشتعلت حرب الأحياء الخمسة، وكل فصيل يقاتل ليحكم المدينة.' },
    { title:'الفصل 6: ملك المدينة', text:'وصلت إلى قمة المدينة — الآن فقط يبدأ الصراع الحقيقي على عرش نايتفل.' },
  ],
  achievements: [
    { id:'first-win', name:'أول فوز', desc:'اربح أول مباراة (ساحة أو غارة)', reward:{ gold:100, shards:0 } },
    { id:'level-5', name:'محارب المستوى 5', desc:'وصول إلى المستوى 5', reward:{ gold:200, shards:0 } },
    { id:'level-10', name:'بطل المستوى 10', desc:'وصول إلى المستوى 10', reward:{ gold:300, shards:10 } },
    { id:'contracts-10', name:'صياد العقود', desc:'أكمل 10 عقود', reward:{ gold:250, shards:0 } },
    { id:'first-raid', name:'أول غارة', desc:'اربح أول غارة', reward:{ gold:150, shards:0 } },
    { id:'first-pvp', name:'أول فوز حقيقي', desc:'اربح أول مبارزة حقيقية', reward:{ gold:200, shards:5 } },
    /* v69 — «منقذ المدينة»: اهزم زعيم القمر في ليلة البدر (يمنح لقب «المنقذ»). */
    { id:'moon-savior', name:'منقذ المدينة', desc:'اهزم زعيم القمر في ليلة البدر', reward:{ gold:300, shards:10 } },
    { id:'first-clan', name:'صوت الفصيل', desc:'صوّت في انتخاب زعيم فصيلك', reward:{ gold:150, shards:0 } } /* v129.28 — id ثابت حتى يحتفظ من استلمها بمكافأته */,
    { id:'war-1000', name:'محارب الفصيل', desc:'اجمع 1000 نقطة حرب', reward:{ gold:400, shards:0 } },
    { id:'companion', name:'صديق وفي', desc:'امتلك مرافقاً', reward:{ gold:150, shards:0 } },
    { id:'premium-weapon', name:'سيد الشظايا', desc:'امتلك سلاحاً مميزاً من الشحن (شظايا)', reward:{ gold:300, shards:5 } },
    { id:'level-25', name:'محارب المستوى 25', desc:'وصول إلى المستوى 25', reward:{ gold:2000, shards:20 } },
    { id:'level-50', name:'أسطورة المستوى 50', desc:'وصول إلى المستوى 50', reward:{ gold:10000, shards:50 } },
    { id:'contracts-100', name:'صياد العقود الأعظم', desc:'أكمل 100 عقد', reward:{ gold:3000, shards:15 } },
    { id:'pvp-25', name:'رعب الساحة', desc:'اربح 25 مبارزة حقيقية', reward:{ gold:3000, shards:25 } },
    { id:'tower-50', name:'صاعد البرج', desc:'اصعد إلى الطابق 50', reward:{ gold:2500, shards:20 } },
  ],
  weeklyQuests: [
    { id:'wq1', name:'أسبوع العقود: أكمل 10 عقود', target:10, reward:{ gold:600, shards:0 } },
    { id:'wq2', name:'رعب الفصائل: 5 غارات زعيم الأسبوع (25 ضربة)', target:5, reward:{ gold:500, shards:5 } },
    { id:'wq3', name:'خزينة ممتلئة: اكسب 25000 ذهب', target:25000, reward:{ gold:0, shards:8 } },
    { id:'wq4', name:'مطارد الزعيم: اضرب الزعيم الأسبوعي 5 مرات', target:5, reward:{ gold:400, shards:0 } },
  ],
  dailyQuests: [
    { id:'q1', name:'منفّذ اليوم: أكمل عقدين', target:2, reward:{ gold:120, shards:0 } },
    { id:'q2', name:'دم في الشوارع: اضرب زعيم الغارة أو الكاردينال 5 ضربات', target:5, reward:{ gold:150, shards:0 } } /* v129.56.11 playtest: Cardinal hits count too, counter is hits 0/5 not raid-wins 0/1 */,
    { id:'q3', name:'عرق التدريب: درّب 3 مرات', target:3, reward:{ gold:100, shards:0 } },
    { id:'q4', name:'حصاد الليل: اكسب ذهباً', target:5000, reward:{ gold:0, shards:2 } }, /* v129.17 (E-4) — الهدف ديناميكي عبر dailyQuestTarget(): 3000 في المستويات 1–3، 5000 من المستوى 4؛ الاسم بلا رقم حتى لا يكذب على اللاعب الجديد. target يبقى 5000 (قيمة المستوى 4+). */
  ],
  /* Daily Boss Challenge — one boss per weekday (0 = Sunday). HP scales
     with player level in app.js; rewards are gold + shards + XP. */
  dailyBosses: [
    { name:'ذئب الظل العملاق', img:'cp3-shadow-wolf', desc:'ذئب ضخم يعوي في شوارع المدينة ليلاً.', baseHp:120, gold:250, shards:8 },
    { name:'ساحرة الدم', img:'av3-blood-witch', desc:'ساحرة تلقي لعنة الدم على من يقترب.', baseHp:150, gold:300, shards:10 },
    { name:'حارس النيون', img:'av6-neon-warrior', desc:'محارب مدرّع بدروع النيون المتوهجة.', baseHp:180, gold:350, shards:10 },
    { name:'ملكة الليل', img:'av5-night-queen', desc:'ملكة تحكم الظلام من عرشها الأسود.', baseHp:210, gold:400, shards:12 },
    { name:'سيد الدم', img:'av7-blood-lord', desc:'سيد يحكم الكاتدرائية القديمة بقبضة من حديد.', baseHp:240, gold:450, shards:12 },
    { name:'سيد العدم', img:'av4-void-lord', desc:'كائن من الفراغ يبتلع الضوء نفسه.', baseHp:280, gold:500, shards:15 },
    { name:'زعيم القمر', img:'moon-boss', desc:'وحش قمري نادر يظهر في أقوى أيام الأسبوع.', baseHp:320, gold:600, shards:20 },
  ],
  /* 7-day login rewards calendar — day 7 grants the title «المثابر». */
  loginRewards: [
    { day:1, gold:100, shards:0, energy:0 },
    { day:2, gold:200, shards:3, energy:0 },
    { day:3, gold:300, shards:5, energy:2 },
    { day:4, gold:400, shards:5, energy:0 },
    { day:5, gold:500, shards:10, energy:0 },
    { day:6, gold:600, shards:10, energy:5 },
    { day:7, gold:1000, shards:20, energy:5 },
  ],
  /* v41 — cosmetics catalog (paid with blood shards, simulated top-up):
     3 avatar frames (CSS-only), 2 hero skins (new 3D art), 2 hideout
     themes (CSS gradients). Owned state lives in the snapshot. */
  cosmetics: {
    frames: [
      { id:'gold', name:'إطار ذهبي', price:60 },
      { id:'blood', name:'إطار دموي', price:60 },
      { id:'neon', name:'إطار نيون', price:60 },
    ],
    skins: [
      /* v109 — Mina's rule (2026-12-06 21:58): the game has THREE fixed
         characters, one hero per faction; skins are costume variants of
         the faction's OWN hero and must NOT turn the hero into a
         different character. The two generic skins (no faction) broke
         the rule and are DELETED: 'gold' «مظهر المحارب الذهبي» (a golden
         warrior) and 'ninja' «مظهر نينجا الظل» (a ninja). Every skin now
         carries a `faction` and only that faction sees/buys/equips it. */
      /* v58 — one exclusive skin per faction (same character, alternate
         outfit). `faction` restricts it: only members of that faction can
         buy/equip it. */
      { id:'faction-shadow', name:'مظهر قاتل الظلام', price:150, img:'skin-faction-shadow', faction:'shadow' },
      { id:'faction-tech', name:'مظهر حارس الفولاذ', price:150, img:'skin-faction-tech', faction:'tech' },
      { id:'faction-blood', name:'مظهر ساحر الدماء', price:150, img:'skin-faction-blood', faction:'blood' },
      { id:'faction-void', name:'مظهر سيد العدم', price:150, img:'skin-faction-void', faction:'void' },
      /* v60 — two more exclusive skins per faction (3 per faction total).
         Same character, alternate outfit; same 150 ◆ price; same `faction`
         restriction as the v58 skins. */
      { id:'faction-shadow-2', name:'مظهر صياد الليل', price:150, img:'skin-faction-shadow-2', faction:'shadow' },
      { id:'faction-shadow-3', name:'مظهر شبح المدينة', price:150, img:'skin-faction-shadow-3', faction:'shadow' },
      /* v109 — the ORIGINAL art of faction-shadow-3, restored as its own
         skin: v108 replaced it with the 3D render, and Mina wants BOTH
         versions available (21:53 «عاوز ترجعها تانى هى والجديدة تبقى
         موجودة»). Owners of faction-shadow-3 get this free (auto-grant
         in sanitizeState) — they bought this art originally. */
      { id:'faction-shadow-3-classic', name:'مظهر شبح المدينة الكلاسيكي', price:150, img:'skin-faction-shadow-3-classic', faction:'shadow' },
      { id:'faction-tech-2', name:'مظهر قائد الآلات', price:150, img:'skin-faction-tech-2', faction:'tech' },
      { id:'faction-tech-3', name:'مظهر حارس النيون', price:150, img:'skin-faction-tech-3', faction:'tech' },
      { id:'faction-blood-2', name:'مظهر أمير الدم', price:150, img:'skin-faction-blood-2', faction:'blood' },
      { id:'faction-blood-3', name:'مظهر كاهن القمر الدموي', price:150, img:'skin-faction-blood-3', faction:'blood' },
      { id:'faction-void-2', name:'مظهر حارس الفراغ', price:150, img:'skin-faction-void-2', faction:'void' },
      { id:'faction-void-3', name:'مظهر أمير العدم', price:150, img:'skin-faction-void-3', faction:'void' },
    ],
    hideoutThemes: [
      { id:'gold', name:'سمة الذهب الملكي', price:80 },
      { id:'shadow', name:'سمة ظل الليل', price:80 },
    ],
  },
  /* v41 — seasonal story: the season villain is the Red Cardinal, 4
     chapters, each a short text + a boss fight, unlocking in order.
     Rewards: title «بطل الموسم» + the blood frame, granted on completion. */
  seasonStory: {
    villain:'الكاردينال الأحمر', villainImg:'villain-cardinal',
    chapters: [
      { title:'الفصل 1: همس الكاتدرائية', text:'وصلتك رسالة مجهولة: الكاردينال الأحمر يجمع جيشاً تحت الكاتدرائية القديمة.', req:'contracts', reqN:2, reqText:'أكمل عقدين' },
      { title:'الفصل 2: كلاب الحرب', text:'أرسل الكاردينال كلابه لتصطادك في الشوارع. أظهر لهم أنك لست فريسة.', req:'raids', reqN:1, reqText:'اربح غارة واحدة' },
      { title:'الفصل 3: عين القمر', text:'في ليلة مظلمة ظهر وحش القمر — رسول الكاردينال — يبحث عنك.', req:'boss', reqN:1, reqText:'اهزم زعيم اليوم' },
      { title:'الفصل 4: وجهاً لوجه', text:'دخلت الكاتدرائية. الكاردينال الأحمر واقف أمامك — هذه نهايته أو نهايتك.', req:'cardinal', reqN:1, reqText:'اهزم الكاردينال الأحمر' },
    ],
  },
  /* v41 — weekly co-op raid bosses, rotating by ISO week. Shared HP pool:
     every player's damage is recorded in raid_contributions; when the
     pool hits zero, contributors split the rewards by damage share. */
  raidBosses: [
    { name:'زعيم القمر الدموي', img:'raid-boss', desc:'وحش قمري عملاق يبتلع ضوء المدينة.', baseHp:50000, gold:800, shards:20 },
    { name:'سيد العدم الأعظم', img:'raid-boss', desc:'كائن من الفراغ يحاول فتح بوابة العدم.', baseHp:60000, gold:1000, shards:25 },
    { name:'سيد الدم الأكبر', img:'raid-boss', desc:'سيد الكاتدرائية يجمع دماء المدينة كلها.', baseHp:70000, gold:1200, shards:30 },
  ],
  /* Earnable player titles — shown on the character card and leaderboard.
     `check` is the achievement id that grants it; 'king' = weekly King;
     'boss' = daily boss win; 'streak7' = 7-day login streak; 'gift' = daily gift. */
  titles: [
    { name:'مؤسس', desc:'من أول 100 لاعب في اللعبة', check:'founder' },
    { name:'المنقذ', desc:'أنقذ المدينة في ليلة البدر', check:'moon-savior' },
    { name:'أول فوز', desc:'اربح أول مباراة', check:'first-win' },
    { name:'محارب المستوى 5', desc:'وصول إلى المستوى 5', check:'level-5' },
    { name:'بطل المستوى 10', desc:'وصول إلى المستوى 10', check:'level-10' },
    { name:'صياد العقود', desc:'أكمل 10 عقود', check:'contracts-10' },
    { name:'أول غارة', desc:'اربح أول غارة', check:'first-raid' },
    { name:'أول فوز حقيقي', desc:'اربح أول مبارزة حقيقية', check:'first-pvp' },
    { name:'صوت الفصيل', desc:'صوّت في انتخاب زعيم فصيلك', check:'first-clan' },
    { name:'محارب الفصيل', desc:'اجمع 1000 نقطة حرب', check:'war-1000' },
    { name:'صديق وفي', desc:'امتلك مرافقاً', check:'companion' },
    { name:'سيد الشظايا', desc:'امتلك سلاحاً مميزاً من الشحن', check:'premium-weapon' },
    { name:'صائد الزعماء', desc:'اهزم زعيم اليوم', check:'boss' },
    { name:'المثابر', desc:'أكمل 7 أيام دخول متتالية', check:'streak7' },
    { name:'ملك المدينة', desc:'تصدّر الترتيب الأسبوعي', check:'king' },
    { name:'فاتح البرج', desc:'اصعد إلى الطابق 25 في برج الظل', check:'tower25' },
    { name:'قاتل الأساطير', desc:'اهزم أسطورة في قاعة الأساطير', check:'legend-slayer' },
    { name:'بطل الموسم', desc:'أكمل قصة الموسم', check:'season-story' },
    { name:'بطل البطولة', desc:'اربح بطولة الأسبوع', check:'tournament-champ' },
    /* v112 — granted only by joining the secret faction via طريق العدم. */
    { name:'سيد العدم', desc:'انضم إلى أسياد العدم عبر طريق العدم', check:'void-path' },
    /* v129.10 — «قاهر الصقيع»: اهزم ملك الصقيع في أسبوع الصقيع. */
    { name:'قاهر الصقيع', desc:'تأهل في سقوط درجة من ملك الصقيع المشترك', check:'frost-king' },
    { name:'كاسر التاج الجليدي', desc:'تأهل في سقوط الدرجة الثانية من ملك الصقيع', check:'frost-tier2' },
    { name:'ملك الشتاء', desc:'تأهل في سقوط الدرجة الثالثة من ملك الصقيع', check:'frost-tier3' },
    { name:'سيد العاصفة الثلجية', desc:'من متجر حدث أسبوع الصقيع', check:'frost-shop' },
    { name:'أسطورة الصقيع', desc:'الأول في لوحة مساهمة أسبوع الصقيع', check:'frost-lb' },
  ],
  /* v129.30 — الألقاب الحية (Mina 2026-12-12): هوية من أفعال حقيقية،
     تُكتسب تلقائياً عند تحقق الشرط، والندرة (عدد الحاملين) من الخادم.
     check = مفتاح عدّاد في livingTitleProgress (app.js). */
  livingTitles: [
    { id:'king-slayer', name:'قاتل الملوك', desc:'اهزم زعيم فصيل في مبارزة حقيقية', target:1 },
    { id:'blade-bearer', name:'حامل نصل الملك', desc:'استولِ على نصل الملك أو استلمه نائماً', target:1 },
    { id:'crown-thief', name:'سارق التيجان', desc:'استولِ على نصل الملك 5 مرات', target:5 },
    { id:'sleepless', name:'الذي لا ينام', desc:'14 يوم نشاط متتالٍ', target:14 },
    { id:'oath-breaker', name:'خائن العهد', desc:'غيّر فصيلك', target:1 },
    { id:'banner-breaker', name:'كاسر الرايات', desc:'حقّق الثأر 10 مرات', target:10 },
    { id:'giant-hunter', name:'صياد العمالقة', desc:'اهزم خصماً أعلى منك بـ5 مستويات 5 مرات', target:5 },
    { id:'vengeance-lord', name:'سيد الثأر', desc:'حقّق الثأر 25 مرة', target:25 },
    { id:'relentless', name:'محارب لا يهدأ', desc:'اربح 50 مبارزة حقيقية', target:50 },
    { id:'arena-legend', name:'أسطورة الساحة', desc:'اربح 200 مبارزة حقيقية', target:200 },
    { id:'war-collector', name:'جامع الحرب', desc:'اجمع 5000 نقطة حرب', target:5000 },
    { id:'city-voice', name:'صوت المدينة', desc:'اجمع 20000 نقطة حرب', target:20000 },
    { id:'contract-man', name:'رجل العقود', desc:'أكمل 100 عقد', target:100 },
    { id:'contract-shadow', name:'ظل العقود', desc:'أكمل 500 عقد', target:500 },
    { id:'raid-conqueror', name:'قاهر الغارات', desc:'اربح 50 غارة', target:50 },
    { id:'night-friend', name:'صديق الليل', desc:'30 يوم نشاط متتالٍ', target:30 },
    { id:'city-son', name:'ابن المدينة', desc:'وصول إلى المستوى 50', target:50 },
    { id:'level-lord', name:'سيد المستويات', desc:'وصول إلى المستوى 100', target:100 },
    { id:'nemesis-foe', name:'خصم النمسيس', desc:'اهزم خصمك الشخصي 10 مرات', target:10 },
    { id:'tower-climber', name:'صاعد البرج', desc:'اصعد إلى الطابق 50 في برج الظل', target:50 },
    { id:'faction-generous', name:'كريم الفصيل', desc:'تبرع بـ10000 ذهب لصندوق فصيلك', target:10000 },
  ],
  allItems: function(){
    return [].concat(this.weapons, this.armors, this.gloves, this.boots, this.helmets, this.crafted); /* v129.26 — 5 categories only (Mina) */
  },
  findItem: function(id){
    return this.allItems().find(function(x){ return x.id===id; }) || null;
  },
};

/* v129.10 — «أسبوع الصقيع» (موسم 742): نافذة 7 أيام، السبت 2026-12-12
   00:00 ← السبت 2026-12-19 00:00 بتوقيت القاهرة. الجمعة 2026-12-18
   داخل النافذة تقويمياً لكن واجهة الحدث تُخفى فيها عمداً (البدر وحرب
   المدينة وحدهما) — انظر isFrostEventNow في app.js. المفتاح مربوط
   برقم الموسم: في موسم لاحق يُعاد الحدث بنافذة جديدة ومفتاح جديد
   فيصفّر التقدم تلقائياً. المكافآت ثابتة (بلا مضاعفات يومية). v129.14 (M-9) — فترة استلام 48 ساعة بعد الإغلاق (حتى 21 ديسمبر 00:00): العدادات مجمدة، بطاقة الزعيم مخفية، وبطاقة المهام تظهر للاستلام فقط. */
const EVENT_FROST = {
  key:'frost-742', name:'أسبوع الصقيع',
  start:'2026-12-12T00:00:00+02:00', end:'2026-12-19T00:00:00+02:00', claimEnd:'2026-12-21T00:00:00+02:00',
  boss:{ name:'ملك الصقيع', img:'event-frost-king',
    desc:'تاج من الجليد، وقلب من الشتاء. خرج ملك الصقيع من العاصفة الشمالية ووقف على القناة المتجمدة — زعيم مشترك يضربه كل اللاعبين معاً على نفس الصحة. اكسروا تاجه قبل نهاية الخميس 17 ديسمبر.', /* v129.18 — زعيم مشترك */
    baseHp:900 },
  quests:[
    { id:'q1', name:'برد قارس: اضرب ملك الصقيع 3 مرات', target:3, reward:{ gold:100, shards:5 } },
    { id:'q2', name:'المدينة لا تنام: أكمل 3 عقود أثناء الحدث', target:3, reward:{ gold:150, shards:5 } },
    { id:'q3', name:'دفء المعركة: اربح مبارزتين حقيقيتين أثناء الحدث', target:2, reward:{ gold:200, shards:5 } },
    { id:'q4', name:'قاهر الصقيع: تأهل في سقوط درجة من ملك الصقيع المشترك', target:1, reward:{ gold:0, shards:10 } }, /* v129.18 — q4: سقوط درجة تأهلت فيها، لا قتل فردي */
    { id:'q5', name:'صياد الزعماء: اضرب أي زعيم 10 مرات أثناء الحدث', target:10, reward:{ gold:100, shards:5, scrap:2 } },
  ],
  /* v129.18 — زعيم مشترك: درجات تتابعية للجميع، مكافأة القتل بحسب
     نسبة المساهمة (الحصة العادلة = الأساسي كاملاً)، عملات صقيع ومتجر
     حدث، مهام يومية دوّارة. الأرقام مطابقة SQL 08 حرفياً. */
  tiers:[
    { tier:1, name:'ملك الصقيع', gold:700, shards:20, scrap:5, xp:40, tokens:40, pass:20, war:10, season:5, title:'قاهر الصقيع' },
    { tier:2, name:'ملك الصقيع II — كاسر الأجراس', gold:1500, shards:35, scrap:8, xp:80, tokens:60, pass:30, war:15, season:8, title:'كاسر التاج الجليدي' },
    { tier:3, name:'ملك الصقيع III — قلب العاصفة', gold:3000, shards:60, scrap:12, xp:150, tokens:100, pass:50, war:25, season:12, title:'ملك الشتاء' },
  ],
  dailyQuests:[
    { id:'d1', name:'اضرب ملك الصقيع', target:10, gold:100, shards:0, scrap:0 },
    { id:'d2', name:'فجّر انفجار الصقيع', target:3, gold:0, shards:3, scrap:0 },
    { id:'d3', name:'أكمل عقوداً', target:5, gold:150, shards:0, scrap:0 },
    { id:'d4', name:'اربح مبارزات حقيقية', target:3, gold:0, shards:5, scrap:0 },
    { id:'d5', name:'اضرب أي زعيم', target:15, gold:0, shards:0, scrap:2 },
    { id:'d6', name:'اعبر غرف زنزانة', target:5, gold:100, shards:0, scrap:0 },
    { id:'d7', name:'اجمع ذهباً', target:2000, gold:0, shards:3, scrap:0 },
    { id:'d8', name:'خض مبارزات ساحة (فوز أو خسارة)', target:5, gold:100, shards:0, scrap:0 },
    { id:'d9', name:'تبرع لصندوق فصيلك (ذهب)', target:500, gold:0, shards:3, scrap:0 },
    { id:'d10', name:'اكسر درعاً جليدياً أو شارك في إسقاط درجة', target:1, gold:0, shards:5, scrap:0 },
  ],
  shop:[
    { id:'blade', name:'نصل ملك الصقيع', price:350, limit:1, desc:'سلاح حصري للحدث، قوة 28 — لا يُباع' },
    { id:'title', name:'لقب «سيد العاصفة الثلجية»', price:150, limit:1, desc:'لقب حصري للحدث' },
    { id:'avatar', name:'صورة رمزية «ملك الصقيع»', price:120, limit:1, desc:'تظهر في الإعدادات بعد الشراء' },
    { id:'namecard', name:'بطاقة تغيير اسم', price:200, limit:1, desc:'بديل عن 80 شظية' },
    { id:'shards20', name:'20 شظية دم', price:80, limit:3, desc:'حتى 3 مرات' },
    { id:'stones5', name:'5 أحجار ظل', price:60, limit:3, desc:'حتى 3 مرات' },
    { id:'energy', name:'جرعة طاقة كبرى (طاقة كاملة)', price:40, limit:5, desc:'تملأ طاقتك فوراً — حتى 5 مرات' },
    { id:'gold5k', name:'5,000 ذهب', price:50, limit:5, desc:'حتى 5 مرات' },
  ],
};

/* v129.40 — الزعيم الموسمي الدوّار (مينا وافق 2026-12-13): قالب ملك
   الصقيع نفسه (صحة مشتركة، درجات I/II/III، درع/غضب، عملات حدث ومتجر،
   لوحة مساهمة، مهام يومية دوّارة، مكافأة قتل بالمساهمة) بزعيم جديد
   كل 4 أسابيع: 6 أيام لعب (السبت–الخميس، الجمعة محجوبة لحرب المدينة)
   + استلام يومين. نافذة الصقيع الحالية 12–17 ديسمبر لا تُمس؛ الدوران
   يبدأ بعدها. تفعيل كل نافذة يحتاج SQL التعميم (مسودة 16) قبل بدايتها. */
const SEASONAL_BOSSES = [
  { key:'frost-742', name:'أسبوع الصقيع', bossName:'ملك الصقيع', img:'event-frost-king', currency:'عملات الصقيع',
    start:'2026-12-12T00:00:00+02:00', end:'2026-12-19T00:00:00+02:00', claimEnd:'2026-12-21T00:00:00+02:00' },
  { key:'ash-2027-01', name:'أسبوع الرماد', bossName:'ملكة الرماد', img:'event-ash-queen', currency:'عملات الرماد',
    start:'2027-01-09T00:00:00+02:00', end:'2027-01-16T00:00:00+02:00', claimEnd:'2027-01-18T00:00:00+02:00' },
  { key:'depths-2027-02', name:'أسبوع الأعماق', bossName:'حارس الأعماق', img:'', currency:'عملات الأعماق',
    start:'2027-02-06T00:00:00+02:00', end:'2027-02-13T00:00:00+02:00', claimEnd:'2027-02-15T00:00:00+02:00' },
  { key:'thorn-2027-03', name:'أسبوع الشوك', bossName:'ملك الشوك', img:'', currency:'عملات الشوك',
    start:'2027-03-06T00:00:00+02:00', end:'2027-03-13T00:00:00+02:00', claimEnd:'2027-03-15T00:00:00+02:00' },
];

/* v129.28 — مهام الفصيل الأسبوعية (بديلة مهام العشيرة بعد إلغائها):
   نفس الثلاث وبنفس الأهداف، والمكافأة ثابتة لكل عضو (100 ذهب + 2 شظايا)
   لا تُقسم على العدد. التقدم مشترك لكل الفصيل على الخادم. */
const FACTION_QUEST_DEFS = [{id:'q1',name:'عقود الفصيل',desc:'اجمعوا 2000 ذهب من العقود معاً',target:2000,rewardGold:100,rewardShards:2},{id:'q2',name:'انتصارات الفصيل',desc:'اربحوا 10 مبارزات حقيقية معاً',target:10,rewardGold:100,rewardShards:2},{id:'q3',name:'تبرعات الصندوق',desc:'تبرعوا بـ 1000 ذهب لصندوق الفصيل',target:1000,rewardGold:100,rewardShards:2}];
