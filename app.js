/* ============================================================================
 * Project: Chronicles of the Old World (WHFB Chronicles)
 * Author: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * All rights to the UI, map compilation, and source code belong to the author.
 * ============================================================================ */
let scale = 0.6,
    panX = 0,
    panY = 0;
let isPanning = false,
    isPaintingProvinces = false,
    dragMoved = false;
let startX = 0,
    startY = 0,
    draggedItem = null;
let dragHoldTimer = null,
    isDragArmed = false;
let dragStartClientX = 0,
    dragStartClientY = 0;
let dragOffsetX = 0,
    dragOffsetY = 0;

const mapContainer = document.getElementById('mapContainer');
const mapWrapper = document.getElementById('mapWrapper');
const IS_MOBILE =
    window.matchMedia('(pointer: coarse)').matches &&
    (Math.min(window.innerWidth, window.innerHeight) <= 950 ||
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
if (IS_MOBILE) document.body.classList.add('is-mobile');

function migrateDefaultFactionColors() {
    const updates = {
        highelves: { old: ['#3b82f6', '#0d9488', '#0ea5e9'], next: '#0891b2' },
        undead: { old: ['#0d9488', '#475569'], next: '#334155' },
        skaven: { old: ['#4d7c0f'], next: '#84cc16' },
        tombkings: { old: ['#ca8a04'], next: '#eab308' },
        dwarfs: { old: ['#d97706'], next: '#ea580c' },
    };
    let changed = false;
    state.factions.forEach((f) => {
        if (f.id === 'bretonnia' && f.name === 'Бретония') {
            f.name = 'Бретонния';
            changed = true;
        }
        const rule = updates[f.id];
        if (rule && f.color && rule.old.includes(f.color.toLowerCase())) {
            f.color = rule.next;
            changed = true;
        }
    });

    const labelMap = {
        НАГГАРОТ: 'Наггарот',
        УЛТУАН: 'Ултуан',
        ЛЮСТРИЯ: 'Люстрия',
        ИМПЕРИЯ: 'Империя',
        БРЕТОННИЯ: 'Бретонния',
        БРЕТОНИЯ: 'Бретонния',
        'КРАЕСВЕТНЫЕ ГОРЫ': 'Краесветные горы',
        НЕЕХАРА: 'Неехара',
        'ВЕЛИКИЙ КАТАЙ': 'Великий Катай',
    };
    state.labels.forEach((l) => {
        if (labelMap[l.text]) {
            l.text = labelMap[l.text];
            changed = true;
        }
    });

    if (changed) saveState();
}

async function init() {
    await loadLayersFromDB();
    if (IS_MOBILE) {
        const legEra = state.eras.find((e) => e.id === 'era_legends');
        if (legEra && legEra.name.includes('(')) legEra.name = currentLang === 'en' ? 'Time of Legends' : 'Время легенд';
    }
    migrateDefaultFactionColors();
    migratePinBooks();
    applyStaticTranslations();
    renderEras();
    renderFactions();
    renderPins();
    renderLabels();

    const bordersEl = document.getElementById('bordersOverlay');
    if (bordersEl) {
        bordersEl.src = IS_MOBILE ? 'img/borders_baked_mob.webp' : 'img/borders_baked_2x.webp';
    }

    if (IS_MOBILE) {
        document.getElementById('statusBar').textContent = t('statusMobView');
        const fillHint = document.getElementById('fillHintText');
        if (fillHint) fillHint.dataset.i18n = 'fillHintMobile';
        const toolsTitle = document.getElementById('secToolsTitle');
        if (toolsTitle) toolsTitle.dataset.i18n = 'secToolsMobile';
        applyStaticTranslations();
    }

    if (!localStorage.getItem('wh_lang_chosen')) {
        const wModal = document.getElementById('welcomeLangModal');
        if (wModal) wModal.style.display = 'flex';
    }

    const img = new Image();
    img.onload = () => setupCanvases(img);
    img.onerror = () => {
        document.getElementById('statusBar').textContent = t('mapNotFound');
        showToast(t('mapNotFound'));
    };
    const activeMapSrc = IS_MOBILE ? 'img/map_base_mob.webp' : MAP_IMAGE_SRC;
    img.src = activeMapSrc;
}

function remapEraProvincesToNearest() {
    if (typeof VECTOR_PROVINCES === 'undefined' || !VECTOR_PROVINCES.length) return;
    const validIds = new Set(VECTOR_PROVINCES.map((p) => p.id));
    let changed = false;

    Object.keys(state.eraProvinces).forEach((eraId) => {
        const oldMap = state.eraProvinces[eraId];
        if (!oldMap) return;
        const newMap = {};

        Object.keys(oldMap).forEach((key) => {
            const facId = oldMap[key];
            if (validIds.has(key)) {
                newMap[key] = facId;
                return;
            }
            // Если ключ в формате prov_X_Y немного сдвинулся — ищем ближайшую провинцию в радиусе 35 px
            const m = key.match(/^prov_(\d+)_(\d+)$/);
            if (m) {
                const ox = parseInt(m[1], 10);
                const oy = parseInt(m[2], 10);
                let bestProv = null;
                let bestDist = 35;
                VECTOR_PROVINCES.forEach((p) => {
                    const d = Math.hypot(p.cx - ox, p.cy - oy);
                    if (d < bestDist) {
                        bestDist = d;
                        bestProv = p;
                    }
                });
                if (bestProv) {
                    newMap[bestProv.id] = facId;
                    changed = true;
                }
            }
        });
        state.eraProvinces[eraId] = newMap;
    });

    if (changed) saveState();
}

function setupCanvases(img) {
    baseCanvas.width = img.width;
    baseCanvas.height = img.height;
    mapWrapper.style.width = img.width + 'px';
    mapWrapper.style.height = img.height + 'px';
    baseCtx.drawImage(img, 0, 0);

    // Заранее прогреваем декодирование слоя границ в видеопамять до первого зума
    const bordersImg = document.getElementById('bordersOverlay');
    if (bordersImg && bordersImg.decode) {
        bordersImg.decode().catch(() => {});
    }

    initProvincesLayer(img.width, img.height);
    remapEraProvincesToNearest();

    scale = Math.min(mapContainer.clientWidth / img.width, mapContainer.clientHeight / img.height);
    panX = (mapContainer.clientWidth - img.width * scale) / 2;
    panY = (mapContainer.clientHeight - img.height * scale) / 2;
    switchEra();
    updateTransform();
    applyDeepLink();
    prevViewportW = mapContainer.clientWidth;
    prevViewportH = mapContainer.clientHeight;
}

function openConfirm(text, onConfirm) {
    document.getElementById('confirmText').textContent = text;
    const okBtn = document.getElementById('confirmOkBtn');
    okBtn.onclick = () => {
        closeModal('confirmModal');
        onConfirm();
    };
    document.getElementById('confirmModal').style.display = 'flex';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
    if (formSnapshots[id]) delete formSnapshots[id];
}

/* --- 29.12: единый размер подписей регионов и защита карточек от потери правок --- */
const LABEL_FONT_SIZE = 13;
let cycleFilter = '';

/* 29.12: приглушаем цвет фракции у флажков на карте — без кислотных оттенков */
function muteMapColor(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const r = ((n >> 16) & 255) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    let s = 0;
    let l = (max + min) / 2;
    if (d) {
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        else if (max === g) h = ((b - r) / d + 2) / 6;
        else h = ((r - g) / d + 4) / 6;
    }
    s = Math.min(s, 0.38);
    l = Math.min(0.46, Math.max(0.3, l));
    const hue = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    };
    let rgb;
    if (s === 0) rgb = [l, l, l];
    else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        rgb = [hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)];
    }
    return (
        '#' +
        rgb
            .map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0'))
            .join('')
    );
}

const formSnapshots = {};
const formReaders = {
    pinModal: () =>
        JSON.stringify([
            document.getElementById('pinName').value,
            document.getElementById('pinFaction').value,
            document.getElementById('pinBook').value,
            document.getElementById('pinCycle').value,
            document.getElementById('pinStatus').value,
            document.getElementById('pinNotes').value,
            document.getElementById('pinLink') ? document.getElementById('pinLink').value : '',
            Array.from(document.querySelectorAll('#pinErasList input:checked')).map((cb) => cb.value),
        ]),
    factionModal: () =>
        JSON.stringify([
            document.getElementById('facNameInput').value,
            document.getElementById('facColorInput').value,
            document.getElementById('facLinkInput') ? document.getElementById('facLinkInput').value : '',
        ]),
    eraModal: () =>
        JSON.stringify([document.getElementById('eraNameInput').value, document.getElementById('eraYearInput').value]),
    labelModal: () => JSON.stringify([document.getElementById('labelTextInput').value]),
};
const formSavers = {
    pinModal: () => savePin(),
    factionModal: () => saveFaction(),
    eraModal: () => saveEra(),
    labelModal: () => saveLabel(),
};
let unsavedModalSource = null;

function markFormClean(id) {
    if (formReaders[id]) formSnapshots[id] = formReaders[id]();
}

function isFormDirty(id) {
    return Boolean(formSnapshots[id]) && formSnapshots[id] !== formReaders[id]();
}

function openUnsavedDialog(id) {
    unsavedModalSource = id;
    const modal = document.getElementById('unsavedModal');
    if (modal) modal.style.display = 'flex';
}

function resolveUnsaved(shouldSave) {
    const id = unsavedModalSource;
    unsavedModalSource = null;
    const modal = document.getElementById('unsavedModal');
    if (modal) modal.style.display = 'none';
    if (!id) return;
    if (shouldSave) {
        if (formSavers[id]) formSavers[id]();
    } else {
        closeModal(id);
    }
}

/* Закрытие карточки: если в полях есть правки, спрашиваем «Сохранить изменения?» */
function requestClose(id) {
    if (isFormDirty(id)) {
        openUnsavedDialog(id);
        return;
    }
    closeModal(id);
}

(function bindUnsavedButtons() {
    const discard = document.getElementById('unsavedDiscardBtn');
    if (discard) discard.onclick = () => resolveUnsaved(false);
    const keep = document.getElementById('unsavedSaveBtn');
    if (keep) keep.onclick = () => resolveUnsaved(true);
})();

