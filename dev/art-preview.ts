import { characterSVG, avatarSVG, CHARACTER_CODES } from '../src/art/characters';
import { FN_BY_CODE } from '../src/domain/catalog';
const root = document.getElementById('r')!;
root.innerHTML = CHARACTER_CODES.map(c => `<figure><div class="card">${characterSVG(c)}</div><div class="av">${avatarSVG(c)}</div><figcaption>${c} ${FN_BY_CODE[c].character}</figcaption></figure>`).join('');
