(function(){
  'use strict';
  // Small canvas companion for the picker and non-WebGL fallback. The live
  // three-dimensional tray uses actual geometry from relics.mjs.
  function draw(ctx,kind,size=100){
    ctx.save();ctx.scale(size/100,size/100);ctx.translate(50,50);
    const stroke=(points,width,color)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();};
    const star=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.38:r;i?ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d):ctx.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}ctx.closePath();ctx.fill();};
    const poly=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();};
    const wolf=()=>{
      poly([[-31,-34],[-12,-24],[0,-27],[12,-24],[31,-34],[26,-9],[23,3],[28,10],[16,10],[18,19],[10,17],[6,30],[0,34],[-6,30],[-10,17],[-18,19],[-16,10],[-28,10],[-23,3],[-26,-9]],'#aebcc4');
      for(const s of [-1,1]){
        poly([[s*27,-28],[s*13,-20],[s*22,-10]],'#36434c');poly([[s*3,-19],[s*19,-15],[s*24,-3],[s*14,7],[s*6,-3]],'#e0e6e2');
        poly([[s*5,-7],[s*18,-8],[s*12,0],[s*6,-1]],'#171b23');poly([[s*7,-6],[s*15,-6],[s*11,-2]],'#d95847');
        poly([[s*5,5],[s*15,12],[s*7,20],[s*3,13]],'#42515b');
      }
      poly([[0,-13],[7,2],[5,11],[0,16],[-5,11],[-7,2]],'#cbd2d1');poly([[-5,7],[5,7],[0,12]],'#19212a');poly([[-4,17],[0,20],[4,17],[0,28]],'#19212a');
      stroke([[-4,22],[-2,27],[0,23],[2,27],[4,22]],1.5,'#e3e5dd');
    };
    if(kind==='eye'){
      const glow=ctx.createRadialGradient(0,0,3,0,0,45);glow.addColorStop(0,'#ffbd4580');glow.addColorStop(1,'#e8400000');ctx.fillStyle=glow;ctx.fillRect(-50,-50,100,100);
      ctx.fillStyle='#bc481e';ctx.beginPath();ctx.moveTo(-40,0);ctx.bezierCurveTo(-15,-29,15,-29,40,0);ctx.bezierCurveTo(15,25,-15,25,-40,0);ctx.fill();
      const iris=ctx.createRadialGradient(0,0,2,0,0,21);iris.addColorStop(0,'#fff0b8');iris.addColorStop(.55,'#f7a334');iris.addColorStop(1,'#b63b13');ctx.fillStyle=iris;ctx.beginPath();ctx.ellipse(0,0,14,21,0,0,7);ctx.fill();
      for(let i=0;i<24;i++){const a=i*Math.PI/12;stroke([[Math.cos(a)*6,Math.sin(a)*10],[Math.cos(a)*12,Math.sin(a)*19]],.65,'#ffe8a1');}
      ctx.fillStyle='#1a120e';ctx.beginPath();ctx.moveTo(0,-20);ctx.bezierCurveTo(8,-3,7,10,0,21);ctx.bezierCurveTo(-7,9,-7,-4,0,-20);ctx.fill();
      for(let i=0;i<16;i++){const a=i*Math.PI/8;stroke([[Math.cos(a)*30,Math.sin(a)*17],[Math.cos(a+.07)*(37+i%3*3),Math.sin(a+.07)*(25+i%3*4)]],1.5,'#d9812f');}
    }else if(kind==='ring'){
      ctx.save();ctx.rotate(-.27);ctx.lineWidth=11;ctx.strokeStyle='#6c441c';ctx.beginPath();ctx.ellipse(0,3,29,20,0,0,7);ctx.stroke();
      const gold=ctx.createLinearGradient(-35,-25,35,25);gold.addColorStop(0,'#a3712f');gold.addColorStop(.35,'#fff0b2');gold.addColorStop(.58,'#be8d39');gold.addColorStop(1,'#f1d68b');ctx.strokeStyle=gold;ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(0,0,29,20,0,0,7);ctx.stroke();
      for(let i=0;i<18;i++){const a=i*Math.PI/9,x=Math.cos(a)*29,y=Math.sin(a)*20;stroke([[x-1,y-2],[x+1,y+2],[x+2,y-1]],.8,'#fff0b6');}ctx.restore();
    }else if(kind==='arkenstone'){
      const p=[[0,-34],[29,-18],[33,13],[0,38],[-33,13],[-29,-18]],inner=[[0,-15],[14,-7],[16,7],[0,18],[-16,7],[-14,-7]],colors=['#d6f5ff','#9bbce7','#c1dbec','#b8b3dd','#ddf1e9','#fcf5df'];
      for(let i=0;i<6;i++){const j=(i+1)%6;ctx.fillStyle=colors[i];ctx.beginPath();ctx.moveTo(...p[i]);ctx.lineTo(...p[j]);ctx.lineTo(...inner[j]);ctx.lineTo(...inner[i]);ctx.closePath();ctx.fill();}ctx.fillStyle='#ecfbff';ctx.beginPath();inner.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();star(-31,-24,7,'#e8faff');star(31,20,4,'#ecfaff');
    }else if(kind==='tree'){
      stroke([[0,29],[2,9],[0,-10],[0,-28]],4,'#e5e9df');
      for(const side of [-1,1]){for(let i=0;i<3;i++){const y=14-i*12,x=side*(27-i*5);stroke([[0,y+5],[side*9,y-4],[x,y-12],[x*1.04,y-21]],2.5-i*.45,'#e5e9df');stroke([[side*9,y-4],[side*15,y-18],[side*14,y-23]],1.25,'#d3dfd7');stroke([[x*.8,y-9],[x*1.2,y-13],[x*1.24,y-18]],1,'#d3dfd7');}for(let i=0;i<3;i++)stroke([[0,25],[side*(9+i*3),32],[side*(14+i*6),34]],1.7-i*.3,'#e5e9df');}
      for(let i=0;i<7;i++){const a=Math.PI*.14+i*Math.PI*.12;star(Math.cos(a)*32,-Math.sin(a)*13-30,2.3,'#ede6c9');}
      ctx.fillStyle='#d6cba5';ctx.beginPath();ctx.moveTo(-7,-30);ctx.lineTo(-9,-38);ctx.lineTo(-3,-35);ctx.lineTo(0,-42);ctx.lineTo(3,-35);ctx.lineTo(9,-38);ctx.lineTo(7,-30);ctx.closePath();ctx.fill();
    }else if(kind==='wolf'||kind==='signs'||kind==='wolf-signs'){
      if(kind==='wolf')wolf();
      else{
        ctx.strokeStyle='#a48c60';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.stroke();
        const colors=['#79b6ce','#ec9050','#ae85c5','#e4c176','#92bf83'];
        for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5,x=Math.cos(a)*29,y=Math.sin(a)*29;ctx.fillStyle='#192025';ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fill();
          const points=i===2?[[-5,-4],[5,-4],[-5,4],[5,4],[-5,-4]]:i===3?[[-5,-4],[5,-4],[0,5],[-5,-4]]:[[-5,4],[0,-5],[5,4],[-5,4]];
          stroke(points.map(([px,py])=>[x+px*2,y+py*2]),2.2,colors[i]);if(i===0||i===4)stroke([[x-8,y],[x,y+4],[x+8,y]],1.6,colors[i]);
        }
      }
    }else if(kind==='hunt'){
      for(let i=-1;i<=1;i++){ctx.save();ctx.translate(i*19,0);ctx.rotate(i*.06);
        poly([[-6,-24],[-8,-35],[-1,-30],[7,-35],[7,-17],[3,-8],[2,28],[-5,40],[-4,-4],[-8,-10]],'#b43b3b');
        poly([[-5,-19],[0,-17],[-3,-13]],'#1b2029');poly([[1,-17],[5,-20],[4,-13]],'#1b2029');stroke([[-3,-7],[-1,15],[-4,32]],1,'#e78d77');ctx.restore();
      }
    }else if(kind==='gwent'){
      ctx.save();ctx.rotate(-.11);poly([[-25,-40],[25,-40],[25,40],[-25,40]],'#b79b5e');poly([[-22,-37],[22,-37],[22,37],[-22,37]],'#cbb887');poly([[-18,-25],[18,-25],[18,25],[-18,25]],'#2a4b40');
      poly([[-11,25],[12,25],[10,1],[5,-5],[-6,-5],[-11,1]],'#344c59');ctx.fillStyle='#bba38a';ctx.beginPath();ctx.ellipse(0,-12,6,7,0,0,7);ctx.fill();
      poly([[-6,-10],[-7,-18],[-2,-22],[5,-20],[7,-14],[4,-17],[-1,-17],[-4,-11]],'#e2e4df');stroke([[-10,17],[13,-20]],1.5,'#d7dcdb');stroke([[-9,7],[1,13]],1.5,'#c0a266');
      for(const [x,y]of [[-16,-31],[16,31]]){stroke([[x-2,y-3],[x+2,y+3]],1,'#403e32');stroke([[x-2,y+3],[x+2,y-3]],1,'#403e32');}star(0,-31,3,'#9b7a46');stroke([[-10,31],[0,33],[10,31]],1,'#9b7a46');ctx.restore();
    }else if(globalThis.DiceEmblems?.[kind]){
      const emblem=globalThis.DiceEmblems[kind];
      const points=emblem.layers.flatMap(l=>l.points).concat(emblem.strokes.flatMap(s=>s.points)),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys),scale=83/Math.max(right-left,top-bottom);
      ctx.save();ctx.scale(scale,-scale);ctx.translate(-(left+right)/2,-(bottom+top)/2);
      for(const layer of emblem.layers)poly(layer.points,layer.color);
      for(const line of emblem.strokes)stroke(line.points,line.width,line.color);
      ctx.restore();
    }
    ctx.restore();
  }
  window.DiceRelicArt={draw};
})();
