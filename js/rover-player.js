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
  function render(){
    const index=Math.min(test.frames.length-1,Math.round(seconds/test.dt));
    const f=test.frames[index];
    ctx.setTransform(art.width/800,0,0,art.height/620,0,0);
    const ref=!lock && +flow.value<100 ? baseline.frames[Math.min(index,baseline.frames.length-1)] : null;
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
    el('.rig-note').textContent=lock?
      'The base is waiting for a level panel. The panel is waiting for the base to turn. Neither can move.':
      'Reduce the flow to compare this run with a faint outline of the arm at full flow.';
    seek.max=test.frames.length-1;
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===lock)));
    sync();
  }
  for(const button of controls)button.addEventListener('click',()=>{
    lock=button.dataset.test==='deadlock';seconds=0;playing=true;solve();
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
  solve();el('.rover-still').hidden=true;el('.rig').hidden=false;
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();},{threshold:0.24}).observe(art);
})();
