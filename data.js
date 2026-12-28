/* ============================================================================
 * Project: Chronicles of the Old World (WHFB Chronicles)
 * Author: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * All rights to the UI, map compilation, and source code belong to the author.
 * ============================================================================ */
const MAP_IMAGE_SRC = 'map_base_hq.webp';

const DEFAULT_ERAS = [
    { id: 'era_legends', name: 'Время легенд', year: 'до 1 ИК' },
    { id: 'era_karl', name: 'Эпоха Карла Франца', year: '2502-2519 ИК' },
    { id: 'era_endtimes', name: 'Конец Времён', year: '2519-2528 ИК' },
];

const DEFAULT_FACTIONS = [
    { id: 'empire', name: 'Империя', color: '#dc2626' }, // алый красный
    { id: 'dwarfs', name: 'Гномы (Дави)', color: '#ea580c' }, // насыщенный медно-оранжевый
    { id: 'highelves', name: 'Высшие эльфы', color: '#0891b2' }, // яркий лазурно-бирюзовый (Лотерн)
    { id: 'darkelves', name: 'Тёмные эльфы', color: '#9333ea' }, // яркий пурпурно-фиолетовый
    { id: 'woodelves', name: 'Лесные эльфы', color: '#16a34a' }, // изумрудно-лесной зелёный
    { id: 'undead', name: 'Нежить / Нагаш', color: '#334155' }, // мрачный сланцево-пепельный
    { id: 'skaven', name: 'Скавены', color: '#84cc16' }, // кислотно-лаймовый (варп-камень)
    { id: 'chaos', name: 'Воины Хаоса', color: '#111827' }, // угольно-чёрный
    { id: 'greenskins', name: 'Орки и гоблины', color: '#4d7c0f' }, // тёмный оливково-болотный
    { id: 'tombkings', name: 'Цари Гробниц', color: '#eab308' }, // чистое золото Неехары
    { id: 'vampires', name: 'Графы Вампиров', color: '#881337' }, // тёмный бордово-винный
];

const DEFAULT_PINS = [
    {
        id: 1,
        xPercent: 22.5,
        yPercent: 34.0,
        name: 'Малекит и Аэнарион',
        faction: 'highelves',
        book: 'Цикл «История Раскола»',
        eras: ['era_legends'],
        status: 'Прочитано',
        notes: 'Гражданская война на Ултуане и падение Малекита в пламя Азуриана.',
    },
    {
        id: 2,
        xPercent: 14.0,
        yPercent: 21.0,
        name: 'Наггаронд (Исход)',
        faction: 'darkelves',
        book: '«Каледор» (История Раскола)',
        eras: ['era_legends', 'era_karl'],
        status: 'Прочитано',
        notes: 'Основание королевства тёмных эльфов в Земле Стужи.',
    },
    {
        id: 3,
        xPercent: 54.0,
        yPercent: 68.0,
        name: 'Нагаш (Кхемри)',
        faction: 'undead',
        book: 'Цикл «Возвышение Нагаша»',
        eras: ['era_legends'],
        status: 'Прочитано',
        notes: 'Зарождение некромантии в Неехаре и создание Чёрной Пирамиды.',
    },
    {
        id: 4,
        xPercent: 48.5,
        yPercent: 40.5,
        name: 'Зигмар Молотодержец',
        faction: 'empire',
        book: 'Цикл «Легенда о Зигмаре»',
        eras: ['era_legends'],
        status: 'Прочитано',
        notes: 'Объединение племён людей и битва на перевале Чёрного Огня.',
    },
];

const DEFAULT_LABELS = [
    { id: 1, xPercent: 14.0, yPercent: 24.0, text: 'Наггарот', size: 15 },
    { id: 2, xPercent: 22.5, yPercent: 37.5, text: 'Ултуан', size: 15 },
    { id: 4, xPercent: 49.0, yPercent: 38.0, text: 'Империя', size: 15 },
    { id: 6, xPercent: 56.5, yPercent: 46.0, text: 'Краесветные горы', size: 13 },
    { id: 7, xPercent: 53.0, yPercent: 65.0, text: 'Неехара', size: 15 },
];

function safeJsonParse(key, fallback, validator) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (validator && !validator(parsed)) return fallback;
        return parsed;
    } catch (e) {
        console.warn('Corrupted localStorage key:', key, e);
        return fallback;
    }
}

// Миграция и нормализация старых данных (исправляет счётчики и привязку к эпохам при старте)
function normalizeLoadedData() {
    let eras = safeJsonParse('wh_eras', DEFAULT_ERAS, (v) => Array.isArray(v) && v.length > 0);

    let activeEra = localStorage.getItem('wh_active_era') || eras[0].id;
    if (activeEra !== 'all' && !eras.some((e) => e.id === activeEra)) {
        activeEra = eras[0].id;
    }

    let pins = safeJsonParse('wh_pins', DEFAULT_PINS, (v) => Array.isArray(v));
    pins = pins.map((p) => {
        let pinEras = Array.isArray(p.eras) ? p.eras : p.era ? [p.era] : [eras[0].id];
        pinEras = pinEras.filter((id) => eras.some((e) => e.id === id));
        if (!pinEras.length) pinEras = [eras[0].id];
        return { ...p, eras: pinEras };
    });

    return { eras, activeEra, pins };
}

