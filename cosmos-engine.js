/* RAZAN Cosmos: procedural GPU prototype, progressive enhancement. */
(() => {
 const host=document.querySelector('.emblem-wrap'); if(!host)return;
 const canvas=document.createElement('canvas'); canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false}); if(!gl)return;
 const vert='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 const frag=`precision mediump float;
 uniform vec2 res; uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
 void main(){vec2 p=(gl_FragCoord.xy-.5*res)/res.y;float r=length(p),a=atan(p.y,p.x);float t=time*.08;
 vec2 warped=p+vec2(-p.y,p.x)*(.035/(r*r+.045));
 vec2 q=warped*5.+vec2(fb(warped*4.+t),fb(warped*4.-t));
 float cloud=pow(fb(q*2.),2.6);
 float dust=fb(q*3.4+vec2(t*.3,-t*.2));
 float strands=pow(max(0.,1.-abs(sin(a*3.+r*24.+fb(q)*5.))),9.)*exp(-r*4.);
 vec3 col=vec3(.52,.27,.11)*cloud+vec3(.91,.61,.31)*cloud*dust*.65;
 col+=strands*vec3(.8,.42,.15)*.22;
 float stars=step(.997,hash(floor(p*240.)));col+=stars*vec3(.9,.76,.5)*.6;
 vec2 d=vec2(p.x+.35*p.y,p.y*2.6);float dr=length(d);float ring=exp(-pow(abs(dr-.23)*22.,2.));float fil=.35+.65*fb(vec2(atan(d.y,d.x)*5.-time*.5,dr*90.));
 col+=ring*fil*vec3(1.,.56,.19)*1.8;
 float halo=exp(-abs(r-.125)*90.);col+=halo*vec3(1.,.68,.32)*.8;
 col*=smoothstep(.105,.13,r);
 // Living energy: luminous core and continuous orbital streams.
 float pulse=.82+.18*sin(time*.9);
 float core=exp(-r*r*180.)*pulse;
 float plasma=fb(p*38.+vec2(time*.17,-time*.12));
 col+=core*vec3(1.,.67,.22)*(.55+plasma*1.5);
 float orbitRadius=.32+.075*sin(a*2.-time*.45);
 float stream=exp(-abs(r-orbitRadius)*85.);
 float current=pow(.5+.5*sin(a*7.-time*1.4+fb(p*12.)*3.),3.);
 col+=stream*current*vec3(1.,.57,.18)*.85;
 float fade=1.-smoothstep(.34,.62,r);gl_FragColor=vec4(col,fade);}
 `;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}return s;}
 const vs=shader(gl.VERTEX_SHADER,vert),fs=shader(gl.FRAGMENT_SHADER,frag);if(!vs||!fs)return;
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const res=gl.getUniformLocation(program,'res'),time=gl.getUniformLocation(program,'time');canvas.className='cosmos-gpu';host.prepend(canvas);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let raf=0,visible=true,lost=false;
 function draw(t){raf=0;if(lost||document.hidden||!visible)return;const size=Math.min(640,Math.max(1,Math.round(host.clientWidth*Math.min(devicePixelRatio,1.5))));if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size;gl.viewport(0,0,size,size);}gl.uniform2f(res,size,size);gl.uniform1f(time,reduced.matches?0:t*.001);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!reduced.matches)raf=requestAnimationFrame(draw);}
 function start(){if(!raf&&!lost&&!document.hidden&&visible)raf=requestAnimationFrame(draw);}
 if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;start();}).observe(host);
 document.addEventListener('visibilitychange',start);window.addEventListener('resize',start,{passive:true});reduced.addEventListener?.('change',start);canvas.addEventListener('webglcontextlost',()=>{lost=true;canvas.remove();});start();
})();
