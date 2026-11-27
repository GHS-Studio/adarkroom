/* 蛊真人 · 逆光阴 —— 玩法逻辑：修炼、探索、战斗、日结、事件 */
(function (G) {
	'use strict';

	G.season = function (state) {
		return G.SEASONS[Math.floor((state.day - 1) / 90) % 4];
	};

	G.needAction = function (state) {
		if (state.actions <= 0) {
			G.log(state, '今日精力已尽，该歇息了。（结束今日可恢复行动）', 'bad');
			return false;
		}
		return true;
	};

	G.spendAction = function (state, n) {
		state.actions -= (n || 1);
		if (state.actions < 0) { state.actions = 0; }
	};

	function rand(a, b) { return a + Math.random() * (b - a); }
	function randInt(a, b) { return Math.floor(rand(a, b + 1)); }

	/* ---------------- 修炼 ---------------- */
	G.cultivate = function (state) {
		if (!G.needAction(state)) { return; }
		var cost = 1;
		if (state.stones < cost) {
			G.log(state, '修炼需要 ' + cost + ' 块元石汲取天然真元，你的元石不足。', 'bad');
			return;
		}
		if (state.zhenyuan < 8) {
			G.log(state, '真元将尽，先打坐吐纳或喂蛊再修炼吧。', 'bad');
			return;
		}
		state.stones -= cost;
		state.zhenyuan -= 8;
		var st = G.stats(state);
		var gain = 2 + Math.round(G.APTITUDES[state.aptitude].rate * 5) + st.cult + randInt(0, 2);
		state.exp += gain;
		G.spendAction(state, 1);
		G.log(state, '你以元石汲取天然真元，温养空窍，修为 +' + gain + '。', 'good');
		G.autoBreakthrough(state);
	};

	G.autoBreakthrough = function (state) {
		var guard = 0;
		while (guard++ < 4) {
			var need = G.nextExp(state);
			if (need === null || state.exp < need) { break; }
			var isRealmUp = state.stage === 3;
			if (isRealmUp && !G.canRealmUp(state)) { break; }
			if (!G.tryBreakthrough(state)) { break; }
			if (state.actions > 0) { /* 突破不耗行动 */ }
		}
	};

	G.meditate = function (state) {
		if (!G.needAction(state)) { return; }
		var st = G.stats(state);
		var before = state.zhenyuan;
		state.zhenyuan = Math.min(G.zhenyuanMax(state), state.zhenyuan + 25);
		state.hp = Math.min(st.maxHp, state.hp + 12 + state.realm * 3);
		G.spendAction(state, 1);
		G.log(state, '你盘膝打坐，真元回复至 ' + state.zhenyuan + '%（+' + (state.zhenyuan - before) + '%），气血亦渐复。', 'good');
	};

	/* ---------------- 探索 ---------------- */
	G.explore = function (state, area) {
		if (!G.needAction(state)) { return null; }
		area = area || 'sect';
		G.spendAction(state, 1);
		var pool = G.EXPLORE[area] || G.EXPLORE.sect;
		var total = 0, i;
		for (i = 0; i < pool.length; i++) { total += pool[i].w; }
		var r = Math.random() * total, pick = pool[0];
		for (i = 0; i < pool.length; i++) {
			r -= pool[i].w;
			if (r <= 0) { pick = pool[i]; break; }
		}
		G.log(state, pick.text, 'story');
		if (pick.stones) {
			var n = randInt(pick.stones[0], pick.stones[1]);
			state.stones += n;
			G.log(state, '获得 ' + n + ' 块元石。', 'good');
		}
		if (pick.items) {
			for (var id in pick.items) {
				if (pick.items.hasOwnProperty(id)) {
					if (G.addItem(state, id, pick.items[id])) {
						G.log(state, '获得 ' + G.ITEMS[id].name + ' ×' + pick.items[id] + '。', 'good');
					}
				}
			}
		}
		if (pick.combat) {
			return G.combat(state, pick.combat);
		}
		return null;
	};

	/* ---------------- 战斗 ---------------- */
	function bestAttackGu(state) {
		var best = null, i, gu, d;
		for (i = 0; i < state.aperture.length; i++) {
			gu = state.aperture[i];
			if (gu.weak) { continue; }
			d = G.GUS[gu.id];
			if (!d || !d.power) { continue; }
			if (state.zhenyuan < (d.cost || 0)) { continue; }
			if (!best || d.power > G.GUS[best.id].power) { best = gu; }
		}
		return best;
	}

	G.combat = function (state, enemyId) {
		var base = G.ENEMIES[enemyId];
		if (!base) { return null; }
		var enemy = { id: enemyId, name: base.name, hp: base.hp, atk: base.atk, def: base.def, maxHp: base.hp };
		var st = G.stats(state);
		var lines = ['你与' + enemy.name + '狭路相逢。'];
		var round = 0, win = false;
		while (round < 24) {
			round++;
			/* 玩家出手 */
			var dmg = st.atk + rand(-2, 3);
			var used = bestAttackGu(state);
			var extra = '';
			if (used) {
				var gd = G.GUS[used.id];
				dmg += gd.power + state.realm * 2;
				state.zhenyuan = Math.max(0, state.zhenyuan - (gd.cost || 0));
				extra = '，' + gd.name + '催出的光华随之而至';
			}
			var crit = Math.random() < st.crit;
			if (crit) { dmg *= 1.8; }
			dmg = Math.max(1, Math.round(dmg - enemy.def * 0.6));
			enemy.hp -= dmg;
			lines.push('第' + round + '回合：你' + (crit ? '觑得破绽，重创' : '出手') + '，' + enemy.name + '受创 ' + dmg + ' 点' + extra + '。');
			if (st.lifesteal > 0) {
				var heal = Math.round(dmg * st.lifesteal);
				state.hp = Math.min(st.maxHp, state.hp + heal);
				lines.push('血月之力回涌，你回复 ' + heal + ' 点气血。');
			}
			if (enemy.hp <= 0) { win = true; break; }
			/* 敌人反击 */
			var dodge = false, j, gg;
			for (j = 0; j < state.aperture.length; j++) {
				gg = state.aperture[j];
				if (!gg.weak && G.GUS[gg.id] && G.GUS[gg.id].dodge && Math.random() < G.GUS[gg.id].dodge) {
					dodge = true; break;
				}
			}
			var edmg = Math.max(1, Math.round(enemy.atk + rand(-2, 2) - st.def * 0.6));
			if (dodge) {
				lines.push(enemy.name + '扑了个空，你借隐鳞蛊遁开身形。');
			} else {
				state.hp -= edmg;
				lines.push(enemy.name + '反扑，你损血 ' + edmg + ' 点。');
			}
			if (state.hp <= 0) { break; }
		}

		var result = { win: win, lines: lines, enemy: enemy, rewards: [] };
		if (win) {
			var stones = randInt(base.stones[0], base.stones[1]);
			if (st.loot > 0) { stones = Math.round(stones * (1 + st.loot)); }
			state.stones += stones;
			state.exp += base.exp;
			result.rewards.push('元石 +' + stones);
			result.rewards.push('修为 +' + base.exp);
			if (base.drop && Math.random() < (base.boss ? 1 : 0.65)) {
				if (G.addItem(state, base.drop, 1)) {
					result.rewards.push(G.ITEMS[base.drop].name + ' ×1');
				}
			}
			G.log(state, '你击杀了' + enemy.name + '。' + result.rewards.join('，') + '。', 'good');
		} else {
			state.hp = 1;
			var lost = Math.floor(state.stones / 2);
			state.stones -= lost;
			result.rewards.push('重伤败退，散落元石 -' + lost);
			G.log(state, '你被' + enemy.name + '重伤，狼狈逃回山寨。', 'bad');
		}
		result.hpAfter = state.hp;
		result.zhenyuanAfter = state.zhenyuan;
		return result;
	};

	/* ---------------- 日结 ---------------- */
	G.endDay = function (state) {
		state.day += 1;
		state.actions = G.START.actionsPerDay;
		var lines = G.dailyUpkeep(state);
		var st = G.stats(state);
		state.hp = Math.min(st.maxHp, state.hp + 15);
		G.log(state, '—— 第 ' + state.day + ' 天 · ' + G.season(state) + ' ——', 'title');
		for (var i = 0; i < lines.length; i++) {
			G.log(state, lines[i], 'dim');
		}
		G.updateFangyuan(state);
		G.log(state, '你歇下。真元在空窍中缓缓流转。', 'dim');
		G.checkStory(state);
		return state;
	};

	G.updateFangyuan = function (state) {
		state.fyPower = Math.round(15 + state.day * 0.85);
		var i, e;
		for (i = 0; i < G.FANGYUAN.length; i++) {
			e = G.FANGYUAN[i];
			if (state.day >= e.day && state.fyAnnounced.indexOf(e.day) < 0) {
				state.fyAnnounced.push(e.day);
				G.log(state, '【方源】' + e.text, 'fy');
			}
		}
	};

	/* 方源的“魔头行径”：可能牵连到玩家 */
	G.fangyuanEncounter = function (state) {
		if (state.day < 27) { return; }
		if (Math.random() > 0.05) { return; }
		if (state.stones <= 0) { return; }
		var st = G.stats(state);
		if (state.fyPower < st.atk * 2.2) { return; }
		state.stones -= 1;
		G.log(state, '【方源】拦路：“打劫，一块元石。”你掂量了一下彼此的实力，交钱走人。', 'fy');
	};

	/* ---------------- 主线事件 ---------------- */
	G.checkStory = function (state) {
		var i, e;
		for (i = 0; i < G.EVENTS.length; i++) {
			e = G.EVENTS[i];
			if (state.day >= e.day && state.storyDone.indexOf(e.id) < 0) {
				state.storyDone.push(e.id);
				state.pendingEvents.push(e.id);
			}
		}
	};

	G.getEvent = function (id) {
		for (var i = 0; i < G.EVENTS.length; i++) {
			if (G.EVENTS[i].id === id) { return G.EVENTS[i]; }
		}
		return null;
	};

	G.canAfford = function (state, effect) {
		if (!effect) { return true; }
		if (effect.stones && effect.stones < 0 && state.stones < -effect.stones) { return false; }
		if (effect.buyRenshou && state.stones < 3000) { return false; }
		return true;
	};

	/* 执行事件选项，返回 {combat, reward} 或 null */
	G.resolveChoice = function (state, ev, choice) {
		if (!choice) { return null; }
		var eff = choice.effect || {};
		if (!G.canAfford(state, eff)) {
			G.log(state, '元石不足，此路难行。', 'bad');
			return null;
		}
		var deferCombat = null, reward = null;
		if (eff.stones) {
			state.stones += eff.stones;
			G.log(state, (eff.stones > 0 ? '获得 ' : '耗费 ') + Math.abs(eff.stones) + ' 块元石。', eff.stones > 0 ? 'good' : 'dim');
		}
		if (eff.exp) {
			state.exp += eff.exp;
			G.log(state, '修为 +' + eff.exp + '。', 'good');
			G.autoBreakthrough(state);
		}
		if (eff.items) {
			for (var id in eff.items) {
				if (eff.items.hasOwnProperty(id)) {
					if (G.addItem(state, id, eff.items[id])) {
						G.log(state, '获得 ' + G.ITEMS[id].name + ' ×' + eff.items[id] + '。', 'good');
					}
				}
			}
		}
		if (eff.gu) {
			var gd = G.GUS[eff.gu];
			if (!gd) { return null; }
			if (state.aperture.length < G.capacity(state)) {
				state.aperture.push({ id: eff.gu, weak: false });
				G.log(state, '炼化成功：' + gd.name + '没入你的空窍。', 'good');
			} else if (G.addItem(state, G.guItemId(eff.gu), 1)) {
				G.log(state, '空窍蛊位已满，' + gd.name + '被收入背包。', 'dim');
			}
		}
		if (eff.hp) {
			var st = G.stats(state);
			state.hp = Math.max(0, Math.min(st.maxHp, state.hp + eff.hp));
			G.log(state, (eff.hp > 0 ? '气血回复 ' : '气血损耗 ') + Math.abs(eff.hp) + ' 点。', eff.hp > 0 ? 'good' : 'bad');
		}
		if (eff.flag) {
			state.flags[eff.flag] = true;
		}
		if (eff.breakthrough) {
			var target = state.stage < 3 ? '下一层' : G.REALMS[state.realm + 1] ? G.REALMS[state.realm + 1].name : '更高境界';
			G.log(state, '你屏息凝神，试图冲击' + target + '……', 'dim');
			if (G.tryBreakthrough(state)) { /* 已记录 */ }
		}
		if (eff.gamble) {
			var pool = ['gu_baiShi', 'gu_yuPi', 'gu_jiuChong', 'gu_yueMang'];
			if (Math.random() < 0.35) {
				var got = pool[randInt(0, pool.length - 1)];
				if (G.addItem(state, got, 1)) {
					G.log(state, '石皮剥落，一只' + G.ITEMS[got].name + '从紫金石中醒来！', 'good');
				}
			} else {
				G.log(state, '紫金石应声裂开，里面空空如也。赌石十赌九输，古人诚不我欺。', 'dim');
			}
		}
		if (eff.sellGu) {
			var idx = -1, i;
			for (i = 0; i < state.aperture.length; i++) {
				if (state.aperture[i].id === eff.sellGu) { idx = i; break; }
			}
			if (idx >= 0) {
				var sold = G.GUS[state.aperture[idx].id];
				state.aperture.splice(idx, 1);
				G.log(state, '你卖出了' + sold.name + '。', 'dim');
			}
		}
		if (eff.buyRenshou) {
			if (state.stones >= 600) {
				state.stones -= 600;
				G.addItem(state, 'renShou', 1);
				G.log(state, '你花去六百块元石，换来一枚人兽葬生蛊。', 'good');
			} else {
				G.log(state, '你凑不齐六百块元石，黑袍蛊师冷笑一声，收起秘方。', 'bad');
			}
		}
		if (eff.ranshouBreak) {
			if (G.countItem(state, 'renShou') > 0 && state.realm === 2 && state.stage === 3) {
				G.removeItem(state, 'renShou', 1);
				state.realm = 3;
				state.stage = 0;
				state.flags.ranshouUsed = true;
				state.exp = Math.max(state.exp, G.EXP[8]);
				G.log(state, '人兽葬生蛊入体，剧痛撕裂四肢百骸。空窍中赤铁化银——你晋升三转初阶，白银真元照彻空窍！', 'good');
			} else if (state.realm >= 3) {
				G.log(state, '你已是三转，无需再借外物。', 'dim');
			} else {
				G.log(state, '条件不足：需二转巅峰修为，并备好人兽葬生蛊。', 'bad');
			}
		}
		if (eff.log) {
			G.log(state, eff.log, 'story');
		}
		if (eff.combat) {
			deferCombat = eff.combat;
			reward = eff.combatReward || null;
		}
		return deferCombat ? { combat: deferCombat, reward: reward } : null;
	};

	/* ---------------- 坊市 ---------------- */
	G.buy = function (state, index) {
		var entry = G.SHOP_BUY[index];
		if (!entry) { return false; }
		if (state.stones < entry.price) {
			G.log(state, '元石不足，买不起' + G.ITEMS[entry.id].name + '。', 'bad');
			return false;
		}
		state.stones -= entry.price;
		if (G.addItem(state, entry.id, entry.count)) {
			G.log(state, '你买下了' + entry.label + '（-' + entry.price + ' 元石）。', 'good');
		}
		return true;
	};

	G.sell = function (state, id, count) {
		var def = G.ITEMS[id];
		if (!def) { return false; }
		var unit = G.sellPrice(id);
		if (unit <= 0) {
			G.log(state, '这东西卖不出价钱。', 'dim');
			return false;
		}
		var have = G.countItem(state, id);
		count = Math.min(count || 1, have);
		if (count <= 0) { return false; }
		G.removeItem(state, id, count);
		var gain = Math.max(1, Math.round(unit * count));
		state.stones += gain;
		G.log(state, '你卖出 ' + def.name + ' ×' + count + '，得 ' + gain + ' 块元石。', 'good');
		return true;
	};

	/* ---------------- 使用物品 ---------------- */
	G.useItem = function (state, id) {
		var def = G.ITEMS[id];
		if (!def) { return; }
		if (def.kind === 'gu') {
			G.refineGu(state, id);
			return;
		}
		if (id === 'renShou') {
			if (state.realm === 2 && state.stage === 3) {
				G.removeItem(state, id, 1);
				state.realm = 3;
				state.stage = 0;
				state.flags.ranshouUsed = true;
				state.exp = Math.max(state.exp, G.EXP[8]);
				G.log(state, '人兽葬生蛊入体，剧痛撕裂四肢百骸。空窍中赤铁化银——你晋升三转初阶，白银真元照彻空窍！', 'good');
			} else {
				G.log(state, '需二转巅峰修为，方能以人兽葬生蛊强行破境。', 'dim');
			}
			return;
		}
		if (id === 'purpleGold') {
			G.removeItem(state, id, 1);
			var pool = ['gu_baiShi', 'gu_yuPi', 'gu_xueYue'];
			if (Math.random() < 0.3) {
				var got = pool[randInt(0, pool.length - 1)];
				G.addItem(state, got, 1);
				G.log(state, '紫金石裂开，一只' + G.ITEMS[got].name + '破石而出！', 'good');
			} else {
				G.log(state, '紫金石碎裂，里头只有一捧紫金色的沙。', 'dim');
			}
			return;
		}
		if (id === 'petal') {
			G.removeItem(state, id, 1);
			state.zhenyuan = Math.min(G.zhenyuanMax(state), state.zhenyuan + 3);
			G.log(state, '你嚼下一片月兰花瓣，真元微复。', 'dim');
			return;
		}
		if (id === 'wine' || id === 'monkeyWine') {
			G.removeItem(state, id, 1);
			var st = G.stats(state);
			state.zhenyuan = Math.min(G.zhenyuanMax(state), state.zhenyuan + 6);
			state.hp = Math.min(st.maxHp, state.hp + 8);
			G.log(state, '你饮下一口' + def.name + '，气血与真元皆暖。', 'good');
			return;
		}
		G.log(state, def.desc, 'dim');
	};

})(window.GUZ);
