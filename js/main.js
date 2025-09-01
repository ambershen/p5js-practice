// P5.js Creative Coding Framework - Main Controller
// This file coordinates all the creative coding modules

// Global variables
let canvas;
let audioEngine;
let graphicsEngine;
let currentPreset = 'mouse-fireworks';
let isAudioStarted = false;
let frameCounter = 0;
let lastFrameTime = 0;

// P5.js setup function - runs once at startup
function setup() {
    // Create canvas and attach to container
    canvas = createCanvas(800, 600);
    canvas.parent('canvas-container');
    
    // Initialize engines
    audioEngine = new AudioEngine();
    graphicsEngine = new GraphicsEngine();
    console.log('🎵 Audio engine initialized');
    
    // Set initial canvas properties
    colorMode(HSB, 360, 100, 100, 100);
    background(0);
    
    // Load default preset
    if (window.presets && window.presets[currentPreset]) {
        window.presets[currentPreset].setup();
        console.log(`🎨 Loaded default preset: ${currentPreset}`);
    }
    
    // Update UI
    updateCanvasInfo();
    
    console.log('🎨 P5.js Creative Coding Framework initialized! (Audio disabled)');
    console.log('📊 Canvas:', width, 'x', height);
    console.log('🖼️ Graphics Engine ready');
}

// P5.js draw function - runs continuously
function draw() {
    // Update FPS counter
    updateFPS();
    
    // Update mouse position display
    updateMouseInfo();
    
    // Run current preset
    if (window.presets && window.presets[currentPreset]) {
        window.presets[currentPreset].draw();
    } else {
        // Default interactive drawing
        defaultInteractiveMode();
    }
    
   // Update audio analysis if available
    if (audioEngine && audioEngine.isInitialized()) {
        audioEngine.update();
    }
}

// Default interactive drawing mode
function defaultInteractiveMode() {
    // Subtle background fade
    fill(0, 0, 0, 5);
    rect(0, 0, width, height);
    
    // Interactive drawing
    if (mouseIsPressed) {
        let hue = map(mouseX, 0, width, 0, 360);
        let brightness = map(mouseY, 0, height, 50, 100);
        
        fill(hue, 80, brightness, 80);
        noStroke();
        
        let size = map(dist(mouseX, mouseY, pmouseX, pmouseY), 0, 50, 5, 30);
        ellipse(mouseX, mouseY, size, size);
        
        // Add some sparkles
        for (let i = 0; i < 3; i++) {
            let sparkleX = mouseX + random(-20, 20);
            let sparkleY = mouseY + random(-20, 20);
            fill(hue, 60, 100, 60);
            ellipse(sparkleX, sparkleY, random(2, 8));
        }
    }
    
    // Floating particles
    for (let i = 0; i < 5; i++) {
        let x = random(width);
        let y = random(height);
        let hue = (frameCount * 0.5 + i * 60) % 360;
        
        fill(hue, 40, 80, 20);
        ellipse(x, y, sin(frameCount * 0.02 + i) * 10 + 15);
    }
}

// UI Control Functions
function toggleFullscreen() {
    let fs = fullscreen();
    fullscreen(!fs);
}

function saveFrame() {
    let timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    save(`creative-frame-${timestamp}.png`);
    console.log('🖼️ Frame saved!');
}

function clearCanvas() {
    background(0);
    console.log('🧹 Canvas cleared!');
}

function toggleAudio() {
    if (!isAudioStarted) {
        audioEngine.start().then(() => {
            isAudioStarted = true;
            document.getElementById('audio-status').textContent = 'Active';
            console.log('🎵 Audio started!');
        }).catch(err => {
            console.error('❌ Audio start failed:', err);
        });
    } else {
        audioEngine.stop();
        isAudioStarted = false;
        document.getElementById('audio-status').textContent = 'Suspended';
        console.log('🔇 Audio stopped!');
    }
}

function playTone() {
    if (audioEngine && audioEngine.isInitialized()) {
        let frequency = map(mouseX, 0, width, 200, 800);
        audioEngine.playTone(frequency, 0.5);
    }
}

function setVolume(value) {
    if (audioEngine) {
        audioEngine.setVolume(parseFloat(value));
    }
}

function loadPreset(presetName) {
    if (window.presets && window.presets[presetName]) {
        currentPreset = presetName;
        background(0); // Clear canvas
        window.presets[presetName].setup();
        console.log(`🎨 Loaded preset: ${presetName}`);
    }
}

// Utility Functions
function updateFPS() {
    frameCounter++;
    if (frameCounter % 30 === 0) { // Update every 30 frames
        let currentTime = millis();
        let fps = Math.round(30000 / (currentTime - lastFrameTime));
        document.getElementById('fps').textContent = fps;
        document.getElementById('frame-rate').textContent = fps;
        lastFrameTime = currentTime;
    }
}

function updateAudioInfo() {
    const audioStatus = document.getElementById('audio-status');
    const volumeLevel = document.getElementById('volume-level');
    
    if (audioEngine && audioEngine.isInitialized()) {
        audioStatus.textContent = isAudioStarted ? 'Active' : 'Suspended';
        volumeLevel.textContent = audioEngine.getVolume ? audioEngine.getVolume().toFixed(2) : '0.50';
    } else {
        audioStatus.textContent = 'Initializing';
        volumeLevel.textContent = '0.50';
    }
}

function updateMouseInfo() {
    document.getElementById('mouse-x').textContent = mouseX;
    document.getElementById('mouse-y').textContent = mouseY;
}

function updateCanvasInfo() {
    document.getElementById('canvas-info').textContent = `${width}x${height}`;
}

// P5.js event handlers
function windowResized() {
    // Keep canvas responsive
    let container = document.getElementById('canvas-container');
    let maxWidth = container.clientWidth - 40;
    let maxHeight = container.clientHeight - 40;
    
    let newWidth = min(maxWidth, 800);
    let newHeight = min(maxHeight, 600);
    
    resizeCanvas(newWidth, newHeight);
    updateCanvasInfo();
}

function keyPressed() {
    // Check if current preset has its own keyPressed handler
    if (window.presets && window.presets[currentPreset] && 
        typeof window.presets[currentPreset].keyPressed === 'function') {
        // Let preset handle the key first
        let handled = window.presets[currentPreset].keyPressed(key, keyCode);
        if (handled) {
            return; // Preset handled the key, don't process global shortcuts
        }
    }
    
    // Global keyboard shortcuts
    switch (key) {
        case 's':
        case 'S':
            saveFrame();
            break;
        case 'c':
        case 'C':
            clearCanvas();
            break;
        case 'f':
        case 'F':
            toggleFullscreen();
            break;
        case ' ':
            toggleAudio();
            break;
        case '1':
        case '5':
            loadPreset('mouse-fireworks');
            break;
    }
}

// Initialize when page loads
window.addEventListener('load', () => {
    console.log('🚀 Creative Coding Framework loaded!');
    console.log('⌨️ Keyboard shortcuts:');
    console.log('  S - Save frame');
    console.log('  C - Clear canvas');
    console.log('  F - Toggle fullscreen');
    console.log('  Space - Toggle audio');
    console.log('  1-4 - Load presets');
    console.log('  5 - Mouse fireworks preset');
});