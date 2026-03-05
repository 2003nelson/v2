const USERS = {
    'nelson': { pass: '123', role: 'ADMIN', name: 'Nelson Contreras', initials: 'N' },
    'maestro1': { pass: '123', role: 'DOCENTE', name: 'Hugo Méndez', initials: 'H' }
};

let currentUser = null;
let chartInstance = null;

// Estados de filtro
let currentGroupFilter = 'Institución Completa';
let currentWeekFilter = 'Semestre Completo';

window.onload = () => {
    populateFilterGrid();
    populateDateGrid(); // Generar las 16 semanas
    document.addEventListener('click', closeFlyoutsOnClickOutside);
};

function handleLogin() {
    const u = document.getElementById('user-input').value;
    const p = document.getElementById('pass-input').value;

    if (USERS[u] && USERS[u].pass === p) {
        currentUser = USERS[u];
        initSystem();
    } else {
        alert("Usuario o contraseña incorrectos. Intente 'nelson' / '123'");
    }
}

function initSystem() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('sidebar').classList.remove('hidden');
    document.getElementById('sidebar').classList.add('flex');
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('main-content').classList.add('flex');
    
    document.getElementById('user-name-display').innerText = currentUser.name;
    document.getElementById('user-role-badge').innerText = currentUser.role === 'ADMIN' ? 'Administrador' : 'Docente';
    document.getElementById('user-initials').innerText = currentUser.initials;

    if (currentUser.role === 'DOCENTE') {
        document.querySelectorAll('.admin-only').forEach(el => el.classList.add('hidden-role'));
        switchTab('calificaciones');
    } else {
        document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden-role'));
        switchTab('inicio');
    }
}

function logout() { location.reload(); }

function switchTab(tabId) {
    document.querySelectorAll('.view-section').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById(`view-${tabId}`);
    if(target) target.classList.remove('hidden');

    document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
    const activeBtn = document.getElementById(`btn-${tabId}`);
    if(activeBtn) activeBtn.classList.add('active');

    const titles = { 
        'inicio': 'Centro Estadístico', 'docentes': 'Gestión Académica',
        'asignacion': 'Gestión de Cargas Académicas', 'calificaciones': 'Explorador de Notas',
        'asistencia': 'Control de Asistencia', 'sistema': 'Administración del Sistema'
    };
    document.getElementById('header-title').innerText = titles[tabId] || 'EduControl';

    if(tabId === 'inicio') setTimeout(renderChart, 50);
}

// LÓGICA DE FLYOUTS (Menús Desplegables)
function toggleNotifications(event) {
    event.stopPropagation();
    const flyout = document.getElementById('notification-flyout');
    const dot = document.querySelector('.alert-dot');
    const isHidden = flyout.classList.contains('hidden');
    closeAllFlyouts();
    if (isHidden) {
        flyout.classList.remove('hidden');
        if(dot) dot.style.display = 'none';
    }
}

function toggleFilterMenu(event) {
    event.stopPropagation();
    const flyout = document.getElementById('filter-options');
    const isHidden = flyout.classList.contains('hidden');
    closeAllFlyouts();
    if (isHidden) flyout.classList.remove('hidden');
}

function toggleDateMenu(event) {
    event.stopPropagation();
    const flyout = document.getElementById('date-filter-options');
    const isHidden = flyout.classList.contains('hidden');
    closeAllFlyouts();
    if (isHidden) flyout.classList.remove('hidden');
}

function closeAllFlyouts() {
    document.getElementById('notification-flyout').classList.add('hidden');
    document.getElementById('filter-options').classList.add('hidden');
    document.getElementById('date-filter-options').classList.add('hidden');
}

function closeFlyoutsOnClickOutside(event) {
    if (!event.target.closest('.notification-btn') && 
        !event.target.closest('.filter-btn') && 
        !event.target.closest('.date-filter-btn') && 
        !event.target.closest('.win-flyout')) {
        closeAllFlyouts();
    }
}

