/* ============================================================
   JiaYou — Culture (文化) content
   A "Cultural Passport" experience: chapters → immersive story
   topics → hands-on moments → talk about it with the AI tutor.
   Each completed topic stamps a red seal (印章) in the passport.
   ============================================================ */

// Premium thin-line + filled SVG icons drawn in the JiaYou style (no emojis).
window.CICONS = {
  lantern:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2"/><ellipse cx="12" cy="12" rx="6.5" ry="7"/><path d="M8 5.5h8M8 18.5h8"/><path d="M9.5 5.2c-1 4.5-1 8.6 0 13.6M14.5 5.2c1 4.5 1 8.6 0 13.6"/><path d="M12 19v2"/><path d="M10.5 21h3"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13A8 8 0 0 1 11 4a8 8 0 1 0 9 9z"/><circle cx="9" cy="8" r="1"/></svg>',
  boat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M4 14l1.5 4.5a2 2 0 0 0 1.9 1.3h9.2a2 2 0 0 0 1.9-1.3L20 14"/><path d="M12 4v6M12 4l3 2-3 1"/></svg>',
  firework:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
  dumpling:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14c0-3 4-5 9-5s9 2 9 5c0 1-1 1.5-2 1.5H5C4 15.5 3 15 3 14z"/><path d="M5 14.5c1 2 2.5 3 7 3s6-1 7-3"/><path d="M7 12l1 2M10 11l1 2.5M14 11l-1 2.5M17 12l-1 2"/></svg>',
  hotpot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16l-1.2 6.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z"/><path d="M2.5 11h19"/><path d="M9 7c.8-.7.8-1.5 0-2.2M12 7c.8-.7.8-1.5 0-2.2M15 7c.8-.7.8-1.5 0-2.2"/></svg>',
  tea:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h11v4a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5z"/><path d="M16 10h2.5a2 2 0 0 1 0 4H16"/><path d="M8 5.5c.7-.6.7-1.3 0-1.9M11 5.5c.7-.6.7-1.3 0-1.9"/><path d="M4 21h13"/></svg>',
  envelope:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><circle cx="12" cy="9.5" r="2.4"/><path d="M12 12v4"/></svg>',
  number:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 7 20M17 4l-2 16M5 9h15M4 15h15"/></svg>',
  zodiac:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a4.5 4.5 0 0 0 0 9 4.5 4.5 0 0 1 0 9"/><circle cx="12" cy="7.5" r="1"/><circle cx="12" cy="16.5" r="1"/></svg>',
  gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 13h16M12 9v11"/><path d="M12 9C10 9 8 8 8 6.2 8 5 9 4.5 10 5c1.2.6 2 4 2 4s.8-3.4 2-4c1-.5 2 0 2 1.2C18 8 16 9 12 9z"/></svg>',
  brush:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4l4 4-9 9-4 1 1-4z"/><path d="M14 6l4 4"/><path d="M6 18c-1 1-2 1.5-3 1.5.5-1 1-2 1.5-3"/></svg>',
  seal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="8.5" y="8.5" width="7" height="7" rx="1"/></svg>',
  spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5c0 4.1-4 7.5-9 7.5-1 0-2-.13-2.9-.38L4 20l1.1-3.3C3.8 15.4 3 13.5 3 11.5 3 7.4 7 4 12 4s9 3.4 9 7.5z"/></svg>',
  rabbit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 13a3 3 0 0 1 6 0v2a3 3 0 0 1-3 3 3 3 0 0 1-3-3z"/><path d="M9.5 11C8 8 8 4.5 9.5 4.5S11 7 11 10M14.5 11C16 8 16 4.5 14.5 4.5S13 7 13 10"/><circle cx="10.5" cy="14.5" r=".6" fill="currentColor"/><circle cx="13.5" cy="14.5" r=".6" fill="currentColor"/></svg>'
};

