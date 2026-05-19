// ===== State =====
let tareas = [
    { id: '1', texto: 'Estudiar para el examen de Scrum', completada: false, fecha: Date.now() - 3600000, prioridad: 'alta' },
    { id: '2', texto: 'Revisar correos pendientes', completada: true, fecha: Date.now() - 7200000, prioridad: 'media' },
    { id: '3', texto: 'Preparar presentación del proyecto', completada: false, fecha: Date.now() - 1800000, prioridad: 'alta' },
    { id: '4', texto: 'Organizar escritorio de trabajo', completada: false, fecha: Date.now() - 900000, prioridad: 'baja' },
];

let prioridadSeleccionada = 'media';
let filtroActual = 'todas';
let busquedaActual = '';

// ===== DOM References =====
const tareaInput = document.getElementById('tarea-input');
const listaTareas = document.getElementById('lista-tareas');
const searchInput = document.getElementById('search-input');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const statTotal = document.getElementById('stat-total');
const statPending = document.getElementById('stat-pending');
const statDone = document.getElementById('stat-done');
const emptyState = document.getElementById('empty-state');
const emptyTitle = document.getElementById('empty-title');
const emptySubtitle = document.getElementById('empty-subtitle');
const clearSection = document.getElementById('clear-section');
const clearInfo = document.getElementById('clear-info');
const taskCount = document.getElementById('task-count');

// ===== Priority Selection =====
function seleccionarPrioridad(prioridad) {
    prioridadSeleccionada = prioridad;
    document.querySelectorAll('.priority-btn').forEach(function(btn) {
        btn.classList.toggle('active', btn.dataset.priority === prioridad);
    });
}

// ===== Filter =====
function filtrarTareas(filtro) {
    filtroActual = filtro;
    document.querySelectorAll('.filter-tab').forEach(function(tab) {
        tab.classList.toggle('active', tab.dataset.filter === filtro);
    });
    renderizar();
}

// ===== Search =====
function buscarTareas() {
    busquedaActual = searchInput.value.trim().toLowerCase();
    renderizar();
}

// ===== Add Task =====
function agregarTarea() {
    var texto = tareaInput.value.trim();
    if (!texto) {
        mostrarToast('Escribe una tarea antes de agregarla', 'error');
        tareaInput.focus();
        return;
    }

    var nuevaTarea = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        texto: texto,
        completada: false,
        fecha: Date.now(),
        prioridad: prioridadSeleccionada
    };

    tareas.unshift(nuevaTarea);
    tareaInput.value = '';
    mostrarToast('Tarea agregada: ' + texto, 'success');
    tareaInput.focus();
    renderizar();
}

// ===== Toggle Complete =====
function toggleTarea(id) {
    var tarea = tareas.find(function(t) { return t.id === id; });
    if (tarea) {
        tarea.completada = !tarea.completada;
        renderizar();
    }
}

// ===== Delete Task =====
function eliminarTarea(id) {
    var tarea = tareas.find(function(t) { return t.id === id; });
    var li = document.querySelector('[data-id="' + id + '"]');

    if (li) {
        li.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(function() {
            tareas = tareas.filter(function(t) { return t.id !== id; });
            if (tarea) mostrarToast('Tarea eliminada: ' + tarea.texto, 'info');
            renderizar();
        }, 280);
    } else {
        tareas = tareas.filter(function(t) { return t.id !== id; });
        renderizar();
    }
}

// ===== Clear Completed =====
function limpiarCompletadas() {
    var count = tareas.filter(function(t) { return t.completada; }).length;
    if (count === 0) return;
    tareas = tareas.filter(function(t) { return !t.completada; });
    mostrarToast(count + ' tarea' + (count > 1 ? 's' : '') + ' completada' + (count > 1 ? 's' : '') + ' eliminada' + (count > 1 ? 's' : ''), 'success');
    renderizar();
}

// ===== Format Time =====
function formatTime(timestamp) {
    var diff = Date.now() - timestamp;
    var mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Ahora';
    if (mins < 60) return 'Hace ' + mins + ' min';
    var hours = Math.floor(mins / 60);
    if (hours < 24) return 'Hace ' + hours + 'h';
    return 'Hace ' + Math.floor(hours / 24) + 'd';
}

