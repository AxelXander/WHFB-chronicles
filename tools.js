/* ============================================================================
 * Project: Chronicles of the Old World (WHFB Chronicles)
 * Author: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * All rights to the UI, map compilation, and source code belong to the author.
 * ============================================================================ */
const baseCanvas = document.getElementById('baseCanvas');
const baseCtx = baseCanvas.getContext('2d');

function getSnapshot() {
    return {
        eras: JSON.parse(JSON.stringify(state.eras)),
        activeEra: state.activeEra,
        factions: JSON.parse(JSON.stringify(state.factions)),
        selectedFaction: state.selectedFaction,
        pins: JSON.parse(JSON.stringify(state.pins)),
        labels: JSON.parse(JSON.stringify(state.labels)),
        eraProvinces: JSON.parse(JSON.stringify(state.eraProvinces || {})),
    };
}

function pushHistory() {
    state.history.push(getSnapshot());
    if (state.history.length > 60) state.history.shift();
    state.redoStack = [];
}

function applySnapshot(snap) {
    if (Array.isArray(snap.eras) && snap.eras.length) {
        state.eras = snap.eras;
        if (snap.activeEra && (snap.activeEra === 'all' || state.eras.some((e) => e.id === snap.activeEra))) {
            state.activeEra = snap.activeEra;
        } else {
            state.activeEra = state.eras[0].id;
        }
    }
    if (Array.isArray(snap.factions) && snap.factions.length) {
        state.factions = snap.factions;
        if (snap.selectedFaction && !state.factions.some((f) => f.id === snap.selectedFaction)) {
            state.selectedFaction = null;
        }
    }
    state.pins = snap.pins;
    state.labels = snap.labels;
    state.eraProvinces = snap.eraProvinces || {};
    if (typeof syncHistoryLocale === 'function') syncHistoryLocale();
    if (typeof renderEras === 'function') renderEras();
    if (typeof renderFactions === 'function') renderFactions();
    renderVectorProvinces();
    saveState();
    renderPins();
    renderLabels();
}

function undo() {
    if (!state.history.length) return;
    state.redoStack.push(getSnapshot());
    applySnapshot(state.history.pop());
    showToast(t('toastUndone'));
}

function redo() {
    if (!state.redoStack.length) return;
    state.history.push(getSnapshot());
    applySnapshot(state.redoStack.pop());
    showToast(t('toastRedone'));
}