/* Поля «Книга» и «Цикл»: кавычки больше не разделитель, старые записи раскладываются */
function cleanBookField(value) {
    return String(value || '')
        .replace(/[«»"„“']/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function splitLegacyBook(pin) {
    const rawBook = (pin.book || '').trim();
    const rawCycle = (pin.cycle || '').trim();
    if (rawCycle) return { book: cleanBookField(rawBook), cycle: cleanBookField(rawCycle) };
    let m = rawBook.match(/^цикл\s*[«"'](.+?)[»"']$/i);
    if (m) return { book: '', cycle: cleanBookField(m[1]) };
    m = rawBook.match(/^[«"'](.+?)[»"']\s*\((.+)\)$/);
    if (m) return { book: cleanBookField(m[1]), cycle: cleanBookField(m[2]) };
    return { book: cleanBookField(rawBook), cycle: '' };
}

function migratePinBooks() {
    let changed = false;
    state.pins.forEach((p) => {
        const parts = splitLegacyBook(p);
        if (parts.book !== (p.book || '').trim() || parts.cycle !== (p.cycle || '').trim()) {
            p.book = parts.book;
            p.cycle = parts.cycle;
            changed = true;
        }
    });
    if (changed) saveState();
}

function cycleFilterKey(pin) {
    return (pin.cycle || '').trim();
}

function onCycleFilterChange() {
    const sel = document.getElementById('filterCycle');
    cycleFilter = sel ? sel.value : '';
    renderPins();
}

/* Фильтр по циклам: «Цикл (прочитанных книг / всего книг цикла)» */
function renderCycleFilter() {
    const sel = document.getElementById('filterCycle');
    if (!sel) return;
    const groups = new Map();
    state.pins.forEach((pin) => {
        const cycle = cycleFilterKey(pin);
        if (!cycle) return;
        if (!groups.has(cycle)) groups.set(cycle, new Map());
        const books = groups.get(cycle);
        const book = (pin.book || '').trim() || '#' + pin.id;
        books.set(book, (books.get(book) || false) || pin.status === 'Прочитано');
    });
    const prev = cycleFilter || sel.value;
    const lang = typeof currentLang !== 'undefined' ? currentLang : 'ru';
    sel.innerHTML = '';
    sel.appendChild(new Option(t('filterCycleAll'), ''));
    Array.from(groups.entries())
        .sort((a, b) => a[0].localeCompare(b[0], lang))
        .forEach(([cycle, books]) => {
            const total = books.size;
            const read = Array.from(books.values()).filter(Boolean).length;
            sel.appendChild(new Option(`${cycle} (${read}/${total})`, cycle));
        });
    if (prev && groups.has(prev)) sel.value = prev;
    cycleFilter = sel.value;
    sel.style.display = groups.size ? '' : 'none';
}


let modalClosedAt = 0;
function isModalCooldown() {
    return Date.now() - modalClosedAt < 350;
}

document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.addEventListener('mousedown', (e) => {
        if (e.target === overlay) {
            modalClosedAt = Date.now();
            requestClose(overlay.id);
        }
    });
    overlay.addEventListener(
        'touchstart',
        (e) => {
            if (e.target === overlay) {
                e.preventDefault();
                e.stopPropagation();
                modalClosedAt = Date.now();
                requestClose(overlay.id);
            }
        },
        { passive: false },
    );
    overlay.addEventListener(
        'touchmove',
        (e) => {
            const modalBox = overlay.querySelector('.modal');
            if (e.target === overlay || !modalBox || modalBox.scrollHeight <= modalBox.clientHeight) {
                e.preventDefault();
            }
            e.stopPropagation();
        },
        { passive: false },
    );
});

function onSearchInput(inputId, clearId, renderFn) {
    const val = document.getElementById(inputId).value;
    document.getElementById(clearId).style.display = val ? 'flex' : 'none';
    renderFn();
}

function clearSearch(inputId, clearId, renderFn) {
    document.getElementById(inputId).value = '';
    document.getElementById(clearId).style.display = 'none';
    renderFn();
}

function showEmptyList(container, textKey = 'searchNothingFound') {
    if (!container) return;
    const empty = document.createElement('div');
    empty.className = 'list-empty';
    empty.textContent = t(textKey);
    container.appendChild(empty);
}

let draggedEraIndex = null;
let isEraDragging = false;

function updateEraSliderUI(rawVal = null) {
    const slider = document.getElementById('eraRangeSlider');
    const bubble = document.getElementById('eraSliderBubble');
    if (!slider || !state.eras.length) return;

    const maxIdx = Math.max(0, state.eras.length - 1);
    slider.max = maxIdx;
    slider.disabled = maxIdx === 0;

    let currentVal = rawVal !== null ? rawVal : state.eras.findIndex((e) => e.id === state.activeEra);
    if (currentVal < 0) currentVal = 0;
    slider.value = currentVal;

    const pct = maxIdx > 0 ? (currentVal / maxIdx) * 100 : 100;
    slider.style.setProperty('--slider-pct', pct + '%');

    const listEl = document.getElementById('eraList');
    if (listEl && rawVal !== null && listEl.scrollHeight > listEl.clientHeight) {
        const maxScroll = listEl.scrollHeight - listEl.clientHeight;
        listEl.scrollTop = (pct / 100) * maxScroll;
    }

    const snappedIdx = Math.min(maxIdx, Math.max(0, Math.round(currentVal)));
    const era = state.eras[snappedIdx];
    if (era && bubble) {
        const yearPart = era.year ? ` • ${era.year}` : '';
        bubble.textContent = `${era.name}${yearPart}`;
    }
}

function initEraSliderEvents() {
    const slider = document.getElementById('eraRangeSlider');
    const bubble = document.getElementById('eraSliderBubble');
    if (!slider || slider._bound) return;
    slider._bound = true;

    const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;

    const showBubble = () => {
        if (!isMob && bubble) bubble.classList.add('visible');
    };
    const hideBubble = () => {
        if (!isMob && bubble) bubble.classList.remove('visible');
    };

    let sliderRafScheduled = false;
    let pendingSliderVal = null;
    let pendingSnap = false;

    let eraPointerDown = false;
    let eraSlideTimer = null;

    const startEraSlide = () => {
        if (eraSlideTimer) {
            clearTimeout(eraSlideTimer);
            eraSlideTimer = null;
        }
        document.body.classList.add('era-sliding');
    };
    const endEraSlide = () => {
        if (eraSlideTimer) clearTimeout(eraSlideTimer);
        eraSlideTimer = setTimeout(() => {
            eraSlideTimer = null;
            document.body.classList.remove('era-sliding');
        }, 700);
    };

    slider.addEventListener('pointerdown', () => {
        eraPointerDown = true;
        pendingSnap = true;
        startEraSlide();
        updateEraSliderUI(parseFloat(slider.value));
        showBubble();
    });
    slider.addEventListener('input', () => {
        pendingSnap = true;
        pendingSliderVal = parseFloat(slider.value);
        updateEraSliderUI(pendingSliderVal);
        showBubble();
        if (!sliderRafScheduled) {
            sliderRafScheduled = true;
            requestAnimationFrame(() => {
                sliderRafScheduled = false;
                if (pendingSliderVal === null) return;
                const snappedIdx = Math.min(state.eras.length - 1, Math.max(0, Math.round(pendingSliderVal)));
                const era = state.eras[snappedIdx];
                if (era && era.id !== state.activeEra) {
                    isEraDragging = true;
                    selectEra(era.id, false);
                    isEraDragging = false;
                    if (isMob) showToast(era.year ? `${era.name} • ${era.year}` : era.name);
                }
            });
        }
    });
    const snapAndHide = () => {
        if (!pendingSnap) return;
        pendingSnap = false;
        pendingSliderVal = null;
        updateEraSliderUI(null);
        hideBubble();
        renderVectorProvinces();
        renderPins();
        renderLabels();
        if (typeof safeLocalStorageSet === 'function') {
            safeLocalStorageSet('wh_active_era', state.activeEra);
        }
        writeDeepLink();
        if (!eraPointerDown) endEraSlide();
    };
    // change/blur приходят и во время перетаскивания (Chrome шлёт change на каждый
    // шаг ползунка) — при зажатой кнопке мыши их игнорируем, иначе слайдер
    // прищёлкивается к эпохам, а класс режима снимается посреди жеста.
    ['change', 'blur'].forEach((evt) => {
        slider.addEventListener(evt, () => {
            if (eraPointerDown) return;
            snapAndHide();
        });
    });
    ['pointerup', 'pointercancel'].forEach((evt) => {
        window.addEventListener(evt, () => {
            if (!eraPointerDown) return;
            eraPointerDown = false;
            snapAndHide();
            endEraSlide();
        });
    });
}

function reorderEra(fromIdx, toIdx) {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
    pushHistory();
    const [moved] = state.eras.splice(fromIdx, 1);
    state.eras.splice(toIdx, 0, moved);
    saveState();
    renderEras();
}

function renderEras() {
    initEraSliderEvents();
    const list = document.getElementById('eraList');
    if (!list) return;
    const query = (document.getElementById('eraSearch')?.value || '').toLowerCase();
    list.innerHTML = '';
    let shownItems = 0;

    // 1. Строка «Все эпохи (обзор)»
    if (!query || t('allErasOption').toLowerCase().includes(query)) {
        const allItem = document.createElement('div');
        allItem.className = 'list-item' + (state.activeEra === 'all' ? ' selected' : '');
        allItem.innerHTML = `<div class="item-info"><span title="${escapeHtml(t('allErasOption'))}">${escapeHtml(t('allErasOption'))}</span></div>`;
        allItem.onclick = () => selectEra('all');
        list.appendChild(allItem);
        shownItems++;
    }

    // 2. Список хронологических эпох с Drag-and-Drop (мышь + тач) и карандашом
    state.eras.forEach((era, idx) => {
        if (query && !era.name.toLowerCase().includes(query) && !(era.year || '').toLowerCase().includes(query)) {
            return;
        }
        const item = document.createElement('div');
        item.className = 'list-item' + (state.activeEra === era.id ? ' selected' : '');
        item.draggable = !query;
        item.dataset.eraIdx = idx;

        const yearBadge = era.year ? `<span class="era-item-meta">${escapeHtml(era.year)}</span>` : '';
        item.innerHTML = `
            <div class="item-info">
                <span class="drag-handle" title="Перетащить для смены порядка">⋮⋮</span>
                <span title="${escapeHtml(era.name)}">${escapeHtml(era.name)}</span>
                ${yearBadge}
            </div>
            <div class="item-actions">
                <span class="edit-btn" title="${escapeHtml(t('editBtnTitle'))}">✎</span>
            </div>
        `;

        item.querySelector('.edit-btn').onclick = (e) => {
            e.stopPropagation();
            openEraModal(era);
        };
        item.onclick = () => selectEra(era.id);

        // Drag-and-Drop для ПК (мышью)
        item.addEventListener('dragstart', (e) => {
            draggedEraIndex = idx;
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (draggedEraIndex !== null && draggedEraIndex !== idx) {
                item.classList.add('drag-over');
            }
        });
        item.addEventListener('dragleave', () => {
            item.classList.remove('drag-over');
        });
        item.addEventListener('drop', (e) => {
            e.preventDefault();
            item.classList.remove('drag-over');
            const from = draggedEraIndex;
            draggedEraIndex = null;
            reorderEra(from, idx);
        });
        item.addEventListener('dragend', () => {
            draggedEraIndex = null;
            list.querySelectorAll('.list-item').forEach((el) => el.classList.remove('dragging', 'drag-over'));
        });

        // Touch Drag-and-Drop за ручку ⋮⋮ для смартфонов
        const handle = item.querySelector('.drag-handle');
        if (handle && !query) {
            handle.addEventListener(
                'touchstart',
                (e) => {
                    e.stopPropagation();
                    draggedEraIndex = idx;
                    item.classList.add('dragging');
                },
                { passive: true },
            );
            handle.addEventListener(
                'touchmove',
                (e) => {
                    if (draggedEraIndex === null) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const touch = e.touches[0];
                    const overEl = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('#eraList .list-item');
                    list.querySelectorAll('.list-item').forEach((el) => el.classList.remove('drag-over'));
                    if (overEl && overEl.dataset.eraIdx !== undefined && parseInt(overEl.dataset.eraIdx, 10) !== draggedEraIndex) {
                        overEl.classList.add('drag-over');
                    }
                },
                { passive: false },
            );
            handle.addEventListener('touchend', (e) => {
                if (draggedEraIndex === null) return;
                e.stopPropagation();
                const touch = e.changedTouches[0];
                const overEl = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('#eraList .list-item');
                const from = draggedEraIndex;
                draggedEraIndex = null;
                list.querySelectorAll('.list-item').forEach((el) => el.classList.remove('dragging', 'drag-over'));
                if (overEl && overEl.dataset.eraIdx !== undefined) {
                    reorderEra(from, parseInt(overEl.dataset.eraIdx, 10));
                }
            });
        }

        list.appendChild(item);
        shownItems++;
    });

    if (query && !shownItems) showEmptyList(list);
    updateEraSliderUI();
    syncResetFiltersBtn();
}

function selectEra(eraId, syncSlider = true) {
    state.activeEra = eraId;

    const isAll = state.activeEra === 'all';
    document.getElementById('modeFill').disabled = isAll;
    document.getElementById('btnClearPaint').disabled = isAll;

    if (isAll && state.mode === 'fill') setMode('view');
    if (syncSlider) {
        updateEraSliderUI();
        renderEras();
    } else {
        document.querySelectorAll('#eraList .list-item').forEach((el) => {
            const idxStr = el.dataset.eraIdx;
            if (idxStr === undefined) {
                el.classList.toggle('selected', state.activeEra === 'all');
            } else {
                const eraObj = state.eras[parseInt(idxStr, 10)];
                el.classList.toggle('selected', Boolean(eraObj && eraObj.id === state.activeEra));
            }
        });
    }

    renderVectorProvinces();
    if (!isEraDragging) {
        renderPins();
        renderLabels();
        if (typeof safeLocalStorageSet === 'function') {
            safeLocalStorageSet('wh_active_era', state.activeEra);
        }
        writeDeepLink();
    }
    syncResetFiltersBtn();
}

function switchEra() {
    selectEra(state.activeEra);
}

function openEraModal(era = null) {
    state.editingEraId = era ? era.id : null;
    document.getElementById('eraModalTitle').textContent = era ? t('modalEraTitleEdit') : t('modalEraTitleNew');
    document.getElementById('eraNameInput').value = era ? era.name : '';
    document.getElementById('eraYearInput').value = era && era.year ? era.year : '';
    const delBtn = document.getElementById('deleteEraBtn');
    if (delBtn) delBtn.style.display = era ? 'block' : 'none';
    document.getElementById('eraModal').style.display = 'flex';
    markFormClean('eraModal');
    if (!IS_MOBILE) document.getElementById('eraNameInput').focus();
}

function saveEra() {
    const inp = document.getElementById('eraNameInput');
    const name = inp.value.trim();
    const year = document.getElementById('eraYearInput').value.trim();
    if (!name) {
        inp.focus();
        return showToast(typeof t === 'function' ? t('toastEnterEraName') || 'Введите название эпохи' : 'Введите название эпохи');
    }
    pushHistory();
    if (state.editingEraId) {
        const era = state.eras.find((e) => e.id === state.editingEraId);
        if (era) {
            era.name = name;
            era.year = year;
        }
    } else {
        const id = 'era_' + Date.now();
        state.eras.push({ id, name, year });
        state.activeEra = id;
        const eraSearchEl = document.getElementById('eraSearch');
        if (eraSearchEl && eraSearchEl.value) {
            eraSearchEl.value = '';
            const clr = document.getElementById('clearEraSearch');
            if (clr) clr.style.display = 'none';
        }
    }
    saveState();
    renderEras();
    selectEra(state.activeEra);
    closeModal('eraModal');
}

function confirmDeleteEra() {
    const targetId = state.editingEraId || state.activeEra;
    if (state.eras.length <= 1) return showToast(t('toastLastEra'));
    const era = state.eras.find((e) => e.id === targetId);
    if (!era) return;
    openConfirm(t('confirmDelEra', { name: era.name }), () => {
        pushHistory();
        delete state.eraProvinces[targetId];
        state.eras = state.eras.filter((e) => e.id !== targetId);
        if (state.activeEra === targetId) state.activeEra = state.eras[0].id;
        state.pins.forEach((p) => {
            if (Array.isArray(p.eras)) {
                p.eras = p.eras.filter((eid) => eid !== targetId);
                if (!p.eras.length) p.eras = [state.eras[0].id];
            }
        });
        saveState();
        closeModal('eraModal');
        renderEras();
        selectEra(state.activeEra);
        showToast(t('toastEraDeleted'));
    });
}

function setFillAction(action) {
    state.fillAction = action;
    document.getElementById('fillActionAdd').classList.toggle('active', action === 'add');
    document.getElementById('fillActionRemove').classList.toggle('active', action === 'remove');
}

let strokeHistorySaved = false;

function applyProvinceAction(provId, isSingleClick = false) {
    if (state.mode !== 'fill') return;
    if (state.activeEra === 'all') return showToast(t('toastSelectEraForFill'));

    if (!state.eraProvinces[state.activeEra]) state.eraProvinces[state.activeEra] = {};
    const map = state.eraProvinces[state.activeEra];

    if (state.fillAction === 'remove') {
        if (map[provId]) {
            if (!strokeHistorySaved) {
                pushHistory();
                strokeHistorySaved = true;
            }
            delete map[provId];
            renderVectorProvinces(provId);
        }
        return;
    }

    if (!state.selectedFaction) {
        if (isSingleClick) {
            showToast(IS_MOBILE ? t('toastSelectFacMob') : t('toastSelectFacDesk'));
            if (IS_MOBILE && sidebarEl) sidebarEl.classList.add('open');
        }
        return;
    }

    // В режиме «Добавить» ЛКМ красит только если провинция ещё не занята этой фракцией
    if (map[provId] !== state.selectedFaction) {
        if (!strokeHistorySaved) {
            pushHistory();
            strokeHistorySaved = true;
        }
        map[provId] = state.selectedFaction;
        renderVectorProvinces(provId);
    }
}

function initProvincesLayer(w, h) {
    const svg = document.getElementById('provincesLayer');
    const selSvg = document.getElementById('selectedProvinceLayer');
    if (!svg || typeof VECTOR_PROVINCES === 'undefined') return;
    [svg, selSvg].forEach((s) => {
        if (!s) return;
        s.setAttribute('width', w);
        s.setAttribute('height', h);
        s.setAttribute('viewBox', '0 0 3690 2880');
        s.innerHTML = '';
    });
    provinceStyleCache.clear();
    provinceEls.clear();

    const ns = svg.namespaceURI;
    const frag = document.createDocumentFragment();
    VECTOR_PROVINCES.forEach((prov) => {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('id', 'svg_' + prov.id);
        path.setAttribute('d', prov.d);
        path.setAttribute('class', 'province-poly');

        path.onmousedown = (e) => {
            if (IS_MOBILE || state.mode !== 'fill') return;
            if (e.button === 0) {
                e.stopPropagation();
                if (state.activeEra === 'all') return showToast(t('toastSelectEraForFill'));
                if (state.fillAction === 'add' && !state.selectedFaction)
                    return showToast(t('toastSelectFacDesk'));
                strokeHistorySaved = false;
                isPaintingProvinces = true;
                applyProvinceAction(prov.id, true);
                if (strokeHistorySaved) saveState();
            }
        };

        path.onmouseenter = (e) => {
            if (state.mode === 'fill') {
                if (isPaintingProvinces && (e.buttons & 1) === 0) {
                    isPaintingProvinces = false;
                    if (strokeHistorySaved) {
                        saveState();
                        strokeHistorySaved = false;
                    }
                }
                const selSvg = document.getElementById('selectedProvinceLayer');
                if (selSvg && path.parentNode !== selSvg) selSvg.appendChild(path);
                if (isPaintingProvinces) applyProvinceAction(prov.id, false);
            }
        };

        path.onmouseleave = () => {
            const svg = document.getElementById('provincesLayer');
            const selSvg = document.getElementById('selectedProvinceLayer');
            const eraMap =
                state.activeEra !== 'all' && state.eraProvinces[state.activeEra]
                    ? state.eraProvinces[state.activeEra]
                    : {};
            const isSelected = state.selectedFaction && eraMap[prov.id] === state.selectedFaction;
            if (!isSelected && svg && path.parentNode === selSvg) {
                svg.appendChild(path);
            }
        };

        provinceEls.set(prov.id, path);
        frag.appendChild(path);
    });
    svg.appendChild(frag);
    renderVectorProvinces();
}

const provinceStyleCache = new Map();
const provinceEls = new Map();

function styleSingleProvince(provId, eraMap, shouldDim, svg, selSvg) {
    const el = provinceEls.get(provId) || document.getElementById('svg_' + provId);
    if (!el) return;
    const facId = eraMap[provId];
    const fac = facId ? state.factions.find((f) => f.id === facId) : null;
    const isSelected = Boolean(fac && state.selectedFaction === fac.id);
    const targetParent = isSelected ? selSvg : svg;
    const sig = `${fac ? fac.id + '#' + fac.color : '-'}|${shouldDim ? 1 : 0}|${isSelected ? 1 : 0}`;
    if (provinceStyleCache.get(provId) === sig && (!targetParent || el.parentNode === targetParent)) return;
    provinceStyleCache.set(provId, sig);

    if (!fac) {
        el.style.fill = '';
        el.style.stroke = '';
        el.style.strokeOpacity = '';
        el.style.strokeWidth = '';
        el.style.filter = 'none';
        if (!isEraDragging && el.parentNode !== svg) svg.appendChild(el);
    } else if (isSelected) {
        el.style.fill = fac.color;
        el.style.fillOpacity = '0.58';
        el.style.stroke = '#fff7cc';
        el.style.strokeOpacity = '0.9';
        el.style.strokeWidth = '1.5';
        el.style.filter = `drop-shadow(0 0 4px #fff3b0) drop-shadow(0 0 8px ${fac.color})`;
        if (!isEraDragging && selSvg && el.parentNode !== selSvg) selSvg.appendChild(el);
    } else {
        el.style.fill = fac.color;
        el.style.fillOpacity = shouldDim ? '0.24' : '0.54';
        el.style.stroke = fac.color;
        el.style.strokeOpacity = shouldDim ? '0.24' : '0.54';
        el.style.strokeWidth = '0.4';
        el.style.filter = 'none';
        if (!isEraDragging && el.parentNode !== svg) svg.appendChild(el);
    }
}

function renderVectorProvinces(onlyProvId = null) {
    const svg = document.getElementById('provincesLayer');
    const selSvg = document.getElementById('selectedProvinceLayer');
    if (!svg || typeof VECTOR_PROVINCES === 'undefined') return;
    const eraMap =
        state.activeEra !== 'all' && state.eraProvinces[state.activeEra] ? state.eraProvinces[state.activeEra] : {};
    const shouldDim = document.getElementById('dimOthers').checked && state.selectedFaction;

    if (onlyProvId) {
        styleSingleProvince(onlyProvId, eraMap, shouldDim, svg, selSvg);
        return;
    }

    VECTOR_PROVINCES.forEach((prov) => {
        styleSingleProvince(prov.id, eraMap, shouldDim, svg, selSvg);
    });
}

function renderFactions() {
    const list = document.getElementById('factionList');
    const select = document.getElementById('pinFaction');
    const query = document.getElementById('factionSearch').value.toLowerCase();
    const sorted = [...state.factions].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    list.innerHTML = '';
    select.innerHTML = '';

    sorted.forEach((f) => {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = f.name;
        select.appendChild(opt);
        if (query && !f.name.toLowerCase().includes(query)) return;

        const wikiSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
        const wikiIcon = f.link
            ? `<a href="${escapeHtml(f.link)}" target="_blank" rel="noopener noreferrer" class="wiki-badge-link" title="${escapeHtml(t('wikiArticleTitle'))}" onclick="event.stopPropagation()">${wikiSvg}</a>`
            : '';
        const item = document.createElement('div');
        item.className = 'list-item' + (state.selectedFaction === f.id ? ' selected' : '');
        item.innerHTML = `<div class="item-info"><div class="color-dot" style="background:${escapeHtml(f.color)}"></div><span title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</span></div><div class="item-actions">${wikiIcon}<span class="edit-btn" title="Редактировать">✎</span></div>`;
        item.querySelector('.edit-btn').onclick = (e) => {
            e.stopPropagation();
            openFactionModal(f);
        };
        item.onclick = () => {
            state.selectedFaction = state.selectedFaction === f.id ? null : f.id;
            renderFactions();
            renderVectorProvinces();
            renderPins();
            writeDeepLink();
        };
        list.appendChild(item);
    });
    if (query && !list.children.length) showEmptyList(list);
    syncResetFiltersBtn();
}

function normalizeWikiUrl(raw) {
    const val = (raw || '').trim();
    if (!val) return '';
    if (/^(javascript|data|vbscript):/i.test(val)) return '';
    if (!/^https?:\/\//i.test(val)) return 'https://' + val;
    return val;
}

function syncWikiButton(inputId, btnId) {
    const inp = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    if (!inp || !btn) return;
    const norm = normalizeWikiUrl(inp.value);
    btn.href = norm || '#';
    btn.style.display = norm ? 'inline-flex' : 'none';
}

function openFactionModal(faction = null) {
    state.editingFactionId = faction ? faction.id : null;
    document.getElementById('factionModalTitle').textContent = faction ? t('modalFacTitleEdit') : t('modalFacTitleNew');
    document.getElementById('facNameInput').value = faction ? faction.name : '';
    document.getElementById('facColorInput').value = faction ? faction.color : '#d97706';
    const facLinkInp = document.getElementById('facLinkInput');
    if (facLinkInp) {
        facLinkInp.value = faction && faction.link ? faction.link : '';
        facLinkInp.oninput = () => syncWikiButton('facLinkInput', 'facLinkOpenBtn');
        syncWikiButton('facLinkInput', 'facLinkOpenBtn');
    }
    const terrEl = document.getElementById('facTerritoryInfo');
    if (terrEl) {
        if (!faction) {
            terrEl.style.display = 'none';
        } else {
            terrEl.style.display = 'flex';
            if (state.activeEra === 'all' || typeof VECTOR_PROVINCES === 'undefined') {
                terrEl.textContent = t('facTerritoryAll');
            } else {
                const eraMap = state.eraProvinces[state.activeEra] || {};
                const count = Object.values(eraMap).filter((fid) => fid === faction.id).length;
                const total = VECTOR_PROVINCES.length || 1;
                const pct = ((count / total) * 100).toFixed(1);
                terrEl.textContent = t('facTerritoryStat', { count, pct });
            }
        }
    }
    document.getElementById('deleteFactionBtn').style.display = faction ? 'block' : 'none';
    document.getElementById('factionModal').style.display = 'flex';
    markFormClean('factionModal');
    if (!IS_MOBILE) document.getElementById('facNameInput').focus();
}

function saveFaction() {
    const name = document.getElementById('facNameInput').value.trim();
    const color = document.getElementById('facColorInput').value;
    const link = normalizeWikiUrl(document.getElementById('facLinkInput')?.value || '');
    if (!name) return;
    const isEdit = Boolean(state.editingFactionId);
    const prevFac = isEdit ? state.factions.find((f) => f.id === state.editingFactionId) : null;
    if (prevFac && prevFac.name === name && prevFac.color === color && (prevFac.link || '') === link) {
        closeModal('factionModal');
        return;
    }
    pushHistory();
    if (isEdit) {
        const fac = state.factions.find((f) => f.id === state.editingFactionId);
        if (fac) {
            fac.name = name;
            fac.color = color;
            fac.link = link;
        }
    } else {
        const id = 'fac_' + Date.now();
        state.factions.push({ id, name, color, link });
        state.selectedFaction = id;
        const facSearchEl = document.getElementById('factionSearch');
        if (facSearchEl && facSearchEl.value) {
            facSearchEl.value = '';
            const clr = document.getElementById('clearFacSearch');
            if (clr) clr.style.display = 'none';
        }
    }
    writeDeepLink();
    saveState();
    renderFactions();
    renderVectorProvinces();
    renderPins();
    closeModal('factionModal');
    showToast(isEdit ? t('toastFacUpdated') : t('toastFacAdded'));
}

function deleteCurrentFaction() {
    const id = state.editingFactionId;
    if (!id) return;
    if (state.factions.length <= 1) return showToast(t('toastLastFac'));
    const fac = state.factions.find((f) => f.id === id);
    openConfirm(t('confirmDelFac', { name: fac.name }), () => {
        pushHistory();
        Object.keys(state.eraProvinces).forEach((eraId) => {
            const map = state.eraProvinces[eraId];
            if (!map) return;
            Object.keys(map).forEach((provId) => {
                if (map[provId] === id) delete map[provId];
            });
        });
        state.factions = state.factions.filter((f) => f.id !== id);
        if (state.selectedFaction === id) state.selectedFaction = null;
        writeDeepLink();
        saveState();
        renderFactions();
        renderVectorProvinces();
        renderPins();
        closeModal('factionModal');
        showToast(t('toastFacDeleted'));
    });
}

function setMode(newMode) {
    state.mode = newMode;
    const activeModeId = 'mode' + newMode.charAt(0).toUpperCase() + newMode.slice(1);
    document.querySelectorAll('.mode-buttons .btn').forEach((b) => {
        const on = b.id === activeModeId;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    mapContainer.className = 'map-container mode-' + newMode;
    document.body.classList.toggle('tool-active', newMode !== 'view');
    if (IS_MOBILE) {
        document.getElementById('statusBar').textContent =
            newMode === 'view' ? t('statusMobView') : t('statusMobTool');
    }
    document.getElementById('fillBox').style.display = newMode === 'fill' ? 'block' : 'none';
    renderLabels();
}

function syncOverlayPositions() {
    const w = baseCanvas.width || 1000;
    const h = baseCanvas.height || 1000;
    document.querySelectorAll('#pinsLayer .pin').forEach((el) => {
        const xp = parseFloat(el.dataset.xp);
        const yp = parseFloat(el.dataset.yp);
        el.style.left = Math.round(panX + (xp / 100) * w * scale) + 'px';
        el.style.top = Math.round(panY + (yp / 100) * h * scale) + 'px';
    });
    document.querySelectorAll('#labelsLayer .map-label').forEach((el) => {
        const xp = parseFloat(el.dataset.xp);
        const yp = parseFloat(el.dataset.yp);
        const baseSize = parseFloat(el.dataset.size) || LABEL_FONT_SIZE;
        el.style.left = panX + (xp / 100) * w * scale + 'px';
        el.style.top = panY + (yp / 100) * h * scale + 'px';
        const touch = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;
        const sizeFactor = Math.min(Math.max(scale, touch ? 0.85 : 0.9), touch ? 1.1 : 1.2);
        el.style.fontSize = Math.max(10, Math.round(baseSize * sizeFactor)) + 'px';
    });
}

function clampPan() {
    if (!baseCanvas.width) return;
    const vw = mapContainer.clientWidth;
    const vh = mapContainer.clientHeight;
    const mw = baseCanvas.width * scale;
    const mh = baseCanvas.height * scale;
    const marginX = vw * 0.12;
    const marginY = vh * 0.12;

    const isDesktopSidebarOpen =
        (typeof IS_MOBILE === 'undefined' || !IS_MOBILE) && !document.body.classList.contains('sidebar-collapsed');
    const sidebarPad = isDesktopSidebarOpen ? 378 : 0;


    if (mw <= vw) {
        const minX = Math.min((vw - mw) / 2, vw - mw - marginX);
        const maxX = Math.max((vw - mw) / 2, sidebarPad);
        panX = Math.min(Math.max(panX, minX), maxX);
    } else {
        panX = Math.min(Math.max(panX, vw - mw - marginX), Math.max(marginX, sidebarPad));
    }

    if (mh <= vh) {
        panY = (vh - mh) / 2;
    } else {
        panY = Math.min(Math.max(panY, vh - mh - marginY), marginY);
    }
}

function updateTransform() {
    clampPan();
    mapWrapper.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
    syncOverlayPositions();
}

function getCanvasCoords(e) {
    const rect = baseCanvas.getBoundingClientRect();
    return { x: Math.round((e.clientX - rect.left) / scale), y: Math.round((e.clientY - rect.top) / scale) };
}

mapContainer.addEventListener('contextmenu', (e) => e.preventDefault());

let wheelTickScheduled = false;

mapContainer.addEventListener(
    'wheel',
    (e) => {
        e.preventDefault();
        const rect = mapContainer.getBoundingClientRect();
        const mx = e.clientX - rect.left,
            my = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        const fitScale = baseCanvas.width
            ? Math.min(mapContainer.clientWidth / baseCanvas.width, mapContainer.clientHeight / baseCanvas.height)
            : 0.35;
        const minScale = fitScale * 0.92;
        const newScale = Math.min(Math.max(minScale, scale * factor), 6);
        panX = mx - (mx - panX) * (newScale / scale);
        panY = my - (my - panY) * (newScale / scale);
        scale = newScale;

        if (!wheelTickScheduled) {
            wheelTickScheduled = true;
            requestAnimationFrame(() => {
                updateTransform();
                wheelTickScheduled = false;
            });
        }
    },
    { passive: false },
);

mapContainer.addEventListener('mousedown', (e) => {
    if (IS_MOBILE) return;
    if (e.button === 2 || e.button === 1 || (e.button === 0 && state.mode === 'view')) {
        isPanning = true;
        mapContainer.classList.add('panning');
        startX = e.clientX - panX;
        startY = e.clientY - panY;
        return;
    }
    if (e.button !== 0) return;
    const { x, y } = getCanvasCoords(e);
    if (x < 0 || y < 0 || x > baseCanvas.width || y > baseCanvas.height) return;
    if (state.mode === 'pin') {
        openNewPinModal(+((x / baseCanvas.width) * 100).toFixed(2), +((y / baseCanvas.height) * 100).toFixed(2));
    } else if (state.mode === 'label') {
        openNewLabelModal(+((x / baseCanvas.width) * 100).toFixed(2), +((y / baseCanvas.height) * 100).toFixed(2));
    }
});

window.addEventListener('mousemove', (e) => {
    if (isPanning) {
        panX = e.clientX - startX;
        panY = e.clientY - startY;
        updateTransform();
        return;
    }
    if (draggedItem) {
        if (!isDragArmed) {
            if (Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY) > 5) {
                clearTimeout(dragHoldTimer);
                draggedItem = null;
                isPanning = true;
                startX = e.clientX - panX;
                startY = e.clientY - panY;
            }
            return;
        }
        if (!dragMoved) {
            pushHistory();
            dragMoved = true;
        }
        const { x, y } = getCanvasCoords(e);
        draggedItem.obj.xPercent = Math.min(Math.max(0, +((x / baseCanvas.width) * 100).toFixed(2)), 100);
        draggedItem.obj.yPercent = Math.min(Math.max(0, +((y / baseCanvas.height) * 100).toFixed(2)), 100);
        draggedItem.el.dataset.xp = draggedItem.obj.xPercent;
        draggedItem.el.dataset.yp = draggedItem.obj.yPercent;
        syncOverlayPositions();
    }
});

window.addEventListener('mouseup', () => {
    if (isPanning) {
        isPanning = false;
        mapContainer.classList.remove('panning');
    }
    if (isPaintingProvinces) {
        isPaintingProvinces = false;
        if (strokeHistorySaved) saveState();
    }
    clearTimeout(dragHoldTimer);
    if (draggedItem) {
        draggedItem.el.classList.remove('highlight');
        draggedItem.el.style.opacity = '';
        hideToast();
        if (dragMoved) {
            saveState();
            showToast(
                draggedItem.el.classList.contains('pin') ? t('toastPinPosSaved') : t('toastLabelPosSaved'),
            );
        }
        draggedItem = null;
        isDragArmed = false;
    }
});

window.addEventListener('blur', () => {
    isPanning = false;
    mapContainer.classList.remove('panning');
    if (isPaintingProvinces) {
        isPaintingProvinces = false;
        if (strokeHistorySaved) {
            saveState();
            strokeHistorySaved = false;
        }
    }
    clearTimeout(dragHoldTimer);
    if (draggedItem) {
        draggedItem.el.classList.remove('highlight');
        draggedItem.el.style.opacity = '';
        draggedItem = null;
        isDragArmed = false;
    }
});

function confirmClearEraPaint() {
    openConfirm(t('confirmClearPaint'), () => {
        pushHistory();
        delete state.eraProvinces[state.activeEra];
        renderVectorProvinces();
        saveState();
        showToast(t('toastPaintCleared'));
    });
}

function updateReadingStats() {
    let read = 0,
        reading = 0,
        plan = 0;
    state.pins.forEach((p) => {
        if (state.activeEra !== 'all' && !(p.eras || []).includes(state.activeEra)) return;
        if (p.status === 'Прочитано') read++;
        else if (p.status === 'Читаю') reading++;
        else if (p.status === 'В планах') plan++;
    });
    document.getElementById('statRead').textContent = read;
    document.getElementById('statReading').textContent = reading;
    document.getElementById('statPlan').textContent = plan;
}

function renderPins() {
    renderCycleFilter();
    const layer = document.getElementById('pinsLayer');
    const statusFilter = document.getElementById('filterStatus').value;
    const shouldDim = document.getElementById('dimOthers').checked && state.selectedFaction;
    const visibleIds = new Set();

    state.pins.forEach((pin) => {
        const pinEras = pin.eras || [];
        const visible =
            (state.activeEra === 'all' || pinEras.includes(state.activeEra)) &&
            (statusFilter === 'all' || pin.status === statusFilter) &&
            (!cycleFilter || cycleFilterKey(pin) === cycleFilter);
        const elId = 'pin_el_' + pin.id;
        if (!visible) {
            const stale = document.getElementById(elId);
            if (stale) stale.remove();
            return;
        }
        visibleIds.add(elId);

        const fac = state.factions.find((f) => f.id === pin.faction) || state.factions[0];
        const dimmed = Boolean(shouldDim && pin.faction !== state.selectedFaction);
        let el = document.getElementById(elId);
        if (!el) {
            el = document.createElement('div');
            el.id = elId;
            el.className = 'pin';
            el.innerHTML =
                '<div class="pin-badge"><span class="pin-ico">🚩</span><span class="pin-name"></span></div><div class="pin-tail"></div>';
        }

        const sig = [pin.xPercent, pin.yPercent, pin.name, fac ? fac.color : '', dimmed ? 1 : 0, pin.status || ''].join('|');
        if (el._sig !== sig) {
            el.dataset.xp = pin.xPercent;
            el.dataset.yp = pin.yPercent;
            el.classList.toggle('dimmed', dimmed);
            el.dataset.status =
                { 'Прочитано': 'read', 'Читаю': 'reading', 'В планах': 'plan' }[pin.status] || 'plan';
            el.firstElementChild.style.background = fac ? muteMapColor(fac.color) : '';
            el.firstElementChild.lastElementChild.textContent = pin.name;
            el.lastElementChild.style.borderTopColor = fac ? muteMapColor(fac.color) : '';
            el._sig = sig;
        }

        if (el._pin !== pin) {
            el._pin = pin;
            el.onmousedown = (e) => {
                if (e.button === 0) {
                    e.stopPropagation();
                    dragMoved = false;
                    isDragArmed = false;
                    dragStartClientX = e.clientX;
                    dragStartClientY = e.clientY;
                    draggedItem = { obj: pin, el };
                    clearTimeout(dragHoldTimer);
                    dragHoldTimer = setTimeout(() => {
                        if (draggedItem && draggedItem.obj === pin) {
                            isDragArmed = true;
                            el.classList.add('highlight');
                            showToast(t('toastDragPin'));
                        }
                    }, 280);
                }
            };
            el.onmouseup = (e) => {
                if (e.button === 0 && draggedItem && draggedItem.obj === pin && !dragMoved) {
                    e.stopPropagation();
                    clearTimeout(dragHoldTimer);
                    el.classList.remove('highlight');
                    hideToast();
                    draggedItem = null;
                    isDragArmed = false;
                    if (state.mode === 'view') openViewPinModal(pin);
                    else openEditPinModal(pin);
                }
            };
            el.ontouchstart = (e) => {
                if (e.touches.length === 1) {
                    e.stopPropagation();
                    lastTouchX = e.touches[0].clientX;
                    lastTouchY = e.touches[0].clientY;
                    dragMoved = false;
                    isDragArmed = false;
                    draggedItem = { obj: pin, el };
                    clearTimeout(dragHoldTimer);
                    dragHoldTimer = setTimeout(() => {
                        if (draggedItem && draggedItem.obj === pin) {
                            isDragArmed = true;
                            const rect = baseCanvas.getBoundingClientRect();
                            const touchMapX = (lastTouchX - rect.left) / scale;
                            const touchMapY = (lastTouchY - rect.top) / scale;
                            dragOffsetX = (pin.xPercent / 100) * baseCanvas.width - touchMapX;
                            dragOffsetY = (pin.yPercent / 100) * baseCanvas.height - touchMapY;
                            el.classList.add('highlight');
                            if (navigator.vibrate) navigator.vibrate(25);
                            showToast(t('toastDragPin'));
                        }
                    }, 220);
                }
            };
            el.ontouchend = (e) => {
                if (draggedItem && draggedItem.obj === pin && !dragMoved) {
                    e.preventDefault();
                    e.stopPropagation();
                    clearTimeout(dragHoldTimer);
                    el.classList.remove('highlight');
                    hideToast();
                    draggedItem = null;
                    isDragArmed = false;
                    if (state.mode === 'view') openViewPinModal(pin);
                    else openEditPinModal(pin);
                }
            };
            el.onclick = (e) => {
                e.stopPropagation();
            };
        }

        if (el.parentNode !== layer) layer.appendChild(el);
    });

    Array.from(layer.children).forEach((node) => {
        if (!visibleIds.has(node.id)) node.remove();
    });

    syncOverlayPositions();
    renderPinsList();
    updateReadingStats();
    syncResetFiltersBtn();
}

function renderPinsList() {
    const scrollEl = document.querySelector('.controls-scroll');
    const box = document.getElementById('pinsSideList');
    const prevScrollTop = scrollEl ? scrollEl.scrollTop : 0;
    const prevScrollHeight = scrollEl ? scrollEl.scrollHeight : 0;

    box.innerHTML = '';
    const q = document.getElementById('pinSearch').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;
    const langCode = typeof currentLang !== 'undefined' ? currentLang : 'ru';
    const sortedPins = [...state.pins].sort((a, b) => a.name.localeCompare(b.name, langCode));

    sortedPins.forEach((pin) => {
        if (state.activeEra !== 'all' && !(pin.eras || []).includes(state.activeEra)) return;
        if (statusFilter !== 'all' && pin.status !== statusFilter) return;
        if (cycleFilter && cycleFilterKey(pin) !== cycleFilter) return;
        if (
            q &&
            !pin.name.toLowerCase().includes(q) &&
            !(pin.book || '').toLowerCase().includes(q) &&
            !(pin.cycle || '').toLowerCase().includes(q)
        )
            return;

        const fac = state.factions.find((f) => f.id === pin.faction) || state.factions[0];
        const wikiSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
        const wikiIcon = pin.link
            ? `<a href="${escapeHtml(pin.link)}" target="_blank" rel="noopener noreferrer" class="wiki-badge-link" title="${escapeHtml(t('wikiArticleTitle'))}" onclick="event.stopPropagation()">${wikiSvg}</a>`
            : '';
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `<div class="item-info"><div class="color-dot" style="background:${escapeHtml(fac.color)}"></div><span title="Найти на карте">${escapeHtml(pin.name)}</span></div><div class="item-actions">${wikiIcon}<span class="edit-btn" title="Редактировать">✎</span></div>`;
        item.querySelector('.edit-btn').onclick = (e) => {
            e.stopPropagation();
            openEditPinModal(pin);
        };
        item.onclick = () => {
            focusOnPin(pin);
            if (IS_MOBILE && sidebarEl) sidebarEl.classList.remove('open');
        };
        box.appendChild(item);
    });
    if (!box.children.length && (q || statusFilter !== 'all' || cycleFilter)) showEmptyList(box);
    else if (!box.children.length && !state.pins.length) showEmptyList(box, 'emptyPinsHint');
    box.style.display = box.children.length ? 'flex' : 'none';
    if (scrollEl) {
        const delta = prevScrollHeight - scrollEl.scrollHeight;
        const curExtra = scrollEl._extraPad || 0;
        const nextExtra = Math.max(0, curExtra + delta);
        scrollEl._extraPad = nextExtra;
        if (nextExtra > 0 && prevScrollTop > 0) {
            scrollEl.style.paddingBottom = `calc(max(16px, env(safe-area-inset-bottom)) + ${nextExtra}px)`;
        } else {
            scrollEl._extraPad = 0;
            scrollEl.style.paddingBottom = '';
        }
        scrollEl.scrollTop = prevScrollTop;
    }
    if (document.activeElement === document.getElementById('pinSearch')) {
        requestAnimationFrame(revealBottomList);
    }
    syncResetFiltersBtn();
}

function revealBottomList() {
    const scrollEl = document.querySelector('.controls-scroll');
    const box = document.getElementById('pinsSideList');
    if (!scrollEl || !box || box.style.display === 'none') return;
    const overflow = box.getBoundingClientRect().bottom - (scrollEl.getBoundingClientRect().bottom - 12);
    if (overflow <= 0) return;
    const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
    const target = Math.min(maxScroll, scrollEl.scrollTop + overflow);
    if (target > scrollEl.scrollTop) scrollEl.scrollTop = target;
}

function initPinSearchFocus() {
    const inp = document.getElementById('pinSearch');
    if (!inp || inp._focusBound) return;
    inp._focusBound = true;
    inp.addEventListener('focus', () => {
        revealBottomList();
        setTimeout(revealBottomList, 120);
        setTimeout(revealBottomList, 380);
    });
}

function focusOnPin(pin) {
    if (!baseCanvas.width) return;
    scale = Math.max(scale, 1.1);
    const targetX = (pin.xPercent / 100) * baseCanvas.width;
    const targetY = (pin.yPercent / 100) * baseCanvas.height;
    panX = mapContainer.clientWidth / 2 - targetX * scale;
    panY = mapContainer.clientHeight / 2 - targetY * scale;
    updateTransform();

    const el = document.getElementById('pin_el_' + pin.id);
    if (el) {
        el.classList.add('highlight');
        setTimeout(() => el.classList.remove('highlight'), 1400);
    }
}

function renderPinErasChecklist(selectedIds) {
    const box = document.getElementById('pinErasList');
    box.innerHTML = '';
    state.eras.forEach((era) => {
        const lbl = document.createElement('label');
        lbl.innerHTML = `<input type="checkbox" value="${escapeHtml(era.id)}" ${selectedIds.includes(era.id) ? 'checked' : ''}> ${escapeHtml(era.name)}`;
        box.appendChild(lbl);
    });
}

function hasActiveFilters() {
    // Что именно считаем «активным фильтром»: любой поиск, статус чтения, выбранные фракция и эпоха
    const val = (id) => (document.getElementById(id)?.value || '').trim();
    const statusSel = document.getElementById('filterStatus');
    return Boolean(
        val('globalSearch') ||
            val('eraSearch') ||
            val('factionSearch') ||
            val('pinSearch') ||
            (statusSel && statusSel.value !== 'all') ||
            cycleFilter ||
            state.selectedFaction ||
            (state.activeEra && state.activeEra !== 'all'),
    );
}

function syncResetFiltersBtn() {
    // Кнопка «Сброс фильтров» видна только когда есть что сбрасывать
    const btn = document.getElementById('resetPinFiltersBtn');
    if (!btn) return;
    btn.style.display = hasActiveFilters() ? 'inline-flex' : 'none';
}

function resetPinFilters() {
    // Сброс всех фильтров и поисков сразу (кнопка «Сброс фильтров» над «Поиском по всей карте»)
    if (typeof clearGlobalSearch === 'function') clearGlobalSearch();
    clearSearch('eraSearch', 'clearEraSearch', renderEras);
    clearSearch('factionSearch', 'clearFacSearch', renderFactions);
    clearSearch('pinSearch', 'clearPinSearch', renderPinsList);
    const statusSel = document.getElementById('filterStatus');
    if (statusSel) statusSel.value = 'all';
    cycleFilter = '';
    const bookSel = document.getElementById('filterCycle');
    if (bookSel) bookSel.value = '';
    // Снимаем выбранную фракцию и возвращаем режим «Все эпохи»: карта показывает всё без подсветки
    state.selectedFaction = null;
    renderFactions();
    selectEra('all');
    renderPinsList();
    syncResetFiltersBtn();
}

function openViewPinModal(pin) {
    const modal = document.getElementById('pinViewModal');
    if (!modal) return openEditPinModal(pin);
    state.viewingPinId = pin.id;
    const fac = state.factions.find((f) => f.id === pin.faction) || state.factions[0];
    document.getElementById('pinViewTitle').textContent = pin.name;

    const facBadge = document.getElementById('pinViewFaction');
    facBadge.innerHTML = `<span class="color-dot" style="background:${escapeHtml(fac.color)}"></span><span>${escapeHtml(fac.name)}</span>`;

    const statusKeyMap = {
        Прочитано: 'filterRead',
        Читаю: 'filterReading',
        'В планах': 'filterPlan',
    };
    document.getElementById('pinViewStatus').textContent = t(statusKeyMap[pin.status] || 'filterRead');

    const bookEl = document.getElementById('pinViewBook');
    bookEl.innerHTML = '';
    const bookRows = [];
    if (pin.book) bookRows.push(`📘 ${t('lblPinBook')}: ${pin.book}`);
    if (pin.cycle) bookRows.push(`📚 ${t('lblPinCycle')}: ${pin.cycle}`);
    bookRows.forEach((rowText) => {
        const row = document.createElement('div');
        row.textContent = rowText;
        bookEl.appendChild(row);
    });
    bookEl.style.display = bookRows.length ? 'block' : 'none';

    const eraNames = (pin.eras || [])
        .map((eid) => state.eras.find((e) => e.id === eid)?.name)
        .filter(Boolean);
    const erasEl = document.getElementById('pinViewEras');
    erasEl.textContent = eraNames.length
        ? `📜 ${t(eraNames.length > 1 ? 'lblPinEras' : 'lblEraOne')}: ${eraNames.join(', ')}`
        : '';
    erasEl.style.display = eraNames.length ? 'block' : 'none';

    const notesEl = document.getElementById('pinViewNotes');
    notesEl.textContent = pin.notes || '';
    notesEl.style.display = pin.notes ? 'block' : 'none';

    const wikiBtn = document.getElementById('pinViewWikiBtn');
    const cleanLink = normalizeWikiUrl(pin.link || '');
    wikiBtn.href = cleanLink || '#';
    wikiBtn.style.display = cleanLink ? 'inline-block' : 'none';

    document.getElementById('pinViewEditBtn').onclick = () => {
        closeModal('pinViewModal');
        openEditPinModal(pin);
    };

    modal.style.display = 'flex';
}

function openNewPinModal(xPercent, yPercent) {
    state.editingPinId = null;
    state.pendingCoords = { xPercent, yPercent };
    document.getElementById('modalTitle').textContent = t('modalPinTitleNew');
    document.getElementById('pinName').value = '';
    document.getElementById('pinFaction').value = state.selectedFaction || state.factions[0].id;
    document.getElementById('pinBook').value = '';
    document.getElementById('pinCycle').value = '';
    document.getElementById('pinStatus').value = 'Прочитано';
    document.getElementById('pinNotes').value = '';
    const newPinLink = document.getElementById('pinLink');
    if (newPinLink) {
        newPinLink.value = '';
        newPinLink.oninput = () => syncWikiButton('pinLink', 'pinLinkOpenBtn');
        syncWikiButton('pinLink', 'pinLinkOpenBtn');
    }
    const defEra = state.activeEra === 'all' ? [state.eras[0].id] : [state.activeEra];
    renderPinErasChecklist(defEra);
    document.getElementById('deletePinBtn').style.display = 'none';
    document.getElementById('pinModal').style.display = 'flex';
    markFormClean('pinModal');
    if (!IS_MOBILE) document.getElementById('pinName').focus();
}

function openEditPinModal(pin) {
    state.editingPinId = pin.id;
    document.getElementById('modalTitle').textContent = t('modalPinTitleEdit');
    document.getElementById('pinName').value = pin.name;
    document.getElementById('pinFaction').value = pin.faction;
    const parsedBook = splitLegacyBook(pin);
    document.getElementById('pinBook').value = parsedBook.book;
    document.getElementById('pinCycle').value = parsedBook.cycle;
    document.getElementById('pinStatus').value = pin.status;
    document.getElementById('pinNotes').value = pin.notes;
    const editPinLink = document.getElementById('pinLink');
    if (editPinLink) {
        editPinLink.value = pin.link || '';
        editPinLink.oninput = () => syncWikiButton('pinLink', 'pinLinkOpenBtn');
        syncWikiButton('pinLink', 'pinLinkOpenBtn');
    }
    renderPinErasChecklist(pin.eras || [state.eras[0].id]);
    document.getElementById('deletePinBtn').style.display = 'block';
    document.getElementById('pinModal').style.display = 'flex';
    markFormClean('pinModal');
}

function savePin() {
    const name = document.getElementById('pinName').value.trim();
    if (!name) return showToast(t('toastEnterPinName'));
    const checkedEras = Array.from(document.querySelectorAll('#pinErasList input:checked')).map((cb) => cb.value);
    if (!checkedEras.length) return showToast(t('toastSelectOneEra'));

    pushHistory();
    const data = {
        name,
        faction: document.getElementById('pinFaction').value,
        book: document.getElementById('pinBook').value.trim(),
        cycle: document.getElementById('pinCycle').value.trim(),
        eras: checkedEras,
        status: document.getElementById('pinStatus').value,
        notes: document.getElementById('pinNotes').value.trim(),
        link: normalizeWikiUrl(document.getElementById('pinLink')?.value || ''),
    };
    const isEditPin = Boolean(state.editingPinId);
    if (isEditPin) {
        const idx = state.pins.findIndex((p) => p.id === state.editingPinId);
        state.pins[idx] = { ...state.pins[idx], ...data };
    } else {
        state.pins.push({ id: Date.now(), ...state.pendingCoords, ...data });
    }
    saveState();
    renderPins();
    closeModal('pinModal');
    showToast(isEditPin ? t('toastPinUpdated') : t('toastPinAdded'));
}

function deleteCurrentPin() {
    openConfirm(t('confirmDelPin'), () => {
        pushHistory();
        state.pins = state.pins.filter((p) => p.id !== state.editingPinId);
        saveState();
        renderPins();
        closeModal('pinModal');
        showToast(t('toastPinDeleted'));
    });
}

function renderLabels() {
    const layer = document.getElementById('labelsLayer');
    layer.innerHTML = '';
    if (!document.getElementById('toggleLabels').checked) return;
    state.labels.forEach((lbl) => {
        const el = document.createElement('div');
        el.className = 'map-label' + (state.mode === 'label' ? ' editable' : '');
        el.dataset.xp = lbl.xPercent;
        el.dataset.yp = lbl.yPercent;
        el.dataset.size = LABEL_FONT_SIZE;
        el.textContent = lbl.text;
        if (state.mode === 'label') {
            el.onmousedown = (e) => {
                if (e.button === 0) {
                    e.stopPropagation();
                    dragMoved = false;
                    isDragArmed = false;
                    dragStartClientX = e.clientX;
                    dragStartClientY = e.clientY;
                    draggedItem = { obj: lbl, el };
                    clearTimeout(dragHoldTimer);
                    dragHoldTimer = setTimeout(() => {
                        if (draggedItem && draggedItem.obj === lbl) {
                            isDragArmed = true;
                            el.style.opacity = '0.75';
                            showToast(t('toastDragLabel'));
                        }
                    }, 280);
                }
            };
            el.ontouchstart = (e) => {
                if (e.touches.length === 1) {
                    e.stopPropagation();
                    lastTouchX = e.touches[0].clientX;
                    lastTouchY = e.touches[0].clientY;
                    dragMoved = false;
                    isDragArmed = false;
                    draggedItem = { obj: lbl, el };
                    clearTimeout(dragHoldTimer);
                    dragHoldTimer = setTimeout(() => {
                        if (draggedItem && draggedItem.obj === lbl) {
                            isDragArmed = true;
                            const rect = baseCanvas.getBoundingClientRect();
                            const touchMapX = (lastTouchX - rect.left) / scale;
                            const touchMapY = (lastTouchY - rect.top) / scale;
                            dragOffsetX = (lbl.xPercent / 100) * baseCanvas.width - touchMapX;
                            dragOffsetY = (lbl.yPercent / 100) * baseCanvas.height - touchMapY;
                            el.classList.add('highlight');
                            if (navigator.vibrate) navigator.vibrate(25);
                            showToast(t('toastDragLabel'));
                        }
                    }, 220);
                }
            };
            el.onclick = (e) => {
                e.stopPropagation();
                if (!dragMoved) openEditLabelModal(lbl);
            };
        }
        layer.appendChild(el);
    });
    syncOverlayPositions();
}

function openNewLabelModal(xPercent, yPercent) {
    state.editingLabelId = null;
    state.pendingCoords = { xPercent, yPercent };
    document.getElementById('labelModalTitle').textContent = t('modalLabelTitleNew');
    document.getElementById('labelTextInput').value = '';
    document.getElementById('deleteLabelBtn').style.display = 'none';
    document.getElementById('labelModal').style.display = 'flex';
    markFormClean('labelModal');
    if (!IS_MOBILE) document.getElementById('labelTextInput').focus();
}

function openEditLabelModal(lbl) {
    state.editingLabelId = lbl.id;
    document.getElementById('labelModalTitle').textContent = t('modalLabelTitleEdit');
    document.getElementById('labelTextInput').value = lbl.text;
    document.getElementById('deleteLabelBtn').style.display = 'block';
    document.getElementById('labelModal').style.display = 'flex';
    markFormClean('labelModal');
    if (!IS_MOBILE) document.getElementById('labelTextInput').focus();
}

function saveLabel() {
    const inp = document.getElementById('labelTextInput');
    const text = inp.value.trim();
    const size = LABEL_FONT_SIZE;

    if (!text) {
        inp.focus();
        return showToast(t('toastEnterLabel'));
    }
    pushHistory();
    const isEditLabel = Boolean(state.editingLabelId);
    if (isEditLabel) {
        const lbl = state.labels.find((x) => x.id === state.editingLabelId);
        if (lbl) {
            lbl.text = text;
            lbl.size = size;
        }
    } else {
        state.labels.push({ id: Date.now(), ...state.pendingCoords, text, size });
    }
    saveState();
    renderLabels();
    closeModal('labelModal');
    showToast(isEditLabel ? t('toastLabelUpdated') : t('toastLabelAdded'));
}

function deleteCurrentLabel() {
    openConfirm(t('confirmDelLabel'), () => {
        pushHistory();
        state.labels = state.labels.filter((x) => x.id !== state.editingLabelId);
        saveState();
        renderLabels();
        closeModal('labelModal');
        showToast(t('toastLabelDeleted'));
    });
}

/* ============================================================================
 * Поиск по всей карте (эпохи, фракции, названия регионов, флажки)
 * и глубокие ссылки #era=<id>&fac=<id>
 * ============================================================================ */

/* ---- Глубокие ссылки: #era=<id>&fac=<id> ---- */
let deepLinkReady = false;

function readDeepLink() {
    const raw = (location.hash || '').replace(/^#/, '');
    if (!raw) return null;
    const out = {};
    raw.split('&').forEach((pair) => {
        const eq = pair.indexOf('=');
        if (eq < 1) return;
        try {
            out[decodeURIComponent(pair.slice(0, eq))] = decodeURIComponent(pair.slice(eq + 1));
        } catch (err) {
            /* битая кодировка в адресе — параметр пропускаем */
        }
    });
    return Object.keys(out).length ? out : null;
}

function writeDeepLink() {
    if (!deepLinkReady) return;
    const parts = [];
    if (state.activeEra && state.activeEra !== 'all') parts.push('era=' + encodeURIComponent(state.activeEra));
    if (state.selectedFaction) parts.push('fac=' + encodeURIComponent(state.selectedFaction));
    const next = parts.length ? '#' + parts.join('&') : location.pathname + location.search;
    if (location.hash === next) return;
    if (!parts.length && !location.hash) return;
    try {
        history.replaceState(null, '', next);
    } catch (err) {
        /* на file:// часть браузеров не даёт менять адрес — ссылку просто не пишем */
    }
}

function applyDeepLink() {
    const link = readDeepLink();
    if (!link) {
        deepLinkReady = true;
        return;
    }
    let eraChanged = false;
    if (link.era && state.eras.some((e) => e.id === link.era) && state.activeEra !== link.era) {
        state.activeEra = link.era;
        eraChanged = true;
    }
    let facChanged = false;
    if (Object.prototype.hasOwnProperty.call(link, 'fac')) {
        const facId = state.factions.some((f) => f.id === link.fac) ? link.fac : null;
        if (state.selectedFaction !== facId) {
            state.selectedFaction = facId;
            facChanged = true;
        }
    }
    if (eraChanged) selectEra(state.activeEra);
    if (facChanged) {
        renderFactions();
        renderVectorProvinces();
        renderPins();
    }
    deepLinkReady = true;
    writeDeepLink();
}

window.addEventListener('hashchange', () => {
    applyDeepLink();
});

/* ---- Поиск по всей карте ---- */
function globalSearchMatches(query) {
    const q = query.trim().toLowerCase();
    const out = { eras: [], factions: [], labels: [], pins: [] };
    if (!q) return out;
    state.eras.forEach((era) => {
        if ((era.name || '').toLowerCase().includes(q) || (era.year || '').toLowerCase().includes(q)) {
            out.eras.push(era);
        }
    });
    state.factions.forEach((fac) => {
        if ((fac.name || '').toLowerCase().includes(q)) out.factions.push(fac);
    });
    state.labels.forEach((lbl) => {
        if ((lbl.text || '').toLowerCase().includes(q)) out.labels.push(lbl);
    });
    state.pins.forEach((pin) => {
        if ((pin.name || '').toLowerCase().includes(q) || (pin.book || '').toLowerCase().includes(q)) {
            out.pins.push(pin);
        }
    });
    return out;
}

function closeGlobalSearch() {
    const box = document.getElementById('globalSearchResults');
    if (box) box.style.display = 'none';
}

function clearGlobalSearch() {
    const inp = document.getElementById('globalSearch');
    if (!inp) return;
    inp.value = '';
    const clr = document.getElementById('clearGlobalSearch');
    if (clr) clr.style.display = 'none';
    closeGlobalSearch();
}

function renderGlobalSearch() {
    const inp = document.getElementById('globalSearch');
    const box = document.getElementById('globalSearchResults');
    const clr = document.getElementById('clearGlobalSearch');
    if (!inp || !box) return;
    const q = inp.value.trim();
    if (clr) clr.style.display = q ? 'flex' : 'none';
    box.innerHTML = '';
    if (!q) {
        box.style.display = 'none';
        return;
    }
    const found = globalSearchMatches(q);
    const total = found.eras.length + found.factions.length + found.labels.length + found.pins.length;
    const addTitle = (text) => {
        const head = document.createElement('div');
        head.className = 'search-group';
        head.textContent = text;
        box.appendChild(head);
    };
    const addRow = (dotColor, label, hint, onPick) => {
        const row = document.createElement('div');
        row.className = 'list-item';
        row.tabIndex = 0;
        row.innerHTML =
            `<div class="item-info">${dotColor ? `<div class="color-dot" style="background:${escapeHtml(dotColor)}"></div>` : ''}<span>${escapeHtml(label)}</span></div>` +
            (hint ? `<div class="item-actions"><span>${escapeHtml(hint)}</span></div>` : '');
        const pick = () => {
            onPick();
            inp.value = '';
            if (clr) clr.style.display = 'none';
            box.innerHTML = '';
            box.style.display = 'none';
            const side = document.querySelector('.sidebar');
            if (side && document.body.classList.contains('is-mobile')) side.classList.remove('open');
        };
        row.onclick = pick;
        row.onkeydown = (e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            pick();
        };
        box.appendChild(row);
    };
    if (!total) addTitle(t('searchNothingFound'));
    if (found.eras.length) {
        addTitle(t('searchGroupEras'));
        found.eras.slice(0, 6).forEach((era) => addRow('', era.name, era.year || '', () => selectEra(era.id)));
    }
    if (found.factions.length) {
        addTitle(t('searchGroupFactions'));
        found.factions.slice(0, 6).forEach((fac) =>
            addRow(fac.color, fac.name, '', () => {
                state.selectedFaction = fac.id;
                renderFactions();
                renderVectorProvinces();
                renderPins();
                writeDeepLink();
            }),
        );
    }
    if (found.labels.length) {
        addTitle(t('searchGroupLabels'));
        found.labels.slice(0, 6).forEach((lbl) => addRow('', lbl.text, '', () => focusOnLabel(lbl)));
    }
    if (found.pins.length) {
        addTitle(t('searchGroupPins'));
        found.pins.slice(0, 6).forEach((pin) => {
            const fac = state.factions.find((f) => f.id === pin.faction) || state.factions[0];
            addRow(fac ? fac.color : '', pin.name, pin.book || '', () => focusOnPin(pin));
        });
    }
    box.style.display = 'flex';
    syncResetFiltersBtn();
}

function onGlobalSearchKey(event) {
    if (event.key === 'Escape') {
        event.preventDefault();
        clearGlobalSearch();
        return;
    }
    if (event.key === 'Enter') {
        event.preventDefault();
        const first = document.querySelector('#globalSearchResults .list-item');
        if (first) first.click();
    }
}

/* ---- Enter и Escape в остальных полях поиска и фильтрации ---- */
function initFilterSearchKeys() {
    document.querySelectorAll('.search-wrap input[type="text"]').forEach((inp) => {
        if (inp.id === 'globalSearch') return;
        inp.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                if (!inp.value) return;
                inp.value = '';
                inp.dispatchEvent(new Event('input', { bubbles: true }));
                return;
            }
            if (e.key !== 'Enter') return;
            e.preventDefault();
            const wrap = inp.closest('.search-wrap');
            const box = wrap ? wrap.nextElementSibling : null;
            const first = box ? box.querySelector('.list-item') : null;
            if (first) first.click();
        });
    });
}

/* ---- Наведение карты на название региона ---- */
function focusOnLabel(lbl) {
    if (!baseCanvas.width) return;
    scale = Math.max(scale, 1.1);
    const targetX = (lbl.xPercent / 100) * baseCanvas.width;
    const targetY = (lbl.yPercent / 100) * baseCanvas.height;
    panX = mapContainer.clientWidth / 2 - targetX * scale;
    panY = mapContainer.clientHeight / 2 - targetY * scale;
    updateTransform();
    const el = Array.from(document.querySelectorAll('#labelsLayer .map-label')).find(
        (node) => Number(node.dataset.xp) === Number(lbl.xPercent) && Number(node.dataset.yp) === Number(lbl.yPercent),
    );
    if (el) {
        el.classList.add('highlight');
        setTimeout(() => el.classList.remove('highlight'), 1400);
    }
}

document.querySelectorAll('.mode-buttons .btn').forEach((b) => {
    b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
});

initFilterSearchKeys();
initPinSearchFocus();

function exportData() {
    const blob = new Blob([getExportPayload()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'warhammer_chronicles.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const d = JSON.parse(e.target.result);
            if (!d || typeof d !== 'object') throw new Error('Invalid JSON');
            if (Number(d.schemaVersion) > DATA_SCHEMA_VERSION) {
                showToast(t('toastNewerSchema'));
                return;
            }
            pushHistory();
            if (Array.isArray(d.eras) && d.eras.length) {
                state.eras = d.eras.filter((x) => x && x.id && x.name);
            }
            if (!state.eras.length) state.eras = [...DEFAULT_ERAS];
            if (state.activeEra !== 'all' && !state.eras.some((x) => x.id === state.activeEra)) {
                state.activeEra = state.eras[0].id;
            }
            if (Array.isArray(d.factions) && d.factions.length) {
                state.factions = d.factions
                    .filter((f) => f && f.id && f.name)
                    .map((f) => ({
                        ...f,
                        color: /^#[0-9a-fA-F]{6}$/.test(f.color || '') ? f.color : '#d97706',
                        link: normalizeWikiUrl(f.link || ''),
                    }));
            }
            if (!state.factions.length) state.factions = [...DEFAULT_FACTIONS];
            migrateDefaultFactionColors();
            if (Array.isArray(d.pins)) {
                state.pins = d.pins
                    .filter((p) => p && p.name)
                    .map((p) => {
                        let pinEras = Array.isArray(p.eras)
                            ? p.eras.filter((eid) => state.eras.some((x) => x.id === eid))
                            : [];
                        if (!pinEras.length) pinEras = [state.eras[0].id];
                        return { ...p, eras: pinEras, link: normalizeWikiUrl(p.link || '') };
                    });
            }
            if (Array.isArray(d.labels)) {
                state.labels = d.labels.filter((l) => l && l.text);
            }
            if (Array.isArray(d.library)) {
                state.library = d.library
                    .filter((b) => b && (b.n || b.name))
                    .map((b) => ({ n: cleanBookField(b.n || b.name), c: cleanBookField(b.c || b.cycle || '') }))
                    .filter((b) => b.n);
                if (typeof saveLibrary === 'function') saveLibrary();
            }
            if (d.partial) {
                showToast(t('toastPartialImport'));
            } else if (d.eraProvinces && typeof d.eraProvinces === 'object' && !Array.isArray(d.eraProvinces)) {
                state.eraProvinces = d.eraProvinces;
            } else {
                state.eraProvinces = {};
            }
            renderEras();
            renderFactions();
            switchEra();
            try {
                await saveState();
            } catch (saveErr) {
                console.warn('Storage write warning after import:', saveErr);
            }
            showToast(t('toastJsonLoaded'));
        } catch (err) {
            showToast(t('toastJsonError'));
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}

function loadDemoScenario() {
    openConfirm(t('confirmLoadDemo'), () => {
        state.selectedFaction = null;
        state.activeEra = DEMO_SCENARIO.eras[0] ? DEMO_SCENARIO.eras[0].id : state.activeEra;
        const file = new File([JSON.stringify(DEMO_SCENARIO)], 'scenario_demo.json', { type: 'application/json' });
        importData({ target: { files: [file], value: '' } });
    });
}

function openHelpModal() {
    const body = document.getElementById('helpModalBody');
    if (!body) return;
    const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;
    const toolsRows = isMob
        ? [[t('helpPaint'), t('helpPaintMobKey')]]
        : [
              [t('helpToolsDesk'), t('helpToolsDeskKey')],
              [t('helpPaint'), t('helpPaintKey')],
          ];
    const sections = [
        {
            title: t('helpSecMap'),
            rows: isMob
                ? [
                      [t('helpPanMob'), t('helpPanMobKey')],
                      [t('helpStickMob'), t('helpStickMobKey')],
                      [t('helpDragMob'), t('helpDragMobKey')],
                  ]
                : [
                      [t('helpPanDesk'), t('helpPanDeskKey')],
                      [t('helpMenuDesk'), t('helpMenuDeskKey')],
                      [t('helpDragDesk'), t('helpDragDeskKey')],
                  ],
        },
        {
            title: t('helpSecSearch'),
            rows: [[t('helpSearchGlobal'), t('helpSearchGlobalKey')]],
        },
        {
            title: t('helpSecTools'),
            rows: [...toolsRows, [t('helpErasDesk'), t('helpErasDeskKey')], [t('helpUndoDesk'), t('helpUndoDeskKey')]],
        },
        {
            title: t('helpSecData'),
            rows: [
                [t('helpFiles'), t('helpFilesKey')],
                [t('helpDemo'), t('helpDemoKey')],
            ],
        },
    ];
    body.innerHTML = `<p class="help-intro">${escapeHtml(t('helpIntro'))}</p>` + sections
        .map(
            (sec) =>
                `<div class="help-section-title">${escapeHtml(sec.title)}</div>` +
                sec.rows
                    .map(
                        ([desc, key]) =>
                            `<div class="help-row"><span>${escapeHtml(desc)}</span><span class="help-key">${escapeHtml(key)}</span></div>`,
                    )
                    .join(''),
        )
        .join('');
    document.getElementById('helpModal').style.display = 'flex';
}

function refreshOpenModalsLocale() {
    if (document.getElementById('factionModal')?.style.display === 'flex') {
        const isEdit = Boolean(state.editingFactionId);
        document.getElementById('factionModalTitle').textContent = isEdit
            ? t('modalFacTitleEdit')
            : t('modalFacTitleNew');
        const terrEl = document.getElementById('facTerritoryInfo');
        if (terrEl && isEdit) {
            if (state.activeEra === 'all' || typeof VECTOR_PROVINCES === 'undefined') {
                terrEl.textContent = t('facTerritoryAll');
            } else {
                const eraMap = state.eraProvinces[state.activeEra] || {};
                const count = Object.values(eraMap).filter((fid) => fid === state.editingFactionId).length;
                const total = VECTOR_PROVINCES.length || 1;
                const pct = ((count / total) * 100).toFixed(1);
                terrEl.textContent = t('facTerritoryStat', { count, pct });
            }
        }
    }
    if (document.getElementById('eraModal')?.style.display === 'flex') {
        document.getElementById('eraModalTitle').textContent = state.editingEraId
            ? t('modalEraTitleEdit')
            : t('modalEraTitleNew');
    }
    if (document.getElementById('pinModal')?.style.display === 'flex') {
        document.getElementById('modalTitle').textContent = state.editingPinId
            ? t('modalPinTitleEdit')
            : t('modalPinTitleNew');
        const checkedEras = Array.from(document.querySelectorAll('#pinErasList input:checked')).map((cb) => cb.value);
        renderPinErasChecklist(checkedEras);
    }
    if (document.getElementById('labelModal')?.style.display === 'flex') {
        document.getElementById('labelModalTitle').textContent = state.editingLabelId
            ? t('modalLabelTitleEdit')
            : t('modalLabelTitleNew');
    }
    if (document.getElementById('pinViewModal')?.style.display === 'flex' && state.viewingPinId) {
        const pin = state.pins.find((p) => p.id === state.viewingPinId);
        if (pin) openViewPinModal(pin);
    }
    if (document.getElementById('helpModal')?.style.display === 'flex') {
        openHelpModal();
    }
}

window.addEventListener(
    'keydown',
    (e) => {
        const modals = ['unsavedModal', 'confirmModal', 'helpModal', 'pinViewModal', 'pinModal', 'factionModal', 'eraModal', 'labelModal'];
        const openModalId = modals.find((id) => document.getElementById(id).style.display === 'flex');
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

        if (e.key === 'Escape' && openModalId) {
            e.preventDefault();
            if (openModalId === 'unsavedModal') resolveUnsaved(false);
            else requestClose(openModalId);
            return;
        }
        if (e.key === 'Enter' && openModalId && document.activeElement.tagName !== 'TEXTAREA') {
            e.preventDefault();
            if (openModalId === 'unsavedModal') resolveUnsaved(true);
            else if (openModalId === 'confirmModal') document.getElementById('confirmOkBtn').click();
            else if (openModalId === 'pinModal') savePin();
            else if (openModalId === 'factionModal') saveFaction();
            else if (openModalId === 'eraModal') saveEra();
            else if (openModalId === 'labelModal') saveLabel();
            return;
        }

        if (openModalId || isTyping) return;

        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
            e.preventDefault();
            const gs = document.getElementById('globalSearch');
            if (!gs) return;
            if (document.body.classList.contains('sidebar-collapsed')) {
                const menuBtn = document.getElementById('mobileMenuToggle');
                if (menuBtn) menuBtn.click();
            }
            gs.focus();
            gs.select();
            return;
        }

        if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
            if (e.defaultPrevented) return;
            const active = document.activeElement;
            const inWidget =
                active &&
                active !== document.body &&
                active.closest('button, a, input, textarea, select, [tabindex], [contenteditable="true"]');
            if (!inWidget) {
                const gs = document.getElementById('globalSearch');
                if (gs) {
                    e.preventDefault();
                    if (document.body.classList.contains('sidebar-collapsed')) {
                        const menuBtn = document.getElementById('mobileMenuToggle');
                        if (menuBtn) menuBtn.click();
                    }
                    gs.focus();
                    gs.select();
                }
            }
        }

        if (e.code === 'Space') {
            e.preventDefault();
            const menuBtn = document.getElementById('mobileMenuToggle');
            if (menuBtn) menuBtn.click();
            return;
        }

        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
            e.preventDefault();
            if (e.repeat) return;
            if (e.shiftKey) redo();
            else undo();
            return;
        }

        const modeKeys = {
            Digit1: 'view',
            Digit2: 'pin',
            Digit3: 'fill',
            Digit4: 'label',
            Numpad1: 'view',
            Numpad2: 'pin',
            Numpad3: 'fill',
            Numpad4: 'label',
        };
        let modeKey = modeKeys[e.code];
        if (!modeKey && e.location === 3 && /^[1-4]$/.test(e.key)) modeKey = modeKeys['Digit' + e.key];
        if (modeKey) {
            if (modeKey === 'fill' && state.activeEra === 'all') {
                showToast(t('toastSelectEraForFill'));
                return;
            }
            e.preventDefault();
            setMode(modeKey);
        }
    },
    true,
);

document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (btn) btn.blur();
});

init();

let prevViewportW = window.innerWidth,
    prevViewportH = window.innerHeight;
window.addEventListener('resize', () => {
    if (!baseCanvas.width) return;
    const newW = mapContainer.clientWidth;
    const newH = mapContainer.clientHeight;
    if (newW <= 0 || newH <= 0) return;

    const centerMapX = (prevViewportW / 2 - panX) / scale;
    const centerMapY = (prevViewportH / 2 - panY) / scale;

    const minFit = Math.min(newW / baseCanvas.width, newH / baseCanvas.height) * 0.92;
    if (scale < minFit) scale = minFit;

    panX = newW / 2 - centerMapX * scale;
    panY = newH / 2 - centerMapY * scale;
    prevViewportW = newW;
    prevViewportH = newH;
    updateTransform();
});

if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
        if (window.visualViewport.height >= window.innerHeight * 0.9) {
            window.scrollTo(0, 0);
        }
    });
}

