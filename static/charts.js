function sparks(){
  document.querySelectorAll('.spark').forEach((svg,i)=>{
    const points=svg.dataset.values.split(',').map(Number);
    const min=Math.min(...points), spread=Math.max(...points)-min || 1;
    const coords=points.map((n,k)=>[2+94*k/(points.length-1),32-26*(n-min)/spread]);
    let path='M'+coords[0].join(' ');
    for(let k=1;k<coords.length;k++){
      const [x,y]=coords[k], [px,py]=coords[k-1];
      path+=' C'+(px+2.5)+' '+py+' '+(x-2.5)+' '+y+' '+x+' '+y;
    }
    svg.innerHTML='<defs><linearGradient id="spark'+i+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="'+path+' V42 H2 Z" fill="url(#spark'+i+')"/><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  });
}
sparks();
document.addEventListener('htmx:afterSwap',sparks);
const labels=mc.labels;
const chartLocale=document.documentElement.lang==='ka'?'ka-GE':'en-US';
Chart.defaults.locale=chartLocale;
Chart.defaults.font.family='Inter, "Noto Sans Georgian", NotoLocal, sans-serif';
Chart.defaults.font.size=12;
Chart.defaults.color='#64748B';
Chart.defaults.animation=false;
const gridColor='#E5E7EB', teal='#0D9488', targetColor='#94A3B8';
const common={
  maintainAspectRatio:false, responsive:true,
  interaction:{intersect:false,mode:'index'},
  plugins:{legend:{display:false},tooltip:{backgroundColor:'#0F172A',bodySpacing:6,padding:12,cornerRadius:8}},
};
const axis={border:{display:false,dash:[4,4]},ticks:{padding:10},grid:{color:gridColor,drawTicks:false}};
const horiz={border:{display:false},grid:{display:false},ticks:{maxRotation:0,autoSkip:false,padding:9}};
const read=id=>JSON.parse(document.getElementById(id).textContent);
new Chart(document.getElementById('loadChart'),{
  type:'line', data:{labels:['09:00–11:00','11:00–13:00','13:00–15:00','15:00–17:00','17:00–19:00'],
    datasets:[
      {label:labels.baseline,data:read('baseline'),borderColor:teal,pointBackgroundColor:teal,pointBorderColor:'#FFFFFF',
        pointBorderWidth:2,pointRadius:4.8,pointHoverRadius:6,backgroundColor:teal,fill:false,borderWidth:2.5,tension:.33},
      {label:labels.target,data:read('target'),borderColor:targetColor,backgroundColor:targetColor,pointBackgroundColor:targetColor,pointBorderColor:'#FFFFFF',pointBorderWidth:2,
        pointRadius:4.5,pointHoverRadius:6,borderDash:[6,5],borderWidth:2.4,tension:.33},
    ]},
  options:{...common,plugins:{...common.plugins,tooltip:{...common.plugins.tooltip,callbacks:{
    label:c=>c.dataset.label+' · '+c.parsed.y+' '+labels.cars
  }}},scales:{x:{...horiz,ticks:{...horiz.ticks,callback:function(v){
    const s=this.getLabelForValue(v);return this.chart.width<490?s.replaceAll(':00',''):s;
  }}},y:{...axis,min:0,max:40,ticks:{...axis.ticks,stepSize:10}}}}
});
new Chart(document.getElementById('profitChart'),{
  type:'bar',
  data:{labels:['2026','2027','2028'],datasets:[{
    label:labels.profit,data:[-450,184,892],
    backgroundColor:['#CB7B7B',teal,teal],
    borderRadius:4,barPercentage:.64,categoryPercentage:.89,maxBarThickness:88
  }]},
  options:{...common,layout:{padding:{top:9}},scales:{
    x:horiz, y:{...axis,min:-500,max:1000,grid:{...axis.grid,color:c=>c.tick.value===0?'#94A3B8':gridColor},ticks:{...axis.ticks,stepSize:500,callback:v=>v===1000?labels.million:v===0?'0':v+labels.thousand}}
  },plugins:{...common.plugins,tooltip:{...common.plugins.tooltip,callbacks:{label:c=>' '+(c.parsed.y*1000).toLocaleString(chartLocale)+' '+labels.currency}}}},
  plugins:[{id:'amounts', afterDatasetsDraw(chart){
    const ctx=chart.ctx;ctx.save();ctx.font='600 13px '+Chart.defaults.font.family;ctx.textAlign='center';
    chart.getDatasetMeta(0).data.forEach((bar,i)=>{
      const n=chart.data.datasets[0].data[i];ctx.fillStyle=n<0?'#991B1B':'#0F766E';
      ctx.fillText((n>0?'+':'')+n+labels.thousand,bar.x,i===0?bar.base-9:bar.y-9);
    });ctx.restore();
  }}]
});
