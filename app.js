/**
 * app.js
 * Centro de Operaciones Táctico - Outbreak Monitor
 * Coordina la lógica de la interfaz estilo Plague Inc. con la base de datos local
 */

// --- SINTETIZADOR DE AUDIO HOLOGRÁFICO (Web Audio API) ---
class SoundSynth {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Asegurar que el contexto se reactive tras suspensión del navegador
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Sonido de clic tecnológico
   */
  playClick() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.07);
    } catch (e) {
      console.warn('Audio fallido:', e);
    }
  }

  /**
   * Alerta de brote infeccioso (Nuevo patógeno)
   */
  playAlert() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      // Oscilador 1 (Alarma baja)
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(220, now);
      osc1.frequency.linearRampToValueAtTime(440, now + 0.15);
      osc1.frequency.linearRampToValueAtTime(330, now + 0.3);
      
      gain1.gain.setValueAtTime(0.08, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start();
      osc1.stop(now + 0.45);

      // Oscilador 2 (Pitonazo de alta tecnología)
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.08);
      osc2.frequency.exponentialRampToValueAtTime(1760, now + 0.25);
      
      gain2.gain.setValueAtTime(0.05, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.4);
    } catch (e) {
      console.warn('Audio fallido:', e);
    }
  }

  /**
   * Alerta de erradicación exitosa (Acción segura)
   */
  playSuccess() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // Nota Do5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // Nota Mi5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // Nota Sol5
      osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.35); // Nota Do6

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(now + 0.45);
    } catch (e) {
      console.warn('Audio fallido:', e);
    }
  }
}

const sound = new SoundSynth();

// --- ESTADOS Y SELECTORES GLOBALES ---
let loadedDiseases = [];
let activeSymptoms = [];
let currentImageTab = 'upload'; // 'upload' o 'url'
let uploadedImageBase64 = null;

