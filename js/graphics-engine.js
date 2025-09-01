// Graphics Engine - Advanced visual effects and utilities
// Extends p5.js with additional graphics capabilities

class GraphicsEngine {
    constructor() {
        this.particles = [];
        this.trails = [];
        this.fireworks = [];
        this.shaders = {};
        this.textures = {};
        this.layers = {};
        
        // Animation properties
        this.time = 0;
        this.animationSpeed = 1;
        
        // Visual effects
        this.bloomEnabled = false;
        this.trailsEnabled = true;
        this.particlesEnabled = true;
        this.fireworksEnabled = true;
        
        console.log('🖼️ Graphics Engine initialized');
    }
    
    update() {
        this.time += 0.016 * this.animationSpeed; // Assuming 60fps
        
        if (this.particlesEnabled) {
            this.updateParticles();
        }
        
        if (this.trailsEnabled) {
            this.updateTrails();
        }
        
        if (this.fireworksEnabled) {
            this.updateFireworks();
        }
    }
    
    // Particle System
    createParticle(x, y, options = {}) {
        const particle = {
            x: x || random(width),
            y: y || random(height),
            vx: options.vx || random(-2, 2),
            vy: options.vy || random(-2, 2),
            size: options.size || random(2, 8),
            life: options.life || 1.0,
            maxLife: options.maxLife || 1.0,
            color: options.color || [random(360), 80, 90],
            gravity: options.gravity || 0,
            friction: options.friction || 0.99,
            alpha: options.alpha || 1.0
        };
        
        this.particles.push(particle);
        return particle;
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            // Update physics
            p.vy += p.gravity;
            p.vx *= p.friction;
            p.vy *= p.friction;
            p.x += p.vx;
            p.y += p.vy;
            
            // Update life
            p.life -= 0.016;
            p.alpha = p.life / p.maxLife;
            
            // Remove dead particles
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    drawParticles() {
        push();
        blendMode(ADD);
        
        for (const p of this.particles) {
            push();
            translate(p.x, p.y);
            
            fill(p.color[0], p.color[1], p.color[2], p.alpha * 100);
            noStroke();
            
            // Pulsating effect
            let pulseSize = p.size * (1 + sin(this.time * 5 + p.x * 0.01) * 0.2);
            ellipse(0, 0, pulseSize);
            
            // Inner glow
            fill(p.color[0], p.color[1] * 0.5, 100, p.alpha * 50);
            ellipse(0, 0, pulseSize * 0.5);
            
            pop();
        }
        
        blendMode(BLEND);
        pop();
    }
    
    // Firework System
    createFirework(x, y, targetX, targetY, options = {}) {
        const firework = {
            x: x,
            y: y,
            targetX: targetX,
            targetY: targetY,
            vx: 0,
            vy: 0,
            exploded: false,
            life: 1.0,
            particles: [],
            color: options.color || [random(0, 360), 80, 90],
            size: options.size || 3,
            speed: options.speed || 8,
            trail: []
        };
        
        // Calculate velocity to reach target
        let distance = dist(x, y, targetX, targetY);
        let time = distance / firework.speed;
        firework.vx = (targetX - x) / time;
        firework.vy = (targetY - y) / time;
        
        this.fireworks.push(firework);
        return firework;
    }
    
    createFireworkAtMouse() {
        // Launch from bottom of screen towards mouse
        let startX = random(width * 0.2, width * 0.8);
        let startY = height;
        return this.createFirework(startX, startY, mouseX, mouseY, {
            color: [random(0, 360), 80, 90],
            speed: random(6, 10)
        });
    }
    
    updateFireworks() {
        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const fw = this.fireworks[i];
            
            if (!fw.exploded) {
                // Move towards target
                fw.x += fw.vx * 0.016 * 60; // Convert to frame-based movement
                fw.y += fw.vy * 0.016 * 60;
                
                // Add trail
                fw.trail.push({x: fw.x, y: fw.y, life: 1.0});
                if (fw.trail.length > 15) {
                    fw.trail.shift();
                }
                
                // Update trail life
                fw.trail.forEach(t => t.life -= 0.05);
                
                // Check if reached target or close enough
                let distToTarget = dist(fw.x, fw.y, fw.targetX, fw.targetY);
                if (distToTarget < 20 || fw.y <= fw.targetY) {
                    this.explodeFirework(fw);
                }
            } else {
                // Update explosion particles
                for (let j = fw.particles.length - 1; j >= 0; j--) {
                    const p = fw.particles[j];
                    
                    // Physics
                    p.vy += 0.1; // gravity
                    p.vx *= 0.98; // air resistance
                    p.vy *= 0.98;
                    p.x += p.vx;
                    p.y += p.vy;
                    
                    // Life
                    p.life -= 0.02;
                    p.alpha = p.life;
                    
                    if (p.life <= 0) {
                        fw.particles.splice(j, 1);
                    }
                }
                
                // Remove firework when all particles are gone
                if (fw.particles.length === 0) {
                    this.fireworks.splice(i, 1);
                }
            }
        }
    }
    