function zoomByFactor(factor) {
    if (IS_MOBILE && sidebarEl && sidebarEl.classList.contains('open')) {
        sidebarEl.classList.remove('open');
        const sb = document.getElementById('statusBar');
        if (sb) sb.style.display = '';
    }
    const cx = mapContainer.clientWidth / 2;
    const cy = mapContainer.clientHeight / 2;
    const fitScale = baseCanvas.width
        ? Math.min(mapContainer.clientWidth / baseCanvas.width, mapContainer.clientHeight / baseCanvas.height)
        : 0.35;
    const maxScale = IS_MOBILE ? 3.8 : 6;
    const newScale = Math.min(Math.max(fitScale * 0.92, scale * factor), maxScale);
    panX = cx - (cx - panX) * (newScale / scale);
    panY = cy - (cy - panY) * (newScale / scale);
    scale = newScale;
    updateTransform();
}

function isTouchOnUIButton(target) {
    return Boolean(
        target &&
        target.closest(
            '.mobile-menu-btn, .help-fab, .lang-fab, .undo-fab, .zoom-fab, .joystick-zone, .sidebar, .modal-overlay, .status-bar',
        ),
    );
}

// Мобильное меню-шторка
const mobileMenuBtn = document.getElementById('mobileMenuToggle');
const sidebarEl = document.querySelector('.sidebar');
let justClosedSidebar = false;

