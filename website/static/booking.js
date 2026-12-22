document.addEventListener('alpine:init',()=>Alpine.data('booking',()=>({
  step:1,vehicle:'',service:'',day:'',slot:'',price:'',name:'',error:'',quote:null,loading:false,requestId:0,
  init(){
    this.day=this.$el.dataset.day;
    this.vehicle=this.$el.querySelector('[name=model]').value;
  },
  next(){
    if(this.step===1){
      for(const input of this.$refs.details.querySelectorAll('input')){
        input.value=input.value.trim();
        input.setCustomValidity('');
        if(input.validity.valueMissing)input.setCustomValidity(mc.labels.required);
        else if(input.validity.patternMismatch)input.setCustomValidity(mc.labels.phone);
        input.oninput=()=>input.setCustomValidity('');
        if(!input.reportValidity())return;
      }
    }
    if(this.step===2&&!this.service)return;
    this.step++;
  },
  past(time){return !this.day || Date.parse(this.day+'T'+time+':00+04:00')<=Date.now()},
  reset(){this.requestId++;this.quote=null;this.error='';this.slot='';this.loading=false},
  get finish(){
    if(!this.quote)return '';
    const eta=this.quote.eta;
    return (eta.slice(0,10)!==this.day?eta.slice(0,10)+' · ':'')+eta.slice(11,16)
  },
  async load(time){
    this.reset();this.slot=time;this.loading=true;
    const id=this.requestId;
    try{
      const res=await fetch('/api/eta/?'+new URLSearchParams({day:this.day,service:this.service,slot:time}));
      const data=await res.json();
      if(this.requestId!==id)return;
      if(res.ok)this.quote=data;else this.error=data.detail||mc.labels.invalidTime;
    } catch {if(this.requestId===id)this.error=mc.labels.failed}
    finally{if(this.requestId===id)this.loading=false}
  }
})));