    explodeFirework(firework) {
        firework.exploded = true;
        
        // Create explosion particles
        let particleCount = random(15, 25);
        for (let i = 0; i < particleCount; i++) {
            let angle = (TWO_PI / particleCount) * i + random(-0.3, 0.3);
            let speed = random(2, 6);
            
            firework.particles.push({
                x: firework.x,
                y: firework.y,
                vx: cos(angle) * speed,
                vy: sin(angle) * speed,
                life: random(0.8, 1.2),
                alpha: 1.0,
                size: random(2, 5),
                color: [
                    (firework.color[0] + random(-30, 30) + 360) % 360,
                    firework.color[1],
                    firework.color[2]
                ]
            });
        }
        
        // Add some sparkles
        for (let i = 0; i < 8; i++) {
            let angle = random(TWO_PI);
            let speed = random(1, 3);
            
            firework.particles.push({
                x: firework.x,
                y: firework.y,
                vx: cos(angle) * speed,
                vy: sin(angle) * speed,
                life: random(1.5, 2.0),
                alpha: 1.0,
                size: random(1, 3),
                color: [60, 100, 100] // Golden sparkles
            });
        }
    }
    
    drawFireworks() {
        push();
        
        for (const fw of this.fireworks) {
            if (!fw.exploded) {
                // Draw rocket trail
                push();
                blendMode(ADD);
                
                for (let i = 0; i < fw.trail.length; i++) {
                    const t = fw.trail[i];
                    if (t.life > 0) {
                        let alpha = t.life * 80;
                        let size = map(i, 0, fw.trail.length, 1, fw.size);
                        
                        fill(fw.color[0], fw.color[1], fw.color[2], alpha);
                        noStroke();
                        ellipse(t.x, t.y, size);
                    }
                }
                
                // Draw rocket
                fill(fw.color[0], fw.color[1], 100, 90);
                ellipse(fw.x, fw.y, fw.size * 2);
                
                blendMode(BLEND);
                pop();
            } else {
                // Draw explosion particles
                push();
                blendMode(ADD);
                
                for (const p of fw.particles) {
                    fill(p.color[0], p.color[1], p.color[2], p.alpha * 100);
                    noStroke();
                    
                    // Main particle
                    ellipse(p.x, p.y, p.size);
                    
                    // Glow effect
                    fill(p.color[0], p.color[1] * 0.5, 100, p.alpha * 40);
                    ellipse(p.x, p.y, p.size * 2);
                }
                
                blendMode(BLEND);
                pop();
            }
        }
        
        pop();
    }
    
    // Trail System
    addTrail(x, y, color = [180, 80, 90]) {
        this.trails.push({
            x: x,
            y: y,
            color: color,
            life: 1.0,
            size: random(3, 8)
        });
        
        // Limit trail length
        if (this.trails.length > 200) {
            this.trails.shift();
        }
    }
    
    updateTrails() {
        for (let i = this.trails.length - 1; i >= 0; i--) {
            const trail = this.trails[i];
            trail.life -= 0.02;
            
            if (trail.life <= 0) {
                this.trails.splice(i, 1);
            }
        }
    }
    
    drawTrails() {
        push();
        blendMode(ADD);
        
        for (let i = 0; i < this.trails.length; i++) {
            const trail = this.trails[i];
            const alpha = trail.life * 60;
            
            fill(trail.color[0], trail.color[1], trail.color[2], alpha);
            noStroke();
            ellipse(trail.x, trail.y, trail.size * trail.life);
        }
        
        blendMode(BLEND);
        pop();
    }
    
    // Advanced Drawing Functions
    drawFlowField(resolution = 20) {
        push();
        stroke(200, 50, 80, 30);
        strokeWeight(1);
        
        for (let x = 0; x < width; x += resolution) {
            for (let y = 0; y < height; y += resolution) {
                let angle = noise(x * 0.01, y * 0.01, this.time * 0.5) * TWO_PI * 2;
                let length = 10;
                
                line(x, y, 
                     x + cos(angle) * length, 
                     y + sin(angle) * length);
            }
        }
        
        pop();
    }
    
    drawPerlinNoise(detail = 0.01, amplitude = 100) {
        push();
        noFill();
        stroke(280, 80, 90, 80);
        strokeWeight(2);
        
        beginShape();
        for (let x = 0; x < width; x += 5) {
            let y = height/2 + noise(x * detail, this.time) * amplitude;
            vertex(x, y);
        }
        endShape();
        
        pop();
    }
    
    drawSpiral(centerX, centerY, radius = 100, turns = 5) {
        push();
        translate(centerX, centerY);
        
        noFill();
        stroke(320, 80, 90, 80);
        strokeWeight(2);
        
        beginShape();
        for (let angle = 0; angle < TWO_PI * turns; angle += 0.1) {
            let r = map(angle, 0, TWO_PI * turns, 0, radius);
            let x = cos(angle + this.time) * r;
            let y = sin(angle + this.time) * r;
            vertex(x, y);
        }
        endShape();
        
        pop();
    }
    