if (mobileMenuBtn && sidebarEl) {
    sidebarEl.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    sidebarEl.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
    sidebarEl.addEventListener('touchend', (e) => e.stopPropagation(), { passive: true });

    mobileMenuBtn.onclick = (e) => {
        e.stopPropagation();
        hideToast();
        if (IS_MOBILE) {
            if (document.activeElement) document.activeElement.blur();
            window.scrollTo(0, 0);
            const isOpen = sidebarEl.classList.toggle('open');
            const sb = document.getElementById('statusBar');
            if (sb) sb.style.display = isOpen ? 'none' : '';
        } else {
            document.body.classList.toggle('sidebar-collapsed');
        }
    };
    mapContainer.addEventListener(
        'touchstart',
        (e) => {
            if (sidebarEl.classList.contains('open')) {
                if (isTouchOnUIButton(e.target)) return;
                e.stopPropagation();
                if (document.activeElement) document.activeElement.blur();
                window.scrollTo(0, 0);
                sidebarEl.classList.remove('open');
                justClosedSidebar = true;
                setTimeout(() => {
                    justClosedSidebar = false;
                }, 250);
                modalClosedAt = Date.now();
                const sb = document.getElementById('statusBar');
                if (sb) sb.style.display = '';
            }
        },
        { capture: true, passive: true },
    );
}

