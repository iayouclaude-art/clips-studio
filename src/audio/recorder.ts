// Grabación de voz con el micrófono del móvil (alternativa gratuita y 100% local).

const TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/aac'];

export class MicRecorder {
  private stream: MediaStream | null = null;
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private actx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private buf = new Float32Array(1024);
  startedAt = 0;

  static supported() {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  }

  async start() {
    if (!MicRecorder.supported()) throw new Error('Este navegador no permite grabar audio');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
      });
    } catch {
      throw new Error('No se pudo acceder al micrófono. Revisa los permisos del navegador.');
    }
    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    this.rec = new MediaRecorder(this.stream, mimeType ? { mimeType, audioBitsPerSecond: 128000 } : undefined);
    this.chunks = [];
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.start(250);
    this.startedAt = performance.now();
    this.actx = new AudioContext();
    const srcNode = this.actx.createMediaStreamSource(this.stream);
    this.analyser = this.actx.createAnalyser();
    this.analyser.fftSize = 1024;
    srcNode.connect(this.analyser);
  }

  /** Nivel de entrada 0..1 para el vúmetro. */
  level(): number {
    if (!this.analyser) return 0;
    this.analyser.getFloatTimeDomainData(this.buf);
    let s = 0;
    for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
    return Math.min(1, Math.sqrt(s / this.buf.length) * 4);
  }

  get elapsed() {
    return this.startedAt ? (performance.now() - this.startedAt) / 1000 : 0;
  }

  stop(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.rec) return reject(new Error('No se está grabando'));
      const rec = this.rec;
      rec.onstop = () => {
        const type = rec.mimeType || 'audio/webm';
        this.cleanup();
        resolve(new Blob(this.chunks, { type }));
      };
      rec.stop();
    });
  }

  cancel() {
    try {
      this.rec?.stop();
    } catch {
      /* ignorar */
    }
    this.cleanup();
  }

  private cleanup() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.rec = null;
    this.actx?.close().catch(() => {});
    this.actx = null;
    this.analyser = null;
    this.startedAt = 0;
  }
}
