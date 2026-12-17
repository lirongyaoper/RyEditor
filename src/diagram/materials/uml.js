import {
  C, arrowParts, boxFramePart, ellipsePart, linePart, polygonPart, polylinePart,
  rectPart, shapeItem, textItem, vectorItem
} from './geometry.js';

const UML_LINE = '#58677d';
const UML_BOX = '#ffffff';
const UML_TITLE = '#f4f7fb';

function boxText(items, x, y, w, text, opts) {
  items.push(textItem(x, y, w, opts && opts.h || 24, text, opts));
}

function classBox(items, parts, spec) {
  const titleH = 38, lineH = 21, attrPad = 9, methodPad = 12;
  const h = titleH + spec.attrs.length * lineH + attrPad + methodPad + Math.max(1, spec.methods.length) * lineH + 8;
  parts.push(boxFramePart(spec.x, spec.y, spec.w, h, { f: UML_BOX, s: C.border, sw: 1.6, rx: 6 }));
  parts.push(rectPart(spec.x + 1, spec.y + 1, spec.w - 2, titleH - 1, { f: UML_TITLE, s: 'none', sw: 0, rx: 5 }));
  parts.push(linePart(spec.x, spec.y + titleH, spec.x + spec.w, spec.y + titleH, { c: C.border, sw: 1.2 }));
  const attrEnd = spec.y + titleH + spec.attrs.length * lineH + attrPad;
  parts.push(linePart(spec.x, attrEnd, spec.x + spec.w, attrEnd, { c: C.border, sw: 1.2 }));
  items.push(textItem(spec.x + 14, spec.y + 7, spec.w - 28, 24, spec.name, { size: 16, color: C.ink }));
  spec.attrs.forEach((line, i) => items.push(textItem(spec.x + 14, spec.y + titleH + 7 + i * lineH, spec.w - 28, 20, line, { size: 12, color: C.text })));
  spec.methods.forEach((line, i) => items.push(textItem(spec.x + 14, attrEnd + 8 + i * lineH, spec.w - 28, 20, line, { size: 12, color: C.text })));
  return { x: spec.x, y: spec.y, w: spec.w, h };
}

function connector(parts, x1, y1, x2, y2, opts) {
  parts.push(...arrowParts(x1, y1, x2, y2, Object.assign({ c: UML_LINE, sw: 1.7 }, opts || {})));
}

function folderPart(x, y, w, h, opts) {
  const o = opts || {};
  return {
    t: 'path',
    d: 'M' + x + ' ' + (y + 18) + 'L' + (x + 54) + ' ' + (y + 18) + 'L' + (x + 66) + ' ' + y
      + 'L' + (x + 108) + ' ' + y + 'L' + (x + 108) + ' ' + (y + 18) + 'L' + (x + w) + ' ' + (y + 18)
      + 'L' + (x + w) + ' ' + (y + h) + 'L' + x + ' ' + (y + h) + 'Z',
    f: o.f || UML_BOX,
    s: o.s || C.border,
    sw: o.sw || 1.6
  };
}

function actorParts(cx, cy) {
  return [
    ellipsePart(cx, cy, 14, 14, { f: C.white, s: C.ink, sw: 1.8 }),
    linePart(cx, cy + 14, cx, cy + 60, { c: C.ink, sw: 1.8 }),
    linePart(cx - 26, cy + 32, cx + 26, cy + 32, { c: C.ink, sw: 1.8 }),
    linePart(cx, cy + 60, cx - 24, cy + 96, { c: C.ink, sw: 1.8 }),
    linePart(cx, cy + 60, cx + 24, cy + 96, { c: C.ink, sw: 1.8 })
  ];
}