// GENERAR TABLA DE GRUPOS (Abajo a la derecha)
function populateFilterGrid() {
    const container = document.getElementById('filter-grid-container');
    if(!container) return;
    container.innerHTML = ''; 
    
    const semesters = [1, 3, 5]; 
    semesters.forEach(s => {
        let semesterHtml = `<div class="space-y-1.5"><p class="text-[10px] font-black text-blue-500 uppercase tracking-widest pb-1 border-b border-gray-100 mb-2">${s}º Semestre</p>`;
        for(let g = 1; g <= 8; g++) {
            const groupName = `${s}0${g}`;
            semesterHtml += `<button onclick="selectFilterGroup('${groupName}')" class="w-full text-left px-3 py-1.5 bg-gray-50 hover:bg-blue-50 border border-transparent hover:border-blue-200 rounded-md text-[11px] font-semibold text-gray-700 hover:text-blue-700 transition-all">Grupo ${groupName}</button>`;
        }
        semesterHtml += `</div>`;
        container.insertAdjacentHTML('beforeend', semesterHtml);
    });
}

// GENERAR CUADRICULA DE 16 SEMANAS (Arriba a la derecha)
function populateDateGrid() {
    const container = document.getElementById('date-grid-container');
    if(!container) return;
    container.innerHTML = '';
    
    for(let w = 1; w <= 16; w++) {
        container.insertAdjacentHTML('beforeend', `
            <button onclick="selectFilterWeek(${w})" class="w-full text-center py-2 bg-gray-50 hover:bg-blue-50 border border-transparent hover:border-blue-200 rounded-md text-[11px] font-bold text-gray-700 hover:text-blue-700 transition-all">
                Sem ${w}
            </button>
        `);
    }
}

// ACTUALIZACIÓN DE ESTADOS
function selectFilterGroup(groupName) {
    currentGroupFilter = groupName === 'Institución Completa' ? groupName : `Grupo: ${groupName}`;
    updateChartSubtitle();
    renderChart();
    closeAllFlyouts();
}

function selectFilterWeek(weekNumber) {
    currentWeekFilter = weekNumber === 'Semestre Completo' ? weekNumber : `Semana ${weekNumber}`;
    updateChartSubtitle();
    renderChart();
    closeAllFlyouts();
}

function updateChartSubtitle() {
    const subtitle = document.getElementById('chart-subtitle');
    if(subtitle) subtitle.innerText = `${currentGroupFilter} • ${currentWeekFilter}`;
    
    const statValue = document.getElementById('main-stat-value');
    if (statValue) statValue.innerText = (Math.random() * (98.9 - 85.0) + 85.0).toFixed(1) + '%';
}

// RENDERIZADO DE GRÁFICA
function renderChart() {
    const canvas = document.getElementById('attendanceChart');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    
    if(chartInstance) chartInstance.destroy();

    let dataPoints = [90, 95, 92, 88, 94]; 
    if(currentGroupFilter !== 'Institución Completa' || currentWeekFilter !== 'Semestre Completo') {
        dataPoints = dataPoints.map(p => p + (Math.random() > 0.5 ? 2 : -3));
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(0, 103, 192, 0.15)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Lun', 'Mar', 'Mie', 'Jue', 'Vie'],
            datasets: [{
                data: dataPoints,
                borderColor: '#0067c0',
                backgroundColor: gradient,
                borderWidth: 3,
                tension: 0.45, 
                fill: true,
                pointRadius: 4,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#0067c0',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    min: 80, max: 100,
                    grid: { color: '#f5f5f5' },
                    ticks: { font: { size: 10, weight: '600' }, color: '#aaa', callback: (v) => v + '%' }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 10, weight: '600' }, color: '#aaa' }
                }
            }
        }
    });
}

// ==========================================
// LÓGICA DE LA VISTA "ASIGNACIÓN" (3 Niveles)
// ==========================================

