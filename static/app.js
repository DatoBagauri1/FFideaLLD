window.mc = {
  labels: JSON.parse(document.getElementById('ui-labels').textContent),
  format(key, ...values) {
    return this.labels[key].replace(/\{(\d+)\}/g, (_, index) => values[index]);
  },
  // Phone photos can exceed the upload limit. Shrink them to the size the server keeps anyway.
  async fitUpload(input) {
    const file = input.files[0], limit = input.dataset.maxMb;
    input.setCustomValidity('');
    if (!file || file.size <= limit * 1048576) return;
    input.setCustomValidity(this.format('tooLarge', limit));
    try {
      const photo = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(photo.width, photo.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(photo.width * scale);
      canvas.height = Math.round(photo.height * scale);
      canvas.getContext('2d').drawImage(photo, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .9));
      if (input.files[0] !== file) return;
      const smaller = new DataTransfer();
      smaller.items.add(new File([blob], file.name.replace(/\.[^.]*$/, '') + '.jpg', {type:'image/jpeg'}));
      input.files = smaller.files;
      input.setCustomValidity('');
    } catch {
      if (input.files[0] === file) input.reportValidity();
    }
  }
};
const clockFormat = new Intl.DateTimeFormat(document.documentElement.lang === 'ka' ? 'ka-GE' : 'en-GB', {
  timeZone: 'Asia/Tbilisi', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
});
function tick(){
  const clock=document.getElementById('clock');
  if(clock) clock.textContent=clockFormat.format(new Date());
  document.querySelectorAll('[data-eta]').forEach(el=>{
    const left=Math.ceil((Date.parse(el.dataset.eta)-Date.now())/60000);
    el.textContent=left>=60?mc.format('hours',Math.floor(left/60),left%60):
      left>0?mc.format('minutes',left):mc.labels.updating;
  });
}
tick();
setInterval(tick,1000);
function connection(online){
  const warning=document.querySelector('#offline');
  if(warning) warning.hidden=online;
  const label=document.getElementById('connection');
  if(label) label.textContent=online?mc.labels.online:mc.labels.offline;
  document.body.classList.toggle('offline',!online);
  document.querySelectorAll('.live-text').forEach(el=>el.textContent=online?mc.labels.live:mc.labels.disconnected);
}
window.addEventListener('online',()=>connection(true));
window.addEventListener('offline',()=>connection(false));
document.addEventListener('htmx:sendError',()=>connection(false));
document.addEventListener('htmx:afterSwap',()=>{tick();connection(true)});
connection(navigator.onLine);

// Private browsing may disable storage. Help and dismissal still work for this page.
function preference(storage, key, value) {
  try {
    if (value === undefined) return window[storage].getItem(key);
    window[storage].setItem(key, value);
  } catch { return null; }
}

const guide = document.getElementById('guide');
const guideKey = 'motioncare.guide.v1';
document.querySelector('.help-trigger').addEventListener('click', () => guide.showModal());
guide.querySelectorAll('[data-close-guide]').forEach(button => {
  button.addEventListener('click', () => guide.close(button.dataset.closeGuide));
});
guide.addEventListener('close', () => {
  if (preference('localStorage', guideKey) !== 'never') {
    preference('localStorage', guideKey, guide.returnValue || 'seen');
  }
});
guide.querySelectorAll('.guide-languages a').forEach(link => {
  link.addEventListener('click', () => preference('sessionStorage', 'motioncare.reopenGuide', 'yes'));
});
if (!preference('localStorage', guideKey) || preference('sessionStorage', 'motioncare.reopenGuide') === 'yes') {
  preference('sessionStorage', 'motioncare.reopenGuide', '');
  guide.showModal();
}

document.querySelectorAll('[data-tip]').forEach(tip => {
  const key = 'motioncare.tip.' + tip.dataset.tip;
  tip.hidden = Boolean(preference('localStorage', key));
  tip.querySelector('button').addEventListener('click', () => {
    tip.hidden = true;
    preference('localStorage', key, 'hidden');
  });
});
