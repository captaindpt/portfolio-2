// Orthographic illustration of an original, fictional tracked carrier.
// Points are stored in local 3D coordinates. Each subassembly has its own
// rotating frame, so the drawing follows the encoders from the simulation.
function drawRover(ctx,state,side=false,reference=null) {
  const {sin,cos,atan2,PI,hypot}=Math, r=PI/180;
  const elev=(side?7:21)*r;
  const base=(side?0:31)*r, swivel=base+(state.turn-48)*r;
  const scale=side?98:94, ox=side?592:547, oy=side?502:460;
  const ink='#233e67', navy='#223858', rubber='#1a2d45', steel='#7194bc',
    mid='#8badd1',white='#f7fbff',silver='#d5e3f5',blue='#2857bb',glow='#90cfff';
  function project([x,y,z],a=spin) {
    return [ox-scale*(x*cos(a)-z*sin(a)),
            oy-scale*(y*cos(elev)-(x*sin(a)+z*cos(a))*sin(elev))];
  }
  let spin=base;
  function path(points,fill,line=ink,w=1.35) {
    ctx.beginPath();
    for(let i=0;i<points.length;i++) {
      const [x,y]=project(points[i]);
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke();}
  }
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const plane=(points,z,fill,line,w)=>path(points.map(([x,y])=>[x,y,z]),fill,line,w);
  function wheel(x,y,z,radius,fill,outline=ink,w=1.2) {
    const [u,v]=project([x,y,z]);
    // The exact affine projection of a circle on an upright cheek.
    ctx.save();ctx.transform(-cos(spin),sin(spin)*sin(elev),0,-cos(elev),u,v);
    ctx.beginPath();ctx.arc(0,0,radius*scale,0,2*PI);
    ctx.fillStyle=fill;ctx.fill();
    if(outline){ctx.strokeStyle=outline;ctx.lineWidth=w;ctx.stroke();}
    ctx.restore();
  }
  function hub(p,z,size=.13) {
    const [x,y]=p;
    wheel(x,y,z,size,navy);
    wheel(x,y,z,size*.8,silver,ink,.9);
    wheel(x,y,z,size*.54,mid,ink,.9);
    wheel(x,y,z,size*.24,navy,null);
    wheel(x+.026,y+.031,z,.012,white,null);
  }
  function solid(points,z,d,face,top=white,edge=mid,line=ink,w=1.3) {
    const front=z+d/2,back=z-d/2;
    const area=points.reduce((a,[x,y],i)=>{
      const [u,v]=points[(i+1)%points.length];return a+x*v-y*u;
    },0);
    for(let i=0;i<points.length;i++) {
      const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dy=b[1]-a[1];
      if((dy*sin(spin)*cos(elev)-dx*sin(elev))*area<=0)continue;
      path([[...a,front],[...b,front],[...b,back],[...a,back]],-dx*area>0?top:edge,line,w);
    }
    plane(points,front,face,line,w);
  }
  function box(x,y,z,w,h,d,c,top,edge,line,lw){
    solid(rect(x,y,w,h),z,d,c,top,edge,line,lw);
  }
  const plus=([x,y],theta,a,b=0)=>[x+a*cos(theta)-b*sin(theta),y+a*sin(theta)+b*cos(theta)];
  function bar(p,q,z,width,depth,c,top=white,edge=mid,line=ink,w=1.2) {
    const a=atan2(q[1]-p[1],q[0]-p[0]),s=width/2;
    solid([plus(p,a,0,-s),plus(q,a,0,-s),plus(q,a,0,s),plus(p,a,0,s)],z,depth,c,top,edge,line,w);
  }
  function ram(p,q,z,bore,length) {
    const a=atan2(q[1]-p[1],q[0]-p[0]);
    const at=(l,h=0)=>plus(p,a,l,h);
    bar(p,q,z,bore*.52,bore*.5,mid,white,steel);
    plane([at(.04,.014),plus(q,a,-.035,.014)],z+.04,null,white,1.95);
    bar(p,at(length),z,bore,bore,navy,'#7ba0cf',ink);
    plane([at(.09,.024),at(length-.065,.024)],z+bore/2,null,steel,1.25);
    for(const v of [.1,length-.09,length-.034])bar(at(v),at(v+.036),z,bore+.033,bore+.02,silver,white,mid,ink,.85);
    plane([at(.09,.05),at(.09,.133),at(length-.1,.133),at(length-.1,.05)],z+.025,null,ink,1.8);
    for(const p0 of [p,q])hub(p0,z+bore*.6,bore*.58);
  }
  function disc(y,radius,thickness,fill,cap) {
    const x=ox,v=oy-y*scale*cos(elev),w=scale*radius,h=w*sin(elev);
    ctx.beginPath();ctx.ellipse(x,v,w,h,0,0,PI);
    ctx.ellipse(x,v-thickness*scale,w,h,0,PI,2*PI);ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.25;ctx.strokeStyle=ink;ctx.stroke();
    ctx.beginPath();ctx.ellipse(x,v-thickness*scale,w,h,0,0,2*PI);
    ctx.fillStyle=cap;ctx.fill();ctx.stroke();
  }
  function shadow(x,z,width,length,alpha){
    ctx.save();
    const [u,v]=project([x,0,z]);
    ctx.transform(-cos(spin),sin(spin)*sin(elev),sin(spin),cos(spin)*sin(elev),u,v);
    ctx.scale(width*scale,length*scale);
    const f=ctx.createRadialGradient(0,0,0,0,0,1);
    f.addColorStop(0,'rgba(35,65,117,'+alpha+')');f.addColorStop(.7,'rgba(35,65,117,'+alpha*.48+')');
    f.addColorStop(1,'rgba(35,65,117,0)');
    ctx.fillStyle=f;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const sky=ctx.createLinearGradient(0,0,0,620);
  sky.addColorStop(0,'#f6f9ff');sky.addColorStop(1,'#dce8fa');
  ctx.fillStyle=sky;ctx.fillRect(0,0,800,620);
  ctx.save();
  const grid=ctx.createLinearGradient(0,120,0,560);
  grid.addColorStop(0,'#bdcfe500');grid.addColorStop(1,'#90add78f');
  for(let x=-32;x<=32;x++){
    path([[x,0,-32],[x,0,32]],null,grid,.9);
    path([[-32,0,x],[32,0,x]],null,grid,.9);
  }
  ctx.restore();
  shadow(0,0,2.45,1.85,.26);
  shadow(4.56,0,1.32,1.65,.22);
  spin=state.freed?base:swivel;
  if(!state.freed)shadow(state.panel[0],0,1.09,1.53,.18);
  spin=base;
  // A separate receiving frame supports the panel when the gripper releases.
  for(const z of [-.93,.93]){
    for(const x of [4.08,5.04]) {
      box(x-.06,.054,z,.12,.42,.1,mid);
      box(x-.12,0,z,.24,.055,.22,steel);
    }
    bar([4.08,.11],[5.04,.47],z,.055,.065,silver);
    box(3.93,.45,z,1.26,.09,.11,silver);
  }
  for(const x of [4.08,5.04])box(x-.055,.4,0,.11,.082,1.9,steel);
  if(!state.freed) {
    ctx.setLineDash([6,5]);
    path([[3.84,.55,-1.1],[5.28,.55,-1.1],[5.28,.55,1.1],[3.84,.55,1.1],[3.84,.55,-1.1]],null,blue,1.3);
    ctx.setLineDash([]);
  }

  function track(z) {
    const f=z+.195;
    const outline=[[-1.35,.17],[-1.14,.006],[1.14,.006],[1.35,.17],[1.35,.38],[1.18,.57],[-1.18,.57],[-1.35,.38]];
    solid(outline,z,.39,rubber,navy,rubber);
    plane(outline.map(([x,y])=>[x*.945,(y-.29)*.77+.29]),f,navy,steel,1);
    for(let i=-10;i<=10;i++){
      const x=i*.114;
      path([[x,.58,z-.19],[x,.58,f],[x,.526,f]],null,'#5c7496',2.2);
      plane([[x,.017],[x,.067]],f,null,'#657c98',1.8);
    }
    for(const x of [-1.075,-.66,-.33,0,.33,.66,1.075]){
      const y=Math.abs(x)>1?.285:.216;
      const s=Math.abs(x)>1?.192:.135;
      wheel(x,y,f,s,steel,rubber,2);
      wheel(x,y,f,s*.75,'#526c90',rubber,1.1);
      wheel(x,y,f,s*.44,silver);
      wheel(x,y,f,.023,navy,null);
    }
    plane([[-.84,.376],[.84,.376],[.68,.26],[-.68,.26]],f,steel);
  }
  track(-.84);
  box(-1.26,.37,0,2.52,.325,1.43,navy);
  track(.84);
  box(-1.35,.624,0,2.7,.065,2.01,blue,'#5393ee',navy);
  solid([[-1.34,.69],[1.34,.69],[1.34,.8],[1.14,.96],[-1.19,.96],[-1.34,.87]],0,1.98,silver);
  for(let j=0;j<9;j++)plane(rect(-1.18+.06*j,.735,.027,.138),1.001,navy,ink,.5);
  for(const x of [-.49,.36,.89]) {
    plane(rect(x,.718,.39,.172),.998,'#eaf2fc',steel,.9);
    for(let i=0;i<2;i++)wheel(x+.039+i*.302,.807,1,.014,ink,null);
  }
  box(-1.27,.96,0,.56,.29,1.7,mid,silver,steel);
  for(let i=0;i<7;i++)path([[-1.21,.966+.04*i,.86],[-.78,.966+.04*i,.86]],null,ink,1.15);
  disc(.96,.705,.07,navy,steel);disc(1.03,.65,.08,steel,silver);
  for(let i=0;i<24;i++) {
    const a=i*PI/12;
    const [x,y]=project([.594*cos(a),1.119,.594*sin(a)]);
    ctx.fillStyle=ink;ctx.fillRect(x-1.7,y-1,3.4,2.4);
  }
  disc(1.11,.55,.09,blue,white);
  // At reduced flow, draw the independent full-flow run at the same instant.
  if(reference) {
    const ref=reference;
    spin=base+(ref.turn-48)*r;
    ctx.save();
    const pts=[[0,1.32],ref.elbow,ref.wrist,ref.panel];
    const outline=pts.map(p=>[...p,0]);
    path(outline,null,'rgba(47,92,173,.12)',24);
    ctx.setLineDash([6,5]);
    path(outline,null,'#4d73ae',2.4);
    ctx.setLineDash([]);
    for(const [x,y] of pts.slice(1))wheel(x,y,0,.092,'#f5f9fc','#4d73ae',1.8);
    if(!ref.freed){
      const corner=(x,z)=>[...plus(ref.panel,ref.tilt*r,x),z];
      path([corner(-.72,-1.1),corner(.72,-1.1),corner(.72,1.1),corner(-.72,1.1)],'rgba(76,133,211,.11)','#668abb',1.6);
    }
    ctx.restore();
  }
  spin=swivel;
  const P=[0,1.32],J=state.elbow,W=state.wrist,T=state.panel;
  const a=atan2(J[1]-P[1],J[0]-P[0]), b=atan2(W[1]-J[1],W[0]-J[0]),t=state.tilt*r;
  const main=(x,y=0)=>plus(P,a,x,y),dip=(x,y=0)=>plus(J,b,x,y);
  const tool=(x,y=0)=>plus(T,t,x,y);
  function sheet(c,angle) {
    const pt=(x,y,z)=>[...plus(c,angle,x,y),z];
    bar(plus(c,angle,-.72,-.03),plus(c,angle,.72,-.03),0,.06,2.2,silver,white,steel);
    if(cos(angle)*sin(elev)-sin(angle)*sin(spin)*cos(elev)<0)return;
    path([pt(-.7,0,-1.08),pt(.7,0,-1.08),pt(.7,0,1.08),pt(-.7,0,1.08)],blue);
    for(let i=0;i<6;i++)for(let j=0;j<10;j++){
      const x=-.694+i*.232,z=-1.075+j*.215;
      path([pt(x,0,z+.014),pt(x+.014,0,z),pt(x+.214,0,z),pt(x+.228,0,z+.014),
        pt(x+.228,0,z+.207),pt(x,0,z+.207)],j%3?'#264f9f':'#2859b6','#b0d0ff',.6);
    }
    for(const x of [-.46,0,.46])path([pt(x,0,-1.08),pt(x,0,1.08)],null,white,.9);
  }
  if(state.freed){spin=base;sheet([4.56,.6],0);spin=swivel;}
  else sheet(T,t);
  for(const z of [-.68,.68]) {
    for(const x of [-.52,0,.52]){
      bar(tool(x-.098,.036),tool(x+.098,.036),z,.06,.16,navy,steel);
      bar(tool(x,.06),tool(x,.204),z,.05,.05,mid);
    }
    bar(tool(-.62,.215),tool(.62,.215),z,.09,.09,white);
  }
  bar(tool(-.064,.29),tool(.064,.29),0,.115,1.59,silver);
  solid([tool(-.17,.28),tool(.17,.28),tool(.105,.76),tool(0,.83),tool(-.1,.76)],0,.195,blue,'#7aa7fa',navy);
  plane([tool(-.05,.325),tool(.05,.325),tool(.024,.639),tool(-.024,.639)],.1,navy,null);
  solid([[.51,1.16],[.52,1.32],[.18,1.52],[-.14,1.53],[-.43,1.17]],0,.62,mid);
  // Tapered steel box sections, sliding tube, cylinder clevises and inspection plate.
  bar(dip(1.01),W,0,.21,.245,steel,white,mid);
  solid([[0,-.17],[.56,-.185],[1.75,-.125],[1.75,.125],[.63,.182],[.46,.29],[.31,.29],[-.12,.14],[-.13,-.095]].map(v=>dip(...v)),0,.35,silver,white,mid);
  plane([dip(.25,-.096),dip(1.5,-.073),dip(1.5,.074),dip(.59,.086)],.18,'#a4bfdf',steel,1);
  for(const i of [1.56,1.685,2.41])bar(dip(i),dip(i+.064),0,i>2?.225:.32,i>2?.265:.38,navy,mid,ink);
  hub(W,.155,.119);
  solid([[-.14,-.13],[.23,-.196],[2.41,-.185],[2.61,-.32],[2.81,-.32],[2.87,-.186],[3.13,-.162],[3.254,-.081],[3.24,.1],[3.05,.156],[2.15,.208],[2.05,.314],[1.79,.314],[1.68,.205],[.18,.215],[-.12,.126]].map(v=>main(...v)),0,.45,blue,'#608ff1','#173e8c');
  plane([main(.3,-.125),main(2.2,-.112),main(2.59,.103),main(.37,.141)],.226,'#3467cf','#88affd',1);
  plane([main(.83,-.044),main(2.21,-.044),main(2.29,0),main(2.21,.045),main(.83,.045),main(.74,0)],.235,navy,'#9abfff',1.1);
  for(const x of [.44,.52,2.34,2.4])plane([main(x,-.177),main(x+.14,.18)],.23,null,'#99baff',1.35);
  solid([main(1.65,-.185),main(1.87,-.311),main(2.01,-.311),main(2.15,-.172)],.24,.13,silver);
  solid([main(1.85,.145),main(1.98,.293),main(2.15,.294),main(2.24,.155)],.24,.13,silver);
  ram([.49,1.237],main(1.91,-.185),.335,.163,1.21);
  ram(main(2.08,.201),dip(.442,.227),.31,.135,.881);
  hub(P,.45,.187);hub(J,.36,.165);
  for(let k=0;k<3;k++) {
    const h=k*.039;
    const pt=(p)=>project([...p,.273+k*.027]);
    ctx.beginPath();ctx.moveTo(...pt(main(.16,.266+h)));
    ctx.lineTo(...pt(main(1.63,.26+h)));
    ctx.bezierCurveTo(...pt(main(2.32,.44+h)),...pt(main(3.08,.285+h)),...pt(main(3.21,.224+h)));
    ctx.bezierCurveTo(...pt(main(3.64+h,.061)),...pt(dip(.32,.433+h)),...pt(dip(.68,.223+h)));
    ctx.lineTo(...pt(dip(1.6,.17+h)));ctx.strokeStyle=k===1?steel:navy;ctx.lineWidth=2.36;ctx.stroke();
  }
  for(const x of [.8,1.37,2.46])bar(main(x,.198),main(x,.37),.32,.043,.1,mid);
  ctx.restore();
}
if(typeof module!=='undefined') module.exports=drawRover;
