/* ============================================================================
 * Project: Chronicles of the Old World (WHFB Chronicles)
 * Author: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * All rights to the UI, map compilation, and source code belong to the author.
 * ============================================================================ */
const baseCanvas = document.getElementById('baseCanvas');
const baseCtx = baseCanvas.getContext('2d');

function getSnapshot() {
    return {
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
    state.pins = snap.pins;
    state.labels = snap.labels;
    state.eraProvinces = snap.eraProvinces || {};
    if (typeof syncHistoryLocale === 'function') syncHistoryLocale();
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
