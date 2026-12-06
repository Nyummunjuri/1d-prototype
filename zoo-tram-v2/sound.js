import { loaded } from "./load-state.js";
import { FEEDING } from "./feeding.js";
export class ZooSound {
  constructor() {
    this.context = null;
    this.buffers = {};
    this.sources = new Set();
    this.muted = false;
    this.ready = false;
    this.played = [];
    this.errors = [];
    this.files = {
      busy: "ui-busy.ogg",
      tap: "ui-tap.ogg",
      open: "ui-open.ogg",
      close: "ui-close.ogg",
      roar: "lion-roar.ogg",
      cheer: "crowd-cheer.ogg",
      coin: "coin-reward.ogg",
      zebra: "zebra-call.ogg",
      giraffe: "giraffe-call.ogg",
      capybara: "capybara-call.ogg",
      hyrax: "hyrax-call.ogg",
      raccoon: "raccoon-call.ogg",
      bite: "feeding-bite.ogg",
      place: "food-place.ogg",
      bgm: "bgm-soft-daylight.ogg",
    };
    this.musicSource = null;
    this.musicGain = null;
    this.musicVolume = 0.18;
    this.downloads = Object.entries(this.files).map(async ([key, file]) => [
      key,
      await fetch("./assets/audio/" + file).then((r) => {
        if (!r.ok) throw Error("Audio " + file);
        return r.arrayBuffer().then(bytes => { loaded("audio:" + key); return bytes; });
      }),
    ]);
    this.downloads.forEach((p) => p.catch(() => {}));
  }
  async unlock() {
    try {
      if (!this.context) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        this.context = new AudioContext();
      }
      if (this.context.state === "suspended") await this.context.resume();
      if (!this.loading)
        this.loading = Promise.allSettled(
          this.downloads.map(async (task) => {
            const [key, bytes] = await task;
            this.buffers[key] = await this.context.decodeAudioData(bytes);
          }),
        ).then((results) => {
          this.errors = results
            .filter((r) => r.status === "rejected")
            .map((r) => String(r.reason));
          this.ready = true;
        });
      await this.loading;
    } catch (error) {
      this.error = String(error);
    }
  }
  play(name, volume = 0.4, delay = 0, rate = 1) {
    if (
      this.muted ||
      !this.ready ||
      this.context.state !== "running" ||
      !this.buffers[name]
    )
      return;
    if (this.sources.size >= 16) {
      const oldest = this.sources.values().next().value;
      try {
        oldest.stop();
      } catch {}
      this.sources.delete(oldest);
    }
    const source = this.context.createBufferSource(),
      gain = this.context.createGain();
    source.buffer = this.buffers[name];
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain).connect(this.context.destination);
    this.sources.add(source);
    source.onended = () => {
      this.sources.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(this.context.currentTime + delay);
    this.played.push(name);
    if (this.played.length > 48) this.played.shift();
  }
  // 2.9.8 · clock tick for the last seconds of a day, synthesised (no file)
  tick(volume = 0.25, tock = false) {
    if (this.muted || !this.context || this.context.state !== "running") return;
    const c = this.context,
      now = c.currentTime,
      osc = c.createOscillator(),
      body = c.createOscillator(),
      gain = c.createGain();
    osc.type = "square";
    osc.frequency.value = tock ? 1500 : 1900;
    body.type = "sine";
    body.frequency.value = tock ? 620 : 760;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    body.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    body.start(now);
    osc.stop(now + 0.07);
    body.stop(now + 0.07);
    body.onended = () => gain.disconnect();
    this.played.push("tick");
    if (this.played.length > 48) this.played.shift();
  }
  reward(mood, station, near = true) {
    const attenuation = near ? 1 : 0.2,
      count = mood === "show" ? 3 : mood === "happy" ? 2 : 1;
    const voice = FEEDING[station].voice;
    if (station !== 0 || mood === "show")
      this.play(
        voice,
        (mood === "show" ? 0.36 : 0.22) * attenuation,
        0,
        mood === "bored" ? 0.95 : 1,
      );
    for (let i = 0; i < count; i++)
      this.play(
        "coin",
        (mood === "show" ? 0.26 : 0.18) * attenuation,
        (mood === "bored" ? 0.08 : 0.3) + i * 0.12,
        1 + i * 0.12,
      );
    if (mood === "show") this.play("cheer", 0.24 * attenuation, 0.22);
    else if (mood === "happy") this.play("cheer", 0.1 * attenuation, 0.2);
  }
  // Background music: one seamless 16 s loop, quieter than the effects.
  // Called every frame; it only starts or stops the loop when the wish changes.
  updateMusic(want) {
    const can =
      want &&
      !this.muted &&
      this.ready &&
      this.context?.state === "running" &&
      !!this.buffers.bgm;
    if (can && !this.musicSource) {
      const source = this.context.createBufferSource(),
        gain = this.context.createGain(),
        now = this.context.currentTime;
      source.buffer = this.buffers.bgm;
      source.loop = true;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(this.musicVolume, now + 0.8);
      source.connect(gain).connect(this.context.destination);
      source.start(now, this.musicOffset || 0);
      this.musicStarted = now - (this.musicOffset || 0);
      this.musicSource = source;
      this.musicGain = gain;
    } else if (!can && this.musicSource) this.stopMusic();
  }
  stopMusic(fade = 0.25) {
    const source = this.musicSource,
      gain = this.musicGain;
    if (!source) return;
    this.musicSource = this.musicGain = null;
    try {
      const now = this.context.currentTime,
        length = source.buffer.duration;
      // Resume from the same spot after a pause instead of restarting the loop.
      this.musicOffset = (now - this.musicStarted) % length;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + fade);
      source.stop(now + fade + 0.02);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
      };
    } catch {}
  }
  stop() {
    for (const source of this.sources) {
      try {
        source.stop();
      } catch {}
    }
    this.sources.clear();
  }
  toggle() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stop();
      this.stopMusic(0.1);
    }
    return this.muted;
  }
}