export function buildUmlSequence() {
  const W = 840, H = 540;
  const parts = [], items = [];
  const people = [
    { x: 70, label: '用户' },
    { x: 340, label: 'API 网关' },
    { x: 610, label: '订单服务' }
  ];
  people.forEach((p) => {
    parts.push(rectPart(p.x, 24, 160, 46, { f: C.blueSoft, s: C.blueDeep, sw: 1.6, rx: 7 }));
    items.push(textItem(p.x + 16, 35, 128, 24, p.label, { size: 15, color: C.ink }));
    const cx = p.x + 80;
    parts.push(linePart(cx, 70, cx, 492, { c: C.border, sw: 1.3, dash: '8 6' }));
    parts.push(rectPart(cx - 5, 128, 10, 86, { f: C.white, s: C.border, sw: 1.1, rx: 2 }));
    parts.push(rectPart(cx - 5, 266, 10, 140, { f: C.white, s: C.border, sw: 1.1, rx: 2 }));
  });
  const messages = [
    [150, 150, 420, 150, false, '1. 提交订单', C.blueDeep],
    [420, 215, 690, 215, false, '2. 创建订单', C.blueDeep],
    [690, 290, 420, 290, true, '3. 返回订单号', UML_LINE],
    [420, 365, 150, 365, true, '4. 返回结果', UML_LINE]
  ];
  messages.forEach(([x1, y1, x2, y2, dashed, label, color]) => {
    parts.push(...arrowParts(x1, y1, x2, y2, { c: color, sw: 1.8, dash: dashed ? '8 6' : undefined }));
    const mx = (x1 + x2) / 2;
    items.push(textItem(mx - 72, y1 - 27, 150, 21, label, { size: 13, color: C.text }));
  });
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}

export function buildUmlClass() {
  const W = 840, H = 520;
  const parts = [], items = [];
  const order = classBox(items, parts, {
    x: 30, y: 60, w: 220, name: 'Order',
    attrs: ['- id: UUID', '- status: OrderStatus'],
    methods: ['+ submit()', '+ cancel()']
  });
  const item = classBox(items, parts, {
    x: 310, y: 60, w: 220, name: 'OrderItem',
    attrs: ['- sku: String', '- quantity: int'],
    methods: ['+ subtotal()']
  });
  const payment = classBox(items, parts, {
    x: 590, y: 60, w: 220, name: 'Payment',
    attrs: ['- amount: Money', '- method: String'],
    methods: ['+ capture()']
  });
  const customer = classBox(items, parts, {
    x: 310, y: 345, w: 220, name: 'Customer',
    attrs: ['- id: UUID', '- level: String'],
    methods: ['+ placeOrder()']
  });
  connector(parts, order.x + order.w, order.y + 82, item.x, item.y + 82, { headSize: 7 });
  connector(parts, item.x + item.w, item.y + 82, payment.x, payment.y + 82, { headSize: 7 });
  parts.push(...arrowParts(customer.x + 35, customer.y - 2, order.x + 146, order.y + order.h + 3, { c: UML_LINE, sw: 1.7, headSize: 7 }));
  items.push(
    textItem(250, 122, 52, 20, '1 .. *', { size: 12, color: C.muted }),
    textItem(532, 122, 52, 20, '支付', { size: 12, color: C.muted }),
    textItem(246, 290, 70, 20, '下单', { size: 12, color: C.muted })
  );
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}

export function buildUmlObject() {
  const W = 800, H = 460;
  const parts = [], items = [];
  const objects = [
    { x: 36, y: 74, w: 220, name: 'order : Order', lines: ['id = "O-1024"', 'status = "待支付"'] },
    { x: 290, y: 74, w: 220, name: 'item1 : OrderItem', lines: ['sku = "A-08"', 'quantity = 2'] },
    { x: 544, y: 74, w: 220, name: 'payment : Payment', lines: ['amount = 199.00', 'method = "在线支付"'] },
    { x: 290, y: 304, w: 220, name: 'customer : Customer', lines: ['id = "U-32"', 'level = "会员"'] }
  ];
  objects.forEach((o) => {
    const h = 42 + o.lines.length * 22 + 20;
    parts.push(boxFramePart(o.x, o.y, o.w, h, { f: UML_BOX, s: C.border, sw: 1.5, rx: 5 }));
    parts.push(rectPart(o.x + 1, o.y + 1, o.w - 2, 37, { f: UML_TITLE, s: 'none', sw: 0, rx: 4 }));
    parts.push(linePart(o.x, o.y + 38, o.x + o.w, o.y + 38, { c: C.border, sw: 1.1 }));
    items.push(textItem(o.x + 13, o.y + 7, o.w - 26, 24, o.name, { size: 14, color: C.ink }));
    o.lines.forEach((line, i) => items.push(textItem(o.x + 13, o.y + 47 + i * 22, o.w - 26, 20, line, { size: 12, color: C.text })));
  });
  connector(parts, 256, 118, 290, 118, { headSize: 7 });
  connector(parts, 510, 118, 544, 118, { headSize: 7 });
  connector(parts, 400, 304, 400, 208, { headSize: 7 });
  items.push(
    textItem(256, 92, 34, 20, '包含', { size: 12, color: C.muted }),
    textItem(511, 92, 34, 20, '支付', { size: 12, color: C.muted }),
    textItem(412, 244, 34, 20, '拥有', { size: 12, color: C.muted })
  );
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}

