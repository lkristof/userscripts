// ==UserScript==
// @name         BitHUmen Tools
// @namespace    https://github.com/lkristof/userscripts
// @version      1.1.1
// @description  BitHUmen torrentek küldése a qBittorrent WebUI-nak, automatikus címkézés, előzmények és választható GitHub Gist-szinkron.
// @icon         https://bithumen.be/favicon.ico
//
// @match        https://bithumen.be/*
//
// @homepageURL  https://github.com/lkristof/userscripts
// @supportURL   https://github.com/lkristof/userscripts/issues
// @downloadURL  https://raw.githubusercontent.com/lkristof/userscripts/main/bithumen/bithumen-tools.user.js
// @updateURL    https://raw.githubusercontent.com/lkristof/userscripts/main/bithumen/bithumen-tools.user.js
//
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM_getValue
// @grant        GM_setValue
//
// @connect      api.github.com
// @connect      gist.githubusercontent.com
// @connect      *
//
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const LS_PREFIX = 'bithumen_';
    const HISTORY_KEY = LS_PREFIX + 'qb_downloads';
    const SYNC_KEY = 'qb_sync_config';
    const DEFAULT_GIST_FILENAME = 'bithumen_downloads.json';
    const TIMEOUT = 30000;

    // A korábbi qb_url kulcs megmarad. GM-tárhely hiányában a localStorage-t használjuk.
    async function gmGet(key, fallback) {
        try {
            if (typeof GM_getValue === 'function') return GM_getValue(key, fallback);
            if (typeof GM !== 'undefined' && GM.getValue) return await GM.getValue(key, fallback);
        } catch (error) {
            if (key === SYNC_KEY) throw error;
        }
        // A tokent soha ne olvassuk a weboldal által is elérhető tárhelyről.
        if (key === SYNC_KEY) return fallback;
        return localStorage.getItem(LS_PREFIX + key) ?? fallback;
    }

    async function gmSet(key, value) {
        if (typeof GM_setValue === 'function') return GM_setValue(key, value);
        if (typeof GM !== 'undefined' && GM.setValue) return GM.setValue(key, value);
        if (key === SYNC_KEY) throw new Error('A szinkronizáláshoz a userscript-kezelő saját tárhelye szükséges.');
        localStorage.setItem(LS_PREFIX + key, value);
    }

    function normalizeUrl(input) {
        const value = String(input || '').trim();
        if (!value || /^(?:\/|https?:(?!\/\/))/i.test(value)) return '';
        try {
            const url = new URL(value.includes('://') ? value : 'http://' + value);
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
                /[?#\\]/.test(value)) return '';
            return url.href.replace(/\/+$/, '');
        } catch {
            return '';
        }
    }

    function normalizeTags(input) {
        const tags = String(input || '').split(',').map(tag => tag.trim()).filter(Boolean);
        return [...new Set(tags)].join(',');
    }

    // A másik lapon elmentett cím és címkék is érvényesüljenek a következő küldéskor.
    async function loadSettings() {
        const [url, tags] = await Promise.all([
            gmGet('qb_url', ''),
            gmGet('qb_tags', ''),
        ]);
        return { url, tags: normalizeTags(tags) };
    }

    // ---------------- Megjelenés ----------------

    const linkStyle = `
        button.bh-qb-add, #bh-qb-history a {
            color: #38291b; font: bold 11px Tahoma, Verdana, sans-serif;
            border: 0; border-bottom: 1px dotted #bd431c; background: none;
            text-decoration: none; padding: 0; border-radius: 0; cursor: pointer;
        }
        button.bh-qb-add:hover, #bh-qb-history a:hover { color: #aa2c14; }
    `;
    const style = document.createElement('style');
    style.textContent = linkStyle + `
        button.bh-qb-add { margin-left: 4px; white-space: nowrap; vertical-align: baseline; }
        button.bh-qb-add:disabled { opacity: .7; cursor: wait; }
        #bh-qb-toasts {
            position: fixed; bottom: 18px; right: 18px; z-index: 100001;
            display: grid; gap: 7px; width: min(335px, 90vw);
        }
        #bh-qb-toasts > div {
            --accent: #337217; position: relative; overflow: hidden;
            padding: 10px 12px 12px; border: 1px solid #38291b; border-left: 4px solid var(--accent);
            background: #f9f7ed; color: #38291b; box-shadow: 1px 3px 8px #33231238;
            font: 12px/1.45 Tahoma, Verdana, sans-serif;
        }
        #bh-qb-toasts > .error { --accent: #ab2514; }
        #bh-qb-toasts > div::after {
            content: ''; position: absolute; inset: auto 0 0; height: 3px;
            background: var(--accent); transform-origin: left;
            animation: bh-qb-progress 3s linear forwards;
        }
        #bh-qb-toasts > .error::after { animation-duration: 6s; }
        #bh-qb-toasts > div:hover::after { animation-play-state: paused; }
        @keyframes bh-qb-progress { to { transform: scaleX(0); } }
    `;
    document.head.append(style);

    const dialogStyle = document.createElement('style');
    dialogStyle.textContent = linkStyle + `
        #bh-qb-dialog {
            --paper: #f9f7ed; --panel: #cdc1b5; --header: #ad9e8d;
            --ink: #38291b; --line: #211b15;
            box-sizing: border-box; width: min(506px, 95vw); max-height: 92vh; overflow: auto;
            padding: 0; margin: auto; border: 1px solid var(--line); border-radius: 0;
            background: var(--panel); color: var(--ink); text-align: left;
            font: 12px/1.45 Tahoma, Verdana, sans-serif; box-shadow: 0 8px 30px #271a1140;
            color-scheme: light;
        }
        #bh-qb-dialog::backdrop { background: rgba(42, 32, 21, .42); }
        #bh-qb-dialog [hidden] { display: none; }
        #bh-qb-dialog form { margin: 0; padding: 0; }
        #bh-qb-dialog header, #bh-qb-dialog footer, #bh-qb-dialog nav, #bh-qb-dialog .actions {
            display: flex; align-items: center; gap: 7px;
        }
        #bh-qb-dialog header { justify-content: space-between; padding: 9px 12px; }
        #bh-qb-dialog header strong { font: bold 15px/1.3 Tahoma, Verdana, sans-serif; }
        #bh-qb-dialog button {
            cursor: pointer; border: 1px solid #514131; padding: 5px 12px; border-radius: 1px;
            font: bold 11px/1.4 Tahoma, Verdana, sans-serif; color: var(--ink); background: var(--paper);
        }
        #bh-qb-dialog button:hover { background: #ebdfcd; }
        #bh-qb-dialog button:disabled { opacity: .55; cursor: default; }
        #bh-qb-dialog header button { font: bold 18px/1 Arial, sans-serif; background: none; padding: 2px 5px; border: 0; }
        #bh-qb-dialog nav {
            padding: 0 8px; border-block: 1px solid var(--line); gap: 0;
            background: var(--header);
        }
        #bh-qb-dialog nav button {
            border: 0; border-inline: 1px solid transparent; padding: 7px 12px;
            background: none; text-decoration: underline dotted #b13d1b;
            text-underline-offset: 3px; border-radius: 0;
        }
        #bh-qb-dialog nav button[aria-selected=true] {
            color: var(--ink); background: var(--paper); border-inline-color: var(--line);
            text-decoration: none; box-shadow: 0 1px 0 var(--paper);
        }
        #bh-qb-dialog [role=tabpanel] { box-sizing: border-box; padding: 11px; background: var(--paper); }
        #bh-qb-dialog .group { border: 1px solid var(--line); }
        #bh-qb-dialog .caption {
            padding: 4px 8px; background: var(--panel); border-bottom: 1px solid var(--line);
            font-weight: bold; color: var(--ink);
        }
        #bh-qb-dialog label {
            display: block; padding: 7px 9px; margin: 0; font: inherit; color: inherit;
        }
        #bh-qb-dialog label + label { border-top: 1px solid #c7b9a8; }
        #bh-qb-dialog .field {
            display: grid; grid-template-columns: 113px minmax(0, 1fr);
            gap: 3px 8px; align-items: center;
        }
        #bh-qb-dialog input {
            box-sizing: border-box; width: 100%; min-width: 0; margin: 0;
            border: 1px solid #8a7966; border-radius: 0; padding: 5px 6px;
            color: var(--ink); background: #fffef9; font: inherit;
        }
        #bh-qb-dialog input::placeholder { color: #796e61; }
        #bh-qb-dialog :focus-visible { outline: 2px solid #89572a; outline-offset: 1px; }
        #bh-qb-dialog small { display: block; margin-top: 2px; color: #635547; font: 11px/1.4 Tahoma, Verdana, sans-serif; }
        #bh-qb-dialog .field small { grid-column: 2; }
        #bh-qb-dialog .actions { justify-content: space-between; flex-wrap: wrap; margin-top: 9px; }
        #bh-qb-dialog .actions small { flex: 1 1 180px; }
        #bh-qb-dialog footer { padding: 8px 11px; justify-content: flex-end; border-top: 1px solid var(--line); }
        #bh-qb-disconnect { margin-right: auto; }
        #bh-qb-dialog button[type=submit] { background: #594532; color: #fffef5; }
        #bh-qb-dialog button[type=submit]:hover { background: var(--ink); }
        #bh-qb-dialog [role=alert], #bh-qb-dialog #bh-qb-disconnect, #bh-qb-dialog .error { color: #9c2012; }
        #bh-qb-dialog [role=alert]:not(:empty) { padding: 0 12px 10px; background: var(--paper); }
        #bh-qb-downloads .caption { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        #bh-qb-dialog #bh-qb-count { margin: 0; white-space: nowrap; color: var(--ink); }
        #bh-qb-history { max-height: 44vh; overflow-y: auto; }
        #bh-qb-history:empty { display: grid; place-items: center; color: #635547; }
        #bh-qb-history:empty::before { content: 'Még nincs mentett küldés.'; padding: 14px; }
        #bh-qb-history > div { padding: 7px 9px; overflow-wrap: anywhere; }
        #bh-qb-history > div + div { border-top: 1px solid #b1a08e; }
        #bh-qb-history > div:nth-child(even) { background: #f0ebdf; }
        #bh-qb-history > div:hover { background: #e7dece; }
        #bh-qb-dialog #bh-qb-status { overflow-wrap: anywhere; }
        @media (min-width: 441px) and (min-height: 520px) {
            /* A fülek váltáskor ugyanott maradnak. */
            #bh-qb-dialog [role=tabpanel] { min-height: 224px; }
            #bh-qb-dialog #bh-qb-general label { padding-block: 16px; }
            #bh-qb-history { height: 173px; max-height: none; }
        }
        @media (max-width: 440px) {
            #bh-qb-dialog nav { padding: 0; }
            #bh-qb-dialog nav button { flex: auto; padding: 8px 3px; }
            #bh-qb-dialog .field { grid-template-columns: 1fr; }
            #bh-qb-dialog .field small { grid-column: 1; }
            #bh-qb-dialog header strong { font-size: 13px; }
        }
    `;
    const toasts = document.createElement('div');
    toasts.id = 'bh-qb-toasts';
    toasts.setAttribute('aria-live', 'polite');
    document.body.append(toasts);

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = type;
        toast.textContent = message;
        toast.addEventListener('animationend', () => toast.remove());
        toast.addEventListener('click', () => toast.remove());
        toasts.append(toast);
        if (toasts.childElementCount > 5) toasts.firstElementChild.remove();
    }

    // ---------------- Helyi előzmények ----------------

    function torrentId(url) {
        const id = url.searchParams.get('id') || url.searchParams.get('torrentid') ||
            url.pathname.match(/\/download\.php\/(\d+)(?:\/|$)/i)?.[1];
        return /^\d+$/.test(id) ? id : '';
    }

    function cleanTitle(value) {
        const title = value.replace(/\s+/g, ' ').trim().replace(/\.torrent$/i, '');
        if (/download\.php|https?:\/\/|^(letöltés|download|\[?dl\]?)$/i.test(title)) return '';
        return title.slice(0, 300);
    }

    function torrentTitle(link, id, disposition) {
        const row = link.closest('tr, li');
        if (row && id) {
            for (const details of row.querySelectorAll('a[href*="details.php"]')) {
                if (details.origin !== location.origin || new URLSearchParams(details.search).get('id') !== id) continue;
                const name = cleanTitle(details.textContent) || cleanTitle(details.title);
                if (name) return name;
            }
        }
        const label = cleanTitle(link.download) || cleanTitle(link.textContent) || cleanTitle(link.title);
        if (label) return label;

        // Ikonos letöltési linknél a fájlnév lehet az egyetlen elérhető cím.
        const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
        if (encoded) {
            try { return cleanTitle(decodeURIComponent(encoded)); } catch {}
        }
        return cleanTitle(disposition.match(/filename="?([^";]+)/i)?.[1] || '');
    }

    function isDownload(item) {
        return typeof item?.title === 'string' && typeof item.id === 'string' &&
            /^\d*$/.test(item.id) && Number.isSafeInteger(item.ts) && item.ts > 0;
    }

    function readHistory() {
        try {
            const items = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
            return items.filter(isDownload);
        } catch {
            return [];
        }
    }

    function recordDownload(id, title) {
        try {
            const items = readHistory();
            const previous = id && items.find(item => item.id === id);
            const name = title || previous?.title || '';
            const next = items.filter(item => !id || item.id !== id);
            next.unshift({ id, title: name, ts: Date.now() });
            localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
            refreshHistory();
            scheduleSync();
        } catch {
            showToast('A küldés sikerült, de az előzmény mentése nem.', 'error');
        }
    }

    // ---------------- GitHub Gist – letöltési előzmények ----------------

    async function loadSyncConfig() {
        const raw = await gmGet(SYNC_KEY, '');
        if (!raw) return null;
        let config;
        try { config = JSON.parse(raw); } catch {}
        if (!config?.gistToken || !config.gistId || !config.gistFilename) return null;
        return config;
    }

    async function gistRequest(config, state = null) {
        const headers = {
            Accept: 'application/vnd.github+json',
            Authorization: 'Bearer ' + config.gistToken,
        };
        const options = {
            url: 'https://api.github.com/gists/' + encodeURIComponent(config.gistId),
            method: state ? 'PATCH' : 'GET',
            headers, anonymous: true, redirect: 'error', nocache: true,
        };
        if (state) {
            headers['Content-Type'] = 'application/json';
            options.data = JSON.stringify({
                files: { [config.gistFilename]: { content: JSON.stringify(state, null, 2) } },
            });
        }
        const response = await request(options, 'GitHub');
        if (!(response.status >= 200 && response.status < 300)) {
            throw new Error(`A Gist ${state ? 'írása' : 'olvasása'} sikertelen (HTTP ${response.status}).`);
        }
        if (state) return;

        let gist;
        try { gist = JSON.parse(response.responseText); } catch {}
        if (!gist?.files || typeof gist.files !== 'object' || Array.isArray(gist.files)) {
            throw new Error('A GitHub válasza hibás vagy hiányos.');
        }
        if (!Object.hasOwn(gist.files, config.gistFilename)) {
            if (gist.truncated) throw new Error('A Gist fájllistája hiányos.');
            return null;
        }
        const file = gist.files[config.gistFilename];
        let content = file?.content;
        if (file?.truncated) {
            // Nagy előzménylistánál az API csak a fájl elejét adhatja vissza.
            if (!file.raw_url?.startsWith('https://gist.githubusercontent.com/')) {
                throw new Error('A Gist-fájl hiányos.');
            }
            const raw = await request({
                method: 'GET', url: file.raw_url, anonymous: true, redirect: 'error', nocache: true,
            }, 'GitHub');
            if (raw.status !== 200 || !raw.responseText?.trim()) {
                throw new Error('A teljes Gist-fájlt nem sikerült letölteni.');
            }
            content = raw.responseText;
        }
        if (typeof content !== 'string') throw new Error('A Gist-fájl hiányos.');
        if (!content.trim()) return null;

        let data;
        try { data = JSON.parse(content); } catch {}
        if (data && typeof data === 'object' && !Array.isArray(data) && !Object.keys(data).length) return null;
        if (data?.source !== 'bithumen' || data.version !== 1 ||
            !Array.isArray(data.downloads) || !data.downloads.every(isDownload)) {
            throw new Error('A fájl nem BitHUmen-előzményeket tartalmaz. Adj meg külön fájlnevet.');
        }
        return data;
    }

    function mergeHistory(remote, local) {
        const items = new Map();
        for (const { id, title, ts } of [...(remote?.downloads || []), ...local]) {
            const name = cleanTitle(title);
            const key = id || `${ts}:${name}`;
            const previous = items.get(key);
            if (!previous || ts > previous.ts || (ts === previous.ts && name > previous.title)) {
                items.set(key, { id, title: name || previous?.title || '', ts });
            }
        }
        const downloads = [...items.values()]
            .sort((a, b) => b.ts - a.ts || a.id.localeCompare(b.id) || a.title.localeCompare(b.title));
        return { source: 'bithumen', version: 1, downloads };
    }

    async function syncHistory() {
        const config = await loadSyncConfig();
        if (!config) return;

        syncStatus.classList.remove('error');
        syncStatus.textContent = 'Szinkronizálás…';
        // Írás előtt még egyszer beolvassuk a Gistet és a közben érkezett helyi küldéseket.
        for (let attempt = 0; attempt < 2; attempt++) {
            const remote = await gistRequest(config);
            if (JSON.stringify(await loadSyncConfig()) !== JSON.stringify(config)) return;
            const local = readHistory();
            const merged = mergeHistory(remote, local);
            const changed = JSON.stringify(remote?.downloads) !== JSON.stringify(merged.downloads);
            if (changed && attempt === 0) continue;

            if (JSON.stringify(local) !== JSON.stringify(merged.downloads)) {
                localStorage.setItem(HISTORY_KEY, JSON.stringify(merged.downloads));
                refreshHistory();
            }
            if (changed) await gistRequest(config, merged);
            syncStatus.textContent = `Szinkronizálva · ${merged.downloads.length} letöltés · ${new Date().toLocaleTimeString('hu-HU')}`;
            return;
        }
    }

    let syncTimer;
    let syncQueue = Promise.resolve();

    function runSync() {
        clearTimeout(syncTimer);
        syncQueue = syncQueue.then(syncHistory).catch(error => {
            syncStatus.classList.add('error');
            syncStatus.textContent = error.message || 'A szinkronizálás sikertelen.';
            if (!dialog.open) showToast('A Gist-szinkron sikertelen. Részletek a Szinkronizáció fülön.', 'error');
        });
        return syncQueue;
    }

    function scheduleSync() {
        clearTimeout(syncTimer);
        syncTimer = setTimeout(runSync, 1500);
    }

    // ---------------- Beállítások és letöltések ----------------

    const dialog = document.createElement('dialog');
    dialog.id = 'bh-qb-dialog';
    dialog.setAttribute('aria-labelledby', 'bh-qb-heading');
    dialog.innerHTML = `
        <header>
            <strong id="bh-qb-heading">BitHUmen Tools - beállítások</strong>
            <button type="button" class="close" aria-label="Bezárás">×</button>
        </header>
        <nav role="tablist" aria-labelledby="bh-qb-heading">
            <button type="button" role="tab" id="bh-qb-general-tab" aria-controls="bh-qb-general">Általános</button>
            <button type="button" role="tab" id="bh-qb-downloads-tab" aria-controls="bh-qb-downloads">Letöltések</button>
            <button type="button" role="tab" id="bh-qb-sync-tab" aria-controls="bh-qb-sync">Szinkronizáció</button>
        </nav>
        <form id="bh-qb-settings" autocomplete="off" novalidate>
            <section id="bh-qb-general" role="tabpanel" aria-labelledby="bh-qb-general-tab">
                <div class="group">
                    <div class="caption">qBittorrent WebUI</div>
                    <label class="field">WebUI címe
                        <input type="text" name="qbUrl" inputmode="url" spellcheck="false"
                               placeholder="http://127.0.0.1:8080">
                    </label>
                    <label class="field">Címkék
                        <input type="text" name="qbTags" placeholder="BitHUmen, filmek" spellcheck="false">
                        <small>Több címkét vesszővel válassz el. Üresen hagyva nincs címkézés.</small>
                    </label>
                </div>
            </section>
            <section id="bh-qb-downloads" role="tabpanel" aria-labelledby="bh-qb-downloads-tab" hidden>
                <div class="group">
                    <div class="caption">A qBittorrentnek elküldött torrentek <small id="bh-qb-count"></small></div>
                    <div id="bh-qb-history"></div>
                </div>
            </section>
            <section id="bh-qb-sync" role="tabpanel" aria-labelledby="bh-qb-sync-tab" hidden>
                <div class="group">
                    <div class="caption">GitHub Gist</div>
                    <label class="field">GitHub-token
                        <input type="text" name="gistToken" placeholder="github_pat_..."
                               autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
                    </label>
                    <label class="field">Gist ID
                        <input type="text" name="gistId" placeholder="0123456789abcdef…" spellcheck="false">
                    </label>
                    <label class="field">Gist fájlnév
                        <input type="text" name="gistFilename" placeholder="${DEFAULT_GIST_FILENAME}" spellcheck="false">
                    </label>
                </div>
                <div class="actions">
                    <small id="bh-qb-status" role="status"></small>
                    <button type="button" id="bh-qb-sync-now">Szinkronizálás most</button>
                </div>
            </section>
            <div role="alert"></div>
            <footer>
                <button type="button" id="bh-qb-disconnect" hidden>Leválasztás</button>
                <button type="button" class="close">Mégse</button>
                <button type="submit">Mentés</button>
            </footer>
        </form>
    `;
    // A mentett token ne kerüljön a weboldal közvetlenül lekérdezhető űrlapmezői közé.
    const dialogHost = document.createElement('div');
    dialogHost.attachShadow({ mode: 'closed' }).append(dialogStyle, dialog);
    document.body.append(dialogHost);

    const form = dialog.querySelector('form');
    const fields = form.elements;
    const historyList = dialog.querySelector('#bh-qb-history');
    const errorBox = dialog.querySelector('[role=alert]');
    const tabs = [...dialog.querySelectorAll('[role=tab]')];
    const syncStatus = dialog.querySelector('#bh-qb-status');
    const syncButton = dialog.querySelector('#bh-qb-sync-now');
    const disconnectButton = dialog.querySelector('#bh-qb-disconnect');
    const saveButton = form.querySelector('[type=submit]');
    let savedSync = null;

    function refreshHistory() {
        if (!dialog.open || historyList.closest('section').hidden) return;
        const items = readHistory();
        const rows = document.createDocumentFragment();
        const dateFormat = new Intl.DateTimeFormat('hu-HU', { dateStyle: 'medium', timeStyle: 'medium' });
        dialog.querySelector('#bh-qb-count').textContent = `${items.length} bejegyzés`;
        for (const { id, title, ts } of items) {
            const row = document.createElement('div');
            const name = document.createElement(id ? 'a' : 'span');
            name.textContent = title || (id ? 'Torrent #' + id : 'Névtelen torrent');
            if (id) {
                name.href = '/details.php?id=' + id;
                name.target = '_blank';
                name.rel = 'noopener';
            }
            const meta = document.createElement('small');
            meta.textContent = (id ? '#' + id + ' · ' : '') + dateFormat.format(ts);
            row.append(name, meta);
            rows.append(row);
        }
        historyList.replaceChildren(rows);
    }

    function selectTab(selected) {
        errorBox.textContent = '';
        for (const tab of tabs) {
            tab.setAttribute('aria-selected', String(tab === selected));
            tab.tabIndex = tab === selected ? 0 : -1;
            dialog.querySelector('#' + tab.getAttribute('aria-controls')).hidden = tab !== selected;
        }
        disconnectButton.hidden = !savedSync || selected !== tabs[2];
        if (selected === tabs[1]) refreshHistory();
    }

    function fillSyncFields(config) {
        savedSync = config;
        fields.gistToken.value = config?.gistToken || '';
        fields.gistId.value = config?.gistId || '';
        fields.gistFilename.value = config?.gistFilename || DEFAULT_GIST_FILENAME;
        if (!config || !syncStatus.textContent) {
            syncStatus.classList.remove('error');
            syncStatus.textContent = config ? 'Gist-kapcsolat beállítva.' : 'Nincs beállítva Gist-kapcsolat.';
        }
    }

    async function openSettings(settings) {
        fillSyncFields(await loadSyncConfig());
        fields.qbUrl.value = settings.url;
        fields.qbTags.value = settings.tags.split(',').join(', ');
        selectTab(tabs[0]);
        dialog.showModal();
        tabs[0].focus({ preventScroll: true });
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectTab(tab));
        tab.addEventListener('keydown', event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const step = event.key === 'ArrowLeft' ? -1 : 1;
            const target = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1)
                : tabs[(index + step + tabs.length) % tabs.length];
            selectTab(target);
            target.focus();
        });
    });
    dialog.querySelectorAll('.close').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
        form.reset();
        savedSync = null;
        historyList.replaceChildren();
    });
    window.addEventListener('storage', event => {
        if (event.key === HISTORY_KEY) refreshHistory();
    });

    async function saveSyncConfig(manual) {
        const gistToken = fields.gistToken.value.trim();
        const gistId = fields.gistId.value.trim();
        const gistFilename = fields.gistFilename.value.trim() || DEFAULT_GIST_FILENAME;
        if (!manual && !savedSync && !gistToken && !gistId) return;
        if (!gistToken || !gistId) throw new Error('Add meg a GitHub-tokent és a Gist ID-t.');
        if (!/^[a-f0-9]+$/i.test(gistId)) throw new Error('A Gist ID mezőbe csak az azonosítót írd be.');
        if (/[\\/\x00-\x1f]/.test(gistFilename) || /^\.{1,2}$/.test(gistFilename)) {
            throw new Error('Érvényes fájlnevet adj meg, elérési út nélkül.');
        }
        const config = { gistToken, gistId, gistFilename };
        if (JSON.stringify(await loadSyncConfig()) !== JSON.stringify(savedSync)) {
            throw new Error('A Gist-kapcsolat egy másik lapon megváltozott. Nyisd meg újra a beállításokat.');
        }
        if (JSON.stringify(config) !== JSON.stringify(savedSync)) {
            await gmSet(SYNC_KEY, JSON.stringify(config));
            syncStatus.textContent = '';
            fillSyncFields(config);
        }
    }

    disconnectButton.addEventListener('click', async () => {
        if (!confirm('Törlöd a mentett Gist-kapcsolatot és a tokent ebből a böngészőből? Az előzmények megmaradnak.')) return;
        try {
            await gmSet(SYNC_KEY, '');
            fillSyncFields(null);
            selectTab(tabs[2]);
        } catch {
            errorBox.textContent = 'A Gist leválasztása nem sikerült.';
        }
    });

    async function saveSettings(manualSync) {
        errorBox.textContent = '';
        const enteredUrl = fields.qbUrl.value.trim();
        const url = normalizeUrl(enteredUrl);
        if (!manualSync && enteredUrl && !url) {
            selectTab(tabs[0]);
            errorBox.textContent = 'Érvényes HTTP- vagy HTTPS-címet adj meg felhasználónév, jelszó és paraméterek nélkül.';
            fields.qbUrl.focus();
            return;
        }
        syncButton.disabled = saveButton.disabled = true;
        let savingSync = true;
        try {
            await saveSyncConfig(manualSync);
            if (manualSync) {
                disconnectButton.hidden = false;
                await runSync();
                return;
            }
            savingSync = false;
            await gmSet('qb_url', url);
            await gmSet('qb_tags', normalizeTags(fields.qbTags.value));
            dialog.close();
            showToast('A BitHUmen Tools beállításai mentve.');
            runSync();
        } catch (error) {
            selectTab(savingSync ? tabs[2] : tabs[0]);
            errorBox.textContent = error.message || 'A beállítások mentése nem sikerült.';
        } finally {
            syncButton.disabled = saveButton.disabled = false;
        }
    }

    syncButton.addEventListener('click', () => saveSettings(true));
    form.addEventListener('submit', event => {
        event.preventDefault();
        saveSettings(false);
    });

    // ---------------- Küldés ----------------

    async function downloadTorrent(url) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT);
        try {
            const response = await fetch(url, {
                credentials: 'include',
                mode: 'same-origin',
                signal: controller.signal,
            });
            if (!response.ok) throw new Error('BitHUmen letöltési hiba (HTTP ' + response.status + ').');
            const blob = await response.blob();
            // A torrent bencode szótárral kezdődik. A belépőoldal is érkezhet 200-as válasszal.
            if (!/^d\d/.test(await blob.slice(0, 2).text())) {
                throw new Error('A BitHUmen nem torrentfájlt küldött. Ellenőrizd a bejelentkezést.');
            }
            return { blob, disposition: response.headers.get('Content-Disposition') || '' };
        } finally {
            clearTimeout(timer);
        }
    }

    function uploadTorrent(baseUrl, blob, tags) {
        const data = new FormData();
        data.append('torrents', blob, 'torrent.torrent');
        if (tags) data.append('tags', tags);
        return request({ method: 'POST', url: baseUrl + '/api/v2/torrents/add', data }, 'qBittorrent WebUI');
    }

    function request(options, service) {
        return new Promise((resolve, reject) => {
            const onerror = () => reject(new Error(`A ${service} nem érhető el. Ellenőrizd a jogosultságokat.`));
            const params = {
                ...options,
                timeout: TIMEOUT,
                onload: resolve,
                onerror,
                onabort: () => reject(new Error(`A kérés megszakadt (${service}).`)),
                ontimeout: () => reject(new Error(`A ${service} nem válaszolt időben.`)),
            };
            const result = typeof GM_xmlhttpRequest === 'function'
                ? GM_xmlhttpRequest(params)
                : GM.xmlHttpRequest(params);
            result?.then?.(resolve, onerror);
        });
    }

    function checkResponse(response) {
        const status = response.status;
        if (!(status >= 200 && status < 300)) {
            const hint = status === 401 || status === 403 ? ' Ellenőrizd a WebUI-bejelentkezést.' : '';
            throw new Error(`A qBittorrent-küldés sikertelen (HTTP ${status}).${hint}`);
        }
        const body = (response.responseText || '').trim();
        if (/^fails?\.?$/i.test(body)) throw new Error('A qBittorrent elutasította a torrentet.');
        if (body.startsWith('<')) throw new Error('A WebUI HTML-oldalt küldött. Ellenőrizd a címet és a bejelentkezést.');
    }

    const pending = new Set();

    async function sendToQB(link, button) {
        const url = getDownloadUrl(link);
        if (!url) return;
        const id = torrentId(url);
        const key = id || url.href;
        if (pending.has(key)) return;

        pending.add(key);
        button.disabled = true;
        button.textContent = '[qB…]';
        try {
            const settings = await loadSettings();
            const baseUrl = normalizeUrl(settings.url);
            if (!baseUrl) {
                await openSettings(settings);
                errorBox.textContent = 'Add meg a qBittorrent WebUI címét, majd mentés után próbáld újra a küldést.';
                fields.qbUrl.focus();
                return;
            }
            if (typeof GM_xmlhttpRequest !== 'function' &&
                (typeof GM === 'undefined' || typeof GM.xmlHttpRequest !== 'function')) {
                showToast('A userscript-kezelő nem támogatja a qBittorrent-küldést.', 'error');
                return;
            }
            const { blob, disposition } = await downloadTorrent(url.href);
            const response = await uploadTorrent(baseUrl, blob, settings.tags);
            checkResponse(response);
            showToast('Torrent elküldve a qBittorrentnek.');
            recordDownload(id, torrentTitle(link, id, disposition));
        } catch (error) {
            if (error.name === 'AbortError') showToast('A BitHUmen nem válaszolt időben.', 'error');
            else if (error instanceof TypeError) showToast('Hálózati hiba a torrent küldésekor.', 'error');
            else showToast(error.message || 'A torrent küldése nem sikerült.', 'error');
        } finally {
            pending.delete(key);
            button.disabled = false;
            button.textContent = '[qB]';
        }
    }

    // ---------------- Letöltési linkek és infosáv ----------------

    const downloadSelector = 'a[href*="download.php" i]';
    const barSelector = 'span.smallfont nobr';

    function getDownloadUrl(link) {
        if (!link?.matches(downloadSelector)) return null;
        try {
            const url = new URL(link.href);
            if (url.origin === location.origin && /\/download\.php(?:\/|$)/i.test(url.pathname)) return url;
        } catch {}
        return null;
    }

    function injectButton(link) {
        const existing = link.nextElementSibling;
        const hasButton = existing?.classList.contains('bh-qb-add');
        if (!getDownloadUrl(link)) {
            if (hasButton) existing.remove();
            return;
        }
        if (hasButton) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'bh-qb-add';
        button.textContent = '[qB]';
        button.title = 'Küldés a qBittorrentnek';
        link.after(button);
    }

    const settingsLink = document.createElement('a');
    settingsLink.id = 'qb-url-link';
    settingsLink.href = '#';
    settingsLink.textContent = '[BitHUmen Tools]';
    settingsLink.title = 'WebUI címe, címkék, letöltési előzmények és Gist-szinkron';
    settingsLink.addEventListener('click', async event => {
        event.preventDefault();
        try {
            await openSettings(await loadSettings());
        } catch {
            showToast('A beállítások betöltése nem sikerült.', 'error');
        }
    });

    function ensureSettingsLink() {
        const bar = document.querySelector(barSelector);
        if (bar && settingsLink.parentNode !== bar) bar.append(settingsLink);
        else if (!settingsLink.isConnected) document.querySelector('.bh-qb-add')?.after(settingsLink);
    }

    function inject(root) {
        if (root.matches?.(downloadSelector)) injectButton(root);
        root.querySelectorAll(downloadSelector).forEach(injectButton);
    }

    document.addEventListener('click', event => {
        const button = event.target.closest('button.bh-qb-add');
        if (button) sendToQB(button.previousElementSibling, button);
    });

    inject(document);
    ensureSettingsLink();
    runSync();
    new MutationObserver(mutations => {
        for (const mutation of mutations) {
            if (mutation.type === 'attributes') {
                if (mutation.target.matches('a')) injectButton(mutation.target);
                continue;
            }
            for (const node of mutation.addedNodes) {
                if (node.nodeType === Node.ELEMENT_NODE) inject(node);
            }
        }
        if (!settingsLink.isConnected || !settingsLink.closest(barSelector)) ensureSettingsLink();
    }).observe(document.body, { childList: true, subtree: true, attributeFilter: ['href'] });
})();