// Игровой стик для плавного движения карты при включённых инструментах
const joyZone = document.getElementById('joystickZone');
const joyStick = document.getElementById('joystickStick');
let joyTouchId = null,
    joyDX = 0,
    joyDY = 0,
    joyAnimId = null;

function runJoystickLoop() {
    if (joyTouchId === null) {
        joyAnimId = null;
        return;
    }
    if (Math.abs(joyDX) > 0.08 || Math.abs(joyDY) > 0.08) {
        panX -= joyDX * 11;
        panY -= joyDY * 11;
        updateTransform();
    }
    joyAnimId = requestAnimationFrame(runJoystickLoop);
}

if (joyZone && joyStick) {
    joyZone.addEventListener(
        'touchstart',
        (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (joyTouchId !== null) return;
            const t = e.changedTouches[0];
            joyTouchId = t.identifier;
            updateJoystickPos(t);
            if (!joyAnimId) joyAnimId = requestAnimationFrame(runJoystickLoop);
        },
        { passive: false },
    );

    joyZone.addEventListener(
        'touchmove',
        (e) => {
            e.preventDefault();
            e.stopPropagation();
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === joyTouchId) {
                    updateJoystickPos(e.changedTouches[i]);
                    break;
                }
            }
        },
        { passive: false },
    );

    const resetJoy = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === joyTouchId) {
                joyTouchId = null;
                joyDX = 0;
                joyDY = 0;
                joyStick.style.transform = 'translate(0px, 0px)';
                break;
            }
        }
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);
}

