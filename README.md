# P5.js Creative Coding Framework 🎨

A comprehensive creative coding environment built with p5.js, featuring graphics programming, audio synthesis, and interactive visual effects.

## Features ✨

- **Interactive Graphics**: Mouse-responsive drawing with trails and effects
- **Audio Integration**: Sound synthesis with Tone.js and p5.sound
- **Particle Systems**: Dynamic particle effects and animations
- **Generative Art**: Autonomous agents and procedural patterns
- **Audio Visualization**: Real-time spectrum and waveform display
- **Multiple Presets**: Ready-to-use creative scenarios

## Quick Start 🚀

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Open Browser**: Navigate to `http://localhost:5173/`

## Controls 🎮

### Keyboard Shortcuts
- `S` - Save current frame as image
- `C` - Clear canvas
- `F` - Toggle fullscreen
- `Space` - Toggle audio engine
- `1-4` - Switch between presets

### Mouse Interaction
- **Click and Drag**: Interactive drawing (varies by preset)
- **Mouse Position**: Influences particle generation and effects

## Presets 🎨

1. **Interactive** - Mouse-responsive drawing with sparkles
2. **Particles** - Dynamic particle system with explosions
3. **Waves** - Audio visualization with spectrum analysis
4. **Generative** - Autonomous agents creating organic patterns

## Project Structure 📁

```
p5js-practice/
├── index.html          # Main HTML file with UI
├── js/
│   ├── main.js         # Core p5.js setup and coordination
│   ├── audio-engine.js # Audio synthesis and analysis
│   ├── graphics-engine.js # Advanced visual effects
│   └── presets.js      # Creative coding scenarios
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## Audio Features 🎵

- **Sound Synthesis**: Generate tones, chords, and melodies
- **Audio Analysis**: Real-time FFT and amplitude detection
- **Effects Processing**: Reverb, filters, and modulation
- **Microphone Input**: Live audio visualization (with permission)

## Graphics Capabilities 🖼️

- **Particle Systems**: Customizable particles with physics
- **Trail Effects**: Motion blur and path visualization
- **Procedural Patterns**: Fractals, mandalas, and geometric shapes
- **Audio-Reactive Visuals**: Graphics that respond to sound

## Customization 🛠️

The framework is designed to be easily extensible:

- **Add New Presets**: Create new scenarios in `presets.js`
- **Custom Effects**: Extend the graphics engine with new visual effects
- **Audio Processing**: Add new synthesis methods to the audio engine
- **UI Modifications**: Customize the interface in `index.html`

## Tips for Creative Coding 💡

1. **Start Simple**: Begin with basic shapes and gradually add complexity
2. **Use Randomness**: `random()` and `noise()` create organic variations
3. **Layer Effects**: Combine multiple visual elements for rich compositions
4. **Audio Integration**: Let sound drive your visuals for dynamic experiences
5. **Save Your Work**: Use `S` key to capture interesting moments

## Troubleshooting 🔧

- **Audio Issues**: Click "Start Audio" button to enable audio features
- **Performance**: Reduce particle count or simplify effects for better performance
- **Browser Compatibility**: Use modern browsers with WebGL support

## Technologies Used 🔧

- [p5.js](https://p5js.org/) - Creative coding library
- [Tone.js](https://tonejs.github.io/) - Audio synthesis
- [Vite](https://vitejs.dev/) - Development server
- HTML5 Canvas & Web Audio API

## License 📄

MIT License - Feel free to use and modify for your creative projects!

---

**Happy Creative Coding!** 🎨✨

Explore, experiment, and create amazing visual experiences!