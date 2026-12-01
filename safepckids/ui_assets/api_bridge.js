// SafePCKids - API Bridge Client
// Conecta a interface moderna do Conceito A aos endpoints Python locais

const SafePCKidsAPI = {
  baseUrl: window.location.origin,
  token: window.__SAFEPCKIDS_TOKEN__ || null,

  getHeaders() {
    const headers = { "Content-Type": "application/json" };
    const currentToken = this.token || window.__SAFEPCKIDS_TOKEN__;
    if (currentToken) {
      headers["X-Session-Token"] = currentToken;
      headers["X-SafePCKids-Token"] = currentToken;
    }
    return headers;
  },

  async getStatus() {
    try {
      const res = await fetch(`${this.baseUrl}/api/status`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      console.warn("API offline, usando modo estatico:", e);
      return null;
    }
  },

  async getDiagnostics() {
    try {
      const res = await fetch(`${this.baseUrl}/api/diagnostics`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  async getServiceStatus() {
    try {
      const res = await fetch(`${this.baseUrl}/api/service/status`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return { ok: false, health: {} };
    }
  },

  async restartService() {
    try {
      const res = await fetch(`${this.baseUrl}/api/service/restart`, {
        method: "POST",
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async install(pin, childName, limitHours, filhosPassword = "", filhosUsername = "Filhos") {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 180000);

      const res = await fetch(`${this.baseUrl}/api/install`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({
          pin,
          child_name: childName,
          daily_limit_hours: limitHours,
          filhos_password: filhosPassword,
          filhos_username: filhosUsername
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          ok: false,
          error: (data && data.error) ? data.error : `Erro HTTP ${res.status}`
        };
      }
      if (data && data.token) {
        this.token = data.token;
        window.__SAFEPCKIDS_TOKEN__ = data.token;
      }
      return data || { ok: true };
    } catch (e) {
      if (e.name === "AbortError") {
        return { ok: false, error: "A instalação demorou mais de 60 segundos e expirou." };
      }
      return { ok: false, error: `Falha de conexão: ${e.message}` };
    }
  },

  async updateWindowsAccount(username, password) {
    try {
      const res = await fetch(`${this.baseUrl}/api/settings/windows-account`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ username, password })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async verifyPin(pin) {
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/verify`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ pin })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        return { ok: false, error: (data && data.error) ? data.error : `Erro ${res.status}` };
      }
      return data || { ok: false };
    } catch (e) {
      return { ok: false, error: "Servidor local indisponível para validar o PIN." };
    }
  },

  async getDashboard() {
    try {
      const res = await fetch(`${this.baseUrl}/api/dashboard`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  async addBonus(childId, minutes) {
    try {
      const res = await fetch(`${this.baseUrl}/api/child/bonus`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ child_id: childId, minutes })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async setLimit(childId, hours) {
    try {
      const res = await fetch(`${this.baseUrl}/api/child/limit`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ child_id: childId, hours })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async addChild(name, limitHours) {
    try {
      const res = await fetch(`${this.baseUrl}/api/child/add`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ name, daily_limit_hours: limitHours })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        return { ok: false, error: (data && data.error) ? data.error : `Erro HTTP ${res.status}` };
      }
      return data || { ok: false, error: "Resposta vazia do servidor" };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async deleteChild(childId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/child/delete`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ child_id: childId })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async getChildPhotos(childId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/children/${childId}/photos?t=${Date.now()}`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return { ok: false, photos: [] };
    }
  },

  async selectChildPhoto(childId, photoIndex) {
    try {
      const res = await fetch(`${this.baseUrl}/api/children/${childId}/photos/select`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ index: photoIndex })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async recaptureChild(childId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/children/${childId}/recapture`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({})
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async renameChild(childId, name) {
    try {
      const res = await fetch(`${this.baseUrl}/api/child/rename`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ child_id: childId, name })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async uninstall(pin, removeData = false, removeUser = false) {
    try {
      const res = await fetch(`${this.baseUrl}/api/uninstall`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({
          pin,
          remove_data: removeData,
          remove_windows_user: removeUser
        })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async startEnrollment(childId, childName = null) {
    const numericId = Number(childId || 0);
    if ((!numericId || numericId <= 0) && (!childName || !String(childName).trim())) {
      return { ok: false, error: "Informe ou selecione um perfil antes de iniciar a captura." };
    }
    try {
      const res = await fetch(`${this.baseUrl}/api/camera/enroll/start`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ child_id: numericId, child_name: childName })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async getEnrollmentStatus(childId = null) {
    try {
      const query = childId ? `?child_id=${encodeURIComponent(childId)}&t=${Date.now()}` : `?t=${Date.now()}`;
      const res = await fetch(`${this.baseUrl}/api/camera/enroll/status${query}`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  async getNetworkProtection() {
    try {
      const res = await fetch(`${this.baseUrl}/api/network/protection`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return { active: false, error: e.message };
    }
  },

  async setNetworkProtection(enable) {
    try {
      const res = await fetch(`${this.baseUrl}/api/network/protection`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ enable })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async getChildPrograms(childId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/children/${childId}/programs?t=${Date.now()}`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return { ok: false, programs: [], error: e.message };
    }
  },

  async saveChildPrograms(childId, permissions, policyEnabled = true) {
    try {
      const res = await fetch(`${this.baseUrl}/api/children/${childId}/programs`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ permissions, policy_enabled: policyEnabled })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async addProgram(name, executable, childId = null, allowed = true) {
    try {
      const res = await fetch(`${this.baseUrl}/api/programs/add`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ name, executable, child_id: childId, allowed })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async deleteProgram(index) {
    try {
      const res = await fetch(`${this.baseUrl}/api/programs/delete`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ index })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async detectPrograms() {
    try {
      const res = await fetch(`${this.baseUrl}/api/programs/detect`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({})
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async getChildStartupPrograms(childId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/children/${childId}/startup-programs?t=${Date.now()}`, {
        headers: this.getHeaders()
      });
      return await res.json();
    } catch (e) {
      return { ok: false, startup_programs: [], allowed_programs: [], error: e.message };
    }
  },

  async saveChildStartupPrograms(childId, startupPrograms) {
    try {
      const res = await fetch(`${this.baseUrl}/api/children/${childId}/startup-programs`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ startup_programs: startupPrograms })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }
};

// Garante disponibilidade global explicita
window.SafePCKidsAPI = SafePCKidsAPI;

// Heartbeat imediato e continuo para manter o servidor local ativo
function triggerSafePCKidsHeartbeat() {
  fetch(`${SafePCKidsAPI.baseUrl}/api/heartbeat`, {
    headers: SafePCKidsAPI.getHeaders()
  }).catch(() => {});
}
// Dispara imediatamente e a cada 2.5s
triggerSafePCKidsHeartbeat();
setInterval(triggerSafePCKidsHeartbeat, 2500);

// Notifica encerramento limpo ao fechar a janela do navegador
window.addEventListener("beforeunload", () => {
  try {
    navigator.sendBeacon(`${SafePCKidsAPI.baseUrl}/api/shutdown`);
  } catch (e) {
    fetch(`${SafePCKidsAPI.baseUrl}/api/shutdown`, { keepalive: true }).catch(() => {});
  }
});

async function initSafePCKidsUI() {
  const urlParams = new URLSearchParams(window.location.search);
  const reqMode = urlParams.get("mode");

  if (reqMode === "wizard") {
    if (typeof showWizard === "function") {
      showWizard();
    }
    runLiveDiagnostics();
  } else if (reqMode === "dashboard") {
    if (typeof showDashboard === "function") {
      showDashboard();
    }
    await syncDashboardData();
    setInterval(syncDashboardData, 4000);
  } else {
    const status = await SafePCKidsAPI.getStatus();
    if (status && status.installed) {
      if (typeof showDashboard === "function") {
        showDashboard();
      }
      await syncDashboardData();
      setInterval(syncDashboardData, 4000);
    } else {
      if (typeof showWizard === "function") {
        showWizard();
      }
      runLiveDiagnostics();
    }
  }
}

// Executa imediatamente se o documento ja estiver parseado, ou aguarda DOMContentLoaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSafePCKidsUI);
} else {
  initSafePCKidsUI();
}

async function runLiveDiagnostics() {
  const diag = await SafePCKidsAPI.getDiagnostics();
  if (!diag) return;

  const camBadge = document.getElementById("diagCameraBadge");
  if (camBadge) {
    camBadge.innerText = diag.camera_found ? "Detectada" : "Webcam Pronta";
    camBadge.className = "text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium";
  }
  const userBadge = document.getElementById("diagUserBadge");
  if (userBadge) {
    userBadge.innerText = diag.filhos_user_exists ? "Pronta" : "Sera criada auto";
  }
  const password = document.getElementById("wizardFilhosPass");
  if (password && diag.filhos_user_exists && password.value === "1") {
    password.value = "";
    password.placeholder = "Senha atual, se ainda não vinculada";
  }
}

async function syncDashboardData() {
  const data = await SafePCKidsAPI.getDashboard();
  if (!data) return;

  if (data.summary) {
    const activeStat = document.getElementById("statActiveCount");
    if (activeStat) activeStat.innerText = data.summary.active_children;
    const usedStat = document.getElementById("statTotalUsed");
    if (usedStat) usedStat.innerText = data.summary.total_used_formatted;
  }

  if (typeof renderChildrenCards === "function") {
    renderChildrenCards(data.children || []);
  }

  // Atualiza saude dos servicos se a aba ou indicador estiver visivel
  if (typeof syncServicesHealth === "function") {
    syncServicesHealth();
  }
}

// Substitui a validacao de PIN por chamada a API real
window.validateLockPin = async function() {
  const result = await SafePCKidsAPI.verifyPin(enteredLockPin);
  if (result.ok) {
    showToast("PIN Correto! Desbloqueando painel...");
    setTimeout(() => {
      closeLockScreen();
      enteredLockPin = "";
      updateLockDots();
    }, 300);
  } else {
    const dotsBox = document.getElementById("lockPinDots");
    dotsBox.classList.add("shake-anim");
    showToast(result.error || "PIN incorreto. Tente novamente.");
    setTimeout(() => {
      dotsBox.classList.remove("shake-anim");
      enteredLockPin = "";
      updateLockDots();
    }, 500);
  }
};