export function buildUmlPackage() {
  const W = 860, H = 480;
  const parts = [], items = [];
  const pkgs = [
    { x: 42, y: 64, w: 270, h: 168, name: '订单域', color: C.blueDeep, fill: C.blueSoft },
    { x: 352, y: 64, w: 220, h: 168, name: '支付域', color: C.orange, fill: C.orangeSoft },
    { x: 620, y: 64, w: 200, h: 168, name: '库存域', color: C.green, fill: C.greenSoft },
    { x: 42, y: 316, w: 270, h: 112, name: '用户域', color: C.violet, fill: C.violetSoft },
    { x: 352, y: 316, w: 220, h: 112, name: '共享内核', color: C.rose, fill: C.roseSoft }
  ];
  pkgs.forEach((p) => {
    parts.push(folderPart(p.x, p.y, p.w, p.h, { f: p.fill, s: p.color, sw: 1.6 }));
    items.push(textItem(p.x + 18, p.y + 32, p.w - 36, 24, p.name, { size: 15, color: C.ink }));
  });
  const order = pkgs[0], pay = pkgs[1], stock = pkgs[2], core = pkgs[4];
  parts.push(...arrowParts(order.x + order.w, order.y + 100, pay.x, pay.y + 100, { c: UML_LINE, sw: 1.6, dash: '8 6', headSize: 7 }));
  parts.push(...arrowParts(pay.x + pay.w, pay.y + 100, stock.x, stock.y + 100, { c: UML_LINE, sw: 1.6, dash: '8 6', headSize: 7 }));
  parts.push(...arrowParts(pay.x + 110, pay.y + pay.h, core.x + 110, core.y, { c: UML_LINE, sw: 1.6, dash: '8 6', headSize: 7 }));
  parts.push(...arrowParts(stock.x + 100, stock.y + stock.h, core.x + 160, core.y, { c: UML_LINE, sw: 1.6, dash: '8 6', headSize: 7 }));
  items.push(
    textItem(300, 254, 72, 20, '发起支付', { size: 12, color: C.muted }),
    textItem(560, 254, 72, 20, '扣减库存', { size: 12, color: C.muted }),
    textItem(464, 274, 72, 20, '领域事件', { size: 12, color: C.muted })
  );
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}

