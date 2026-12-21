/* 中文点读 V3.1.1 轻量教学版 · 教材和作业在 catalog.json 与 books/ 中配置。 */
(() => {
'use strict';
const CONFIG = Object.freeze({
    liffId: '2013183041-YaWWzaSy',
    audioTimeout: 12000   // 12 秒没有播放进展，允许学生重试
});

let lesson, assignment, resultTitle, sentences;
let ids = new Set();
const cards = new Map();
const $ = id => document.getElementById(id);
const dialog = $('congrats-overlay');
const copy = {
    listen: ['ฝึกฟัง', '盲听'],
    listenTip: ['ฟังก่อน แล้วแตะ “เฉลย” เพื่อดูคำตอบ', '先听，再点「答案」核对。'],
    all: ['ทั้งหมด', '全部'],
    todo: ['ยังไม่ฟัง', '未听'],
    stars: ['ทบทวน', '复习'],
    reveal: ['เฉลย', '答案'],
    hide: ['ซ่อน', '隐藏'],
    toChinese: ['แสดงข้อ {n} เป็นภาษาจีน', '第 {n} 句切换到中文'],
    toThai: ['แสดงข้อ {n} เป็นภาษาไทย', '第 {n} 句切换到泰语'],
    openLine: ['ดูเฉลยข้อ {n}', '显示第 {n} 句答案'],
    closeLine: ['ซ่อนเฉลยข้อ {n}', '隐藏第 {n} 句答案'],
    addStar: ['เก็บข้อ {n} ไว้ทบทวน', '收藏第 {n} 句'],
    removeStar: ['นำข้อ {n} ออกจากรายการทบทวน', '取消收藏第 {n} 句'],
    blankStars: ['ยังไม่มีประโยคที่ติดดาว', '还没有收藏的句子'],
    blankHelp: ['แตะดาวข้างประโยคที่อยากฝึกซ้ำ แล้วกลับมาทบทวนที่นี่', '点句子右边的星号，就能在这里集中练习。'],
    allDone: ['ฟังครบทั้ง {n} ประโยคแล้ว', '{n} 句都听完了'],
    allDoneHelp: ['กลับไปฟังซ้ำ หรือทบทวนประโยคที่ติดดาวไว้', '可回到全部句子重听，或复习已收藏的难句。'],
    backAll: ['ดูทุกประโยค', '查看全部句子'],
    reviewCount: ['ทบทวน {n} ประโยคที่ติดดาว', '复习收藏的 {n} 句'],
    prefsError: ['เก็บดาวได้เฉพาะหน้านี้', '收藏仅本页有效'],
    receipt: ['ดูผล', '通关记录'],
    title: ['แตะเพื่อฟัง แตะซ้ำเพื่อหยุด', '点句子播放，再点停止'],
    shareNote: ['ฟังครบแล้ว แคปหน้าจอผลการฝึกส่งให้ครู', '听完后，请将通关页面截图发给老师。'],
    initial: ['แตะประโยคเพื่อฟัง', '点句子听发音'],
    joining: ['กำลังเชื่อมต่อ LINE', '正在连接 LINE'],
    local: ['บันทึกในเครื่องแล้ว', '已保存到本机'],
    temporary: ['เก็บได้เฉพาะหน้านี้', '仅本页有效，无法保存到本机'],
    guest: ['โหมดฝึกเท่านั้น · แตะเพื่อเชื่อมต่อ LINE', '当前仅本机练习 · 点此重连 LINE'],
    scope: ['กรุณาอนุญาตข้อมูล LINE · แตะเพื่อเชื่อมต่อใหม่', '请授权 LINE 资料 · 点此重新连接'],
    refresh: ['หน้านี้บันทึกไม่ได้ หากเปิดใหม่จะเสียความคืบหน้า ต้องการเปิดใหม่ไหม', '当前无法保存，重新连接会丢失本页进度。仍要重新连接吗？'],
    jump: ['ไปข้อ', '跳到'],
    jumpLabel: ['ไปยังข้อ {n} ที่ยังฟังไม่จบ', '跳到第 {n} 句，第一句未听完的内容'],
    play: ['ฟัง', '播放'], stop: ['หยุด', '停止'], done: ['ฟังแล้ว', '已听完'],
    fallback: ['ข้อ {n} ใช้เสียงหลักแทนเสียง B', '第 {n} 句的 B 音轨不可用，已切回 A 轨'],
    blocked: ['แตะอีกครั้งเพื่อเล่นข้อ {n}', '手机暂停了声音，请再点第 {n} 句'],
    timeout: ['ข้อ {n} โหลดนานเกินไป', '第 {n} 句加载超时，请检查网络'],
    audioError: ['เล่นข้อ {n} ไม่ได้ โปรดลองอีกครั้ง', '第 {n} 句播放失败，请检查网络或音频文件'],
    interrupted: ['ข้อ {n} หยุดเล่นก่อนจบ', '第 {n} 句播放中断，还没计分'],
    retry: ['ลองอีกครั้ง', '重试'],
    win: ['ฟังครบทุกประโยคแล้ว!', '恭喜通关！'],
    review: ['ทบทวนบทเรียน', '返回复习'],
    returnLine: ['กลับไปที่ LINE', '返回 LINE'],
    screenshot: ['แคปหน้าจอนี้แล้วส่งให้ครู', '请将本页截图发给老师打卡。'],
    noName: ['ไม่พบชื่อ LINE', '未获取 LINE 昵称'],
    addName: ['แคปหน้าจอนี้แล้วส่งให้ครู พร้อมแจ้งชื่อของคุณ', '请将本页截图发给老师，并附上姓名。'],
    screenshotNow: ['บันทึกได้เฉพาะหน้านี้ โปรดแคปหน้าจอก่อนปิด', '进度仅本页有效，请在关闭前截图。']
};
let zh = false;
function t(key, n) { return copy[key][zh ? 1 : 0].replace('{n}', String(n)); }

const state = {
    learned: new Set(), finishedAt: 0,
    key: '', starsKey: '', canSave: true, who: 'joining',
    name: '', avatar: '', inClient: false
};
let active = null;
let notice = null;
let noticeTimer;
let dialogOrigin;

// 练习模式、筛选、收藏与听完进度相互独立。只有主录音 ended 可以改变分数。
const view = {
    mode: 'th', filter: 'all', stars: new Set(),
    swapped: new Set(), revealed: null, held: null, previousAll: null,
    pendingStars: new Set(), prefsError: false
};
function finished() { return ids.size > 0 && state.learned.size === ids.size; }
function firstUnheard() { return [...ids].find(id => !state.learned.has(id)); }
function renderList() {
    const fragment = document.createDocumentFragment();
    for (const s of sentences) {
        const { id } = s;
        const row = $('row').content.cloneNode(true);
        const wrap = row.querySelector('.card');
        const card = row.querySelector('.sentence-item');
        const label = row.querySelector('.text-content');
        const star = row.querySelector('.favorite');
        const change = row.querySelector('.line-switch');
        const target = row.querySelector('.target-language');
        const eye = row.querySelector('.answer-action');
        const eyeIcon = row.querySelector('.answer-action use');
        const eyeLabel = row.querySelector('.answer-label');
        const chinese = row.querySelector('.zh-text');
        const thai = row.querySelector('.th-text');
        const wave = row.querySelector('.blind-wave');
        card.id = 'item-' + id;
        wrap.id = 'row-' + id;
        star.id = 'star-' + id;
        change.id = 'switch-' + id;
        label.id = 'content-' + id;
        change.setAttribute('aria-controls', label.id);
        row.querySelector('.sentence-no').textContent = String(id).padStart(2, '0');
        chinese.textContent = s.zh;
        thai.textContent = s.th;
        card.addEventListener('click', () => togglePlay(id));
        star.onclick = () => markStar(id);
        change.onclick = () => toggleLine(id);
        cards.set(id, { card, wrap, star, change, target, eye, eyeIcon, eyeLabel,
            chinese, thai, wave, s });
        fragment.appendChild(row);
    }
    $('list').replaceChildren(fragment);
    $('total').textContent = '/' + ids.size;
}

function allowed(id) {
    if (view.filter === 'stars') return view.stars.has(id);
    if (view.filter === 'todo') return !state.learned.has(id) || view.held === id;
    return true;
}

function paintCard(id) {
    const { card, wrap, star, change, target, eye, eyeIcon, eyeLabel,
        chinese, thai, wave, s } = cards.get(id);
    const blind = view.mode === 'listen';
    const open = blind && view.revealed === id;
    const concealed = blind && !open;
    const playing = active?.id === id;
    const heard = state.learned.has(id);
    const saved = view.stars.has(id);
    const showChinese = !blind && ((view.mode === 'zh') !== view.swapped.has(id));
    wrap.hidden = !allowed(id);
    wrap.classList.toggle('is-open', open);
    wrap.classList.toggle('playing-now', playing);
    wrap.classList.toggle('has-learned', heard);
    card.classList.toggle('playing-now', playing);
    card.classList.toggle('has-learned', heard);
    chinese.hidden = !(open || showChinese);
    thai.hidden = !(open || (!blind && !showChinese));
    wave.hidden = !concealed;

    target.hidden = blind;
    eye.hidden = !blind;
    if (blind) {
        const action = t(open ? 'hide' : 'reveal');
        eyeLabel.textContent = action;
        eyeIcon.setAttribute('href', open ? '#eyeOff' : '#eye');
        change.setAttribute('aria-expanded', String(open));
        change.setAttribute('aria-label', t(open ? 'closeLine' : 'openLine', id));
    } else {
        // 按钮上写的是切换后的目标语言，不改变顶部模式或其他句子。
        target.textContent = showChinese ? 'ไทย' : '中';
        target.lang = showChinese ? 'th' : 'zh-CN';
        change.removeAttribute('aria-expanded');
        change.setAttribute('aria-label', t(showChinese ? 'toThai' : 'toChinese', id));
    }
    star.setAttribute('aria-pressed', String(saved));
    star.setAttribute('aria-label', t(saved ? 'removeStar' : 'addStar', id));
    const spoken = [String(id), t(playing ? 'stop' : 'play')];
    if (!chinese.hidden) spoken.push(s.zh);
    if (!thai.hidden) spoken.push(s.th);
    if (heard) spoken.push(t('done'));
    card.setAttribute('aria-label', spoken.join(' · '));
}
function drawFilters() {
    const any = [...ids].some(allowed);
    $('empty').hidden = any;
    if (!any) {
        const review = view.filter === 'stars';
        $('emptyTitle').textContent = t(review ? 'blankStars' : 'allDone', ids.size);
        $('emptyHelp').textContent = t(review ? 'blankHelp' : 'allDoneHelp');
        $('emptyIcon').setAttribute('href', review ? '#star' : '#tick');
    }
    for (const key of ['all','todo','stars']) {
        $(key + 'Btn').setAttribute('aria-pressed', String(view.filter === key));
    }
    $('todoCount').textContent = ids.size - state.learned.size;
    $('starCount').textContent = view.stars.size;
}

function drawProgress() {
    const count = state.learned.size;
    $('count').textContent = count;
    $('progressBar').style.width = (ids.size ? count * 100 / ids.size : 0) + '%';
    const local = state.who === 'joining' ? 'joining' : !state.canSave ? 'temporary' :
        view.prefsError ? 'prefsError' : count ? 'local' : 'initial';
    $('localState').textContent = t(local);
    $('localState').classList.toggle('warn', !state.canSave || view.prefsError);
    const next = firstUnheard();
    $('jump').hidden = next === undefined;
    if (next !== undefined) {
        $('jumpText').textContent = t('jump');
        $('jumpNo').textContent = String(next);
        $('jump').setAttribute('aria-label', t('jumpLabel', next));
    }
    $('shareNote').hidden = !state.name || finished();
    $('identityBar').hidden = state.who === 'joining' || !!state.name;
    $('identityText').textContent = t(state.who === 'guest' ? 'guest' : 'scope');
    $('blindHint').hidden = view.mode !== 'listen';
    drawFilters();
    drawResult();
}
// 按浏览器实际排出的行数选字号，保留原来的行高比例和中泰文断行规则。
// 每轮先读完所有尺寸，再一起写字号，避免在多张卡片之间反复触发布局。
function fitSentences(rows = cards.values(), force = false) {
    if (typeof window.getComputedStyle !== 'function') return;
    let pending = [];
    for (const row of rows) {
        const { wrap, chinese, thai } = row;
        if (wrap.hidden || (chinese.hidden && thai.hidden)) {
            row.fitted = '';
            continue;
        }
        const visible = chinese.hidden ? 'th' : thai.hidden ? 'zh' : 'both';
        if (!force && row.fitted === visible) continue;
        row.fitted = visible;
        for (const el of [chinese, thai]) {
            if (el.hidden) continue;
            el.style.fontSize = '';
            pending.push({ el, row, lower: el === chinese ? 22 : 20, bestLines: Infinity, bestSize: '' });
        }
    }

    // 只在减少行数时采用较小字号。再缩仍是两行的长句，优先保留原字号。
    for (let step = 0; pending.length; step++) {
        const changes = [];
        const again = [];
        for (const entry of pending) {
            const { el, row } = entry;
            const bounds = el.getBoundingClientRect();
            if (!bounds.width || !bounds.height) {
                row.fitted = '';
                continue;
            }
            const style = window.getComputedStyle(el);
            const size = parseFloat(style.fontSize);
            const lineHeight = parseFloat(style.lineHeight);
            if (!(size > 0 && lineHeight > 0)) continue;
            const lines = Math.max(1, Math.round(bounds.height / lineHeight));
            if (lines < entry.bestLines) {
                entry.bestLines = lines;
                entry.bestSize = el.style.fontSize;
            }
            // 小屏原字号和盲听译文可能已小于下限，不再压缩。
            if (lines > 1 && size > entry.lower && step < 6) {
                changes.push([el, Math.max(entry.lower, size - 0.5) + 'px']);
                again.push(entry);
            } else if (el.style.fontSize !== entry.bestSize) {
                changes.push([el, entry.bestSize]);
            }
        }
        for (const [el, value] of changes) el.style.fontSize = value;
        pending = again;
    }
}

let fitQueued = false;
function scheduleFit() {
    if (fitQueued) return;
    const run = () => {
        fitQueued = false;
        keepPosition(() => fitSentences(cards.values(), true));
    };
    fitQueued = true;
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else run();
}

function watchTextLayout() {
    window.addEventListener('resize', scheduleFit);
    if (window.ResizeObserver) {
        let lastWidth;
        const observer = new ResizeObserver(entries => {
            const width = entries[0].contentRect.width;
            if (width !== lastWidth) {
                lastWidth = width;
                scheduleFit();
            }
        });
        observer.observe($('list'));
    }
    // 首次使用中文字体、手写字体替换系统字体或设备转屏时重新排版。
    document.fonts?.ready?.then(scheduleFit);
    document.fonts?.addEventListener?.('loadingdone', scheduleFit);
}

function redraw() {
    for (const id of ids) paintCard(id);
    fitSentences();
    drawProgress();
}
function updateHeaderHeight() {
    document.documentElement.style.setProperty('--header', $('lessonHeader').offsetHeight + 'px');
}
function firstVisible() {
    const top = Math.max(0, $('lessonHeader').getBoundingClientRect().bottom);
    for (const [id, item] of cards) {
        if (!item.wrap.hidden && item.wrap.getBoundingClientRect().bottom > top) return id;
    }
    return null;
}
function keepPosition(change, anchor) {
    const id = anchor || (window.scrollY > 0 ? firstVisible() : null);
    const row = cards.get(id)?.wrap;
    const before = row?.getBoundingClientRect().top;
    change();
    if (row && !row.hidden && window.scrollY > 0) {
        const offset = row.getBoundingClientRect().top - before;
        if (offset) window.scrollBy(0, offset);
    }
}
function clearAnswer() {
    clearTimeout(doneTimer);
    view.held = null;
    view.revealed = null;
}
function changeMode(mode) {
    keepPosition(() => {
        // 点顶部语言时统一所有行，包含再次点当前模式的情况。
        view.swapped.clear();
        view.revealed = null;
        if (view.mode !== mode) {
            if (active?.id !== view.held) view.held = null;
        }
        view.mode = mode;
        // 盲听始终用泰语操作。展开答案时保留中文原句和泰文译文。
        zh = mode === 'zh';
        document.documentElement.lang = zh ? 'zh-CN' : 'th';
        for (const m of ['th','zh','listen']) $(m + 'Btn').setAttribute('aria-pressed', String(m === mode));
        for (const n of document.querySelectorAll('[data-text]')) n.textContent = t(n.dataset.text);
        if (notice) $('noticeText').textContent = t(notice.key, notice.id);
        redraw();
        if (active && !allowed(active.id)) suspend();
        updateHeaderHeight();
    });
}
function selectFilter(next, goTop = true) {
    if (view.filter === 'all' && next !== 'all') view.previousAll = window.scrollY > 0 ? firstVisible() : null;
    suspend();
    hideNotice();
    clearAnswer();
    view.filter = next;
    redraw();
    if (!goTop) return;
    if (next === 'all' && view.previousAll && cards.has(view.previousAll)) {
        cards.get(view.previousAll).card.scrollIntoView({ block:'start' });
        view.previousAll = null;
    } else window.scrollTo(0, 0);
}
function toggleLine(id) {
    if (!allowed(id)) return;
    keepPosition(() => {
        if (view.mode === 'listen') {
            const previous = view.revealed;
            view.revealed = previous === id ? null : id;
            if (previous && previous !== id) paintCard(previous);
        } else {
            if (view.swapped.has(id)) view.swapped.delete(id);
            else view.swapped.add(id);
        }
        paintCard(id);
        fitSentences([cards.get(id)], true);
    }, id);
    // 靠近屏幕底部时，只滚动被底栏遮住的部分，保留长句的开头。
    const rect = cards.get(id).wrap.getBoundingClientRect();
    const bottom = $('filterBar').getBoundingClientRect().top - 8;
    const top = Math.max(0, $('lessonHeader').getBoundingClientRect().bottom) + 8;
    const delta = Math.min(rect.bottom - bottom, rect.top - top);
    if (delta > 0) window.scrollBy(0, delta);
}

// 在“未听”列表短暂保留刚完成的一行，让学生看到绿色反馈。盲听留到下一题以便核对。
let doneTimer;
function releaseHeardSoon(id) {
    if (view.held !== id || view.mode === 'listen' || view.filter !== 'todo') return;
    clearTimeout(doneTimer);
    doneTimer = setTimeout(() => {
        if (view.held !== id || view.mode === 'listen' || active?.id === id) return;
        view.held = null;
        const {card, star, change} = cards.get(id);
        const hadFocus = [card, star, change].includes(document.activeElement);
        paintCard(id);
        drawFilters();
        if (hadFocus && !dialog.open) {
            const next = [...ids].find(i => i > id && allowed(i)) ?? firstUnheard();
            (next ? cards.get(next).card : $('showAll')).focus({preventScroll:true});
        }
    }, 1200);
}
function prepareCardPlay(id) {
    // 新句开始时收起旧答案，移走未听列表中的上一句。
    if (view.mode !== 'listen' && !view.held) return;
    const old = [view.held, view.revealed].filter(n => n && n !== id);
    if (!old.length) return;
    keepPosition(() => {
        if (view.held !== id) view.held = null;
        if (view.revealed !== id) view.revealed = null;
        for (const previous of old) paintCard(previous);
        drawFilters();
    }, id);
}

// 与 V1.1 的进度分开存储，只读取收藏的编号，沿用旧版存档，忽略其余字段。
// 同一单元的多次作业共享收藏。旧单元的 starsKey 保持已有的存储键。
function prefsKey() { return state.starsKey; }
function syncPrefs() {
    if (!state.key) return;
    try {
        let previous;
        const raw = localStorage.getItem(prefsKey());
        try { if (raw) previous = JSON.parse(raw); } catch { /* 跳过坏记录 */ }
        const saved = previous?.v === 2 && Array.isArray(previous.stars) ? previous.stars : [];
        const merged = new Set(saved.filter(id => ids.has(id)));
        for (const id of view.pendingStars) {
            if (view.stars.has(id)) merged.add(id);
            else merged.delete(id);
        }
        view.stars = merged;
        if (view.pendingStars.size) {
            localStorage.setItem(prefsKey(), JSON.stringify({
                v:2, stars:[...view.stars].sort((a,b) => a-b)
            }));
            view.pendingStars.clear();
        }
        view.prefsError = false;
    } catch { view.prefsError = true; }
    if (active && !allowed(active.id)) suspend();
}
function markStar(id) {
    if (view.stars.has(id)) view.stars.delete(id);
    else view.stars.add(id);
    view.pendingStars.add(id);
    syncPrefs();
    if (!allowed(id)) {
        if (active?.id === id) suspend();
        if (view.revealed === id) view.revealed = null;
    }
    redraw();
    // 收藏只改变星标，正常点读不中断，也不覆盖音频报错提示。
    if (!allowed(id)) {
        const next = [...ids].find(i => i > id && allowed(i)) ?? [...ids].reverse().find(allowed);
        (next ? cards.get(next).star : $('showAll')).focus({preventScroll:true});
    }
}
function hideNotice() {
    clearTimeout(noticeTimer);
    $('notice').hidden = true;
    notice = null;
}
function notify(key, id, canRetry = true) {
    hideNotice();
    notice = { key, id };
    $('noticeText').textContent = t(key, id);
    $('audioRetry').hidden = !canRetry;
    $('notice').hidden = false;
    if (!canRetry) noticeTimer = setTimeout(hideNotice, 3400);
}

// 每次播放独立持有一个音频元素。旧请求的 error、ended、Promise 回调不能操作新请求。
const unavailableB = new Map();
let last = null;
let effect = null;
function stopEffect() {
    const previous = effect;
    effect = null;
    if (previous) previous.pause();
}
function playEffect(sound) {
    // 反馈音效可被浏览器拒绝，不参与计分或通关判断。
    try {
        stopEffect();
        const fx = new Audio('audio/yinxiao-' + sound + '.mp3');
        effect = fx;
        const release = () => { if (effect === fx) effect = null; };
        fx.onended = fx.onerror = release;
        Promise.resolve(fx.play()).catch(release);
    } catch { effect = null; }
}

function cancelAudio() {
    if (!active) return;
    const { id, audio, timer } = active;
    active = null;
    clearTimeout(timer);
    audio.onended = audio.onerror = audio.onpause = audio.ontimeupdate = null;
    try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
    } catch { /* 已清理事件和定时器 */ }
    paintCard(id);
    releaseHeardSoon(id);
}

function togglePlay(id) {
    hideNotice();
    stopEffect();
    if (active?.id === id) {
        cancelAudio();
        last = null;
        return;
    }
    cancelAudio();
    prepareCardPlay(id);
    if (last?.id !== id) last = null;
    const useB = cards.get(id).s.b && last?.track === 'A' && (unavailableB.get(id) || 0) <= Date.now();
    startAudio(id, useB ? 'B' : 'A');
}

function startAudio(id, track) {
    const audio = new Audio();
    const task = { audio, id, timer: 0 };
    active = task;
    paintCard(id);
    const fail = reason => {
        if (active !== task) return;
        cancelAudio();
        last = null;
        // 拒绝自动播放或被系统中断时，等待下一次手势。仅 B 轨加载失败才回退一次。
        if (track === 'B' && !['blocked', 'interrupted'].includes(reason)) {
            // 不用单次错误断定文件永久缺失。弱网恢复或换文件后仍有机会重试 B。
            unavailableB.set(id, Date.now() + (reason === 'unsupported' ? 300000 : 60000));
            notify('fallback', id, false);
            startAudio(id, 'A');
            return;
        }
        notify(reason === 'unsupported' ? 'audioError' : reason, id);
    };
    function watchdog() {
        clearTimeout(task.timer);
        task.timer = setTimeout(() => fail('timeout'), CONFIG.audioTimeout);
    }
    let previousTime = 0;
    audio.ontimeupdate = () => {
        if (active !== task || audio.currentTime <= previousTime) return;
        previousTime = audio.currentTime;
        watchdog();
    };
    audio.onpause = () => { if (!audio.ended && !audio.error) fail('interrupted'); };
    audio.onerror = () => fail(audio.error?.code === 4 ? 'unsupported' : 'audioError');
    audio.onended = () => {
        if (active !== task) return;
        cancelAudio();
        last = { id, track };
        completeSentence(id);
    };
    const rejected = error => {
        if (error?.name === 'NotAllowedError') fail('blocked');
        else if (error?.name === 'AbortError') fail('interrupted');
        else fail(error?.name === 'NotSupportedError' ? 'unsupported' : 'audioError');
    };
    watchdog();
    try {
        audio.src = LessonData.audio(lesson, cards.get(id).s, track);
        Promise.resolve(audio.play()).catch(rejected);
    } catch (error) { rejected(error); }
}

// 本地只保存已听编号与首次完成时间。按 LIFF、作业和账号分开保存。
function readSaved() {
    if (!state.key) return null;
    try {
        const raw = localStorage.getItem(state.key);
        if (!raw) return null;
        const record = JSON.parse(raw);
        if (record?.v !== 1 || !Array.isArray(record.ids)) return null;
        const valid = new Set(record.ids.filter(id => ids.has(id)));
        const all = valid.size === ids.size;
        return {
            ids: valid,
            finishedAt: all && Number.isSafeInteger(record.finishedAt) && record.finishedAt > 0 &&
                record.finishedAt <= Date.now() ? record.finishedAt : 0
        };
    } catch { return null; }
}
function mergeSaved(record) {
    if (!record) return;
    for (const id of record.ids) {
        if (state.learned.has(id)) continue;
        state.learned.add(id);
        paintCard(id);
    }
    if (record.finishedAt && (!state.finishedAt || record.finishedAt < state.finishedAt)) {
        state.finishedAt = record.finishedAt;
    }
}
function saveProgress() {
    const previous = readSaved();
    mergeSaved(previous);
    if (finished() && !state.finishedAt) state.finishedAt = Date.now();
    if (!state.key) return;
    // 已完整保存的通关记录直接沿用，重开和补截图都不更新时间。
    if (previous?.finishedAt && previous.finishedAt === state.finishedAt) return;
    try {
        localStorage.setItem(state.key, JSON.stringify({
            v: 1, ids: [...state.learned], finishedAt: state.finishedAt
        }));
        state.canSave = true;
    } catch {
        state.canSave = false; // 无法持久保存时仍可在当前页面练习和截图
    }
}
function completeSentence(id) {
    const first = !state.learned.has(id);
    if (!first) { playEffect('bubble'); return; }
    if (view.filter === 'todo') view.held = id;
    state.learned.add(id);
    paintCard(id);
    saveProgress();
    drawProgress();
    if (finished()) {
        hideNotice();
        showResult();
        playEffect('win');
    } else {
        playEffect('ding');
        releaseHeardSoon(id);
    }
}

function drawResult() {
    $('summary').hidden = !finished();
    if (!finished()) return;
    $('summary').textContent = t('receipt');
    $('summary').setAttribute('aria-label', t('receipt') + ' · ' + resultTitle);
    $('winOther').textContent = copy.win[zh ? 0 : 1];
    $('winOther').lang = zh ? 'th' : 'zh-CN';
    $('reviewStars').hidden = !view.stars.size;
    $('reviewStars').textContent = t('reviewCount', view.stars.size);
    $('finalScore').textContent = ids.size + ' / ' + ids.size;
    const joining = state.who === 'joining';
    $('userName').textContent = joining ? t('joining') : state.name || t('noName');
    if (state.avatar && $('userImg').getAttribute('src') !== state.avatar) {
        $('userImg').src = state.avatar;
    }
    if (state.finishedAt) {
        const date = new Date(state.finishedAt);
        $('displayTime').dateTime = date.toISOString();
        $('displayTime').textContent = date.toLocaleString(zh ? 'zh-CN' : 'th-TH', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    }
    $('checkinLesson').textContent = resultTitle;
    const hint = t(state.name ? 'screenshot' : 'addName');
    $('checkinText').textContent = joining ? '' :
        (state.canSave ? hint : hint + '\n' + t('screenshotNow'));
    $('returnLine').hidden = !state.inClient;
}
function showResult() {
    if (dialog.open) return;
    cancelAudio();
    stopEffect();
    hideNotice();
    drawResult();
    dialogOrigin = document.activeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else {
        dialog.setAttribute('open', '');
        dialog.dataset.fallback = 'true';
        $('review').focus();
    }
    // 小屏幕补截图时先看到昵称、完成时间和教材信息。
    dialog.scrollTop = 0;
}
function closeResult() {
    if (typeof dialog.close === 'function') dialog.close();
    else {
        dialog.removeAttribute('open');
        delete dialog.dataset.fallback;
        dialogOrigin?.focus();
    }
}

function within(promise, ms) {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
function loadSdk() {
    if (window.liff) return Promise.resolve(window.liff);
    return new Promise((resolve, reject) => {
        const tag = document.createElement('script');
        tag.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js';
        tag.async = true;
        tag.onload = () => window.liff ? resolve(window.liff) : reject(new Error('sdk'));
        tag.onerror = () => reject(new Error('sdk'));
        document.head.appendChild(tag);
    });
}
async function localHash(subject) {
    const bytes = new TextEncoder().encode(CONFIG.liffId + '|' + subject);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join('');
}
function claims(sdk) {
    try { return sdk.getDecodedIDToken?.() || {}; } catch { return {}; }
}
async function getIdentity(sdk) {
    if (!sdk) return null;
    if (!sdk.isLoggedIn()) return null;
    const { sub, name, picture } = claims(sdk);
    // 本地显示资料。没有 openid 时，仍尽量按账号保留点读进度。
    let profile;
    if (!sub || !name) {
        try { profile = await within(sdk.getProfile(), 3000); } catch { /* 无 profile 授权 */ }
    }
    const user = sub || profile?.userId;
    if (!user) return null;
    const avatar = picture || profile?.pictureUrl || '';
    return {
        name: name || profile?.displayName || '',
        avatar: /^https:\/\//i.test(avatar) ? avatar : '',
        inClient: !!sdk.isInClient?.(),
        hash: await localHash(user)
    };
}
async function connect(sdk) {
    let profile = null;
    try { profile = await within(getIdentity(sdk), 12000); } catch { /* 离线或 SDK 故障 */ }
    const prefix = ['sdu', CONFIG.liffId, assignment].join(':') + ':';
    state.who = profile ? 'line' : 'guest';
    if (profile) {
        state.name = profile.name;
        state.avatar = profile.avatar;
        state.inClient = profile.inClient;
    }
    const person = profile?.hash || 'guest';
    state.key = prefix + person;
    state.starsKey = ['sdu', CONFIG.liffId, lesson.starsKey, person, 'study', 2].join(':');
    // 连接期间已听完的句子只并入本次身份。历史访客记录绝不并入某个 LINE 账号。
    const hadNew = state.learned.size > 0 && !finished();
    const stored = readSaved();
    saveProgress();
    syncPrefs();
    redraw();
    if (finished() && hadNew && stored?.ids.size !== ids.size && !dialog.open) showResult();
}

for (const mode of ['th','zh','listen']) $(mode + 'Btn').onclick = () => changeMode(mode);
for (const filter of ['all','todo','stars']) $(filter + 'Btn').onclick = () => selectFilter(filter);
$('showAll').onclick = () => selectFilter('all');
$('reviewStars').onclick = () => { closeResult(); selectFilter('stars'); };
$('jump').onclick = () => {
    const id = firstUnheard();
    if (!id) return;
    if (view.filter !== 'all') selectFilter('all', false);
    // 跳到下一道盲听题时也要先盖住答案，保留当前练习模式。
    if (view.mode === 'listen' && view.revealed) {
        const prev = view.revealed;
        view.revealed = null;
        paintCard(prev);
    }
    const {card} = cards.get(id);
    card.focus({ preventScroll:true });
    card.scrollIntoView({ block:'start' });
};
$('review').onclick = () => {
    closeResult();
    if (view.filter === 'todo') selectFilter('all');
};
$('audioRetry').onclick = () => { if (notice) togglePlay(notice.id); };
$('dismiss').onclick = hideNotice;
$('summary').onclick = showResult;
$('userImg').onload = () => { $('userImg').hidden = false; $('medal').hidden = true; };
$('userImg').onerror = () => { $('userImg').hidden = true; $('medal').hidden = false; };
$('identityBtn').onclick = () => {
    if (state.canSave || !state.learned.size || window.confirm(t('refresh'))) location.reload();
};
$('returnLine').onclick = () => {
    if (!finished() || !state.inClient) return;
    closeResult();
    try { window.liff.closeWindow(); } catch { /* 外部浏览器仍可复习 */ }
};
window.addEventListener('storage', event => {
    if (!state.key) return;
    if (event.key === prefsKey()) {
        syncPrefs();
        redraw();
        return;
    }
    if (event.key !== state.key) return;
    const other = readSaved();
    if (!other) return;
    mergeSaved(other);
    if (active && !allowed(active.id)) suspend();
    if (state.learned.size > other.ids.size || (finished() && !other.finishedAt)) saveProgress();
    drawProgress();
});
function suspend() {
    cancelAudio();
    stopEffect();
    last = null;
}
window.addEventListener('pagehide', suspend);
document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
});
window.addEventListener('resize', updateHeaderHeight);
if (window.ResizeObserver) new ResizeObserver(updateHeaderHeight).observe($('lessonHeader'));

// HTML 中不包含教材。只取目录和当前单元，录音在点读时加载。
async function readData(path) {
    const response = await fetch(path, { cache:'no-cache', credentials:'same-origin' });
    if (!response.ok) throw new Error('Lesson file unavailable');
    return response.json();
}
async function initSdk() {
    const sdk = await loadSdk();
    await sdk.init({ liffId: CONFIG.liffId });
    return sdk;
}
async function getLesson() {
    // 先等 LIFF 还原 URL，绝不自行改写 liff.* 或把它当教材地址。
    const [sdk, raw] = await Promise.all([
        within(initSdk(), 12000).catch(() => null),
        within(readData('catalog.json'), 12000)
    ]);
    const index = LessonData.catalog(raw);
    const selection = LessonData.resolve(index, location.search);
    const path = selection.unit.path + '?v=' + selection.unit.revision;
    const content = await within(readData(path), 12000);
    return { ...selection, content, sdk };
}
async function boot() {
    $('filterBar').hidden = true;
    $('lessonTitle').textContent = 'กำลังเปิดบทเรียน…';
    try {
        const {unit, task, content, sdk} = await getLesson();
        const material = LessonData.material(unit, content);
        lesson = unit;
        assignment = task.id;
        // 同一教材若有多轮练习，截图中同时标明本次作业。
        resultTitle = unit.assignments.length > 1 && task.label !== unit.title
            ? unit.title + ' · ' + task.label : unit.title;
        sentences = material;
        ids = new Set(sentences.map(s => s.id));
        $('bookTitle').textContent = lesson.title;
        document.title = lesson.title + ' · Chinese for SDU';
        $('ogTitle').setAttribute('content', lesson.title);
        renderList();
        $('filterBar').hidden = false;
        changeMode('th');
        watchTextLayout();
        connect(sdk);
    } catch {
        // 不显示其他教材，也不写入本机进度。复用旧版重试控件。
        $('lessonTitle').textContent = 'เปิดบทเรียนไม่ได้ · 课程未能打开';
        $('lessonHeader').hidden = true;
        $('filterBar').hidden = true;
        $('list').replaceChildren();
        $('empty').hidden = false;
        $('emptyTitle').textContent = 'เปิดบทเรียนไม่ได้';
        $('emptyHelp').textContent = 'โปรดตรวจสอบลิงก์และอินเทอร์เน็ต หรือติดต่อครู · 请核对课程链接和网络，或联系老师。';
        $('showAll').textContent = 'ลองอีกครั้ง · 重试';
        $('showAll').onclick = () => location.reload();
    }
}
boot();
})();
