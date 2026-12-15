(() => {
  const demo=document.querySelector('#simulator');
  const el=s=>demo.querySelector(s);
  const art=el('.rig-scene'),ctx=art.getContext('2d');
  if(!ctx||typeof RoverSim==='undefined'||typeof drawRover==='undefined')return;
  const controls=[...demo.querySelectorAll('[data-test]')];
  const play=el('[data-play]'),seek=el('[data-seek]'),view=el('[data-view]');
  const flow=el('.rig-flow input'), time=el('[data-time]'),status=el('[role=status]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const series=['turn','tilt'].map((key,k)=>({
    key, label:el('[data-'+key+']'), path:el('.scope-'+(k?'b':'a')+' path'),
    point:el('.scope-'+(k?'b':'a')+' circle')
  }));
  const baseline=RoverSim.run();
  let test,lock=false,side=false,seconds=0,playing=!reduced.matches,inView=false,raf=0,prev=0;
  const deck=el('.trace-deck'), legend=el('.rig-compare-head');
  const signals=[
    ['boomAngle','Boom angle',90,30,'°',0],
    ['boomCommand','Boom valve',100,-100,'%',0],
    ['edgeHeight','Panel height',3,0,' m',2]
  ];
  // Both traces share one time axis. Stop the reference trace when its
  // run ends, even if the slower run is still in motion.
  const plots=signals.map(([key,label,top,bottom,unit,digits])=>{
    const row=document.createElement('div');
    row.className='run-plot';
    row.innerHTML='<div><span>'+label+'</span><b></b><b class="reference"></b></div>'+
      '<svg viewBox="0 0 600 48" preserveAspectRatio="none" aria-hidden="true">'+
      '<path class="trace-grid" d="M0 4H600M0 24H600M0 44H600M150 0V48M300 0V48M450 0V48"/>'+
      '<path class="trace-run"/><path class="trace-ref"/><line y1="0" y2="48"/>'+
      '<circle r="4"/><circle class="reference" r="3"/></svg>';
    el('.run-plots').append(row);
    const svg=row.querySelector('svg');
    const y=f=>44-40*(f[key]-bottom)/(top-bottom);
    const x=f=>600*f.time/test.end;
    const lines=[svg.querySelector('.trace-run'),svg.querySelector('.trace-ref')];
    const dots=svg.querySelectorAll('circle'),values=row.querySelectorAll('b');
    const cursor=svg.querySelector('line');
    function prepare(){
      [test,baseline].forEach((run,k)=>{
        lines[k].setAttribute('d',run.frames.map((f,i)=>
          (i?'L':'M')+x(f).toFixed(2)+' '+y(f).toFixed(2)).join(''));
      });
    }
    function update(f,r){
      const at=x(f);
      cursor.setAttribute('x1',at);cursor.setAttribute('x2',at);
      [f,r].forEach((frame,k)=>{
        dots[k].style.display=frame?'':'none';
        values[k].textContent=frame?frame[key].toFixed(digits)+unit:'—';
        if(frame){dots[k].setAttribute('cx',at);dots[k].setAttribute('cy',y(frame));}
      });
    }
    function inspect(e){
      const box=svg.getBoundingClientRect();
      playing=false;
      seconds=test.end*Math.max(0,Math.min(1,(e.clientX-box.left)/box.width));
      sync();
    }
    svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);inspect(e);});
    svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))inspect(e);});
    return {prepare,update};
  });
  function render(){
    const index=Math.min(test.frames.length-1,Math.round(seconds/test.dt));
    const f=test.frames[index];
    ctx.setTransform(art.width/800,0,0,art.height/620,0,0);
    const ref=deck.hidden ? null : baseline.frames[index];
    if(!deck.hidden)for(const plot of plots)plot.update(f,ref);
    drawRover(ctx,f,side,ref);
    const stamp=f.time.toFixed(1)+' / '+test.end.toFixed(1)+' s';
    seek.value=index;seek.setAttribute('aria-valuetext',stamp);time.textContent=stamp;
    if(status.textContent!==f.status)status.textContent=f.status;
    demo.classList.toggle('stalled',f.stuck);
    for(const s of series){
      s.label.textContent=Math.round(f[s.key])+'°';
      const x=i=>4+192*i/(test.frames.length-1);
      const y=i=>74-1.28*test.frames[i][s.key];
      let path='M4 '+y(0);
      for(let i=4;i<index;i+=4)path+=' L'+x(i).toFixed(2)+' '+y(i).toFixed(2);
      s.path.setAttribute('d',path+' L'+x(index)+' '+y(index));
      s.point.setAttribute('cx',x(index));s.point.setAttribute('cy',y(index));
    }
    play.textContent=playing?'Pause':seconds>=test.end?'Replay':'Play';
  }
  function step(now){
    if(!prev)prev=now;
    const delta=(now-prev)/1000;
    if(delta>=.031){
      prev=now;seconds=Math.min(test.end,seconds+Math.min(delta,.1));
      if(seconds>=test.end)playing=false;
      render();
    }
    if(playing)raf=requestAnimationFrame(step);
  }
  function sync(){
    cancelAnimationFrame(raf);prev=0;render();
    if(playing&&inView&&!document.hidden)raf=requestAnimationFrame(step);
  }
  function solve(){
    test=!lock && +flow.value===100 ? baseline : RoverSim.run(lock,+flow.value/100);
    seconds=Math.min(seconds,test.end);
    el('.rig-flow output').textContent=flow.value+'%';
    flow.setAttribute('aria-valuetext',flow.value+' percent');
    el('.rig-logic code').textContent=test.source;
    const compare=!lock && +flow.value<100;
    deck.hidden=legend.hidden=!compare;
    if(compare){
      el('[data-active-label]').textContent=flow.value+'% flow';
      el('[data-end]').textContent=test.end.toFixed(1)+' s';
      for(const plot of plots)plot.prepare();
    }
    el('.rig-note').textContent=lock?
      'The base is waiting for a level panel. The panel is waiting for the base to turn. Neither can move.':
      compare?'Drag any chart to move both arms together. The orange outline shows the full-flow run, which finishes '+(test.end-baseline.end).toFixed(2)+' seconds earlier.':
      'Reduce the flow to compare the arm with a second run at full flow.';
    seek.max=test.frames.length-1;
    const active=lock?'deadlock':compare?'compare':'placement';
    for(const b of controls)b.setAttribute('aria-pressed',String(b.dataset.test===active));
    sync();
  }
  for(const button of controls)button.addEventListener('click',()=>{
    const mode=button.dataset.test;
    lock=mode==='deadlock';
    flow.value=mode==='compare'?60:100;
    seconds=mode==='compare'?6.5:0;
    playing=mode!=='compare';solve();
  });
  play.addEventListener('click',()=>{
    if(seconds>=test.end)seconds=0;
    playing=!playing;sync();
  });
  seek.addEventListener('input',()=>{playing=false;seconds=+seek.value*test.dt;sync();});
  view.addEventListener('click',()=>{
    side=!side;view.textContent=side?'3D view':'Side view';
    view.setAttribute('aria-label','Switch to '+view.textContent);render();
  });
  flow.addEventListener('input',()=>{
    if(seconds>=test.end){seconds=0;playing=!reduced.matches;}
    solve();
  });
  reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;sync();}});
  document.addEventListener('visibilitychange',sync);
  // Open on the moment the two paths split, ready to inspect or play.
  flow.value=60; seconds=6.5; playing=false;
  solve();el('.rover-still').hidden=true;el('.rig').hidden=false;
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();},{threshold:0.24}).observe(art);
})();
