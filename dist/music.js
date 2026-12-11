'use strict';

function createSoundtrack() {
  const scores = {
    title: {
      bpm:94, chords:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],
      melody:[[12,0],[19,6],[17,12],[15,18],[12,24],[10,29]]
    },
    flight: {
      bpm:126, chords:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5],[0,3,7],[-4,0,3],[-7,-4,0],[-2,2,5]],
      melody:[[12,0],[15,3],[19,6],[17,10],[15,13],[12,16],[19,22],[22,26],[19,28]]
    },
    boss: {
      bpm:153, chords:[[0,3,7],[0,3,6],[1,4,8],[-2,1,5]],
      melody:[[12,0],[18,2],[19,4],[13,7],[12,8],[15,11],[10,14],[12,16],[18,18],[19,20],[22,23],[24,26],[22,29],[15,30]]
    }
  };
  const scaleByZone=[0,2,-2,3,-3,0,1,-1];
  const hz=midi=>440*2**((midi-69)/12);
  let track=null;
  let output, noise, step=0, next=0;

  function note(audio,time,midi,duration,volume,type,slide=0) {
    const voice=audio.createOscillator();
    const envelope=audio.createGain();
    voice.type=type;
    voice.frequency.setValueAtTime(hz(midi),time);
    if(slide) voice.frequency.exponentialRampToValueAtTime(hz(midi+slide),time+duration*.7);
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(volume,time+.009);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
    voice.connect(envelope); envelope.connect(output);
    voice.start(time); voice.stop(time+duration+.012);
  }

  function percussion(audio,time,open) {
    const source=audio.createBufferSource(), envelope=audio.createGain(), filter=audio.createBiquadFilter();
    const length=open?.15:.05;
    source.buffer=noise;
    filter.type='highpass'; filter.frequency.value=open?2050:6500;
    envelope.gain.setValueAtTime(open?.13:.075,time);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+length);
    source.connect(filter); filter.connect(envelope); envelope.connect(output);
    source.start(time,0,length);
  }

  function renderStep(audio,time,zone,part) {
    const score=scores[part], root=50+(scaleByZone[zone]||0);
    const position=step%16, measure=Math.floor(step/16);
    const chord=score.chords[measure%score.chords.length];
    const beat=60/score.bpm, pulse=beat/4;

    if (position===0) for(const voice of chord) {
      note(audio,time,root+12+voice,beat*3.85,.026,'sine');
      if(part==='title') note(audio,time,root+24+voice,beat*3.6,.012,'triangle');
    }
    if ([0,3,6,8,11,14].includes(position)) {
      const bass=root-12+chord[position===6||position===14?2:0];
      note(audio,time,bass,pulse*2.6,.18,'triangle');
      if(part==='boss') note(audio,time,bass+12,pulse*1.4,.038,'sawtooth');
    }
    if (position%2===0) {
      const offset=chord[(position/2+measure)%chord.length];
      note(audio,time,root+24+offset,pulse*1.55,part==='title'?.031:.022,'triangle');
    }
    const motif=score.melody.find(([,at])=>at===step%32);
    if (motif) {
      const noteOffset=motif[0]+(measure%4>=2?3:0);
      note(audio,time,root+12+noteOffset,pulse*3.8,.079,'triangle');
      if(part!=='title') note(audio,time+.009,root+12+noteOffset,pulse*2.5,.017,'square');
    }
    if(part!=='title') {
      if(position===0||position===8||(part==='boss'&&position===14)) note(audio,time,35,.19,.20,'sine',-21);
      if(position%2===0) percussion(audio,time,position===4||position===12);
    }
    step=(step+1)%128;
    next+=pulse;
  }

  return {
    update(audio,part,zone=0) {
      if(!audio || audio.state!=='running') return;
      const key=part===null?null:part+zone;
      const now=audio.currentTime;
      if(key!==track) {
        if(output) {
          const previous=output;
          previous.gain.cancelScheduledValues(now);
          previous.gain.setTargetAtTime(.0001,now,.055);
          setTimeout(()=>previous.disconnect(),380);
        }
        track=key; output=null;
        if(key===null) return;
        if(!noise) {
          noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.2),audio.sampleRate);
          const data=noise.getChannelData(0);
          for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
        }
        output=audio.createGain();
        output.gain.setValueAtTime(.0001,now);
        output.gain.setTargetAtTime(.38,now,.1);
        output.connect(audio.destination);
        next=now+.045;step=0;
      }
      if(!output) return;
      if(next<now) next=now+.015;
      while(next<now+.14) renderStep(audio,next,zone,part);
    }
  };
}

