const storageKeys = {
  machines: "smart-maintenance-machines",
  inspections: "smart-maintenance-inspections"
};

const demoMachines = [
  {
    id: "EXTR-2001",
    name: "Extrudeuse ligne A",
    zone: "Atelier extrusion",
    frequency: "Trimestriel"
  },
  {
    id: "COMP-1004",
    name: "Compresseur principal",
    zone: "Salle utilites",
    frequency: "Mensuel"
  },
  {
    id: "PACK-3102",
    name: "Ligne de conditionnement",
    zone: "Atelier packaging",
    frequency: "Trimestriel"
  }
];

const demoInspections = [
  {
    id: crypto.randomUUID(),
    machineId: "COMP-1004",
    engineer: "Amine B.",
    date: recentDate(2),
    status: "Critique",
    temperature: "72.1",
    pressure: "8.4",
    anomaly: "Oui",
    partNeeded: "Oui",
    partReference: "Filtre separateur F-88",
    photo: "comp-1004-leak.jpg",
    comment: "Fuite d'air detectee. Intervention immediate conseillee."
  },
  {
    id: crypto.randomUUID(),
    machineId: "EXTR-2001",
    engineer: "Sara M.",
    date: recentDate(8),
    status: "Sous surveillance",
    temperature: "48.3",
    pressure: "5.8",
    anomaly: "Oui",
    partNeeded: "Non",
    partReference: "",
    photo: "extr-2001-bearing.jpg",
    comment: "Vibration anormale. Recontrole recommande sous 7 jours."
  },
  {
    id: crypto.randomUUID(),
    machineId: "PACK-3102",
    engineer: "Youssef H.",
    date: recentDate(14),
    status: "Bon",
    temperature: "31.4",
    pressure: "4.9",
    anomaly: "Non",
    partNeeded: "Non",
    partReference: "",
    photo: "",
    comment: "Controle routine conforme."
  }
];

const state = {
  machines: loadData(storageKeys.machines, []),
  inspections: loadData(storageKeys.inspections, [])
};

const elements = {
  navButtons: [...document.querySelectorAll(".nav-btn")],
  routeButtons: [...document.querySelectorAll("[data-route]")],
  routes: [...document.querySelectorAll(".route")],
  machineForm: document.getElementById("machineForm"),
  addMachineBtn: document.getElementById("addMachineBtn"),
  cancelMachineBtn: document.getElementById("cancelMachineBtn"),
  machinesGrid: document.getElementById("machinesGrid"),
  inspectionForm: document.getElementById("inspectionForm"),
  inspectionMachine: document.getElementById("inspectionMachine"),
  inspectionDate: document.getElementById("inspectionDate"),
  loadQrExampleBtn: document.getElementById("loadQrExampleBtn"),
  historyList: document.getElementById("historyList"),
  alertsList: document.getElementById("alertsList"),
  priorityMachines: document.getElementById("priorityMachines"),
  scheduledChecks: document.getElementById("scheduledChecks"),
  liveAlerts: document.getElementById("liveAlerts"),
  seedDemoData: document.getElementById("seedDemoData"),
  machinesCount: document.getElementById("machinesCount"),
  openAlertsCount: document.getElementById("openAlertsCount"),
  inspectionsCount: document.getElementById("inspectionsCount"),
  emptyStateTemplate: document.getElementById("emptyStateTemplate")
};

bootstrap();

function bootstrap() {
  if (!state.machines.length) {
    state.machines = [...demoMachines];
    saveData(storageKeys.machines, state.machines);
  }

  if (!state.inspections.length) {
    state.inspections = [...demoInspections];
    saveData(storageKeys.inspections, state.inspections);
  }

  bindEvents();
  prefillFormFromQuery();
  renderAll();
}

function bindEvents() {
  elements.navButtons.forEach((button) => {
    button.addEventListener("click", () => setRoute(button.dataset.route));
  });

  elements.routeButtons.forEach((button) => {
    button.addEventListener("click", () => setRoute(button.dataset.route));
  });

  elements.addMachineBtn.addEventListener("click", () => {
    elements.machineForm.classList.remove("hidden");
  });

  elements.cancelMachineBtn.addEventListener("click", () => {
    elements.machineForm.reset();
    elements.machineForm.classList.add("hidden");
  });

  elements.machineForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addMachine();
  });

  elements.inspectionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addInspection();
  });

  elements.loadQrExampleBtn.addEventListener("click", () => {
    if (!state.machines.length) {
      return;
    }

    const machineId = state.machines[0].id;
    const url = new URL(window.location.href);
    url.searchParams.set("machine", machineId);
    window.history.replaceState({}, "", url);
    prefillFormFromQuery();
    setRoute("form");
  });

  elements.seedDemoData.addEventListener("click", () => {
    state.machines = [...demoMachines];
    state.inspections = [...demoInspections];
    persistAndRender();
  });
}

function renderAll() {
  renderMachineSelect();
  renderMachines();
  renderHistory();
  renderAlerts();
  renderDashboard();
  updateMetrics();
  setDefaultInspectionDate();
}

