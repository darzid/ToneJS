import { SidechainEQBand } from './DynamicEQ';

var init = false;

document.getElementById("initBtn").onclick = async () => {
  try {
    
    console.log("start")
    if (!init) {
      await Tone.start();
      Tone.Transport.bpm.value = 145;
      init = true;
      console.log("initialized")
    }
    
    const kickSynth = new Tone.MembraneSynth({
      pitchDecay: 0.01,
      octaves: 5.5,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.21, sustain: 0.0, release: 0.04 }
    });
    kickSynth.toDestination();
    
    document.getElementById("kickBtn").onclick = () => {
      kick.start();
      //kickSynth.triggerAttackRelease(100, '16n', 0, 0.95);
      console.log("kicked")
    };
  
    document.getElementById("bassBtn").onclick = () => {
      bass.start();
      //kickSynth.triggerAttackRelease(100, '16n', 0, 0.95);
      console.log("bassed")
    };
    
    
    const bass = new Tone.Player("Bass E2.wav");
    const kick = new Tone.Player("909Kick.wav");
    console.log("loaded")

    const lowBand = new SidechainEQBand({
      frequency: 120,
      type: "peaking",
      Q: 1.5,
      defaultGain: -20,       // +2 dB resting boost
      sidechainAmount: -30, // Ducks down toward -8 dB when kick hits
      smoothing: 0.04,
    });
    console.log("lowband")
    
    function updateValueOutput(slider) {
      slider.parentElement.querySelector(`output[for="${slider.id}"]`).innerText = slider.value;
    }
    
    document.getElementById("filter-freq").oninput = (e) => {
      lowBand.input.frequency.value = e.target.value;
      updateValueOutput(e.target);
    }
    updateValueOutput(document.getElementById("filter-freq"));
    
    document.getElementById("filter-Q").oninput = (e) => {
      lowBand.input.Q.value = e.target.value;
      updateValueOutput(e.target);
    }
    updateValueOutput(document.getElementById("filter-Q"));
    
    document.getElementById("filter-gain").oninput = (e) => {
      lowBand.defaultGain = e.target.value;
      updateValueOutput(e.target);
    }
    updateValueOutput(document.getElementById("filter-gain"));
    
    document.getElementById("sc-amount").oninput = (e) => {
      lowBand.sidechainAmount = e.target.value;
      updateValueOutput(e.target);
    }
    updateValueOutput(document.getElementById("sc-amount"));
    
    bass.volume.value = -6;
    bass.connect(lowBand.input);
    
    kick.toDestination();
    kick.connect(lowBand.sidechainInput);
    
    lowBand.output.connect(Tone.getDestination());
    
    console.log("connected")
    
    const loop = new Tone.Loop(function(time) {
      kick.start(0);
      bass.start("+0.1", 0, "32n");
      bass.start("+0.2", 0, "32n");
      bass.start("+0.3", 0, "32n");
    }, "0:1:0");
    
    document.getElementById("startStopBtn").onclick = (e) => {
      if (e.target.innerText == "Start") {
        loop.start();
        Tone.Transport.start();
        e.target.innerText = "Stop";
      } else {
        loop.stop();
        Tone.Transport.stop();
        e.target.innerText = "Start";
      }
      
    };
  }
  catch (err) {
    console.error(err);
  }
}


/*
const lowBand = new SidechainEQBand({
  frequency: 80,
  type: "peaking",
  Q: 1.5,
  defaultGain: 2,       // +2 dB resting boost
  sidechainAmount: -10, // Ducks down toward -8 dB when kick hits
  smoothing: 0.04,
});
*/
// Main audio path
//bass.toDestination();

//bass.chain(lowBand.input, Tone.getDestination());

// Sidechain trigger path (kick can also go to destination as normal)
//kick.connect(lowBand.sidechainInput);
//kick.toDestination();

