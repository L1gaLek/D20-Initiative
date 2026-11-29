(function(){
  'use strict';
  // Small canvas companion for the picker and non-WebGL fallback. The live
  // three-dimensional tray uses actual geometry from relics.mjs.
  function draw(ctx,kind,size=100){
    ctx.save();ctx.scale(size/100,size/100);ctx.translate(50,50);
    const stroke=(points,width,color)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();};
    const star=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.38:r;i?ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d):ctx.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}ctx.closePath();ctx.fill();};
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
    }
    ctx.restore();
  }
  window.DiceRelicArt={draw};
})();
