import { $, loadSetting, saveSetting, notify, symbol } from './ui.js';

const tracks = [
  { title: 'Sunset Drive', file: 'sunset', length: 97, art: 'twilight' },
  { title: 'Summer Local', file: 'summer', length: 82, art: 'summer' },
  { title: 'After Midnight', file: 'night', length: 109, art: 'night' }
];
const audio = new Audio();
audio.preload = 'metadata';
audio.volume = loadSetting('volume', .55);
let track = 0;
let panel;
const fmt = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

function updateTime() {
  if (!panel) return;
  const length = audio.duration || tracks[track].length;
  const slider = $('input', panel);
  slider.value = Math.round(audio.currentTime * 1000 / length);
  slider.style.setProperty('--progress', slider.value / 10 + '%');
  $('.elapsed', panel).textContent = fmt(audio.currentTime);
  $('.duration', panel).textContent = fmt(length);
}
function setButton() {
  if (!panel) return;
  const play = $('.play', panel);
  play.title = audio.paused ? '播放' : '暂停';
  play.setAttribute('aria-label', play.title);
  play.replaceChildren(symbol(audio.paused ? 'play' : 'pause'));
  panel.classList.toggle('playing', !audio.paused);
}
async function start() {
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') notify('无法播放这首曲子，请稍后再试。');
  }
}
function select(index, autoPlay) {
  track = (index + tracks.length) % tracks.length;
  const song = tracks[track];
  audio.src = 'assets/music/' + song.file + '.mp3';
  $('.song', panel).textContent = song.title;
  $('.sleeve', panel).dataset.scene = song.art;
  updateTime();
  setButton();
  if (autoPlay) start();
}
audio.addEventListener('play', setButton);
audio.addEventListener('pause', setButton);
audio.addEventListener('timeupdate', updateTime);
audio.addEventListener('loadedmetadata', updateTime);
audio.addEventListener('ended', () => { if (panel) select(track + 1, true); });

export function player(win) {
  panel = win.pane;
  panel.append($('#player-ui').content.cloneNode(true));
  select(track, false);
  $('.play', panel).onclick = () => audio.paused ? start() : audio.pause();
  for (const [name, step] of [['prev', -1], ['next', 1]]) {
    const key = $('.' + name + '-track', panel);
    key.append(symbol(name));
    key.onclick = () => select(track + step, true);
  }
  $('input', panel).oninput = e => {
    audio.currentTime = e.target.value / 1000 * (audio.duration || tracks[track].length);
    updateTime();
  };
  win.onClose = () => {
    audio.pause();
    panel = undefined;
  };
}

function updateSound() {
  $('#sound').replaceChildren(symbol(audio.muted || !audio.volume ? 'muted' : 'volume'));
}
export function volumeControls(popup) {
  popup.innerHTML = '<label>音量 <output></output></label><div class="volume"><button aria-label="切换静音"></button><input type="range" aria-label="音量" min="0" max="100"></div>';
  const key = $('button', popup);
  const slider = $('input', popup);
  function refresh() {
    slider.value = audio.muted ? 0 : Math.round(audio.volume * 100);
    $('output', popup).value = slider.value + '%';
    slider.style.setProperty('--progress', slider.value + '%');
    key.replaceChildren(symbol(Number(slider.value) ? 'volume' : 'muted'));
    key.title = Number(slider.value) ? '静音' : '取消静音';
  }
  slider.oninput = () => {
    audio.muted = false;
    audio.volume = slider.value / 100;
    saveSetting('volume', audio.volume);
    refresh();
  };
  key.onclick = () => {
    if (!audio.volume) {
      audio.volume = .55;
      audio.muted = false;
      saveSetting('volume', audio.volume);
    } else audio.muted = !audio.muted;
    refresh();
  };
  refresh();
}
audio.addEventListener('volumechange', updateSound);
updateSound();