// Chapters — five "worlds" of Chinese culture.
window.CULTURE_CHAPTERS = [
  { id:'festivals', zh:'节日', py:'Jiérì', en:'Festivals',   icon:'lantern',  blurb:'The year in celebration — lanterns, moon cakes, dragon boats.' },
  { id:'food',      zh:'美食', py:'Měishí', en:'Food & Table', icon:'hotpot',  blurb:'What people eat, and the warm rituals around the table.' },
  { id:'customs',   zh:'习俗', py:'Xísú',  en:'Customs',      icon:'envelope', blurb:'Red envelopes, lucky numbers, the zodiac you were born under.' },
  { id:'hanzi',     zh:'汉字', py:'Hànzì', en:'Character Tales', icon:'brush', blurb:'The little pictures and stories hiding inside characters.' },
  { id:'modern',    zh:'潮语', py:'Cháoyǔ', en:'Modern Life',  icon:'spark',  blurb:'Slang, internet culture and the words young China actually uses.' }
];

// Topics. Each is an immersive mini-experience.
//  hands: {type, ...} — interactive moment.  ai: a conversation brief for the tutor.
window.CULTURE_TOPICS = [
  /* ---------- FESTIVALS ---------- */
  { id:'chunjie', ch:'festivals', icon:'firework', seal:'春', zh:'春节', py:'Chūnjié', en:'Spring Festival',
    hook:'China’s biggest holiday — the Lunar New Year, a tide of red, family and fireworks.',
    story:[
      'Spring Festival (春节) is the most important holiday in China — the start of the lunar new year. Hundreds of millions of people travel home in the largest annual human migration on Earth, the 春运 (chūnyùn).',
      'Homes turn red: paper couplets (春联) frame the doorway, the character 福 (fú, “fortune”) is pasted up — often upside-down, because “upside-down” (倒 dào) sounds like “arrives” (到 dào), so fortune *arrives*.',
      'On New Year’s Eve, families share a reunion dinner (年夜饭), set off fireworks to scare off the mythical beast 年 (Nián), and stay up late. Elders give children red envelopes of lucky money.'
    ],
    phrases:[ {z:'新年快乐',p:'Xīnnián kuàilè',e:'Happy New Year'},
              {z:'恭喜发财',p:'Gōngxǐ fācái',e:'Wishing you wealth & prosperity'},
              {z:'春节',p:'Chūnjié',e:'Spring Festival'},
              {z:'红包',p:'hóngbāo',e:'red envelope'} ],
    facts:[ 'The date moves each year — between Jan 21 and Feb 20 — set by the lunar calendar.',
            'Red and loud noise both come from the legend of 年, a beast said to fear them.',
            'The festival officially runs 15 days, ending with the Lantern Festival.' ],
    hands:{ type:'fu' },
    ai:'The learner is exploring SPRING FESTIVAL (春节). Greet them warmly with 新年快乐, then have a simple HSK-1 chat: ask if they like festivals, teach 恭喜发财 and 红包, and pretend to give them a red envelope. Keep it joyful.' },

  { id:'zhongqiu', ch:'festivals', icon:'moon', seal:'月', zh:'中秋节', py:'Zhōngqiūjié', en:'Mid-Autumn Festival',
    hook:'The night the moon is fullest — families gather, gaze up, and share moon cakes.',
    story:[
      'Mid-Autumn Festival (中秋节) falls on the 15th day of the 8th lunar month, when the moon is at its roundest and brightest. The round moon is a symbol of reunion (团圆 tuányuán).',
      'Families gather outdoors to admire the moon and eat 月饼 (yuèbǐng), dense round cakes filled with lotus-seed paste or salted egg yolk — the yolk standing in for the full moon.',
      'The festival carries the legend of 嫦娥 (Cháng’é), the moon goddess who drank an elixir and floated to the moon, where she lives to this day with a jade rabbit.'
    ],
    phrases:[ {z:'中秋节快乐',p:'Zhōngqiūjié kuàilè',e:'Happy Mid-Autumn'},
              {z:'月饼',p:'yuèbǐng',e:'moon cake'},
              {z:'月亮',p:'yuèliang',e:'the moon'},
              {z:'团圆',p:'tuányuán',e:'family reunion'} ],
    facts:[ 'Moon cakes are traditionally shared by cutting one into equal wedges — one per person.',
            'In 1300s legend, secret messages hidden in moon cakes helped spark a rebellion.',
            'You “appreciate the moon” — 赏月 shǎngyuè — a verb just for moon-gazing.' ],
    hands:{ type:'quiz', q:'The round moon cake and the full moon both symbolise…', opts:['Reunion 团圆','Wealth 发财','Speed 快'], a:0,
            ok:'对! The roundness means togetherness — the whole family complete.' },
    ai:'The learner is exploring MID-AUTUMN FESTIVAL (中秋节). Greet with 中秋节快乐, talk simply about 月亮 (the moon) and 月饼 (moon cakes), ask if they have seen a full moon, and mention 团圆 (reunion). HSK 1 only.' },

  { id:'duanwu', ch:'festivals', icon:'boat', seal:'舟', zh:'端午节', py:'Duānwǔjié', en:'Dragon Boat Festival',
    hook:'Drums, racing dragon boats and sticky rice dumplings wrapped in leaves.',
    story:[
      'The Dragon Boat Festival (端午节) honours 屈原 (Qū Yuán), a beloved poet-minister who drowned himself in a river in protest. Villagers raced out in boats to save him and threw rice into the water so the fish would eat that instead of his body.',
      'Today, teams race long, drum-driven 龙舟 (lóngzhōu, dragon boats), and people eat 粽子 (zòngzi) — sticky rice wrapped in bamboo leaves into a pyramid, tied with string.',
      'Families also hang fragrant herbs and drink realgar wine, traditions believed to drive away illness in the summer heat.'
    ],
    phrases:[ {z:'端午节',p:'Duānwǔjié',e:'Dragon Boat Festival'},
              {z:'粽子',p:'zòngzi',e:'sticky-rice dumpling'},
              {z:'龙舟',p:'lóngzhōu',e:'dragon boat'},
              {z:'吃',p:'chī',e:'to eat'} ],
    facts:[ 'It lands on the 5th day of the 5th lunar month — “double five”.',
            'Zòngzi come sweet (red bean) in the north, savoury (pork) in the south — a friendly rivalry.',
            'Dragon-boat racing is now an international sport with world championships.' ],
    hands:{ type:'quiz', q:'Why do people eat 粽子 at this festival?', opts:['To honour the poet Qu Yuan','To celebrate the moon','To welcome spring'], a:0,
            ok:'对! The rice once thrown to the river to protect Qu Yuan became 粽子.' },
    ai:'The learner is exploring DRAGON BOAT FESTIVAL (端午节). Keep it HSK 1: teach 粽子 (zòngzi) and 吃 (eat), ask 你喜欢吃什么? and chat simply about food and boats (龙舟).' },

  /* ---------- FOOD ---------- */
  { id:'jiaozi', ch:'food', icon:'dumpling', seal:'饺', zh:'饺子', py:'Jiǎozi', en:'Dumplings',
    hook:'Folded by hand, eaten at New Year — shaped like ancient gold ingots for luck.',
    story:[
      'Dumplings (饺子) are made by wrapping minced filling in a thin round of dough and pleating it shut. Their crescent shape echoes 元宝 (yuánbǎo), old gold ingots — so eating them at New Year invites wealth.',
      'Making jiǎozi is a group activity: the whole family sits together to wrap them, talking and laughing. Sometimes a clean coin is hidden inside one dumpling — whoever bites it gets a lucky year.',
      'They’re boiled, steamed, or pan-fried as 锅贴 (guōtiē, potstickers), and dipped in vinegar with a little chilli or garlic.'
    ],
    phrases:[ {z:'饺子',p:'jiǎozi',e:'dumplings'},
              {z:'好吃',p:'hǎochī',e:'delicious'},
              {z:'我想吃饺子',p:'Wǒ xiǎng chī jiǎozi',e:'I want to eat dumplings'},
              {z:'米饭',p:'mǐfàn',e:'rice'} ],
    facts:[ 'Northern China eats dumplings the way southern China eats rice — a daily staple.',
            'On New Year’s Eve families eat them at midnight — the dumpling shape marks the turn of the year.',
            'The word 饺 sounds like 交 (jiāo, “to meet/exchange”) — the meeting of old and new year.' ],
    hands:{ type:'quiz', q:'A dumpling’s crescent shape is modelled on…', opts:['A gold ingot 元宝','The moon','A boat'], a:0,
            ok:'对! That’s why eating them is thought to bring wealth.' },
    ai:'The learner is exploring DUMPLINGS (饺子). Be a friendly tutor: teach 好吃 (delicious) and 我想吃 (I want to eat), ask 你喜欢吃饺子吗?, and chat about food simply. HSK 1.' },

  { id:'huoguo', ch:'food', icon:'hotpot', seal:'锅', zh:'火锅', py:'Huǒguō', en:'Hotpot',
    hook:'A bubbling pot in the middle of the table — everyone cooks, dips and shares.',
    story:[
      'Hotpot (火锅, literally “fire pot”) is a simmering pot of broth set in the centre of the table. Diners cook thin slices of meat, vegetables and tofu in it themselves, then dip them in a personal sauce.',
      'It is the ultimate social meal — slow, loud and shared. Sichuan hotpot is famously fiery with 麻辣 (málà) numbing-spicy broth; many pots are split yin-yang so the timid get a mild side.',
      'You mix your own dip from sesame paste, garlic, chilli oil, spring onion and coriander — everyone’s bowl is different.'
    ],
    phrases:[ {z:'火锅',p:'huǒguō',e:'hotpot'},
              {z:'辣',p:'là',e:'spicy'},
              {z:'我要这个',p:'Wǒ yào zhège',e:'I want this one'},
              {z:'好吃',p:'hǎochī',e:'tasty'} ],
    facts:[ 'The yin-yang “mandarin duck” pot (鸳鸯锅) holds spicy and mild broth side by side.',
            'Chongqing and Chengdu argue endlessly over who makes the real Sichuan hotpot.',
            'There are restaurants for solo hotpot — each seat gets its own little pot.' ],
    hands:{ type:'quiz', q:'What does 麻辣 (málà) describe?', opts:['Numbing-and-spicy','Sweet-and-sour','Cold'], a:0,
            ok:'对! 麻 is the tingling numbness of Sichuan pepper, 辣 is chilli heat.' },
    ai:'The learner is exploring HOTPOT (火锅). Teach 辣 (spicy) and 我要 (I want), ask 你喜欢辣吗?, and role-play ordering at a hotpot table. HSK 1.' },

  { id:'cha', ch:'food', icon:'tea', seal:'茶', zh:'茶', py:'Chá', en:'Tea Culture',
    hook:'More than a drink — a gesture of respect, hospitality and quiet ceremony.',
    story:[
      'Tea (茶) has been part of Chinese life for thousands of years. Pouring tea for someone is an act of respect — younger people pour for elders, hosts for guests, and the cup is filled only about seven-tenths full (the rest is “friendship”).',
      'When someone pours you tea, you can thank them silently by tapping two fingers on the table — a “finger kowtow” said to date back to an emperor travelling in disguise.',
      'Greens (绿茶), oolong (乌龙), pu-erh (普洱) and jasmine each have their own ritual; the gōngfū (功夫茶) ceremony brews tiny cups with great care.'
    ],
    phrases:[ {z:'茶',p:'chá',e:'tea'},
              {z:'喝茶',p:'hē chá',e:'to drink tea'},
              {z:'谢谢',p:'xièxie',e:'thank you'},
              {z:'请喝茶',p:'Qǐng hē chá',e:'Please, have some tea'} ],
    facts:[ 'Tapping two fingers on the table “thanks” the person pouring without interrupting talk.',
            'Filling a cup too full can signal you want the guest to leave — keep it 70%.',
            'The word 茶 (chá) travelled the world — “chai” and “tea” both come from it.' ],
    hands:{ type:'quiz', q:'How do you silently thank someone for pouring your tea?', opts:['Tap two fingers on the table','Clap once','Stand up'], a:0,
            ok:'对! The two-finger tap is a tiny bow of thanks.' },
    ai:'The learner is exploring TEA CULTURE (茶). Offer them tea: 请喝茶. Teach 喝茶 and 谢谢, ask 你喜欢喝茶吗?, and keep a calm, warm HSK-1 chat.' },

  /* ---------- CUSTOMS ---------- */
  { id:'hongbao', ch:'customs', icon:'envelope', seal:'福', zh:'红包', py:'Hóngbāo', en:'Red Envelopes',
    hook:'Lucky money in a red packet — it’s not the amount, it’s the blessing inside.',
    story:[
      'A 红包 (hóngbāo) is a red envelope of money given at New Year, weddings and birthdays. Red is the colour of luck and joy; the money inside is 压岁钱 (yāsuìqián), “money to suppress the year’s bad spirits”.',
      'Etiquette matters: give crisp new notes, prefer even and “lucky” amounts (anything with 8 is great), and never an amount with a 4. You receive it with both hands and don’t open it in front of the giver.',
      'Today billions of digital hóngbāo fly around on WeChat during the festival — friends “snatch” randomly-split packets in group chats at midnight.'
    ],
    phrases:[ {z:'红包',p:'hóngbāo',e:'red envelope'},
              {z:'谢谢',p:'xièxie',e:'thank you'},
              {z:'恭喜',p:'gōngxǐ',e:'congratulations'},
              {z:'钱',p:'qián',e:'money'} ],
    facts:[ 'Amounts with 8 (发, “wealth”) are lucky; amounts with 4 (死, “death”) are avoided.',
            'You take it with both hands — a sign of respect — and open it later, privately.',
            'WeChat’s digital red packets sent billions on a single New Year’s Eve.' ],
    hands:{ type:'envelope' },
    ai:'The learner is exploring RED ENVELOPES (红包). Pretend to give them a 红包 and say 恭喜! Teach 谢谢 and 红包, explain you receive it with both hands, and chat simply. HSK 1.' },

  { id:'shuzi', ch:'customs', icon:'number', seal:'八', zh:'数字', py:'Shùzì', en:'Lucky Numbers',
    hook:'In China, numbers can sound like words — so some bring luck and some bring dread.',
    story:[
      'Many numbers are lucky or unlucky because they *sound like* other words. 8 (八 bā) sounds like 发 (fā, “to get rich”), so it’s the luckiest of all — phone numbers and licence plates full of 8s sell for a fortune.',
      '4 (四 sì) sounds like 死 (sǐ, “death”), so it’s avoided the way some buildings skip the 13th floor — many lifts have no 4th floor at all.',
      '6 (六 liù) means things go smoothly, and 9 (九 jiǔ) sounds like “long-lasting”, popular for weddings. Even 250 (二百五) is an insult meaning “idiot”!'
    ],
    phrases:[ {z:'八',p:'bā',e:'eight (lucky)'},
              {z:'四',p:'sì',e:'four (avoided)'},
              {z:'六',p:'liù',e:'six (smooth)'},
              {z:'九',p:'jiǔ',e:'nine (lasting)'} ],
    facts:[ 'The 2008 Beijing Olympics opened at 8:08pm on 8/8/08 — maximum luck.',
            'Many Chinese buildings have no 4th, 14th or 24th floor.',
            '“520” (wǔ-èr-líng) sounds like 我爱你 — it’s texted to mean “I love you”.' ],
    hands:{ type:'numbers' },
    ai:'The learner is exploring LUCKY NUMBERS. Teach the numbers 八 (8) and 四 (4), explain 8≈wealth and 4≈death by sound, count 一二三 together, and keep it playful. HSK 1.' },

  { id:'shengxiao', ch:'customs', icon:'zodiac', seal:'生', zh:'生肖', py:'Shēngxiào', en:'Chinese Zodiac',
    hook:'Twelve animals, one per year — which one are you? Find out and meet your sign.',
    story:[
      'The Chinese zodiac (生肖) is a cycle of twelve animals — Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig — one for each year. Your birth-year animal is said to shape your personality and luck.',
      'Legend says the Jade Emperor held a race; the order the animals finished set the cycle. The clever Rat rode the Ox’s head and jumped ahead at the finish to come first.',
      'In your zodiac’s own year (本命年 běnmìngnián, every 12 years) you’re thought to need extra luck — so people wear red underwear and red belts all year for protection.'
    ],
    phrases:[ {z:'生肖',p:'shēngxiào',e:'zodiac animal'},
              {z:'你属什么',p:'Nǐ shǔ shénme?',e:'What’s your zodiac?'},
              {z:'我属龙',p:'Wǒ shǔ lóng',e:'I’m a Dragon'},
              {z:'年',p:'nián',e:'year'} ],
    facts:[ 'The Dragon is the most coveted sign — birth rates measurably rise in Dragon years.',
            'Your own zodiac year (本命年) is considered slightly unlucky — wear red!',
            'There’s no Cat — legend says the Rat tricked it out of the race.' ],
    hands:{ type:'zodiac' },
    ai:'The learner is exploring the ZODIAC (生肖). Ask 你属什么? (what is your sign), teach 我属… and the animal words, tell them your own sign, and chat simply. HSK 1.' },

  /* ---------- HANZI ---------- */
  { id:'hanzi-hao', ch:'hanzi', icon:'brush', seal:'好', zh:'好', py:'Hǎo', en:'好 — woman + child',
    hook:'The character for “good” is a woman beside her child. A whole idea in two pieces.',
    story:[
      'Chinese characters are built from smaller parts. 好 (hǎo, “good”) is made of 女 (nǚ, “woman”) on the left and 子 (zǐ, “child”) on the right — a mother with her child, an image of what’s “good”.',
      'Once you see the parts, characters stop being random strokes. 女 appears in many words about people and family; 子 appears as a “child/seed” component everywhere.',
      'This is the secret to reading Chinese: learn the radicals (the building blocks), and new characters become combinations you can half-guess.'
    ],
    phrases:[ {z:'好',p:'hǎo',e:'good'},
              {z:'你好',p:'nǐ hǎo',e:'hello (lit. you-good)'},
              {z:'女',p:'nǚ',e:'woman'},
              {z:'子',p:'zǐ',e:'child'} ],
    facts:[ '女 + 子 = 好. Two simple pictures combine into a new meaning.',
            'Radicals also hint at meaning: characters with 氵 relate to water, with 木 to wood/trees.',
            'There are ~214 traditional radicals — learn the common 50 and reading gets far easier.' ],
    hands:{ type:'quiz', q:'好 (“good”) is made of which two parts?', opts:['女 woman + 子 child','日 sun + 月 moon','人 person + 木 tree'], a:0,
            ok:'对! A woman with her child — the picture of “good”.' },
    ai:'The learner is exploring the character 好. Teach 你好 and 好, point out 女+子, ask them to say 你好, and praise warmly. HSK 1.' },

  { id:'hanzi-jia', ch:'hanzi', icon:'brush', seal:'家', zh:'家', py:'Jiā', en:'家 — a pig under a roof',
    hook:'“Home” is a pig sheltered under a roof — wealth and warmth, the old way.',
    story:[
      '家 (jiā, “home/family”) is 宀 (a roof) over 豕 (shǐ, a pig). In ancient farming China, a household that kept a pig under its roof was secure and fed — so a pig indoors came to mean “home”.',
      'The roof radical 宀 (the “house” lid) tops many home-related characters: 室 (room), 安 (peace — a woman safe under a roof), 字 (character — a child under a roof, born and named).',
      'Characters remember how people once lived. Reading them is a little time-travel into ancient daily life.'
    ],
    phrases:[ {z:'家',p:'jiā',e:'home / family'},
              {z:'我家',p:'wǒ jiā',e:'my home'},
              {z:'回家',p:'huí jiā',e:'go home'},
              {z:'人',p:'rén',e:'person'} ],
    facts:[ '宀 (roof) + 豕 (pig) = 家. A sheltered pig meant a settled home.',
            '安 (peace) is 女 (woman) under 宀 (roof) — safe at home.',
            'Recognising 宀 instantly tells you a character is probably about home or buildings.' ],
    hands:{ type:'quiz', q:'家 (“home”) pictures what under a roof?', opts:['A pig 豕','A fire 火','A boat 舟'], a:0,
            ok:'对! A pig under the roof — security and food, an ancient home.' },
    ai:'The learner is exploring the character 家. Teach 家 and 回家 (go home), ask 你家有几个人? simply, explain roof+pig, and chat warmly. HSK 1.' },

  /* ---------- MODERN ---------- */
  { id:'jiayou', ch:'modern', icon:'spark', seal:'油', zh:'加油', py:'Jiāyóu', en:'加油 — “Add oil!”',
    hook:'The name of this app! It literally means “add fuel” — the all-purpose “you’ve got this”.',
    story:[
      '加油 (jiāyóu) literally means “add oil/fuel” — like stepping on the gas. It’s shouted at sports games, whispered before exams, and texted to a friend going through a hard time. The closest English is “Come on! / You can do it! / Keep going!”',
      'It’s warm, everyday and endlessly useful — cheer a team (中国队加油!), encourage a friend (加油!), or steel yourself. That spirit of pushing on is exactly why this app is called JiaYou.',
      'In 2018 “add oil” was even added to the Oxford English Dictionary as an English phrase, borrowed straight from Chinese.'
    ],
    phrases:[ {z:'加油',p:'jiāyóu',e:'you can do it! / keep going!'},
              {z:'你可以的',p:'Nǐ kěyǐ de',e:'You can do it'},
              {z:'谢谢',p:'xièxie',e:'thank you'},
              {z:'好',p:'hǎo',e:'ok / good'} ],
    facts:[ '“Add oil” entered the Oxford English Dictionary in 2018.',
            'At sports events crowds chant 加油 in rhythm, clapping along.',
            'It works for any push — exams, the gym, recovery, a tough day.' ],
    hands:{ type:'quiz', q:'When would you say 加油 to a friend?', opts:['To encourage them','To say sorry','To say goodbye'], a:0,
            ok:'对! 加油 is the all-purpose “you’ve got this”.' },
    ai:'The learner is exploring 加油. Cheer them on: 加油! Teach 你可以的 (you can do it), ask what they’re working on, and be an encouraging coach. HSK 1.' },

  { id:'liuliuliu', ch:'modern', icon:'spark', seal:'666', zh:'666', py:'Liù-liù-liù', en:'666 — “awesome!”',
    hook:'In China, typing 666 doesn’t mean evil — it means you’re seriously impressed.',
    story:[
      'Online, 666 means “awesome / smooth / skilful”. It comes from 六 (liù, “six”), which sounds like 溜 (liū, “slick, smooth”). So 666 is like spamming “niiice!” when someone pulls off something cool — especially in gaming.',
      'It started in gaming livestreams and exploded across Chinese social media. You’ll see it flood the comments the moment someone does something impressive.',
      'It’s a window into 网络语 (wǎngluòyǔ), Chinese internet slang — a fast, playful layer of the language built on puns and numbers, like 88 (“bye-bye”) and 520 (“I love you”).'
    ],
    phrases:[ {z:'六',p:'liù',e:'six'},
              {z:'厉害',p:'lìhai',e:'awesome / impressive'},
              {z:'好',p:'hǎo',e:'good'},
              {z:'谢谢',p:'xièxie',e:'thanks'} ],
    facts:[ '666 ≈ 溜溜溜 (liū), “smooth/skilful” — high praise, not a curse.',
            '88 = “bye-bye” (bā-bā), and 520 = 我爱你 “I love you”.',
            'Number slang thrives because Chinese has so many same-sounding syllables.' ],
    hands:{ type:'quiz', q:'Someone types 666 at your skills. They mean…', opts:['That was awesome','That was evil','Goodbye'], a:0,
            ok:'对! 666 ≈ “smooth/skilful” — a big compliment.' },
    ai:'The learner is exploring 666 internet slang. Teach 厉害 (awesome) and 好, react playfully, ask what games or hobbies they like, and keep it fun. HSK 1.' }
];