function updateJoystickPos(touch) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
    }
    joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
    joyDX = dx / maxR;
    joyDY = dy / maxR;
}

const modalOverlays = Array.from(document.querySelectorAll('.modal-overlay'));

function isAnyOverlayOpen() {
    if (sidebarEl && sidebarEl.classList.contains('open')) return true;
    for (let i = 0; i < modalOverlays.length; i++) {
        if (modalOverlays[i].style.display === 'flex') return true;
    }
    return false;
}

// Сенсорное управление: 1 палец (обзор / заливка протягиванием / тап), 2 пальца (щипок)
let touchStartDist = 0,
    touchStartScale = 1,
    isTouchPanning = false,
    isTouchPainting = false;
let lastTouchX = 0,
    lastTouchY = 0,
    touchMoved = false,
    wasMultiTouch = false,
    paintDelayTimer = null,
    pendingPaintTarget = null;

mapContainer.addEventListener(
    'touchstart',
    (e) => {
        if (isAnyOverlayOpen() || isTouchOnUIButton(e.target)) return;
        const mapTouches = Array.from(e.touches).filter((t) => t.identifier !== joyTouchId);
        if (
            mapTouches.length === 1 &&
            state.mode === 'fill' &&
            state.activeEra !== 'all' &&
            state.fillAction === 'add' &&
            !state.selectedFaction &&
            !justClosedSidebar
        ) {
            if (sidebarEl) {
                sidebarEl.classList.add('open');
                const sb = document.getElementById('statusBar');
                if (sb) sb.style.display = 'none';
            }
            showToast(t('toastSelectFacMob'));
            return;
        }
        if (isModalCooldown()) return;

        if (mapTouches.length === 1) {
            const t = mapTouches[0];
            lastTouchX = t.clientX;
            lastTouchY = t.clientY;
            touchMoved = false;
            wasMultiTouch = false;

            if (state.mode === 'view') {
                isTouchPanning = true;
            } else if (state.mode === 'fill') {
                if (state.activeEra === 'all') return showToast(t('toastSelectEraForFill'));
                if (state.fillAction === 'add' && !state.selectedFaction) {
                    if (sidebarEl) {
                        sidebarEl.classList.add('open');
                        const sb = document.getElementById('statusBar');
                        if (sb) sb.style.display = 'none';
                    }
                    setTimeout(() => showToast(t('toastSelectFacMob')), 40);
                    return;
                }
                pendingPaintTarget = { x: t.clientX, y: t.clientY };
                clearTimeout(paintDelayTimer);
                paintDelayTimer = setTimeout(() => {
                    if (!pendingPaintTarget || wasMultiTouch) return;
                    isTouchPainting = true;
                    strokeHistorySaved = false;
                    const el = document.elementFromPoint(pendingPaintTarget.x, pendingPaintTarget.y);
                    if (el && el.id && el.id.startsWith('svg_')) {
                        applyProvinceAction(el.id.slice(4), true);
                    }
                    pendingPaintTarget = null;
                }, 65);
            }
        } else if (mapTouches.length >= 2) {
            wasMultiTouch = true;
            clearTimeout(paintDelayTimer);
            pendingPaintTarget = null;
            isTouchPanning = false;
            isTouchPainting = false;
            clearTimeout(dragHoldTimer);
            if (strokeHistorySaved) {
                saveState();
                strokeHistorySaved = false;
            }
            const dx = mapTouches[0].clientX - mapTouches[1].clientX;
            const dy = mapTouches[0].clientY - mapTouches[1].clientY;
            touchStartDist = Math.hypot(dx, dy);
            touchStartScale = scale;
        }
    },
    { passive: true },
);

