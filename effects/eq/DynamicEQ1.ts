import Tone from "https://cdnjs.cloudflare.com/ajax/libs/tone/15.1.22/Tone.js";

export enum FilterType {
  lowpass,
  highpass,
  bandpass,
  lowshelf,
  highshelf,
  notch,
  allpass,
  peaking
}

export enum FilterRolloff {
  "-12",
  "-24",
  "-48",
  "-96"
}

export interface EQBandConfiguration {
  type: string,
  frequency: Tone.Frequency,
  gain: Number,
  rolloff: Number,
  Q: Tone.Positive,
  sidechainAmount: Number
}

export interface DynamicEQOptions {
  eqBands: EQBandConfiguration[];
}

class EQBand {
  constructor(configuration: EQBandConfiguration) {
    this._filter = new Tone.Filter();
    this._filter.frequency = configuration.frequency;
    this._filter.type = configuration.type;
    this._filter.rolloff = configuration.rolloff;
    this._filter.gain = configuration.gain;
    this._filter.Q = configuration.Q;
    this._sidechainInput = new Tone.Gain(this._sidechainAmount);
    this._sidechainFollower = new Tone.Follower();
    this._filterGain = new Tone.Gain();
    this._filterGain.connect(this._filter.gain);
  }
  
  get filter() { return this._filter; }
  get sidechainInput() { return this._sidechainInput; }

}

export class DynamicEQ {
  _eqBands: EQBand[] = [];
  
  constructor(options?: DynamicEQOptions) {
    if (options && options.eqBands)
     this._eqBands = options.eqBands;
  }
}