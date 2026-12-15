// This small, self-contained example uses invented dimensions, time constants
// and controller logic. There is no machine code, CAD or field data here.
const RoverSim = (() => {
  const rad = Math.PI/180, dt = 0.01;
  const {sin,cos,acos,atan2,abs,min,max} = Math;
  const stages = ['Lift','Turn and level','Lower','Release','Retract','Placed'];
  
  // A main boom and a dipper with a wrist that carries a vacuum frame.
  // The hinge encoders are relative. Work out the reference joint positions.
  function joints(x,h,tilt,turn) {
    const a=x-.74*sin(tilt*rad), b=h+.74*cos(tilt*rad)-1.32;
    const bend=acos((a*a+b*b-3.1**2-2.64**2)/(2*3.1*2.64));
    const main=atan2(b,a)+atan2(2.64*sin(bend),3.1+2.64*cos(bend));
    return [main/rad,bend/rad,tilt-(main-bend)/rad,turn];
  }
  const home=joints(2.75,1.6,52,0);
  const up=joints(3.35,2.98,40,0);
  const over=joints(4.56,2.56,0,48);
  const down=joints(4.56,.6,0,48);
  const clear=joints(4.18,1.85,0,48);
  function geometry(q) {
    const a=q[0]*rad,b=(q[0]-q[1])*rad,t=(q[0]-q[1]+q[2])*rad;
    const elbow=[3.1*cos(a),1.32+3.1*sin(a)];
    const wrist=[elbow[0]+2.64*cos(b),elbow[1]+2.64*sin(b)];
    const panel=[wrist[0]+.74*sin(t),wrist[1]-.74*cos(t)];
    return {elbow,wrist,panel,tilt:t/rad,turn:q[3]};
  }

  // The same text shown on the page drives the two gates on each scan.
  // Interpret only the two BOOL assignments used here, never executable JS.
  function rules(deadlock) {
    const source=deadlock ?
      'AllowTurn := Lifted AND Level;\nAllowLevel := Lifted AND Turned;' :
      'AllowTurn := Lifted;\nAllowLevel := Lifted AND Turned;';
    const clauses=source.split('\n').map(line=>{
      const [,output,inputs]=/^(\w+) := (\w+(?: AND \w+)*);$/.exec(line);
      return [output,inputs.split(' AND ')];
    });
    return {source,scan(sensors){
      const result={};
      for(const [out,conditions] of clauses) result[out]=conditions.every(k=>sensors[k]);
      return result;
    }};
  }

  // Recompute the entire fixed-step run when the test or flow changes.
  // Rendering and scrubbing only read samples. Frame rate cannot change the result.
  function run(deadlock=false,flow=1) {
    const logic=rules(deadlock), frames=[];
    const q=home.slice(),v=[0,0,0,0],rate=[23,35,50,46];
    let phase=0,hold=0,blocked=0;
    for(let i=0;i<=3500;i++) {
      const g=geometry(q);
      const sensors={Lifted:phase>=1,Turned:abs(q[3]-48)<.05,Level:abs(g.tilt)<.12};
      const out=logic.scan(sensors);
      let target=[up,over,down,down,clear,clear][phase];
      if(phase===1) target=[...(out.AllowLevel ? over:up).slice(0,3),out.AllowTurn?48:0];
      // Each joint requests flow from one shared supply. Filter the valve
      // response and integrate motion before sending the new angles back.
      const demand=q.map((x,k)=>4.75*(target[k]-x)/rate[k]);
      const peak=max(1,...demand.map(abs));
      const commands=demand.map(x=>x/peak);
      const share=min(1,flow*1.95/max(.001,commands.reduce((n,v)=>n+abs(v),0)));
      const settled=q.every((x,k)=>abs(target[k]-x)<.05&&abs(v[k])<.6);
      const waiting=phase===1 && !out.AllowTurn && !out.AllowLevel && settled;
      blocked=waiting?blocked+1:0;
      const status=blocked>50?'Deadlock':waiting?'Waiting':
        phase===1?(out.AllowLevel?'Level panel':'Turn base'):stages[phase];
      frames.push({...g,time:i*dt,phase,status,stuck:blocked>50,freed:phase>=3,
                   q:q.slice(),sensors,out,
                   boomAngle:q[0],boomCommand:commands[0]*100,
                   // Height of the lower panel edge above the ground plane (metres).
                   edgeHeight:phase>=3 ? .6 : g.panel[1]-.72*abs(sin(g.tilt*rad))});
      if(blocked>=245 || phase===5)break;
      if(phase===3) {
        if(++hold>=38)phase=4;
      } else if(settled && (phase!==1 || (out.AllowLevel && sensors.Level && sensors.Turned))) {
        for(let k=0;k<4;k++){q[k]=target[k];v[k]=0;}
        phase++;
      } else {
        for(let k=0;k<4;k++) {
          v[k]+=(commands[k]*share*rate[k]-v[k])*(1-Math.exp(-dt/.05));
          q[k]+=v[k]*dt;
        }
      }
    }
    return {frames,source:logic.source,end:frames.at(-1).time,dt};
  }
  return {run,geometry,down,rad};
})();
if(typeof module!=='undefined') module.exports=RoverSim;