const initNorm = normalizeLoadedData();

const state = {
    eraProvinces: {},
    mode: 'view',
    fillAction: 'add',
    eras: initNorm.eras,
    activeEra: initNorm.activeEra,
    factions: safeJsonParse('wh_factions', DEFAULT_FACTIONS, (v) => Array.isArray(v) && v.length > 0),
    selectedFaction: null,
    pins: initNorm.pins,
    labels: safeJsonParse('wh_labels', DEFAULT_LABELS, (v) => Array.isArray(v)),
    history: [],
    redoStack: [],
    editingPinId: null,
    editingFactionId: null,
    editingEraId: null,
    editingLabelId: null,
    pendingCoords: null,
};

let cachedDbPromise = null;
let idbWriteChain = Promise.resolve();

function openDB() {
    if (cachedDbPromise) return cachedDbPromise;
    cachedDbPromise = new Promise((resolve, reject) => {
        try {
            if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
            const req = indexedDB.open('WarhammerChroniclesDB', 2);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains('storage')) {
                    db.createObjectStore('storage');
                }
            };
            req.onsuccess = () => {
                const db = req.result;
                db.onversionchange = () => {
                    db.close();
                    cachedDbPromise = null;
                };
                resolve(db);
            };
            req.onerror = () => {
                cachedDbPromise = null;
                reject(req.error);
            };
            req.onblocked = () => {
                cachedDbPromise = null;
                reject(new Error('IndexedDB blocked'));
            };
        } catch (err) {
            cachedDbPromise = null;
            reject(err);
        }
    });
    return cachedDbPromise;
}

function dbPut(key, val) {
    idbWriteChain = idbWriteChain
        .then(async () => {
            const db = await openDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction('storage', 'readwrite');
                tx.objectStore('storage').put(val, key);
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error);
            });
        })
        .catch((err) => {
            console.warn('IndexedDB write skipped:', err);
        });
    return idbWriteChain;
}

async function dbGet(key) {
    try {
        const db = await openDB();
        return await new Promise((resolve) => {
            const tx = db.transaction('storage', 'readonly');
            const req = tx.objectStore('storage').get(key);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        });
    } catch (err) {
        console.warn('IndexedDB read fallback:', err);
        return null;
    }
}

async function saveMapToDB(dataUrl) {
    await dbPut('mainMap', dataUrl);
}

async function loadMapFromDB() {
    return await dbGet('mainMap');
}

async function loadLayersFromDB() {
    const ep = await dbGet('eraProvinces');
    if (ep && Object.keys(ep).length) {
        state.eraProvinces = ep;
    } else {
        const lsBackup = safeJsonParse('wh_era_provinces_backup', null, (v) => v && typeof v === 'object');
        if (lsBackup) state.eraProvinces = lsBackup;
    }
}

function getExportPayload() {
    const raw = JSON.stringify(
        {
            savedAt: Date.now(),
            eras: state.eras,
            factions: state.factions,
            pins: state.pins,
            labels: state.labels,
            eraProvinces: state.eraProvinces,
        },
        null,
        2,
    );

    // Группируем провинции внутри каждой эпохи по 6 штук в строку для компактности и читаемости JSON
    return raw.replace(/"eraProvinces":\s*\{[\s\S]*?\n  \}/, (block) => {
        return block.replace(/(\{\n)([\s\S]*?)(\n    \})/g, (_, open, body, close) => {
            const entries = body
                .split(',\n')
                .map((s) => s.trim())
                .filter(Boolean);
            const lines = [];
            for (let i = 0; i < entries.length; i += 6) {
                lines.push('      ' + entries.slice(i, i + 6).join(', '));
            }
            return open + lines.join(',\n') + close;
        });
    });
}

let saveTimer = null;

async function saveState() {
    localStorage.setItem('wh_eras', JSON.stringify(state.eras));
    localStorage.setItem('wh_active_era', state.activeEra);
    localStorage.setItem('wh_factions', JSON.stringify(state.factions));
    localStorage.setItem('wh_pins', JSON.stringify(state.pins));
    localStorage.setItem('wh_labels', JSON.stringify(state.labels));

    try {
        localStorage.setItem('wh_era_provinces_backup', JSON.stringify(state.eraProvinces));
    } catch (e) {}
    await dbPut('eraProvinces', state.eraProvinces);
}

async function linkAutoSaveFile() {
    if (window.location.protocol.startsWith('http')) {
        await saveState();
        showToast(t('toastAutoSaveOk'));
        return;
    }
    showToast(t('toastAutoSaveExe'));
}

function showToast(msg) {
    const box = document.getElementById('toastBox');
    box.textContent = msg;
    box.style.display = 'flex';
    clearTimeout(box._timer);
    box._timer = setTimeout(() => {
        box.style.display = 'none';
    }, 4200);
}

function hideToast() {
    const box = document.getElementById('toastBox');
    if (box) {
        clearTimeout(box._timer);
        box.style.display = 'none';
    }
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