mapContainer.addEventListener(
    'touchmove',
    (e) => {
        if (isAnyOverlayOpen() || isModalCooldown() || isTouchOnUIButton(e.target)) return;
        const mapTouches = Array.from(e.touches).filter((t) => t.identifier !== joyTouchId);

        if (mapTouches.length === 1) {
            const t = mapTouches[0];
            if (Math.hypot(t.clientX - lastTouchX, t.clientY - lastTouchY) > 5) {
                touchMoved = true;
                if (!isDragArmed) clearTimeout(dragHoldTimer);
            }

            if (draggedItem && isDragArmed) {
                e.preventDefault();
                if (!dragMoved) {
                    pushHistory();
                    dragMoved = true;
                }
                const rect = baseCanvas.getBoundingClientRect();
                const x = Math.round((t.clientX - rect.left) / scale + dragOffsetX);
                const y = Math.round((t.clientY - rect.top) / scale + dragOffsetY);
                draggedItem.obj.xPercent = Math.min(Math.max(0, +((x / baseCanvas.width) * 100).toFixed(2)), 100);
                draggedItem.obj.yPercent = Math.min(Math.max(0, +((y / baseCanvas.height) * 100).toFixed(2)), 100);
                draggedItem.el.dataset.xp = draggedItem.obj.xPercent;
                draggedItem.el.dataset.yp = draggedItem.obj.yPercent;
                syncOverlayPositions();
                return;
            }

            if (isTouchPanning) {
                e.preventDefault();
                panX += t.clientX - lastTouchX;
                panY += t.clientY - lastTouchY;
                lastTouchX = t.clientX;
                lastTouchY = t.clientY;
                updateTransform();
            } else if (isTouchPainting) {
                e.preventDefault();
                const el = document.elementFromPoint(t.clientX, t.clientY);
                if (el && el.id && el.id.startsWith('svg_')) {
                    applyProvinceAction(el.id.slice(4), false);
                }
            }
        } else if (mapTouches.length === 2 && touchStartDist > 0) {
            e.preventDefault();
            const rect = mapContainer.getBoundingClientRect();
            const cx = (mapTouches[0].clientX + mapTouches[1].clientX) / 2 - rect.left;
            const cy = (mapTouches[0].clientY + mapTouches[1].clientY) / 2 - rect.top;

            const dx = mapTouches[0].clientX - mapTouches[1].clientX;
            const dy = mapTouches[0].clientY - mapTouches[1].clientY;
            const dist = Math.hypot(dx, dy);

            const fitScale = baseCanvas.width
                ? Math.min(mapContainer.clientWidth / baseCanvas.width, mapContainer.clientHeight / baseCanvas.height)
                : 0.35;
            const maxScale = IS_MOBILE ? 3.8 : 6;
            const newScale = Math.min(Math.max(fitScale * 0.92, touchStartScale * (dist / touchStartDist)), maxScale);

            panX = cx - (cx - panX) * (newScale / scale);
            panY = cy - (cy - panY) * (newScale / scale);
            scale = newScale;
            updateTransform();
        }
    },
    { passive: false },
);

