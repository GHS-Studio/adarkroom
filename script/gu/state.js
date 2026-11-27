/* 蛊真人 · 逆光阴 —— 状态、存档与数值 */
(function (G) {
	'use strict';

	var SAVE_KEY = 'guzhenren_save_v1';

	G.itemDef = function (id) { return G.ITEMS[id] || null; };

	G.guDef = function (guId) { return G.GUS[guId] || null; };

	G.sellPrice = function (id) {
		var def = G.ITEMS[id];
		if (!def) { return 0; }
		if (def.price) { return def.price; }
		if (def.gu && G.GUS[def.gu]) { return Math.round(G.GUS[def.gu].price * 0.5); }
		return 0.1;
	};

	G.countItem = function (state, id) {
		var n = 0, i;
		for (i = 0; i < state.inventory.length; i++) {
			if (state.inventory[i] && state.inventory[i].id === id) { n += state.inventory[i].count; }
		}
		for (i = 0; i < state.bag.length; i++) {
			if (state.bag[i].id === id) { n += state.bag[i].count; }
		}
		return n;
	};

	G.hasItem = function (state, id) { return G.countItem(state, id) > 0; };

	G.countInv = function (state, id) {
		var n = 0, i;
		for (i = 0; i < state.inventory.length; i++) {
			if (state.inventory[i] && state.inventory[i].id === id) { n += state.inventory[i].count; }
		}
		return n;
	};

	G.removeInv = function (state, id, count) {
		count = count || 1;
		if (G.countInv(state, id) < count) { return false; }
		var need = count, i;
		for (i = 0; i < state.inventory.length && need > 0; i++) {
			var slot = state.inventory[i];
			if (slot && slot.id === id) {
				var take = Math.min(slot.count, need);
				slot.count -= take;
				need -= take;
				if (slot.count <= 0) { state.inventory[i] = null; }
			}
		}
		return true;
	};

	/* 物品栏 ←→ 背包 */
	G.moveToBag = function (state, id, count) {
		count = Math.min(count || 1, G.countInv(state, id));
		if (count <= 0) { return false; }
		var i, merged = false;
		for (i = 0; i < state.bag.length; i++) {
			if (state.bag[i].id === id) { state.bag[i].count += count; merged = true; break; }
		}
		if (!merged) {
			if (state.realm < 6 && G.bagDistinct(state) >= G.START.bagLimit) {
				G.log(state, '背包已满（六转前只能存放十样物品）。', 'bad');
				return false;
			}
			state.bag.push({ id: id, count: count });
		}
		G.removeInv(state, id, count);
		G.log(state, '你把 ' + G.ITEMS[id].name + ' ×' + count + ' 收进了背包。', 'dim');
		return true;
	};

	G.moveToInv = function (state, id, count) {
		var i, inBag = 0;
		for (i = 0; i < state.bag.length; i++) {
			if (state.bag[i].id === id) { inBag += state.bag[i].count; }
		}
		count = Math.min(count || 1, inBag);
		if (count <= 0) { return false; }
		var left = count, j;
		for (j = 0; j < state.inventory.length && left > 0; j++) {
			if (state.inventory[j] && state.inventory[j].id === id) {
				state.inventory[j].count += left; left = 0;
			}
		}
		for (j = 0; j < state.inventory.length && left > 0; j++) {
			if (!state.inventory[j]) {
				state.inventory[j] = { id: id, count: left };
				left = 0;
			}
		}
		var moved = count - left;
		if (moved <= 0) {
			G.log(state, '物品栏已满，装不下更多东西。', 'bad');
			return false;
		}
		/* 从背包扣除 */
		var need = moved;
		for (i = 0; i < state.bag.length && need > 0; i++) {
			if (state.bag[i].id === id) {
				var take = Math.min(state.bag[i].count, need);
				state.bag[i].count -= take;
				need -= take;
				if (state.bag[i].count <= 0) { state.bag.splice(i, 1); i--; }
			}
		}
		G.log(state, '你把 ' + G.ITEMS[id].name + ' ×' + moved + ' 放到手边。', 'dim');
		return true;
	};

	G.bagDistinct = function (state) {
		var seen = {}, n = 0, i;
		for (i = 0; i < state.bag.length; i++) {
			if (!seen[state.bag[i].id]) { seen[state.bag[i].id] = true; n++; }
		}
		return n;
	};

	/* 添加物品：先叠入物品栏，再找空格，最后进背包 */
	G.addItem = function (state, id, count) {
		count = count || 1;
		if (!G.ITEMS[id]) { return false; }
		var i;
		for (i = 0; i < state.inventory.length; i++) {
			if (state.inventory[i] && state.inventory[i].id === id) {
				state.inventory[i].count += count;
				return true;
			}
		}
		for (i = 0; i < state.inventory.length; i++) {
			if (!state.inventory[i]) {
				state.inventory[i] = { id: id, count: count };
				return true;
			}
		}
		for (i = 0; i < state.bag.length; i++) {
			if (state.bag[i].id === id) {
				state.bag[i].count += count;
				return true;
			}
		}
		if (state.realm >= 6 || G.bagDistinct(state) < G.START.bagLimit) {
			state.bag.push({ id: id, count: count });
			return true;
		}
		G.log(state, '背包已满（六转前只能存放十样物品），' + G.ITEMS[id].name + '无处安放。', 'bad');
		return false;
	};

	/* 移除物品，返回是否足够 */
	G.removeItem = function (state, id, count) {
		count = count || 1;
		if (G.countItem(state, id) < count) { return false; }
		var need = count, i, slot;
		for (i = 0; i < state.inventory.length && need > 0; i++) {
			slot = state.inventory[i];
			if (slot && slot.id === id) {
				var take = Math.min(slot.count, need);
				slot.count -= take;
				need -= take;
				if (slot.count <= 0) { state.inventory[i] = null; }
			}
		}
		for (i = 0; i < state.bag.length && need > 0; i++) {
			if (state.bag[i].id === id) {
				var take2 = Math.min(state.bag[i].count, need);
				state.bag[i].count -= take2;
				need -= take2;
				if (state.bag[i].count <= 0) { state.bag.splice(i, 1); i--; }
			}
		}
		return true;
	};

	/* 丢弃：从物品栏优先 */
	G.dropItem = function (state, id, count) {
		count = count || 1;
		if (!G.removeItem(state, id, count)) { return false; }
		G.log(state, '你丢掉了 ' + count + ' 个' + G.ITEMS[id].name + '。', 'dim');
		return true;
	};

	/* ---------------- 玩家数值 ---------------- */
	G.stats = function (state) {
		var atk = 5 + state.realm * 7 + state.stage * 3;
		var def = 2 + state.realm * 4 + state.stage * 2;
		var maxHp = 50 + state.realm * 45 + state.stage * 12;
		var cult = 0, crit = 0, lifesteal = 0, regen = 0, loot = 0;
		var i, gu, d;
		for (i = 0; i < state.aperture.length; i++) {
			gu = state.aperture[i];
			if (gu.weak) { continue; }
			d = G.GUS[gu.id];
			if (!d) { continue; }
			atk += d.atk || 0;
			def += d.def || 0;
			maxHp += d.hp || 0;
			cult += d.cult || 0;
			crit = Math.max(crit, d.crit || 0);
			lifesteal = Math.max(lifesteal, d.lifesteal || 0);
			regen += d.regen || 0;
			loot = Math.max(loot, d.loot || 0);
		}
		return { atk: atk, def: def, maxHp: maxHp, cult: cult, crit: crit, lifesteal: lifesteal, regen: regen, loot: loot };
	};

	G.capacity = function (state) {
		return 2 + (state.realm - 1) * 3 + state.stage;
	};

	G.zhenyuanMax = function (state) {
		return Math.round(G.APTITUDES[state.aptitude].rate * 100);
	};

	G.expIndex = function (state) { return (state.realm - 1) * 4 + state.stage; };

	G.nextExp = function (state) {
		var idx = G.expIndex(state) + 1;
		if (idx >= G.EXP.length) { return null; }
		return G.EXP[idx];
	};

	G.realmCap = function (state) { return G.APTITUDES[state.aptitude].cap; };

	/* 是否可以继续突破大境界 */
	G.canRealmUp = function (state) {
		var nextRealm = state.realm + 1;
		if (nextRealm > G.realmCap(state)) {
			if (nextRealm === 3 && state.flags.ranshouUsed) { return true; }
			return false;
		}
		return true;
	};

	/* 尝试突破一层（小境界或大境界） */
	G.tryBreakthrough = function (state, force) {
		var need = G.nextExp(state);
		if (need === null) {
			G.log(state, '你的修为已至当前境界的尽头。', 'dim');
			return false;
		}
		if (!force && state.exp < need) {
			G.log(state, '修为未足，尚需 ' + (need - state.exp) + ' 点修为方能冲击下一层。', 'bad');
			return false;
		}
		if (state.stage < 3) {
			state.stage += 1;
		} else {
			if (!G.canRealmUp(state)) {
				G.log(state, '资质所限，' + G.REALMS[state.realm].name + '巅峰已是你的尽头。除非得人兽葬生蛊逆天改命，否则终生无望。', 'bad');
				return false;
			}
			state.realm += 1;
			state.stage = 0;
		}
		state.exp = Math.max(state.exp, G.EXP[G.expIndex(state)]);
		if (state.zhenyuan > G.zhenyuanMax(state)) { state.zhenyuan = G.zhenyuanMax(state); }
		G.log(state, '空窍轰鸣，真元翻涌——你晋升为 ' + G.stageName(state.realm, state.stage) + '，' +
			G.REALMS[state.realm].essence + '流转不息。', 'good');
		if (state.realm >= 6) {
			G.log(state, '六转之后，背包再无尽数。', 'good');
		}
		return true;
	};

	/* ---------------- 炼丹 / 炼蛊 ---------------- */
	G.refineGu = function (state, itemId) {
		var item = G.ITEMS[itemId];
		if (!item || item.kind !== 'gu') { return false; }
		var guId = item.gu;
		if (state.aperture.length >= G.capacity(state)) {
			G.log(state, '空窍蛊位已满（' + G.capacity(state) + ' 位），需提升修为才能再容新蛊。', 'bad');
			return false;
		}
		var d = G.GUS[guId];
		var cost = d.rank <= 1 ? 8 : d.rank === 2 ? 40 : d.rank === 3 ? 300 : 1500;
		if (state.stones < cost) {
			G.log(state, '炼化' + d.name + '需 ' + cost + ' 块元石，你的元石不足。', 'bad');
			return false;
		}
		if (!G.removeItem(state, itemId, 1)) { return false; }
		state.stones -= cost;
		state.aperture.push({ id: guId, weak: false });
		G.log(state, '真元灌入蛊身，' + d.name + '的意志被抹去，化作一道流光没入空窍。（耗 ' + cost + ' 元石）', 'good');
		return true;
	};

	/* ---------------- 每日结算 ---------------- */
	G.dailyUpkeep = function (state) {
		var i, gu, d, feed, lines = [];
		for (i = 0; i < state.aperture.length; i++) {
			gu = state.aperture[i];
			d = G.GUS[gu.id];
			if (!d) { continue; }
			feed = d.feed || {};
			var fed = false;
			if (feed.stones === 0 && !feed.item) {
				gu.weak = false; continue;
			}
			if (feed.item && G.countInv(state, feed.item) >= (feed.itemCount || 1)) {
				G.removeInv(state, feed.item, feed.itemCount || 1);
				fed = true;
				lines.push(d.name + ' 食用了 ' + (feed.itemCount || 1) + ' 份' + G.ITEMS[feed.item].name + '。');
			} else if (feed.stones && state.stones >= feed.stones) {
				state.stones -= feed.stones;
				fed = true;
				lines.push(d.name + ' 消耗了 ' + feed.stones + ' 块元石。');
			}
			gu.weak = !fed;
			if (!fed) {
				lines.push(d.name + ' 饥饿虚弱，暂时无法催动。');
			}
		}
		/* 真元自然回复 */
		var nat = Math.max(2, Math.round(G.zhenyuanMax(state) * 0.12));
		state.zhenyuan = Math.min(G.zhenyuanMax(state), state.zhenyuan + nat);
		return lines;
	};

	/* ---------------- 存档 ---------------- */
	G.save = function (state) {
		try {
			state.savedAt = Date.now();
			localStorage.setItem(SAVE_KEY, JSON.stringify(state));
			return true;
		} catch (e) { return false; }
	};

	G.load = function () {
		try {
			var raw = localStorage.getItem(SAVE_KEY);
			if (!raw) { return null; }
			var s = JSON.parse(raw);
			if (!s || !s.aptitude || !s.inventory) { return null; }
			return s;
		} catch (e) { return null; }
	};

	G.clearSave = function () {
		try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
	};

	G.hasSave = function () {
		try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
	};

	/* ---------------- 创建角色 ---------------- */
	G.createPlayer = function (nickname, aptKey) {
		var apt = G.APTITUDES[aptKey] || G.APTITUDES['丙'];
		var state = {
			version: 1,
			nickname: nickname || '无名蛊师',
			aptitude: apt.key,
			realm: 1,
			stage: 0,
			exp: 0,
			zhenyuan: Math.round(apt.rate * 100),
			stones: G.START.stones,
			immortalStones: 0,
			hands: 1,
			hp: 95,
			day: 1,
			actions: 3,
			inventory: [null, null, null, null],
			bag: [],
			aperture: [],
			flags: {},
			storyDone: [],
			fyAnnounced: [],
			fyPower: 15,
			pendingEvents: [],
			log: []
		};
		G.log(state, '—— 蛊真人 · 逆光阴 ——', 'title');
		G.log(state, '你睁开眼时，正站在青茅山下。山风掠过，花海中光点浮动。', 'story');
		G.log(state, '这一天，古月山寨开窍大典。而你，记得另一个五百年。', 'story');
		G.log(state, '开窍大典上，希望蛊化作光点投入你的体内，开辟空窍，凝聚真元海。你的资质是' + apt.label + '。', 'good');
		G.log(state, '同一天，古月方源也睁开了眼睛——他重生了。故事，照旧开始。', 'fy');
		return state;
	};

	/* 日志 */
	G.log = function (state, text, kind) {
		state.log.unshift({ text: text, kind: kind || 'normal' });
		if (state.log.length > 120) { state.log.length = 120; }
	};

})(window.GUZ);
