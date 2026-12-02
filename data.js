/* Shadow Factions: Nightfall — full catalog data (v19 parity)
   No secrets here. Prices are the proposed EGP starting prices from the
   draft terms (simulated top-up only — no real money moves in this build).
   Every item has a real 3D image in assets/ (img = file stem, no extension;
   the renderer tries .webp then .png). No emoji placeholders for items. */
window.NIGHTFALL_DATA = {
  factions: [
    { id:'shadow', name:'صيادو الظل', bonus:'+15% هجوم / فرصة حرجة', desc:'صيادون يضربون من الظلام.', img:'faction-shadow' },
    { id:'tech', name:'حرّاس التقنية', bonus:'+15% ذهب / مخبأ', desc:'مهندسو المدينة وحماة أسرارها.', img:'faction-tech' },
    { id:'blood', name:'سحرة الدم', bonus:'+15% طاقة / مهارة', desc:'سحرة يحوّلون الدم إلى قوة.', img:'faction-blood' },
    { id:'void', name:'أسياد العدم', bonus:'فصيل سري — يُفتح بشروط خفية', desc:'الفصيل الرابع السري. لا يظهر إلا لمن يستحقه.', img:'faction-void', secret:true },
  ],
  avatars: [
    { id:'av1', name:'صياد الظلال', img:'av1-shadow-hunter' }, { id:'av2', name:'حارسة التقنية', img:'av2-tech-guardian' },
    { id:'av3', name:'ساحرة الدم', img:'av3-blood-witch' }, { id:'av4', name:'سيد العدم', img:'av4-void-lord' },
    { id:'av5', name:'ملكة الليل', img:'av5-night-queen' }, { id:'av6', name:'محارب النيون', img:'av6-neon-warrior' },
    { id:'av7', name:'سيد الدم', img:'av7-blood-lord' }, { id:'av8', name:'عميلة الشبح', img:'av8-ghost-agent' },
  ],
  weapons: [
    { id:'w1', name:'سيف الظل', power:12, price:300, kind:'gold', img:'w1-shadow-sword' },
    { id:'deal1', name:'نصل الشظية الصدئ', power:2, price:180, kind:'deal', img:'w2-night-dagger' },
    { id:'w2', name:'خنجر الليل', power:15, price:520, kind:'gold', img:'w2-night-dagger' },
    { id:'w3', name:'بندقية النيون', power:20, price:900, kind:'gold', img:'w3-neon-rifle' },
    { id:'w4', name:'فأس الدم', power:24, price:1400, kind:'gold', img:'w4-blood-axe' },
    { id:'w5', name:'رمح العدم', power:28, price:2200, kind:'gold', img:'w5-void-spear' },
    { id:'w6', name:'قوس الظلال', power:26, price:1700, kind:'gold', img:'w6-shadow-bow' },
    { id:'w7', name:'سيف النيون', power:30, price:2600, kind:'gold', img:'w7-neon-sword' },
    { id:'w8', name:'خنجر الدم', power:31, price:2900, kind:'gold', img:'w8-blood-dagger' },
    { id:'w9', name:'مطرقة الظل', power:32, price:3200, kind:'gold', img:'w9-shadow-hammer' },
    { id:'w10', name:'رمح القمر', power:33, price:3600, kind:'gold', img:'w10-moon-spear' },
    { id:'w11', name:'سيف العدم', power:34, price:4000, kind:'gold', img:'w11-void-sword' },
    { id:'w12', name:'نصل الغسق', power:30, price:2800, kind:'gold', img:'w12-dusk-blade' },
    { id:'w13', name:'نصل بُعد الفراغ', power:33, price:0, kind:'nemesis', img:'w13-dimensional-blade' },
    { id:'w14', name:'سيف الشفق', power:30, price:2700, kind:'gold', img:'w14-twilight-sword' },
    { id:'w15', name:'قوس الدم', power:29, price:2400, kind:'gold', img:'w15-blood-bow' },
    { id:'w16', name:'فأس النيون', power:31, price:3000, kind:'gold', img:'w16-neon-axe' },
    { id:'w18', name:'نصل ملك الليل', power:16, price:1400, kind:'gold', img:'w11-void-sword' },
    { id:'w17', name:'سيف بطل حرب النقابات', power:36, price:0, kind:'exclusive', img:'w17-guild-champion-sword' },
    { id:'w19-named', name:'سلاح أسطوري باسمك', power:38, price:0, kind:'exclusive', img:'w19-named' },
    { id:'w20-tournament', name:'سيف بطل البطولة', power:37, price:0, kind:'exclusive', img:'p4-king-sword' },
    { id:'p1', name:'نصل الفجر الأسطوري', power:34, price:300, kind:'shard', img:'p1-dawn-blade' },
    { id:'p2', name:'قوس القمر الدامي', power:35, price:450, kind:'shard', img:'p2-blood-moon-bow' },
    { id:'p3', name:'مطرقة الفراغ', power:36, price:600, kind:'shard', img:'p3-void-hammer' },
    { id:'p4', name:'سيف ملك المدينة', power:36, price:800, kind:'shard', img:'p4-king-sword' },
  ],
  armors: [
    { id:'a1', name:'درع الظل الخفيف', power:8, price:250, img:'a1-shadow-armor' },
    { id:'a2', name:'درع التقنية', power:12, price:600, img:'a2-tech-armor' },
    { id:'a3', name:'درع قلب المدينة', power:16, price:1100, img:'a3-blood-cloak' },
    { id:'a4', name:'درع العدم', power:20, price:1800, img:'a4-void-armor' },
    { id:'a5', name:'درع ملك الليل', power:24, price:2600, img:'a5-night-king-armor' },
  ],
  relics: [
    { id:'r1', name:'أثر العين الساهرة', power:10, price:800, kind:'gold', img:'r1-watching-eye' },
    { id:'r2', name:'قلب الدم', power:12, price:1200, kind:'gold', img:'r2-blood-heart' },
    { id:'r3', name:'حجر العدم', power:14, price:1600, kind:'gold', img:'r3-void-stone' },
    { id:'r4', name:'تاج الليل', power:16, price:2200, kind:'gold', img:'r4-night-crown' },
    /* v32 — Meno's equipped relic in the original (seen 2026-12-01 in her
       screenshots): "شظية تاج نايتفل", power 10 (shows "10 حدس+ · 4 قوة+"). */
    { id:'r5', name:'شظية تاج نايتفل', power:10, price:900, kind:'gold', img:'r4-night-crown' },
  ],
  gadgets: [
    { id:'g1', name:'درون الاستطلاع', power:8, price:700, kind:'gold', img:'g1-scout-drone' },
    { id:'g2', name:'جهاز التخفي', power:10, price:1000, kind:'gold', img:'g2-cloak-device' },
    { id:'g3', name:'معزز النيون', power:12, price:1400, kind:'gold', img:'g3-neon-booster' },
    { id:'g4', name:'قنبلة الدخان', power:9, price:900, kind:'gold', img:'g4-smoke-bomb' },
    /* v32 — Meno's equipped gadget in the original (seen 2026-12-01 in her
       screenshots): "حذاء خطى الشبح", power 9 for the formulas (speed
       bonus 7, crit +3) but displays "6 رشاقة+ · 1 دفاع+" — see
       itemStatLine(). Image is a new 3D render (assets/g5-ghost-boots). */
    { id:'g5', name:'حذاء خطى الشبح', power:9, price:900, kind:'gold', img:'g5-ghost-boots' },
  ],
  crafted: [
    { id:'c1', name:'نصل الظل المصنوع', power:30, price:0, kind:'craft', img:'c1-crafted-blade', scrap:8, gold:1500 },
    { id:'c2', name:'درع الشبح', power:22, price:0, kind:'craft', img:'c2-ghost-armor', scrap:8, gold:1500 },
    { id:'c3', name:'أثر العين الساهرة', power:18, price:0, kind:'craft', img:'c3-watching-eye-relic', scrap:12, gold:1500 },
    { id:'c4', name:'هيكل الشبح الخارجي', power:24, price:0, kind:'craft', img:'c4-ghost-exoskeleton', scrap:12, gold:1500 },
  ],
  companions: [
    { id:'cp1', name:'قط الظلال', bonus:'+10% ذهب', price:400, kind:'gold', img:'cp1-shadow-cat' },
    { id:'cp2', name:'غراب الليل', bonus:'+10% خبرة', price:600, kind:'gold', img:'cp2-night-raven' },
    { id:'cp3', name:'ذئب الظل', bonus:'+8 هجوم', price:900, kind:'gold', img:'cp3-shadow-wolf' },
    { id:'cp4', name:'درون الحارس التقني', bonus:'+8 دفاع', price:1200, kind:'gold', img:'cp4-tech-drone' },
    { id:'cp5', name:'😈 عفريت الدم', bonus:'🎯 +5% فرصة ضربة حاسمة', price:220, power:45, kind:'shard', img:'cp5-blood-imp' },
    { id:'cp6', name:'تنين الليل الصغير', bonus:'+5 طاقة قصوى', price:300, kind:'shard', img:'cp6-night-dragon' },
  ],
  hideoutBuildings: [
    { id:'vault', name:'الخزنة الرئيسية', img:'hideout-vault' },
    { id:'security', name:'شبكة الأمان', img:'hideout-security' },
    { id:'altar', name:'مذبح الدم / المفاعل', img:'hideout-altar' },
  ],
  shardPacks: [
    { id:'s50', shards:50, egp:30, usd:0.99 }, { id:'s120', shards:120, egp:60, usd:1.99 },
    { id:'s300', shards:300, egp:140, usd:4.99, best:true }, { id:'s650', shards:650, egp:280, usd:9.99 },
    { id:'s1500', shards:1500, egp:600, usd:19.99 },
  ],
  districts: [
    { id:'downtown', name:'وسط المدينة', bonus:'+5% ذهب العقود للفصيل المسيطر' },
    { id:'docks', name:'الأرصفة الصناعية', bonus:'+5% ذهب مسروق في الغارات للفصيل المسيطر' },
    { id:'plaza', name:'ساحة التقنية', bonus:'+5% خبرة من العقود للفصيل المسيطر' },
    { id:'cathedral', name:'الكاتدرائية القديمة', bonus:'+5% ضرر مهارات للفصيل المسيطر' },
    { id:'subway', name:'مترو الأنفاق', bonus:'+1 طاقة قصوى للفصيل المسيطر' },
  ],
  guildsSeed: [
    { id:'g1', faction:'shadow', name:'نقابة الشفق', members:15, points:966 },
    { id:'g2', faction:'shadow', name:'أخوية النيون', members:9, points:540 },
    { id:'g3', faction:'tech', name:'دائرة المهندسين', members:17, points:910 },
    { id:'g4', faction:'tech', name:'حارسو الشبكة', members:11, points:610 },
    { id:'g5', faction:'blood', name:'محفل الدم', members:13, points:870 },
    { id:'g6', faction:'blood', name:'همس الكاتدرائية', members:8, points:470 },
  ],
  giftCodes: { NIGHTFALL: { gold:500, shards:20 }, MOON: { gold:300, shards:15 } },
  factionSkills: {
    shadow: { name:'ضربة الاغتيال', desc:'ضربة افتتاحية مدمّرة بقوة هجومك ×3. تُشحن بالعقود (15+) والغارات (20+) وضربات الزعيم (10+).' },
    tech: { name:'تفجير النيون', desc:'انفجار تقني مبهر يمنح +50 ذهب إضافي عند الفوز التالي.' },
    blood: { name:'نزيف الدم القرمزي', desc:'لعنة دم تضعف الخصم وتمنح +50 ذهب إضافي عند الفوز التالي.' },
    void: { name:'قبضة العدم', desc:'قبضة من الفراغ تبتلع الخصم وتمنح +50 ذهب إضافي عند الفوز التالي.' },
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
        { key:'pvp5', desc:'اربح 5 مباريات PvP حقيقية' },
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
    { id:'first-pvp', name:'أول فوز حقيقي', desc:'اربح أول مباراة PvP حقيقية', reward:{ gold:200, shards:5 } },
    { id:'first-guild', name:'أول نقابة', desc:'انضم إلى نقابة لأول مرة', reward:{ gold:150, shards:0 } },
    { id:'war-1000', name:'محارب الفصيل', desc:'اجمع 1000 نقطة حرب', reward:{ gold:400, shards:0 } },
    { id:'companion', name:'صديق وفي', desc:'امتلك مرافقاً', reward:{ gold:150, shards:0 } },
    { id:'premium-weapon', name:'سيد الشظايا', desc:'امتلك سلاحاً مميزاً من الشحن (شظايا)', reward:{ gold:300, shards:5 } },
  ],
  weeklyQuests: [
    { id:'wq1', name:'أسبوع العقود: أكمل 10 عقود', target:10, reward:{ gold:600, shards:0 } },
    { id:'wq2', name:'رعب الفصائل: اربح 5 غارات', target:5, reward:{ gold:500, shards:5 } },
    { id:'wq3', name:'خزينة ممتلئة: اكسب 3000 ذهب', target:3000, reward:{ gold:0, shards:8 } },
    { id:'wq4', name:'مطارد الزعيم: اضرب الزعيم الأسبوعي 5 مرات', target:5, reward:{ gold:400, shards:0 } },
  ],
  dailyQuests: [
    { id:'q1', name:'منفّذ اليوم: أكمل عقدين', target:2, reward:{ gold:120, shards:0 } },
    { id:'q2', name:'دم في الشوارع: اربح غارة واحدة', target:1, reward:{ gold:150, shards:0 } },
    { id:'q3', name:'عرق التدريب: درّب 3 مرات', target:3, reward:{ gold:100, shards:0 } },
    { id:'q4', name:'حصاد الليل: اكسب 400 ذهب', target:400, reward:{ gold:0, shards:2 } },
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
      { id:'gold', name:'مظهر المحارب الذهبي', price:150, img:'skin-gold-warrior' },
      { id:'ninja', name:'مظهر نينجا الظل', price:150, img:'skin-shadow-ninja' },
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
    { name:'المنقذ', desc:'أنقذ المدينة في ليلة البدر', check:'first-win' },
    { name:'أول فوز', desc:'اربح أول مباراة', check:'first-win' },
    { name:'محارب المستوى 5', desc:'وصول إلى المستوى 5', check:'level-5' },
    { name:'بطل المستوى 10', desc:'وصول إلى المستوى 10', check:'level-10' },
    { name:'صياد العقود', desc:'أكمل 10 عقود', check:'contracts-10' },
    { name:'أول غارة', desc:'اربح أول غارة', check:'first-raid' },
    { name:'أول فوز حقيقي', desc:'اربح أول مباراة PvP حقيقية', check:'first-pvp' },
    { name:'أول نقابة', desc:'انضم إلى نقابة لأول مرة', check:'first-guild' },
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
  ],
  allItems: function(){
    return [].concat(this.weapons, this.armors, this.relics, this.gadgets, this.crafted);
  },
  findItem: function(id){
    return this.allItems().find(function(x){ return x.id===id; }) || null;
  },
};