function setRoute(routeId) {
  elements.routes.forEach((route) => {
    route.classList.toggle("active", route.id === `route-${routeId}`);
  });

  elements.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.route === routeId);
  });
}

function addMachine() {
  const machine = {
    id: document.getElementById("machineId").value.trim().toUpperCase(),
    name: document.getElementById("machineName").value.trim(),
    zone: document.getElementById("machineZone").value.trim(),
    frequency: document.getElementById("machineFrequency").value
  };

  if (state.machines.some((item) => item.id === machine.id)) {
    window.alert("Cette machine existe deja.");
    return;
  }

  state.machines.unshift(machine);
  elements.machineForm.reset();
  elements.machineForm.classList.add("hidden");
  persistAndRender();
}

function addInspection() {
  const inspection = {
    id: crypto.randomUUID(),
    machineId: elements.inspectionMachine.value,
    engineer: document.getElementById("inspectionEngineer").value.trim(),
    date: elements.inspectionDate.value,
    status: document.getElementById("inspectionStatus").value,
    temperature: document.getElementById("inspectionTemperature").value.trim(),
    pressure: document.getElementById("inspectionPressure").value.trim(),
    anomaly: document.getElementById("inspectionAnomaly").value,
    partNeeded: document.getElementById("inspectionPartNeeded").value,
    partReference: document.getElementById("inspectionPartReference").value.trim(),
    photo: document.getElementById("inspectionPhoto").value.trim(),
    comment: document.getElementById("inspectionComment").value.trim()
  };

  state.inspections.unshift(inspection);
  persistAndRender();
  elements.inspectionForm.reset();
  setDefaultInspectionDate();
  prefillFormFromQuery();
  setRoute("history");

  const message = inspection.anomaly === "Oui" || inspection.partNeeded === "Oui"
    ? "Controle enregistre. Une alerte superviseur doit etre declenchee."
    : "Controle enregistre avec succes.";
  window.alert(message);
}

function renderMachineSelect() {
  elements.inspectionMachine.innerHTML = state.machines
    .map((machine) => `<option value="${machine.id}">${machine.id} - ${machine.name}</option>`)
    .join("");
}

function renderMachines() {
  if (!state.machines.length) {
    renderEmptyState(elements.machinesGrid);
    return;
  }

  const baseUrl = window.location.href.split("?")[0];
  elements.machinesGrid.innerHTML = state.machines
    .map((machine) => {
      const qrUrl = `${baseUrl}?machine=${encodeURIComponent(machine.id)}`;
      return `
        <article class="machine-card">
          <div class="topline">
            <h3>${machine.name}</h3>
            <span class="badge ok">${machine.frequency}</span>
          </div>
          <div class="meta">${machine.id} • ${machine.zone}</div>
          <div>QR target:</div>
          <a href="${qrUrl}">${qrUrl}</a>
          <button class="secondary-btn" onclick="openMachineRoute('${machine.id}')">Ouvrir le formulaire</button>
        </article>
      `;
    })
    .join("");
}

function renderHistory() {
  if (!state.inspections.length) {
    renderEmptyState(elements.historyList);
    return;
  }

  elements.historyList.innerHTML = state.inspections
    .map((inspection) => {
      const machine = getMachine(inspection.machineId);
      return `
        <article class="history-card">
          <div class="topline">
            <div>
              <h3>${machine?.name || inspection.machineId}</h3>
              <div class="meta">${inspection.machineId} • ${formatDate(inspection.date)} • ${inspection.engineer}</div>
            </div>
            ${statusBadge(inspection.status)}
          </div>
          <div class="badge-row">
            <span class="badge ${inspection.anomaly === "Oui" ? "critical" : "ok"}">Anomalie: ${inspection.anomaly}</span>
            <span class="badge ${inspection.partNeeded === "Oui" ? "watch" : "ok"}">Piece: ${inspection.partNeeded}</span>
          </div>
          <div>Temperature: ${inspection.temperature || "-"} deg C • Pression: ${inspection.pressure || "-"} bar</div>
          <div>${inspection.comment || "Aucun commentaire."}</div>
          ${inspection.photo ? `<div class="meta">Photo: ${inspection.photo}</div>` : ""}
        </article>
      `;
    })
    .join("");
}

function renderAlerts() {
  const alerts = getAlerts();

  if (!alerts.length) {
    renderEmptyState(elements.alertsList);
    return;
  }

  elements.alertsList.innerHTML = alerts
    .map((inspection) => {
      const machine = getMachine(inspection.machineId);
      return `
        <article class="alert-card">
          <div class="topline">
            <div>
              <h3>${machine?.name || inspection.machineId}</h3>
              <div class="meta">${inspection.machineId} • ${formatDate(inspection.date)}</div>
            </div>
            ${statusBadge(inspection.status)}
          </div>
          <div class="badge-row">
            ${inspection.anomaly === "Oui" ? '<span class="badge critical">Anomalie a traiter</span>' : ""}
            ${inspection.partNeeded === "Oui" ? '<span class="badge watch">Commande de piece requise</span>' : ""}
          </div>
          <div>${inspection.comment || "Aucun commentaire."}</div>
          <div class="meta">Notification cible: superviseur maintenance / Teams / email</div>
        </article>
      `;
    })
    .join("");
}

