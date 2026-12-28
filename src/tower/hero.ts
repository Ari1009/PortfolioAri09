import { canvas, heroIdle } from '../play/sprites';

let sheet = '', portrait = '';

/** Two frames side by side, so CSS can make the character breathe. */
export function passenger() {
  if (!sheet) {
    const [c, x] = canvas(48, 30);
    heroIdle().forEach((f, i) => x.drawImage(f, i * 24, 0));
    sheet = c.toDataURL();
  }
  return sheet;
}

export function face() {
  if (!portrait) {
    const [c, x] = canvas(16, 16);
    x.fillStyle = '#ff8a4a';
    x.fillRect(0, 0, 16, 16);
    x.drawImage(heroIdle()[0], 3, 0, 16, 16, 0, 2, 16, 16);
    portrait = c.toDataURL();
  }
  return portrait;
}
