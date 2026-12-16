(function (window) {
  'use strict';
  function mount(root, api) {
    let slot = 'all', days = 7, limit = 10, stats;
    const el = (tag, cls, value) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (value !== undefined) node.textContent = value;
      return node;
    };
    const add = (parent, tag, cls, value) => { const n = el(tag, cls, value); parent.appendChild(n); return n; };
    const button = (parent, label, fn, cls) => {
      const b = add(parent, 'button', cls || 'pv-button', label); b.type = 'button'; b.addEventListener('click', fn); return b;
    };
    const duration = ms => {
      const minutes = Math.floor(Math.max(0, ms || 0) / 60000);
      if (!minutes && ms > 0) return ms < 1000 ? '1秒未満' : `${Math.floor(ms / 1000)}秒`;
      const h = Math.floor(minutes / 60), m = minutes % 60;
      return h ? `${h}時間${m ? m + '分' : ''}` : `${m}分`;
    };
    const dateTime = at => at == null ? '記録なし' : new Date(at).toLocaleString('ja-JP', {year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
    function render() {
      root.replaceChildren();
      const page = add(root, 'div', 'pv');
      const head = add(page, 'header', 'pv-head');
      const title = add(head, 'div');
      add(title, 'p', 'pv-eyebrow', '保護者の手帳');
      add(title, 'h1', 'pv-title', 'プレイの記録');
      add(title, 'p', 'pv-subtitle', 'ミステリークラブで過ごした時間をふり返ります。');
      const headActions = add(head, 'div', 'pv-head-actions');
      button(headActions, '更新', render);
      button(headActions, 'ロック', api.lock);
      button(headActions, 'ゲームへ戻る', api.leave, 'pv-button pv-primary');
      let data;
      try { data = api.read(); stats = api.summarize(data, {slot, days, now: Date.now()}); }
      catch (_) { data = {available:false}; stats = null; }
      if (!data || data.available === false || !stats) {
        add(page, 'p', 'pv-warning', '記録を読み込めませんでした。保存先を利用できない可能性があります。');
      }
      const filters = add(page, 'section', 'pv-filters');
      filters.setAttribute('aria-label', '表示する記録');
      const selectField = (label, options, value, onChange) => {
        const wrap = add(filters, 'label', 'pv-field'); add(wrap, 'span', '', label);
        const select = add(wrap, 'select', 'pv-select');
        options.forEach(([v, text]) => { const o = add(select, 'option', '', text); o.value = v; });
        select.value = String(value); select.addEventListener('change', () => { const i = [...filters.querySelectorAll('select')].indexOf(select); onChange(select.value); limit = 10; render(); root.querySelectorAll('select')[i].focus({preventScroll:true}); });
      };
      selectField('記録', [['all','すべての記録'], ...['1','2','3','side0','side1','side2','yard',...Chamber.slots,...Mentor.slots].map(s => [s, api.slotName(s)])], slot, v => { slot = v; });
      selectField('期間', [['1','今日'],['7','過去7日'],['30','過去30日'],['90','過去90日']], days, v => { days = Number(v); });
      if (stats) {
        const cards = add(page, 'section', 'pv-cards'); cards.setAttribute('aria-label', '集計');
        [['今日', duration(stats.todayMs)],['期間の合計', duration(stats.totalMs)],['プレイ回数', `${stats.sessionCount}回`],['最終記録', dateTime(stats.lastAt)]].forEach(([label,value]) => {
          const card = add(cards, 'div', 'pv-card'); add(card, 'span', 'pv-card-label', label); add(card, 'strong', 'pv-card-value', value);
        });
        add(page, 'p', 'pv-caption', `期間中に遊んだ日は${stats.activeDays}日。画面を離れた時間や、操作が途切れて2分を過ぎた時間は含みません。`);
        const columns = add(page, 'div', 'pv-columns');
        const chart = add(columns, 'section', 'pv-section'); add(chart, 'h2', '', '日別の時間');
        add(chart, 'p', 'pv-hint', '棒にふれるか、選ぶと時間を確認できます。');
        const chartScroll = add(chart, 'div', 'pv-chart-scroll');
        const chartInner = add(chartScroll, 'div', 'pv-chart');
        const max = Math.max(1, ...stats.daily.map(d => d.ms));
        stats.daily.forEach(d => {
          const col = add(chartInner, 'div', 'pv-day');
          const b = button(col, '', () => { detail.textContent = `${d.date.replaceAll('-', '/')}　${duration(d.ms)}`; }, 'pv-bar-button');
          const label = `${d.date.replaceAll('-', '/')} ${duration(d.ms)}`;
          b.title = label; b.setAttribute('aria-label', label);
          const bar = add(b, 'span', 'pv-bar'); bar.style.height = `${d.ms ? Math.max(3, d.ms / max * 100) : 0}%`;
          add(col, 'span', 'pv-day-label', d.date.slice(5).replace('-', '/'));
        });
        const detail = add(chart, 'p', 'pv-chart-detail', `今日　${duration(stats.todayMs)}`); detail.setAttribute('aria-live','polite');
        chartScroll.scrollLeft=chartScroll.scrollWidth;
        const chapters = add(columns, 'section', 'pv-section'); add(chapters, 'h2', '', 'お話ごとの時間');
        if (!stats.chapters.length) add(chapters, 'p', 'pv-empty', 'この期間の時間記録はありません。');
        else {
          const list = add(chapters, 'ul', 'pv-chapters');
          stats.chapters.forEach(c => { const row = add(list, 'li', 'pv-chapter'); add(row, 'span', '', api.chapterName(c.chapter, c.slot)); add(row, 'strong', '', duration(c.ms)); });
        }
        const activity = add(page, 'section', 'pv-section pv-activity');
        const activityHead = add(activity, 'div', 'pv-section-head'); add(activityHead, 'h2', '', '活動ログ'); add(activityHead, 'span', 'pv-count', `${stats.events.length}件`);
        if (stats.events.length) {
          const {clues, statements, solved} = stats.counts;
          const activityTotals=add(activity,'div','pv-totals');
          for(const [label,value] of [['手がかり',clues+'件'],['証言',statements+'件'],['本編の解決',solved+'回']]){
            const item=add(activityTotals,'div');
            add(item,'span','',label);
            add(item,'strong','',value);
          }
          add(activity,'p','pv-hint','表示対象のログから集計しています。同じ事件の再挑戦も含みます。');
        }
        if (!stats.events.length) add(activity, 'p', 'pv-empty', 'この期間の活動記録はありません。');
        else {
          const list = add(activity, 'ol', 'pv-events');
          stats.events.slice(0, limit).forEach(e => {
            const row = add(list, 'li', 'pv-event');
            const time = add(row, 'time', 'pv-event-time', dateTime(e.at)); time.dateTime = new Date(e.at).toISOString();
            const body = add(row, 'div', 'pv-event-body'); add(body, 'strong', '', e.action);
            add(body, 'span', 'pv-event-meta', `${api.slotName(e.slot)} · ${api.chapterName(e.chapter, e.slot)}${e.round ? ` · ${e.round}周目` : ''}`);
          });
          if (limit < stats.events.length) button(activity, '続きを読み込む', () => { limit += 10; render(); }, 'pv-button pv-more');
        }
      }
      const footer = add(page, 'footer', 'pv-footer');
      add(footer, 'h2', '', '設定と記録');
      const tools = add(footer, 'div', 'pv-tools');
      button(tools, 'PINを変更', api.changePin);
      button(tools, '全期間の記録を削除', api.clear, 'pv-button pv-danger');
      const csv = button(tools, 'CSVを保存', () => api.exportCsv(stats,slot)); csv.disabled = !stats;
      add(footer, 'p', 'pv-hint', 'このブラウザで遊んだ直近90日間、活動ログは最新2,000件まで表示します。保存枠を上書きしても以前の活動は残ります。短編は人物ごとに集計します。');
    }
    const latest=()=>{
      const chart=root.querySelector('.pv-chart-scroll');
      if(chart)chart.scrollLeft=chart.scrollWidth;
    };
    window.addEventListener('resize',latest);
    render();
    return () => { window.removeEventListener('resize',latest); root.replaceChildren(); };
  }
  window.ParentView = { mount };
})(window);
