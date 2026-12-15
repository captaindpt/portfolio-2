// Two circuit-like plants. Every segment grows after its parent, using
// a seeded sequence so the same scroll position always gives the same drawing.
(() => {
  const canvas=document.querySelector('#growth');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let width,height,span,dpr,trees,queued=false;
  function plant(seed) {
    const lines=[];
    const occupied=new Set();
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    function branch(x,y,dir,steps,depth,birth) {
      if(depth>4)return;
      const children=[];
      for(let i=0;i<steps;i++){
        const sign=x<3?1:x>16?-1:rand()>.5?1:-1;
        if(i>0&&rand()<.34) dir=dir===0?sign:0;
        const X=x+dir,Y=y-1;
        if(X<0||X>24||occupied.has(X+','+Y))break;
        occupied.add(X+','+Y);
        lines.push({x,y,X,Y,birth,depth,end:i===steps-1});
        if(i>1&&i%3===0&&rand()<.8)
          children.push([X,Y,dir?-dir:sign,Math.ceil(steps*(.23+rand()*.26)),depth+1,birth+1]);
        x=X;y=Y;birth++;
      }
      for(const child of children)branch(...child);
    }
    branch(1,49,1,48,0,0);
    branch(0,38,1,28,1,9);
    branch(1,25,1,24,1,23);
    return lines;
  }
  function draw() {
    queued=false;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    if(still.matches)return;
    const progress=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-height)));
    const pen=getComputedStyle(canvas).color;
    for(let i=0;i<2;i++) {
      ctx.save();
      if(i){ctx.translate(width,height);ctx.rotate(Math.PI);}
      const step=span/23, length=height/46;
      const advance=12+progress*46+(i?2:0);
      ctx.strokeStyle=pen;
      ctx.lineCap='round';
      for(const b of trees[i]) {
        const t=Math.min(1,advance-b.birth);if(t<=0)continue;
        const sx=b.x*step,sy=b.y*length;
        const ex=sx+(b.X-b.x)*step*t,ey=sy-length*t;
        ctx.globalAlpha=.96-.12*b.depth;
        ctx.lineWidth=b.depth?.9:1.4;
        ctx.beginPath();ctx.moveTo(sx,sy);
        const corner=Math.min(Math.abs(ex-sx),sy-ey);
        ctx.lineTo(sx,ey+corner);ctx.lineTo(ex,ey);ctx.stroke();
        if(b.end||t<1){
          ctx.beginPath();ctx.arc(ex,ey,b.end?2.45:1.5,0,2*Math.PI);ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(draw);}}
  function resize(){
    width=innerWidth;height=innerHeight;span=Math.min(width*.165,260);
    dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=width*dpr;canvas.height=height*dpr;
    trees=[plant(1967),plant(1124)];schedule();
  }
  resize();
  addEventListener('resize',resize);
  addEventListener('scroll',schedule,{passive:true});
  still.addEventListener('change',schedule);
  new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
