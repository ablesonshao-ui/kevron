
  // Sticky header shadow
  var header=document.querySelector('header'), toTop=document.getElementById('toTop');
  window.addEventListener('scroll',function(){
    header.classList.toggle('scrolled',window.scrollY>10);
    toTop.classList.toggle('show',window.scrollY>500);
  });
  toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

  // Mobile menu
  var menuBtn=document.getElementById('menuBtn'), nav=document.getElementById('nav');
  menuBtn.addEventListener('click',function(){nav.classList.toggle('open')});
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open')})});

  // ============ Hero slider ============
  // 复刻原站 html5zoo 插件：每次切换随机使用 8 种过渡特效之一
  // slide / slice / blocks / blinds / shuffle / threed / fade / shrink
  var stage=document.getElementById('heroStage');
  if(stage){
    var BANNERS=['images/banner12.jpg','images/banner11.jpg','images/banner3.jpg'];
    var EFFECTS=['slide','slice','blocks','blinds','shuffle','threed','fade','shrink'];
    var EASE='cubic-bezier(0.215, 0.61, 0.355, 1)'; // easeOutCubic
    var INTERVAL=3000, IMG_W=1920, IMG_H=700;
    var idx=0, animating=false, timer, paused=false;

    // 基础层：始终显示当前图片
    var base=document.createElement('div');
    base.className='slide base';
    base.style.backgroundImage='url('+BANNERS[0]+')';
    stage.appendChild(base);

    var dotsWrap=document.getElementById('dots');
    BANNERS.forEach(function(_,i){
      var b=document.createElement('button');
      if(i===0)b.classList.add('active');
      b.addEventListener('click',function(){restart();go(i)});
      dotsWrap.appendChild(b);
    });
    var dots=[].slice.call(dotsWrap.children);
    var heroTimer=document.getElementById('heroTimer');

    function W(){return stage.clientWidth}
    function H(){return stage.clientHeight}
    function pick(a){return a[Math.floor(Math.random()*a.length)]}
    // 计算 cover 渲染尺寸，保证分块拼接与 base 的 background-size:cover 完全一致
    function coverGeom(){
      var w=W(),h=H(),s=Math.max(w/IMG_W,h/IMG_H),bw=IMG_W*s,bh=IMG_H*s;
      return {w:w,h:h,bw:bw,bh:bh,ox:(w-bw)/2,oy:(h-bh)/2};
    }
    // 生成 cols x rows 个切片，每片用 background-position 错位拼成完整图；图片本身不移动
    function pieces(src,cols,rows){
      var g=coverGeom(),pw=g.w/cols,ph=g.h/rows,frag=document.createDocumentFragment(),arr=[];
      for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
        var p=document.createElement('div');
        p.className='fx-piece';
        p.style.left=(c*pw)+'px';p.style.top=(r*ph)+'px';
        p.style.width=(pw+0.6)+'px';p.style.height=(ph+0.6)+'px';
        p.style.backgroundImage='url('+src+')';
        p.style.backgroundSize=g.bw+'px '+g.bh+'px';
        p.style.backgroundPosition=(g.ox-c*pw)+'px '+(g.oy-r*ph)+'px';
        frag.appendChild(p);
        arr.push({el:p,r:r,c:c,i:r*cols+c,pw:pw,ph:ph});
      }
      var layer=document.createElement('div');layer.className='fx-layer';layer.appendChild(frag);
      stage.appendChild(layer);
      return {layer:layer,items:arr};
    }
    function incoming(src){
      var d=document.createElement('div');d.className='slide incoming';
      d.style.backgroundImage='url('+src+')';stage.appendChild(d);return d;
    }
    // 用确定时长收尾（与原站 setTimeout 一致），避免依赖 finished Promise 导致底图残留
    function allDone(anims,ms,done){setTimeout(done,ms)}

    // ---- 8 种过渡效果（还原 html5zoo 参数）----
    var RUN={
      // 左右推拉：新图从右滑入、旧图向左推出，1000ms
      slide:function(src,done){
        var inc=incoming(src),w=W();
        var a1=inc.animate([{transform:'translateX('+w+'px)'},{transform:'translateX(0)'}],{duration:1000,easing:EASE,fill:'both'});
        base.animate([{transform:'translateX(0)'},{transform:'translateX(-'+w+'px)'}],{duration:1000,easing:EASE,fill:'both'});
        allDone([a1],1000,done);
      },
      // 竖向 10 条切片：上/下/交错方向展开，1500ms
      slice:function(src,done){
        var P=pieces(src,10,1),dir=pick(['up','down','updown']),anims=[];
        P.items.forEach(function(it,k){
          var d=(dir==='updown')?(k%2?'up':'down'):dir;
          var from=d==='up'?'inset(100% 0 0 0)':'inset(0 0 100% 0)';
          anims.push(it.el.animate([{clipPath:from},{clipPath:'inset(0 0 0 0)'}],
            {duration:750,delay:75*k,easing:EASE,fill:'both'}));
        });
        allDone(anims,1500,done);
      },
      // 5x5 马赛克方块渐显：topleft / bottomright / top / bottom / random，1500ms
      blocks:function(src,done){
        var P=pieces(src,5,5),eff=pick(['topleft','bottomright','top','bottom','random']),order=P.items.slice(),anims=[];
        if(eff==='bottomright')order.reverse();
        if(eff==='random')order.sort(function(){return Math.random()-0.5});
        order.forEach(function(it,k){
          it.el.style.opacity='0';
          var delay=(eff==='topleft'||eff==='bottomright')?1500*(it.r+it.c)/10:1500*k/25;
          anims.push(it.el.animate([{opacity:0},{opacity:1}],{duration:420,delay:delay,easing:EASE,fill:'both'}));
        });
        allDone(anims,1950,done);
      },
      // 3 条横向百叶窗：从上往下依次展开，2000ms
      blinds:function(src,done){
        var P=pieces(src,1,3),anims=[];
        P.items.forEach(function(it,k){
          anims.push(it.el.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],
            {duration:1100,delay:300*k,easing:EASE,fill:'both'}));
        });
        allDone(anims,1750,done);
      },
      // 5x5 方块打散 + 位移旋转渐显，1500ms
      shuffle:function(src,done){
        var P=pieces(src,5,5),anims=[];
        P.items.slice().sort(function(){return Math.random()-0.5}).forEach(function(it,k){
          var dx=(Math.random()*2-1)*60,dy=(Math.random()*2-1)*60;
          anims.push(it.el.animate([
            {opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate('+(Math.random()*30-15)+'deg) scale(.7)'},
            {opacity:1,transform:'translate(0,0) rotate(0deg) scale(1)'}
          ],{duration:650,delay:700*k/25,easing:EASE,fill:'both'}));
        });
        allDone(anims,1400,done);
      },
      // 5 条 3D 翻转进入，1500ms
      threed:function(src,done){
        var P=pieces(src,5,1),anims=[];
        P.items.forEach(function(it,k){
          it.el.style.transformOrigin=(k%2?'left':'right')+' center';
          anims.push(it.el.animate([
            {opacity:0,transform:'perspective(1000px) rotateY(-85deg) translateX('+(k%2?-40:40)+'px)'},
            {opacity:1,transform:'perspective(1000px) rotateY(0deg) translateX(0)'}
          ],{duration:900,delay:150*k,easing:EASE,fill:'both'}));
        });
        allDone(anims,1550,done);
      },
      // 淡入淡出，1200ms
      fade:function(src,done){
        var inc=incoming(src);inc.style.opacity='0';
        var a=inc.animate([{opacity:0},{opacity:1}],{duration:1200,easing:EASE,fill:'both'});
        base.animate([{opacity:1},{opacity:0}],{duration:1000,easing:EASE});
        allDone([a],1200,done);
      },
      // 新图放大回缩 1.1→1 并淡入，旧图淡出，1000ms
      shrink:function(src,done){
        var inc=incoming(src);inc.style.opacity='0';
        var a=inc.animate([{opacity:0,transform:'scale(1.1)'},{opacity:1,transform:'scale(1)'}],
          {duration:1000,easing:EASE,fill:'both'});
        base.animate([{opacity:1},{opacity:0}],{duration:1000,easing:'ease-in'});
        allDone([a],1000,done);
      }
    };

    function finish(src,next){
      // 先把新图设为底图，再移除所有特效层；避免 fill 动画残留锁定 base
      base.style.backgroundImage='url('+src+')';
      base.getAnimations().forEach(function(a){a.cancel()});
      base.style.transform='none';base.style.opacity='1';
      [].slice.call(stage.querySelectorAll('.fx-layer,.slide.incoming')).forEach(function(e){
        e.getAnimations().forEach(function(a){a.cancel()});
        e.remove();
      });
      idx=next;animating=false;
      dots.forEach(function(d,i){d.classList.toggle('active',i===idx)});
      startProgress();
      if(!paused)loop();
    }
    function go(n){
      var next=(n+BANNERS.length)%BANNERS.length;
      if(animating||next===idx)return;
      animating=true;
      dots.forEach(function(d,i){d.classList.toggle('active',i===next)});
      var eff=pick(EFFECTS);
      try{RUN[eff](BANNERS[next],function(){finish(BANNERS[next],next)})}
      catch(e){finish(BANNERS[next],next)}
    }
    function startProgress(){
      if(!heroTimer)return;
      heroTimer.style.transition='none';heroTimer.style.width='0';
      requestAnimationFrame(function(){
        heroTimer.style.transition='width '+INTERVAL+'ms linear';
        heroTimer.style.width='100%';
      });
    }
    function loop(){clearTimeout(timer);timer=setTimeout(function(){go(idx+1)},INTERVAL)}
    function restart(){clearTimeout(timer)}
    function play(){paused=false;loop()}
    function stop(){paused=true;clearTimeout(timer)}

    document.getElementById('prev').addEventListener('click',function(){restart();go(idx-1)});
    document.getElementById('next').addEventListener('click',function(){restart();go(idx+1)});
    var hero=document.getElementById('home');
    hero.addEventListener('mouseenter',stop);
    hero.addEventListener('mouseleave',play);
    startProgress();play();
  }
