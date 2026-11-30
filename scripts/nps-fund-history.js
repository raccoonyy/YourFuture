(() => {
  const section = document.getElementById('fund-performance');
  const svg = document.getElementById('fund-history-chart');
  const toggle = document.getElementById('fund-period-toggle');
  const yearSelect = document.getElementById('fund-year-select');
  const selectedDetails = document.getElementById('fund-selected-year');
  const tableRows = document.getElementById('fund-data-rows');
  const number = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
  const preciseNumber = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 3 });
  let data;
  let history;
  let visibleYears;
  let selectedYear;
  let expanded = false;

  function periodLabel(row) {
    return row.year === Number(data.asOf.slice(0, 4))
      ? `${row.year}년 ${Number(data.asOf.slice(5, 7))}월 말 (잠정)`
      : `${row.year}년 말`;
  }

  function describeYear(row) {
    const incomeShare = row.cumulativeIncome / row.assetsTrillion * 100;
    return `${periodLabel(row)} · 적립금 ${preciseNumber.format(row.assetsTrillion)}조 원 · 누적 운용수익금 ${preciseNumber.format(row.cumulativeIncome)}조 원 (적립금의 ${number.format(incomeShare)}%) · 해당 연도 수익률 ${row.returnPercent.toFixed(2)}%`;
  }

  function selectYear(year) {
    selectedYear = year;
    yearSelect.value = String(year);
    selectedDetails.textContent = describeYear(visibleYears.find(row => row.year === year));
    svg.querySelectorAll('[data-year]').forEach(bar => {
      bar.classList.toggle('is-selected', Number(bar.dataset.year) === year);
    });
  }

  function drawChart() {
    const width = svg.parentElement.clientWidth;
    if (!width) return;
    const height = 360;
    const pad = { top: 35, right: 14, bottom: 48, left: 52 };
    const controlWidth = 44;
    const plotLeft = pad.left + controlWidth;
    const plotWidth = width - plotLeft - pad.right;
    const plotHeight = height - pad.top - pad.bottom;
    toggle.style.left = `${pad.left}px`;
    toggle.style.top = `${pad.top}px`;
    toggle.style.width = `${controlWidth}px`;
    toggle.style.height = `${plotHeight}px`;
    const yMax = Math.ceil(Math.max(...history.map(row => row.assetsTrillion)) / 300) * 300;
    const y = value => pad.top + plotHeight * (1 - value / yMax);
    const slot = plotWidth / visibleYears.length;
    const barWidth = Math.min(slot * 0.68, 48);
    const labelEvery = Math.max(1, Math.ceil(visibleYears.length / Math.max(2, Math.floor(plotWidth / 55))));
    const parts = [
      '<title id="fund-svg-title">국민연금 기금 적립금의 구성</title>',
      '<desc id="fund-svg-description">각 막대의 전체 높이는 적립금입니다. 금색은 출범 이후 누적 운용수익금입니다. 막대 또는 아래 연도 선택으로 값을 확인할 수 있고, 표에서도 동일한 자료를 제공합니다.</desc>',
      '<text class="fund-axis" x="0" y="16">조 원</text>'
    ];
    for (let value = 0; value <= yMax; value += 300) {
      parts.push(`<line class="fund-grid" x1="${pad.left}" y1="${y(value)}" x2="${width - pad.right}" y2="${y(value)}"/>`);
      parts.push(`<text class="fund-axis" text-anchor="end" x="${pad.left - 8}" y="${y(value) + 4}">${number.format(value)}</text>`);
    }
    visibleYears.forEach((row, index) => {
      const center = plotLeft + slot * (index + 0.5);
      const top = y(row.assetsTrillion);
      const split = y(row.netContributions);
      const last = index === visibleYears.length - 1;
      parts.push(`<g class="fund-bar${row.year === selectedYear ? ' is-selected' : ''}" data-year="${row.year}"><title>${describeYear(row)}</title>`);
      parts.push(`<rect class="fund-net" x="${center - barWidth / 2}" y="${split}" width="${barWidth}" height="${y(0) - split}"/>`);
      parts.push(`<rect class="fund-income" x="${center - barWidth / 2}" y="${top}" width="${barWidth}" height="${split - top}"/>`);
      parts.push(`<rect class="fund-hit-area" x="${plotLeft + slot * index}" y="${pad.top}" width="${slot}" height="${plotHeight}"/></g>`);
      const isTick = index === 0 || last || (index % labelEvery === 0 && visibleYears.length - 1 - index >= labelEvery);
      if (isTick) {
        const anchor = index === 0 ? 'start' : last ? 'end' : 'middle';
        parts.push(`<text class="fund-axis" text-anchor="${anchor}" x="${center}" y="${height - 24}">${row.year}</text>`);
      }
      if (last) {
        parts.push(`<text class="fund-value" text-anchor="end" x="${width - pad.right}" y="${top - 10}">${number.format(row.assetsTrillion)}</text>`);
        if (row.year === Number(data.asOf.slice(0, 4))) {
          parts.push(`<text class="fund-note" text-anchor="end" x="${center}" y="${height - 7}">${Number(data.asOf.slice(5, 7))}월 잠정</text>`);
        }
      }
    });
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.innerHTML = parts.join('');
  }

  function renderPeriod() {
    visibleYears = expanded ? history : history.filter(row => row.year >= data.defaultPeriod.from && row.year <= data.defaultPeriod.to);
    const last = visibleYears[visibleYears.length - 1];
    document.getElementById('fund-chart-title').textContent = `기금 적립금의 구성 · ${visibleYears[0].year}~${last.year}년`;
    document.getElementById('fund-chart-caption').textContent = `${expanded ? '1988~2025년은 연말, 2026년은 9월 말 잠정치' : '각 연도 말 기준'} · 단위: 조 원 · 누적 수익금은 표시 기간과 관계없이 1988년부터 합산합니다.`;
    document.getElementById('fund-assets-label').textContent = `${periodLabel(last)} 기금 적립금`;
    document.getElementById('fund-assets-value').textContent = `${number.format(last.assetsTrillion)}조 원`;
    document.getElementById('fund-income-label').textContent = `${history[0].year}~${periodLabel(last)} 누적 운용수익금`;
    document.getElementById('fund-income-value').textContent = `${number.format(last.cumulativeIncome)}조 원`;
    const toggleLabel = expanded ? '접기 · 2016~2025년만 보기' : `전체 기간 보기 (${history[0].year}~${history[history.length - 1].year}년)`;
    toggle.setAttribute('aria-label', toggleLabel);
    toggle.title = toggleLabel;
    toggle.setAttribute('aria-expanded', String(expanded));
    document.getElementById('fund-period-hint').textContent = expanded
      ? '왼쪽 강조 바를 누르면 2016~2025년 보기로 돌아가요.'
      : '왼쪽 강조 바를 누르면 전체 기간을 볼 수 있어요.';
    yearSelect.replaceChildren(...visibleYears.map(row => new Option(periodLabel(row), String(row.year))));
    selectedYear = last.year;
    tableRows.innerHTML = visibleYears.map(row => `<tr class="border-b border-divider-subtle"><th scope="row" class="py-3 pr-4 text-left font-normal whitespace-nowrap">${periodLabel(row)}</th><td class="px-3 py-3">${preciseNumber.format(row.assetsTrillion)}</td><td class="px-3 py-3">${preciseNumber.format(row.cumulativeIncome)}</td><td class="px-3 py-3">${preciseNumber.format(row.netContributions)}</td><td class="pl-3 py-3">${row.returnPercent.toFixed(2)}%</td></tr>`).join('');
    drawChart();
    selectYear(selectedYear);
  }

  async function initialize() {
    try {
      const response = await fetch('./data/nps-fund-history.json');
      if (!response.ok) throw new Error(`기금 자료 HTTP ${response.status}`);
      data = await response.json();
      let cumulativeBillion = 0;
      history = data.years.map(row => {
        cumulativeBillion += row.incomeBillion;
        const cumulativeIncome = cumulativeBillion / 1000;
        return { ...row, cumulativeIncome, netContributions: Math.round((row.assetsTrillion - cumulativeIncome) * 1000) / 1000 };
      });
      document.getElementById('fund-return-value').textContent = `${data.annualizedReturn.percent.toFixed(2)}%`;
      document.getElementById('fund-return-period').textContent = `${data.annualizedReturn.from}~${data.annualizedReturn.to}년 · 공식 공시 기준`;
      renderPeriod();
      toggle.disabled = false;
      toggle.hidden = false;
      yearSelect.disabled = false;
      toggle.addEventListener('click', () => {
        expanded = !expanded;
        renderPeriod();
      });
      yearSelect.addEventListener('change', () => selectYear(Number(yearSelect.value)));
      svg.addEventListener('click', event => {
        const bar = event.target.closest('[data-year]');
        if (bar) selectYear(Number(bar.dataset.year));
      });
      new ResizeObserver(drawChart).observe(svg.parentElement);
    } catch (error) {
      selectedDetails.textContent = '';
      yearSelect.replaceChildren(new Option('자료 없음', ''));
      document.getElementById('fund-load-error').classList.remove('hidden');
      console.error('국민연금 기금 자료를 표시하지 못했습니다.', error);
    }
  }

  if (section) initialize();
})();
