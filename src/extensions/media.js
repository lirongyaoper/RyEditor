/**
 * 嵌入类节点:图片/视频/音频/iframe/附件/锚点/表情。
 * 序列化契约与旧 UEditor 输出对齐:
 * - 视频 <video class="edui-faked-video" controls preload="none" width height src>
 * - 附件 <a class="insertfile" href>标题</a>
 * - 锚点 <a name="x"></a>
 * - 表情:Unicode emoji 纯文本 + 旧版图片表情(img)兼容解析
 */
import { Node, mergeAttributes } from '@tiptap/core';
import Image from '@tiptap/extension-image';
/* 地址里不能出现的字符、栅格图 data: 地址的形态、锚点名的约束——与服务端同一口径,唯一事实源在 contract/rules.js */
import { BAD_URL_CHARS, DATA_IMAGE_RE, ANCHOR_NAME_RE } from '../contract/rules.js';
import { T, setText, setAttr } from '../i18n/index.js';

/* 地址里不能出现的字符(含制表与换行——浏览器解析地址时会直接剥掉它们,java\tscript: 因此等于 javascript:)。
   空格不在内(2026-12-09 晚复审):上一轮拒 C0 时用了 \s,把空格也一并拒了——文件名带空格的老图
   (https://x.com/my pic.png,浏览器自动做百分号编码、能正常显示)载入即整张静默消失。与 ui/url.js 的 normalizeHref 同口径 */

/* 解析入口的协议白名单(2026-12-08 审计):对话框入口一直有校验,粘贴 / setContent / 恢复草稿这条解析路径没有——
   从网页复制来的 <iframe src="javascript:…"> 会原样渲染进编辑区(javascript: 的 iframe 在本页同源执行)。
   与对话框 safeSrcUrl、服务端 lry_safe_url 同口径:http(s)/ftp(s)/站内相对路径放行,图片另放行栅格 data: 地址。
   attr:地址取自哪个属性(默认 src;<object> 的地址在 data 上)。
   返回 null = 放行,false = 不解析成这个节点 */
function safeMediaSrc(el, httpOnly, attr) {
  return safeMediaValue((el.getAttribute(attr || 'src') || '').trim(), httpOnly);
}

/* <video> / <audio>:地址优先取自身的 src,没有就取第一个 <source src> 的 */
function mediaSrcOf(el, httpOnly) {
  const own = (el.getAttribute('src') || '').trim();
  const src = own || (el.querySelector && el.querySelector('source[src]') ? (el.querySelector('source[src]').getAttribute('src') || '').trim() : '');
  const r = safeMediaValue(src, httpOnly);
  /* 地址来自 <source>:作为属性值交回去(节点的 src 属性自己解析不出来) */
  return r === null && !own ? { src } : r;
}

function safeMediaValue(v, httpOnly) {
  if (!v) return false;
  if (/^data:/i.test(v)) return !httpOnly && DATA_IMAGE_RE.test(v) ? null : false;
  /* C0 控制字符一并拒绝(2026-12-09 审计):前导 C0 + javascript: 的地址协议正则失配后曾被当相对路径放行,
     浏览器按 URL 规范剥掉前导 C0 后 javascript: 复活。与服务端 remove_xss 同口径 */
  if (BAD_URL_CHARS.test(v)) return false;
  const m = /^([a-z][a-z0-9+.\-]*):/i.exec(v);
  if (m) return httpOnly ? (/^https?$/i.test(m[1]) ? null : false) : (/^(?:https?|ftps?)$/i.test(m[1]) ? null : false);
  return null;
}

/* 命令入口的地址校验(2026-12-12 第 6 轮审计):对话框层一直有 safeSrcUrl 挡着,insertIframe / setImage 这些命令
   本身不看地址——`editor.commands.insertIframe({ src: 'javascript:alert(1)' })` 照样把它写进 DOM。与解析入口同一张白名单。
   没给地址的照旧放行(命令原本就允许) */
