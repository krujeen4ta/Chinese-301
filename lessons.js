/* 中文点读 V3.1 / 前端和本地发布检查器共用数据规则。 */
(function (root) {
    'use strict';
    const code = s => typeof s === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/.test(s);
    const text = (s, limit) => typeof s === 'string' && s.trim().length > 0 && s.length <= limit;
    const number = n => Number.isSafeInteger(n) && n > 0 && n <= 9999;
    const validPath = path => typeof path === 'string' &&
        path.split('/').every(part => /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(part));
    function requireValue(ok, part) {
        if (!ok) throw new Error('Invalid lesson data: ' + part);
    }
    function catalog(raw) {
        requireValue(raw?.schema === 1 && Array.isArray(raw.units) && raw.units.length &&
            code(raw.default?.book) && code(raw.default?.unit), 'catalog');
        const units = new Map(), tasks = new Map(), scopes = new Set(), labels = new Set();
        for (const item of raw.units) {
            requireValue(code(item?.book) && code(item.unit), 'book/unit');
            const key = item.book + '/' + item.unit;
            const folder = 'books/' + key;
            const audioDir = item.audioDir === undefined ? folder + '/audio' : item.audioDir;
            const starsKey = item.starsKey === undefined ? 'unit/' + key : item.starsKey;
            requireValue(!units.has(key) && code(item.revision) && text(item.title, 80) &&
                number(item.count) && item.count <= 1000 && validPath(audioDir) &&
                (item.starsKey === undefined || code(starsKey)) && !scopes.has(starsKey) &&
                Array.isArray(item.assignments) && item.assignments.length, key);
            scopes.add(starsKey);
            const unit = { ...item, key, starsKey, audioDir, path:folder + '/lesson.json' };
            units.set(key, unit);
            for (const task of item.assignments) {
                requireValue(code(task?.id) && text(task.label, 128) && typeof task.enabled === 'boolean' &&
                    !tasks.has(task.id) && !labels.has(task.label.trim()), 'assignment in ' + key);
                labels.add(task.label.trim());
                tasks.set(task.id, { unit, task });
            }
        }
        const home = raw.default.book + '/' + raw.default.unit;
        requireValue(units.get(home)?.assignments[0]?.enabled, 'default');
        return { home, units, tasks };
    }
    // 只接受已登记的编号。没有参数才使用旧入口，错误链接不可回落到其他教材。
    function resolve(index, search) {
        const q = new URLSearchParams(search);
        if (q.has('liff.state')) throw new Error('LIFF redirect pending');
        function param(key) {
            const vals = q.getAll(key);
            if (!vals.length) return null;
            requireValue(vals.length === 1 && code(vals[0]), 'parameter ' + key);
            return vals[0];
        }
        const book = param('book'), unit = param('unit'), id = param('assignment');
        requireValue(!unit || !!book, 'missing book');
        const selected = id ? index.tasks.get(id) : null;
        if (id) requireValue(selected && (!book || book === selected.unit.book) &&
            (!unit || unit === selected.unit.unit), 'assignment');
        const entry = selected?.unit || index.units.get(book ? book + '/' + (unit || '01') : index.home);
        if (!entry) throw new Error('Unknown lesson');
        const task = selected?.task || entry.assignments[0];
        requireValue(task.enabled, 'closed assignment');
        return { unit: entry, task };
    }
    function material(unit, raw) {
        requireValue(raw?.book === unit.book && raw.unit === unit.unit && raw.revision === unit.revision &&
            Array.isArray(raw.sentences) && raw.sentences.length === unit.count, unit.path);
        let previous = 0;
        return raw.sentences.map((s, i) => {
            requireValue(number(s?.id) && s.id > previous && text(s.zh, 2000) && text(s.th, 2000) &&
                (s.audioId === undefined || number(s.audioId)) &&
                (s.b === undefined || typeof s.b === 'boolean'), unit.path + ' row ' + (i + 1));
            previous = s.id;
            return Object.freeze({ id:s.id, zh:s.zh, th:s.th, audioId:s.audioId ?? s.id, b:s.b !== false });
        });
    }
    function audio(unit, sentence, track) {
        return unit.audioDir + '/' + sentence.audioId + (track === 'B' ? '-b' : '') + '.mp3';
    }
    const api = Object.freeze({ catalog, resolve, material, audio });
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.LessonData = api;
})(globalThis);
