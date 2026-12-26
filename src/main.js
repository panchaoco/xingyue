import './style.css';
import { createExperience } from './experience.js';

const canvas = document.querySelector('#scene');
const labelRoot = document.querySelector('#labels');
const hint = document.querySelector('#hint');
const confessBtn = document.querySelector('#confess-btn');
const letter = document.querySelector('#letter');
const againBtn = document.querySelector('#again-btn');
const fallback = document.querySelector('#fallback');

function webglAvailable() {
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

if (!webglAvailable()) {
  fallback.hidden = false;
} else {
  let experience;
  let letterTimer = 0;

  const showLetter = () => {
    letter.hidden = false;
    document.body.classList.add('is-confessing');
  };

  const startConfession = () => {
    if (!letter.hidden) return;
    experience.confess();
    hint.textContent = '星月正在落下';
    window.clearTimeout(letterTimer);
    letterTimer = window.setTimeout(showLetter, 1400);
  };

  const resetScene = () => {
    window.clearTimeout(letterTimer);
    letter.hidden = true;
    document.body.classList.remove('is-confessing');
    hint.textContent = '轻触月亮，或按下下方按钮';
    experience.reset();
  };

  try {
    experience = createExperience({
      canvas,
      labelRoot,
      onMoonPick: startConfession,
    });
  } catch (error) {
    console.error(error);
    fallback.hidden = false;
  }

  confessBtn.addEventListener('click', startConfession);
  againBtn.addEventListener('click', resetScene);
}
