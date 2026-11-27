/* 蛊真人 · 逆光阴 —— 数据表
 * 依据原作第一卷《魔性不改》设定整理：
 * 资质、九转境界、真元色泽、元石物价、蛊虫名录、章回事件、方源时间线。
 */
window.GUZ = window.GUZ || {};
(function (G) {
	'use strict';

	/* ---------------- 资质 ---------------- */
	G.APTITUDES = {
		'丁': { key: '丁', label: '丁等资质', rate: 0.25, cap: 2, desc: '元海只占空窍两三成，多止步于一转二转。' },
		'丙': { key: '丙', label: '丙等资质', rate: 0.45, cap: 2, desc: '元海占空窍四五成，通常停在二转；极少数可破三转初阶。' },
		'乙': { key: '乙', label: '乙等资质', rate: 0.65, cap: 4, desc: '元海占空窍六七成，可修至三转，甚至四转。' },
		'甲': { key: '甲', label: '甲等资质', rate: 0.85, cap: 5, desc: '元海占空窍八九成，天赋最高，可修至五转。' }
	};

	/* ---------------- 九转境界 ---------------- */
	G.REALMS = [null,
		{ name: '一转', essence: '青铜真元' },
		{ name: '二转', essence: '赤铁真元' },
		{ name: '三转', essence: '白银真元' },
		{ name: '四转', essence: '黄金真元' },
		{ name: '五转', essence: '紫金真元' },
		{ name: '六转', essence: '传说之境' }
	];
	G.STAGES = ['初阶', '中阶', '高阶', '巅峰'];

	/* 修为阈值：index = (realm-1)*4 + stage */
	G.EXP = [0, 30, 70, 130, 220, 320, 440, 580, 760, 960, 1180, 1420];

	/* 真元色泽：一转青铜，二转赤铁四色，三转白银四色 */
	G.essenceColor = function (realm, stage) {
		if (realm === 1) { return ['#7d8f69', '#6f8460', '#627a54', '#557049'][stage]; }
		if (realm === 2) { return ['#c96a5c', '#b5533c', '#8e2f22', '#6b1f16'][stage]; }
		if (realm === 3) { return ['#cfd6da', '#e8eef1', '#f4f8fa', '#ffffff'][stage]; }
		if (realm === 4) { return '#d4af37'; }
		if (realm === 5) { return '#9b59b6'; }
		return '#e74c3c';
	};

	/* ---------------- 蛊虫 ---------------- */
	/* rank: 转数；cost: 每次催动消耗的真元百分比
	 * atk/def/hp: 温养于空窍时的加成；power: 战斗催动时的额外伤害
	 * cult: 修炼加成；crit: 暴击率；lifesteal: 吸血比例
	 * feed: 每日喂养（item 优先，不足时用 stones 替代）
	 */
	G.GUS = {
		yueguang: { name: '月光蛊', rank: 1, kind: '攻', atk: 6, power: 8, cost: 10, price: 12, feed: { item: 'petal', itemCount: 4, stones: 1 }, desc: '弯弯如月的蓝色蛊虫，可催出月刃伤敌。方源重生后炼化的第一只蛊。' },
		baiShi: { name: '白豕蛊', rank: 1, kind: '力', atk: 10, hp: 20, power: 6, cost: 8, price: 22, feed: { stones: 1 }, desc: '以白野猪为形，催动后力可扛猪。' },
		heiShi: { name: '黑豕蛊', rank: 1, kind: '力', atk: 18, hp: 40, power: 10, cost: 10, price: 40, feed: { stones: 2 }, desc: '黑豕之力，比白豕蛊更为蛮横。' },
		yuPi: { name: '玉皮蛊', rank: 1, kind: '防', def: 6, hp: 10, cost: 8, price: 25, feed: { stones: 1 }, desc: '肌肤如玉石般坚韧，是低阶蛊师保命之物。' },
		baiYu: { name: '白玉蛊', rank: 2, kind: '防', def: 14, hp: 30, cost: 10, price: 90, feed: { stones: 4 }, desc: '白玉般的光膜护体，二转蛊师常用的防御蛊。' },
		yueMang: { name: '月芒蛊', rank: 2, kind: '攻', atk: 16, power: 14, cost: 12, price: 85, feed: { item: 'petal', itemCount: 8, stones: 3 }, desc: '月光蛊的进阶，可连发数记月刃。' },
		leiYi: { name: '雷翼蛊', rank: 3, kind: '速', atk: 22, crit: 0.25, cost: 14, price: 520, feed: { stones: 10 }, desc: '雷光化翼，速度极快，然真元消耗亦大。' },
		xueYue: { name: '血月蛊', rank: 3, kind: '攻', atk: 24, lifesteal: 0.3, cost: 14, price: 600, feed: { stones: 12 }, desc: '血月当空，伤敌之余可汲血自补。' },
		xueLu: { name: '血颅蛊', rank: 4, kind: '愈', atk: 10, hp: 120, regen: 8, cost: 16, price: 2200, feed: { stones: 18 }, desc: '血色头颅之形，能缓缓修复蛊师伤躯。' },
		yinLin: { name: '隐鳞蛊', rank: 2, kind: '隐', def: 10, dodge: 0.2, cost: 10, price: 120, feed: { stones: 3 }, desc: '鳞片隐于无形，可避敌锋芒。' },
		qiangQu: { name: '强取蛊', rank: 2, kind: '夺', atk: 12, loot: 0.5, cost: 10, price: 110, feed: { stones: 3 }, desc: '强取豪夺之蛊，战后可多夺财物。' },
		taiDu: { name: '态度蛊', rank: 2, kind: '伪', cost: 6, price: 100, feed: { stones: 2 }, desc: '态度就是心的面具。可掩饰修为与气息。' },
		xiWang: { name: '希望蛊', rank: 0, kind: '开窍', cost: 0, price: 0, feed: { stones: 0 }, desc: '人祖三蛊之外的希望，开窍大典上化作光点投入体内，开辟空窍。' },
		jiuChong: { name: '酒虫', rank: 1, kind: '炼', cult: 6, cost: 6, price: 30, feed: { item: 'wine', itemCount: 1, stones: 3 }, desc: '花酒行者所遗，能精炼真元，是低阶蛊师修炼至宝。' },
		shuiZhao: { name: '水罩蛊', rank: 2, kind: '防', def: 12, hp: 20, cost: 10, price: 95, feed: { stones: 3 }, desc: '化水为罩，卸去来势。' },
		yueYing: { name: '月影蛊', rank: 4, kind: '压', atk: 30, suppress: 0.3, cost: 16, price: 2600, feed: { stones: 20 }, desc: '月下之影，可压制敌手真元运转。' },
		daoChi: { name: '刀翅血蝠蛊', rank: 3, kind: '群', atk: 20, power: 12, cost: 12, price: 480, feed: { stones: 10 }, desc: '刀翅血蝠成群，只需操纵雄蝠便可号令群蝠。' },
		tunJiang: { name: '吞江蟾', rank: 5, kind: '噬', atk: 45, hp: 120, power: 30, cost: 20, price: 9000, feed: { stones: 25 }, desc: '传说中能吞江饮海的巨蟾，五转之蛊。' },
		juChi: { name: '锯齿金蜈', rank: 3, kind: '攻', atk: 28, power: 20, cost: 14, price: 700, feed: { stones: 12 }, desc: '锯齿森然，虫王之属，攻伐凌厉。' },
		xueDi: { name: '血滴子', rank: 4, kind: '攻', atk: 34, power: 26, cost: 16, price: 2400, feed: { stones: 18 }, desc: '血滴离体，取敌首级于百步之外。' },
		chiTie: { name: '赤铁舍利蛊', rank: 2, kind: '修', cult: 12, cost: 10, price: 160, feed: { stones: 4 }, desc: '赤铁舍利，助蛊师凝练真元、冲击境界。' },
		guiJu: { name: '规矩二蛊', rank: 2, kind: '捕', atk: 8, capture: 0.35, cost: 10, price: 300, feed: { stones: 5 }, desc: '人祖以规矩二蛊捕捉天下万蛊，可提高收蛊几率。' },
		chunQiu: { name: '春秋蝉', rank: 6, kind: '本命', atk: 60, hp: 200, cost: 30, price: 0, feed: { stones: 0 }, desc: '六转本命蛊。春秋不出，时间长河唯一条，春秋蝉做舟来渡。' }
	};

	/* ---------------- 物品 ---------------- */
	G.ITEMS = {
		petal: { name: '月兰花瓣', kind: 'material', price: 0.1, desc: '月光蛊的食粮。一块元石可买十片。' },
		wine: { name: '青竹酒', kind: 'material', price: 2, desc: '青竹酒香，一坛值两块元石，酒虫的最爱。' },
		puppet: { name: '草人傀儡', kind: 'material', price: 3, desc: '学堂售卖的练习傀儡，三块元石一具。' },
		purpleGold: { name: '紫金石', kind: 'material', price: 5, desc: '紫金斑驳的矿石，其中或许沉睡着蛊虫。' },
		monkeyWine: { name: '猴儿酒', kind: 'material', price: 8, desc: '猴群采果酿成的奇酒，酒香浓烈。' },
		renShou: { name: '人兽葬生蛊', kind: 'special', price: 600, desc: '古代魔道教主所创的秘蛊，可强行拔升三转，代价是自绝晋升之路。' },
		baiXiang: { name: '白相仙蛇胆', kind: 'material', price: 120, desc: '白相仙蛇之胆，可入药炼蛊。' },
		gu_yueguang: { name: '月光蛊', kind: 'gu', gu: 'yueguang', desc: '尚未炼化的月光蛊，收入空窍后方可催动。' },
		gu_baiShi: { name: '白豕蛊', kind: 'gu', gu: 'baiShi', desc: '尚未炼化的白豕蛊。' },
		gu_heiShi: { name: '黑豕蛊', kind: 'gu', gu: 'heiShi', desc: '尚未炼化的黑豕蛊。' },
		gu_yuPi: { name: '玉皮蛊', kind: 'gu', gu: 'yuPi', desc: '尚未炼化的玉皮蛊。' },
		gu_baiYu: { name: '白玉蛊', kind: 'gu', gu: 'baiYu', desc: '尚未炼化的白玉蛊。' },
		gu_yueMang: { name: '月芒蛊', kind: 'gu', gu: 'yueMang', desc: '尚未炼化的月芒蛊。' },
		gu_leiYi: { name: '雷翼蛊', kind: 'gu', gu: 'leiYi', desc: '尚未炼化的雷翼蛊。' },
		gu_xueYue: { name: '血月蛊', kind: 'gu', gu: 'xueYue', desc: '尚未炼化的血月蛊。' },
		gu_yinLin: { name: '隐鳞蛊', kind: 'gu', gu: 'yinLin', desc: '尚未炼化的隐鳞蛊。' },
		gu_qiangQu: { name: '强取蛊', kind: 'gu', gu: 'qiangQu', desc: '尚未炼化的强取蛊。' },
		gu_taiDu: { name: '态度蛊', kind: 'gu', gu: 'taiDu', desc: '尚未炼化的态度蛊。' },
		gu_jiuChong: { name: '酒虫', kind: 'gu', gu: 'jiuChong', desc: '尚未炼化的酒虫。' },
		gu_shuiZhao: { name: '水罩蛊', kind: 'gu', gu: 'shuiZhao', desc: '尚未炼化的水罩蛊。' },
		gu_daoChi: { name: '刀翅血蝠蛊', kind: 'gu', gu: 'daoChi', desc: '尚未炼化的刀翅血蝠蛊。' },
		gu_juChi: { name: '锯齿金蜈', kind: 'gu', gu: 'juChi', desc: '尚未炼化的锯齿金蜈。' },
		gu_xueDi: { name: '血滴子', kind: 'gu', gu: 'xueDi', desc: '尚未炼化的血滴子。' },
		gu_tunJiang: { name: '吞江蟾', kind: 'gu', gu: 'tunJiang', desc: '尚未炼化的吞江蟾。' },
		gu_xueLu: { name: '血颅蛊', kind: 'gu', gu: 'xueLu', desc: '尚未炼化的血颅蛊。' },
		gu_chiTie: { name: '赤铁舍利蛊', kind: 'gu', gu: 'chiTie', desc: '尚未炼化的赤铁舍利蛊。' },
		gu_guiJu: { name: '规矩二蛊', kind: 'gu', gu: 'guiJu', desc: '尚未炼化的规矩二蛊。' },
		gu_yueYing: { name: '月影蛊', kind: 'gu', gu: 'yueYing', desc: '尚未炼化的月影蛊。' }
	};

	/* 物品 -> 蛊 id */
	G.guItemId = function (guId) { return 'gu_' + guId; };

	/* ---------------- 野兽 / 敌手 ---------------- */
	G.ENEMIES = {
		boar: { name: '黑皮野猪', hp: 36, atk: 7, def: 2, stones: [1, 2], exp: 6, areas: ['sect'] },
		wolf: { name: '青茅山狼', hp: 52, atk: 10, def: 3, stones: [2, 4], exp: 10, areas: ['sect', 'deep'] },
		monkey: { name: '猴群头目', hp: 60, atk: 12, def: 4, stones: [3, 6], exp: 12, areas: ['deep'] },
		monkeyKing: { name: '猴王', hp: 110, atk: 18, def: 7, stones: [10, 16], exp: 40, drop: 'gu_baiShi', areas: ['deep'] },
		wolfKing: { name: '雷冠头狼', hp: 160, atk: 24, def: 10, stones: [18, 30], exp: 70, drop: 'gu_yuPi', areas: ['deep'] },
		snake: { name: '白相仙蛇', hp: 200, atk: 28, def: 12, stones: [30, 45], exp: 90, drop: 'baiXiang', areas: ['deep'] },
		centipede: { name: '锯齿金蜈', hp: 260, atk: 34, def: 16, stones: [40, 60], exp: 130, drop: 'gu_juChi', areas: ['deep'] },
		bingNing: { name: '白凝冰', hp: 420, atk: 46, def: 22, stones: [100, 160], exp: 260, boss: true, areas: [] }
	};

	/* ---------------- 探索表 ---------------- */
	G.EXPLORE = {
		sect: [
			{ w: 18, text: '你在山寨外的草丛里摸索，捡到几块散落的元石。', stones: [3, 6] },
			{ w: 14, text: '月兰花瓣在月光下泛着幽蓝，你采了一小把。', items: { petal: 8 } },
			{ w: 10, text: '猎户遗落的一坛青竹酒，被你拎了回来。', items: { wine: 1 } },
			{ w: 12, text: '灌木骤动，一头黑皮野猪朝你撞来！', combat: 'boar' },
			{ w: 10, text: '夜色中一双绿眼逼近，是青茅山狼。', combat: 'wolf' },
			{ w: 8, text: '你在山缝里发现一块紫金石，可惜尚未解石。', items: { purpleGold: 1 } },
			{ w: 12, text: '你沿山道走了半日，一无所获，只觉山风渐冷。', nothing: true },
			{ w: 6, text: '一株老树下埋着半截断剑，你刨出几块元石。', stones: [2, 5] }
		],
		deep: [
			{ w: 12, text: '你深入青茅山，撞见一队猴群，为首的头目龇牙扑来。', combat: 'monkey' },
			{ w: 10, text: '林间腥风大作，一头雷冠头狼盯上了你。', combat: 'wolfKing' },
			{ w: 12, text: '你在溪涧旁发现一具白骨，骨边散落着元石。', stones: [3, 8] },
			{ w: 10, text: '石缝间紫光隐隐，你凿出一块紫金石。', items: { purpleGold: 1 } },
			{ w: 8, text: '一坛猴儿酒藏在树洞里，酒香扑鼻。', items: { monkeyWine: 1 } },
			{ w: 8, text: '你发现一株奇草，捣碎后竟可作蛊食，采集了些许。', items: { petal: 15 } },
			{ w: 6, text: '一条白相仙蛇盘踞石上，吐着信子。', combat: 'snake' },
			{ w: 6, text: '你听见远处金石摩擦之声，锯齿金蜈正在啃食岩壁！', combat: 'centipede' },
			{ w: 14, text: '山深林密，你转了一圈，只带回满身露水。', nothing: true },
			{ w: 6, text: '你在废弃的猎户窝棚里翻出几块元石和一坛酒。', stones: [3, 7], items: { wine: 1 } }
		]
	};

	/* ---------------- 主线事件 ---------------- */
	/* day: 触发日；choices[].effect 由 game.applyEffect 处理 */
	G.EVENTS = [
		{
			id: 'xuetang', day: 8, title: '学堂·蛊师九转',
			chapter: '第七章 蛊师有九转，花酒留遗藏',
			text: '开窍大典后七日，学堂家老古月师端坐堂上：“人是万物之灵，蛊是天地之精。蛊师共有九大境界，一转、二转直至九转；每一转又分初阶、中阶、高阶、巅峰。”\n\n“丁等资质，元海占空窍两三成；丙等四五成，通常停在二转；乙等六七成，能修到三四转；甲等八九成，可至五转。”\n\n满堂少年目光都飘向第一排的甲等天才古月方正，又瞥向角落里趴桌大睡的方源——曾经的天才，如今只是丙等。',
			choices: [
				{ label: '认真听讲，记下修行要诀', effect: { exp: 18, log: '你记熟了九转境界与真元色泽，修为微进。' } },
				{ label: '学方源，趴桌装睡，夜里再自行摸索', effect: { exp: 8, flag: 'nightOwl', log: '你装作颓唐，心里却盘算着夜探山寨。' } }
			]
		},
		{
			id: 'jiufu', day: 12, title: '物是人非',
			chapter: '第八章 物是人非 / 第九章 渐行渐远',
			text: '舅父古月冻土看着你和方正，叹了口气：“时间一晃，你们都十五岁了。我给你们每人六块元石，炼化蛊虫极耗真元，这些你们需要。”\n\n顿了顿，他又道：“方源侄儿，你既已十五，也该独立门户，方便继承方家支脉。舅父为你准备了两百块元石，算是资助。”',
			choices: [
				{ label: '收下两百块元石，搬出舅父家', effect: { stones: 200, log: '你带着两百块元石，自立门户。' } },
				{ label: '只取六块，其余退还，骨气自守', effect: { stones: 6, exp: 20, flag: 'proud', log: '你退回资助，舅父神色复杂。' } }
			]
		},
		{
			id: 'yueguang', day: 16, title: '初炼月光蛊',
			chapter: '第十章 天有不测风云，炼蛊别具艰辛',
			text: '连日大雨，山野泥泞。你从怀中取出一只月光蛊——它静静躺在掌心，像一弯蓝色的月亮，晶莹剔透。\n\n炼化蛊虫，须以真元抹去它的意志。方源估算过：炼化月光蛊，最少五块元石，最多八块。',
			choices: [
				{ label: '闭关炼化月光蛊（耗六块元石）', effect: { stones: -6, gu: 'yueguang', log: '青铜真元涌入月牙，月光蛊终于臣服，没入你的空窍。' } },
				{ label: '暂且收着，先摸清山寨形势', effect: { items: { gu_yueguang: 1 }, log: '你把月光蛊收进背包，决定再观望几日。' } }
			]
		},
		{
			id: 'jiulou', day: 22, title: '青竹酒香，蛊师逞威',
			chapter: '第十二章 青竹酒香，蛊师逞威',
			text: '山寨酒楼里，一坛青竹酒要两块元石——那是寻常人家两个月的生活费。几个猎户倾尽积蓄买酒，却被一名蛊师当众羞辱。\n\n方源也在楼中。他掏出两块元石，淡然道：“小二，给我上坛青竹酒。”',
			choices: [
				{ label: '也买一坛青竹酒（耗两块元石）', effect: { stones: -2, items: { wine: 1 }, log: '酒香入喉，你却想着：酒虫最爱此物。' } },
				{ label: '不凑热闹，留意那名蛊师的来路', effect: { exp: 10, log: '你冷眼旁观，把这笔账记在心里。' } }
			]
		},
		{
			id: 'lesuo', day: 28, title: '无本生意',
			chapter: '第二十七至三十章 公然勒索 / 方源！你又来抢？',
			text: '放学路上，方源横跨一步拦下几名同窗：“打劫。每人交出一块元石，才可离开。”\n\n有人怒骂，有人掏钱。方源面无表情——一块元石，恰好卡在学堂家老能容忍的底线上。',
			choices: [
				{ label: '有样学样，也去勒索同窗（+元石，失人望）', effect: { stones: 12, flag: 'ruthless', log: '你抢来十几块元石，同窗看你的眼神变了。' } },
				{ label: '不与方源同流，旁观记下他的手法', effect: { exp: 15, log: '你把方源的勒索手法记在心里，若有所思。' } }
			]
		},
		{
			id: 'jiarjin', day: 34, title: '贾金生，其实我不想杀你的',
			chapter: '第四十六章 杀人不要想太多 / 第四十七章 贾金生，其实我不想杀你的',
			text: '后山荒径，方源与贾金生狭路相逢。几句话后，月光蛊的月刃划过夜色——贾金生倒地，血浸泥土。\n\n方源俯身搜尸，神情平静得像在收拾一件旧物。',
			choices: [
				{ label: '上前分一杯羹（得紫金石与元石）', effect: { stones: 8, items: { purpleGold: 1 }, flag: 'accomplice', log: '你从贾金生身上摸走一块紫金石，方源看了你一眼，未置一词。' } },
				{ label: '悄然退走，只当未见', effect: { exp: 12, log: '你退入林中。魔头在光明中行走，你第一次真切地看见。' } }
			]
		},
		{
			id: 'shangdui', day: 42, title: '蛤蟆商队·紫金石',
			chapter: '第三十九至四十四章 蛤蟆商队 / 紫金石中蟾蛊眠 / 猴儿酒，酒虫机缘不相让',
			text: '蛤蟆商队进寨，摊上摆着六块紫金石。传说石中可能沉睡着蛊虫，赌石者趋之若鹜。\n\n不远处，方源正为一坛猴儿酒费尽心机——那酒里，藏着一只酒虫。',
			choices: [
				{ label: '花五块元石买一块紫金石，当场解石', effect: { stones: -5, gamble: true, log: '你买下一块紫金石，持刀解石……' } },
				{ label: '不赌石，去追查猴儿酒的下落', effect: { flag: 'chaseWine', log: '你循着酒香，往山寨外的猴群巢穴摸去。' } }
			]
		},
		{
			id: 'yingbi', day: 58, title: '影灭壁破现甬道，魔道传承岂易',
			chapter: '第六十章 影灭壁破现甬道，魔道传承岂易',
			text: '月夜，山寨后山一处断壁忽现暗门。壁后甬道幽深，隐约有魔道气息——那是花酒行者的遗藏。\n\n方源已先行一步。甬道中机关暗伏、影魅游走。',
			choices: [
				{ label: '孤身探甬道（战斗，可能得魔道蛊虫）', effect: { combat: 'wolf', combatReward: { gu: 'xueYue' }, log: '你踏入甬道，阴影里传来低沉的嘶吼。' } },
				{ label: '守在洞外，等方源出来再作打算', effect: { exp: 25, stones: 5, log: '你在洞外守了一夜，只捡到几块散落元石，却看清了方源的进出路线。' } }
			]
		},
		{
			id: 'zhongjie', day: 90, title: '晋升中阶',
			chapter: '第五十章 中阶！ / 第一百一十五章 晋升中阶',
			text: '三个月过去，学堂众人苦修温养空窍。真元由稀薄而凝练，海面渐稳。\n\n你隐约触到一转中阶的门槛。',
			choices: [
				{ label: '闭关冲击一转中阶（耗真元与元石）', effect: { breakthrough: true } },
				{ label: '稳一手，继续打磨根基', effect: { exp: 30, log: '你不急于求成，选择夯实根基。' } }
			]
		},
		{
			id: 'nianmo', day: 150, title: '年末考核',
			chapter: '第八十二章 年末考核开始 / 第八十三章 扫强敌方正展风采',
			text: '年末考核，擂台四周人山人海。古月方正以甲等之资连战连捷，玉皮蛊护体、月刃横扫，风头无两。\n\n角落里，方源冷眼旁观，嘴角带着一丝意味不明的笑。',
			choices: [
				{ label: '登台全力争胜（与方正交手）', effect: { combat: 'wolf', combatReward: { stones: 40, exp: 60 }, log: '你踏上擂台，方正的目光落在你身上。' } },
				{ label: '藏拙，只求过关', effect: { stones: 10, exp: 25, log: '你故意藏了几分实力，混过了考核。' } }
			]
		},
		{
			id: 'erturn', day: 165, title: '二转初阶！',
			chapter: '第八十一章 二转初阶！',
			text: '半年前古月博给了方正一只玉皮蛊，助他成为晋升二转的第一人。如今，也有人把目光投向你。\n\n一转巅峰的真元在空窍中翻涌，突破二转，就在此刻。',
			choices: [
				{ label: '以铜元化赤铁，冲击二转（需修为足够）', effect: { breakthrough: true } },
				{ label: '再等时机', effect: { exp: 40, log: '你压下躁动的真元，继续积蓄。' } }
			]
		},
		{
			id: 'shouchao', day: 185, title: '小兽潮',
			chapter: '第九十三章 小兽潮 / 第九十四章 忽然收力',
			text: '青茅山兽潮骤起，野猪与山狼成群冲击寨墙。学堂学员被迫顶上，血染黄土。\n\n乱军之中，方源忽收其力，似在等什么人先死。',
			choices: [
				{ label: '随队守寨，猎杀野兽', effect: { combat: 'wolf', combatReward: { stones: 25, exp: 50 }, log: '你握紧蛊虫，迎向兽群。' } },
				{ label: '退居二线，保命为先', effect: { hp: -10, log: '你退到寨墙后，仍被流矢般的碎石擦伤。' } }
			]
		},
		{
			id: 'baiyu', day: 205, title: '白玉蛊',
			chapter: '第一百章 白玉蛊',
			text: '家族论功行赏，一只白玉蛊被送到你面前。白玉般的光膜护体，是二转蛊师最实用的保命之物。\n\n“好好养着，别死了。”发蛊的家老淡淡道。',
			choices: [
				{ label: '收下白玉蛊', effect: { gu: 'baiYu', log: '白玉蛊没入空窍，护体光膜若隐若现。' } }
			]
		},
		{
			id: 'jiuchongTrade', day: 225, title: '想买酒虫？',
			chapter: '第一百零四章 想买酒虫？ / 第一百二十一章 四味酒虫',
			text: '酒肆中，有人认出你身上的酒气，低声试探：“听说你手上有酒虫？我出三十块元石。”\n\n酒虫能精炼真元，是一转蛊师至宝；可到了二转，它的用处便不大了。',
			choices: [
				{ label: '卖掉酒虫，换三十块元石', effect: { sellGu: 'jiuChong', stones: 30, log: '你把酒虫转手，钱袋沉了几分。' } },
				{ label: '留着，继续用它精炼真元', effect: { flag: 'keepWine', log: '你摇头拒绝，酒虫仍在空窍中低鸣。' } }
			]
		},
		{
			id: 'houwang', day: 260, title: '斩杀猴王，得新蛊',
			chapter: '第一百一十四章 洞中有猴王 / 第一百一十六章 斩杀猴王得新蛊',
			text: '山洞深处，猴王据酒为王，洞中堆满果核与酒坛。它力大无穷，爪牙森然。\n\n杀了它，猴子猴孙便作鸟兽散，洞中之物尽归你所有。',
			choices: [
				{ label: '入洞斩杀猴王', effect: { combat: 'monkeyKing', combatReward: { gu: 'baiShi', stones: 30, items: { monkeyWine: 2 } }, log: '你踏入山洞，猴王呲牙跃起。' } },
				{ label: '不冒此险', effect: { exp: 20, log: '你在洞口徘徊片刻，终究退去。' } }
			]
		},
		{
			id: 'tunjiang', day: 285, title: '吞江蟾的传说',
			chapter: '第一百一十七章 苦贝酒和吞江蟾 / 第一百一十八章 吞江蟾的传说',
			text: '深潭边，一只吞江蟾伏在乱石间，腹如鼓、眼如灯。传说它一口能吞半条江。\n\n它尚未成年，正是收服的最好时机。',
			choices: [
				{ label: '斗吞江蟾，尝试收蛊', effect: { combat: 'snake', combatReward: { gu: 'tunJiang' }, log: '你催动蛊虫，潭水轰然炸开。' } },
				{ label: '记下位置，日后再来', effect: { exp: 30, log: '你悄悄退走，把深潭的位置刻进心里。' } }
			]
		},
		{
			id: 'mumei', day: 305, title: '木魅之殇',
			chapter: '第一百二十六章 木魅之殇 / 第一百三十七章 影之殇',
			text: '古月青书催动木魅蛊，以一己之力独战强敌，最终身死。寨中缟素，家老们却先争起了他留下的蛊虫归属。\n\n“牺牲常在，而信念不死。”有人在灵前低声道。',
			choices: [
				{ label: '为青书守灵，静思己身之道', effect: { exp: 50, flag: 'mourned', log: '你在灵前坐了一夜，心境沉静了许多。' } },
				{ label: '趁乱打探青书遗蛊的下落', effect: { stones: 20, exp: 20, flag: 'vulture', log: '你从混乱中摸到些好处，也摸到了人心。' } }
			]
		},
		{
			id: 'juchi', day: 325, title: '锯齿金蜈',
			chapter: '第一百二十九章 锯齿金蜈 / 第一百六十五章 血滴子',
			text: '地下虫巢，锯齿金蜈盘踞如龙。它的锯齿能咬碎金石，是名副其实的虫王。\n\n方源曾在此以天蓬蛊硬撼群虫，只为收服这一只虫王。',
			choices: [
				{ label: '硬闯虫巢，斗锯齿金蜈', effect: { combat: 'centipede', combatReward: { gu: 'juChi', stones: 40 }, log: '金石摩擦声骤响，锯齿金蜈破土而出！' } },
				{ label: '以火熏巢，徐徐图之', effect: { exp: 40, hp: -15, log: '你放火熏巢，虽被虫群蜇伤，却也逼出了几分虫王的虚实。' } }
			]
		},
		{
			id: 'renshou', day: 335, title: '人兽葬生蛊',
			chapter: '第一百五十二章 晋升三转',
			text: '蔡家黑市深处，一名黑袍蛊师压低声音：“丙等资质想破三转？常规之法，绝无可能。除非……人兽葬生蛊。”\n\n“这是古代魔道教主所创，能把终生无望二转巅峰的蛊师，硬生生拔到三转。代价是——终生再无晋升之望。”',
			choices: [
				{ label: '以六百元石换取人兽葬生蛊秘方', effect: { buyRenshou: true, log: '你倾尽积蓄，换来了那张浸着血腥气的秘方。' } },
				{ label: '不借魔道，另寻他路', effect: { exp: 40, log: '你转身离开黑市，心里却记住了“人兽葬生蛊”五个字。' } }
			]
		},
		{
			id: 'sanTurn', day: 345, title: '晋升三转',
			chapter: '第一百五十二章 晋升三转',
			text: '空窍中真元翻涌如潮。若你已备好人兽葬生蛊，便可逆天改命，一步踏入白银真元的三转之境。\n\n古月一族，三转即为家老。',
			choices: [
				{ label: '吞服人兽葬生蛊，强行破境（消耗秘蛊）', effect: { ranshouBreak: true } },
				{ label: '根基未稳，暂缓突破', effect: { exp: 30, log: '你按捺住冲动，决定再等一等。' } }
			]
		},
		{
			id: 'bailin', day: 355, title: '白凝冰·断臂',
			chapter: '第一百三十五章 北冥冰魄，十绝天资 / 第一百三十九章 断臂 / 第一百六十六章 二战白凝冰',
			text: '北冥冰魄体，十绝天资。白凝冰一身白衣，踏冰而来，古月一族死伤惨重。\n\n青书断臂，漠尘陨落。冰晶之中，白凝冰冷冷看着这一切。',
			choices: [
				{ label: '挺身迎战白凝冰', effect: { combat: 'bingNing', combatReward: { stones: 120, exp: 200, items: { baiXiang: 1 } }, log: '你迎上那道白衣身影，寒气扑面。' } },
				{ label: '护住族人撤离', effect: { hp: -30, exp: 70, flag: 'savior', log: '你在冰棱间救下数名族人，自己却被寒气所伤。' } }
			]
		},
		{
			id: 'langchao', day: 362, title: '群狼袭寨',
			chapter: '第一百四十九章 群狼袭寨 / 第一百六十三章 雷冠头狼',
			text: '狼潮铺天盖地。雷冠头狼立于山脊，一声长嗥，群狼如潮水般涌向寨墙。\n\n这一战，古月一族赌上了存亡。',
			choices: [
				{ label: '死守寨墙，力战头狼', effect: { combat: 'wolfKing', combatReward: { stones: 60, exp: 120, items: { gu_yuPi: 1 } }, log: '你握紧蛊虫，迎着狼潮站上寨墙。' } },
				{ label: '护送妇孺入地道', effect: { exp: 80, flag: 'guardian', log: '你守着地道口，直到最后一人撤入。' } }
			]
		},
		{
			id: 'juanmo', day: 365, title: '改命！',
			chapter: '第一百九十六章 再次重生 / 第一百九十七章 改命！',
			text: '血湖墓地，五转激战。古月一代、五大飞僵、春秋不出……血幕天华之下，方源立于时间长河之畔。\n\n春秋蝉振翅，时间长河唯一条，春秋蝉做舟来渡。\n\n方源回头，望了一眼这个即将重来的世界。\n\n——第一卷《魔性不改》，终。',
			choices: [
				{ label: '收束心绪，继续在这条路上走下去', effect: { exp: 200, flag: 'vol1End', log: '你站在青茅山的风里。故事暂告一段落，而你的路还长。' } }
			]
		}
	];

	/* ---------------- 方源自主时间线 ---------------- */
	G.FANGYUAN = [
		{ day: 1, text: '方源睁开双眼，回到了五百年前。他抚着胸口，低笑：“这一次，我不会再失败。”' },
		{ day: 7, text: '方源从开窍大典上走下来，丙等资质。众人哄笑，他却只顾盯着山寨外的山势。' },
		{ day: 15, text: '方源每夜拎着酒坛出寨，佯装颓废，实则在山野间寻找花酒行者的遗藏。' },
		{ day: 21, text: '方源闭关炼化月光蛊。五块元石，一弯蓝月，没入他的空窍。' },
		{ day: 27, text: '方源在放学路上拦下同窗：“打劫，每人一块元石。”他分寸拿捏得极准。' },
		{ day: 33, text: '贾金生死了。后山荒径上，月刃划过夜色，方源俯身搜尸，神色平静。' },
		{ day: 45, text: '方源夺得猴儿酒，酒中酒虫认主。他低声道：“本命蛊，有着落了。”' },
		{ day: 57, text: '影壁洞开，方源孤身探入花酒行者遗藏，带出了一身魔道传承。' },
		{ day: 89, text: '方源率先晋升一转中阶，学堂家老脸色复杂。' },
		{ day: 120, text: '方源斩杀猴王，收白豕蛊，战力大涨。' },
		{ day: 149, text: '年末考核，方源深藏不露，只在无人处露出一丝笑意。' },
		{ day: 164, text: '方源晋升二转初阶，赤铁真元在空窍中翻涌。' },
		{ day: 184, text: '小兽潮中，方源忽然收力，冷眼看他人先死。' },
		{ day: 210, text: '方源以白玉蛊护体，独闯险地，满载而归。' },
		{ day: 240, text: '方源晋升二转中阶，绯红真元映得空窍如血。' },
		{ day: 275, text: '方源设局收服吞江蟾，深潭为之沸腾。' },
		{ day: 300, text: '方源独斗锯齿金蜈，虫王俯首。' },
		{ day: 330, text: '方源吞服人兽葬生蛊，晋升三转，白银真元照彻空窍。古月一族震动。' },
		{ day: 350, text: '方源三战白凝冰，血湖墓地风云再起。' },
		{ day: 364, text: '方源立于血幕之下，春秋蝉振翅。他望了一眼这个即将重来的世界。' }
	];

	/* ---------------- 坊市 ---------------- */
	G.SHOP_BUY = [
		{ id: 'petal', price: 1, count: 10, label: '月兰花瓣 ×10' },
		{ id: 'wine', price: 2, count: 1, label: '青竹酒 ×1' },
		{ id: 'puppet', price: 3, count: 1, label: '草人傀儡 ×1' },
		{ id: 'purpleGold', price: 5, count: 1, label: '紫金石 ×1' },
		{ id: 'gu_yueguang', price: 12, count: 1, label: '月光蛊 ×1' },
		{ id: 'gu_baiShi', price: 22, count: 1, label: '白豕蛊 ×1' },
		{ id: 'gu_yuPi', price: 25, count: 1, label: '玉皮蛊 ×1' },
		{ id: 'gu_jiuChong', price: 30, count: 1, label: '酒虫 ×1' },
		{ id: 'gu_baiYu', price: 90, count: 1, label: '白玉蛊 ×1' },
		{ id: 'gu_yueMang', price: 85, count: 1, label: '月芒蛊 ×1' },
		{ id: 'gu_shuiZhao', price: 95, count: 1, label: '水罩蛊 ×1' },
		{ id: 'gu_qiangQu', price: 110, count: 1, label: '强取蛊 ×1' },
		{ id: 'gu_taiDu', price: 100, count: 1, label: '态度蛊 ×1' },
		{ id: 'renShou', price: 600, count: 1, label: '人兽葬生蛊 ×1', minDay: 330 }
	];

	/* 初始设定 */
	G.START = {
		day: 1,
		actions: 3,
		actionsPerDay: 3,
		stones: 6,
		immortalStones: 0,
		hands: 1,
		inventorySlots: 4,
		bagLimit: 10
	};

	G.SEASONS = ['春', '夏', '秋', '冬'];

	/* 阶段名 */
	G.stageName = function (realm, stage) {
		var r = G.REALMS[realm];
		return (r ? r.name : '—') + G.STAGES[stage];
	};

})(window.GUZ);