mapContainer.addEventListener('touchend', (e) => {
    clearTimeout(paintDelayTimer);
    const mapTouches = Array.from(e.touches).filter((t) => t.identifier !== joyTouchId);
    if (
        pendingPaintTarget &&
        mapTouches.length === 0 &&
        !touchMoved &&
        !wasMultiTouch &&
        state.mode === 'fill' &&
        !isTouchOnUIButton(e.target)
    ) {
        strokeHistorySaved = false;
        const el = document.elementFromPoint(pendingPaintTarget.x, pendingPaintTarget.y);
        if (el && el.id && el.id.startsWith('svg_')) {
            applyProvinceAction(el.id.slice(4), true);
            if (strokeHistorySaved) {
                saveState();
                strokeHistorySaved = false;
            }
        }
    }
    pendingPaintTarget = null;
    if (justClosedSidebar) {
        if (mapTouches.length === 0) justClosedSidebar = false;
        isTouchPanning = false;
        isTouchPainting = false;
        touchStartDist = 0;
        return;
    }
    if (
        !wasMultiTouch &&
        !touchMoved &&
        mapTouches.length === 0 &&
        !isTouchPainting &&
        !draggedItem &&
        !isModalCooldown() &&
        !isTouchOnUIButton(e.target)
    ) {
        const t = e.changedTouches[0];
        if (t && t.identifier !== joyTouchId && (state.mode === 'pin' || state.mode === 'label')) {
            const rect = baseCanvas.getBoundingClientRect();
            const x = Math.round((t.clientX - rect.left) / scale);
            const y = Math.round((t.clientY - rect.top) / scale);
            if (x < 0 || y < 0 || x > baseCanvas.width || y > baseCanvas.height) return;
            const xp = +((x / baseCanvas.width) * 100).toFixed(2);
            const yp = +((y / baseCanvas.height) * 100).toFixed(2);
            setTimeout(() => {
                if (wasMultiTouch || isModalCooldown() || justClosedSidebar) return;
                if (state.mode === 'pin') openNewPinModal(xp, yp);
                else if (state.mode === 'label') openNewLabelModal(xp, yp);
            }, 65);
        }
    }
    if (isTouchPainting && strokeHistorySaved) {
        saveState();
        strokeHistorySaved = false;
    }
    clearTimeout(dragHoldTimer);
    if (draggedItem) {
        draggedItem.el.classList.remove('highlight');
        draggedItem.el.style.opacity = '';
        hideToast();
        if (dragMoved) {
            saveState();
            showToast(
                draggedItem.el.classList.contains('pin') ? t('toastPinPosSaved') : t('toastLabelPosSaved'),
            );
        }
        draggedItem = null;
        isDragArmed = false;
    }
    if (mapTouches.length === 1) {
        const rem = mapTouches[0];
        lastTouchX = rem.clientX;
        lastTouchY = rem.clientY;
        touchStartDist = 0;
        if (state.mode === 'view') isTouchPanning = true;
    } else if (mapTouches.length === 0) {
        isTouchPanning = false;
        isTouchPainting = false;
        touchStartDist = 0;
    }
});

/* Заметки во флажке растут под текст; ползунок эпох не держит фокус */
(function pinNotesAutoGrow() {
    const area = document.getElementById('pinNotes');
    const modal = document.getElementById('pinModal');
    if (!area || !modal) return;
    area.style.resize = 'none';
    area.style.overflow = 'hidden';
    const fit = () => {
        area.style.height = 'auto';
        area.style.height = area.scrollHeight + 2 + 'px';
    };
    area.addEventListener('input', fit);
    new MutationObserver(() => {
        if (modal.style.display === 'flex') requestAnimationFrame(fit);
    }).observe(modal, { attributes: true, attributeFilter: ['style'] });
})();

(function releaseEraSliderFocus() {
    const slider = document.getElementById('eraRangeSlider');
    if (!slider) return;
    ['pointerup', 'pointercancel'].forEach((evt) => {
        slider.addEventListener(evt, () => {
            if (document.activeElement === slider) slider.blur();
        });
    });
})();

/* Мобильный ввод: поле само поднимается выше экранной клавиатуры */
(function keepTypedFieldVisible() {
    const skip = ['range', 'checkbox', 'radio', 'button', 'submit'];
    const isField = (el) =>
        el &&
        (el.tagName === 'TEXTAREA' ||
            el.tagName === 'SELECT' ||
            (el.tagName === 'INPUT' && !skip.includes(el.type)));
    let current = null;
    const scrollerOf = (el) => {
        let node = el.parentElement;
        while (node && node !== document.body) {
            const style = getComputedStyle(node);
            if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) return node;
            node = node.parentElement;
        }
        return null;
    };
    /* Карточка подстраивается под видимую область: низ окна не уезжает под клавиатуру */
    const fitOverlay = () => {
        const overlay = current && current.closest('.modal-overlay');
        if (!overlay) return;
        const vv = window.visualViewport;
        if (vv && vv.height < window.innerHeight - 80) {
            overlay.style.top = vv.offsetTop + 'px';
            overlay.style.height = vv.height + 'px';
            overlay.style.bottom = 'auto';
        } else {
            overlay.style.top = '';
            overlay.style.height = '';
            overlay.style.bottom = '';
        }
    };
    const reveal = () => {
        if (!current || !current.isConnected) return;
        fitOverlay();
        const vv = window.visualViewport;
        const top = vv ? vv.offsetTop : 0;
        const bottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
        const rect = current.getBoundingClientRect();
        let delta = 0;
        if (rect.bottom + 18 > bottom) delta = rect.bottom + 18 - bottom;
        else if (rect.top - 12 < top) delta = rect.top - 12 - top;
        if (!delta) return;
        const box = scrollerOf(current);
        if (box) box.scrollTop += delta;
        else window.scrollBy(0, delta);
    };
    /* Поле выросло на новую строку — догоняем прокруткой несколько раз */
    const revealSoon = () => {
        [0, 80, 220, 420].forEach((ms) => setTimeout(reveal, ms));
    };
    document.addEventListener('focusin', (e) => {
        if (!isField(e.target)) return;
        current = e.target;
        revealSoon();
    });
    document.addEventListener('input', (e) => {
        if (current && e.target === current) revealSoon();
    });
    document.addEventListener('focusout', () => {
        current = null;
        fitOverlay();
    });
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => setTimeout(reveal, 60));
        window.visualViewport.addEventListener('scroll', () => setTimeout(reveal, 30));
    }
})();

/* --- 29.12: библиотека книг (fantlab.ru/work1507007 + свои книги) --- */
let libraryCache = null;

function libraryList() {
    if (Array.isArray(state.library)) return state.library;
    if (libraryCache) return libraryCache;
    let stored = [];
    try {
        stored = JSON.parse(localStorage.getItem('wh_library') || '[]');
    } catch (err) {
        stored = [];
    }
    libraryCache = Array.isArray(stored) ? stored.filter((b) => b && b.n) : [];
    state.library = libraryCache;
    return libraryCache;
}

/* Библиотека хранится отдельно от состояния карты, чтобы её не срезала нормализация сохранения */
function saveLibrary() {
    try {
        localStorage.setItem('wh_library', JSON.stringify(libraryList()));
    } catch (err) {
        /* приватный режим — библиотека останется только в памяти */
    }
}

function libraryCycleList() {
    return window.BOOKS_LIBRARY && Array.isArray(window.BOOKS_LIBRARY.cycles) ? window.BOOKS_LIBRARY.cycles : [];
}

function libKey(name, cycle) {
    return String(cycle || '').trim().toLowerCase() + '\u0001' + String(name || '').trim().toLowerCase();
}

function libHas(name, cycle) {
    const key = libKey(name, cycle);
    return libraryList().some((b) => libKey(b.n, b.c) === key);
}

function libSetMany(items, on) {
    const list = libraryList();
    const keys = new Set(items.map((it) => libKey(it.n, it.c)));
    if (on) {
        items.forEach((it) => {
            if (!list.some((b) => libKey(b.n, b.c) === libKey(it.n, it.c))) list.push({ n: it.n, c: it.c });
        });
    } else {
        state.library = list.filter((b) => !keys.has(libKey(b.n, b.c)));
    }
    saveLibrary();
    refreshBookSuggestions();
    renderLibrary();
    updateLibraryCounter();
}

function libToggle(name, cycle, on) {
    libSetMany([{ n: name, c: cycle }], on);
}

function selectAllLibrary() {
    const items = [];
    libraryCycleList().forEach((cycle) => {
        (cycle.b || []).forEach((b) => items.push({ n: b.n, c: cycle.n }));
    });
    libSetMany(items, true);
}

function clearLibrary() {
    const items = libraryList().map((b) => ({ n: b.n, c: b.c }));
    libSetMany(items, false);
}

function updateLibraryCounter() {
    const el = document.getElementById('libCount');
    if (el) el.textContent = `${t('librarySelected')}: ${libraryList().length}`;
}

/* Подсказки для полей «Книга» и «Цикл»: выбранные книги + уже отмеченные на карте */
function refreshBookSuggestions() {
    const books = new Set();
    const cycles = new Set();
    libraryList().forEach((b) => {
        if (b.n) books.add(b.n);
        if (b.c) cycles.add(b.c);
    });
    (state.pins || []).forEach((p) => {
        if (p.book) books.add(p.book);
        if (p.cycle) cycles.add(p.cycle);
    });
    const fill = (id, values) => {
        const dl = document.getElementById(id);
        if (!dl) return;
        dl.innerHTML = '';
        Array.from(values)
            .sort((a, b) => a.localeCompare(b, 'ru'))
            .forEach((v) => {
                const o = document.createElement('option');
                o.value = v;
                dl.appendChild(o);
            });
    };
    fill('bookSuggest', books);
    fill('cycleSuggest', cycles);
}

function renderLibrary() {
    const box = document.getElementById('libList');
    if (!box) return;
    const q = (document.getElementById('libSearch') || {}).value || '';
    const query = q.toLowerCase().trim();
    box.innerHTML = '';
    const known = new Set();
    libraryCycleList().forEach((cycle) => {
        const cycleHit = !query || (cycle.n || '').toLowerCase().includes(query) || (cycle.o || '').toLowerCase().includes(query);
        const books = (cycle.b || []).filter(
            (b) =>
                !query ||
                cycleHit ||
                (b.n || '').toLowerCase().includes(query) ||
                (b.o || '').toLowerCase().includes(query) ||
                (b.a || '').toLowerCase().includes(query),
        );
        if (!books.length) return;
        books.forEach((b) => known.add(libKey(b.n, '')));

        const wrap = document.createElement('div');
        wrap.className = 'lib-cycle';
        const head = document.createElement('label');
        head.className = 'lib-cycle-head';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        const selected = books.filter((b) => libHas(b.n, cycle.n)).length;
        cb.checked = selected === books.length;
        cb.indeterminate = selected > 0 && selected < books.length;
        cb.onchange = () => libSetMany(books.map((b) => ({ n: b.n, c: cycle.n })), cb.checked);
        const title = document.createElement('span');
        title.textContent = `${cycle.n}${cycle.o ? ' / ' + cycle.o : ''} (${books.length})`;
        head.appendChild(cb);
        head.appendChild(title);
        wrap.appendChild(head);

        books.forEach((b) => {
            const row = document.createElement('label');
            row.className = 'lib-book';
            const bcb = document.createElement('input');
            bcb.type = 'checkbox';
            bcb.checked = libHas(b.n, cycle.n);
            bcb.onchange = () => libToggle(b.n, cycle.n, bcb.checked);
            const name = document.createElement('span');
            name.textContent = b.o && b.o !== b.n ? `${b.n} / ${b.o}` : b.n;
            const meta = document.createElement('span');
            meta.className = 'lib-meta';
            meta.textContent = [b.a, b.y ? String(b.y) : '', b.t].filter(Boolean).join(' · ');
            row.appendChild(bcb);
            row.appendChild(name);
            if (meta.textContent) row.appendChild(meta);
            wrap.appendChild(row);
        });
        box.appendChild(wrap);
    });

    const custom = libraryList().filter((b) => !known.has(libKey(b.n, '')));
    if (custom.length) {
        const wrap = document.createElement('div');
        wrap.className = 'lib-cycle';
        const head = document.createElement('div');
        head.className = 'lib-cycle-head';
        const title = document.createElement('span');
        title.textContent = `${t('libraryCustomTitle')} (${custom.length})`;
        head.appendChild(title);
        wrap.appendChild(head);
        custom.forEach((b) => {
            const row = document.createElement('label');
            row.className = 'lib-book';
            const bcb = document.createElement('input');
            bcb.type = 'checkbox';
            bcb.checked = true;
            bcb.onchange = () => libToggle(b.n, b.c, false);
            const name = document.createElement('span');
            name.textContent = b.c ? `${b.n} — ${b.c}` : b.n;
            row.appendChild(bcb);
            row.appendChild(name);
            wrap.appendChild(row);
        });
        box.appendChild(wrap);
    }

    if (!box.children.length) {
        const empty = document.createElement('div');
        empty.className = 'lib-empty';
        empty.textContent = t('libraryEmpty');
        box.appendChild(empty);
    }
}

function openLibraryModal() {
    const modal = document.getElementById('libraryModal');
    if (!modal) return;
    renderLibrary();
    updateLibraryCounter();
    modal.style.display = 'flex';
}

function closeLibraryModal() {
    const modal = document.getElementById('libraryModal');
    if (modal) modal.style.display = 'none';
}

function addCustomBook() {
    const nameEl = document.getElementById('libName');
    const cycleEl = document.getElementById('libCycle');
    if (!nameEl) return;
    const name = cleanBookField(nameEl.value);
    const cycle = cleanBookField(cycleEl ? cycleEl.value : '');
    if (!name) return;
    if (!libHas(name, cycle)) libraryList().push({ n: name, c: cycle });
    nameEl.value = '';
    if (cycleEl) cycleEl.value = '';
    saveLibrary();
    refreshBookSuggestions();
    renderLibrary();
    updateLibraryCounter();
}

function importLibraryFile(event) {
    const file = event.target.files && event.target.files[0];
    if (event.target) event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            const rows = Array.isArray(data) ? data : Array.isArray(data.books) ? data.books : [];
            const items = [];
            rows.forEach((row) => {
                if (!row) return;
                const name = cleanBookField(row.n || row.book || row.name || row.title || '');
                const cycle = cleanBookField(row.c || row.cycle || row.series || '');
                if (!name || libHas(name, cycle)) return;
                items.push({ n: name, c: cycle });
            });
            libSetMany(items, true);
            showToast(`${t('toastLibraryImported')} ${items.length}`);
        } catch (err) {
            showToast(t('toastLibraryImportFail'));
        }
    };
    reader.readAsText(file);
}

/* Выбрали книгу — подставляем её цикл, если поле «Цикл» пустое */
(function bindBookCycleAutofill() {
    const book = document.getElementById('pinBook');
    const cycle = document.getElementById('pinCycle');
    if (!book || !cycle) return;
    book.addEventListener('change', () => {
        const value = book.value.trim().toLowerCase();
        if (!value || cycle.value.trim()) return;
        const hit = libraryList().find((b) => (b.n || '').toLowerCase() === value && b.c);
        if (hit) cycle.value = hit.c;
    });
})();

/* Библиотека попадает в бэкап настроек */
(function includeLibraryInExport() {
    if (typeof window.getExportPayload !== 'function') return;
    const base = window.getExportPayload;
    window.getExportPayload = function () {
        try {
            const data = JSON.parse(base());
            data.library = libraryList();
            return JSON.stringify(data);
        } catch (err) {
            return base();
        }
    };
})();

refreshBookSuggestions();
