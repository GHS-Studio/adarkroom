/* 蛊真人 · 逆光阴 —— 启动 */
(function (G) {
	'use strict';

	function boot() {
		var save = G.load();
		if (save) {
			G.bindState(save);
			G.renderAll();
			G.toast('已读取存档');
			if (save.pendingEvents && save.pendingEvents.length) {
				G.showNextEvent();
			}
		} else {
			G.showCreation();
		}

		var btnSave = document.getElementById('btn-save');
		var btnLoad = document.getElementById('btn-load');
		var btnReset = document.getElementById('btn-reset');

		if (btnSave) {
			btnSave.addEventListener('click', function () {
				var s = G.getState();
				if (!s) { G.toast('尚未开辟空窍'); return; }
				if (G.save(s)) { G.toast('已存档'); } else { G.toast('存档失败'); }
			});
		}
		if (btnLoad) {
			btnLoad.addEventListener('click', function () {
				var s = G.load();
				if (!s) { G.toast('没有可读取的存档'); return; }
				G.bindState(s);
				G.renderAll();
				G.toast('已读档');
				if (s.pendingEvents && s.pendingEvents.length) {
					G.showNextEvent();
				}
			});
		}
		if (btnReset) {
			btnReset.addEventListener('click', function () {
				var s = G.getState();
				if (!s) { G.showCreation(); return; }
				G.confirmReset();
			});
		}
	}

	if (document.readyState === 'complete' || document.readyState === 'interactive') {
		setTimeout(boot, 0);
	} else {
		window.addEventListener('DOMContentLoaded', boot);
	}
})(window.GUZ);
