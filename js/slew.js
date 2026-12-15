// Original conceptual model, in drawing units. Orthographic view of the
// turntable, two fabricated box sections, rams and vacuum lifting frame.
(() => {
  const canvas = document.querySelector('#slew');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const fallback = document.querySelector('#boom');
  const control = document.querySelector('.motion');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2*Math.PI, rad = Math.PI/180;
  const {sin, cos} = Math;
  let paper, ink, soft, tint, trim, yaw, pitch, scale, weight;
  const pivot = [0,0];
  let lift, jib, joint, tip, wrist;
  const local = (p,a,x,y=0) => [p[0]+x*cos(a)-y*sin(a), p[1]+x*sin(a)+y*cos(a)];
  // Solve the two fixed links from the wrist position on the elbow-up branch.
  function reach(x,y,degrees) {
    tip=[x,y];
    wrist=degrees*rad;
    const d=Math.hypot(x,y);
    lift=Math.atan2(y,x)+Math.acos((d*d+307*307-256*256)/(2*d*307));
    joint=local(pivot,lift,307);
    jib=Math.atan2(y-joint[1],x-joint[0]);
  }

  // Rotate around the vertical slew axis, then project onto the drawing plane.
  function project(x,y,z) {
    return [373 + x*cos(yaw) - z*sin(yaw), 381 + y*cos(pitch) + (x*sin(yaw)+z*cos(yaw))*sin(pitch)];
  }
  function surface(p, a, z, fn) {
    const [x,y]=project(...p,z), u=project(...local(p,a,1),z), v=project(...local(p,a,0,1),z);
    ctx.save();
    ctx.transform(u[0]-x,u[1]-y,v[0]-x,v[1]-y,x,y);
    fn();
    ctx.restore();
  }
  function stroke(fill, width, color) {
    if (fill) {ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=color;ctx.lineWidth=width*weight;ctx.stroke();
  }
  function line(points,fill=null,w=1.4,color=ink) {
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
    if(fill)ctx.closePath();
    stroke(fill,w,color);
  }
  function circle(x,y,r,f=paper,w=1.25,c=ink) {
    ctx.beginPath();ctx.arc(x,y,r,0,tau);stroke(f,w,c);
  }
  function box(x,y,w,h,f=paper,lw=1.25) {
    line([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],f,lw);
  }
  function pin(x,y,r) {
    circle(x,y,r);circle(x,y,r*.74,tint,1.8,trim);circle(x,y,r*.45);circle(x,y,r*.2,trim,1,trim);
    line([[x-r-3,y],[x+r+3,y]],null,.85,soft);
    line([[x,y-r-3],[x,y+r+3]],null,.85,soft);
  }
  // Each link has front and rear cheeks joined by return faces.
  function plate(p,a,outline,back,front,detail) {
    const face=z=>outline.map(([x,y])=>project(...local(p,a,x,y),z));
    const far=face(back),near=face(front);
    if(yaw>.001){
      line(far,paper);
      for(let i=0;i<far.length;i++){
        const j=(i+1)%far.length;
        const dx=far[j][0]-far[i][0],dy=far[j][1]-far[i][1];
        if(dx*(near[i][1]-far[i][1])-dy*(near[i][0]-far[i][0])>0)
          line([far[i],far[j],near[j],near[i]],tint,1.12);
      }
    }
    line(near,paper,1.6);
    if(detail)surface(p,a,front,detail);
  }
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  function tube(p,a,x1,x2,r,z=0) {
    const ring=x=>Array.from({length:25},(_,i)=>project(...local(p,a,x,r*cos(i*tau/24)),z+r*sin(i*tau/24)));
    const start=ring(x1),end=ring(x2);
    const angle=Math.atan2(end[0][1]-start[0][1],end[0][0]-start[0][0]);
    const normal=pt=>pt[1]*cos(angle)-pt[0]*sin(angle);
    let top=0,btm=0;
    start.forEach((pt,i)=>{if(normal(pt)<normal(start[top]))top=i;if(normal(pt)>normal(start[btm]))btm=i;});
    line(start,paper,1);
    line([start[top],end[top],end[btm],start[btm]],paper,1.35);
    line(end,tint,1);
    line([start[4],end[4]],null,.8,soft);
  }
  function ram(p,q,z,r,end) {
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]),len=Math.hypot(q[0]-p[0],q[1]-p[1]);
    tube(p,a,5,len-5,r*.5,z);tube(p,a,9,end,r,z);
    for(const x of [12,end-10,end-4])tube(p,a,x,x+3,r+1.8,z);
    surface(p,a,z+r,()=>{
      pin(0,0,r*.86);pin(len,0,r*.86);
      line([[21,-r],[21,-r-6],[end-18,-r-6],[end-18,-r]]);
      box(18,-r-5,6,6);box(end-21,-r-5,6,6);
    });
  }
  function pedestal(){
    // The bearing race stays fixed while the upper assembly slews.
    const theta=yaw;
    yaw=0;
    for(const [y,r,h] of [[80,72,7],[73,62,7],[67,58,6],[60,61,7]]){
      const top=Array.from({length:49},(_,i)=>project(r*cos(tau*i/48),y,r*sin(tau*i/48)));
      const bottom=top.map(pt=>[pt[0],pt[1]+h]);
      line([...bottom.slice(0,25),...top.slice(0,25).reverse()],tint);
      line(top,paper);
      if(y===80) for(let i=1;i<24;i+=2){const [x,b]=top[i];box(x-2,b-4,4,4);}
    }
    yaw=theta;
    plate(pivot,0,[[-46,61],[-33,7],[-18,-17],[11,-20],[30,-5],[46,61]],-33,27,()=>{
      line([[-39,53],[-27,12],[15,8],[34,53],[-39,53]],tint);
      box(-12,22,24,29);box(-8,27,16,19);
      for(let i=0;i<4;i++)line([[-6,31+i*4],[6,31+i*4]],null,.85);
      box(-58,35,32,19);box(-54,39,24,11);
      for(let x of [-38,34])circle(x,55,2.6);
    });
  }
  // The final link folds back toward the main boom. Its crossbar and
  // vacuum cups share one rigid transform with the panel while gripping.
  const curl=54;
  function panel(origin,tilt) {
    origin=local(origin,tilt,0,curl);
    plate(origin,tilt,rect(-74,66,148,6),-43,43,()=>{
      line([[-71,69],[71,69]],null,.8);
      for(let x of [-68,-28,28,68])line([[x,66],[x,72]]);
    });
    // The cells only come into view as the table turns away.
    if(yaw<.04 || cos(tilt)*sin(pitch)+sin(tilt)*cos(pitch)*sin(yaw)<=0)return;
    const cell=(x,z)=>project(...local(origin,tilt,x,66),z);
    line([cell(-71,-40),cell(71,-40),cell(71,40),cell(-71,40)],tint,1);
    for(let x=-54;x<=54;x+=18)line([cell(x,-40),cell(x,40)],null,.88,soft);
    for(let z=-24;z<=24;z+=16)line([cell(-71,z),cell(71,z)],null,.88,soft);
  }
  function gripper() {
    const carrier=local(tip,wrist,0,curl);
    for(const z of [-27,27]){
      for(let x of [-45,0,45]){
        tube(local(carrier,wrist,x),Math.PI/2+wrist,43,58,4,z);
        plate(local(carrier,wrist,x),wrist,[[-5,56],[5,56],[13,62],[13,65],[-13,65],[-13,62]],z-8,z+8,()=>line([[-11,62],[11,62]]));
      }
      plate(carrier,wrist,rect(-57,37,114,9),z-5,z+5,()=>{
        line([[-55,42],[55,42]],null,.9);
        for(let x of [-45,0,45])circle(x,41,2.4);
        line([[-46,37],[-46,31],[-39,26],[-13,26],[-8,20],[8,20],[13,26],[39,26],[46,31],[46,37]]);
      });
    }
    plate(carrier,wrist,rect(-12,32,24,7),-34,34);
    plate(tip,wrist,[[-14,0],[-8,-11],[8,-11],[14,0],[11,58],[9,77],[19,89],[-19,89],[-9,77],[-11,58]],-13,13,()=>{
      line([[-9,13],[9,13],[6,68],[-6,68],[-9,13]],tint);
      line([[-4,20],[4,20],[3,59],[-3,59],[-4,20]],paper,1.1);
      box(-12,66,24,5);box(-11,76,22,4);
      pin(0,0,10);pin(0,81,5);
    });
    // Service lines run down the curl to the two rails.
    for(const x of [-1,1]) {
      surface(tip,wrist,14,()=>line([[x*9,5],[x*16,14],[x*13,64],[x*23,83],[x*39,88]],null,1.15));
    }
  }
  function draw(angle,released) {
    yaw=angle*rad; pitch=sin(yaw)*.185;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,520,490);
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.save();ctx.globalAlpha=.58;
    ctx.setLineDash([7,5,1,5]);
    line([[15,381],[483,381]],null,.95,soft);
    line([[373,28],[373,478]],null,.95,soft);
    ctx.setLineDash([3,5]);
    ctx.beginPath();ctx.arc(373,381,307,Math.PI*1.13,Math.PI*1.55);stroke(null,1.25,trim);
    ctx.setLineDash([]);
    line([[23,468],[175,468]],null,1,soft);
    line([[235,468],[485,468]],null,1,soft);
    for(let i=0;i<13;i++)line([[286+i*13,475],[293+i*13,468]],null,.8,soft);
    ctx.restore();
    if(released) {
      // A released panel stays on the ground in world space.
      const turn=yaw;
      yaw=0;
      panel(landing,0);
      yaw=turn;
    } else {
      panel(tip,wrist);
    }
    gripper();
    plate(joint,jib,rect(130,-11,127,22),-12,12,()=>{
      box(132,-14,67,28);box(189,-15,10,30);
      for(const x of [191,197,225,232])line([[x,-11],[x,11]]);
      line([[201,-5],[246,-5]],null,.9);line([[201,7],[245,7]],null,.9);
      pin(256,0,9);
    });
    plate(joint,jib,[[-17,-9],[-6,-22],[32,-24],[42,-35],[57,-35],[78,-22],[175,-18],[175,18],[35,22],[-7,21],[-17,10]],-18,18,()=>{
      line([[12,-16],[37,-16],[52,-10],[147,-10],[147,11],[40,15],[14,10]],tint);
      box(148,-20,23,40);box(153,-20,13,40);
      for(let x of [44,49,138])line([[x,-19],[x,19]]);
      for(let y of [-13,13])circle(159,y,3);
      for(let y of [24,28])line([[23,21],[28,y],[140,y],[152,19]],null,1.2);
      box(64,20,6,11);box(120,19,6,12);
      line([[59,-5],[130,-5],[135,0],[130,6],[59,6],[54,0],[59,-5]]);
    });
    pedestal();
    plate(pivot,lift,[[-17,-12],[2,-28],[157,-24],[176,-37],[194,-37],[218,-23],[285,-22],[308,-19],[324,-9],[326,9],[314,20],[280,25],[257,51],[238,51],[221,30],[55,30],[8,26],[-17,13]],-24,24,()=>{
      line([[22,-20],[58,-15],[254,-14],[286,-17],[273,14],[224,21],[56,21],[20,14]],tint);
      line([[79,-8],[213,-8],[221,0],[213,10],[79,10],[71,0],[79,-8]],paper);
      line([[83,-4],[209,-4],[214,1],[209,6],[83,6],[78,1],[83,-4]],null,.9);
      for(let x of [39,44,225,231])line([[x,-25],[x+20,-12],[x+20,17],[x+6,29]]);
      for(let y of [33,37,41])line([[31,27],[40,y],[208,y],[229,33]],null,1.1);
      for(let x of [62,124,193])box(x,29,7,14);
      for(let x of [26,270])for(let y of [-10,10])circle(x,y,3.5);
      pin(307,0,15);pin(0,0,19);
    });
    for(let i=0;i<3;i++){
      const pts=[local(pivot,lift,208,33+i*4), local(joint,lift,54+i*6,67+i*5),local(joint,jib,-73-i*6,51+i*5),local(joint,jib,60,23+i*3)];
      const [a,b,c,d]=pts.map(p=>project(...p,26+i*2));
      ctx.beginPath();ctx.moveTo(...a);ctx.bezierCurveTo(...b,...c,...d);stroke(null,1.3,ink);
    }
    // Clevis plates bring each pivot out to the cylinder centreline.
    plate(pivot,lift,[[156,-18],[173,-37],[195,-37],[215,-18]],23,44,()=>{
      circle(185,-26,7);circle(185,-26,4);
    });
    plate(pivot,0,[[-62,53],[-62,34],[-43,26],[-31,32],[-28,53]],25,44);
    plate(pivot,lift,[[221,23],[261,23],[254,49],[237,49]],23,35);
    plate(joint,jib,[[29,-17],[41,-35],[58,-35],[70,-17]],17,35);
    ram(local(pivot,lift,246,40),local(joint,jib,48,-26),28,8,40);
    ram([-52,40],local(pivot,lift,185,-26),34,10,143);
    plate(pivot,0,[[-38,54],[-23,-5],[-14,-18],[8,-22],[21,-10],[36,53],[23,53],[9,19],[-13,19],[-26,54]],27,35,()=>{
      pin(0,0,15);circle(18,15,3);circle(-20,13,3);
    });
  }
  // Seconds, wrist x and y, tool angle. The pads finish their approach
  // perpendicular to the panel. After release they clear it before folding.
  const landing=[-278,87-72-curl];
  const path=[
    [0,   -232, -86,-51],
    [0.8, -232, -86,-51],
    [2.0, -244,-142,-49],
    [3.2, -265,-175,-32],
    [4.3, -273,-159,-12],
    [5.1, -278,-130, -3],
    [6.1, -278, -73,  0],
    [6.95,...landing, 0],
    [7.45,...landing, 0],
    [8.3, -278, -85,  0],
    [9.25,-250,-123,-20],
    [9.6, -250,-123,-20]
  ];
  const half=path[path.length-1][0];
  // Monotone Hermite interpolation preserves the pauses, keeps the
  // approach level and avoids stops between waypoints on the same arc.
  function slope(i,k) {
    if(i===0||i===path.length-1)return 0;
    const a=path[i-1],b=path[i],c=path[i+1];
    const l=(b[k]-a[k])/(b[0]-a[0]),r=(c[k]-b[k])/(c[0]-b[0]);
    return l*r>0?2*l*r/(l+r):0;
  }
  function sample(t) {
    const i=path.findIndex((p,j)=>j>0 && p[0]>=t);
    const a=path[i-1],b=path[i],dt=b[0]-a[0],u=(t-a[0])/dt;
    return [1,2,3].map(k=>a[k]+(b[k]-a[k])*u*u*(3-2*u)
      +dt*u*(1-u)*((1-u)*slope(i-1,k)-u*slope(i,k)));
  }
  let frame=0,clock=0,last=0,visible=false,paused=false;
  let turning=false,elapsed=0,armed=scrollY<12;
  const turnDuration=5.4;
  const ease=t=>.5-.5*cos(Math.PI*Math.min(1,Math.max(0,t)));
  const handles=[];
  let shown,manual=null,grip=null,rest=0;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  // Keep the tool above the ground and clear of the pedestal, including
  // the corners of a tilted panel. The two links retain their actual lengths.
  function constrain(p){
    const tilt=clamp(p.tilt,-62,35),a=tilt*rad;
    const floor=87-(curl+72)*cos(a)-74*Math.abs(sin(a));
    const y=clamp(p.y,-260,Math.min(landing[1],floor));
    const left=-360+Math.max(24,74*cos(a)+(sin(a)>0?126:120)*sin(a));
    const right=-72-74*cos(a)+(sin(a)>0?120:126)*sin(a);
    const stop=local(pivot,-81*rad,307);
    const limit=stop[0]-Math.sqrt(Math.max(0,256**2-(y-stop[1])**2));
    return {x:clamp(p.x,left,Math.min(-170,right,limit)),y,tilt,angle:clamp(p.angle,0,78)};
  }
  function pose(){
    const t=still.matches?0:Math.min(clock,2*half-clock);
    const [x,y,tilt]=sample(t);
    // The turn borrows the current pose, gains clearance, then returns
    // to the exact same pose before the pick-and-place cycle continues.
    const s=turning&&!still.matches?Math.min(elapsed,turnDuration-elapsed):0;
    const clear=ease(s/1.05),turn=ease((s-.23)/2.27);
    const fold=ease((s-.9)/1.8);
    shown={x:x+fold*(-225-x),y:y+clear*Math.min(-8,-138-y),tilt:tilt*(1-fold)+fold*5,angle:78*turn};
    if(manual){
      const blend=ease((rest-1.5)/1.1);
      for(const key of Object.keys(shown))shown[key]=manual[key]+(shown[key]-manual[key])*blend;
      shown=constrain(shown);
    }
    reach(shown.x,shown.y,shown.tilt);
    draw(shown.angle,t>7.45);
    // Pin centres on the visible faces, projected with the canvas itself.
    const pins=[project(...pivot,35),project(...joint,24),project(...tip,12),project(...local(tip,wrist,0,81),13)];
    handles.forEach((button,i)=>{
      button.style.left=pins[i][0]/520*100+'%';
      button.style.top=pins[i][1]/490*100+'%';
    });
  }
  function tick(now){
    if(!last)last=now;
    if(now-last>=1000/30-1){
      const dt=Math.min(.08,(now-last)/1000);
      last=now;
      if(manual){
        // Freeze both animation clocks until the arm eases back to its
        // original pose. Re-grabbing during the return starts where it is.
        rest+=dt;
        if(rest>=2.6)manual=null;
      } else if(turning) {
        elapsed+=dt;
        if(elapsed>=turnDuration)turning=false;
      } else {
        clock=(clock+dt)%(2*half);
      }
      pose();
    }
    frame=requestAnimationFrame(tick);
  }
  // One trigger per visit to the top. Scroll distance never drives a joint.
  addEventListener('scroll',()=>{
    if(scrollY<=3)armed=true;
    if(scrollY<12||!armed)return;
    armed=false;
    if(!visible||paused||still.matches||turning||manual)return;
    turning=true;
    elapsed=0;
  },{passive:true});
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(visible&&!document.hidden&&!paused&&!still.matches&&!grip) frame=requestAnimationFrame(tick);
    control.hidden=still.matches;
    pose();
  }
  function resize(){
    const width=canvas.parentElement.clientWidth;
    weight=Math.min(1.25,Math.max(1,356/width));
    scale=Math.max(1,Math.min(2.5,width*(devicePixelRatio||1)/520));
    canvas.width=Math.round(520*scale);canvas.height=Math.round(490*scale);
    const styles=getComputedStyle(canvas);
    [paper,ink,soft,tint,trim]=['--paper','--blue','--sky','--face','--trace'].map(n=>styles.getPropertyValue(n).trim());
    pose();
  }
  function adjust(index,start,elbow,dx,dy){
    const target={...start};
    if(index===0){
      target.angle+=dx*.55;
    } else if(index===1){
      // Follow the cursor along the main boom's arc, carrying the dipper.
      const a=Math.atan2(Math.min(-1,elbow[1]+dy),elbow[0]+dx);
      const next=local(pivot,clamp(a,-145*rad,-81*rad),307);
      target.x+=next[0]-elbow[0];
      target.y+=next[1]-elbow[1];
    } else if(index===2){
      target.x+=dx;
      target.y+=dy;
    } else {
      const pin=local(pivot,start.tilt*rad,0,81);
      target.tilt=Math.atan2(-pin[0]-dx,Math.max(1,pin[1]+dy))/rad;
    }
    manual=constrain(target);
    rest=0;
    pose();
  }
  function release(event){
    if(!grip||(event && event.pointerId!==grip.id))return;
    const {button,id}=grip;
    grip=null;
    button.classList.remove('held');
    if(button.hasPointerCapture(id))button.releasePointerCapture(id);
    sync();
  }
  // Only the pins capture gestures. The surrounding drawing remains a link
  // and can still be used to scroll the page on touchscreens.
  const stage=canvas.closest('.arm-stage');
  ['Turn the base','Move the elbow','Position the wrist','Tilt the gripper'].forEach((name,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='arm-joint';
    button.title=name+' · Drag or use arrow keys · Escape to reset';
    button.setAttribute('aria-label',button.title);
    button.addEventListener('pointerdown',event=>{
      if(grip||!event.isPrimary||event.button!==0)return;
      button.setPointerCapture(event.pointerId);
      button.classList.add('held');
      grip={button,id:event.pointerId,x:event.clientX,y:event.clientY,start:shown,elbow:joint};
      manual=shown;
      rest=0;
      sync();
    });
    button.addEventListener('pointermove',event=>{
      if(!grip||event.pointerId!==grip.id)return;
      const box=canvas.getBoundingClientRect();
      if(!box.width||!box.height)return;
      let dx=(event.clientX-grip.x)*520/box.width;
      let dy=(event.clientY-grip.y)*490/box.height;
      if(index!==0){
        // Undo the current projection so the pin follows the pointer even
        // when the automatic turn was interrupted halfway through.
        dx/=cos(yaw);
        dy=(dy-dx*sin(yaw)*sin(pitch))/cos(pitch);
      }
      adjust(index,grip.start,grip.elbow,dx,dy);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,release);
    button.addEventListener('keydown',event=>{
      if(event.key==='Home'||event.key==='Escape'){
        event.preventDefault();
        manual=null;
        release();
        pose();
        return;
      }
      if(grip||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
      event.preventDefault();
      const step=event.shiftKey?22:8;
      const vertical=event.key==='ArrowUp'||event.key==='ArrowDown';
      const direction=event.key==='ArrowLeft'||event.key==='ArrowDown'?-step:step;
      if(index===2&&vertical)adjust(index,shown,joint,0,-direction);
      else adjust(index,shown,joint,direction,0);
    });
    button.addEventListener('click',event=>{
      if(!grip&&event.detail===0)adjust(index,shown,joint,12,0);
    });
    handles.push(button);
    stage.append(button);
  });
  addEventListener('blur',()=>release());
  control.addEventListener('click',()=>{
    paused=!paused;
    const title=(paused?'Resume':'Pause')+' arm animation';
    control.setAttribute('aria-label',title);control.title=title;
    control.querySelector('path').setAttribute('d',paused?'M6 4L15 10L6 16Z':'M7 5v10M13 5v10');
    sync();
  });
  resize();canvas.hidden=false;fallback.hidden=true;fallback.style.display='none';
  new ResizeObserver(resize).observe(canvas.parentElement);
  new MutationObserver(resize).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&grip)release();
    else sync();
  });
  still.addEventListener('change',sync);
})();
