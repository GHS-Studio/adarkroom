/* 蛊真人 · 逆光阴 —— 界面渲染与交互 */
(function (G) {
	'use strict';

	var S = null;
	var currentEvent = null;
	var modalOnClose = null;

	function el(id) { return document.getElementById(id); }

	function esc(s) {
		return String(s == null ? '' : s)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	G.bindState = function (s) { S = s; };
	G.getState = function () { return S; };

	G.toast = function (msg) {
		var t = el('toast');
		if (!t) { return; }
		t.textContent = msg;
		t.classList.add('show');
		clearTimeout(t._timer);
		t._timer = setTimeout(function () { t.classList.remove('show'); }, 1600);
	};

	G.confirmReset = function () {
		var html = '<div class="modal-inner"><h2>重开一世？</h2>' +
			'<div class="ev-text">当前存档将被抹去。方源会重新回到五百年前，而你，也将重新来过。</div>' +
			'<div class="modal-actions vertical"><button class="act danger" data-act="do-reset">确认重开</button>' +
			'<button class="act" data-act="close-modal">再想想</button></div></div>';
		showModal(html, true);
	};

	/* ---------------- 顶部 ---------------- */
	function renderTop() {
		var d = el('dayline');
		if (!d) { return; }
		var age = 15 + Math.floor((S.day - 1) / 180);
		d.innerHTML = '<b>第 ' + S.day + ' 天</b> · ' + G.season(S) +
			' · 青茅山 古月山寨 · <span class="age">' + age + ' 岁</span>';
	}

	/* ---------------- 右栏 ---------------- */
	function zyColor() { return G.essenceColor(S.realm, S.stage); }

	function renderSelf() {
		var st = G.stats(S);
		var zmax = G.zhenyuanMax(S);
		var pct = Math.max(0, Math.min(100, Math.round(S.zhenyuan / zmax * 100)));
		var needNext = G.nextExp(S);
		var expText = needNext === null ? S.exp + ' / 圆满' : S.exp + ' / ' + needNext;
		var apt = G.APTITUDES[S.aptitude];
		var html = '';
		html += '<div class="p-title">个人信息</div>';
		html += '<div class="row"><span>昵称</span><b class="nick" data-act="nickname" title="点击改名">' + esc(S.nickname) + '</b></div>';
		html += '<div class="row"><span>资质</span><b>' + apt.label + '</b></div>';
		html += '<div class="row"><span>境界</span><b class="realm">' + G.stageName(S.realm, S.stage) + '</b></div>';
		html += '<div class="row"><span>空窍</span><b>蛊位 ' + S.aperture.length + ' / ' + G.capacity(S) + '</b></div>';
		html += '<div class="bar-label"><span>' + G.REALMS[S.realm].essence + '</span><span>' + S.zhenyuan + ' / ' + zmax + '%</span></div>';
		html += '<div class="bar"><div class="fill" style="width:' + pct + '%;background:' + zyColor() + '"></div></div>';
		html += '<div class="bar-label"><span>气血</span><span>' + Math.max(0, Math.round(S.hp)) + ' / ' + st.maxHp + '</span></div>';
		html += '<div class="bar hp"><div class="fill" style="width:' + Math.max(0, Math.min(100, Math.round(S.hp / st.maxHp * 100))) + '%"></div></div>';
		html += '<div class="row"><span>修为</span><b>' + expText + '</b></div>';
		html += '<div class="row stones"><span>元石</span><b>' + S.stones + '</b></div>';
		html += '<div class="row"><span>仙元石</span><b>' + S.immortalStones + '</b></div>';
		html += '<div class="row"><span>行动</span><b>' + S.actions + ' / ' + G.START.actionsPerDay + '</b></div>';
		html += '<div class="row small"><span>攻 / 防</span><b>' + st.atk + ' / ' + st.def + '</b></div>';
		el('panel-self').innerHTML = html;
	}

	function renderAperture() {
		var html = '<div class="p-title">空窍 · 真元海</div>';
		html += '<div class="hint">空窍存蛊，真元海养蛊。蛊位随修为而增。</div>';
		if (!S.aperture.length) {
			html += '<div class="empty">空窍中空空荡荡。</div>';
		} else {
			html += '<ul class="gu-list">';
			for (var i = 0; i < S.aperture.length; i++) {
				var gu = S.aperture[i], d = G.GUS[gu.id];
				if (!d) { continue; }
				var feed = d.feed || {};
				var feedText = '无需喂养';
				if (feed.item) {
					feedText = (feed.itemCount || 1) + ' 份' + G.ITEMS[feed.item].name + ' 或 ' + (feed.stones || 0) + ' 元石';
				} else if (feed.stones) {
					feedText = (feed.stones || 0) + ' 块元石';
				}
				html += '<li class="' + (gu.weak ? 'weak' : '') + '">' +
					'<span class="gname">' + esc(d.name) + '</span>' +
					'<span class="grank">' + (d.rank ? d.rank + '转' : '奇蛊') + ' · ' + d.kind + '</span>' +
					(gu.weak ? '<span class="tag-bad">虚弱</span>' : '') +
					'<div class="gdesc">' + esc(d.desc) + '</div>' +
					'<div class="gfoot"><span>每日：' + esc(feedText) + '</span>' +
					'<button class="mini" data-act="release-gu" data-idx="' + i + '">放生</button></div></li>';
			}
			html += '</ul>';
		}
		el('panel-aperture').innerHTML = html;
	}

	function renderInv() {
		var slots = S.inventory;
		var html = '<div class="p-title">物品栏 <span class="pt-sub">双手 ' + (S.hands * 2) + ' 臂 · ' + (S.hands * 4) + ' 格</span></div>';
		html += '<div class="inv-grid">';
		for (var i = 0; i < slots.length; i++) {
			var it = slots[i];
			if (it) {
				var def = G.ITEMS[it.id];
				html += '<div class="inv-slot filled" data-act="item" data-id="' + it.id + '" data-from="inv" title="' + esc(def ? def.desc : '') + '">' +
					'<span class="iname">' + esc(def ? def.name : it.id) + '</span>' +
					(it.count > 1 ? '<span class="icount">×' + it.count + '</span>' : '') + '</div>';
			} else {
				html += '<div class="inv-slot"><span class="iname dim">空</span></div>';
			}
		}
		html += '</div>';
		el('panel-inv').innerHTML = html;
	}

	function renderBag() {
		var limit = S.realm >= 6 ? '无限' : G.START.bagLimit;
		var used = S.realm >= 6 ? '—' : G.bagDistinct(S);
		var html = '<div class="p-title">背包 <span class="pt-sub">' + (S.realm >= 6 ? '永不损毁 · 无限' : '永不损毁 · ' + used + ' / ' + limit + ' 样') + '</span></div>';
		html += '<div class="hint">六转之前，背包至多存放十样东西；六转之后，再无限数。除非你亲手丢弃，否则永不损坏。</div>';
		if (!S.bag.length) {
			html += '<div class="empty">背包空空如也。</div>';
		} else {
			html += '<ul class="bag-list">';
			for (var i = 0; i < S.bag.length; i++) {
				var b = S.bag[i], def = G.ITEMS[b.id];
				html += '<li data-act="item" data-id="' + b.id + '" data-from="bag">' +
					'<span class="bname">' + esc(def ? def.name : b.id) + '</span>' +
					'<span class="bcount">×' + b.count + '</span></li>';
			}
			html += '</ul>';
		}
		el('panel-bag').innerHTML = html;
	}

	function renderActions() {
		var disabledCult = (S.actions <= 0 || S.stones < 1 || S.zhenyuan < 8);
		var disabled = S.actions <= 0;
		var html = '';
		html += '<button class="act primary" data-act="cultivate" ' + (disabledCult ? 'disabled' : '') + '>修炼<small>耗 1 元石 · 8% 真元</small></button>';
		html += '<button class="act" data-act="meditate" ' + (disabled ? 'disabled' : '') + '>打坐吐纳<small>回复真元与气血</small></button>';
		html += '<button class="act" data-act="explore" data-area="sect" ' + (disabled ? 'disabled' : '') + '>探索山寨周边<small>元石、材料、野兽</small></button>';
		html += '<button class="act" data-act="explore" data-area="deep" ' + (disabled ? 'disabled' : '') + '>深入青茅山<small>凶险，亦有奇遇</small></button>';
		html += '<button class="act" data-act="hunt" ' + (disabled ? 'disabled' : '') + '>狩猎<small>与野兽搏杀</small></button>';
		html += '<button class="act" data-act="market"' + '>坊市<small>买蛊、卖物</small></button>';
		html += '<button class="act" data-act="refine"' + '>炼化蛊虫<small>收入空窍</small></button>';
		html += '<button class="act end" data-act="endday">结束今日<small>摺息 · 推进时辰</small></button>';
		el('actions').innerHTML = html;
	}

	function renderLog() {
		var html = '';
		for (var i = 0; i < S.log.length; i++) {
			var e = S.log[i];
			html += '<div class="log-item log-' + e.kind + '">' + esc(e.text) + '</div>';
		}
		el('log').innerHTML = html;
	}

	G.renderAll = function () {
		if (!S) { return; }
		renderTop();
		renderSelf();
		renderAperture();
		renderInv();
		renderBag();
		renderActions();
		renderLog();
		G.save(S);
	};

	/* ---------------- 弹窗 ---------------- */
	function showModal(html, closable, onClose) {
		var m = el('modal');
		el('modal-box').innerHTML = html;
		m.classList.remove('hidden');
		modalOnClose = onClose || null;
		m.dataset.closable = closable ? '1' : '0';
	}

	G.closeModal = function () {
		var m = el('modal');
		m.classList.add('hidden');
		el('modal-box').innerHTML = '';
		modalOnClose = null;
	};

	function closeAndNext() {
		G.closeModal();
		G.showNextEvent();
	}

	/* ---------------- 初始创建 ---------------- */
	G.showCreation = function () {
		var apts = ['丁', '丙', '乙', '甲'];
		var html = '<div class="modal-inner creation">';
		html += '<h2>开窍大典</h2>';
		html += '<p class="lead">青茅山下，花海灵泉。希望蛊化作光点，正等着投入一具凡躯。你将从这里开始，像方源一样，从零求生、一点点变强。</p>';
		html += '<label class="field">昵称<input id="create-nick" maxlength="12" placeholder="请输入你的昵称" value="古月无名"></label>';
		html += '<div class="field">资质（决定真元海占空窍的比例与修行上限）</div>';
		html += '<div class="apt-grid">';
		for (var i = 0; i < apts.length; i++) {
			var a = G.APTITUDES[apts[i]];
			html += '<div class="apt-card' + (apts[i] === '丙' ? ' selected' : '') + '" data-act="pick-apt" data-apt="' + apts[i] + '">' +
				'<div class="apt-name">' + a.label + '</div>' +
				'<div class="apt-rate">元海 ' + Math.round(a.rate * 100) + '%</div>' +
				'<div class="apt-desc">' + esc(a.desc) + '</div></div>';
		}
		html += '</div>';
		html += '<div class="modal-actions"><button class="act primary" data-act="start-game">开辟空窍，踏入蛊道</button></div>';
		html += '</div>';
		showModal(html, false);
	};

	function getSelectedApt() {
		var sel = document.querySelector('.apt-card.selected');
		return sel ? sel.dataset.apt : '丙';
	}

	/* ---------------- 主线事件 ---------------- */
	G.showNextEvent = function () {
		if (!S.pendingEvents.length) { return false; }
		var id = S.pendingEvents.shift();
		var ev = G.getEvent(id);
		if (!ev) { return G.showNextEvent(); }
		currentEvent = ev;
		var html = '<div class="modal-inner event">';
		html += '<div class="ev-chapter">' + esc(ev.chapter) + '</div>';
		html += '<h2>' + esc(ev.title) + '</h2>';
		html += '<div class="ev-text">' + esc(ev.text).replace(/\n/g, '<br>') + '</div>';
		html += '<div class="modal-actions vertical">';
		for (var i = 0; i < ev.choices.length; i++) {
			var c = ev.choices[i];
			var able = G.canAfford(S, c.effect);
			html += '<button class="act choice" data-act="choice" data-idx="' + i + '"' + (able ? '' : ' disabled') + '>' +
				esc(c.label) + (able ? '' : '<small>元石不足</small>') + '</button>';
		}
		html += '</div></div>';
		showModal(html, false);
		return true;
	};

	/* ---------------- 战斗 ---------------- */
	function showCombat(result, next) {
		if (!result) { if (next) { next(); } return; }
		var html = '<div class="modal-inner combat">';
		html += '<h2>' + (result.win ? '胜' : '败') + ' · ' + esc(result.enemy.name) + '</h2>';
		html += '<div class="combat-lines">';
		for (var i = 0; i < result.lines.length; i++) {
			html += '<div>' + esc(result.lines[i]) + '</div>';
		}
		html += '</div>';
		if (result.rewards && result.rewards.length) {
			html += '<div class="rewards">' + result.rewards.map(function (r) { return esc(r); }).join(' · ') + '</div>';
		}
		html += '<div class="modal-actions"><button class="act primary" data-act="continue">' + (next ? '继续' : '收势') + '</button></div>';
		html += '</div>';
		modalOnClose = next || null;
		showModal(html, false, next || null);
	}

	/* ---------------- 物品弹窗 ---------------- */
	function showItem(id, from) {
		var def = G.ITEMS[id];
		if (!def) { return; }
		var isGu = def.kind === 'gu';
		var html = '<div class="modal-inner item">';
		html += '<h2>' + esc(def.name) + '</h2>';
		html += '<div class="item-count">持有：' + G.countItem(S, id) + '</div>';
		html += '<div class="ev-text">' + esc(def.desc) + '</div>';
		if (isGu) {
			var gd = G.GUS[def.gu];
			var cost = gd.rank <= 1 ? 8 : gd.rank === 2 ? 40 : gd.rank === 3 ? 300 : 1500;
			html += '<div class="hint">炼化需 ' + cost + ' 块元石；空窍蛊位 ' + S.aperture.length + ' / ' + G.capacity(S) + '。</div>';
		}
		html += '<div class="modal-actions vertical">';
		if (isGu) {
			html += '<button class="act primary" data-act="refine-gu" data-id="' + id + '">炼化入空窍</button>';
		} else {
			html += '<button class="act primary" data-act="use" data-id="' + id + '">使用</button>';
		}
		if (from === 'bag') {
			html += '<button class="act" data-act="to-inv" data-id="' + id + '">移入物品栏</button>';
		} else {
			html += '<button class="act" data-act="to-bag" data-id="' + id + '">移入背包</button>';
		}
		html += '<button class="act danger" data-act="drop" data-id="' + id + '">丢弃一个（永不再得）</button>';
		html += '<button class="act" data-act="close-modal">关闭</button>';
		html += '</div></div>';
		showModal(html, true);
	}

	/* ---------------- 坊市 ---------------- */
	function showMarket() {
		var html = '<div class="modal-inner market">';
		html += '<h2>古月山寨 · 坊市</h2>';
		html += '<div class="stones-line">元石：<b>' + S.stones + '</b></div>';
		html += '<div class="market-cols">';
		html += '<div class="mcol"><h3>买</h3>';
		for (var i = 0; i < G.SHOP_BUY.length; i++) {
			var b = G.SHOP_BUY[i];
			if (b.minDay && S.day < b.minDay) { continue; }
			html += '<div class="mrow"><span>' + esc(b.label) + '</span><button class="mini" data-act="buy" data-idx="' + i + '"' +
				(S.stones < b.price ? ' disabled' : '') + '>' + b.price + ' 石</button></div>';
		}
		html += '</div><div class="mcol"><h3>卖</h3>';
		var ids = {}, list = [], j;
		for (j = 0; j < S.inventory.length; j++) {
			if (S.inventory[j]) { ids[S.inventory[j].id] = true; }
		}
		for (j = 0; j < S.bag.length; j++) { ids[S.bag[j].id] = true; }
		for (var id in ids) {
			if (!ids.hasOwnProperty(id)) { continue; }
			var def = G.ITEMS[id];
			var price = G.sellPrice(id);
			html += '<div class="mrow"><span>' + esc(def ? def.name : id) + ' ×' + G.countItem(S, id) +
				'</span><button class="mini" data-act="sell" data-id="' + id + '">' + price + ' 石</button></div>';
		}
		if (!Object.keys(ids).length) { html += '<div class="empty">身无长物。</div>'; }
		html += '</div></div>';
		html += '<div class="modal-actions"><button class="act" data-act="close-modal">收摊</button></div>';
		html += '</div>';
		showModal(html, true);
	}

	/* ---------------- 炼蛊 / 狩猎 ---------------- */
	function showRefineList() {
		var ids = {}, i;
		for (i = 0; i < S.inventory.length; i++) { if (S.inventory[i]) { ids[S.inventory[i].id] = true; } }
		for (i = 0; i < S.bag.length; i++) { ids[S.bag[i].id] = true; }
		var html = '<div class="modal-inner">';
		html += '<h2>炼化蛊虫</h2>';
		html += '<div class="hint">将背包或物品栏中的蛊收入空窍。空窍蛊位：' + S.aperture.length + ' / ' + G.capacity(S) + '。</div>';
		var any = false;
		html += '<div class="list">';
		for (var id in ids) {
			if (!ids.hasOwnProperty(id)) { continue; }
			var def = G.ITEMS[id];
			if (!def || def.kind !== 'gu') { continue; }
			any = true;
			var gd = G.GUS[def.gu];
			var cost = gd.rank <= 1 ? 8 : gd.rank === 2 ? 40 : gd.rank === 3 ? 300 : 1500;
			html += '<div class="mrow"><span>' + esc(def.name) + ' ×' + G.countItem(S, id) +
				'<em>' + cost + ' 石</em></span><button class="mini" data-act="refine-gu" data-id="' + id + '">炼化</button></div>';
		}
		if (!any) { html += '<div class="empty">你身上没有可炼化的蛊虫。</div>'; }
		html += '</div>';
		html += '<div class="modal-actions"><button class="act" data-act="close-modal">关闭</button></div></div>';
		showModal(html, true);
	}

	function showHunt() {
		var html = '<div class="modal-inner">';
		html += '<h2>狩猎</h2>';
		html += '<div class="hint">每次狩猎消耗一点行动。气血不足时，先打坐。</div>';
		html += '<div class="list">';
		var list = [
			{ id: 'boar', where: '山寨周边' },
			{ id: 'wolf', where: '山寨周边' },
			{ id: 'monkey', where: '深山' },
			{ id: 'monkeyKing', where: '深山' },
			{ id: 'wolfKing', where: '深山' },
			{ id: 'snake', where: '深山' },
			{ id: 'centipede', where: '深山虫巢' }
		];
		for (var i = 0; i < list.length; i++) {
			var e = G.ENEMIES[list[i].id];
			html += '<div class="mrow"><span>' + esc(e.name) + '<em>' + list[i].where + ' · 气血 ' + e.hp + '</em></span>' +
				'<button class="mini" data-act="fight" data-enemy="' + list[i].id + '">迎战</button></div>';
		}
		html += '</div>';
		html += '<div class="modal-actions"><button class="act" data-act="close-modal">作罢</button></div></div>';
		showModal(html, true);
	}

	function showNickname() {
		var html = '<div class="modal-inner"><h2>改名</h2>' +
			'<label class="field"><input id="nick-input" maxlength="12" value="' + esc(S.nickname) + '"></label>' +
			'<div class="modal-actions"><button class="act primary" data-act="save-nick">确定</button>' +
			'<button class="act" data-act="close-modal">取消</button></div></div>';
		showModal(html, true);
	}

	/* ---------------- 事件分发 ---------------- */
	document.addEventListener('click', function (e) {
		var t = e.target.closest ? e.target.closest('[data-act]') : null;
		if (!t) { return; }
		var act = t.getAttribute('data-act');
		if (!act) { return; }

		if (act === 'pick-apt') {
			var cards = document.querySelectorAll('.apt-card');
			for (var c = 0; c < cards.length; c++) { cards[c].classList.remove('selected'); }
			t.classList.add('selected');
			return;
		}
		if (act === 'start-game') {
			var nick = (el('create-nick') && el('create-nick').value || '').trim() || '古月无名';
			S = G.createPlayer(nick, getSelectedApt());
			G.bindState(S);
			G.closeModal();
			G.renderAll();
			return;
		}
		if (act === 'nickname') { showNickname(); return; }
		if (act === 'do-reset') {
			G.clearSave();
			G.closeModal();
			S = null;
			G.bindState(null);
			G.showCreation();
			return;
		}
		if (act === 'save-nick') {
			var v = (el('nick-input') && el('nick-input').value || '').trim();
			if (v) { S.nickname = v; G.log(S, '你从此自称「' + v + '」。', 'dim'); }
			G.closeModal(); G.renderAll();
			return;
		}
		if (act === 'close-modal') {
			var cb = modalOnClose;
			G.closeModal();
			if (cb) { cb(); }
			return;
		}
		if (act === 'continue') {
			var next = modalOnClose;
			G.closeModal();
			if (next) { next(); }
			return;
		}
		if (act === 'choice') {
			var idx = parseInt(t.getAttribute('data-idx'), 10);
			var ev = currentEvent;
			var choice = ev && ev.choices[idx];
			if (!choice) { return; }
			var res = G.resolveChoice(S, ev, choice);
			G.renderAll();
			if (res && res.combat) {
				var r = G.combat(S, res.combat);
				if (r && r.win && res.reward) {
					G.resolveChoice(S, ev, { effect: res.reward });
				}
				G.renderAll();
				showCombat(r, closeAndNext);
			} else {
				closeAndNext();
			}
			return;
		}
		if (S === null) { return; }

		if (act === 'cultivate') { G.cultivate(S); G.renderAll(); return; }
		if (act === 'meditate') { G.meditate(S); G.renderAll(); return; }
		if (act === 'explore') {
			var result = G.explore(S, t.getAttribute('data-area'));
			G.renderAll();
			if (result) { showCombat(result, null); }
			return;
		}
		if (act === 'hunt') { showHunt(); return; }
		if (act === 'fight') {
			if (!G.needAction(S)) { G.closeModal(); G.renderAll(); return; }
			G.spendAction(S, 1);
			var cr = G.combat(S, t.getAttribute('data-enemy'));
			G.renderAll();
			showCombat(cr, null);
			return;
		}
		if (act === 'market') { showMarket(); return; }
		if (act === 'buy') { G.buy(S, parseInt(t.getAttribute('data-idx'), 10)); G.renderAll(); showMarket(); return; }
		if (act === 'sell') { G.sell(S, t.getAttribute('data-id'), 1); G.renderAll(); showMarket(); return; }
		if (act === 'refine') { showRefineList(); return; }
		if (act === 'release-gu') {
			var gi = parseInt(t.getAttribute('data-idx'), 10);
			if (S.aperture[gi]) {
				var gd = G.GUS[S.aperture[gi].id];
				S.aperture.splice(gi, 1);
				S.hp = Math.min(S.hp, G.stats(S).maxHp);
				G.log(S, '你把' + (gd ? gd.name : '那只蛊') + '放归山林。从此两不相欠。', 'dim');
				G.renderAll();
			}
			return;
		}
		if (act === 'refine-gu') {
			G.refineGu(S, t.getAttribute('data-id'));
			G.renderAll();
			G.closeModal();
			return;
		}
		if (act === 'item') { showItem(t.getAttribute('data-id'), t.getAttribute('data-from')); return; }
		if (act === 'to-bag') { G.moveToBag(S, t.getAttribute('data-id'), 1); G.closeModal(); G.renderAll(); return; }
		if (act === 'to-inv') { G.moveToInv(S, t.getAttribute('data-id'), 1); G.closeModal(); G.renderAll(); return; }
		if (act === 'use') { G.useItem(S, t.getAttribute('data-id')); G.closeModal(); G.renderAll(); return; }
		if (act === 'drop') {
			G.dropItem(S, t.getAttribute('data-id'), 1);
			G.closeModal(); G.renderAll();
			return;
		}
		if (act === 'endday') {
			G.endDay(S);
			G.fangyuanEncounter(S);
			G.renderAll();
			if (S.pendingEvents.length) { G.showNextEvent(); }
			return;
		}
	});

	/* 点击遮罩关闭（仅非强制弹窗） */
	document.addEventListener('click', function (e) {
		if (e.target && e.target.id === 'modal') {
			var m = el('modal');
			if (m.dataset.closable === '1') {
				var cb = modalOnClose;
				G.closeModal();
				if (cb) { cb(); }
			}
		}
	});

})(window.GUZ);
