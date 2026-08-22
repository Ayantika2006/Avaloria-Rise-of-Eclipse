// ============================================================
// AudioManager
//
// Central, scene-independent controller for music and SFX.
//
// Two independent global settings, each normalized 0..1:
//   musicVolume / sfxVolume
// plus a mute flag per bus. All four persist to localStorage so
// settings survive scene transitions and full page reloads.
//
// Music: owns a single Phaser sound so background music is never
// duplicated across scene changes. playMusic() is idempotent for
// the same track; stopMusic() is only called when a scene wants
// silence (e.g. Game Over / Victory).
//
// SFX: owns the shared WebAudio gain buses (sfx + ui) that
// SfxManager routes its procedural sounds through, so a single
// change instantly affects every current and future SFX.
// ============================================================

import GameConfig from "../data/GameConfig.js";

const STORE = {
    musicVolume: "avaloria_music_volume",
    sfxVolume: "avaloria_sfx_volume",
    musicMuted: "avaloria_music_muted",
    sfxMuted: "avaloria_sfx_muted"
};

class AudioManager {

    constructor() {

        this.musicVolume = GameConfig.audio.music;
        this.sfxVolume = GameConfig.audio.sfx;
        this.musicMuted = false;
        this.sfxMuted = false;

        this.music = null;
        this.musicKey = null;

        this.buses = null;

        this._load();

    }

    // ----------------------------------------------------------
    // Persistence
    // ----------------------------------------------------------

    _read(key, fallback) {

        try {

            const raw = localStorage.getItem(key);

            if (raw === null) return fallback;

            if (typeof fallback === "boolean") {
                return raw === "1";
            }

            const n = parseFloat(raw);

            return isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback;

        } catch (e) {
            return fallback;
        }
    }

    _load() {

        this.musicVolume = this._read(STORE.musicVolume, GameConfig.audio.music);
        this.sfxVolume = this._read(STORE.sfxVolume, GameConfig.audio.sfx);
        this.musicMuted = this._read(STORE.musicMuted, false);
        this.sfxMuted = this._read(STORE.sfxMuted, false);

    }

    _save() {

        try {

            localStorage.setItem(STORE.musicVolume, String(this.musicVolume));
            localStorage.setItem(STORE.sfxVolume, String(this.sfxVolume));
            localStorage.setItem(STORE.musicMuted, this.musicMuted ? "1" : "0");
            localStorage.setItem(STORE.sfxMuted, this.sfxMuted ? "1" : "0");

        } catch (e) { /* storage unavailable */ }
    }

    // ----------------------------------------------------------
    // Effective (mute-aware) levels
    // ----------------------------------------------------------

    get effectiveMusicVolume() {
        return this.musicMuted ? 0 : this.musicVolume;
    }

    get effectiveSfxVolume() {
        return this.sfxMuted ? 0 : this.sfxVolume;
    }

    // ----------------------------------------------------------
    // Setters — apply immediately and persist
    // ----------------------------------------------------------

    setMusicVolume(v) {

        this.musicVolume = Math.min(1, Math.max(0, v));
        this._save();
        this.updateMusicVolume();

    }

    setSfxVolume(v) {

        this.sfxVolume = Math.min(1, Math.max(0, v));
        this._save();
        this.applySfxVolumes();

    }

    setMusicMuted(muted) {

        this.musicMuted = !!muted;
        this._save();
        this.updateMusicVolume();

    }

    setSfxMuted(muted) {

        this.sfxMuted = !!muted;
        this._save();
        this.applySfxVolumes();

    }

    // ----------------------------------------------------------
    // Shared WebAudio buses for procedural SFX
    // ----------------------------------------------------------

    ensureBuses(scene) {

        if (this.buses) return this.buses;

        const ctx = scene.sound && scene.sound.context;

        if (!ctx || ctx.state === "closed") return null;

        try {

            const masterGain = ctx.createGain();
            masterGain.gain.value = 1;
            masterGain.connect(ctx.destination);

            const sfxBus = ctx.createGain();
            sfxBus.connect(masterGain);

            const uiBus = ctx.createGain();
            uiBus.connect(masterGain);

            this.buses = { masterGain, sfxBus, uiBus };

            this.applySfxVolumes();

            return this.buses;

        } catch (e) {
            return null;
        }
    }

    applySfxVolumes() {

        if (!this.buses) return;

        const v = this.effectiveSfxVolume;

        this.buses.sfxBus.gain.value = v;
        this.buses.uiBus.gain.value = v;

    }

    // ----------------------------------------------------------
    // Music lifecycle (single owning instance, never duplicated)
    // ----------------------------------------------------------

    playMusic(scene, key = "cyberpunkMusic") {

        if (!scene || !scene.sound) return;

        if (this.music && !this.music.isStopped && this.musicKey === key) {
            this.updateMusicVolume();
            return;
        }

        this.stopMusic();

        try {

            this.music = scene.sound.add(key, {
                volume: this.effectiveMusicVolume,
                loop: true
            });

            this.musicKey = key;
            this.music.play();
            this.updateMusicVolume();

        } catch (e) {
            this.music = null;
            this.musicKey = null;
        }
    }

    stopMusic() {

        if (!this.music) return;

        try {
            this.music.stop();
            this.music.destroy();
        } catch (e) { /* already gone */ }

        this.music = null;
        this.musicKey = null;

    }

    updateMusicVolume() {

        if (this.music) {
            this.music.setVolume(this.effectiveMusicVolume);
        }

    }

}

const instance = new AudioManager();

export default instance;
