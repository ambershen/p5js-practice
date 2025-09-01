# P5.js Creative Coding Framework - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
  A[User Browser] --> B[React Frontend Application]
  B --> C[P5.js Core Library]
  B --> D[Tone.js Audio Engine]
  B --> E[Monaco Code Editor]
  C --> F[WebGL Renderer]
  C --> G[Canvas 2D Context]
  D --> H[Web Audio API]
  B --> I[Asset Management System]
  I --> J[Local Storage]
  I --> K[IndexedDB]
  
  subgraph "Frontend Layer"
    B
    E
    I
  end
  
  subgraph "Graphics Layer"
    C
    F
    G
  end
  
  subgraph "Audio Layer"
    D
    H
  end
  
  subgraph "Storage Layer"
    J
    K
  end
```

## 2. Technology Description

* Frontend: React\@18 + TypeScript + Vite + Tailwind CSS

* Graphics: p5.js\@1.7+ + p5.sound + WebGL shaders

* Audio: Tone.js\@14+ + Web Audio API

* Code Editor: Monaco Editor (VS Code engine)

* Build Tool: Vite with hot module replacement

* Storage: IndexedDB for assets, LocalStorage for preferences

## 3. Route Definitions

| Route      | Purpose                                                     |
| ---------- | ----------------------------------------------------------- |
| /          | Home dashboard with project gallery and quick start options |
| /editor    | Main creative coding environment with split-pane interface  |
| /templates | Template gallery for different creative coding scenarios    |
| /gallery   | Showcase of community creations and featured projects       |
| /export    | Export and sharing tools for finished projects              |
| /settings  | User preferences, theme selection, and performance settings |

## 4. API Definitions

### 4.1 Core API

**Project Management**

```typescript
// Project creation and management
interface Project {
  id: string;
  name: string;
  description?: string;
  code: string;
  assets: Asset[];
  settings: ProjectSettings;
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectSettings {
  canvasWidth: number;
  canvasHeight: number;
  frameRate: number;
  audioEnabled: boolean;
  webglEnabled: boolean;
}
```

**Asset Management**

```typescript
// Asset handling system
interface Asset {
  id: string;
  name: string;
  type: 'image' | 'audio' | 'font' | 'data';
  url: string;
  size: number;
  metadata?: Record<string, any>;
}

interface AssetManager {
  loadAsset(file: File): Promise<Asset>;
  getAsset(id: string): Asset | null;
  removeAsset(id: string): boolean;
  listAssets(type?: string): Asset[];
}
```

**Graphics Engine**

```typescript
// Enhanced p5.js utilities
interface GraphicsEngine {
  createCanvas(width: number, height: number, renderer?: string): void;
  setupShader(vertSource: string, fragSource: string): Shader;
  createParticleSystem(count: number): ParticleSystem;
  exportFrame(format: 'png' | 'jpg'): Promise<Blob>;
  startRecording(options: RecordingOptions): void;
}

interface ParticleSystem {
  particles: Particle[];
  update(): void;
  render(): void;
  addForce(force: Vector): void;
}
```

**Audio Engine**

```typescript
// Audio synthesis and processing
interface AudioEngine {
  createSynth(type: 'sine' | 'square' | 'sawtooth' | 'triangle'): Synth;
  createEffect(type: 'reverb' | 'delay' | 'filter'): Effect;
  analyzeAudio(): AudioAnalysis;
  startRecording(): Promise<void>;
  stopRecording(): Promise<Blob>;
}

interface AudioAnalysis {
  fft: Float32Array;
  waveform: Float32Array;
  amplitude: number;
  pitch: number;
  beats: BeatInfo[];
}
```

## 5. Server Architecture Diagram

```mermaid
graph TD
  A[Client Browser] --> B[Static File Server]
  B --> C[Asset Delivery]
  B --> D[Code Bundling]
  
  subgraph "Development Server"
    B
    E[Hot Module Replacement]
    F[Live Reload]
  end
  
