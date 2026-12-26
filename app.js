const el = id => document.getElementById(id);
let rows = [], timer, generation = 0;
const time = t => new Date(t).toLocaleTimeString();
const selected = () => rows.filter(r => r.device === el('devices').value);

function choices(id, names) {
  const menu = el(id), old = menu.value;
  menu.replaceChildren(...names.map(n => new Option(n,n)));
  if (names.includes(old)) menu.value = old;
}

function render(data) {
  const valid = s => typeof s === 'string' && /^[a-z0-9_]{1,32}$/i.test(s.replaceAll('-','_')) && !s.startsWith('-');
  if (!Array.isArray(data) || !data.every(r => valid(r.device) && Number.isFinite(r.ts)
      && r.metrics && Object.keys(r.metrics).length && Object.entries(r.metrics).every(([k,v]) =>
        valid(k) && Number.isFinite(v)))) throw Error('Invalid data');
  rows = data;
  choices('devices',[...new Set(rows.map(r => r.device))]);
  refresh();
}

function refresh() {
  const list = selected();
  const latest = Object.assign(Object.create(null), ...list.map(r => r.metrics));
  choices('metric',Object.keys(latest));
  el('cards').replaceChildren(...Object.entries(latest).map(([key,v]) => {
    const box = document.createElement('div'), number = document.createElement('strong');
    number.textContent = v;
    box.append(key,number);
    return box;
  }));
  el('export').disabled = !list.length;
  chart();
}

function chart() {
  const key = el('metric').value;
  const list = selected().filter(r => Object.hasOwn(r.metrics,key));
  const values = list.map(r => r.metrics[key]);
  const low = Math.min(...values), high = Math.max(...values);
  const series = values.map((v,i) => [800*i/Math.max(1,values.length-1),
    high === low ? 100 : 185-170*(v-low)/(high-low)]).join(' ');
  document.querySelector('polyline').setAttribute('points',series);
  document.querySelector('polygon').setAttribute('points',values.length>1?'0,200 '+series+' 800,200':'');
  el('value').textContent = values.length ? values.at(-1)+' · '+values.length+' samples' : 'Waiting for readings';
  el('start').textContent = list.length ? time(list[0].ts) : '';
  el('end').textContent = list.length ? time(list.at(-1).ts) : '';
}

el('devices').onchange = refresh;
el('metric').onchange = chart;
el('demo').onclick = () => {
  generation++;
  clearTimeout(timer);
  el('token').value = '';
  el('status').textContent = 'Demo · simulated data';
  render(Array.from({length:120},(_,i)=>({
    device:i%2?'studio':'garden',ts:Date.now()-(119-i)*30000,
    metrics:{temperature_c:+(21+3*(i%2)+Math.sin(i/8)).toFixed(1),
      humidity_pct:Math.round(54+6*Math.cos(i/6)),light_lux:320+i}
  })));
};
document.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const id = ++generation, url = new URL(el('url').value);
  const Authorization = 'Bearer '+el('token').value;
  clearTimeout(timer);
  render([]);
  async function poll() {
    try {
      const res = await fetch(url.origin+'/api/readings',{headers:{Authorization},redirect:'error',signal:AbortSignal.timeout(6000)});
      if (!res.ok) throw Error();
      const data = await res.json();
      if (id !== generation) return;
      render(data);
      el('status').textContent = 'Connected · '+time(Date.now());
      timer = setTimeout(poll,5000);
    } catch {
      if (id === generation) el('status').textContent = 'Disconnected · check URL, token and origin';
    }
  }
  el('status').textContent = 'Connecting…';
  poll();
};
el('export').onclick = () => {
  const lines = selected().flatMap(r => Object.entries(r.metrics).map(([k,v]) =>
    [r.ts,r.device,k,v].join(',')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['timestamp_ms,device,metric,value\n'+lines.join('\n')],{type:'text/csv'}));
  a.download = 'readings.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
el('demo').click();
