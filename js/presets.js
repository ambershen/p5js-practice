// Creative Coding Presets
// Mouse Fireworks Effect

window.presets = {
    
    // Mouse-following fireworks preset
    'mouse-fireworks': {
        lastMouseX: 0,
        lastMouseY: 0,
        
        setup() {
            background(5, 10, 20);
            if (graphicsEngine) {
                graphicsEngine.fireworks = [];
                graphicsEngine.fireworksEnabled = true;
                graphicsEngine.particlesEnabled = false;
                graphicsEngine.trailsEnabled = false;
            }
            this.lastMouseX = mouseX;
            this.lastMouseY = mouseY;
            console.log('🎆 Mouse fireworks preset loaded!');
            console.log('💡 Move your mouse to create fireworks!');
            console.log('⌨️  Space: Clear canvas | Esc: Quit effect');
        },
        
        draw() {
            // Dark background with slight fade
            fill(5, 10, 20, 30);
            noStroke();
            rect(0, 0, width, height);
            
            // Generate fireworks on mouse movement
            let mouseDistance = dist(mouseX, mouseY, this.lastMouseX, this.lastMouseY);
            if (mouseDistance > 5 && graphicsEngine) {
                // Create firework more frequently when mouse moves faster
                if (frameCount % max(1, 10 - int(mouseDistance / 5)) === 0) {
                    graphicsEngine.createFireworkAtMouse();
                    
                    // Add audio feedback
                    if (window.audioEngine && window.audioEngine.isInitialized()) {
                        let frequency = map(mouseX, 0, width, 200, 800);
                        let volume = map(mouseY, 0, height, 0.1, 0.8);
                        window.audioEngine.playTone(frequency, volume, 0.1);
                    }
                }
            }
            
            // Update last mouse position
            this.lastMouseX = mouseX;
            this.lastMouseY = mouseY;
            
            // Update and render fireworks
            if (graphicsEngine) {
                graphicsEngine.update();
                graphicsEngine.render();
            }
            
            // Draw crosshair at mouse position
            push();
            stroke(255, 255, 255, 100);
            strokeWeight(1);
            line(mouseX - 10, mouseY, mouseX + 10, mouseY);
            line(mouseX, mouseY - 10, mouseX, mouseY + 10);
            
            // Draw target circle
            noFill();
            stroke(255, 255, 255, 50);
            ellipse(mouseX, mouseY, 30);
            pop();
            
            // Display instructions
            push();
            fill(255, 255, 255, 150);
            textAlign(LEFT);
            textSize(14);
            text('Move mouse to create fireworks', 20, 30);
            text('Space: Clear canvas | Esc: Quit', 20, 50);
            pop();
        },
        
        // Handle keyboard input for this preset
        keyPressed(key, keyCode) {
            if (key === ' ') {
                // Clear canvas
                background(5, 10, 20);
                if (graphicsEngine) {
                    graphicsEngine.fireworks = [];
                }
                console.log('🧹 Canvas cleared!');
                return true; // Indicate key was handled
            } else if (keyCode === ESCAPE) {
                // Quit effect - load interactive preset
                loadPreset('interactive');
                console.log('👋 Exited mouse fireworks effect');
                return true; // Indicate key was handled
            }
            return false; // Key not handled by this preset
        }
    }
};

// Utility function to get preset names
window.getPresetNames = function() {
    return Object.keys(window.presets);
};

// Utility function to check if preset exists
window.hasPreset = function(name) {
    return window.presets.hasOwnProperty(name);
};

console.log('🎨 Presets system loaded with:', Object.keys(window.presets).join(', '));