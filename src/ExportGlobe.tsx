import { useEffect, useRef, useState } from 'react';
import createGlobe from 'cobe';

function RouteMap({zh}:{zh:boolean}) {
  return <svg className="export-route-map" viewBox="0 0 640 420" role="img" aria-label={zh?'全球出口航线图：中国至欧洲、北美和东南亚':'Export map: China to Europe, North America and Southeast Asia'}>
    <g className="map-graticule" fill="none">{[90,150,210,270,330].map(y=><path key={y} d={`M35 ${y}H605`}/>)}{[100,210,320,430,540].map(x=><path key={x} d={`M${x} 55V365`}/>)}</g>
    <g className="map-land"><path d="m65 123 37-42 52-14 50 22 12 30-35 21-8 31-35 15-21-17-10-28-34 3Zm93 66 36 14 16 40-15 59-25 41-15-43 5-38-19-35Zm134-68 25-33 58-5 29 18 47-9 40 12 54 34 21 30-38 15-37-10-23 24-26-17-24 20-20-23-29-5-27-22-33 2Zm24 50 39 1 32 36-10 46-31 39-23-28-17-47Zm122 25 24 10 16 31-12 16-18-17Zm58 80 47-19 34 20-7 37-46 6-28-19ZM232 70l18-24 37 5-8 37-31 9Z"/></g>
    <g className="map-routes" fill="none"><path d="M473 159Q410 53 337 132"/><path d="M473 159Q300 6 132 137"/><path d="M473 159Q505 203 464 234"/></g>
    <g className="map-markers">{[[473,159],[337,132],[132,137],[464,234]].map(([cx,cy])=><circle key={cx} cx={cx} cy={cy} r="6"/>)}</g>
    <g className="map-labels"><text x="486" y="150">{zh?'中国':'China'}</text><text x="307" y="119">{zh?'欧洲':'Europe'}</text><text x="67" y="123">{zh?'北美洲':'North America'}</text><text x="423" y="260">{zh?'东南亚':'Southeast Asia'}</text></g>
  </svg>;
}

export default function ExportGlobe({zh}:{zh:boolean}) {
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const globeRef=useRef<ReturnType<typeof createGlobe>|null>(null);
  const phi=useRef(4.65);
  const dragging=useRef<number|null>(null);
  const [mode,setMode]=useState<'loading'|'webgl'|'fallback'>('loading');
  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas)return;
    let disposed=false;
    let observer:ResizeObserver|undefined;
    let timer:ReturnType<typeof setTimeout>|undefined;
    const fail=()=>{if(!disposed){globeRef.current?.destroy();globeRef.current=null;setMode('fallback')}};
    const lost=(event:Event)=>{event.preventDefault();fail()};
    canvas.addEventListener('webglcontextlost',lost);
    try {
      // COBE v2 may return a no-op renderer instead of throwing on context failure.
      const attributes={alpha:true,antialias:true,preserveDrawingBuffer:true};
      const gl=(canvas.getContext('webgl2',attributes)||canvas.getContext('webgl',attributes)) as WebGLRenderingContext|WebGL2RenderingContext|null;
      if(!gl)throw new Error('WebGL unavailable');
      const color=(token:string):[number,number,number]=>{
        const values=getComputedStyle(document.documentElement).getPropertyValue(token).trim().split(',').map(Number);
        if(values.length!==3||values.some(v=>!Number.isFinite(v)))throw new Error('Invalid globe color');
        return values as [number,number,number];
      };
      const size=Math.max(1,Math.round(canvas.getBoundingClientRect().width));
      const dpr=Math.min(window.devicePixelRatio||1,2);
      globeRef.current=createGlobe(canvas,{
        devicePixelRatio:dpr,width:size,height:size,phi:phi.current,theta:.22,
        dark:0,diffuse:1.2,shading:.25,scale:.88,mapSamples:20000,mapBrightness:7,
        baseColor:color('--globe-base'),mapColor:color('--globe-map'),
        markerColor:color('--globe-signal'),glowColor:color('--globe-glow'),
        context:attributes,markerElevation:.025,
        markers:[{location:[31.23,121.47],size:.065},{location:[51,10],size:.05},{location:[40,-95],size:.05},{location:[4,106],size:.05}],
        arcs:[{from:[31.23,121.47],to:[51,10]},{from:[31.23,121.47],to:[40,-95]},{from:[31.23,121.47],to:[4,106]}],
        arcColor:color('--globe-signal'),arcWidth:1,arcHeight:.25
      });
      observer=new ResizeObserver(()=>{
        const width=Math.round(canvas.getBoundingClientRect().width);
        if(width>0)globeRef.current?.update({width,height:width});
      });
      observer.observe(canvas);
      // Keep the SVG visible until a real, non-transparent WebGL frame exists.
      timer=setTimeout(()=>{
        if(disposed)return;
        try{
          globeRef.current?.update({phi:phi.current});
          if(gl.isContextLost()||!gl.drawingBufferWidth)throw new Error('Lost context');
          const pixels=new Uint8Array(4*16*16);
          gl.readPixels(Math.floor(gl.drawingBufferWidth/2)-8,Math.floor(gl.drawingBufferHeight/2)-8,16,16,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          if(!pixels.some((value,index)=>index%4===3&&value>0))throw new Error('Empty frame');
          setMode('webgl');
        }catch{fail()}
      },1200);
    }catch{fail()}
    return()=>{disposed=true;if(timer)clearTimeout(timer);observer?.disconnect();canvas.removeEventListener('webglcontextlost',lost);globeRef.current?.destroy();globeRef.current=null};
  },[]);
  const rotate=(delta:number)=>{phi.current+=delta;globeRef.current?.update({phi:phi.current})};
  return <div className="globe-wrap" data-renderer={mode}>
    {mode!=='webgl'&&<RouteMap zh={zh}/>}
    <canvas ref={canvasRef} className={mode==='webgl'?'globe-canvas ready':'globe-canvas'}
      tabIndex={mode==='webgl'?0:-1} role="img" aria-hidden={mode!=='webgl'}
      aria-label={zh?'互动出口地球，拖动或使用左右方向键旋转':'Interactive export globe. Drag or use left and right arrow keys to rotate.'}
      onPointerDown={e=>{dragging.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(dragging.current!==null){rotate((e.clientX-dragging.current)*.008);dragging.current=e.clientX}}}
      onPointerUp={()=>{dragging.current=null}} onPointerCancel={()=>{dragging.current=null}} onLostPointerCapture={()=>{dragging.current=null}}
      onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.2:.2)}}}/>
    <span className="globe-origin">{mode==='webgl'?(zh?'中国出发 / 拖动旋转':'From China / Drag to rotate'):(zh?'中国出发 / 全球出口航线':'From China / Global export routes')}</span>
  </div>;
}

