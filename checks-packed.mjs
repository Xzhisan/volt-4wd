// Capture the real static WebGL uploads and read them back through the
// declared attribute offsets. The reference format is the earlier 36-byte
// mesh with signed byte normals, byte paint and float texture attributes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('src/'+name+'.js',import.meta.url),'utf8');
const lib=['math','geometry','gl','decor','paint','cars','routes','scenery','islands','byways','shows','world','race','scene'].map(read).join('\n');
function verify(){
 const floats=Math.fround,layout=[];
 let vertices,indices;
 const gl={
   ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,BYTE:3,UNSIGNED_BYTE:4,SHORT:5,FLOAT:6,UNSIGNED_SHORT:7,UNSIGNED_INT:8,
   createVertexArray(){},createBuffer(){},bindVertexArray(){},bindBuffer(){},enableVertexAttribArray(){},
   deleteBuffer(){},deleteVertexArray(){},
   vertexAttribPointer(i,n,type,normalized,stride,offset){layout[i]={n,type,normalized,stride,offset}},
   bufferData(target,data){if(target===1)vertices=data;else indices=data}
 };
 let baseline=0,packed=0,count=0;
 const gpu={buffer(m,dynamic=false,compact=false){
   const b=new GPUBuffer(gl,m,dynamic,compact);
   if(!b.n)return b;
   const v=m.v,bytes=vertices.byteLength;
   assert.equal(bytes,m.count*b.stride);
   assert.equal(indices.length,m.i.length);
   for(let j=0;j<m.i.length;j++)if(indices[j]!==m.i[j])assert.fail('damaged triangle indices');
   baseline+=m.count*(b.compact?36:52)+indices.byteLength;
   packed+=bytes+indices.byteLength;
   count+=m.count;
   // Match the vertex shader's three-component inputs, ignoring padding.
   for(let k=0;k<6;k++){
     const {type,offset,normalized,n,stride}=layout[k];
     assert.equal(stride,b.stride);
     const Type=type===gl.SHORT?Int16Array:type===gl.BYTE?Int8Array:type===gl.UNSIGNED_BYTE?Uint8Array:Float32Array;
     const view=new Type(vertices.buffer,vertices.byteOffset,bytes/Type.BYTES_PER_ELEMENT);
     const step=stride/Type.BYTES_PER_ELEMENT,start=offset/Type.BYTES_PER_ELEMENT;
     const channels=[3,3,3,2,1,1][k];
     assert(n>=channels&&Number.isInteger(step)&&Number.isInteger(start));
     const scale=normalized?(type===gl.BYTE?127:255):0;
     assert.equal(scale,b.compact&&k===1?127:b.compact&&k===2?255:0);
     for(let i=[0,3,6,9,11,12][k],t=start;i<v.length;i+=13,t+=step){
       for(let j=0;j<channels;j++){
         const value=v[i+j],expected=scale?round(value*scale):floats(value);
         if(view[t+j]!==expected)assert.fail('Attribute '+k+' read '+view[t+j]+' expected '+expected)
       }
     }
   }
   return b
 }};
 // Deliberately include fractional values and both sides of signed limits.
 for(const [uv,code,colour,width] of [[-32768,-128,1,24],[32767,127,1,24],[32768,.5,1,32],[-32769,127,1,28],[1,-129,1,28],[.05,0,1,28],[0,128,1,28],[1,-1,1.1,52]]){
   const m=new Mesh();m.tri(O,X,Z,0x111111,M.beacon,code,null,[[0,0],[uv,1],[1,1]]);m.v[6]=colour;
   assert.equal(gpu.buffer(m,false,true).stride,width)
 }
 baseline=packed=count=0;
 for(const id of Array.from({length:18},(_,k)=>k)){
   const a=baseline,b=packed,n=count;
   const w=new World(gpu,getRoute(id%9,id>=9));
   const source=baseline-a,dest=packed-b;
   assert(dest<source);
   console.log(id,count-n,source,dest,((1-dest/source)*100).toFixed(2)+'%');
   w.free()
 }
 console.log('World vertices checked',count,'reference bytes',baseline,'packed bytes',packed);
 console.log('All static attribute values and indices match')
}
new Function('assert',lib+'\n('+verify.toString()+')()')(assert);
