// Audio Engine - Advanced sound synthesis and analysis
// Integrates p5.sound and Tone.js for comprehensive audio capabilities

class AudioEngine {
    constructor() {
        this.initialized = false;
        this.volume = 0.5;
        this.synth = null;
        this.reverb = null;
        this.analyzer = null;
        this.mic = null;
        this.fft = null;
        this.amplitude = null;
        
        // Audio data
        this.spectrum = [];
        this.waveform = [];
        this.currentAmplitude = 0;
        this.smoothedAmplitude = 0;
        
        // Tone.js components
        this.toneInitialized = false;
        this.toneSynth = null;
        this.toneReverb = null;
        this.toneFilter = null;
        this.audioContextReady = false;
        
        console.log('🎵 Audio Engine created (waiting for user interaction)');
    }
    
    async start() {
        try {
            // Check if audio context is ready (requires user interaction)
            if (typeof Tone !== 'undefined' && Tone.context && Tone.context.state === 'suspended') {
                console.log('🎵 Audio context suspended, waiting for user interaction...');
                // Don't initialize Tone.js yet, wait for user interaction
                this.audioContextReady = false;
            } else {
                this.audioContextReady = true;
            }
            
            // Initialize Tone.js only if audio context is ready
            if (this.audioContextReady && !this.toneInitialized) {
                try {
                    await Tone.start();
                    this.setupToneComponents();
                    this.toneInitialized = true;
                    console.log('🎼 Tone.js initialized successfully');
                } catch (toneError) {
                    console.warn('⚠️ Tone.js initialization failed:', toneError);
                    this.toneInitialized = false;
                }
            }
            
            // Initialize p5.sound components (these are safer to initialize early)
            try {
                this.setupP5Audio();
            } catch (p5Error) {
                console.warn('⚠️ p5.sound initialization failed:', p5Error);
            }
            
            this.initialized = true;
            const status = this.toneInitialized ? 'fully active' : 'limited (click to enable audio)';
            console.log(`🎵 Audio Engine started - ${status}`);
            
        } catch (error) {
            console.warn('⚠️ Audio Engine start had issues:', error);
            this.initialized = true; // Still allow basic functionality
        }
    }
    
    async enableAudioOnUserInteraction() {
        if (!this.audioContextReady && typeof Tone !== 'undefined') {
            try {
                await Tone.start();
                this.audioContextReady = true;
                
                if (!this.toneInitialized) {
                    this.setupToneComponents();
                    this.toneInitialized = true;
                    console.log('🎼 Tone.js initialized after user interaction');
                }
            } catch (error) {
                console.warn('⚠️ Failed to enable audio after user interaction:', error);
            }
        }
    }
    
    setupToneComponents() {
        try {
            // Create Tone.js synthesizer
            this.toneSynth = new Tone.Synth().toDestination();
            
            // Create reverb effect
            this.toneReverb = new Tone.Reverb({
                decay: 1.5,
                wet: 0.3
            }).toDestination();
            
            // Create filter
            this.toneFilter = new Tone.Filter({
                frequency: 1000,
                type: 'lowpass'
            }).toDestination();
            
            // Connect synth through effects
            this.toneSynth.connect(this.toneReverb);
            this.toneSynth.connect(this.toneFilter);
            
            console.log('🎛️ Tone.js components set up successfully');
        } catch (error) {
            console.warn('⚠️ Failed to setup Tone.js components:', error);
            this.toneInitialized = false;
        }
    }
    