// --- DATOS MOCK ---
const DOCENTES_DISPONIBLES = [
    "Sin Asignar",
    "Dr. Hugo Méndez", "Mtra. Elena Gil", "Mtro. Ricardo Sosa", 
    "Ing. Carlos Ruiz", "Lic. Ana Torres", "Biól. Luis Vargas", 
    "Mtra. Sofía Castro", "Ing. Roberto Díaz"
];

// Las nuevas materias exactas
const MATERIAS_MOCK = [
    "Matemáticas", "Español", "Biología", "Química", 
    "Física", "Geografía", "Artes"
];

let currentSem = null;
let currentGroup = null;

// Extender la función switchTab existente
const originalSwitchTab = switchTab;
switchTab = function(tabId) {
    originalSwitchTab(tabId);
    if(tabId === 'asignacion') {
        renderAsignacionNivel1();
    }
};

// --- NIVEL 1: MOSTRAR SEMESTRES ---
function renderAsignacionNivel1() {
    document.getElementById('asignacion-nivel-1').classList.remove('hidden');
    document.getElementById('asignacion-nivel-2').classList.add('hidden');
    document.getElementById('asignacion-nivel-3').classList.add('hidden');
    
    document.getElementById('bc-sep-1').classList.add('hidden');
    document.getElementById('bc-sem').classList.add('hidden');
    document.getElementById('bc-sep-2').classList.add('hidden');
    document.getElementById('bc-grp').classList.add('hidden');

    const container = document.getElementById('asignacion-nivel-1');
    container.innerHTML = '';
    container.classList.add('fade-in-up');

    const semestres = [
        { num: 1, color: 'text-blue-600', bg: 'bg-blue-50', alu: 320, prom: '8.4', asis: '92%' },
        { num: 3, color: 'text-purple-600', bg: 'bg-purple-50', alu: 280, prom: '8.6', asis: '94%' },
        { num: 5, color: 'text-emerald-600', bg: 'bg-emerald-50', alu: 240, prom: '8.8', asis: '96%' }
    ];

    semestres.forEach(s => {
        container.innerHTML += `
            <div onclick="renderAsignacionNivel2(${s.num})" class="win-card semester-card cursor-pointer bg-white rounded-2xl p-8 flex flex-col items-center text-center relative overflow-hidden">
                <div class="absolute -top-10 -right-10 w-32 h-32 bg-gray-50 rounded-full opacity-50"></div>
                
                <div class="icon-container w-20 h-20 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                    <span class="text-4xl font-black">${s.num}º</span>
                </div>
                
                <h3 class="text-2xl font-black text-gray-800 mb-1">Semestre</h3>
                <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-8">Ciclo Vigente</p>
                
                <div class="w-full grid grid-cols-3 gap-2 border-t border-gray-100 pt-6">
                    <div><p class="text-[9px] text-gray-400 font-bold uppercase mb-1">Alumnos</p><p class="text-lg font-black text-gray-800">${s.alu}</p></div>
                    <div class="border-l border-r border-gray-100"><p class="text-[9px] text-gray-400 font-bold uppercase mb-1">Promedio</p><p class="text-lg font-black text-gray-800">${s.prom}</p></div>
                    <div><p class="text-[9px] text-gray-400 font-bold uppercase mb-1">Asistencia</p><p class="text-lg font-black text-gray-800">${s.asis}</p></div>
                </div>
            </div>
        `;
    });
}

// --- NIVEL 2: MOSTRAR GRUPOS ---
function renderAsignacionNivel2(sem) {
    currentSem = sem;

    document.getElementById('asignacion-nivel-1').classList.add('hidden');
    document.getElementById('asignacion-nivel-2').classList.remove('hidden');
    document.getElementById('asignacion-nivel-3').classList.add('hidden');
    
    document.getElementById('bc-sep-1').classList.remove('hidden');
    const bcSem = document.getElementById('bc-sem');
    bcSem.classList.remove('hidden');
    bcSem.innerText = `${sem}º Semestre`;
    document.getElementById('bc-sep-2').classList.add('hidden');
    document.getElementById('bc-grp').classList.add('hidden');

    const container = document.getElementById('asignacion-nivel-2');
    container.innerHTML = '';
    container.classList.remove('fade-in-up');
    void container.offsetWidth;
    container.classList.add('fade-in-up');

    for(let g = 1; g <= 8; g++) {
        const groupName = `${sem}0${g}`;
        container.innerHTML += `
            <div onclick="renderAsignacionNivel3('${groupName}')" class="win-card group-card cursor-pointer p-6 flex items-center space-x-4">
                <div class="w-12 h-12 bg-gray-100 text-gray-500 rounded-xl flex items-center justify-center font-black text-lg">
                    ${groupName}
                </div>
                <div>
                    <h4 class="text-sm font-black text-gray-800">Grupo ${groupName}</h4>
                    <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Asignar Materias</p>
                </div>
            </div>
        `;
    }
}

