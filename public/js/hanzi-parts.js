'use strict';
/* ================================================================
   HANZI_PARTS — structural decomposition for the Complete-the-
   Character game. For each character: [n, givenPart, writePart]
   where n = how many strokes the FIRST component takes (standard
   stroke order writes components in sequence, so slicing the
   HanziWriter stroke array at n splits at the REAL component
   boundary — 好 = 女(3) + 子, not an arbitrary half).
   Only characters with a clean, unambiguous split are listed;
   everything else falls back to a half-split.
   For 辶 characters the inner part is written FIRST, 辶 LAST.
   ================================================================ */
window.HANZI_PARTS={
/* ---- 女 left (3 strokes) ---- */
'好':[3,'女 woman','子 child'],'妈':[3,'女 woman','马 horse'],'她':[3,'女 woman','也'],
'姐':[3,'女 woman','且'],'妹':[3,'女 woman','未'],'姓':[3,'女 woman','生'],'奶':[3,'女 woman','乃'],
/* ---- 亻 left (2 strokes) ---- */
'你':[2,'亻 person','尔'],'他':[2,'亻 person','也'],'们':[2,'亻 person','门 door'],
'住':[2,'亻 person','主'],'什':[2,'亻 person','十 ten'],'作':[2,'亻 person','乍'],
'件':[2,'亻 person','牛 cow'],'做':[2,'亻 person','故'],'停':[2,'亻 person','亭'],
'体':[2,'亻 person','本'],'但':[2,'亻 person','旦'],'位':[2,'亻 person','立'],
'低':[2,'亻 person','氐'],'像':[2,'亻 person','象'],'信':[2,'亻 person','言'],
'便':[2,'亻 person','更'],'休':[2,'亻 person','木 tree'],
/* ---- 口 left (3 strokes) ---- */
'吃':[3,'口 mouth','乞'],'叫':[3,'口 mouth','丩'],'吗':[3,'口 mouth','马 horse'],
'呢':[3,'口 mouth','尼'],'喝':[3,'口 mouth','曷'],'哪':[3,'口 mouth','那'],
'听':[3,'口 mouth','斤'],'唱':[3,'口 mouth','昌'],'吧':[3,'口 mouth','巴'],
'味':[3,'口 mouth','未'],'咖':[3,'口 mouth','加'],'啡':[3,'口 mouth','非'],
/* ---- 氵 left (3 strokes) ---- */
'汉':[3,'氵 water','又'],'没':[3,'氵 water','殳'],'洗':[3,'氵 water','先'],
'汽':[3,'氵 water','气 air'],'海':[3,'氵 water','每'],'酒':[3,'氵 water','酉'],
'游':[3,'氵 water','the rest'],'泳':[3,'氵 water','永'],'漂':[3,'氵 water','票'],
/* ---- 讠 left (2 strokes) ---- */
'说':[2,'讠 speech','兑'],'话':[2,'讠 speech','舌 tongue'],'请':[2,'讠 speech','青'],
'谢':[2,'讠 speech','射'],'语':[2,'讠 speech','吾'],'词':[2,'讠 speech','司'],
'课':[2,'讠 speech','果 fruit'],'谁':[2,'讠 speech','隹'],'读':[2,'讠 speech','卖'],
'认':[2,'讠 speech','人 person'],'识':[2,'讠 speech','只'],'让':[2,'讠 speech','上'],
'试':[2,'讠 speech','式'],'诉':[2,'讠 speech','斥'],
/* ---- 扌 left (3 strokes) ---- */
'打':[3,'扌 hand','丁'],'找':[3,'扌 hand','戈'],'把':[3,'扌 hand','巴'],
'推':[3,'扌 hand','隹'],'接':[3,'扌 hand','妾'],'换':[3,'扌 hand','奂'],
/* ---- 彳 left (3 strokes) ---- */
'很':[3,'彳 step','艮'],'往':[3,'彳 step','主'],'得':[3,'彳 step','the rest'],
/* ---- 饣 left (3 strokes) ---- */
'饭':[3,'饣 food','反'],'饺':[3,'饣 food','交'],'馆':[3,'饣 food','官'],'饿':[3,'饣 food','我 I'],
/* ---- 纟 left (3 strokes) ---- */
'红':[3,'纟 silk','工 work'],'给':[3,'纟 silk','合'],'绍':[3,'纟 silk','召'],'级':[3,'纟 silk','及'],
/* ---- 钅 left (5 strokes) ---- */
'钱':[5,'钅 metal','戋'],
/* ---- 日 left/top (4 strokes) ---- */
'时':[4,'日 sun','寸'],'明':[4,'日 sun','月 moon'],'晚':[4,'日 sun','免'],
'昨':[4,'日 sun','乍'],'晴':[4,'日 sun','青'],'早':[4,'日 sun','十 ten'],
'星':[4,'日 sun','生'],'是':[4,'日 sun','the rest'],
/* ---- 忄 left (3 strokes) ---- */
'快':[3,'忄 heart','夬'],'忙':[3,'忄 heart','亡'],'慢':[3,'忄 heart','曼'],'情':[3,'忄 heart','青'],'懂':[3,'忄 heart','董'],
/* ---- 土 left (3 strokes) ---- */
'地':[3,'土 earth','也'],'块':[3,'土 earth','夬'],'城':[3,'土 earth','成'],
/* ---- 木 left (4 strokes) ---- */
'校':[4,'木 tree','交'],'机':[4,'木 tree','几'],'杯':[4,'木 tree','不'],
'椅':[4,'木 tree','奇'],'树':[4,'木 tree','对'],'桥':[4,'木 tree','乔'],
/* ---- 王 left (4 strokes) ---- */
'玩':[4,'王 king','元'],'现':[4,'王 king','见'],'球':[4,'王 king','求'],'理':[4,'王 king','里'],
/* ---- 目 left (5 strokes) ---- */
'眼':[5,'目 eye','艮'],'睛':[5,'目 eye','青'],'睡':[5,'目 eye','垂'],
/* ---- 矢 / 禾 / 月 / 又 / 夕 left ---- */
'知':[5,'矢 arrow','口 mouth'],'短':[5,'矢 arrow','豆'],
'和':[5,'禾 grain','口 mouth'],'秋':[5,'禾 grain','火 fire'],'种':[5,'禾 grain','中 middle'],
'朋':[4,'月 moon','月 moon'],'服':[4,'月 moon','the rest'],
'对':[2,'又','寸'],'双':[2,'又','又'],'欢':[2,'又','欠'],'鸡':[2,'又','鸟 bird'],
'外':[3,'夕 evening','卜'],
/* ---- ⻊ left (7 strokes) ---- */
'跑':[7,'⻊ foot','包'],'跳':[7,'⻊ foot','兆'],'路':[7,'⻊ foot','各'],'踢':[7,'⻊ foot','易'],
/* ---- 冫 left (2 strokes) ---- */
'冷':[2,'冫 ice','令'],'次':[2,'冫 ice','欠'],'准':[2,'冫 ice','隹'],
/* ---- 阝 left (2 strokes) ---- */
'阳':[2,'阝 hill','日 sun'],'阴':[2,'阝 hill','月 moon'],
/* ---- 刂 right: first component given ---- */
'到':[6,'至','刂 knife'],'别':[5,'另','刂 knife'],'刻':[6,'亥','刂 knife'],
/* ---- top-bottom: 艹 top (3 strokes) ---- */
'茶':[3,'艹 grass','the tree below'],'花':[3,'艹 grass','化'],'药':[3,'艹 grass','约'],
'菜':[3,'艹 grass','采'],'苹':[3,'艹 grass','平'],'草':[3,'艹 grass','早'],
/* ---- 宀 top (3 strokes) ---- */
'字':[3,'宀 roof','子 child'],'家':[3,'宀 roof','豕 pig'],'客':[3,'宀 roof','各'],
'室':[3,'宀 roof','至'],'安':[3,'宀 roof','女 woman'],'完':[3,'宀 roof','元'],'它':[3,'宀 roof','匕'],
/* ---- 心 bottom: top part given ---- */
'想':[9,'相','心 heart'],'意':[9,'音 sound','心 heart'],'息':[6,'自 self','心 heart'],
'忘':[3,'亡','心 heart'],'念':[4,'今 now','心 heart'],'怎':[5,'乍','心 heart'],
'您':[7,'你 you','心 heart'],'思':[5,'田 field','心 heart'],
/* ---- 雨 top (8 strokes) ---- */
'雪':[8,'雨 rain','彐'],'零':[8,'雨 rain','令'],
/* ---- ⺮ top (6 strokes) ---- */
'笑':[6,'⺮ bamboo','夭'],'第':[6,'⺮ bamboo','弟'],'等':[6,'⺮ bamboo','寺'],'筷':[6,'⺮ bamboo','快'],
/* ---- 穴 top (5 strokes) ---- */
'空':[5,'穴 cave','工 work'],'穿':[5,'穴 cave','牙 tooth'],
/* ---- misc top-bottom ---- */
'男':[5,'田 field','力 strength'],'岁':[3,'山 mountain','夕 evening'],
'名':[3,'夕 evening','口 mouth'],'多':[3,'夕 evening','夕 evening'],
'分':[2,'八 eight','刀 knife'],'公':[2,'八 eight','厶'],
'只':[3,'口 mouth','八 eight'],'兄':[3,'口 mouth','儿'],'员':[3,'口 mouth','贝 shell'],
'会':[2,'人 person','云 cloud'],'全':[2,'人 person','王 king'],
'爸':[4,'父 father','巴'],'房':[4,'户 door','方'],
'帮':[6,'邦','巾 cloth'],'常':[8,'尚','巾 cloth'],
'桌':[6,'the top','木 tree'],'累':[5,'田 field','糸 silk'],
/* ---- 辶 characters: inner part FIRST, 辶(3) written LAST ---- */
'这':[4,'文','辶 walk'],'远':[4,'元','辶 walk'],'近':[4,'斤','辶 walk'],
'进':[4,'井 well','辶 walk'],'过':[3,'寸','辶 walk'],'还':[4,'不','辶 walk'],
'边':[2,'力 strength','辶 walk'],'道':[9,'首 head','辶 walk'],'送':[6,'关','辶 walk'],
'运':[4,'云 cloud','辶 walk'],'迎':[4,'卬','辶 walk']
};
