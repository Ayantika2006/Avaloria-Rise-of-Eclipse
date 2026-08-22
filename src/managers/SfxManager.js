// ============================================================
// SfxManager
//
// Procedural sound effects synthesized at runtime with the Web
// Audio API (no audio files needed). Every sound is routed
// through the shared AudioManager SFX buses, so all SFX (game
// and UI) respect the single global sfxVolume setting live.
// Falls back silently when no AudioContext is available (e.g.
// headless / unsupported environments).
// ============================================================

import AudioManager from "./AudioManager.js";

export default class SfxManager {

    constructor(scene) {

        this.scene = scene;

        this.ctx = (scene.sound && scene.sound.context) || null;

        const buses = AudioManager.ensureBuses(scene);

        this.enabled = !!this.ctx && this.ctx.state !== "closed" && !!buses;

        this.sfxBus = buses ? buses.sfxBus : null;
        this.uiBus = buses ? buses.uiBus : null;
        this.master = this.sfxBus;

        this.applyVolumes();

    }

    // Applies the shared global sfxVolume to every SFX bus.
    applyVolumes() {

        if (!this.enabled) return;

        AudioManager.applySfxVolumes();

    }

    // ------------------------------------------------------------
    // Core synth helpers
    // ------------------------------------------------------------

    _tone({ type = "sine", from = 440, to = from, dur = 0.12, vol = 0.12, attack = 0.004, bus = null }) {

        if (!this.enabled) return;

        try {

            const ctx = this.ctx;
            const t0 = ctx.currentTime;

            const osc = ctx.createOscillator();
            const g = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(Math.max(1, from), t0);
            if (to !== from) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
            }

            g.gain.setValueAtTime(0.0001, t0);
            g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

            osc.connect(g);
            g.connect(bus || this.master);

            osc.start(t0);
            osc.stop(t0 + dur + 0.03);

        } catch (e) { /* silent */ }
    }

    _noise({ dur = 0.1, vol = 0.1, from = 600, to = 200, bus = null }) {

        if (!this.enabled) return;

        try {

            const ctx = this.ctx;
            const t0 = ctx.currentTime;
            const n = Math.max(1, Math.floor(ctx.sampleRate * dur));

            const buf = ctx.createBuffer(1, n, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < n; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / n);
            }

            const src = ctx.createBufferSource();
            src.buffer = buf;

            const filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(from, t0);
            filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
            filter.Q.value = 1.2;

            const g = ctx.createGain();
            g.gain.setValueAtTime(vol, t0);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

            src.connect(filter);
            filter.connect(g);
            g.connect(bus || this.master);

            src.start(t0);

        } catch (e) { /* silent */ }
    }

    // ------------------------------------------------------------
    // Footsteps (soft scuffs, pitched up slightly with speed)
    // ------------------------------------------------------------

    footstep(speedRatio = 0.5) {

        const p = 0.5 + speedRatio * 0.5;

        this._noise({ dur: 0.055, vol: 0.07, from: 650 * p, to: 280 });

        this._tone({ type: "sine", from: 120 * p, to: 70 * p, dur: 0.05, vol: 0.04 });
    }

    // ------------------------------------------------------------
    // Movement
    // ------------------------------------------------------------

    jump() {

        this._tone({ type: "sine", from: 240, to: 520, dur: 0.16, vol: 0.16 });
    }

    land(impact = 0.5) {

        this._noise({ dur: 0.10, vol: 0.16 + impact * 0.08, from: 420, to: 80 });

        this._tone({ type: "sine", from: 110, to: 55, dur: 0.12, vol: 0.14 + impact * 0.06 });
    }

    dash() {

        this._noise({ dur: 0.16, vol: 0.14, from: 350, to: 1300 });

        this._tone({ type: "sine", from: 220, to: 480, dur: 0.16, vol: 0.08 });
    }

    // ------------------------------------------------------------
    // Combat
    // ------------------------------------------------------------

    attack() {

        this._noise({ dur: 0.16, vol: 0.18, from: 1600, to: 350 });

        this._tone({ type: "triangle", from: 300, to: 160, dur: 0.12, vol: 0.07 });
    }

    enemyHit() {

        this._noise({ dur: 0.06, vol: 0.18, from: 900, to: 300 });

        this._tone({ type: "square", from: 230, to: 120, dur: 0.09, vol: 0.13 });
    }

    playerHurt() {

        this._noise({ dur: 0.12, vol: 0.20, from: 500, to: 150 });

        this._tone({ type: "square", from: 190, to: 85, dur: 0.20, vol: 0.16 });
    }

    enemyDeath() {

        this._noise({ dur: 0.28, vol: 0.18, from: 420, to: 55 });

        this._tone({ type: "sawtooth", from: 180, to: 42, dur: 0.30, vol: 0.13 });

        this._tone({ type: "sine", from: 660, to: 990, dur: 0.14, vol: 0.06, attack: 0.08 });
    }

    death() {

        this._tone({ type: "sawtooth", from: 420, to: 60, dur: 0.70, vol: 0.16 });

        this._noise({ dur: 0.50, vol: 0.10, from: 600, to: 100 });
    }

    // ------------------------------------------------------------
    // UI (routed through the shared ui bus; respects sfxVolume)
    // ------------------------------------------------------------

    uiHover() {

        this._tone({ type: "sine", from: 620, to: 880, dur: 0.05, vol: 0.07, bus: this.uiBus });
    }

    uiClick() {

        this._noise({ dur: 0.04, vol: 0.05, from: 1400, to: 700, bus: this.uiBus });

        this._tone({ type: "triangle", from: 520, to: 300, dur: 0.09, vol: 0.13, bus: this.uiBus });

        this._tone({ type: "sine", from: 1040, to: 1240, dur: 0.06, vol: 0.07, attack: 0.02, bus: this.uiBus });
    }

    uiOpen() {

        this._tone({ type: "sine", from: 440, to: 880, dur: 0.12, vol: 0.10, bus: this.uiBus });
    }

    uiClose() {

        this._tone({ type: "sine", from: 660, to: 330, dur: 0.11, vol: 0.10, bus: this.uiBus });
    }

    // ------------------------------------------------------------
    // Collectibles / portal
    // ------------------------------------------------------------

    collect() {

        this._tone({ type: "sine", from: 880, to: 1760, dur: 0.11, vol: 0.20 });

        this._tone({ type: "sine", from: 1320, to: 1980, dur: 0.12, vol: 0.13, attack: 0.05 });

        this._tone({ type: "triangle", from: 2200, to: 2600, dur: 0.10, vol: 0.05, attack: 0.03 });
    }

    deny() {

        this._tone({ type: "square", from: 150, to: 110, dur: 0.13, vol: 0.14 });
    }

    portal() {

        this._noise({ dur: 0.60, vol: 0.14, from: 250, to: 2400 });

        this._tone({ type: "sine", from: 300, to: 900, dur: 0.55, vol: 0.14 });
    }

    victory() {

        const notes = [523.25, 659.25, 783.99, 1046.50];

        notes.forEach((freq, i) => {

            this.scene.time.delayedCall(i * 130, () => {
                this._tone({ type: "sine", from: freq, to: freq * 1.02, dur: 0.34, vol: 0.16, attack: 0.01 });
                this._tone({ type: "triangle", from: freq * 2, to: freq * 2.02, dur: 0.26, vol: 0.07, attack: 0.02 });
            });
        });
    }

}