// --- NIVEL 3: MOSTRAR MATERIAS Y DOCENTES ---
function renderAsignacionNivel3(group) {
    currentGroup = group;

    document.getElementById('asignacion-nivel-2').classList.add('hidden');
    document.getElementById('asignacion-nivel-3').classList.remove('hidden');
    
    document.getElementById('bc-sep-2').classList.remove('hidden');
    const bcGrp = document.getElementById('bc-grp');
    bcGrp.classList.remove('hidden');
    bcGrp.innerText = `Grupo ${group}`;

    document.getElementById('group-title').innerText = `Grupo ${group}`;

    const container = document.getElementById('subjects-list');
    container.innerHTML = '';
    
    let optionsHtml = '';
    DOCENTES_DISPONIBLES.forEach(doc => {
        optionsHtml += `<option value="${doc}">${doc}</option>`;
    });

    MATERIAS_MOCK.forEach((materia, index) => {
        // Estilo de tarjeta para cada materia y select
        container.innerHTML += `
            <div class="flex items-center justify-between p-5 hover:bg-gray-50/80 transition-colors border-b border-gray-100 last:border-0">
                <div class="flex items-center space-x-4">
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm shadow-sm">${index + 1}</div>
                    <div>
                        <h4 class="text-sm font-extrabold text-gray-800">${materia}</h4>
                        <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Materia Curricular</p>
                    </div>
                </div>
                <div class="relative w-72">
                    <select class="w-full pl-4 pr-10 py-3 text-sm font-semibold text-gray-700 bg-white border border-gray-200 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl appearance-none cursor-pointer transition-all shadow-sm outline-none">
                        ${optionsHtml}
                    </select>
                    <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>
            </div>
        `;
    });
}

// --- GUARDAR Y MOSTRAR TOAST CON ANIMACIÓN ---
function saveAsignacion() {
    const btn = document.getElementById('btn-save-asignacion');
    const normalIcon = document.getElementById('save-icon-normal');
    const successIcon = document.getElementById('save-icon-success');
    const btnText = document.getElementById('save-btn-text');
    const toast = document.getElementById('system-toast');
    const msg = document.getElementById('toast-message');
    
    if (!btn || !toast) return;

    // Cambiar a estado de éxito (verde y con palomita)
    btn.classList.remove('bg-blue-600', 'hover:bg-blue-700');
    btn.classList.add('bg-green-500', 'hover:bg-green-600', 'scale-105');
    normalIcon.classList.add('hidden');
    successIcon.classList.remove('hidden');
    btnText.innerText = '¡Guardado!';
    
    // Mostrar Toast
    msg.innerText = `Carga académica del Grupo ${currentGroup} guardada correctamente.`;
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    
    // Regresar al estado natural después de 2.5 segundos
    setTimeout(() => {
        btn.classList.add('bg-blue-600', 'hover:bg-blue-700');
        btn.classList.remove('bg-green-500', 'hover:bg-green-600', 'scale-105');
        normalIcon.classList.remove('hidden');
        successIcon.classList.add('hidden');
        btnText.innerText = 'Guardar Cambios';

        toast.classList.add('hidden');
        toast.classList.remove('flex');
        
        // Volver a la vista de los grupos
        renderAsignacionNivel2(currentSem);
    }, 2500);
}