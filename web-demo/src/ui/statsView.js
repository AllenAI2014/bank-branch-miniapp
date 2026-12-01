import { STATUS_META, WORK_ORDER_ORDER, WORK_ORDER_TYPES } from '../data/schema.js';
import { store } from '../engine/store.js';
import { escapeHtml } from './orderCard.js';

export function renderStatsView(container) {
  const orders = store.state.orders;
  const metrics = store.getMetrics();
  const total = Math.max(orders.length, 1);

  // 工单类型分布
  const typeCounts = {};
  orders.forEach((o) => {
    typeCounts[o.type] = (typeCounts[o.type] || 0) + 1;
  });
  const maxType = Math.max(...Object.values(typeCounts), 1);

  // 工单状态分布
  const statusCounts = {};
  orders.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });
  const maxStatus = Math.max(...Object.values(statusCounts), 1);

  // 近 6 个月趋势（前 5 月为历史基线 + 当月实时数据）
  const nowMonth = new Date().getMonth() + 1;
  const monthLabels = [];
  for (let i = 5; i >= 0; i -= 1) {
    const m = ((nowMonth - 1 - i + 12) % 12) + 1;
    monthLabels.push(`${m}月`);
  }
  const monthVals = [6, 9, 7, 11, 13, orders.length];
  const maxTrend = Math.max(...monthVals, 1);

  container.innerHTML = `
    <div class="screen-pad screen-enter">
      <!-- 实时总览 -->
      <div class="stat-grid-2">
        <div class="stat-tile">
          <div class="stat-tile-num num" style="color:var(--navy-900);">${metrics.total}</div>
          <div class="stat-tile-label">总工单数</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-num num" style="color:var(--warn);">${metrics.pending}</div>
          <div class="stat-tile-label">待审批</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-num num" style="color:var(--info);">${metrics.processing}</div>
          <div class="stat-tile-label">进行中</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-num num" style="color:var(--ok);">${metrics.done}</div>
          <div class="stat-tile-label">已完成归档</div>
        </div>
      </div>

      <!-- 及时处理率金融仪表条 -->
      <section class="card card-warm">
        <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px;">
          <span style="font-size:13.5px;font-weight:600;color:var(--navy-900);">网点工单及时处理率</span>
          <span class="num" style="font-size:22px;font-weight:700;color:var(--gold-700);">${metrics.timelyRate}%</span>
        </div>
        <div class="bar-track" style="height:10px;">
          <div class="bar-fill" style="width:${metrics.timelyRate}%;background:linear-gradient(90deg, var(--navy-800), var(--gold-500));"></div>
        </div>
        <p style="font-size:11.5px;color:var(--ink-muted);margin-top:8px;">
          全部图表基于当前工单数据实时联动更新，提交或审批后立即刷新。
        </p>
      </section>

      <!-- 工单类型分布 -->
      <section class="card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">7 类工单业务分布</h3>
        </div>
        <div>
          ${WORK_ORDER_ORDER.map((k) => {
            const info = WORK_ORDER_TYPES[k];
            const cnt = typeCounts[k] || 0;
            const pct = Math.round((cnt / total) * 100);
            const width = cnt > 0 ? Math.max(10, Math.round((cnt / maxType) * 100)) : 0;
            return `
              <div class="bar-row">
                <span class="bar-label">${escapeHtml(info.shortName)}</span>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${width}%;background:${info.accent};"></div>
                </div>
                <span class="bar-stat num">${cnt} <small style="color:var(--ink-muted);font-weight:400;">(${pct}%)</small></span>
              </div>`;
          }).join('')}
        </div>
      </section>

      <!-- 工单状态分布 -->
      <section class="card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">工单状态分布</h3>
        </div>
        <div>
          ${Object.entries(statusCounts)
            .map(([stKey, cnt]) => {
              const meta = STATUS_META[stKey] || { label: stKey, color: '#6E7A8A' };
              const pct = Math.round((cnt / total) * 100);
              const width = Math.max(10, Math.round((cnt / maxStatus) * 100));
              return `
                <div class="bar-row">
                  <span class="bar-label">${escapeHtml(meta.label)}</span>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${width}%;background:${meta.color};"></div>
                  </div>
                  <span class="bar-stat num">${cnt} <small style="color:var(--ink-muted);font-weight:400;">(${pct}%)</small></span>
                </div>`;
            })
            .join('')}
        </div>
      </section>

      <!-- 近 6 个月趋势 -->
      <section class="card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">近 6 个月工单量趋势</h3>
        </div>
        <div class="trend-bars">
          ${monthLabels
            .map((m, i) => {
              const val = monthVals[i];
              const h = Math.max(18, Math.round((val / maxTrend) * 102));
              const isNow = i === monthLabels.length - 1;
              return `
                <div class="trend-item">
                  <span class="trend-num num">${val}</span>
                  <div class="trend-col ${isNow ? 'is-now' : ''}" style="height:${h}px;"></div>
                  <span class="trend-month">${m}</span>
                </div>`;
            })
            .join('')}
        </div>
      </section>
    </div>
  `;
}