export function buildUmlComponent() {
  const W = 860, H = 470;
  const parts = [], items = [];
  const comps = [
    { x: 56, y: 84, w: 188, name: '前端应用', color: C.blueDeep, fill: C.blueSoft },
    { x: 338, y: 84, w: 188, name: '订单服务', color: C.green, fill: C.greenSoft },
    { x: 614, y: 84, w: 188, name: '库存服务', color: C.orange, fill: C.orangeSoft },
    { x: 338, y: 310, w: 188, name: '支付网关', color: C.violet, fill: C.violetSoft }
  ];
  comps.forEach((c) => {
    parts.push(rectPart(c.x, c.y, c.w, 70, { f: c.fill, s: c.color, sw: 1.6, rx: 5 }));
    parts.push(rectPart(c.x - 8, c.y + 14, 16, 10, { f: c.fill, s: c.color, sw: 1.4, rx: 2 }));
    parts.push(rectPart(c.x - 8, c.y + 34, 16, 10, { f: c.fill, s: c.color, sw: 1.4, rx: 2 }));
    items.push(textItem(c.x + 14, c.y + 23, c.w - 28, 24, c.name, { size: 15, color: C.ink }));
  });
  parts.push(ellipsePart(300, 118, 10, 10, { f: C.white, s: C.blueDeep, sw: 1.5 }));
  parts.push(ellipsePart(578, 118, 10, 10, { f: C.white, s: C.blueDeep, sw: 1.5 }));
  parts.push(ellipsePart(578, 345, 10, 10, { f: C.white, s: C.blueDeep, sw: 1.5 }));
  parts.push(...arrowParts(244, 118, 290, 118, { c: UML_LINE, sw: 1.6, headSize: 6 }));
  parts.push(...arrowParts(310, 118, 338, 118, { c: UML_LINE, sw: 1.6, headSize: 6 }));
  parts.push(...arrowParts(526, 118, 568, 118, { c: UML_LINE, sw: 1.6, headSize: 6 }));
  parts.push(...arrowParts(588, 118, 614, 118, { c: UML_LINE, sw: 1.6, headSize: 6 }));
  parts.push(...arrowParts(432, 154, 432, 310, { c: UML_LINE, sw: 1.6, dash: '8 6', headSize: 7 }));
  parts.push(...arrowParts(432, 345, 588, 345, { c: UML_LINE, sw: 1.6, headSize: 6 }));
  items.push(
    textItem(250, 88, 90, 20, 'IOrderApi', { size: 12, color: C.muted }),
    textItem(540, 88, 100, 20, 'IStockApi', { size: 12, color: C.muted }),
    textItem(520, 372, 110, 20, 'IPaymentApi', { size: 12, color: C.muted })
  );
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}

export function buildUmlState() {
  const W = 840, H = 460;
  const parts = [], items = [];
  const states = [
    { x: 104, y: 180, w: 122, h: 64, text: '待提交', fill: C.blueSoft, stroke: C.blueDeep },
    { x: 286, y: 180, w: 122, h: 64, text: '审核中', fill: C.orangeSoft, stroke: C.orange },
    { x: 468, y: 180, w: 122, h: 64, text: '已支付', fill: C.greenSoft, stroke: C.green },
    { x: 650, y: 112, w: 122, h: 64, text: '已完成', fill: C.violetSoft, stroke: C.violet },
    { x: 468, y: 326, w: 122, h: 64, text: '已取消', fill: C.roseSoft, stroke: C.rose }
  ];
  states.forEach((s) => items.push(shapeItem(s.x, s.y, s.w, s.h, s.text, {
    fill: s.fill, stroke: s.stroke, sw: 1.7, form: 'rounded'
  })));
  parts.push(ellipsePart(54, 212, 10, 10, { f: C.ink, s: C.ink, sw: 1 }));
  parts.push(ellipsePart(802, 144, 13, 13, { f: C.white, s: C.ink, sw: 1.7 }));
  parts.push(ellipsePart(802, 144, 7, 7, { f: C.ink, s: C.ink, sw: 1 }));
  connector(parts, 64, 212, 104, 212, { headSize: 7 });
  connector(parts, 226, 212, 286, 212, { headSize: 7 });
  connector(parts, 408, 212, 468, 212, { headSize: 7 });
  connector(parts, 590, 212, 650, 144, { headSize: 7 });
  connector(parts, 772, 144, 788, 144, { headSize: 7 });
  connector(parts, 408, 228, 468, 358, { headSize: 7 });
  items.push(
    textItem(232, 186, 44, 20, '提交', { size: 12, color: C.muted }),
    textItem(416, 186, 44, 20, '通过', { size: 12, color: C.muted }),
    textItem(602, 164, 44, 20, '履约', { size: 12, color: C.muted }),
    textItem(444, 286, 44, 20, '拒绝', { size: 12, color: C.muted })
  );
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}