function cmdSrcOk(options, httpOnly) {
  const src = options && options.src;
  return src == null || !String(src).trim() || safeMediaValue(String(src).trim(), httpOnly) === null;
}
/* 附件卡 href 的口径与下面 parseHTML 的 take 相同:没有危险字符,带协议的只认 http(s)/ftp(s) */
function cmdHrefOk(options) {
  const href = options && options.href;
  if (href == null || !String(href).trim()) return true;
  const v = String(href).trim();
  if (BAD_URL_CHARS.test(v)) return false;
  const m = /^([a-z][a-z0-9+.\-]*):/i.exec(v);
  return !m || /^(?:https?|ftps?)$/i.test(m[1]);
}

/* 宽高属性只认纯数字像素(与服务端白名单同一口径;2026-12-12 审计):width="onerror"、width="-50" 这类值
   以前原样进文档,存库时被服务端剥掉——编辑器里设了尺寸、发布后没有 */
function numAttr(v) {
  const s = String(v == null ? '' : v).trim();
  return /^\d{1,5}$/.test(s) && +s > 0 ? s : null;
}

/* 行内样式里的像素宽高(2026-12-08 审计):网页 / 其它编辑器产物写尺寸常用 style="width:300px;height:200px",
   此前只认 width / height 属性——这类图片一载入尺寸就丢,回到原始大小。这里把整数像素换算成属性;
   百分比 / auto / max-width 不建模(属性放不下,交给前台样式表的 max-width 约束) */
function pxLength(el, prop) {
  const m = new RegExp('(?:^|;)\\s*' + prop + '\\s*:\\s*(\\d{1,5})(?:\\.\\d+)?px\\s*(?:!important\\s*)?(?:;|$)', 'i').exec(el.getAttribute('style') || '');
  return m ? m[1] : null;
}

