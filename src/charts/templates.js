/**
 * 图表素材库(2026-12-18)。只由按需分块 chart-studio 加载,不占编辑器主包。
 * 模板保存的是 ChartSpec;选中后仍可改数据、配色与标题,不是不可改的图片素材。
 */
import { normalizeChartSpec, chartPalette } from './core.js';

function item(id, name, category, description, spec) {
  return { id, name, category, description, spec: normalizeChartSpec({ preset: id, ...spec }) };
}

const RAW = [
  item('monthly-compare', '月度目标与完成', '对比', '双系列柱状图，适合汇报进度', {
    type: 'bar', title: '月度目标与完成', subtitle: '单位：万元', theme: 'blue', height: 360,
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [{ name: '目标', values: [42, 45, 48, 52, 55, 60] }, { name: '完成', values: [38, 47, 51, 49, 58, 64] }],
    showLabels: false
  }),
  item('quarter-stack', '季度渠道构成', '对比', '堆叠柱状图，观察各渠道累计', {
    type: 'bar', title: '季度渠道构成', subtitle: '单位：万元', theme: 'teal', stack: true,
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [{ name: '直营', values: [18, 22, 26, 31] }, { name: '代理', values: [12, 15, 17, 20] }, { name: '线上', values: [8, 13, 19, 27] }],
    showLabels: false
  }),
  item('feature-ranking', '功能使用排行', '对比', '横向条形图，长名称也清楚', {
    type: 'hbar', title: '热门功能排行', subtitle: '按近 30 天使用次数排序', theme: 'orange',
    categories: ['全文搜索', '收藏文章', '分享内容', '发表评论', '导出文档'],
    series: [{ name: '使用次数', values: [86, 72, 63, 48, 35] }]
  }),
  item('team-output', '团队产出对比', '对比', '三组数据横向比较', {
    type: 'bar', title: '团队产出对比', subtitle: '单位：项', theme: 'violet',
    categories: ['内容', '活动', '产品', '服务'],
    series: [{ name: '华东', values: [32, 28, 24, 19] }, { name: '华南', values: [27, 31, 20, 23] }, { name: '华北', values: [21, 24, 28, 17] }],
    showLabels: false
  }),
  item('visits-trend', '访问趋势', '趋势', '单系列折线，适合日常走势', {
    type: 'line', title: '近 12 周访问趋势', subtitle: '单位：千次', theme: 'blue', height: 360,
    categories: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
    series: [{ name: '访问量', values: [18, 22, 20, 26, 29, 27, 34, 38, 36, 42, 47, 51] }],
    showLabels: false
  }),
  item('dual-trend', '新老用户趋势', '趋势', '双折线观察用户结构变化', {
    type: 'line', title: '新老用户趋势', subtitle: '单位：人', theme: 'violet',
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [{ name: '新用户', values: [120, 156, 148, 196, 224, 270] }, { name: '老用户', values: [180, 192, 210, 228, 246, 268] }],
    showLabels: false
  }),
  item('user-growth', '用户增长面积', '趋势', '面积图强调增长体量', {
    type: 'area', title: '累计用户增长', subtitle: '单位：万人', theme: 'teal',
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [{ name: '累计用户', values: [12, 18, 25, 34, 46, 61] }]
  }),
  item('revenue-trend', '营收与成本', '趋势', '两组面积趋势同时观察', {
    type: 'area', title: '营收与成本趋势', subtitle: '单位：万元', theme: 'orange',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [{ name: '营收', values: [36, 44, 58, 71] }, { name: '成本', values: [28, 31, 39, 46] }],
    showLabels: false
  }),
  item('traffic-wave', '工作日流量波动', '趋势', '折线图观察周期性', {
    type: 'line', title: '一周流量波动', subtitle: '单位：千次', theme: 'rose',
    categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    series: [{ name: '访问量', values: [42, 48, 46, 52, 58, 37, 33] }]
  }),
  item('revenue-share', '收入构成', '占比', '标准饼图展示整体构成', {
    type: 'pie', title: '收入构成', subtitle: '', theme: 'blue',
    categories: ['产品收入', '服务收入', '订阅收入', '其他'],
    series: [{ name: '收入', values: [42, 28, 20, 10] }]
  }),
  item('traffic-source', '流量来源', '占比', '环形图突出核心数据', {
    type: 'donut', title: '流量来源', subtitle: '', theme: 'teal',
    categories: ['自然搜索', '直接访问', '社交媒体', '外部链接'],
    series: [{ name: '访问量', values: [38, 27, 21, 14] }]
  }),
  item('market-share', '市场份额', '占比', '多分类环形图', {
    type: 'donut', title: '市场份额分布', subtitle: '', theme: 'orange',
    categories: ['品牌 A', '品牌 B', '品牌 C', '品牌 D', '其他'],
    series: [{ name: '份额', values: [34, 26, 18, 12, 10] }]
  }),
  item('budget-composition', '年度预算构成', '占比', '饼图查看预算分布', {
    type: 'pie', title: '年度预算构成', subtitle: '单位：%', theme: 'violet',
    categories: ['研发', '市场', '运营', '行政'],
    series: [{ name: '占比', values: [46, 24, 19, 11] }]
  }),
  item('product-review', '用户来源分类', '占比', '环形图比较五类来源', {
    type: 'donut', title: '用户来源分类', subtitle: '', theme: 'rose',
    categories: ['搜索', '推荐', '活动', '广告', '其他'],
    series: [{ name: '人数', values: [31, 25, 19, 15, 10] }]
  }),
  item('investment-output', '投入与产出分布', '分析', '散点图发现离群样本', {
    type: 'scatter', title: '投入与产出分布', subtitle: '横轴为样本，纵轴为产出指数', theme: 'blue',
    categories: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    series: [{ name: '样本', values: [18, 35, 24, 62, 47, 80, 56, 91] }],
    showLabels: false
  }),
  item('channel-efficiency', '渠道效果分布', '分析', '两组散点比较渠道表现', {
    type: 'scatter', title: '渠道效果分布', subtitle: '纵轴为转化指数', theme: 'teal',
    categories: ['甲', '乙', '丙', '丁', '戊', '己'],
    series: [{ name: '线上', values: [38, 52, 61, 45, 74, 68] }, { name: '线下', values: [28, 34, 46, 57, 49, 62] }],
    showLabels: false
  }),
  item('capability-radar', '产品能力评估', '分析', '单组雷达图展示五项能力', {
    type: 'radar', title: '产品能力评估', subtitle: '', theme: 'blue',
    categories: ['体验', '性能', '功能', '稳定', '服务'],
    series: [{ name: '当前版本', values: [82, 74, 88, 91, 78] }]
  }),
  item('competitor-radar', '版本能力对比', '分析', '双组雷达图对照短板', {
    type: 'radar', title: '版本能力对比', subtitle: '', theme: 'violet',
    categories: ['体验', '性能', '功能', '稳定', '服务'],
    series: [{ name: '当前版本', values: [82, 74, 88, 91, 78] }, { name: '目标版本', values: [92, 88, 94, 95, 90] }],
    showLabels: false
  }),
  item('conversion-funnel', '注册转化漏斗', '转化与监控', '核心环节逐级转化', {
    type: 'funnel', title: '注册转化漏斗', subtitle: '', theme: 'orange',
    categories: ['访问', '点击', '注册', '试用', '付费'],
    series: [{ name: '人数', values: [1200, 860, 520, 310, 128] }]
  }),
  item('sales-funnel', '销售跟进漏斗', '转化与监控', '销售阶段与转化规模', {
    type: 'funnel', title: '销售跟进漏斗', subtitle: '', theme: 'teal',
    categories: ['线索', '初访', '方案', '报价', '成交'],
    series: [{ name: '客户数', values: [680, 480, 310, 190, 86] }]
  }),
  item('goal-gauge', '目标完成率', '转化与监控', '仪表盘突出单一进度', {
    type: 'gauge', title: '目标完成率', subtitle: '月度目标：100 万元', theme: 'blue',
    categories: ['完成率'], series: [{ name: '完成率', values: [76] }], min: 0, max: 100, unit: '%',
    showLegend: false
  }),
  item('satisfaction-gauge', '服务满意度', '转化与监控', '百分比仪表盘，适合实时指标', {
    type: 'gauge', title: '服务满意度', subtitle: '本季度调研结果', theme: 'teal',
    categories: ['满意度'], series: [{ name: '满意度', values: [92] }], min: 0, max: 100, unit: '%',
    showLegend: false
  })
];

