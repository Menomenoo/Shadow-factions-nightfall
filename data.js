/* Shadow Factions: Nightfall — static catalog data (v19 parity, simplified)
   No secrets here. Prices are the proposed EGP starting prices from the
   draft terms (simulated top-up only — no real money moves in this build). */
window.NIGHTFALL_DATA = {
  factions: [
    { id:'shadow', name:'صيادو الظلال', bonus:'+15% هجوم / فرصة حرجة', desc:'صيادون يضربون من الظلام.', emoji:'🌑' },
    { id:'tech', name:'حرّاس التقنية', bonus:'+15% ذهب / مخبأ', desc:'مهندسو المدينة وحماة أسرارها.', emoji:'🤖' },
    { id:'blood', name:'سحرة الدم', bonus:'+15% طاقة / مهارة', desc:'سحرة يحوّلون الدم إلى قوة.', emoji:'🩸' },
    { id:'void', name:'أسياد العدم', bonus:'فصيل سري — يُفتح بشروط خفية', desc:'الفصيل الرابع السري. لا يظهر إلا لمن يستحقه.', emoji:'🕳️', secret:true },
  ],
  avatars: [
    { id:'av1', name:'صياد الظلال', emoji:'🌑' }, { id:'av2', name:'حارسة التقنية', emoji:'🤖' },
    { id:'av3', name:'ساحرة الدم', emoji:'🧙‍♀️' }, { id:'av4', name:'سيد العدم', emoji:'🕳️' },
    { id:'av5', name:'ملكة الليل', emoji:'👑' }, { id:'av6', name:'محارب النيون', emoji:'⚡' },
    { id:'av7', name:'سيد الدم', emoji:'🩸' }, { id:'av8', name:'عميلة الشبح', emoji:'🥷' },
  ],
  weapons: [
    { id:'w1', name:'سيف الظل', power:12, price:300, kind:'gold' },
    { id:'w2', name:'خنجر الليل', power:15, price:520, kind:'gold' },
    { id:'w3', name:'بندقية النيون', power:20, price:900, kind:'gold' },
    { id:'w4', name:'فأس الدم', power:24, price:1400, kind:'gold' },
    { id:'w5', name:'رمح العدم', power:28, price:2200, kind:'gold' },
    { id:'w6', name:'سيف بطل حرب النقابات', power:36, price:0, kind:'exclusive' },
    { id:'p1', name:'نصل الفجر الأسطوري', power:34, price:300, kind:'shard' },
    { id:'p2', name:'قوس القمر الدامي', power:35, price:450, kind:'shard' },
    { id:'p3', name:'مطرقة الفراغ', power:36, price:600, kind:'shard' },
    { id:'p4', name:'سيف ملك المدينة', power:36, price:800, kind:'shard' },
  ],
  armors: [
    { id:'a1', name:'درع الظل الخفيف', power:8, price:250 },
    { id:'a2', name:'درع التقنية', power:12, price:600 },
    { id:'a3', name:'عباءة الدم', power:16, price:1100 },
    { id:'a4', name:'درع العدم', power:20, price:1800 },
    { id:'a5', name:'درع ملك الليل', power:24, price:2600 },
  ],
  companions: [
    { id:'c1', name:'قط الظلال', bonus:'+10% ذهب', price:400, kind:'gold', emoji:'🐈‍⬛' },
    { id:'c2', name:'غراب الليل', bonus:'+10% خبرة', price:600, kind:'gold', emoji:'🐦‍⬛' },
    { id:'c3', name:'ذئب الظل', bonus:'+8 هجوم', price:900, kind:'gold', emoji:'🐺' },
    { id:'c4', name:'درون الحارس التقني', bonus:'+8 دفاع', price:1200, kind:'gold', emoji:'🛸' },
    { id:'c5', name:'عفريت الدم', bonus:'+12% فرصة حرجة', price:150, kind:'shard', emoji:'👹' },
    { id:'c6', name:'تنين الليل الصغير', bonus:'+5 طاقة قصوى', price:300, kind:'shard', emoji:'🐉' },
  ],
  shardPacks: [
    { id:'s50', shards:50, egp:30 }, { id:'s120', shards:120, egp:60 },
    { id:'s300', shards:300, egp:140 }, { id:'s650', shards:650, egp:280 },
    { id:'s1500', shards:1500, egp:600, best:true },
  ],
  districts: [
    { id:'d1', name:'وسط المدينة', bonus:'+5% ذهب العقود' },
    { id:'d2', name:'الحي القديم', bonus:'+5% خبرة' },
    { id:'d3', name:'الميناء', bonus:'+10% غنائم' },
    { id:'d4', name:'المنطقة الصناعية', bonus:'+5% نقاط حرب' },
    { id:'d5', name:'أبراج النيون', bonus:'+25% نقاط حرب الغارات' },
  ],
  giftCodes: { NIGHTFALL: { gold:500, shards:20 }, MOON: { gold:300, shards:15 } },
  dailyQuests: [
    { id:'q1', name:'أكمل 3 عقود', target:3, reward:{ gold:200, shards:5 } },
    { id:'q2', name:'اربح معركتين في الساحة', target:2, reward:{ gold:150, shards:5 } },
    { id:'q3', name:'درّب إحصائية واحدة', target:1, reward:{ gold:100, shards:3 } },
  ],
};