    setupP5Audio() {
        try {
            // Check if p5.sound is available
            if (typeof p5 === 'undefined' || !p5.FFT) {
                console.warn('⚠️ p5.sound not available');
                return;
            }
            
            // Create FFT analyzer
            this.fft = new p5.FFT(0.8, 512);
            
            // Create amplitude analyzer
            this.amplitude = new p5.Amplitude();
            
            // Create oscillator for fallback
            this.synth = new p5.Oscillator('sine');
            this.synth.amp(0);
            this.synth.start();
            
            // Try to get microphone input
            try {
                this.mic = new p5.AudioIn();
                this.fft.setInput(this.mic);
                this.amplitude.setInput(this.mic);
                console.log('🎤 Microphone input available');
            } catch (error) {
                console.warn('⚠️ Microphone not available:', error);
            }
            
            console.log('🎤 p5.sound components initialized successfully');
        } catch (error) {
            console.warn('⚠️ p5.sound setup failed:', error);
            // Set fallback values
            this.fft = null;
            this.amplitude = null;
            this.synth = null;
        }
    }
    
    update() {
        if (!this.initialized) return;
        
        try {
            // Update FFT analysis
            if (this.fft) {
                this.spectrum = this.fft.analyze();
                this.waveform = this.fft.waveform();
            }
            
            // Update amplitude
            if (this.amplitude) {
                this.currentAmplitude = this.amplitude.getLevel();
                this.smoothedAmplitude = lerp(this.smoothedAmplitude, this.currentAmplitude, 0.1);
            }
        } catch (error) {
            // Silently handle audio update errors to prevent crashes
            // Only log occasionally to avoid spam
            if (Math.random() < 0.001) {
                console.warn('⚠️ Audio update error:', error);
            }
        }
    }
    
    // Play a simple tone
    async playTone(frequency = 440, duration = 0.5, volume = null) {
        if (!this.initialized) return;
        
        // Try to enable audio on first interaction
        if (!this.audioContextReady) {
            await this.enableAudioOnUserInteraction();
        }
        
        const vol = volume !== null ? volume : this.volume;
        
        // Try Tone.js first
        if (this.toneInitialized && this.toneSynth) {
            try {
                this.toneSynth.volume.value = Tone.gainToDb(vol);
                this.toneSynth.triggerAttackRelease(frequency, duration);
                return;
            } catch (error) {
                console.warn('⚠️ Tone.js playTone failed:', error);
            }
        }
        
        // Fallback to p5.sound
        if (this.synth) {
            try {
                this.synth.amp(vol);
                this.synth.freq(frequency);
                this.synth.play();
                setTimeout(() => {
                    if (this.synth) this.synth.stop();
                }, duration * 1000);
            } catch (error) {
                console.warn('⚠️ p5.sound playTone failed:', error);
            }
        }
    }
    
    // Play a chord
    playChord(frequencies = [261.63, 329.63, 392.00], duration = 1) {
        if (!this.toneInitialized) return;
        
        frequencies.forEach(freq => {
            this.toneSynth.triggerAttackRelease(freq, duration);
        });
    }
    
    // Play musical note
    playNote(note = 'C4', duration = 0.5) {
        if (!this.toneInitialized) return;
        
        this.toneSynth.triggerAttackRelease(note, duration);
    }
    
