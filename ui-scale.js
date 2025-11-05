// ui-scale.js
// Lightweight helper to apply a CSS UI scale and inject a control in Settings
// This file is intentionally standalone to avoid changing the large main script.

(function() {
    const STORAGE_KEY = 'codeCrafter_uiScale';
    const DEFAULT_SCALE = '1.25';

    function applyScale(scale) {
        if (!scale || isNaN(parseFloat(scale))) scale = DEFAULT_SCALE;
        document.documentElement.style.setProperty('--scale', scale);
        // Also store on document for debugging/inspection if needed
        document.documentElement.dataset.uiScale = scale;
    }

    function getStoredScale() {
        try {
            return localStorage.getItem(STORAGE_KEY) || DEFAULT_SCALE;
        } catch (e) {
            return DEFAULT_SCALE;
        }
    }

    function setStoredScale(s) {
        try {
            localStorage.setItem(STORAGE_KEY, s);
        } catch (e) { /* ignore */ }
    }

    function createControlIfMissing() {
        // If there's already a #ui-scale-select (from index.html), wire it up.
        const existing = document.getElementById('ui-scale-select');
        if (existing) {
            const container = document.getElementById('ui-scale-container');
            if (container) container.style.display = 'block';
            existing.value = getStoredScale();
            existing.addEventListener('change', (e) => {
                const v = e.target.value;
                applyScale(v);
                setStoredScale(v);
            });
            return;
        }

        // Otherwise attempt to inject a control into Settings.
        const settingsTab = document.getElementById('Settings');
        if (!settingsTab) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'setting-item';
        wrapper.id = 'ui-scale-container';

        const label = document.createElement('label');
        label.setAttribute('for', 'ui-scale-select');
        label.textContent = 'UI Scale:';
        wrapper.appendChild(label);

        const select = document.createElement('select');
        select.id = 'ui-scale-select';
        ['1.0','1.15','1.25','1.4','1.6'].forEach(v => {
            const opt = document.createElement('option');
            opt.value = v;
            opt.textContent = v;
            if (v === getStoredScale()) opt.selected = true;
            select.appendChild(opt);
        });
        wrapper.appendChild(select);

        const note = document.createElement('small');
        note.style.color = 'var(--text-muted-color)';
        note.style.display = 'block';
        note.style.marginTop = '6px';
        note.textContent = 'Adjust UI size for touch or large screens.';
        wrapper.appendChild(note);

        // Insert near other settings (append to the Settings content)
        settingsTab.appendChild(wrapper);

        select.addEventListener('change', (e) => {
            const v = e.target.value;
            applyScale(v);
            setStoredScale(v);
        });
    }

    // Apply saved scale immediately
    applyScale(getStoredScale());

    // Wait until DOM is ready to inject control if needed
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createControlIfMissing);
    } else {
        createControlIfMissing();
    }
})();