// Elementos de la UI
const elements = {
  diseasesGrid: document.getElementById('diseasesGrid'),
  mutateModal: document.getElementById('mutateModal'),
  btnOpenModal: document.getElementById('btnOpenModal'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  btnCancelModal: document.getElementById('btnCancelModal'),
  btnSavePathogen: document.getElementById('btnSavePathogen'),
  pathogenForm: document.getElementById('pathogenForm'),
  
  // Formulario
  pathogenName: document.getElementById('pathogenName'),
  pathogenType: document.getElementById('pathogenType'),
  threatLevel: document.getElementById('threatLevel'),
  severitySlider: document.getElementById('severitySlider'),
  severitySliderValue: document.getElementById('severitySliderValue'),
  symptomInput: document.getElementById('symptomInput'),
  tagInputWrapper: document.getElementById('tagInputWrapper'),
  transmissionText: document.getElementById('transmissionText'),
  
  // Pestañas de Imagen
  tabBtnUpload: document.getElementById('tabBtnUpload'),
  tabBtnUrl: document.getElementById('tabBtnUrl'),
  tabContentUpload: document.getElementById('tabContentUpload'),
  tabContentUrl: document.getElementById('tabContentUrl'),
  dragDropZone: document.getElementById('dragDropZone'),
  fileInput: document.getElementById('fileInput'),
  imageUrlInput: document.getElementById('imageUrlInput'),
  imagePreviewContainer: document.getElementById('imagePreviewContainer'),
  imagePreview: document.getElementById('imagePreview'),
  btnRemovePreview: document.getElementById('btnRemovePreview'),
  
  // Buscador y Ticker
  searchInput: document.getElementById('searchInput'),
  toastContainer: document.getElementById('toastContainer'),
  tickerText: document.getElementById('tickerText'),
  
  // Estadísticas del Panel
  activeCount: document.getElementById('activePatogensCount'),
  avgSeverity: document.getElementById('averageSeverity'),
  mutationRate: document.getElementById('mutationRate')
};

// --- PREPARACIÓN DEL FEED DE NOTICIAS ---
const newsTemplates = [
  "ATENCIÓN: Se reporta resistencia a fármacos de primera línea en la cepa bacteriana de Gonorrea.",
  "ALERTA MUNDIAL: La OMS convoca reunión extraordinaria por brote de Sífilis de alta virulencia.",
  "INFORME CLÍNICO: Infección silenciosa por Clamidia alcanza máximos históricos en población joven.",
  "INVESTIGACIÓN: Nuevas vacunas experimentales para VPH muestran resultados esperanzadores en laboratorios.",
  "MUTACIÓN DETECTADA: Secuenciación del VIH revela una nueva variante de replicación veloz.",
  "CONSEJO DE SALUD: Campaña masiva de educación sexual y distribución de preservativos frena propagación de patógenos.",
  "TECNOLOGÍA MÉDICA: La consola Outbreak Monitor se sincroniza de forma estable con los servidores de infectología local."
];

function initNewsTicker() {
  let index = 0;
  setInterval(() => {
    if (loadedDiseases.length > 0) {
      // Inyectar nombres de patógenos cargados para mayor inmersión
      const randomPathogen = loadedDiseases[Math.floor(Math.random() * loadedDiseases.length)].name;
      const customNews = [
        `ALERTA TÁCTICA: El patógeno ${randomPathogen.toUpperCase()} ha demostrado resistencia adaptativa a los tratamientos estándar.`,
        `ATENCIÓN MÉDICA: Brote secundario del patógeno ${randomPathogen.toUpperCase()} se expande sin control en zonas metropolitanas.`,
        `COMUNICADO DE SEGURIDAD: Médicos aceleran la secuenciación del perfil genómico de ${randomPathogen.toUpperCase()} en busca de curas.`
      ];
      const allNews = [...newsTemplates, ...customNews];
      elements.tickerText.innerText = allNews[Math.floor(Math.random() * allNews.length)];
    } else {
      elements.tickerText.innerText = newsTemplates[index % newsTemplates.length];
      index++;
    }
  }, 10000);
}

// --- NOTIFICACIONES HUD (TOASTS) ---
function showToast(title, desc, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast-hud ${type}`;
  
  // Determinar icono según tipo
  let icon = 'shield-alert';
  if (type === 'success') icon = 'shield-check';
  if (type === 'warning') icon = 'alert-triangle';

  toast.innerHTML = `
    <i data-lucide="${icon}" class="toast-icon"></i>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-desc">${desc}</div>
    </div>
  `;

  elements.toastContainer.appendChild(toast);
  lucide.createIcons();

  // Animación de salida y remoción
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4500);
}

// --- CONEXIÓN E INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Inicializar IndexedDB
    await dbManager.init();
    
    // Configurar listeners de la aplicación
    setupEventListeners();
    
    // Cargar y renderizar datos iniciales
    await loadAndRenderDiseases();
    
    // Iniciar ticker de noticias interactivo
    initNewsTicker();
    
    // Inicializar iconos de Lucide
    lucide.createIcons();
    
    console.log('Aplicación Outbreak Monitor inicializada con éxito.');
  } catch (error) {
    console.error('Fallo en la inicialización:', error);
    showToast('FALLO DEL SISTEMA', 'No se pudo conectar a la base de datos IndexedDB local.', 'error');
  }
});

// --- CARGA Y RENDERIZADO DE PATÓGENOS ---
async function loadAndRenderDiseases() {
  try {
    loadedDiseases = await dbManager.getAllDiseases();
    renderPathogens(loadedDiseases);
    updateStatistics();
  } catch (err) {
    console.error('Error cargando enfermedades:', err);
    showToast('ERROR DE ACCESO', 'No se pudieron recuperar los datos de patógenos.', 'error');
  }
}

/**
 * Renderiza la lista filtrada de patógenos en la cuadrícula
 */
function renderPathogens(list) {
  elements.diseasesGrid.innerHTML = '';

  if (list.length === 0) {
    elements.diseasesGrid.innerHTML = `
      <div class="empty-state">
        <i data-lucide="shield-alert" class="empty-icon"></i>
        <h3 class="empty-title">Ningún Patógeno Secuenciado</h3>
        <p class="empty-desc">No se encontraron patógenos activos que coincidan con los criterios de búsqueda.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  list.forEach(pathogen => {
    const card = document.createElement('div');
    card.className = 'pathogen-card';
    
    // Determinar clase del Threat Badge
    const threatClass = pathogen.threatLevel.toLowerCase();

    // Comprobar si la imagen es un SVG codificado (de semilla) o un link/base64 de usuario
    let isSvg = pathogen.image.trim().startsWith('<svg');
    let imageHtml = '';
    if (isSvg) {
      imageHtml = pathogen.image;
    } else {
      imageHtml = `<img src="${pathogen.image}" alt="${pathogen.name}" onerror="this.src='https://images.unsplash.com/photo-1576086213369-97a306d36557?w=500';">`;
    }

    // Código de patógeno y síntomas
    const code = pathogen.code || `PAT-${pathogen.name.substring(0,3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`;
    const symptomsHtml = pathogen.symptoms.map(s => `<span class="symptom-tag">${s}</span>`).join('');

    card.innerHTML = `
      <div class="pathogen-viewport">
        <span class="pathogen-code">${code}</span>
        <span class="pathogen-threat-badge ${threatClass}">${pathogen.threatLevel}</span>
        ${imageHtml}
      </div>
      
      <div class="pathogen-details">
        <div class="pathogen-meta">
          <span class="pathogen-name">${pathogen.name}</span>
          <span class="pathogen-type">${pathogen.type}</span>
        </div>

        <div class="severity-container">
          <div class="severity-header">
            <span>Gravedad</span>
            <span>${pathogen.severity}%</span>
          </div>
          <div class="severity-bar-bg">
            <div class="severity-bar-fill" style="width: ${pathogen.severity}%"></div>
          </div>
        </div>

        <div class="symptoms-section">
          <span class="symptoms-title">Efectos Clínicos (Síntomas)</span>
          <div class="symptoms-list">
            ${symptomsHtml}
          </div>
        </div>

        <div class="transmission-info">
          <strong>Transmisión:</strong> ${pathogen.transmission}
        </div>
      </div>

      <div class="card-actions">
        <button class="btn-erradicar" onclick="erradicarPatogeno(${pathogen.id}, '${pathogen.name}')">
          <i data-lucide="shield-off"></i>
          Erradicar
        </button>
      </div>
    `;

    elements.diseasesGrid.appendChild(card);
  });

  lucide.createIcons();
}

/**
 * Actualiza los paneles numéricos del encabezado
 */
function updateStatistics() {
  const count = loadedDiseases.length;
  elements.activeCount.innerText = count;

  if (count > 0) {
    const totalSeverity = loadedDiseases.reduce((acc, curr) => acc + curr.severity, 0);
    const avg = Math.round(totalSeverity / count);
    elements.avgSeverity.innerText = `${avg}%`;
  } else {
    elements.avgSeverity.innerText = '0%';
  }

  // Estabilidad Genética ficticia que baja 5% por cada patógeno agregado
  const stability = Math.max(100 - (count * 5), 10);
  elements.mutationRate.innerText = `${stability}%`;
}

// --- CONTEXTO GLOBAL DE LA FUNCIÓN DE ELIMINACIÓN ---
window.erradicarPatogeno = async function(id, name) {
  sound.playClick();
  
  // Alerta militar temática de Plague Inc.
  const confirmText = `⚠️ ADVERTENCIA BIOLÓGICA MÁXIMA ⚠️\n\n¿Está completamente seguro de que desea erradicar el patógeno "${name.toUpperCase()}" del sistema?\nEsta acción eliminará todos los registros genéticos clínicos del almacenamiento local de forma irreversible.`;
  
  if (confirm(confirmText)) {
    try {
      await dbManager.deleteDisease(id);
      sound.playSuccess();
      
      showToast(
        'PATÓGENO ERRADICADO', 
        `El patógeno ${name.toUpperCase()} ha sido erradicado exitosamente del sistema de monitoreo.`, 
        'success'
      );
      
      // Recargar y actualizar
      await loadAndRenderDiseases();
    } catch (error) {
      console.error('Error al erradicar patógeno:', error);
      showToast('FALLO EN LA OPERACIÓN', `No se pudo erradicar a ${name}.`, 'error');
    }
  }
};

// --- CONTROLADORES DE EVENTOS ---
function setupEventListeners() {
  
  // --- BUSCADOR ---
  elements.searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
      renderPathogens(loadedDiseases);
      return;
    }

    const filtered = loadedDiseases.filter(pathogen => {
      const matchName = pathogen.name.toLowerCase().includes(query);
      const matchType = pathogen.type.toLowerCase().includes(query);
      const matchSymptom = pathogen.symptoms.some(sym => sym.toLowerCase().includes(query));
      return matchName || matchType || matchSymptom;
    });

    renderPathogens(filtered);
  });

  // --- MODAL EVENTOS ---
  elements.btnOpenModal.addEventListener('click', () => {
    sound.playClick();
    resetForm();
    elements.mutateModal.classList.add('active');
  });

  const closeModal = () => {
    sound.playClick();
    elements.mutateModal.classList.remove('active');
  };

  elements.btnCloseModal.addEventListener('click', closeModal);
  elements.btnCancelModal.addEventListener('click', closeModal);
  
  // Cerrar haciendo clic fuera del panel modal
  elements.mutateModal.addEventListener('click', (e) => {
    if (e.target === elements.mutateModal) {
      closeModal();
    }
  });

  // --- FORMULARIO: SLIDER DE SEVERIDAD ---
  elements.severitySlider.addEventListener('input', (e) => {
    elements.severitySliderValue.innerText = `${e.target.value}%`;
  });

  // --- FORMULARIO: PESTAÑAS DE IMÁGENES ---
  elements.tabBtnUpload.addEventListener('click', () => {
    sound.playClick();
    setTab('upload');
  });

  elements.tabBtnUrl.addEventListener('click', () => {
    sound.playClick();
    setTab('url');
  });

  // --- FORMULARIO: GESTIÓN DE ETIQUETAS DINÁMICAS (SÍNTOMAS) ---
  elements.symptomInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = elements.symptomInput.value.replace(/,/g, '').trim();
      
      if (val && !activeSymptoms.includes(val)) {
        activeSymptoms.push(val);
        renderSymptomsTags();
        elements.symptomInput.value = '';
      }
    }
  });

  // Agregar síntoma al desenfocar (si hay texto libre)
  elements.symptomInput.addEventListener('blur', () => {
    const val = elements.symptomInput.value.replace(/,/g, '').trim();
    if (val && !activeSymptoms.includes(val)) {
      activeSymptoms.push(val);
      renderSymptomsTags();
      elements.symptomInput.value = '';
    }
  });

  // --- CARGA DE ARCHIVOS LOCAL (DRAG & DROP) ---
  const dragZone = elements.dragDropZone;

  dragZone.addEventListener('click', () => {
    elements.fileInput.click();
  });

  elements.fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      processSelectedImage(file);
    }
  });

  dragZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dragZone.classList.add('dragover');
  });

  ['dragleave', 'dragend'].forEach(event => {
    dragZone.addEventListener(event, () => {
      dragZone.classList.remove('dragover');
    });
  });

  dragZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dragZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) {
      processSelectedImage(file);
    }
  });

  // Monitorear cambios en input URL de imagen
  elements.imageUrlInput.addEventListener('change', () => {
    const url = elements.imageUrlInput.value.trim();
    if (url && currentImageTab === 'url') {
      elements.imagePreview.src = url;
      elements.imagePreviewContainer.classList.add('active');
    }
  });

  // Quitar previsualización de imagen
  elements.btnRemovePreview.addEventListener('click', () => {
    sound.playClick();
    uploadedImageBase64 = null;
    elements.fileInput.value = '';
    elements.imageUrlInput.value = '';
    elements.imagePreview.src = '';
    elements.imagePreviewContainer.classList.remove('active');
  });

  // --- ACCIÓN DE GUARDADO: SECUENCIACIÓN DE PATÓGENO ---
  elements.btnSavePathogen.addEventListener('click', async () => {
    sound.playClick();

    // Recoger valores
    const name = elements.pathogenName.value.trim();
    const type = elements.pathogenType.value;
    const threatLevel = elements.threatLevel.value;
    const severity = parseInt(elements.severitySlider.value);
    const transmission = elements.transmissionText.value.trim();

    // Validaciones básicas
    if (!name) {
      showToast('CAMPO REQUERIDO', 'Debe especificar el nombre del patógeno.', 'warning');
      elements.pathogenName.focus();
      return;
    }

    if (!transmission) {
      showToast('CAMPO REQUERIDO', 'Debe describir el mecanismo de transmisión.', 'warning');
      elements.transmissionText.focus();
      return;
    }

    // Agregar síntoma restante que esté escrito en el input si hay
    const remainingSymptom = elements.symptomInput.value.replace(/,/g, '').trim();
    if (remainingSymptom && !activeSymptoms.includes(remainingSymptom)) {
      activeSymptoms.push(remainingSymptom);
      elements.symptomInput.value = '';
    }

    if (activeSymptoms.length === 0) {
      showToast('CAMPOS REQUERIDOS', 'Debe ingresar al menos un efecto clínico (síntoma).', 'warning');
      elements.symptomInput.focus();
      return;
    }

    // Determinar la imagen a usar
    let imageSource = '';
    if (currentImageTab === 'upload' && uploadedImageBase64) {
      imageSource = uploadedImageBase64;
    } else if (currentImageTab === 'url' && elements.imageUrlInput.value.trim()) {
      imageSource = elements.imageUrlInput.value.trim();
    } else {
      // Si no provee imagen, inyectar un SVG temático autogenerado con el color apropiado
      let colorClass = 'red';
      if (type === 'Virus') colorClass = 'red-intense';
      if (type === 'Hongo') colorClass = 'purple';
      if (type === 'Parásito') colorClass = 'yellow';
      if (type === 'Bacteria') colorClass = 'green';
      
      imageSource = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="pathogen-svg ${colorClass}">
        <defs>
          <radialGradient id="grad-dynamic" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ff3860" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#06090d" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="none"/>
        <circle cx="100%" cy="100%" r="80" fill="url(#grad-dynamic)" />
        <line x1="20" y1="100" x2="180" y2="100" stroke="currentColor" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
        <line x1="100" y1="20" x2="100" y2="180" stroke="currentColor" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
        <!-- Elemento central mutado -->
        <g transform="translate(100,100)" class="pulse-scale">
          <circle cx="0" cy="0" r="30" fill="currentColor" fill-opacity="0.6" stroke="#fff" stroke-width="1"/>
          <path d="M-15,-15 Q0,-30 15,-15 T15,15 T-15,15 Z" fill="currentColor" class="rotate-element"/>
        </g>
        <circle cx="60" cy="60" r="4" fill="currentColor" class="glow-dot"/>
        <circle cx="140" cy="140" r="3.5" fill="currentColor" class="glow-dot"/>
      </svg>`;
    }

    // Generar un código único militar de patógeno
    const prefix = name.substring(0, 3).toUpperCase();
    const typeSuf = type.substring(0, 2).toUpperCase();
    const uniqueNum = Math.floor(10 + Math.random() * 90);
    const code = `${prefix}-${typeSuf}-${uniqueNum}`;

    const newPathogen = {
      name,
      type,
      threatLevel,
      severity,
      symptoms: [...activeSymptoms],
      transmission,
      image: imageSource,
      code
    };

    try {
      await dbManager.addDisease(newPathogen);
      
      sound.playAlert();
      showToast(
        '⚠️ ¡MUTACIÓN DETECTADA! ⚠️', 
        `El nuevo patógeno ${name.toUpperCase()} ha sido secuenciado con éxito. Nivel de peligro: ${threatLevel.toUpperCase()}.`, 
        'error'
      );

      // Cerrar modal y refrescar la lista
      elements.mutateModal.classList.remove('active');
      await loadAndRenderDiseases();
      
    } catch (error) {
      console.error('Error guardando patógeno:', error);
      showToast('ERROR DE SECUENCIACIÓN', 'No se pudo registrar la mutación en la base de datos.', 'error');
    }
  });
}

// --- PROCESAMIENTO DE IMAGEN LOCAL A BASE64 ---
function processSelectedImage(file) {
  if (!file.type.startsWith('image/')) {
    showToast('FORMATO INVÁLIDO', 'El archivo seleccionado debe ser una imagen.', 'warning');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    uploadedImageBase64 = e.target.result;
    elements.imagePreview.src = uploadedImageBase64;
    elements.imagePreviewContainer.classList.add('active');
  };
  reader.readAsDataURL(file);
}

// --- CONMUTADOR DE TABS DE IMAGEN ---
function setTab(tab) {
  currentImageTab = tab;
  if (tab === 'upload') {
    elements.tabBtnUpload.classList.add('active');
    elements.tabBtnUrl.classList.remove('active');
    elements.tabContentUpload.classList.add('active');
    elements.tabContentUrl.classList.remove('active');
  } else {
    elements.tabBtnUpload.classList.remove('active');
    elements.tabBtnUrl.classList.add('active');
    elements.tabContentUpload.classList.remove('active');
    elements.tabContentUrl.classList.add('active');
  }
}

// --- MANEJO DE ETIQUETAS DE SÍNTOMAS ---
function renderSymptomsTags() {
  // Remover todas las etiquetas previas antes del input
  const tags = elements.tagInputWrapper.querySelectorAll('.tag-pill');
  tags.forEach(t => t.remove());

  // Insertar las nuevas etiquetas al principio del wrapper
  activeSymptoms.forEach((symptom, idx) => {
    const pill = document.createElement('div');
    pill.className = 'tag-pill';
    pill.innerHTML = `
      <span>${symptom}</span>
      <button type="button" onclick="removeSymptomTag(${idx})">&times;</button>
    `;
    elements.tagInputWrapper.insertBefore(pill, elements.symptomInput);
  });
}

window.removeSymptomTag = function(idx) {
  sound.playClick();
  activeSymptoms.splice(idx, 1);
  renderSymptomsTags();
};

// --- RESETEAR EL FORMULARIO ---
function resetForm() {
  elements.pathogenForm.reset();
  activeSymptoms = [];
  uploadedImageBase64 = null;
  
  // Limpiar etiquetas
  renderSymptomsTags();
  
  // Resetear slider
  elements.severitySlider.value = 50;
  elements.severitySliderValue.innerText = '50%';
  
  // Ocultar previsualización
  elements.imagePreview.src = '';
  elements.imagePreviewContainer.classList.remove('active');
  
  // Resetear a pestaña por defecto
  setTab('upload');
}
