/**
 * db.js
 * Motor de Base de Datos Local - IndexedDB
 * Gestiona el almacenamiento persistente de patógenos estilo "Plague Inc."
 */

class PlagueIncDB {
  constructor() {
    this.dbName = 'PlagueInc_Diseases_DB';
    this.dbVersion = 1;
    this.db = null;
  }

  /**
   * Inicializa la base de datos IndexedDB
   */
  init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = (event) => {
        console.error('Error abriendo la base de datos:', event.target.error);
        reject(event.target.error);
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        console.log('Base de datos conectada exitosamente.');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('diseases')) {
          const store = db.createObjectStore('diseases', { keyPath: 'id', autoIncrement: true });
          store.createIndex('name', 'name', { unique: true });
          
          // Sembrar datos por defecto
          this.seedInitialData(store);
        }
      };
    });
  }

  /**
   * Pre-siembra datos iniciales con ilustraciones vectoriales personalizadas y datos médicos temáticos
   */
  seedInitialData(store) {
    const initialDiseases = [
      {
        name: 'Sífilis',
        type: 'Bacteria (Treponema pallidum)',
        severity: 65,
        transmission: 'Contacto directo con chancros (vaginal, anal u oral). Transmisión congénita.',
        symptoms: [
          'Chancro indoloro (fase primaria)',
          'Erupciones en palmas y plantas (fase secundaria)',
          'Fiebre y ganglios linfáticos inflamados',
          'Úlceras mucosas y fatiga muscular',
          'Daño neurológico y cardiovascular severo (fase terciaria)'
        ],
        image: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="pathogen-svg red">
          <defs>
            <radialGradient id="grad-sifilis" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ff3860" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="#06090d" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="none"/>
          <circle cx="100%" cy="100%" r="80" fill="url(#grad-sifilis)" />
          <!-- Cuadrícula tecnológica de fondo -->
          <line x1="20" y1="100" x2="180" y2="100" stroke="#ff3860" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <line x1="100" y1="20" x2="100" y2="180" stroke="#ff3860" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <circle cx="100" cy="100" r="40" stroke="#ff3860" stroke-width="0.5" stroke-dasharray="2,2" stroke-opacity="0.2" fill="none"/>
          <!-- Espiroqueta bacteriana estilizada -->
          <path d="M 40,90 Q 60,60 80,90 T 120,90 T 160,90" fill="none" stroke="#ff3860" stroke-width="4" stroke-linecap="round" class="pulse-path"/>
          <path d="M 45,110 Q 65,80 85,110 T 125,110 T 165,110" fill="none" stroke="#ff3860" stroke-width="2" stroke-opacity="0.7" stroke-linecap="round" class="pulse-path-delayed"/>
          <!-- Puntos de infección -->
          <circle cx="50" cy="75" r="4" fill="#ff3860" class="glow-dot"/>
          <circle cx="100" cy="90" r="3" fill="#ff3860" class="glow-dot"/>
          <circle cx="140" cy="105" r="4" fill="#ff3860" class="glow-dot"/>
          <circle cx="85" cy="120" r="2.5" fill="#ff3860" class="glow-dot"/>
        </svg>`,
        threatLevel: 'Alto',
        code: 'SPH-TP-01'
      },
      {
        name: 'Gonorrea',
        type: 'Bacteria (Neisseria gonorrhoeae)',
        severity: 50,
        transmission: 'Contacto sexual anal, vaginal u oral sin protección higiénica.',
        symptoms: [
          'Dolor intenso o ardor al miccionar',
          'Secreción uretral purulenta (amarilla/verdosa)',
          'Inflamación testicular o prostática',
          'Dolor pélvico y sangrado intermenstrual',
          'Infecciones articulares o conjuntivitis si se disemina'
        ],
        image: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="pathogen-svg yellow">
          <defs>
            <radialGradient id="grad-gonorrea" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="#06090d" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="none"/>
          <circle cx="100%" cy="100%" r="80" fill="url(#grad-gonorrea)" />
          <!-- Grid -->
          <line x1="20" y1="100" x2="180" y2="100" stroke="#f59e0b" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <line x1="100" y1="20" x2="100" y2="180" stroke="#f59e0b" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <!-- Diplococos (bacteria en parejas) -->
          <g transform="translate(100,100)" class="rotate-element">
            <!-- Coccus 1 -->
            <path d="M-25,-10 C-10,-25 15,-20 15,0 C15,20 -10,25 -25,10 C-35,0 -35,-5 -25,-10 Z" fill="#f59e0b" fill-opacity="0.8" stroke="#ffb020" stroke-width="2" class="pulse-scale"/>
            <!-- Coccus 2 -->
            <path d="M25,10 C10,25 -15,20 -15,0 C-15,-20 10,-25 25,-10 C35,-0 35,5 25,10 Z" fill="#f59e0b" fill-opacity="0.8" stroke="#ffb020" stroke-width="2" class="pulse-scale-delayed"/>
            <!-- Pili / Filamentos de anclaje -->
            <line x1="-30" y1="-15" x2="-45" y2="-25" stroke="#f59e0b" stroke-width="1" stroke-linecap="round"/>
            <line x1="-35" y1="5" x2="-55" y2="8" stroke="#f59e0b" stroke-width="1" stroke-linecap="round"/>
            <line x1="30" y1="15" x2="45" y2="25" stroke="#f59e0b" stroke-width="1" stroke-linecap="round"/>
            <line x1="35" y1="-5" x2="55" y2="-8" stroke="#f59e0b" stroke-width="1" stroke-linecap="round"/>
          </g>
          <!-- Núcleos brillantes -->
          <circle cx="85" cy="95" r="3" fill="#fff" class="glow-dot"/>
          <circle cx="115" cy="105" r="3" fill="#fff" class="glow-dot"/>
        </svg>`,
        threatLevel: 'Medio',
        code: 'GON-NG-02'
      },
      {
        name: 'Clamidia',
        type: 'Bacteria (Chlamydia trachomatis)',
        severity: 40,
        transmission: 'Secreciones sexuales infectadas por coito sin barrera.',
        symptoms: [
          'Flujo vaginal con olor y coloración anormal',
          'Ardor intenso al orinar (micción dolorosa)',
          'Dolor abdominal bajo o dolor coital (dispareunia)',
          'Secreción blanquecina o acuosa por el pene',
          'Asintomática en el 70-80% de los casos (infección silenciosa)'
        ],
        image: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="pathogen-svg green">
          <defs>
            <radialGradient id="grad-clamidia" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#10b981" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="#06090d" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="none"/>
          <circle cx="100%" cy="100%" r="80" fill="url(#grad-clamidia)" />
          <line x1="20" y1="100" x2="180" y2="100" stroke="#10b981" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <line x1="100" y1="20" x2="100" y2="180" stroke="#10b981" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <!-- Inclusión celular con cuerpos elementales replicándose -->
          <circle cx="100" cy="100" r="45" fill="none" stroke="#10b981" stroke-width="1.5" stroke-dasharray="4,4" class="rotate-element"/>
          <g class="pulse-scale">
            <!-- Cuerpos elementales -->
            <circle cx="85" cy="85" r="5" fill="#10b981" stroke="#34d399" stroke-width="1"/>
            <circle cx="115" cy="80" r="4" fill="#10b981" stroke="#34d399" stroke-width="1"/>
            <circle cx="110" cy="115" r="6" fill="#10b981" stroke="#34d399" stroke-width="1"/>
            <circle cx="80" cy="110" r="5" fill="#10b981" stroke="#34d399" stroke-width="1"/>
            <circle cx="95" cy="98" r="7" fill="#10b981" stroke="#34d399" stroke-width="1.5"/>
            <!-- Pequeños cuerpos reticulados -->
            <circle cx="98" cy="74" r="2.5" fill="#34d399"/>
            <circle cx="122" cy="100" r="2" fill="#34d399"/>
            <circle cx="74" cy="96" r="2.5" fill="#34d399"/>
            <circle cx="92" cy="124" r="2" fill="#34d399"/>
          </g>
        </svg>`,
        threatLevel: 'Moderado',
        code: 'CHL-CT-03'
      },
      {
        name: 'VIH / SIDA',
        type: 'Retrovirus (Virus de Inmunodeficiencia Humana)',
        severity: 95,
        transmission: 'Contacto sexual sin protección, transfusiones de sangre infectada o vía perinatal materna.',
        symptoms: [
          'Cuadro pseudogripal agudo (fiebre, erupción y faringitis)',
          'Pérdida de peso progresiva e inexplicada',
          'Sudoración nocturna extrema y fatiga crónica',
          'Linfoadenopatía generalizada persistente',
          'Infecciones oportunistas graves y neoplasias (fase SIDA)'
        ],
        image: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="pathogen-svg red-intense">
          <defs>
            <radialGradient id="grad-vih" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ef4444" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="#06090d" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="none"/>
          <circle cx="100%" cy="100%" r="80" fill="url(#grad-vih)" />
          <line x1="20" y1="100" x2="180" y2="100" stroke="#ef4444" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <line x1="100" y1="20" x2="100" y2="180" stroke="#ef4444" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <circle cx="100" cy="100" r="55" stroke="#ef4444" stroke-width="0.5" stroke-dasharray="10,5" stroke-opacity="0.4" fill="none" class="rotate-element"/>
          <!-- Cápside viral con glicoproteínas -->
          <g transform="translate(100,100)" class="pulse-scale">
            <!-- Esfera central del virus -->
            <circle cx="0" cy="0" r="32" fill="#ef4444" fill-opacity="0.75" stroke="#ff6b6b" stroke-width="2"/>
            <circle cx="0" cy="0" r="22" fill="#b91c1c" fill-opacity="0.8"/>
            <!-- Espículas GP120 -->
            <g class="rotate-element-slow">
              <!-- Espícula N -->
              <path d="M -4,-32 L -4,-44 L -8,-44 L -8,-48 L 8,-48 L 8,-44 L 4,-44 L 4,-32 Z" fill="#ff6b6b"/>
              <!-- Espícula S -->
              <path d="M -4,32 L -4,44 L -8,44 L -8,48 L 8,48 L 8,44 L 4,44 L 4,32 Z" fill="#ff6b6b"/>
              <!-- Espícula E -->
              <path d="M 32,-4 L 44,-4 L 44,-8 L 48,-8 L 48,8 L 44,8 L 44,4 L 32,4 Z" fill="#ff6b6b"/>
              <!-- Espícula O -->
              <path d="M -32,-4 L -44,-4 L -44,-8 L -48,-8 L -48,8 L -44,8 L -44,4 L -32,4 Z" fill="#ff6b6b"/>
              <!-- Diagonales -->
              <g transform="rotate(45)">
                <path d="M -4,-32 L -4,-44 L -8,-44 L -8,-48 L 8,-48 L 8,-44 L 4,-44 L 4,-32 Z" fill="#ff6b6b"/>
                <path d="M -4,32 L -4,44 L -8,44 L -8,48 L 8,48 L 8,44 L 4,44 L 4,32 Z" fill="#ff6b6b"/>
                <path d="M 32,-4 L 44,-4 L 44,-8 L 48,-8 L 48,8 L 44,8 L 44,4 L 32,4 Z" fill="#ff6b6b"/>
                <path d="M -32,-4 L -44,-4 L -44,-8 L -48,-8 L -48,8 L -44,8 L -44,4 L -32,4 Z" fill="#ff6b6b"/>
              </g>
            </g>
          </g>
          <!-- Núcleo de ARN bicatenario -->
          <path d="M 92,95 Q 100,90 108,95 T 108,105" fill="none" stroke="#fff" stroke-width="1.5" class="pulse-path"/>
          <path d="M 92,105 Q 100,100 108,105" fill="none" stroke="#fff" stroke-width="1" stroke-opacity="0.7"/>
        </svg>`,
        threatLevel: 'Crítico',
        code: 'HIV-RV-04'
      },
      {
        name: 'VPH',
        type: 'Virus (Virus del Papiloma Humano)',
        severity: 55,
        transmission: 'Contacto directo piel con piel durante el contacto genital o anal.',
        symptoms: [
          'Verrugas genitales planas o elevadas (condilomas)',
          'Verrugas vulvares, anales, vaginales o en el pene',
          'Displasia cervical (lesiones detectadas en Papanicolaou)',
          'Frecuentemente asintomático y eliminado de forma natural',
          'Alto riesgo oncológico (cáncer cérvico-uterino, orofaríngeo)'
        ],
        image: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="pathogen-svg purple">
          <defs>
            <radialGradient id="grad-vph" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="#06090d" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="none"/>
          <circle cx="100%" cy="100%" r="80" fill="url(#grad-vph)" />
          <line x1="20" y1="100" x2="180" y2="100" stroke="#8b5cf6" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <line x1="100" y1="20" x2="100" y2="180" stroke="#8b5cf6" stroke-width="0.5" stroke-dasharray="2,5" stroke-opacity="0.3"/>
          <!-- Cápside Icosaédrica -->
          <g transform="translate(100,100)" class="pulse-scale">
            <polygon points="0,-40 35,-20 35,20 0,40 -35,20 -35,-20" fill="#8b5cf6" fill-opacity="0.6" stroke="#c084fc" stroke-width="2" class="rotate-element"/>
            <polygon points="0,-30 25,-15 25,15 0,30 -25,15 -25,-15" fill="#a78bfa" fill-opacity="0.4" stroke="#c084fc" stroke-width="1" class="rotate-element-slow"/>
            <!-- Estrellas / Capsómeros en los vértices -->
            <circle cx="0" cy="-40" r="4.5" fill="#fff" class="glow-dot"/>
            <circle cx="35" cy="-20" r="4.5" fill="#fff" class="glow-dot"/>
            <circle cx="35" cy="20" r="4.5" fill="#fff" class="glow-dot"/>
            <circle cx="0" cy="40" r="4.5" fill="#fff" class="glow-dot"/>
            <circle cx="-35" cy="20" r="4.5" fill="#fff" class="glow-dot"/>
            <circle cx="-35" cy="-20" r="4.5" fill="#fff" class="glow-dot"/>
            <circle cx="0" cy="0" r="6" fill="#c084fc"/>
          </g>
        </svg>`,
        threatLevel: 'Alto',
        code: 'HPV-DNA-05'
      }
    ];

    initialDiseases.forEach(disease => {
      store.add(disease);
    });
    console.log('Sembrado inicial de enfermedades completado.');
  }

  /**
   * Obtiene la lista completa de enfermedades en la base de datos
   */
  getAllDiseases() {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['diseases'], 'readonly');
      const store = transaction.objectStore('diseases');
      const request = store.getAll();

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }

  /**
   * Agrega un nuevo patógeno a la base de datos
   * @param {Object} disease 
   */
  addDisease(disease) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['diseases'], 'readwrite');
      const store = transaction.objectStore('diseases');
      const request = store.add(disease);

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }

  /**
   * Erradica (elimina) un patógeno por su ID
   * @param {Number} id 
   */
  deleteDisease(id) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['diseases'], 'readwrite');
      const store = transaction.objectStore('diseases');
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve(true);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }
}

// Exportar la instancia de la base de datos
const dbManager = new PlagueIncDB();
