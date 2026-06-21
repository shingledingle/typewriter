const editor = document.getElementById('editor');
const wordCountEl = document.getElementById('wordCount');
const soundToggle = document.getElementById('soundToggle');

let soundOn = true;
let audioCtx = null;

function ensureCtx(){
    if(!audioCtx){
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if(audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

function clack(variant){
    if(!soundOn) return;
    const ctx = ensureCtx();
    const now = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 0.04;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for(let i = 0; i < bufferSize; i++){
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    const baseFreq = variant === 'space' ? 700 : (variant === 'return' ? 1500 : 2200);
    bandpass.frequency.value = baseFreq + (Math.random() * 400 - 200);
    bandpass.Q.value = 1.1;

    const gain = ctx.createGain();
    const peak = variant === 'space' ? 0.5 : 0.35;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.05);

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = variant === 'space' ? 90 : 140;
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.06, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
}

function ratchetTick(time, volume){
    const ctx = ensureCtx();
    const bufferSize = ctx.sampleRate * 0.012;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for(let i = 0; i < bufferSize; i++){
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.014);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(time);
    noise.stop(time + 0.015);
}

function carriageReturn(){
    if(!soundOn) return;
    const ctx = ensureCtx();
    const now = ctx.currentTime;
    const slideDuration = 0.22;

    const bufferSize = ctx.sampleRate * slideDuration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for(let i = 0; i < bufferSize; i++){
        data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.value = 4;
    bandpass.frequency.setValueAtTime(1400, now);
    bandpass.frequency.exponentialRampToValueAtTime(700, now + slideDuration);
    const slideGain = ctx.createGain();
    slideGain.gain.setValueAtTime(0.0001, now);
    slideGain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    slideGain.gain.exponentialRampToValueAtTime(0.0001, now + slideDuration);
    noise.connect(bandpass);
    bandpass.connect(slideGain);
    slideGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + slideDuration);

    const tickCount = 9;
    for(let i = 0; i < tickCount; i++){
        const t = now + (i / tickCount) * slideDuration * (0.85 - i * 0.01);
        ratchetTick(t, 0.1 + Math.random() * 0.03);
    }

    const clunkTime = now + slideDuration; 
    const clunkBufferSize = ctx.sampleRate * 0.08;
    const clunkBuffer = ctx.createBuffer(1, clunkBufferSize, ctx.sampleRate);
    const clunkData = clunkBuffer.getChannelData(0);
    for(let i = 0; i < clunkBufferSize; i++){
        clunkData[i] = (Math.random() * 2 - 1) * (1 - i / clunkBufferSize);
    }
    const clunkNoise = ctx.createBufferSource();
    clunkNoise.buffer = clunkBuffer;
    const clunkFilter = ctx.createBiquadFilter();
    clunkFilter.type = 'lowpass';
    clunkFilter.frequency.value = 450;
    const clunkGain = ctx.createGain();
    clunkGain.gain.setValueAtTime(0.0001, clunkTime);
    clunkGain.gain.exponentialRampToValueAtTime(0.55, clunkTime + 0.004);
    clunkGain.gain.exponentialRampToValueAtTime(0.0001, clunkTime + 0.1);
    clunkNoise.connect(clunkFilter);
    clunkFilter.connect(clunkGain);
    clunkGain.connect(ctx.destination);
    clunkNoise.start(clunkTime);
    clunkNoise.stop(clunkTime + 0.1);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 100;
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.0001, clunkTime);
    oscGain.gain.exponentialRampToValueAtTime(0.14, clunkTime + 0.006);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, clunkTime + 0.12);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(clunkTime);
    osc.stop(clunkTime + 0.12);
}

function updateWordCount(){
    const text = editor.value.trim();
    const words = text.length === 0 ? 0 : text.split(/\s+/).length;
    wordCountEl.textContent = words === 1 ? '1 word' : words + ' words';
}

editor.addEventListener('keydown', (e) => {
    if(e.key === 'Enter'){
        carriageReturn();
    } else if(e.key === ' '){
        clack('space');
    } else if(e.key.length === 1){
        clack('key');
    } else if(e.key === 'Backspace'){
        clack('key');
    }
});

editor.addEventListener('input', updateWordCount);

soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggle.dataset.on = soundOn;
    soundToggle.textContent = 'Sound: ' + (soundOn ? 'On' : 'Off');
    if(soundOn) ensureCtx();
});

editor.focus();
updateWordCount();

const saveBtn = document.getElementById('saveBtn');
saveBtn.addEventListener('click', () => {
    const text = editor.value;
    const blob = new Blob([text], { type: 'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.href = url;
    a.download = 'typerwriter-' + stamp + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});