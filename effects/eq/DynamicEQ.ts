

export interface SidechainBandOptions {
  frequency?: Tone.Unit.Frequency;
  type?: "peaking" | "lowshelf" | "highshelf";
  Q?: number;
  defaultGain?: number;     // Resting gain in dB
  sidechainAmount?: number; // Max boost (+dB) or duck (-dB)
  smoothing?: Tone.Unit.Time; // Envelope follower response time
}

export class SidechainEQBand {
  readonly input: Tone.Filter;
  readonly output: Tone.Filter;
  readonly sidechainInput: Tone.Gain;

  private follower: Tone.Follower;
  private amount: Tone.Multiply;
  private baseGain: Tone.Add;

  constructor(options: SidechainBandOptions = {}) {
    const {
      frequency = 1000,
      type = "peaking",
      Q = 1,
      defaultGain = 0,
      sidechainAmount = -12,
      smoothing = 0.05,
    } = options;

    // 1. Main audio path
    this.input = new Tone.Filter({ frequency, type, Q, gain: defaultGain });
    this.output = this.input;

    // 2. Sidechain control path
    this.sidechainInput = new Tone.Gain(1);
    this.follower = new Tone.Follower(smoothing);
    this.amount = new Tone.Multiply(sidechainAmount);
    this.baseGain = new Tone.Add(defaultGain);

    // 3. Wire sidechain control signal -> filter.gain
    this.sidechainInput.chain(
      this.follower,
      this.amount,
      this.baseGain,
      this.input.gain
    );
  }

  /** Resting EQ gain in dB (replaces setting filter.gain.value directly) */
  get defaultGain(): number {
    return this.baseGain.value;
  }
  set defaultGain(db: number) {
    this.baseGain.value = db;
  }

  /** Sidechain depth in dB (negative = duck, positive = boost) */
  get sidechainAmount(): number {
    return this.amount.value;
  }
  set sidechainAmount(db: number) {
    this.amount.value = db;
  }

  /** Optional helper if you prefer passing a source node directly */
  connectSidechain(source: Tone.ToneAudioNode): void {
    source.connect(this.sidechainInput);
  }

  dispose(): void {
    this.input.dispose();
    this.sidechainInput.dispose();
    this.follower.dispose();
    this.amount.dispose();
    this.baseGain.dispose();
  }
}

export class DynamicEQ {
  private _eqBands: SidechainEQBand[] = [];
  private readonly input: Tone.Gain = new Tone.Gain();
  private readonly output: Tone.Gain = new Tone.Gain();
  
  constructor(options?: DynamicEQOptions) {
    if (options && options.eqBands)
     this._eqBands = options.eqBands;
     
    this.reconnectBands();
  }
  
  get eqBands() { return this._eqBands; }
  get input() { return this._input; }
  get output() { return this._output; }
  
  connect(destination: Tone.AudioNode) {
    this._output.connect(destination);
  }
  
  dispose(): void {
    this.input.dispose();
    this.output.dispose();
    this._eqBands.forEach(band => band.dispose());
  }
  
  private reconnectBands() {
    this._eqBands.forEach(band => {
      this._input.connect(band.input);
      band.output.connect(this._output);
    });
  }
}