export function buildUmlActivity() {
  const W = 840, H = 560;
  const parts = [], items = [];
  items.push(
    shapeItem(110, 62, 150, 54, '提交申请', { fill: C.blueSoft, stroke: C.blueDeep, sw: 1.7 }),
    shapeItem(330, 190, 160, 92, '资料完整?', { fill: C.orangeSoft, stroke: C.orange, sw: 1.7, form: 'diamond' }),
    shapeItem(560, 92, 170, 54, '进入审核', { fill: C.greenSoft, stroke: C.green, sw: 1.7 }),
    shapeItem(560, 220, 170, 54, '发布结果', { fill: C.violetSoft, stroke: C.violet, sw: 1.7 }),
    shapeItem(560, 344, 170, 54, '补充资料', { fill: C.roseSoft, stroke: C.rose, sw: 1.7 })
  );
  parts.push(ellipsePart(62, 89, 10, 10, { f: C.ink, s: C.ink, sw: 1 }));
  parts.push(ellipsePart(772, 247, 12, 12, { f: C.white, s: C.ink, sw: 1.7 }));
  parts.push(ellipsePart(772, 247, 6.5, 6.5, { f: C.ink, s: C.ink, sw: 1 }));
  connector(parts, 72, 89, 110, 89, { headSize: 7 });
  connector(parts, 260, 89, 348, 190, { headSize: 7 });
  parts.push(...arrowParts(490, 222, 560, 120, { c: UML_LINE, sw: 1.7, headSize: 7 }));
  connector(parts, 645, 146, 645, 220, { headSize: 7 });
  connector(parts, 730, 247, 760, 247, { headSize: 7 });
  parts.push(...arrowParts(490, 252, 560, 370, { c: UML_LINE, sw: 1.7, headSize: 7 }));
  parts.push(polylinePart([[645, 398], [645, 440], [185, 440], [185, 116]], { c: UML_LINE, sw: 1.7 }));
  parts.push(polygonPart([[185, 116], [179, 127], [191, 127]], { f: UML_LINE, s: 'none', sw: 0 }));
  items.push(
    textItem(510, 152, 32, 20, '是', { size: 13, color: C.muted }),
    textItem(510, 306, 32, 20, '否', { size: 13, color: C.muted })
  );
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}

export function buildUmlUseCase() {
  const W = 900, H = 540;
  const parts = [], items = [];
  parts.push(rectPart(250, 34, 510, 472, { f: '#fbfcfe', s: C.grid, sw: 1.6, rx: 10 }));
  parts.push(...actorParts(120, 128));
  parts.push(...actorParts(120, 334));
  parts.push(...actorParts(820, 224));
  items.push(
    textItem(82, 232, 80, 24, '顾客', { size: 15, color: C.ink }),
    textItem(76, 438, 92, 24, '管理员', { size: 15, color: C.ink }),
    textItem(790, 328, 84, 24, '支付系统', { size: 15, color: C.ink }),
    textItem(273, 44, 120, 24, '订单系统', { size: 15, color: C.ink })
  );
  const useCases = [
    { x: 292, y: 90, w: 178, h: 62, text: '浏览商品', fill: C.blueSoft, stroke: C.blueDeep },
    { x: 530, y: 90, w: 178, h: 62, text: '提交订单', fill: C.greenSoft, stroke: C.green },
    { x: 530, y: 246, w: 178, h: 62, text: '支付', fill: C.orangeSoft, stroke: C.orange },
    { x: 292, y: 358, w: 178, h: 62, text: '管理订单', fill: C.violetSoft, stroke: C.violet }
  ];
  useCases.forEach((u) => items.push(shapeItem(u.x, u.y, u.w, u.h, u.text, {
    fill: u.fill, stroke: u.stroke, sw: 1.7, form: 'ellipse'
  })));
  parts.push(linePart(146, 160, 292, 121, { c: UML_LINE, sw: 1.6 }));
  parts.push(linePart(146, 172, 530, 122, { c: UML_LINE, sw: 1.6 }));
  parts.push(linePart(146, 366, 292, 389, { c: UML_LINE, sw: 1.6 }));
  parts.push(linePart(794, 258, 708, 277, { c: UML_LINE, sw: 1.6 }));
  parts.push(...arrowParts(619, 152, 619, 246, { c: UML_LINE, sw: 1.6, dash: '8 6', headSize: 7 }));
  items.push(textItem(634, 186, 96, 20, '<<include>>', { size: 12, color: C.muted }));
  items.unshift(vectorItem(0, 0, W, H, W, H, parts, { c: UML_LINE }));
  return { w: W, h: H, items };
}