export const RyImage = Image.extend({
  name: 'image',
  /* 旧 UEditor 的图片总是段落内 inline 形态(<p><img></p>),
     保持一致避免 [points=10]<img>[/points] 这类文本标记被拆块 */
  inline: true,
  group: 'inline',
  /* 关掉官方自带的 ![alt](src) 输入规则(2026-12-12 审计):它不校验地址。TyporaRules 里有同款规则且过了地址白名单;
     输入规则是逐条尝试的,自研规则拒绝(javascript: / data: 图)后循环并不停,落到官方这一条——
     键入 ![图](javascript:alert(1)) 得到 <img src="javascript:alert(1">,存库时被服务端剥掉 src,成一张破图 */
  addInputRules() {
    return [];
  },
  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
      width: { default: null, parseHTML: (el) => numAttr(el.getAttribute('width')) || pxLength(el, 'width') },
      height: { default: null, parseHTML: (el) => numAttr(el.getAttribute('height')) || pxLength(el, 'height') },
      /* UEditor 图片对齐:float:left/right;center → display:block;margin:0 auto */
      float: {
        default: null,
        parseHTML: (el) => {
          const f = el.getAttribute('float');
          if (f === 'left' || f === 'right' || f === 'none') return f === 'none' ? null : f;
          const style = el.getAttribute('style') || '';
          if (/float\s*:\s*left/.test(style)) return 'left';
          if (/float\s*:\s*right/.test(style)) return 'right';
          return null;
        }
      },
      center: {
        default: false,
        parseHTML: (el) => /display\s*:\s*block/.test(el.getAttribute('style') || '') &&
          /margin[^;]*auto/.test(el.getAttribute('style') || '')
      }
    };
  },
  /* 官方 Image 默认不解析 data: 地址(allowBase64=false)。后果有两个:
     - 默认 memory 适配器把图片存成 dataURI,带图的内容重新载入时图片整张丢掉;
     - 富文本粘贴里的 data: 图片进不了文档,index.js 里"粘贴 data:URI 图片延迟转存"从未触发过。
     这里放行栅格图的 data: 地址(白名单与 typora-rules / md-core 一致),SVG 等其它类型仍不解析 */
  parseHTML() {
    return [
      { tag: 'img[src]:not([src^="data:"])', getAttrs: (el) => safeMediaSrc(el, false) },
      { tag: 'img[src^="data:"]', getAttrs: (el) => safeMediaSrc(el, false) }
    ];
  },
  renderHTML({ node, HTMLAttributes }) {
    const attrs = { ...HTMLAttributes };
    delete attrs.float;
    delete attrs.center;
    const style = [];
    if (node.attrs.float === 'left' || node.attrs.float === 'right') style.push('float:' + node.attrs.float);
    if (node.attrs.center) style.push('display:block', 'margin-left:auto', 'margin-right:auto');
    if (style.length) attrs.style = style.join(';');
    return ['img', attrs];
  },
  addCommands() {
    return {
      setImage: (options) => ({ commands }) => cmdSrcOk(options, false) && commands.insertContent({
        type: this.name,
        attrs: { src: options.src, alt: options.alt || '', title: options.title || '',
          width: options.width || null, height: options.height || null }
      })
    };
  },
  /* 图片等比缩放手柄(2026-11-21;v1.5.0 升 Pointer Events 触屏可拖 + 实时像素尺寸浮标):
     悬停/选中图片出现右下角拖拽点,拖拽以宽度为基准等比缩放(40px~容器宽);
     尺寸持久化走 width/height 属性(服务端 remove_xss 的 img 属性白名单已放行),
     序列化仍由 renderHTML 输出,NodeView 仅负责编辑态交互与属性回写 */
  addNodeView() {
    return ({ node, editor, getPos }) => {
      let curNode = node;
      const wrap = document.createElement('span');
      wrap.className = 'ry-imgwrap';
      const img = document.createElement('img');
      const handle = document.createElement('span');
      handle.className = 'ry-img-resize';
      setText(handle, 'title', T('拖拽调整大小'));
      setAttr(handle, 'aria-label', T('拖拽等比缩放图片'));

      const sync = (n) => {
        curNode = n;
        /* src 只在变化时写(2026-12-09 审计):选中图片等每次节点更新都无条件重设同值 src,
           禁缓存环境下会发起重复请求并立即中止(ERR_ABORTED),也徒增加载抖动 */
        const nextSrc = n.attrs.src || '';
        if (img.getAttribute('src') !== nextSrc) img.setAttribute('src', nextSrc);
        if (n.attrs.alt != null) img.setAttribute('alt', n.attrs.alt); else img.removeAttribute('alt');
        if (n.attrs.title) img.setAttribute('title', n.attrs.title); else img.removeAttribute('title');
        if (n.attrs.width) img.setAttribute('width', n.attrs.width); else img.removeAttribute('width');
        if (n.attrs.height) img.setAttribute('height', n.attrs.height); else img.removeAttribute('height');
        const st = [];
        if (n.attrs.float === 'left' || n.attrs.float === 'right') st.push('float:' + n.attrs.float);
        if (n.attrs.center) st.push('display:block', 'margin-left:auto', 'margin-right:auto');
        if (st.length) img.setAttribute('style', st.join(';')); else img.removeAttribute('style');
        wrap.classList.toggle('ry-imgwrap-left', n.attrs.float === 'left');
        wrap.classList.toggle('ry-imgwrap-right', n.attrs.float === 'right');
        wrap.classList.toggle('ry-imgwrap-center', !!n.attrs.center);
      };
      sync(node);

      let dragging = false;
      const startResize = (e) => {
        if (dragging || !editor.isEditable) return;
        if (e.button !== undefined && e.button !== 0) return;
        dragging = true;
        e.preventDefault();
        e.stopPropagation();
        const rect = img.getBoundingClientRect();
        let startW = rect.width;
        let startH = rect.height;
        if (!startW || !startH) {
          /* 无布局环境/隐藏图片:以属性值或常用缺省起步 */
          startW = parseInt(img.getAttribute('width'), 10) || 400;
          startH = parseInt(img.getAttribute('height'), 10) || Math.round(startW * 0.75);
        }
        const ratio = (img.naturalWidth && img.naturalHeight)
          ? (img.naturalHeight / img.naturalWidth)
          : (startH / startW);
        const startX = e.clientX;
        const container = wrap.closest('.ry-editor-content') || wrap.parentElement;
        const maxW = container && container.clientWidth ? container.clientWidth : 1200;

        /* 拖动中显示实时像素尺寸浮标(松手销毁,不入 DOM 契约) */
        const badge = document.createElement('span');
        badge.className = 'ry-img-dim';
        let curW = Math.round(startW);
        let curH = Math.round(curW * ratio);
        badge.textContent = curW + ' × ' + curH + ' px';
        wrap.appendChild(badge);
        wrap.classList.add('ry-img-resizing');

        const move = (ev) => {
          curW = Math.max(40, Math.min(Math.round(startW + (ev.clientX - startX)), Math.max(40, maxW)));
          curH = Math.max(1, Math.round(curW * ratio));
          img.setAttribute('width', curW);
          img.setAttribute('height', curH);
          badge.textContent = curW + ' × ' + curH + ' px';
        };
        const up = () => {
          if (!dragging) return;
          dragging = false;
          document.removeEventListener('pointermove', move);
          document.removeEventListener('pointerup', up);
          document.removeEventListener('pointercancel', up);
          document.removeEventListener('mousemove', move);
          document.removeEventListener('mouseup', up);
          wrap.classList.remove('ry-img-resizing');
          if (badge.parentNode) badge.parentNode.removeChild(badge);
          editor.chain().focus().command(({ tr }) => {
            const pos = typeof getPos === 'function' ? getPos() : getPos;
            const live = typeof pos === 'number' ? tr.doc.nodeAt(pos) : null;
            if (live && live.type.name === 'image') {
              tr.setNodeMarkup(pos, undefined, { ...live.attrs, width: String(curW), height: String(curH) });
              return true;
            }
            return false;
          }).run();
        };
        if (typeof window.PointerEvent === 'function' && e.pointerId !== undefined) {
          document.addEventListener('pointermove', move);
          document.addEventListener('pointerup', up);
          document.addEventListener('pointercancel', up);
        } else {
          document.addEventListener('mousemove', move);
          document.addEventListener('mouseup', up);
        }
      };

      if (typeof window.PointerEvent === 'function') {
        handle.addEventListener('pointerdown', startResize);
      }
      handle.addEventListener('mousedown', startResize);

      wrap.appendChild(img);
      wrap.appendChild(handle);
      return {
        dom: wrap,
        update(updatedNode) {
          if (updatedNode.type.name !== 'image') return false;
          sync(updatedNode);
          return true;
        },
        stopEvent(e) {
          return e.target === handle;
        },
        ignoreMutation() { return true; }
      };
    };
  }
});