function renderDashboard() {
  renderPriorityMachines();
  renderScheduledChecks();
  renderLiveAlerts();
}

function renderPriorityMachines() {
  const machineCards = state.machines.map((machine) => {
    const machineInspections = state.inspections.filter((inspection) => inspection.machineId === machine.id);
    const latest = machineInspections[0];
    const hasAlert = machineInspections.some((inspection) => inspection.anomaly === "Oui" || inspection.partNeeded === "Oui");
    const nextCheck = getNextCheckLabel(machine.frequency);

    return {
      machine,
      latest,
      hasAlert,
      nextCheck
    };
  }).sort((left, right) => Number(right.hasAlert) - Number(left.hasAlert));

  elements.priorityMachines.innerHTML = machineCards.map(({ machine, latest, hasAlert, nextCheck }) => `
    <article class="priority-item">
      <div class="topline">
        <h3>${machine.name}</h3>
        <span class="badge ${hasAlert ? "critical" : "ok"}">${hasAlert ? "A suivre" : "Stable"}</span>
      </div>
      <div class="meta">${machine.id} • ${machine.zone}</div>
      <div class="status-row">
        <span class="badge watch">Prochain check: ${nextCheck}</span>
        <span class="badge ok">Frequence: ${machine.frequency}</span>
      </div>
      <div>${latest ? `Dernier controle: ${formatDate(latest.date)} par ${latest.engineer}` : "Aucun controle realise."}</div>
    </article>
  `).join("");
}

function renderScheduledChecks() {
  const items = state.machines.map((machine) => `
    <article class="priority-item">
      <div class="topline">
        <h3>${machine.id}</h3>
        <span class="badge ok">${machine.frequency}</span>
      </div>
      <div>${machine.name}</div>
      <div class="meta">Controle recommande ${getNextCheckLabel(machine.frequency)}</div>
    </article>
  `).join("");

  elements.scheduledChecks.innerHTML = items || elements.emptyStateTemplate.innerHTML;
}

function renderLiveAlerts() {
  const alerts = getAlerts().slice(0, 4);

  if (!alerts.length) {
    renderEmptyState(elements.liveAlerts);
    return;
  }

  elements.liveAlerts.innerHTML = alerts.map((inspection) => `
    <article class="priority-item">
      <div class="topline">
        <h3>${inspection.machineId}</h3>
        ${statusBadge(inspection.status)}
      </div>
      <div>${inspection.comment || "Alerte sans commentaire."}</div>
      <div class="meta">${formatDate(inspection.date)}</div>
    </article>
  `).join("");
}

function updateMetrics() {
  elements.machinesCount.textContent = state.machines.length;
  elements.openAlertsCount.textContent = getAlerts().length;
  elements.inspectionsCount.textContent = state.inspections.filter((inspection) => {
    const now = new Date();
    const date = new Date(inspection.date);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;
}

function prefillFormFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const machineId = params.get("machine");

  if (!machineId) {
    return;
  }

  const exists = state.machines.some((machine) => machine.id === machineId);
  if (exists) {
    elements.inspectionMachine.value = machineId;
    setRoute("form");
  }
}

function getAlerts() {
  return state.inspections.filter((inspection) => inspection.anomaly === "Oui" || inspection.partNeeded === "Oui");
}

function getMachine(machineId) {
  return state.machines.find((machine) => machine.id === machineId);
}

function renderEmptyState(container) {
  container.innerHTML = elements.emptyStateTemplate.innerHTML;
}

function statusBadge(status) {
  const badgeClass = status === "Critique" ? "critical" : status === "Sous surveillance" ? "watch" : "ok";
  return `<span class="badge ${badgeClass}">${status}</span>`;
}

function loadData(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function persistAndRender() {
  saveData(storageKeys.machines, state.machines);
  saveData(storageKeys.inspections, state.inspections);
  renderAll();
}

function formatDate(value) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function setDefaultInspectionDate() {
  if (!elements.inspectionDate.value) {
    elements.inspectionDate.value = toLocalDatetimeValue(new Date());
  }
}

function recentDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return toLocalDatetimeValue(date);
}

function toLocalDatetimeValue(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getNextCheckLabel(frequency) {
  switch (frequency) {
    case "Mensuel":
      return "dans 30 jours";
    case "Trimestriel":
      return "dans 90 jours";
    case "Semestriel":
      return "dans 180 jours";
    case "Annuel":
      return "dans 365 jours";
    default:
      return "bientot";
  }
}

function openMachineRoute(machineId) {
  const url = new URL(window.location.href);
  url.searchParams.set("machine", machineId);
  window.history.replaceState({}, "", url);
  prefillFormFromQuery();
}

window.openMachineRoute = openMachineRoute;
