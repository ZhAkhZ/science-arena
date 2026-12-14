// Rooms for the browser version of Science Arena.
// The PeerJS server only introduces the two browsers to each other; the fight
// itself goes straight from one to the other over WebRTC. Many home routers and
// providers forbid that, so there is a second road: open message servers (MQTT)
// that pass every packet on. Both roads are tried at once, the straight one wins
// if it is there in time. Who has started through a server goes on looking for the
// straight road and moves over to it in the middle of the game (better()).
// The game (systems/web_link.gd) calls these functions
// every frame and reads what has happened.
window.SA = (() => {
	const PREFIX = 'science-arena-nis-';
	const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478', 'stun:global.stun.twilio.com:3478'] }], sdpSemantics: 'unified-plan' };
	// When a router forbids the straight road, a TURN server passes the packets on. This
	// address (E:/GameJam/cloudflare/worker.js) lends the access to it for one hour.
	// Empty = the game does without.
	const TURN = 'https://science-arena-turn.shotydelaesh.workers.dev/';
	// measured with 40 messages a second: HiveMQ passes all of them on in 0.09 s, EMQX lets
	// only ten through and the rest wait for seconds. It is the last resort, with few messages
	const POSTS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt-dashboard.com:8884/mqtt', 'wss://broker-cn.emqx.io:8084/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
	const slow = (url) => url.includes('emqx');
	const STRAIGHT_FIRST = 3000;                                               // ms: how long the straight road may take
	const query = new URLSearchParams(location.search);
	const only = query.get('road') || '';                                      // ?road=post, ?road=straight, ?road=up (server first, then straight), ?road=turn (server first, then only TURN), for tests
	const later = only === 'up' || only === 'turn';                            // tests: no PeerJS, begin with the message server
	const stuns = ICE.iceServers;
	let lent = null, lent_at = -1e9;
	// never fails and never takes longer than three seconds
	function lend() {
		const url = location.hostname === 'localhost' && query.get('turn') || TURN;
		if (!url) return Promise.resolve();
		if (lent && performance.now() - lent_at < 1500000) return lent;
		lent_at = performance.now();
		const asked = fetch(url, { signal: AbortSignal.timeout(8000) }).then((r) => r.json()).then((j) => {
			const list = (j.iceServers || []).map((s) => Object.assign({}, s, { urls: [].concat(s.urls).filter((u) => u.startsWith('turn') && !/:(53|5349)(\D|$)|:(3478|80)\?transport=tcp/.test(u)) })).filter((s) => s.urls.length);
			if (!list.length) throw new Error('no servers');
			ICE.iceServers = stuns.concat(list);
		}).catch(() => { lent = null; });
		return lent = Promise.race([asked, new Promise((r) => setTimeout(r, 3000))]);
	}
	let peer = null, conn = null, fast = null, events = [], ping = 0, pinger = 0, born = 0, opened = false, heard = 0;

	const push = (kind, data) => { if (events.length < 5000) events.push(kind + (data || '')); };
	const toText = (buf) => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); };
	const toBytes = (text) => { const s = atob(text), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };

	function incoming(kind, data) {
		heard = performance.now();
		if (typeof data === 'string') {
			if (data[0] === 'p') say('q' + data.slice(1));                       // ping -> pong
			else if (data[0] === 'q') ping = Math.round(performance.now() - Number(data.slice(1)));
			else if (data === 'full') push('F');
			else if (data[0] === 's' && post) { try { post.signal(JSON.parse(data.slice(1))); } catch (e) {} }
			return;
		}
		if (data instanceof ArrayBuffer) push(kind, toText(data));
	}

	function raw(data, quick) {
		if (post) { post.send(data, quick); return; }
		if (quick && fast && fast.readyState === 'open') { if (fast.bufferedAmount < 200000) fast.send(data); return; }
		if (conn && conn.open) conn.send(data);
	}
	const say = (text) => raw(text, true);

	// the two of us can hear each other, by whichever road
	function open() {
		opened = true;
		heard = performance.now();
		push('O');
		const mine = born;
		clearInterval(pinger);
		for (const d of [0, 120, 240]) setTimeout(() => { if (mine === born) say('p' + performance.now()); }, d);
		pinger = setInterval(() => {
			say('p' + performance.now());
			// WebRTC notices a dead line only after half a minute; nine pings without an answer are enough
			if (mine === born && performance.now() - heard > 9000) { clearInterval(pinger); push('C'); }
		}, 1000);
		call();
	}

	// the player is in another tab (sending the link): the title blinks
	function call() {
		if (!document.hidden) return;
		const was = document.title;
		let n = 0;
		const b = setInterval(() => {
			document.title = document.hidden && n++ < 600 ? (n % 2 ? '>>> !!! <<<' : was) : was;
			if (!document.hidden || n >= 600) { clearInterval(b); document.title = was; }
		}, 900);
	}

	// ------------------------------------------------------------ the road through a message server
	const utf = new TextEncoder(), plain = new TextDecoder();
	const join2 = (...parts) => { const n = parts.reduce((s, p) => s + p.length, 0), out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
	const str = (s) => { const b = utf.encode(s); return join2([b.length >> 8, b.length & 255], b); };
	const packet = (type, body) => { const len = []; let n = body.length; do { let d = n % 128; n = n >> 7; if (n) d |= 128; len.push(d); } while (n); return join2([type, ...len], body); };
	let lines = [], post = null, guest = '', role = '', chooser = 0, used_post = false;

	// one server: subscribe to my box, throw letters into the other one
	function line(url, code, as_host) {
		const l = { url, up: false, rtt: 0, ws: null, gone: false };
		const mine = PREFIX + code + (as_host ? '/h' : '/g'), other = PREFIX + code + (as_host ? '/g' : '/h');
		let rest = new Uint8Array(0), alive = 0;
		l.put = (kind, who, data) => {
			if (!l.up || l.ws.readyState !== 1 || l.ws.bufferedAmount > 200000) return;
			l.ws.send(packet(0x30, join2(str(other), utf.encode(kind + who), data || [])));
		};
		const dial = () => {
			if (l.gone) return;
			let ws;
			try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return; }
			l.ws = ws;
			ws.binaryType = 'arraybuffer';
			rest = new Uint8Array(0);
			ws.onopen = () => ws.send(packet(0x10, join2(str('MQTT'), [4, 2, 0, 40], str('sa' + Math.random().toString(36).slice(2, 12)))));
			ws.onmessage = (e) => {
				rest = join2(rest, new Uint8Array(e.data));
				for (;;) {
					let i = 1, n = 0, m = 1;
					while (i < rest.length && i < 5) { n += (rest[i] & 127) * m; m *= 128; if (!(rest[i++] & 128)) break; }
					if (rest.length < 2 || rest[i - 1] & 128 || rest.length < i + n) return;
					const type = rest[0] >> 4, body = rest.slice(i, i + n);
					rest = rest.slice(i + n);
					if (type === 2 && body[1] === 0) ws.send(packet(0x82, join2([0, 1], str(mine), [0])));
					else if (type === 9) l.up = true;
					else if (type === 3) { const t = body[0] * 256 + body[1]; letter(l, body.slice(2 + t)); }
				}
			};
			clearInterval(alive);
			alive = setInterval(() => { if (ws.readyState === 1) ws.send(new Uint8Array([0xC0, 0])); }, 15000);
			ws.onclose = () => {
				l.up = false;
				clearInterval(alive);
				if (l.gone) return;
				if (post && post.line === l && !post.straight()) push('C');
				setTimeout(dial, 2000);
			};
		};
		l.shut = () => { l.gone = true; clearInterval(alive); try { if (l.ws) l.ws.close(); } catch (e) {} };
		dial();
		return l;
	}

	// K knock, W welcome, G let us go this way, Y yes, F full; then D data, A got it, U a quick one
	function letter(l, b) {
		if (b.length < 7) return;
		const kind = String.fromCharCode(b[0]), who = plain.decode(b.slice(1, 7)), data = b.slice(7);
		if (as_host()) {
			if (kind === 'K') {
				if (opened && who !== guest && performance.now() - heard < 3500) l.put('F', who);
				else l.put('W', who, data);
			} else if (kind === 'G') {
				if (post && post.who === who && post.line === l) { l.put('Y', who); return; }
				if (opened) { if (performance.now() - heard > 3500) { push('C'); again(); } return; }
				take(l, who);
				l.put('Y', who);
			}
		} else if (who !== guest) return;
		else if (kind === 'W') l.rtt = Math.max(1, performance.now() - Number(plain.decode(data)));
		else if (kind === 'F' && !opened) push('F');
		else if (kind === 'Y' && !opened && !post) take(l, who);
		if (post && post.line === l && post.who === who && 'DAU'.includes(kind)) post.got(kind, data);
	}
	const as_host = () => role === 'h';

	// from now on everything goes by this server
	function take(l, who) {
		born++;
		const c = conn, mine = born;
		if (post) post.shut();
		used_post = true;
		conn = null; fast = null;
		try { if (c) c.close(); } catch (e) {}
		let out = 0, next = 0, waiting = new Map(), early = new Map(), quick = null, quick_at = 0, timer = 0;
		const wrap = (d) => typeof d === 'string' ? join2([1], utf.encode(d)) : join2([0], new Uint8Array(d));
		const unwrap = (b) => b[0] === 1 ? plain.decode(b.slice(1)) : b.slice(1).buffer;
		const num = (n) => [n >> 16 & 255, n >> 8 & 255, n & 255], read = (b) => b[0] * 65536 + b[1] * 256 + b[2];
		const put = (kind, data) => { if (!(way && way.put(kind, data))) l.put(kind, who, data); };
		const flush = () => { timer = 0; if (quick) { put('U', quick); quick = null; quick_at = performance.now(); } };
		let way = null, answer = 0;
		const p = post = {
			line: l, who,
			straight: () => !!way && way.alive(),
			nat: () => way ? way.nat() : '',
			via: () => way ? way.via() : '',
			shut: () => { if (way) way.shut(); way = null; },
			signal: (m) => { if (way) way.signal(m); },
			send(d, fastly) {
				const b = wrap(d);
				if (fastly) {
					if (typeof d === 'string' || p.straight()) { put('U', b); return; }
					quick = b;                                                      // the newest one holds everything the older ones did
					if (!timer) timer = setTimeout(flush, Math.max(0, (slow(l.url) ? 130 : 28) - (performance.now() - quick_at)));
					return;
				}
				waiting.set(out, { b, at: performance.now() });
				put('D', join2(num(out++), b));
			},
			got(kind, b) {
				if (kind === 'U') { incoming('I', unwrap(b)); return; }
				const n = read(b);
				if (kind === 'A') { for (const k of [...waiting.keys()]) if (k < n) waiting.delete(k); return; }
				if (n >= next) early.set(n, b.slice(3));
				while (early.has(next)) { const d = early.get(next); early.delete(next++); incoming('M', unwrap(d)); }
				if (!answer) answer = setTimeout(() => { answer = 0; put('A', num(next)); }, 25);   // one answer for a whole bunch
			},
		};
		const again_ = setInterval(() => {
			if (post !== p) { clearInterval(again_); return; }
			// only the oldest few: repeating everything floods the server and it gets worse
			const now = performance.now();
			let few = 10;
			for (const [k, w] of waiting) {
				if (few-- <= 0) break;
				if (now - w.at > 700) { w.at = now; put('D', join2(num(k), w.b)); }
			}
		}, 250);
		if (only !== 'post' && typeof RTCPeerConnection !== 'undefined') way = better(p, role === 'g');
		if (mine === born) open();
	}

	// The two already talk through a server. Here they agree on a straight road: they
	// tell each other their addresses, knock from both sides and move over when it opens.
	// If it breaks, everything goes through the server again, no packet is lost.
	function better(p, first) {
		let pc = null, main = null, quick = null, n = 0, at = 0, up = false, queue = [], timer = 0, tries = 0, began = 0, off = false, mine = '', theirs = '', beat = 0, ports = [], via = 'straight';
		const tell = (m) => p.send('s' + JSON.stringify(Object.assign(m, { n })), false);
		const v4 = (s) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s || '');
		const add = (c) => { if (pc) pc.addIceCandidate(c).catch(() => {}); };
		const guess = (ip, port) => { if (v4(ip) && port > 0 && port < 65536) add({ candidate: 'candidate:77 1 udp 2113937151 ' + ip + ' ' + port + ' typ host generation 0', sdpMLineIndex: 0 }); };
		const drop = () => { const o = pc; pc = null; up = false; main = quick = null; if (o) try { o.close(); } catch (e) {} };
		const hear = (e) => {
			const b = new Uint8Array(e.data), kind = String.fromCharCode(b[0]);
			at = performance.now();
			if (kind === 'k') { if (quick && quick.readyState === 'open') quick.send(new Uint8Array([106])); }
			else if (kind === 'j') { if (!up) look(pc); up = true; }
			else p.got(kind, b.slice(1));
		};
		// which way did it go: from browser to browser or through TURN
		function look(me) {
			me.getStats().then((all) => all.forEach((s) => {
				if (s.type !== 'candidate-pair' || !s.nominated || s.state !== 'succeeded') return;
				const a = all.get(s.localCandidateId), b = all.get(s.remoteCandidateId);
				via = a && a.candidateType === 'relay' || b && b.candidateType === 'relay' ? 'turn' : 'straight';
				if (via === 'turn') remember(true);
			})).catch(() => {});
		}
		function make() {
			drop();
			queue = [];
			ports = [];
			const mail = [];
			const me = pc = new RTCPeerConnection(only === 'turn' ? Object.assign({ iceTransportPolicy: 'relay' }, ICE) : ICE);
			main = me.createDataChannel('main', { negotiated: true, id: 1 });
			quick = me.createDataChannel('quick', { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 });
			main.binaryType = quick.binaryType = 'arraybuffer';
			main.onmessage = quick.onmessage = (e) => { if (pc === me) hear(e); };
			me.onicecandidate = (e) => {
				if (pc !== me || !e.candidate || !e.candidate.candidate) return;
				const c = e.candidate, w = c.candidate.split(' ');
				if (w[7] === 'srflx' && v4(w[4])) ports.push(Number(w[5]));
				mail.push({ candidate: c.candidate, sdpMid: c.sdpMid, sdpMLineIndex: c.sdpMLineIndex });
				if (mail.length === 1) setTimeout(() => { if (pc === me) tell({ k: 'cand', list: mail.splice(0) }); }, 120);
			};
			// several servers saw me: one port = a soft router, different ports = a strict one, none = UDP is closed
			for (const wait of [3500, 8000]) setTimeout(() => {
				if (pc !== me || wait > 5000 && mine !== 'none') return;
				const diff = [...new Set(ports)];
				mine = diff.length > 1 ? 'strict' : diff.length ? 'soft' : 'none';
				tell({ k: 'nat', nat: mine, ports: diff });
			}, 3500);
		}
		async function start() {
			began = performance.now();
			tries++;
			n++;
			if (help()) await lend();
			if (off) return;
			make();
			const me = pc;
			await me.setLocalDescription(await me.createOffer());
			if (pc === me) tell({ k: 'offer', sdp: me.localDescription.sdp, ip: address(), tries });
		}
		// TURN is limited, so it is asked for only when the straight road did not open at
		// the first try (or last time). One helped side is enough; from the third try both.
		const help = () => only === 'turn' || tries > 1 || remember();
		const remember = (yes) => { try { if (yes) localStorage.setItem('sa_turn', '1'); return localStorage.getItem('sa_turn') === '1'; } catch (e) { return false; } };
		let line_up = Promise.resolve();
		const signal = (m) => { line_up = line_up.then(() => handle(m)); };          // one after the other
		async function handle(m) {
			if (off) return;
			try {
				if (m.k === 'offer' && !first) {
					n = m.n;
					if (only === 'turn' || m.tries > 2) await lend();
					if (off) return;
					make();
				}
				if (m.n !== n || !pc) return;
				const me = pc;
				if (m.k === 'offer' || m.k === 'answer') {
					me.ip = m.ip;
					await me.setRemoteDescription({ type: m.k, sdp: m.sdp });
					if (m.k === 'offer') {
						await me.setLocalDescription(await me.createAnswer());
						if (pc === me) tell({ k: 'answer', sdp: me.localDescription.sdp, ip: address() });
					}
					const q = queue; queue = null;
					if (pc === me) q.forEach(take_cand);
				} else if (m.k === 'cand') { if (queue) queue.push(...m.list); else m.list.forEach(take_cand); }
				else if (m.k === 'nat') {
					theirs = m.nat;
					// a strict router opens a new port for me, often one of the next ones
					if (theirs === 'strict' && me.seen) {
						const last = Math.max(...m.ports);
						for (let i = 1; i <= 24; i++) guess(me.seen, last + i);
					}
				}
			} catch (e) {}
		}
		function take_cand(c) {
			const w = String(c.candidate).split(' ');
			add(c);
			if (w[7] === 'srflx' && v4(w[4]) && pc) pc.seen = w[4];
			// the address typed by the friend (Radmin VPN, local network): the browser itself does not tell it
			if (w[7] === 'host' && w[2].toLowerCase() === 'udp' && pc) guess(pc.ip, Number(w[5]));
		}
		beat = setInterval(() => { if (quick && quick.readyState === 'open' && main.readyState === 'open') quick.send(new Uint8Array([107])); }, 250);
		if (first) timer = setInterval(() => {
			if (alive()) { tries = 0; began = performance.now() - 2000; }             // if it breaks, four seconds to come back, then anew
			else if (tries < 4 && (!began || performance.now() - began > (tries < 2 ? 6000 : 10000))) start().catch(() => {});
		}, 300);
		const alive = () => up && performance.now() - at < 1300 && !!main && main.readyState === 'open' && quick.readyState === 'open';
		return {
			signal, alive,
			put(kind, data) {
				if (!alive()) return false;
				const ch = kind === 'D' ? main : quick;
				if (ch.bufferedAmount < 400000) ch.send(join2([kind.charCodeAt(0)], data));
				return true;
			},
			via: () => via,
			nat: () => (mine || '?') + ' ' + (theirs || '?') + ' ' + n,
			shut() { off = true; clearInterval(timer); clearInterval(beat); drop(); },
		};
	}

	// my address in a network of our own, typed by the player
	const address = () => { try { return localStorage.getItem('sa_address') || ''; } catch (e) { return ''; } };

	// the guest knocks at every server and takes the quickest one if the straight road is not there
	function choose() {
		const start = performance.now();
		clearInterval(chooser);
		chooser = setInterval(() => {
			if (opened || role !== 'g') { clearInterval(chooser); return; }
			const all = lines.filter((l) => l.up && l.rtt > 0).sort((a, b) => a.rtt - b.rtt), best = all.filter((l) => !slow(l.url));
			const good = best.length || performance.now() - start < 9000 ? best : all;
			if (good.length && performance.now() - start > (only === 'post' || later || used_post ? 1500 : STRAIGHT_FIRST)) {
				good[Math.max(0, Math.floor((performance.now() - start - STRAIGHT_FIRST) / 5000)) % good.length].put('G', guest);
				return;
			}
			for (const l of lines) l.put('K', guest, utf.encode(String(performance.now())));
		}, 600);
	}

	function posts(code, r) {
		role = r;
		guest = r === 'g' ? Math.random().toString(36).slice(2).padEnd(6, '0').slice(0, 6) : '';
		if (only !== 'straight') lines = POSTS.map((u) => line(u, code, r === 'h'));
		if (r === 'g') choose();
	}

	function attach(c) {
		conn = c;
		const mine = ++born;
		c.on('open', () => {
			if (mine !== born || post) return;
			// a second channel for the buttons: a lost packet is not sent again and holds nobody up
			try {
				fast = c.peerConnection.createDataChannel('fast', { negotiated: true, id: 400, ordered: false, maxRetransmits: 0 });
				fast.binaryType = 'arraybuffer';
				fast.onmessage = (e) => incoming('I', e.data);
			} catch (e) { fast = null; }
			open();
			c.peerConnection.addEventListener('connectionstatechange', () => {
				if (mine === born && c.peerConnection && c.peerConnection.connectionState === 'failed') push('C');
			});
		});
		c.on('data', (d) => { if (mine === born) incoming('M', d); });
		c.on('close', () => { if (mine === born) push('C'); });
		c.on('error', () => { if (mine === born && !opened) push('N'); });
	}

	function newPeer(id) {
		close();
		events = [];
		if (typeof Peer === 'undefined' || only === 'post' || later) return null;
		const p = id ? new Peer(id, { debug: 0, config: ICE }) : new Peer({ debug: 0, config: ICE });
		p.on('error', (e) => {
			if (p !== peer) return;
			if (e.type === 'unavailable-id') push('T');                              // the code is taken
			else if (e.type === 'peer-unavailable') setTimeout(() => { if (p === peer && !opened && !lines.some((l) => l.rtt > 0)) push('N'); }, 5000);   // no such room, unless it answers by the other road
			else if (!opened && ['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible', 'ssl-unavailable'].includes(e.type)) setTimeout(() => { if (p === peer && !opened && !lines.some((l) => l.up)) push('S'); }, 6000);
		});
		p.on('disconnected', () => { if (p === peer && !opened && !p.destroyed) setTimeout(() => { if (p === peer && !p.destroyed) p.reconnect(); }, 1000); });
		return p;
	}

	function host(code) {
		peer = newPeer(PREFIX + code);
		posts(code, 'h');
		const ready = setInterval(() => { if (role !== 'h') clearInterval(ready); else if (lines.some((l) => l.up)) { clearInterval(ready); push('R'); } }, 300);
		if (!peer) return;
		peer.on('open', () => push('R'));                                           // the room is ready
		peer.on('connection', (c) => {
			if (opened || conn && conn.open) {                                       // two are enough
				if (performance.now() - heard > 3500) push('C');                          // or the same friend is back before we noticed the break: the next knock gets in
				c.on('open', () => { c.send('full'); setTimeout(() => c.close(), 500); });
				return;
			}
			if (post) return;
			attach(c);
		});
	}

	function join(code) {
		peer = newPeer('');
		posts(code, 'g');
		if (!peer) return;
		const p = peer;
		p.on('open', () => { if (p === peer && !conn && !post) attach(p.connect(PREFIX + code, { serialization: 'raw', reliable: true })); });
	}

	// the friend has dropped out: forget the dead line, keep the room and its code
	function again() {
		born++;
		clearInterval(pinger);
		const c = conn;
		if (post) post.shut();
		conn = null; fast = null; post = null; opened = false; ping = 0;
		try { if (c) c.close(); } catch (e) {}
		if (peer && peer.disconnected && !peer.destroyed) peer.reconnect();
	}

	function close() {
		born++;
		clearInterval(pinger);
		clearInterval(chooser);
		const p = peer, c = conn, ls = lines, w = post;
		peer = null; conn = null; fast = null; post = null; lines = []; role = ''; guest = ''; opened = false; ping = 0;
		if (c || p || ls.length) setTimeout(() => { try { if (w) w.shut(); if (c) c.close(); if (p) p.destroy(); } catch (e) {} ls.forEach((l) => l.shut()); }, 250);   // the goodbye leaves first
	}

	window.addEventListener('pagehide', () => { if (peer) peer.destroy(); });

	return {
		host, join, close, again,
		send: (text, quick) => raw(toBytes(text), quick),
		poll: () => { if (!events.length) return ''; const s = events.join(' '); events = []; return s; },
		ping: () => ping,
		road: () => post ? (post.straight() ? post.via() : 'post ' + post.line.url) : opened ? 'straight' : '',
		nat: () => post ? post.nat() : '',                                          // mine, the friend's, how many times tried
		address,
		set_address: (ip) => { try { localStorage.setItem('sa_address', ip); } catch (e) {} },
		room: () => query.get('room') || '',
		forget: () => history.replaceState(null, '', location.pathname),
		// inside a page of itch.io our own address is the address of a frame: friends get the one of the site
		link: (code) => (window.top === window ? location.origin + location.pathname : 'https://zhakhz.github.io/science-arena/') + '?room=' + code,
		copy: (text) => {
			const by_hand = () => {                                                  // a frame may have no right to the clipboard
				const t = document.createElement('textarea');
				t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
				try { document.execCommand('copy'); } catch (e) {}
				t.remove(); document.getElementById('canvas').focus();
			};
			if (window.TOUCH && navigator.share) { navigator.share({ title: 'Science Arena', url: text }).catch(() => {}); return; }
			if (navigator.clipboard) navigator.clipboard.writeText(text).catch(by_hand); else by_hand();
		},
	};
})();
