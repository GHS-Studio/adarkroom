		// ---------------------------------------------------------------------------
		// Auto language detection.
		//
		// Several independent signals can reveal the user's language:
		//   1. navigator.languages / navigator.language  (client-side Accept-Language)
		//   2. Intl.* locale                              (OS / browser region)
		//   3. speechSynthesis voices                     (installed TTS languages)
		//   4. installed system fonts                     (CJK fonts reveal script)
		//   5. the Accept-Language request header         (fetched from the dev server)
		//
		// If two or more of these signals agree on the same *supported* language,
		// redirect to "?lang=<code>" so the existing loader picks the right
		// translation. An explicit "?lang=" in the URL or a stored localStorage
		// choice always wins and short-circuits detection (no redirect loops).
		// ---------------------------------------------------------------------------
		(function () {
			function getUrlLang() {
				var m = /[\?&]lang=([^&;]+?)(&|#|;|$)/.exec(location.search);
				return m ? decodeURIComponent(m[1].replace(/\+/g, '%20')) : null;
			}
			function getStoredLang() {
				try { return localStorage.lang || null; } catch (e) { return null; }
			}

			// Map a BCP-47 / browser tag to one of the project's lang codes,
			// or null when the language isn't supported.
			function normalizeLang(tag) {
				if (!tag) { return null; }
				tag = String(tag).toLowerCase().replace(/_/g, '-');
				if (tag === 'zh' || tag.indexOf('zh-hans') === 0 ||
					tag === 'zh-cn' || tag === 'zh-sg' || tag === 'zh-my') { return 'zh_cn'; }
				if (tag.indexOf('zh-hant') === 0 ||
					tag === 'zh-tw' || tag === 'zh-hk' || tag === 'zh-mo') { return 'zh_tw'; }
				if (tag === 'pt-br') { return 'pt_br'; }
				if (tag === 'lt-lt' || tag === 'lt') { return 'lt_LT'; }
				if (tag === 'no' || tag === 'nb' || tag === 'nn') { return 'nb'; }
				var primary = tag.split('-')[0];
				return (typeof langs != 'undefined' && langs[primary]) ? primary : null;
			}

			var redirected = false;
			var votes = {};        // lang code -> number of agreeing signals
			var counted = {};      // signal name -> already voted

			function addVote(signal, l) {
				if (redirected || !l || counted[signal]) { return; }
				if (typeof langs == 'undefined' || !langs[l]) { return; }
				counted[signal] = true;
				votes[l] = (votes[l] || 0) + 1;
				evaluate();
			}

			function evaluate() {
				if (redirected) { return; }
				var best = null, bestN = 0, tie = false;
				for (var k in votes) {
					if (votes[k] > bestN) { bestN = votes[k]; best = k; tie = false; }
					else if (votes[k] === bestN) { tie = true; }
				}
				// Need an unambiguous winner with at least 2 agreeing signals.
				// English is the default, so never redirect to it (needless reload).
				if (best && bestN >= 2 && !tie && best !== 'en') {
					redirectTo(best);
				}
			}

			function redirectTo(l) {
				if (redirected) { return; }
				redirected = true;
				var href = document.location.href;
				var hash = '';
				var hi = href.indexOf('#');
				if (hi !== -1) { hash = href.slice(hi); href = href.slice(0, hi); }
				var sep = href.indexOf('?') !== -1 ? '&' : '?';
				// replace() keeps the redirect out of history (no back-button loop)
				window.location.replace(href + sep + 'lang=' + l + hash);
			}

			// Only detect when the user hasn't already chosen a language.
			if (getUrlLang() || getStoredLang()) { return; }

			// --- Signal 1: navigator languages (primary preference) ---
			var nav = (navigator.languages && navigator.languages[0]) ||
				navigator.language || navigator.userLanguage || navigator.browserLanguage;
			addVote('navigator', normalizeLang(nav));

			// --- Signal 2: Intl locale (OS / browser region setting) ---
			var intl = null;
			try {
				if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
					intl = Intl.DateTimeFormat().resolvedOptions().locale;
				}
			} catch (e) {}
			addVote('intl', normalizeLang(intl));

			// --- Signal 3: installed system fonts (CJK script detection) ---
			addVote('fonts', detectLangFromFonts());

			// --- Signal 4: speech synthesis voices ---
			var voiceLang = detectLangFromVoices();
			if (voiceLang) { addVote('voices', voiceLang); }
			if ('speechSynthesis' in window && !counted['voices']) {
				// voices often load asynchronously
				try {
					speechSynthesis.addEventListener('voiceschanged', function () {
						if (!counted['voices']) {
							var v = detectLangFromVoices();
							if (v) { addVote('voices', v); }
						}
					});
				} catch (e) {}
			}

			// --- Signal 5: Accept-Language header (best-effort, dev server only) ---
			if (window.fetch && /^https?:$/.test(location.protocol)) {
				fetch('api/accept-language', { cache: 'no-store' })
					.then(function (r) { return r.ok ? r.json() : null; })
					.then(function (d) {
						if (d && d.acceptLanguage) {
							var first = String(d.acceptLanguage).split(',')[0].split(';')[0];
							addVote('accept-language', normalizeLang(first));
						}
					})
					.catch(function () { /* static host: silently skip this signal */ });
			}

			// Standard font-existence probe: measure a string with baseline fonts
			// vs. with the candidate font prepended; a different width means the
			// font is installed.
			function isFontAvailable(font) {
				try {
					var base = ['monospace', 'sans-serif', 'serif'];
					var test = 'mmmmmmmmmmlli';
					var d = document.createElement('div');
					d.style.cssText = 'position:absolute;left:-9999px;top:-9999px;font-size:200px;width:auto;height:auto;line-height:normal;margin:0;padding:0;white-space:nowrap;';
					var spans = [];
					for (var i = 0; i < base.length; i++) {
						var s = document.createElement('span');
						s.style.fontFamily = base[i];
						s.appendChild(document.createTextNode(test));
						d.appendChild(s);
						spans.push(s);
					}
					document.documentElement.appendChild(d);
					var widths = [];
					for (var j = 0; j < spans.length; j++) { widths.push(spans[j].offsetWidth); }
					var found = false;
					for (var k = 0; k < base.length && !found; k++) {
						var s2 = document.createElement('span');
						s2.style.fontFamily = "'" + font + "'," + base[k];
						s2.appendChild(document.createTextNode(test));
						d.appendChild(s2);
						if (s2.offsetWidth !== widths[k]) { found = true; }
					}
					document.documentElement.removeChild(d);
					return found;
				} catch (e) { return false; }
			}

			function detectLangFromFonts() {
				var groups = [
					{ lang: 'zh_cn', fonts: ['Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', 'SimHei', 'STHeiti', 'Source Han Sans SC', 'Noto Sans CJK SC'] },
					{ lang: 'zh_tw', fonts: ['Microsoft JhengHei', 'PingFang TC', 'Heiti TC', 'LiHei Pro', 'Source Han Sans TC', 'Noto Sans CJK TC'] },
					{ lang: 'ja',    fonts: ['Yu Gothic', 'Meiryo', 'Hiragino Sans', 'MS PGothic', 'Yu Mincho', 'Source Han Sans JP', 'Noto Sans CJK JP'] },
					{ lang: 'ko',    fonts: ['Malgun Gothic', 'Apple SD Gothic Neo', 'Nanum Gothic', 'Source Han Sans KR', 'Noto Sans CJK KR'] }
				];
				var best = null, bestN = 0;
				for (var g = 0; g < groups.length; g++) {
					var n = 0;
					for (var f = 0; f < groups[g].fonts.length; f++) {
						if (isFontAvailable(groups[g].fonts[f])) { n++; }
					}
					if (n > bestN) { bestN = n; best = groups[g].lang; }
				}
				return bestN > 0 ? best : null;
			}

			function detectLangFromVoices() {
				try {
					if (!('speechSynthesis' in window)) { return null; }
					var voices = speechSynthesis.getVoices() || [];
					if (!voices.length) { return null; }
					var counts = {};
					var def = null;
					for (var i = 0; i < voices.length; i++) {
						var l = normalizeLang(voices[i].lang);
						if (!l) { continue; }
						counts[l] = (counts[l] || 0) + 1;
						if (voices[i].default && !def) { def = l; }
					}
					if (def) { return def; }
					var best = null, bestN = 0;
					for (var k in counts) {
						if (counts[k] > bestN) { bestN = counts[k]; best = k; }
					}
					return best;
				} catch (e) { return null; }
			}
		})();