    drawFractalTree(x, y, length, angle, depth) {
        if (depth === 0) return;
        
        push();
        translate(x, y);
        rotate(angle);
        
        let hue = map(depth, 0, 8, 60, 120);
        stroke(hue, 80, 90, 80);
        strokeWeight(depth * 0.5);
        
        line(0, 0, 0, -length);
        
        // Recursive branches
        this.drawFractalTree(0, -length, length * 0.7, -PI/6, depth - 1);
        this.drawFractalTree(0, -length, length * 0.7, PI/6, depth - 1);
        
        pop();
    }
    
    // Geometric Patterns
    drawMandala(centerX, centerY, radius = 100, petals = 8) {
        push();
        translate(centerX, centerY);
        
        for (let i = 0; i < petals; i++) {
            push();
            rotate(TWO_PI / petals * i);
            
            let hue = (i * 360 / petals + this.time * 50) % 360;
            fill(hue, 80, 90, 60);
            noStroke();
            
            // Petal shape
            beginShape();
            for (let angle = 0; angle <= PI; angle += 0.1) {
                let r = sin(angle) * radius * (0.5 + sin(this.time * 2) * 0.2);
                let x = cos(angle) * r;
                let y = sin(angle) * r;
                vertex(x, y);
            }
            endShape(CLOSE);
            
            pop();
        }
        
        pop();
    }
    
    drawHexagonGrid(size = 30) {
        push();
        
        let hexHeight = size * sqrt(3);
        let hexWidth = size * 2;
        
        for (let row = 0; row < height / hexHeight + 2; row++) {
            for (let col = 0; col < width / (hexWidth * 0.75) + 2; col++) {
                let x = col * hexWidth * 0.75;
                let y = row * hexHeight;
                
                if (col % 2 === 1) {
                    y += hexHeight / 2;
                }
                
                let distance = dist(x, y, mouseX, mouseY);
                let hue = map(distance, 0, 200, 0, 360);
                let brightness = map(distance, 0, 200, 90, 30);
                
                fill(hue, 80, brightness, 40);
                stroke(hue, 80, brightness + 20, 60);
                strokeWeight(1);
                
                this.drawHexagon(x, y, size);
            }
        }
        
        pop();
    }
    
    drawHexagon(x, y, size) {
        push();
        translate(x, y);
        
        beginShape();
        for (let i = 0; i < 6; i++) {
            let angle = TWO_PI / 6 * i;
            let px = cos(angle) * size;
            let py = sin(angle) * size;
            vertex(px, py);
        }
        endShape(CLOSE);
        
        pop();
    }
    
    // Audio-reactive visuals
    drawAudioReactiveCircles(spectrum, centerX, centerY) {
        if (!spectrum || spectrum.length === 0) return;
        
        push();
        translate(centerX, centerY);
        
        let numCircles = min(spectrum.length / 4, 32);
        
        for (let i = 0; i < numCircles; i++) {
            let amplitude = spectrum[i * 4] || 0;
            let radius = map(amplitude, 0, 255, 20, 150);
            let hue = map(i, 0, numCircles, 0, 360);
            
            fill(hue, 80, 90, 30);
            stroke(hue, 80, 100, 80);
            strokeWeight(2);
            
            let angle = TWO_PI / numCircles * i + this.time;
            let x = cos(angle) * (50 + amplitude * 0.5);
            let y = sin(angle) * (50 + amplitude * 0.5);
            
            ellipse(x, y, radius);
        }
        
        pop();
    }
    
    // Main render method
    render() {
        if (this.particlesEnabled) {
            this.drawParticles();
        }
        
        if (this.trailsEnabled) {
            this.drawTrails();
        }
        
        if (this.fireworksEnabled) {
            this.drawFireworks();
        }
    }
    
    // Utility functions
    clearParticles() {
        this.particles = [];
    }
    
    clearTrails() {
        this.trails = [];
    }
    
    setAnimationSpeed(speed) {
        this.animationSpeed = speed;
    }
    
    toggleParticles() {
        this.particlesEnabled = !this.particlesEnabled;
    }
    
    toggleTrails() {
        this.trailsEnabled = !this.trailsEnabled;
    }
    
    // Explosion effect
    createExplosion(x, y, count = 20) {
        for (let i = 0; i < count; i++) {
            let angle = random(TWO_PI);
            let speed = random(2, 8);
            
            this.createParticle(x, y, {
                vx: cos(angle) * speed,
                vy: sin(angle) * speed,
                size: random(3, 12),
                life: random(0.5, 1.5),
                maxLife: random(0.5, 1.5),
                color: [random(0, 60), 80, 90],
                gravity: 0.1,
                friction: 0.95
            });
        }
    }
    
    // Screen effects
    applyScreenGlow() {
        push();
        blendMode(ADD);
        fill(240, 30, 20, 5);
        rect(0, 0, width, height);
        blendMode(BLEND);
        pop();
    }
    
    applyVignette() {
        push();
        
        // Create radial gradient effect
        for (let r = width; r > 0; r -= 10) {
            let alpha = map(r, 0, width, 50, 0);
            fill(0, 0, 0, alpha);
            noStroke();
            ellipse(width/2, height/2, r);
        }
        
        pop();
    }
}