export const CHART_TEMPLATES = RAW;
export const CHART_TEMPLATE_CATEGORIES = ['全部'].concat(Array.from(new Set(RAW.map((x) => x.category))));

export function getChartTemplate(id) {
  return CHART_TEMPLATES.find((x) => x.id === id) || CHART_TEMPLATES[0];
}

export function filterChartTemplates(category, query) {
  const cat = String(category || '全部');
  const q = String(query || '').trim().toLowerCase();
  return CHART_TEMPLATES.filter((x) => {
    if (cat !== '全部' && x.category !== cat) return false;
    if (!q) return true;
    return (x.name + ' ' + x.description + ' ' + x.category + ' ' + x.spec.type + ' ' + x.id).toLowerCase().indexOf(q) >= 0;
  });
}

function n(v) {
  const x = Math.round(Number(v) * 100) / 100;
  return Number.isFinite(x) ? String(x) : '0';
}

/**
 * 素材卡片的轻量 SVG 缩略图。这里只画示意轮廓,不启动几十个 ECharts 实例;
 * 真正的大图预览与正文都走 ECharts。
 */
export function chartSvgPreview(input) {
  const spec = normalizeChartSpec(input);
  if (!spec) return '<svg viewBox="0 0 220 112" aria-hidden="true"></svg>';
  const colors = chartPalette(spec.theme).colors;
  const W = 220, H = 112;
  const parts = [];
  const add = (s) => parts.push(s);

  if (spec.type === 'pie' || spec.type === 'donut') {
    const vals = spec.categories.map((_, i) => Math.max(0, spec.series[0].values[i] || 0));
    const sum = vals.reduce((a, b) => a + b, 0) || 1;
    const r = 31, circ = 2 * Math.PI * r;
    let off = 0;
    vals.forEach((v, i) => {
      const len = circ * v / sum;
      add('<circle cx="110" cy="56" r="' + r + '" fill="none" stroke="' + colors[i % colors.length] + '" stroke-width="' + (spec.type === 'donut' ? 12 : 19) + '" stroke-dasharray="' + n(len) + ' ' + n(circ - len) + '" stroke-dashoffset="' + n(-off) + '" transform="rotate(-90 110 56)"/>');
      off += len;
    });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'gauge') {
    add('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="#dfe6ef" stroke-width="13" stroke-linecap="round"/>');
    const ratio = Math.max(0, Math.min(1, ((spec.series[0].values[0] || 0) - spec.min) / Math.max(1, spec.max - spec.min)));
    add('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="' + colors[0] + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + n(134 * ratio) + ' 220"/>');
    add('<circle cx="110" cy="62" r="5" fill="' + colors[0] + '"/>');
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'funnel') {
    const vals = spec.categories.map((_, i) => Math.max(1, spec.series[0].values[i] || 1));
    const max = Math.max.apply(null, vals) || 1;
    const step = 76 / vals.length;
    vals.forEach((v, i) => {
      const topW = 46 + 72 * v / max;
      const botW = i + 1 < vals.length ? 46 + 72 * vals[i + 1] / max : Math.max(30, topW * 0.7);
      const y = 20 + i * step;
      add('<path d="M' + n(110 - topW / 2) + ' ' + n(y) + ' L' + n(110 + topW / 2) + ' ' + n(y) + ' L' + n(110 + botW / 2) + ' ' + n(y + step - 2) + ' L' + n(110 - botW / 2) + ' ' + n(y + step - 2) + ' Z" fill="' + colors[i % colors.length] + '"/>');
    });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'radar') {
    const cx = 110, cy = 57, r = 39, count = spec.categories.length;
    const pt = (i, scale) => {
      const a = -Math.PI / 2 + i * Math.PI * 2 / count;
      return [cx + Math.cos(a) * r * scale, cy + Math.sin(a) * r * scale];
    };
    for (let ring = 1; ring <= 3; ring++) {
      const pts = spec.categories.map((_, i) => pt(i, ring / 3).map(n).join(',')).join(' ');
      add('<polygon points="' + pts + '" fill="none" stroke="#dfe6ef" stroke-width="1"/>');
    }
    let max = 1;
    spec.series.forEach((s) => s.values.forEach((v) => { max = Math.max(max, Math.abs(v)); }));
    spec.series.slice(0, 2).forEach((s, si) => {
      const pts = s.values.map((v, i) => pt(i, Math.abs(v) / max).map(n).join(',')).join(' ');
      add('<polygon points="' + pts + '" fill="' + colors[si % colors.length] + '" fill-opacity=".16" stroke="' + colors[si % colors.length] + '" stroke-width="2"/>');
    });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'hbar') {
    const vals = spec.series[0].values.map((v) => Math.max(0, v));
    const max = Math.max.apply(null, vals) || 1;
    vals.slice(0, 6).forEach((v, i) => {
      const y = 16 + i * 14, w = 70 + 110 * v / max;
      add('<rect x="20" y="' + y + '" width="' + n(w) + '" height="8" rx="4" fill="' + colors[i % colors.length] + '"/>');
    });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  const all = spec.series.flatMap((s) => s.values);
  let max = Math.max.apply(null, all.map((v) => Math.abs(v)));
  max = max > 0 ? max : 1;
  const left = 18, right = 202, top = 17, bottom = 89;
  if (spec.type === 'line' || spec.type === 'area' || spec.type === 'scatter') {
    add('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>');
    spec.series.slice(0, 3).forEach((s, si) => {
      const color = colors[si % colors.length];
      const pts = s.values.slice(0, 12).map((v, i, arr) => {
        const x = left + (right - left) * (arr.length <= 1 ? 0.5 : i / (arr.length - 1));
        const y = bottom - (bottom - top) * Math.max(0, v) / max;
        return [x, y];
      });
      if (spec.type === 'scatter') {
        pts.forEach((p) => add('<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="3.5" fill="' + color + '" fill-opacity=".82"/>'));
      } else {
        if (spec.type === 'area' && pts.length) add('<polygon points="' + [left + ',' + bottom].concat(pts.map((p) => n(p[0]) + ',' + n(p[1])), [pts[pts.length - 1][0] + ',' + bottom]).join(' ') + '" fill="' + color + '" fill-opacity=".16"/>');
        add('<polyline points="' + pts.map((p) => n(p[0]) + ',' + n(p[1])).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>');
      }
    });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  const count = spec.categories.length;
  const groupW = (right - left) / count;
  const seriesCount = Math.min(4, spec.series.length);
  const barW = Math.min(15, groupW * 0.72 / seriesCount);
  spec.categories.slice(0, 18).forEach((_, i) => {
    let base = 0;
    for (let si = 0; si < seriesCount; si++) {
      const v = Math.max(0, spec.series[si].values[i] || 0);
      const h = (bottom - top) * v / max * (spec.stack ? 0.72 : 1);
      const x = left + groupW * i + (groupW - barW * seriesCount) / 2 + barW * si;
      const y = spec.stack ? bottom - base - h : bottom - h;
      add('<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(Math.max(2, barW - 1.5)) + '" height="' + n(Math.max(1, h)) + '" rx="1.5" fill="' + colors[si % colors.length] + '"/>');
      base += h;
    }
  });
  return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
}