export const RyVideo = Node.create({
  name: 'ryVideo',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      width: { default: null, parseHTML: (el) => numAttr(el.getAttribute('width')) },
      height: { default: null, parseHTML: (el) => numAttr(el.getAttribute('height')) },
      /* 兼容存量 <embed> 旧产物 */
      /* 封面图地址与 src 同一口径校验(2026-12-12 审计):此前原样透传,不过白名单 */
      poster: {
        default: null,
        parseHTML: (el) => {
          const v = (el.getAttribute('poster') || '').trim();
          return v && safeMediaValue(v, true) === null ? v : null;
        }
      },
      /* class 只认契约标记 edui-faked-video(2026-12-12 审计):此前原样取元素上的 class,
         <video class="myvideo"> 把契约标记挤掉,存库后前台认不出这是编辑器插入的视频 */
      cls: { default: 'edui-faked-video', parseHTML: (el) => (/\bedui-faked-video\b/.test(el.getAttribute('class') || '') ? 'edui-faked-video' : 'edui-faked-video') }
    };
  },
  parseHTML() {
    /* 地址:自身的 src;没有就取第一个 <source> 的(2026-12-09 晚复审:<video><source src="…mp4"> 是现代站点的
       通用写法,此前只读 <video> 自身的 src,整个视频静默消失)。embed / object 是旧 UEditor 产物,
       <object> 的地址在 data 属性上(上一轮 README 写了"改读 data",代码其实没改,规则一直是死的) */
    const objectSrc = (el) => {
      const own = el.getAttribute('src') ? (el.getAttribute('src') || '').trim() : '';
      const r = own ? safeMediaValue(own, false) : safeMediaSrc(el, false, 'data');
      /* 地址在 data 属性上:作为属性值交回去(节点的 src 属性自己解析不出来) */
      return r === null && !own ? { src: (el.getAttribute('data') || '').trim() } : r;
    };
    return [
      { tag: 'video', getAttrs: (el) => mediaSrcOf(el, false) },
      { tag: 'embed[type*=video]', getAttrs: (el) => safeMediaSrc(el, false) },
      { tag: 'object[type*=video]', getAttrs: objectSrc }
    ];
  },
  renderHTML({ node }) {
    const attrs = {
      class: node.attrs.cls || 'edui-faked-video',
      controls: 'controls',
      preload: 'none',
      src: node.attrs.src
    };
    if (node.attrs.width) attrs.width = node.attrs.width;
    if (node.attrs.height) attrs.height = node.attrs.height;
    if (node.attrs.poster) attrs.poster = node.attrs.poster;
    return ['video', attrs];
  },
  addCommands() {
    return {
      insertVideo: (options) => ({ commands }) => cmdSrcOk(options, false) && commands.insertContent({
        type: this.name,
        attrs: options
      })
    };
  }
});