    // Generate procedural music
    generateMelody() {
        if (!this.toneInitialized) return;
        
        const scales = {
            major: [0, 2, 4, 5, 7, 9, 11],
            minor: [0, 2, 3, 5, 7, 8, 10],
            pentatonic: [0, 2, 4, 7, 9]
        };
        
        const scale = scales.pentatonic;
        const baseNote = 60; // Middle C
        
        // Generate a simple melody
        const melody = [];
        for (let i = 0; i < 8; i++) {
            const scaleIndex = Math.floor(Math.random() * scale.length);
            const octave = Math.floor(Math.random() * 2);
            const midiNote = baseNote + scale[scaleIndex] + (octave * 12);
            const frequency = Tone.Frequency(midiNote, 'midi').toFrequency();
            melody.push(frequency);
        }
        
        // Play the melody
        melody.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, 0.3);
            }, index * 200);
        });
    }
    
    // Audio-reactive functions
    getSpectrum() {
        return this.spectrum;
    }
    
    getWaveform() {
        return this.waveform;
    }
    
    getAmplitude() {
        return this.smoothedAmplitude;
    }
    
    // Get frequency bands for visualization
    getFrequencyBands(numBands = 8) {
        if (!this.spectrum || this.spectrum.length === 0) {
            return new Array(numBands).fill(0);
        }
        
        const bands = [];
        const bandSize = Math.floor(this.spectrum.length / numBands);
        
        for (let i = 0; i < numBands; i++) {
            let sum = 0;
            const start = i * bandSize;
            const end = start + bandSize;
            
            for (let j = start; j < end && j < this.spectrum.length; j++) {
                sum += this.spectrum[j];
            }
            
            bands.push(sum / bandSize);
        }
        
        return bands;
    }
    
    // Audio effects
    setReverbWet(wetness = 0.3) {
        if (this.toneReverb) {
            this.toneReverb.wet.value = wetness;
        }
    }
    
    setFilterFrequency(frequency = 1000) {
        if (this.toneFilter) {
            this.toneFilter.frequency.value = frequency;
        }
    }
    
    // Volume control
    setVolume(volume) {
        this.volume = constrain(volume, 0, 1);
        
        if (this.toneSynth) {
            this.toneSynth.volume.value = Tone.gainToDb(this.volume);
        }
    }
    
    getVolume() {
        return this.volume;
    }
    
    // Microphone control
    startMicrophone() {
        if (this.mic && !this.mic.enabled) {
            this.mic.start();
            console.log('🎤 Microphone started');
        }
    }
    
    stopMicrophone() {
        if (this.mic && this.mic.enabled) {
            this.mic.stop();
            console.log('🔇 Microphone stopped');
        }
    }
    
    // Beat detection (simple)
    detectBeat(threshold = 0.3) {
        return this.currentAmplitude > threshold;
    }
    
    // Frequency analysis helpers
    getDominantFrequency() {
        if (!this.spectrum || this.spectrum.length === 0) return 0;
        
        let maxIndex = 0;
        let maxValue = 0;
        
        for (let i = 0; i < this.spectrum.length; i++) {
            if (this.spectrum[i] > maxValue) {
                maxValue = this.spectrum[i];
                maxIndex = i;
            }
        }
        
        // Convert bin index to frequency
        const nyquist = 22050; // Assuming 44.1kHz sample rate
        return (maxIndex / this.spectrum.length) * nyquist;
    }
    
    // Stop audio engine
    stop() {
        this.stopMicrophone();
        
        if (this.toneSynth) {
            this.toneSynth.releaseAll();
        }
        
        this.initialized = false;
        console.log('🔇 Audio Engine stopped');
    }
    
    // Check if audio is initialized
    isInitialized() {
        return this.initialized;
    }
    
    // Audio visualization helpers
    drawSpectrum(x = 0, y = 0, w = width, h = 100) {
        if (!this.spectrum || this.spectrum.length === 0) return;
        
        push();
        translate(x, y);
        
        const barWidth = w / this.spectrum.length;
        
        for (let i = 0; i < this.spectrum.length; i++) {
            const barHeight = map(this.spectrum[i], 0, 255, 0, h);
            const hue = map(i, 0, this.spectrum.length, 0, 360);
            
            fill(hue, 80, 90, 80);
            noStroke();
            rect(i * barWidth, h - barHeight, barWidth - 1, barHeight);
        }
        
        pop();
    }
    
    drawWaveform(x = 0, y = 0, w = width, h = 100) {
        if (!this.waveform || this.waveform.length === 0) return;
        
        push();
        translate(x, y + h/2);
        
        stroke(120, 80, 100);
        strokeWeight(2);
        noFill();
        
        beginShape();
        for (let i = 0; i < this.waveform.length; i++) {
            const x = map(i, 0, this.waveform.length, 0, w);
            const y = map(this.waveform[i], -1, 1, -h/2, h/2);
            vertex(x, y);
        }
        endShape();
        
        pop();
    }
}