// ===== Render =====
function renderizar() {
    // Filter tasks
    var tareasFiltradas = tareas.filter(function(t) {
        if (filtroActual === 'pendientes') return !t.completada;
        if (filtroActual === 'completadas') return t.completada;
        return true;
    });

    // Search filter
    if (busquedaActual) {
        tareasFiltradas = tareasFiltradas.filter(function(t) {
            return t.texto.toLowerCase().includes(busquedaActual);
        });
    }

    // Update stats
    var total = tareas.length;
    var completadas = tareas.filter(function(t) { return t.completada; }).length;
    var porcentaje = total === 0 ? 0 : Math.round((completadas / total) * 100);

    statTotal.textContent = total;
    statPending.textContent = total - completadas;
    statDone.textContent = completadas;
    progressBar.value = porcentaje;
    progressText.textContent = porcentaje + '%';

    // Task count
    taskCount.textContent = tareasFiltradas.length + ' tarea' + (tareasFiltradas.length !== 1 ? 's' : '');

    // Clear section
    if (completadas > 0) {
        clearSection.style.display = 'flex';
        clearInfo.textContent = completadas + ' tarea' + (completadas > 1 ? 's' : '') + ' completada' + (completadas > 1 ? 's' : '');
    } else {
        clearSection.style.display = 'none';
    }

    // Empty state
    if (tareasFiltradas.length === 0) {
        listaTareas.innerHTML = '';
        emptyState.style.display = 'block';
        if (busquedaActual) {
            emptyTitle.textContent = 'No se encontraron tareas';
            emptySubtitle.textContent = 'Intenta con otro término de búsqueda';
        } else if (filtroActual === 'completadas') {
            emptyTitle.textContent = 'No hay tareas completadas';
            emptySubtitle.textContent = 'Marca tareas como completadas';
        } else if (filtroActual === 'pendientes') {
            emptyTitle.textContent = '¡Todas las tareas están completadas!';
            emptySubtitle.textContent = 'Buen trabajo';
        } else {
            emptyTitle.textContent = 'Agrega tu primera tarea';
            emptySubtitle.textContent = 'Empieza escribiendo arriba';
        }
        return;
    }

    emptyState.style.display = 'none';

    // Render list — using <span>, <article>, <small>, <button> (no <div>)
    listaTareas.innerHTML = tareasFiltradas.map(function(tarea) {
        return '<li class="' + (tarea.completada ? 'completed' : '') + '" data-id="' + tarea.id + '">' +
            '<button class="task-checkbox ' + (tarea.completada ? 'checked' : '') + '" onclick="toggleTarea(\'' + tarea.id + '\')" aria-label="Marcar tarea">' +
                '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' +
            '</button>' +
            '<article class="task-content">' +
                '<span class="task-text">' + escapeHtml(tarea.texto) + '</span>' +
                '<small class="task-meta">' +
                    '<span class="task-time">' +
                        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
                        formatTime(tarea.fecha) +
                    '</span>' +
                    '<span class="priority-badge ' + tarea.prioridad + '">' +
                        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>' +
                        tarea.prioridad.charAt(0).toUpperCase() + tarea.prioridad.slice(1) +
                    '</span>' +
                '</small>' +
            '</article>' +
            '<button class="btn-delete" onclick="eliminarTarea(\'' + tarea.id + '\')" title="Eliminar tarea">' +
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
            '</button>' +
        '</li>';
    }).join('');
}

// ===== Escape HTML =====
function escapeHtml(text) {
    var span = document.createElement('span');
    span.textContent = text;
    return span.innerHTML;
}

// ===== Toast =====
function mostrarToast(mensaje, tipo) {
    var container = document.getElementById('toast-container');
    var toast = document.createElement('span');
    toast.className = 'toast ' + tipo;
    toast.textContent = mensaje;
    container.appendChild(toast);

    setTimeout(function() {
        if (toast.parentNode) toast.remove();
    }, 3000);
}

// ===== Keyboard shortcut =====
tareaInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') agregarTarea();
});

// ===== Initial render =====
renderizar();