export const RyAudio = Node.create({
  name: 'ryAudio',
  inline: true,
  group: 'inline',
  atom: true,
  addAttributes() {
    return { src: { default: null } };
  },
  parseHTML() {
    /* <audio><source src> 同 <video>(2026-12-09 晚复审) */
    return [{ tag: 'audio', getAttrs: (el) => mediaSrcOf(el, false) }, { tag: 'embed[type*=audio]', getAttrs: (el) => safeMediaSrc(el, false) }];
  },
  renderHTML({ node }) {
    return ['audio', { src: node.attrs.src, controls: 'controls', preload: 'none' }];
  },
  addCommands() {
    return {
      insertAudio: (options) => ({ commands }) => cmdSrcOk(options, false) && commands.insertContent({
        type: this.name,
        attrs: options
      })
    };
  }
});

export const RyIframe = Node.create({
  name: 'ryIframe',
  group: 'block',
  atom: true,
  addAttributes() {
    return {
      src: { default: null },
      width: { default: 420, parseHTML: (el) => el.getAttribute('width') || 420 },
      height: { default: 300, parseHTML: (el) => el.getAttribute('height') || 300 },
      frameborder: { default: '0' },
      scrolling: { default: null },
      /* 第三方嵌入(YouTube / B站 等的分享代码)带的三个属性(2026-12-09 晚复审):此前载入即丢——
         allow 丢了自动播放等能力被浏览器禁掉,sandbox 丢了反而放宽了权限。属性值原样保留,输出由编辑器转义 */
      allow: { default: null, parseHTML: (el) => el.getAttribute('allow') || null },
      sandbox: { default: null, parseHTML: (el) => el.getAttribute('sandbox') || null },
      referrerpolicy: { default: null, parseHTML: (el) => el.getAttribute('referrerpolicy') || null }
    };
  },
  parseHTML() {
    /* 与「插入 iframe」对话框同口径:只认 http(s)(对话框里的提示也是这么写的) */
    return [{ tag: 'iframe', getAttrs: (el) => safeMediaSrc(el, true) }];
  },
  renderHTML({ node }) {
    const attrs = {
      src: node.attrs.src, width: node.attrs.width, height: node.attrs.height,
      frameborder: node.attrs.frameborder, allowfullscreen: 'allowfullscreen'
    };
    if (node.attrs.scrolling) attrs.scrolling = node.attrs.scrolling;
    if (node.attrs.allow) attrs.allow = node.attrs.allow;
    if (node.attrs.sandbox) attrs.sandbox = node.attrs.sandbox;
    if (node.attrs.referrerpolicy) attrs.referrerpolicy = node.attrs.referrerpolicy;
    return ['iframe', attrs];
  },
  addCommands() {
    return {
      insertIframe: (options) => ({ commands }) => cmdSrcOk(options, true) && commands.insertContent({
        type: this.name,
        attrs: options
      })
    };
  }
});

