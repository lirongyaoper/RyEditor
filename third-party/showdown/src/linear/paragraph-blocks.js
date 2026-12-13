/* 段落里把块占位符 ¨K<n>K / ¨G<n>G 换回 HTML 的那一小段(上游 paragraphs 子解析器末尾的 while 循环)。
 *
 * 上游:只要段里还有占位符,就找出第一个、把段开头的 "<pre…><code…>" 标志重判一遍、然后从段首起重新搜、
 * 重新拼一份新串——段里有 k 个占位符就是 O(k × 段长)。而且编号不存在时(用户文字恰好写成 ¨K9K 的样子)
 * 直接拿 undefined 去调 .replace,整个转换抛 TypeError。
 * 这里用一段"输出到哪了"的状态机按同样的次序展开,每个字符只走一遍:
 *   - 换的时候连同紧挨着的前后各一个空行一起吃掉(上游的替换正则就是 /(\n\n)?¨(K|G)\d+\2(\n\n)?/ 的第一处);
 *   - 换进来的内容里可能还有占位符(块套块),上游靠"再从头找第一个"把它们接着换掉,这里从换进来的内容开头接着扫;
 *   - "<pre…><code…>" 标志一旦成立就一直成立;每换一次都要拿"换完之后整段的开头"重判,上游是从头 match,
 *     这里一边往输出里写字符一边推进判定,换进来的那一块单独走一遍;
 *   - 编号不存在的占位符:上游在这里崩,这里按普通文字原样留下;
 *   - 块里又出现"这条展开链上已经换过的"占位符(块套着自己):上游的循环永远停不下来,这里停手、原样留下。
 *     走 makeHtml 碰不到这两种情况(开头的 ¨ 会先被保护成 ¨T),单独调 paragraphs、或者扩展动过占位符才会 */
import { isSpace } from '../chars.js';

const RE_BLOCK_PH = /¨(K|G)(\d+)\1/g;

/* /^<pre\b[^>]*>\s*<code\b[^>]*>/ 的逐字符版本。
 * 返回:1 = 已经成立;0 = 还没定(到目前为止都还是这个前缀);-1 = 已经不可能 */
