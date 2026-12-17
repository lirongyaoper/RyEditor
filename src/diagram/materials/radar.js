const SERIES = [
  { name: '方案 A', color: '#3b82d0' },
  { name: '方案 B', color: '#d99a2b' }
];

const CONFIG = {
  12: {
    labels: ['维度1', '维度2', '维度3', '维度4', '维度5', '维度6', '维度7', '维度8', '维度9', '维度10', '维度11', '维度12'],
    a: [58, 72, 50, 82, 62, 70, 52, 88, 66, 74, 80, 60],
    b: [78, 60, 72, 52, 90, 64, 80, 56, 70, 60, 54, 74]
  },
  6: {
    labels: ['产品力', '交付力', '服务力', '增长力', '组织力', '创新力'],
    a: [76, 58, 84, 65, 90, 70],
    b: [60, 82, 64, 88, 58, 76]
  },
  5: {
    labels: ['战略', '组织', '流程', '技术', '人才'],
    a: [84, 62, 90, 68, 76],
    b: [66, 86, 58, 80, 88]
  }
};

/* 雷达图保存为一个语义元素:维度、系列名、颜色和 0..100 的数值都在元素上,编辑器与前台同源渲染 */
export function buildRadar(dimensions) {
  const n = CONFIG[dimensions] ? dimensions : 12;
  const cfg = CONFIG[n];
  return {
    w: 680,
    h: 600,
    items: [{
      k: 'radar',
      x: 0,
      y: 0,
      w: 680,
      h: 600,
      dims: cfg.labels.slice(),
      series: [
        { name: SERIES[0].name, color: SERIES[0].color, vals: cfg.a.slice() },
        { name: SERIES[1].name, color: SERIES[1].color, vals: cfg.b.slice() }
      ]
    }]
  };
}
