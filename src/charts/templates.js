/**
 * 图表素材库(2026-12-18)。只由按需分块 chart-studio 加载,不占编辑器主包。
 * 模板保存的是 ChartSpec;选中后仍可改数据、配色与标题,不是不可改的图片素材。
 */
import { normalizeChartSpec, chartPalette, chartTypeMeta } from './core.js';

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

RAW.push(
  item('release-cadence', '版本发布节奏', '趋势', '阶梯图观察阶段内的稳定与跳变', { type: 'step', title: '版本发布节奏', subtitle: '单位：次', theme: 'blue', smooth: false, categories: ['1月', '2月', '3月', '4月', '5月', '6月'], series: [{ name: '发布次数', values: [4, 4, 7, 7, 9, 12] }] }),
  item('product-river', '产品线热度演变', '趋势', '主题河流图观察多系列份额变化', { type: 'themeRiver', title: '产品线热度演变', subtitle: '面积表示各系列在时间上的体量', theme: 'teal', categories: ['1月', '2月', '3月', '4月', '5月', '6月'], series: [{ name: '内容', values: [18, 22, 25, 28, 31, 35] }, { name: '社区', values: [12, 15, 17, 22, 26, 30] }, { name: '工具', values: [8, 11, 15, 18, 24, 29] }] }),
  item('channel-river', '渠道流量结构', '趋势', '主题河流图比较渠道结构演变', { type: 'themeRiver', title: '渠道流量结构', subtitle: '单位：千次', theme: 'violet', categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: '搜索', values: [36, 40, 43, 48] }, { name: '推荐', values: [22, 27, 32, 38] }, { name: '社交', values: [14, 18, 21, 26] }, { name: '直接', values: [18, 20, 19, 22] }] }),
  item('stacked-revenue', '季度营收构成', '对比', '堆叠柱状图比较部分与总量', { type: 'stackedBar', title: '季度营收构成', subtitle: '单位：万元', theme: 'blue', stack: true, categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: '产品', values: [28, 34, 39, 46] }, { name: '服务', values: [16, 20, 23, 27] }, { name: '订阅', values: [9, 13, 18, 24] }], showLabels: false }),
  item('cost-stack', '成本结构变化', '对比', '堆叠柱状图观察各项成本累积', { type: 'stackedBar', title: '成本结构变化', subtitle: '单位：万元', theme: 'orange', stack: true, categories: ['上半年', '下半年', '今年', '明年'], series: [{ name: '人力', values: [42, 46, 88, 94] }, { name: '研发', values: [24, 28, 52, 60] }, { name: '运营', values: [18, 17, 35, 38] }], showLabels: false }),
  item('percent-market', '市场份额(100%)', '占比', '百分比堆叠图比较每年内部构成', { type: 'percentBar', title: '市场份额变化', subtitle: '每年合计为 100%', theme: 'teal', stack: true, categories: ['2023', '2024', '2025'], series: [{ name: '直营', values: [42, 46, 51] }, { name: '代理', values: [33, 30, 27] }, { name: '线上', values: [25, 24, 22] }] }),
  item('percent-budget', '预算占比对比', '占比', '百分比堆叠图对齐部门年度结构', { type: 'percentBar', title: '预算占比对比', subtitle: '各部门合计 100%', theme: 'violet', stack: true, categories: ['2024', '2025', '2026'], series: [{ name: '研发', values: [48, 52, 55] }, { name: '市场', values: [24, 22, 20] }, { name: '运营', values: [18, 17, 16] }, { name: '行政', values: [10, 9, 9] }] }),
  item('combo-sales', '销售额与增长趋势', '对比', '柱形表示规模，折线表示趋势', { type: 'combo', title: '销售额与增长趋势', subtitle: '柱形为规模，折线为增长率', theme: 'blue', categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: '销售额', values: [46, 58, 67, 82] }, { name: '增长率', values: [18, 26, 16, 22] }] }),
  item('combo-traffic', '访问与转化趋势', '对比', '同时比较规模与趋势', { type: 'combo', title: '访问与转化趋势', subtitle: '柱形为访问量，折线为转化率', theme: 'violet', categories: ['1月', '2月', '3月', '4月', '5月', '6月'], series: [{ name: '访问量', values: [120, 148, 165, 192, 226, 254] }, { name: '转化率', values: [28, 31, 30, 35, 38, 42] }] }),
  item('waterfall-profit', '利润变动瀑布', '对比', '瀑布图展示正负因素对利润的累计影响', { type: 'waterfall', title: '利润变动过程', subtitle: '正负值表示各项增减', theme: 'orange', showLegend: false, categories: ['期初利润', '收入增长', '成本变化', '税费', '其他', '期末利润'], series: [{ name: '变动额', values: [0, 86, -32, -18, 9, 45] }] }),
  item('waterfall-cash', '经营现金流变动', '对比', '瀑布图拆解现金流来源与去向', { type: 'waterfall', title: '经营现金流变动', subtitle: '单位：万元', theme: 'teal', showLegend: false, categories: ['期初现金', '销售回款', '采购付款', '人力支出', '投资支出', '期末现金'], series: [{ name: '变动额', values: [0, 142, -58, -46, -28, 10] }] }),
  item('histogram-response', '接口响应分布', '统计分布', '直方图观察响应时间落在哪些区间', { type: 'histogram', title: '接口响应时间分布', subtitle: '单位：次', theme: 'blue', showLegend: false, categories: ['0-100ms', '100-200ms', '200-300ms', '300-500ms', '500ms 以上'], series: [{ name: '请求数', values: [42, 128, 86, 53, 21] }] }),
  item('histogram-score', '用户评分分布', '统计分布', '直方图查看评分集中区间', { type: 'histogram', title: '用户评分分布', subtitle: '单位：人', theme: 'rose', showLegend: false, categories: ['1 分', '2 分', '3 分', '4 分', '5 分'], series: [{ name: '人数', values: [12, 18, 42, 96, 148] }] }),
  item('pareto-defect', '缺陷原因帕累托', '统计分布', '找出贡献最大的主要缺陷原因', { type: 'pareto', title: '缺陷原因帕累托分析', subtitle: '柱形为数量，折线为累计占比', theme: 'orange', categories: ['配置错误', '接口超时', '数据异常', '权限问题', '其他'], series: [{ name: '缺陷数', values: [82, 54, 31, 18, 9] }] }),
  item('pareto-complaint', '投诉原因帕累托', '统计分布', '把投诉集中于关键少数问题', { type: 'pareto', title: '投诉原因帕累托分析', subtitle: '单位：件', theme: 'violet', categories: ['物流延迟', '商品质量', '客服响应', '退款流程', '其他'], series: [{ name: '投诉数', values: [64, 48, 29, 17, 8] }] }),
  item('bubble-market', '市场气泡对比', '统计分布', '气泡图同时比较规模和产出', { type: 'bubble', title: '市场气泡对比', subtitle: '气泡面积表示市场权重', theme: 'blue', categories: ['华东', '华南', '华北', '西南', '西北', '东北'], series: [{ name: '市场指数', values: [82, 74, 68, 52, 41, 36] }] }),
  item('bubble-campaign', '渠道投放气泡', '统计分布', '用气泡面积观察渠道投入产出', { type: 'bubble', title: '渠道投放气泡', subtitle: '气泡越大表示投放权重越高', theme: 'teal', categories: ['搜索', '信息流', '社交', '联盟', '线下'], series: [{ name: '产出指数', values: [88, 76, 69, 54, 46] }] }),
  item('box-score', '团队绩效箱线图', '统计分布', '比较中位数、四分位区间和极值', { type: 'boxplot', title: '团队绩效分布', subtitle: '比较中位数与离散区间', theme: 'blue', showLegend: false, categories: ['内容组', '产品组', '研发组', '运营组'], series: [{ name: '最小值', values: [62, 58, 66, 55] }, { name: '下四分位', values: [74, 71, 78, 68] }, { name: '中位数', values: [82, 80, 86, 76] }, { name: '上四分位', values: [90, 88, 92, 84] }, { name: '最大值', values: [98, 95, 97, 91] }] }),
  item('box-latency', '服务延迟箱线图', '统计分布', '观察不同服务延迟分布和长尾', { type: 'boxplot', title: '服务延迟分布', subtitle: '单位：毫秒', theme: 'teal', showLegend: false, categories: ['登录', '搜索', '详情', '下单'], series: [{ name: '最小值', values: [18, 26, 34, 42] }, { name: '下四分位', values: [32, 48, 58, 72] }, { name: '中位数', values: [48, 72, 88, 106] }, { name: '上四分位', values: [76, 108, 132, 156] }, { name: '最大值', values: [142, 188, 226, 284] }] }),
  item('stock-kline', '指数走势 K 线', '统计分布', '展示开盘、收盘、最低与最高', { type: 'candlestick', title: '指数走势 K 线', subtitle: '五个交易日', theme: 'orange', showLegend: false, categories: ['周一', '周二', '周三', '周四', '周五'], series: [{ name: '开盘', values: [96, 99, 101, 98, 103] }, { name: '收盘', values: [99, 101, 98, 103, 106] }, { name: '最低', values: [94, 97, 96, 97, 101] }, { name: '最高', values: [101, 103, 102, 105, 108] }] }),
  item('market-kline', '市场价格 K 线', '统计分布', '跟踪价格波动区间', { type: 'candlestick', title: '市场价格 K 线', subtitle: '最近六个周期', theme: 'slate', showLegend: false, categories: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'], series: [{ name: '开盘', values: [126, 132, 128, 138, 144, 141] }, { name: '收盘', values: [132, 128, 138, 144, 141, 149] }, { name: '最低', values: [122, 124, 126, 134, 138, 139] }, { name: '最高', values: [136, 135, 142, 148, 147, 153] }] }),
  item('heat-activity', '活跃时段热力图', '统计分布', '用颜色观察一周各时段活跃度', { type: 'heatmap', title: '一周活跃时段热力图', subtitle: '颜色越深表示活跃度越高', theme: 'blue', showLegend: false, categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], series: [{ name: '上午', values: [42, 48, 45, 52, 58, 34, 28] }, { name: '下午', values: [68, 74, 71, 78, 82, 52, 44] }, { name: '晚间', values: [78, 84, 88, 86, 92, 74, 66] }] }),
  item('heat-region', '区域销售热力图', '统计分布', '比较区域与季度销售矩阵', { type: 'heatmap', title: '区域销售热力图', subtitle: '单位：万元', theme: 'orange', showLegend: false, categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: '华东', values: [48, 54, 62, 71] }, { name: '华南', values: [42, 46, 51, 58] }, { name: '华北', values: [36, 41, 47, 53] }, { name: '西南', values: [28, 32, 38, 44] }] }),
  item('rose-channel', '渠道贡献玫瑰图', '占比', '玫瑰图用半径强化渠道差异', { type: 'rose', title: '渠道贡献玫瑰图', subtitle: '', theme: 'rose', categories: ['搜索', '推荐', '活动', '广告', '直接访问'], series: [{ name: '贡献', values: [42, 34, 26, 20, 14] }] }),
  item('rose-product', '产品销量玫瑰图', '占比', '用扇区半径突出主力品类', { type: 'rose', title: '产品销量玫瑰图', subtitle: '', theme: 'orange', categories: ['数码', '家居', '服饰', '食品', '图书'], series: [{ name: '销量', values: [68, 54, 46, 38, 24] }] }),
  item('treemap-category', '品类销售矩形树图', '占比', '用面积比较各品类销售规模', { type: 'treemap', title: '品类销售构成', subtitle: '面积表示销售规模', theme: 'teal', showLegend: false, categories: ['数码', '家居', '服饰', '食品', '图书', '其他'], series: [{ name: '销售额', values: [58, 46, 39, 31, 22, 14] }] }),
  item('treemap-traffic', '流量入口矩形树图', '占比', '观察各入口带来的访问量', { type: 'treemap', title: '流量入口构成', subtitle: '单位：千次', theme: 'blue', showLegend: false, categories: ['自然搜索', '直接访问', '推荐文章', '社交媒体', '外部链接', '其他'], series: [{ name: '访问量', values: [48, 36, 28, 24, 17, 9] }] }),
  item('sunburst-budget', '部门预算旭日图', '占比', '展示总预算到部门的两层占比', { type: 'sunburst', title: '部门预算构成', subtitle: '', theme: 'violet', showLegend: false, categories: ['研发', '市场', '运营', '服务', '行政'], series: [{ name: '预算', values: [42, 24, 18, 11, 5] }] }),
  item('sunburst-product', '产品线收入旭日图', '占比', '内圈总量、外圈产品线占比', { type: 'sunburst', title: '产品线收入构成', subtitle: '', theme: 'rose', showLegend: false, categories: ['内容', '社区', '工具', '服务', '会员'], series: [{ name: '收入', values: [36, 24, 20, 12, 8] }] }),
  item('parallel-phone', '机型能力平行坐标', '分析', '比较各机型多维能力分布', { type: 'parallel', title: '机型能力对比', subtitle: '每条折线代表一款产品', theme: 'blue', categories: ['价格', '性能', '续航', '功能', '口碑'], series: [{ name: '机型 A', values: [72, 88, 76, 84, 81] }, { name: '机型 B', values: [86, 78, 82, 72, 75] }, { name: '机型 C', values: [64, 92, 90, 88, 86] }] }),
  item('parallel-candidate', '候选人评估平行坐标', '分析', '比较候选人各维度评分', { type: 'parallel', title: '候选人综合评估', subtitle: '每条折线代表一位候选人', theme: 'teal', categories: ['专业', '沟通', '协作', '经验', '潜力'], series: [{ name: '候选人 A', values: [88, 76, 82, 74, 80] }, { name: '候选人 B', values: [76, 86, 78, 82, 84] }, { name: '候选人 C', values: [82, 74, 88, 80, 78] }] }),
  item('sankey-growth', '用户增长桑基图', '关系与流向', '展示从访问到付费各环节的流量分配', { type: 'sankey', title: '用户增长流向', subtitle: '带宽表示流量规模', theme: 'blue', showLegend: false, categories: ['访问', '注册', '试用', '付费', '流失'], series: [{ name: '流量', values: [1000, 620, 360, 128, 800] }], links: [{ source: 0, target: 1, value: 620 }, { source: 0, target: 4, value: 380 }, { source: 1, target: 2, value: 360 }, { source: 1, target: 4, value: 260 }, { source: 2, target: 3, value: 128 }, { source: 2, target: 4, value: 232 }] }),
  item('sankey-budget', '预算流向桑基图', '关系与流向', '追踪预算从部门到项目的流向', { type: 'sankey', title: '预算流向', subtitle: '单位：万元', theme: 'teal', showLegend: false, categories: ['总预算', '研发', '市场', '运营', '产品', '渠道', '内容'], series: [{ name: '预算', values: [100, 48, 22, 30, 30, 20, 18] }], links: [{ source: 0, target: 1, value: 48 }, { source: 0, target: 2, value: 22 }, { source: 0, target: 3, value: 30 }, { source: 1, target: 4, value: 30 }, { source: 1, target: 5, value: 18 }, { source: 2, target: 5, value: 22 }, { source: 3, target: 6, value: 18 }, { source: 1, target: 6, value: 18 }] }),
  item('graph-content', '内容生态关系网络', '关系与流向', '用节点与连线观察生态连接', { type: 'graph', title: '内容生态关系网络', subtitle: '节点大小表示连接强度', theme: 'teal', showLegend: false, categories: ['用户', '内容', '搜索', '推荐', '社区', '收藏'], series: [{ name: '连接量', values: [30, 28, 22, 25, 18, 14] }], links: [{ source: 0, target: 1, value: 16 }, { source: 0, target: 2, value: 12 }, { source: 1, target: 3, value: 18 }, { source: 2, target: 3, value: 11 }, { source: 0, target: 4, value: 9 }, { source: 1, target: 5, value: 8 }, { source: 4, target: 1, value: 7 }] }),
  item('graph-system', '系统依赖关系网络', '关系与流向', '观察系统模块之间的依赖连接', { type: 'graph', title: '系统依赖关系网络', subtitle: '连线表示调用关系', theme: 'violet', showLegend: false, categories: ['网关', '用户', '内容', '搜索', '消息', '存储'], series: [{ name: '连接量', values: [26, 20, 24, 18, 12, 30] }], links: [{ source: 0, target: 1, value: 14 }, { source: 0, target: 2, value: 16 }, { source: 0, target: 3, value: 12 }, { source: 0, target: 4, value: 8 }, { source: 1, target: 5, value: 14 }, { source: 2, target: 5, value: 18 }, { source: 3, target: 2, value: 9 }, { source: 4, target: 5, value: 7 }] }),
  item('bullet-region', '区域目标完成子弹图', '转化与监控', '柱形为实际值，标记为目标值', { type: 'bullet', title: '区域目标完成情况', subtitle: '柱形为实际值，标记为目标值', theme: 'blue', categories: ['华东', '华南', '华北', '西南'], series: [{ name: '实际', values: [82, 74, 68, 58] }, { name: '目标', values: [100, 90, 85, 80] }] }),
  item('bullet-kpi', '核心指标达成子弹图', '转化与监控', '比较团队实际值与目标线', { type: 'bullet', title: '核心指标达成情况', subtitle: '实际值与目标值对比', theme: 'teal', categories: ['收入', '回款', '新增', '留存'], series: [{ name: '实际', values: [92, 84, 76, 88] }, { name: '目标', values: [100, 95, 90, 92] }] })
);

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
    const meta = chartTypeMeta(x.spec.type);
    return (x.name + ' ' + x.description + ' ' + x.category + ' ' + x.spec.type + ' ' + x.id + ' ' + meta.label + ' ' + meta.hint).toLowerCase().indexOf(q) >= 0;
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
  const extra = chartSvgPreviewExtra(spec, colors, parts, add);
  if (extra) return extra;

  if (spec.type === 'pie' || spec.type === 'donut' || spec.type === 'rose') {
    const vals = spec.categories.map((_, i) => Math.max(0, spec.series[0].values[i] || 0));
    const sum = vals.reduce((a, b) => a + b, 0) || 1;
    const r = 31, circ = 2 * Math.PI * r;
    let off = 0;
    vals.forEach((v, i) => {
      const len = circ * v / sum;
      add('<circle cx="110" cy="56" r="' + r + '" fill="none" stroke="' + colors[i % colors.length] + '" stroke-width="' + (spec.type === 'donut' ? 12 : (spec.type === 'rose' ? 15 : 19)) + '" stroke-dasharray="' + n(len) + ' ' + n(circ - len) + '" stroke-dashoffset="' + n(-off) + '" transform="rotate(-90 110 56)"/>');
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
  if (spec.type === 'line' || spec.type === 'area' || spec.type === 'scatter' || spec.type === 'bubble') {
    add('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>');
    spec.series.slice(0, 3).forEach((s, si) => {
      const color = colors[si % colors.length];
      const pts = s.values.slice(0, 12).map((v, i, arr) => {
        const x = left + (right - left) * (arr.length <= 1 ? 0.5 : i / (arr.length - 1));
        const y = bottom - (bottom - top) * Math.max(0, v) / max;
        return [x, y];
      });
      if (spec.type === 'scatter' || spec.type === 'bubble') {
        s.values.slice(0, 12).forEach((v, i) => { const p = pts[i]; const r = spec.type === 'bubble' ? Math.max(3, Math.min(9, 3 + Math.sqrt(Math.abs(v) / max) * 6)) : 3.5; add('<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="' + n(r) + '" fill="' + color + '" fill-opacity=".82"/>'); });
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

function chartSvgPreviewExtra(spec, colors, parts, add) {
  const first = spec.series[0].values.map((v) => Math.max(0, Number(v) || 0));

  if (spec.type === 'step') {
    add('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>');
    spec.series.slice(0, 3).forEach((s, si) => {
      const vals = s.values.slice(0, 12); const max = Math.max(1, ...vals.map((v) => Math.abs(v)));
      const pts = vals.map((v, i) => [18 + 184 * (vals.length <= 1 ? 0.5 : i / (vals.length - 1)), 89 - 72 * Math.max(0, v) / max]);
      let d = ''; pts.forEach((p, i) => { const prev = pts[i - 1]; if (!prev) d += 'M' + n(p[0]) + ' ' + n(p[1]); else d += ' H' + n(p[0]) + ' V' + n(p[1]); });
      add('<path d="' + d + '" fill="none" stroke="' + colors[si % colors.length] + '" stroke-width="2.5" stroke-linejoin="round"/>');
    });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'treemap') {
    const vals = first.slice(0, 8); const sum = vals.reduce((a, b) => a + b, 0) || 1; let x = 18, y = 14, w = 184, h = 82, rest = sum;
    vals.forEach((v, i) => { const ratio = v / rest; if (w >= h) { const rw = Math.max(8, w * ratio); add('<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(rw - 2) + '" height="' + n(h - 2) + '" rx="1.5" fill="' + colors[i % colors.length] + '"/>'); x += rw; w -= rw; } else { const rh = Math.max(8, h * ratio); add('<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w - 2) + '" height="' + n(rh - 2) + '" rx="1.5" fill="' + colors[i % colors.length] + '"/>'); y += rh; h -= rh; } rest -= v; });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'sunburst') {
    const sum = first.reduce((a, b) => a + b, 0) || 1; let off = 0;
    add('<circle cx="110" cy="56" r="17" fill="none" stroke="' + colors[0] + '" stroke-width="12"/>');
    first.forEach((v, i) => { const r = 34, len = 2 * Math.PI * r * v / sum; add('<circle cx="110" cy="56" r="' + r + '" fill="none" stroke="' + colors[i % colors.length] + '" stroke-width="14" stroke-dasharray="' + n(len) + ' ' + n(2 * Math.PI * r - len) + '" stroke-dashoffset="' + n(-off) + '" transform="rotate(-90 110 56)"/>'); off += len; });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'heatmap') {
    const cols = spec.categories.length, rows = Math.min(5, spec.series.length), max = Math.max(1, ...spec.series.flatMap((s) => s.values.map((v) => Math.abs(v)))); const cw = 184 / cols, ch = 76 / rows;
    spec.series.slice(0, rows).forEach((s, y) => s.values.slice(0, cols).forEach((v, x) => { const alpha = 0.12 + 0.88 * Math.abs(v) / max; add('<rect x="' + n(18 + x * cw + 1) + '" y="' + n(17 + y * ch + 1) + '" width="' + n(cw - 2) + '" height="' + n(ch - 2) + '" rx="1" fill="' + colors[0] + '" fill-opacity="' + n(alpha) + '"/>'); }));
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'boxplot') {
    const count = Math.min(6, spec.categories.length), left = 24, span = 172, all = spec.series.flatMap((s) => s.values); const max = Math.max(1, ...all);
    spec.categories.slice(0, count).forEach((_, i) => { const vals = [0, 1, 2, 3, 4].map((s) => Math.abs(spec.series[s] && spec.series[s].values[i] || 0)).sort((a, b) => a - b); const cx = left + span * (i + 0.5) / count, lo = 92 - 72 * vals[0] / max, hi = 92 - 72 * vals[4] / max, q1 = 92 - 72 * vals[1] / max, q3 = 92 - 72 * vals[3] / max, med = 92 - 72 * vals[2] / max; add('<line x1="' + n(cx) + '" y1="' + n(lo) + '" x2="' + n(cx) + '" y2="' + n(hi) + '" stroke="' + colors[0] + '" stroke-width="1.5"/><rect x="' + n(cx - 8) + '" y="' + n(hi) + '" width="16" height="' + n(Math.max(2, lo - hi)) + '" rx="1" fill="' + colors[0] + '" fill-opacity=".25" stroke="' + colors[0] + '"/><line x1="' + n(cx - 8) + '" y1="' + n(med) + '" x2="' + n(cx + 8) + '" y2="' + n(med) + '" stroke="' + colors[0] + '" stroke-width="2"/>'); });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'candlestick') {
    const n0 = Math.min(8, spec.categories.length), step = 184 / n0, all = spec.series.flatMap((s) => s.values); const min = Math.min(...all, 0), max = Math.max(1, ...all);
    spec.categories.slice(0, n0).forEach((_, i) => { const o = spec.series[0].values[i], c = spec.series[1].values[i], l = spec.series[2].values[i], h = spec.series[3].values[i]; const y = (v) => 91 - 75 * (v - min) / Math.max(1, max - min), x = 18 + step * (i + 0.5); add('<line x1="' + n(x) + '" y1="' + n(y(h)) + '" x2="' + n(x) + '" y2="' + n(y(l)) + '" stroke="#8b95a6"/><rect x="' + n(x - 7) + '" y="' + n(Math.min(y(o), y(c))) + '" width="14" height="' + n(Math.max(2, Math.abs(y(o) - y(c)))) + '" fill="' + (c >= o ? '#22a06b' : '#e5484d') + '"/>'); });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'waterfall') {
    const vals = spec.series[0].values, run = []; let acc = 0; vals.forEach((v) => { if (v >= 0) { run.push([acc, acc + v]); acc += v; } else { run.push([acc + v, acc]); acc += v; } }); const max = Math.max(1, ...run.flat()); const bw = 184 / Math.max(1, vals.length);
    vals.forEach((v, i) => { const top = 91 - 74 * run[i][1] / max, bot = 91 - 74 * run[i][0] / max; add('<rect x="' + n(18 + i * bw + 3) + '" y="' + n(top) + '" width="' + n(Math.max(3, bw - 6)) + '" height="' + n(Math.max(1, bot - top)) + '" rx="1.5" fill="' + (v < 0 ? colors[3] || '#e5484d' : colors[0]) + '"/>'); });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'pareto') {
    const sorted = spec.series[0].values.map((v, i) => ({ v: Math.max(0, v), i })).sort((a, b) => b.v - a.v); const sum = sorted.reduce((a, b) => a + b.v, 0) || 1; const bw = 184 / Math.max(1, sorted.length); let acc = 0; const pts = [];
    sorted.forEach((x, i) => { const h = 72 * x.v / Math.max(1, sorted[0].v); add('<rect x="' + n(18 + i * bw + 3) + '" y="' + n(90 - h) + '" width="' + n(Math.max(3, bw - 6)) + '" height="' + n(h) + '" rx="1" fill="' + colors[0] + '" fill-opacity=".72"/>'); acc += x.v; pts.push([18 + bw * (i + 0.5), 90 - 72 * acc / sum]); });
    add('<polyline points="' + pts.map((p) => n(p[0]) + ',' + n(p[1])).join(' ') + '" fill="none" stroke="' + colors[1] + '" stroke-width="2.2"/>');
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'bullet') {
    const rows = Math.min(6, spec.categories.length), max = Math.max(1, ...spec.series.flatMap((s) => s.values));
    spec.categories.slice(0, rows).forEach((_, i) => { const y = 17 + i * 14; add('<rect x="20" y="' + y + '" width="' + n(180 * Math.max(0, spec.series[0].values[i] || 0) / max) + '" height="9" rx="2" fill="' + colors[0] + '"/><rect x="' + n(20 + 180 * Math.max(0, spec.series[1].values[i] || 0) / max - 2) + '" y="' + (y - 2) + '" width="4" height="13" rx="1" fill="' + (colors[3] || '#e5484d') + '"/>'); });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'combo') {
    const all = spec.series.flatMap((s) => s.values); const max = Math.max(1, ...all); const bw = 184 / Math.max(1, spec.categories.length);
    spec.series.forEach((s, si) => { if (si === 0) s.values.forEach((v, i) => { const h = 72 * Math.max(0, v) / max; add('<rect x="' + n(18 + i * bw + bw * 0.18) + '" y="' + n(90 - h) + '" width="' + n(bw * 0.64) + '" height="' + n(h) + '" rx="1.5" fill="' + colors[0] + '" fill-opacity=".72"/>'); }); else { const pts = s.values.map((v, i) => [18 + bw * (i + 0.5), 90 - 72 * Math.max(0, v) / max]); add('<polyline points="' + pts.map((p) => n(p[0]) + ',' + n(p[1])).join(' ') + '" fill="none" stroke="' + colors[si % colors.length] + '" stroke-width="2.2"/>'); } });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'stackedBar' || spec.type === 'percentBar' || spec.type === 'histogram') {
    const count = Math.min(8, spec.categories.length), bw = 184 / Math.max(1, count), rows = spec.series.slice(0, 5);
    spec.categories.slice(0, count).forEach((_, i) => { const vals = rows.map((s) => Math.max(0, Number(s.values[i]) || 0)); const sum = vals.reduce((a, b) => a + b, 0) || 1; const max = Math.max(...rows.flatMap((s) => s.values.map((v) => Math.max(0, v))), 1); let base = 0; rows.forEach((s, si) => { const v = spec.type === 'percentBar' ? vals[si] / sum : vals[si] / max; const h = 74 * v * (spec.type === 'histogram' ? 1 : 0.85); const x = 18 + i * bw + (spec.type === 'percentBar' || spec.type === 'stackedBar' ? 3 : bw * (si + 1) / (rows.length + 1) - 3); const y = 90 - base - h; add('<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(spec.type === 'histogram' ? Math.max(3, bw - 2) : Math.max(2, bw / Math.max(1, rows.length) - 3)) + '" height="' + n(Math.max(1, h)) + '" rx="1" fill="' + colors[si % colors.length] + '"/>'); if (spec.type !== 'histogram') base += h; }); });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'themeRiver') {
    const count = Math.min(12, spec.categories.length), vals = spec.series.slice(0, 5); const totals = Array.from({ length: count }, (_, i) => vals.reduce((sum, s) => sum + Math.max(0, s.values[i] || 0), 0)); const max = Math.max(1, ...totals); const base = Array(count).fill(90);
    vals.forEach((s, si) => { const top = s.values.slice(0, count).map((v, i) => { const h = 72 * Math.max(0, v) / max; const p = [18 + 184 * (count <= 1 ? 0.5 : i / (count - 1)), base[i] - h]; base[i] -= h; return p; }); const bottom = top.map((p, i) => { const used = vals.slice(0, si).reduce((a, x) => a + Math.max(0, x.values[i] || 0), 0); return [p[0], 90 - 72 * used / max]; }); add('<polygon points="' + top.concat(bottom.reverse()).map((p) => n(p[0]) + ',' + n(p[1])).join(' ') + '" fill="' + colors[si % colors.length] + '" fill-opacity=".55">'); });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'parallel') {
    const dims = Math.max(2, spec.categories.length), all = spec.series.flatMap((s) => s.values); const max = Math.max(1, ...all);
    for (let d = 0; d < dims; d++) { const x = 20 + 180 * d / (dims - 1); add('<line x1="' + n(x) + '" y1="16" x2="' + n(x) + '" y2="94" stroke="#dfe6ef"/>'); }
    spec.series.slice(0, 5).forEach((s, si) => { const pts = s.values.map((v, d) => [20 + 180 * d / Math.max(1, dims - 1), 92 - 74 * Math.max(0, v) / max]); add('<polyline points="' + pts.map((p) => n(p[0]) + ',' + n(p[1])).join(' ') + '" fill="none" stroke="' + colors[si % colors.length] + '" stroke-width="1.8" opacity=".8"/>'); });
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }

  if (spec.type === 'sankey' || spec.type === 'graph') {
    const count = Math.max(2, Math.min(7, spec.categories.length)); const pos = spec.categories.slice(0, count).map((_, i) => [32 + (i % 3) * 76, 24 + Math.floor(i / 3) * 34]);
    const links = spec.links.length ? spec.links : spec.categories.slice(0, -1).map((_, i) => ({ source: i, target: i + 1, value: 1 })); const max = Math.max(1, ...links.map((l) => l.value));
    links.slice(0, 12).forEach((l) => { if (!pos[l.source] || !pos[l.target]) return; add('<line x1="' + pos[l.source][0] + '" y1="' + pos[l.source][1] + '" x2="' + pos[l.target][0] + '" y2="' + pos[l.target][1] + '" stroke="#9db8de" stroke-width="' + n(1 + 4 * l.value / max) + '" opacity=".45"/>'); });
    pos.forEach((p, i) => add('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (spec.type === 'graph' ? 7 : 5) + '" fill="' + colors[i % colors.length] + '"/>'));
    return '<svg viewBox="0 0 220 112" aria-hidden="true">' + parts.join('') + '</svg>';
  }
}