const isWordChar = (code) => (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || code === 95 || (code >= 97 && code <= 122);
function feed(state, text, from, to) {
  // state = [阶段, 进度]:0 在配 "<pre";1 等 <pre 后面的词边界;2 在 <pre 的标签里;3 标签后的空白;4 在配 "<code";5 等 <code 的词边界;6 在 <code 的标签里
  let phase = state[0];
  let i = state[1];
  for (let p = from; p < to; p++) {
    const code = text.charCodeAt(p);
    if (phase === 0) {
      if (code !== '<pre'.charCodeAt(i)) phase = -1;
      else if (++i === 4) { phase = 1; i = 0; }
    } else if (phase === 1) {
      if (isWordChar(code)) phase = -1;
      else phase = code === 62 ? 3 : 2;
    } else if (phase === 2) {
      if (code === 62) phase = 3;
    } else if (phase === 3) {
      if (!isSpace(code)) {
        if (code !== 60) phase = -1;
        else { phase = 4; i = 1; }
      }
    } else if (phase === 4) {
      if (code !== '<code'.charCodeAt(i)) phase = -1;
      else if (++i === 5) { phase = 5; i = 0; }
    } else if (phase === 5) {
      if (isWordChar(code)) phase = -1;
      else if (code === 62) phase = 7;
      else phase = 6;
    } else if (code === 62) { // 6
      phase = 7;
    }
    if (phase === -1 || phase === 7) break;
  }
  state[0] = phase;
  state[1] = i;
  return phase === 7 ? 1 : phase === -1 ? -1 : 0;
}

/* graf:这一段;lookup(delim, num, codeFlag) 返回要换进去的内容,返回 undefined 表示没有这一号(或块套着自己)
 *
 * 上游的循环始终是在"当下的全文"上操作的。这里把当下的全文看成:已输出的部分 + 最里层那一块还没扫到的部分 +
 * 外面各层剩下的部分,依次接起来。于是:
 *   - 占位符前面的空行可能有一半在已输出的尾部、一半在这一块的开头——要回吃掉输出的结尾;
 *   - 占位符后面的空行可能有一半在这一块的结尾、一半在外面那层剩下的部分的开头——是哪一层的,就把那一层的位置往后挪。 */
export function expandBlockPlaceholders(graf, lookup) {
  if (graf.indexOf('¨') < 0) return graf;
  // 输出攒成片(占位符前面的空行有一半可能在已输出的尾部,要能回吃)
  const pieces = [];
  let total = 0; // 已输出的字符数
  // "^<pre…><code…>" 前缀判定的当前状态;输出结尾这一串换行里,最后两个换行各自之前的状态也记着,回吃时退回去
  let cur = [0, 0];
  let failAt = -1; // 判定是被第几个输出字符否掉的(回吃把这个字符也吃掉的话,要重新判)
  const nlPrev = []; // 输出结尾这一串换行里,最后两个换行各自之前的状态
  const emit = (text, from, to) => {
    if (to <= from) return;
    pieces.push(text.slice(from, to));
    for (let i = from; i < to; i++) {
      if (text.charCodeAt(i) === 10) {
        nlPrev.push(cur);
        if (nlPrev.length > 2) nlPrev.shift();
      } else {
        nlPrev.length = 0;
      }
      if (cur[0] !== -1 && cur[0] !== 7) {
        const next = [cur[0], cur[1]];
        feed(next, text, i, i + 1);
        if (next[0] === -1) failAt = total;
        cur = next;
      }
      total++;
    }
  };
  const cutTail = (count) => { // 回吃结尾的 count 个字符(都是换行)
    let need = count;
    while (need > 0 && pieces.length) {
      const last = pieces[pieces.length - 1];
      if (last.length > need) {
        pieces[pieces.length - 1] = last.slice(0, last.length - need);
        need = 0;
      } else {
        need -= last.length;
        pieces.pop();
      }
    }
    total -= count;
    if (cur[0] === -1 && failAt >= total) {
      // 否掉判定的那个字符也被吃掉了:拿剩下的输出从头重判(这样的前缀只能是 "<"、"<p" 这种,很短)
      cur = [0, 0];
      failAt = -1;
      nlPrev.length = 0; // 剩下的输出以那个被吃掉的换行之前的部分结尾,不以换行结尾
      let index = 0;
      for (const piece of pieces) {
        for (let i = 0; i < piece.length && cur[0] !== -1 && cur[0] !== 7; i++, index++) {
          const next = [cur[0], cur[1]];
          feed(next, piece, i, i + 1);
          if (next[0] === -1) failAt = index;
          cur = next;
        }
      }
    } else {
      for (let i = 0; i < count; i++) cur = nlPrev.pop() || cur;
    }
  };
  // 已输出的倒数第 k 个字符的编码(k = 1 或 2);没有 = -1
  const lastOut = (k) => {
    if (total < k) return -1;
    const last = pieces[pieces.length - 1];
    if (last.length >= k) return last.charCodeAt(last.length - k);
    return pieces[pieces.length - 2].charCodeAt(pieces[pieces.length - 2].length - (k - last.length));
  };
  const stack = [{ text: graf, pos: 0, key: '' }];
  const expanding = new Set(); // 当前这条展开链上已经换过的占位符
  let codeFlag = false;
  while (stack.length) {
    const frame = stack[stack.length - 1];
    RE_BLOCK_PH.lastIndex = frame.pos;
    const m = RE_BLOCK_PH.exec(frame.text);
    if (!m) {
      emit(frame.text, frame.pos, frame.text.length);
      stack.pop();
      if (frame.key) expanding.delete(frame.key);
      continue;
    }
    const start = m.index;
    const end = start + m[0].length;
    const key = m[0];
    const block = expanding.has(key) ? undefined : lookup(m[1], m[2], codeFlag);
    if (block === undefined) {
      // 编号不存在,或者块套着自己:原样留下(上游在前者是拿 undefined 去调 .replace 抛 TypeError,在后者永远循环)
      emit(frame.text, frame.pos, end);
      frame.pos = end;
      continue;
    }
    // 前导的空行:占位符紧挨着的两个字符是不是都是换行(可能有一个、两个在已输出的尾部)
    const inFrame = start - frame.pos;
    if (inFrame >= 2) {
      const lead = frame.text.charCodeAt(start - 1) === 10 && frame.text.charCodeAt(start - 2) === 10 ? 2 : 0;
      emit(frame.text, frame.pos, start - lead);
    } else if (inFrame === 1) {
      if (frame.text.charCodeAt(start - 1) === 10 && lastOut(1) === 10) cutTail(1);
      else emit(frame.text, frame.pos, start);
    } else if (lastOut(1) === 10 && lastOut(2) === 10) {
      cutTail(2);
    }
    // 后导的空行:占位符后面的两个字符(可能跨到外面各层剩下的部分里)。吃掉的都是哪一层的,就直接把那一层的位置往后挪
    const after = []; // [字符编码, 在第几层]
    for (let i = end; i < frame.text.length && after.length < 2; i++) after.push([frame.text.charCodeAt(i), stack.length - 1]);
    for (let d = stack.length - 2; after.length < 2 && d >= 0; d--) {
      const rem = stack[d];
      for (let i = rem.pos; i < rem.text.length && after.length < 2; i++) after.push([rem.text.charCodeAt(i), d]);
    }
    frame.pos = end;
    if (after.length === 2 && after[0][0] === 10 && after[1][0] === 10) {
      stack[after[0][1]].pos++;
      stack[after[1][1]].pos++;
    }
    // 每换一次,拿"换完之后这一段的开头"重判标志:已输出的部分 + 换进来的这一块 + 外面各层剩下的部分。
    // 上游是换完之后才判的——哪怕这一段原来就以 <pre><code> 开头,第一块换进去时标志还没成立
    if (!codeFlag && cur[0] === 7) codeFlag = true;
    if (!codeFlag && cur[0] !== -1 && cur[0] !== 7) {
      const probe = [cur[0], cur[1]];
      let verdict = feed(probe, block, 0, block.length);
      for (let d = stack.length - 2; verdict === 0 && d >= 0; d--) {
        const rem = stack[d];
        verdict = feed(probe, rem.text, rem.pos, rem.text.length);
      }
      if (verdict === 1) codeFlag = true;
    }
    expanding.add(key);
    stack.push({ text: block, pos: 0, key });
  }
  return pieces.join('');
}