/* 附件:<a class="ry-filecard-link" href="/uploads/...">文件名</a>
   (ry- 前缀过服务端 class 白名单;旧 insertfile 形态仅作解析兼容) */
export const RyAttachment = Node.create({
  name: 'ryAttachment',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return {
      href: { default: null },
      title: { default: null }
    };
  },
  parseHTML() {
    /* priority 压过 Link mark 的 a[href] 规则,否则附件卡被吃成普通链接;
       getAttrs 从元素文本提取文件名(旧形态无 title 属性) */
    const take = (el) => {
      const href = (el.getAttribute('href') || '').trim();
      if (!href || BAD_URL_CHARS.test(href)) return false;
      const m = /^([a-z][a-z0-9+.\-]*):/i.exec(href);
      if (m && !/^(?:https?|ftps?)$/i.test(m[1])) return false; /* javascript: / data: 的附件卡不解析,回落成普通链接(由 Link 自己拦) */
      return { href, title: (el.textContent || '').trim() || el.getAttribute('title') || null };
    };
    return [
      { tag: 'a.ry-filecard-link', priority: 300, getAttrs: take },
      { tag: 'a.insertfile', priority: 290, getAttrs: take }
    ];
  },
  renderHTML({ node }) {
    return ['a', { class: 'ry-filecard-link', href: node.attrs.href }, node.attrs.title || '附件'];
  },
  addCommands() {
    return {
      insertAttachment: (options) => ({ commands }) => cmdHrefOk(options) && commands.insertContent({
        type: this.name,
        attrs: options
      })
    };
  }
});

/* 锚点名的口径(与服务端白名单同一约束):字母开头,其后字母数字 _ -,总长不超过 64。
   解析、命令、对话框三处共用(2026-12-12 第 6 轮审计:此前对话框只查"字母开头 + [\w-]*",不限长度,
   `insertAnchor('1bad')` 这类命令调用更是什么都不查——编辑器里写出 <a name="1bad">,存库 / 重新载入时
   服务端与解析入口都不认这个锚点,它悄悄没了)。规则本身在 contract/rules.js,这里保持原导出路径 */
export { ANCHOR_NAME_RE };

/* 锚点:序列化 <a name="x"></a>(inputRule 同旧 UEditor:a[name] 无 href 即锚点) */
export const RyAnchor = Node.create({
  name: 'ryAnchor',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return { name: { default: null } };
  },
  parseHTML() {
    return [{
      tag: 'a[name]',
      /* 锚点名与服务端同一约束(字母开头,字母数字 _ -,最长 64;2026-12-12 审计):不合规的锚点服务端存库时会剥掉 name,
         前台就成了空链接——编辑器里看着好好的,发布后"返回顶部"失效。不合规的不解析成锚点 */
      getAttrs: (el) => {
        if (el.getAttribute('href')) return false;
        const name = (el.getAttribute('name') || '').trim();
        return ANCHOR_NAME_RE.test(name) ? { name } : false;
      }
    }];
  },
  renderHTML({ node }) {
    return ['a', { name: node.attrs.name }];
  },
  addCommands() {
    return {
      insertAnchor: (name) => ({ commands }) => {
        const n = String(name == null ? '' : name).trim();
        return ANCHOR_NAME_RE.test(n) ? commands.insertContent({ type: this.name, attrs: { name: n } }) : false;
      }
    };
  }
});
