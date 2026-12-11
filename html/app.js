const APP_CONFIG = { appName: 'SUYOKA Whisper Transcriber', version: '1.0.0' };

document.addEventListener('DOMContentLoaded', async () => {
    LicenseManager.config(APP_CONFIG.appName.split(' ').join('-').toLowerCase(), APP_CONFIG.appName);
    await initAppInfo();
    await initLicenseSection();
    setupEvents();
});

async function initAppInfo() {
    try {
        const info = await window.suyoka.app.getInfo();
        document.getElementById('app-version').textContent = `${info.name} v${info.version} — ${info.platform} ${info.arch}`;
    } catch (e) {
        document.getElementById('app-version').textContent = 'SUYOKA Whisper Transcriber v1.0.0';
    }
}

function setupEvents() {
    const btnActivate = document.getElementById('btn-activate');
    const btnValidate = document.getElementById('btn-validate');
    const btnUpdates = document.getElementById('btn-check-updates');
    const keyInput = document.getElementById('license-key-input');
    const resultDiv = document.getElementById('license-result');

    btnActivate.addEventListener('click', async () => {
        btnActivate.disabled = true;
        resultDiv.style.display = 'none';
        try {
            const result = await LicenseManager.activate(keyInput.value.trim());
            if (result.success) {
                showLicenseResult(resultDiv, 'success', 'Licencia activada correctamente.');
                keyInput.value = '';
                const licenses = await LicenseManager.getLicenses();
                renderMyLicenses(licenses);
            } else {
                showLicenseResult(resultDiv, 'error', result.error);
            }
        } finally {
            btnActivate.disabled = false;
        }
    });

    btnValidate.addEventListener('click', async () => {
        btnValidate.disabled = true;
        resultDiv.style.display = 'none';
        try {
            const result = await LicenseManager.validate();
            if (result.valid) {
                showLicenseResult(resultDiv, 'success', 'Licencia válida.\n\nOrigen: ' + result.source + '\nFeatures: ' + (result.features || []).join(', '));
            } else {
                showLicenseResult(resultDiv, 'error', result.error || 'Licencia no válida.');
            }
        } finally {
            btnValidate.disabled = false;
        }
    });

    btnUpdates.addEventListener('click', async () => {
        btnUpdates.disabled = true;
        resultDiv.style.display = 'none';
        try {
            const decision = await window.suyoka.updates.check();
            if (decision.state === 'up-to-date') {
                showLicenseResult(resultDiv, 'info', 'No hay actualizaciones disponibles.');
            } else if (decision.state === 'available') {
                showLicenseResult(resultDiv, 'info', 'Actualización disponible: ' + (decision.data.latest ? decision.data.latest.version : 'desconocida'));
            } else if (decision.state === 'available-locked') {
                showLicenseResult(resultDiv, 'error', 'Hay una versión nueva pero tu plan de actualizaciones ha caducado.');
            } else if (decision.state === 'required') {
                showLicenseResult(resultDiv, 'error', 'Actualización necesaria.');
            } else {
                showLicenseResult(resultDiv, 'error', 'Error consultando actualizaciones.');
            }
        } finally {
            btnUpdates.disabled = false;
        }
    });

    keyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') btnActivate.click();
    });
}

async function initLicenseSection() {
    const licenses = await LicenseManager.getLicenses();
    renderMyLicenses(licenses);
}

function renderMyLicenses(licenses) {
    const listDiv = document.getElementById('my-licenses-list');
    if (!listDiv) return;
    if (!licenses || licenses.length === 0) {
        listDiv.innerHTML = '<p class="empty-state">No hay licencias activas.</p>';
        return;
    }
    listDiv.innerHTML = licenses.map(license => {
        const expired = LicenseManager.isExpired(license);
        const statusClass = expired ? 'expired' : 'active';
        const statusText = expired ? 'Expirada' : 'Activa';
        return '<div class="license-item"><div class="license-item-info"><div class="license-item-name">' + license.appName + '</div><div class="license-item-key">' + license.key + '</div></div><span class="license-item-status ' + statusClass + '">' + statusText + '</span></div>';
    }).join('');
}

function showLicenseResult(element, type, message) {
    element.className = 'license-result ' + type;
    element.textContent = message;
    element.style.display = 'block';
    setTimeout(() => { element.style.display = 'none'; }, 8000);
}