  subgraph "Asset Pipeline"
    C
    G[Image Optimization]
    H[Audio Processing]
  end
  
  subgraph "Build System"
    D
    I[TypeScript Compilation]
    J[Code Minification]
  end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
  PROJECT ||--o{ ASSET : contains
  PROJECT ||--|| PROJECT_SETTINGS : has
  PROJECT ||--o{ CODE_SNAPSHOT : versions
  ASSET ||--o{ ASSET_METADATA : describes
  
  PROJECT {
    string id PK
    string name
    string description
    text code
    datetime createdAt
    datetime updatedAt
  }
  
  PROJECT_SETTINGS {
    string projectId PK
    int canvasWidth
    int canvasHeight
    int frameRate
    boolean audioEnabled
    boolean webglEnabled
  }
  
  ASSET {
    string id PK
    string projectId FK
    string name
    string type
    string url
    int size
    datetime uploadedAt
  }
  
  ASSET_METADATA {
    string assetId PK
    string key
    text value
  }
  
  CODE_SNAPSHOT {
    string id PK
    string projectId FK
    text code
    string description
    datetime createdAt
  }
```

### 6.2 Data Definition Language

**IndexedDB Schema for Client-Side Storage**

```javascript
// Project storage
const projectStore = {
  name: 'projects',
  keyPath: 'id',
  indexes: [
    { name: 'name', keyPath: 'name', unique: false },
    { name: 'createdAt', keyPath: 'createdAt', unique: false },
    { name: 'updatedAt', keyPath: 'updatedAt', unique: false }
  ]
};

// Asset storage
const assetStore = {
  name: 'assets',
  keyPath: 'id',
  indexes: [
    { name: 'projectId', keyPath: 'projectId', unique: false },
    { name: 'type', keyPath: 'type', unique: false },
    { name: 'name', keyPath: 'name', unique: false }
  ]
};

// Code snapshots for version control
const snapshotStore = {
  name: 'snapshots',
  keyPath: 'id',
  indexes: [
    { name: 'projectId', keyPath: 'projectId', unique: false },
    { name: 'createdAt', keyPath: 'createdAt', unique: false }
  ]
};

// User preferences
const settingsStore = {
  name: 'settings',
  keyPath: 'key',
  data: {
    theme: 'dark',
    editorFontSize: 14,
    autoSave: true,
    showLineNumbers: true,
    enableLinting: true
  }
};
```

**Initial Template Data**

```javascript
// Starter templates
const templates = [
  {
    id: 'basic-sketch',
    name: 'Basic Sketch',
    description: 'Simple drawing canvas with mouse interaction',
    code: `function setup() {
  createCanvas(800, 600);
  background(220);
}

function draw() {
  if (mouseIsPressed) {
    fill(0);
    ellipse(mouseX, mouseY, 10, 10);
  }
}`,
    category: 'beginner'
  },
  {
    id: 'generative-art',
    name: 'Generative Art',
    description: 'Algorithmic pattern generation',
    code: `let particles = [];

function setup() {
  createCanvas(800, 600);
  for (let i = 0; i < 100; i++) {
    particles.push(new Particle());
  }
}

function draw() {
  background(0, 10);
  particles.forEach(p => {
    p.update();
    p.display();
  });
}`,
    category: 'intermediate'
  },
  {
    id: 'audio-visual',
    name: 'Audio Visualization',
    description: 'Sound-reactive visual effects',
    code: `let mic, fft;

function setup() {
  createCanvas(800, 600);
  mic = new p5.AudioIn();
  mic.start();
  fft = new p5.FFT();
  fft.setInput(mic);
}

function draw() {
  background(0);
  let spectrum = fft.analyze();
  for (let i = 0; i < spectrum.length; i++) {
    let x = map(i, 0, spectrum.length, 0, width);
    let h = map(spectrum[i], 0, 255, 0, height);
    rect(x, height - h, width / spectrum.length, h);
  }
}`,
    category: 'advanced'
  }
];
```

