import * as T from 'three';
export function model(kind:number,skin:T.Material){
 const g=new T.Group(),steel=new T.MeshStandardMaterial({color:0xbfc9c6,metalness:.92,roughness:.22}),white=new T.MeshStandardMaterial({color:0xf3f1df,roughness:.95});
 const add=(geo:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};
 const shaft=()=>add(new T.CylinderGeometry(.035,.045,.65,16),steel,0,.36,.12);
 if(kind===0||kind===4||kind===9){add(new T.BoxGeometry(kind===9?.25:.65,kind===9?.25:.4,.07,12,12),white);for(let i=0;i<8;i++)add(new T.BoxGeometry(.6,.006,.004),white,0,-.17+i*.045,.04)}
 if(kind===1)for(const sign of [-1,1]){const m=add(new T.CapsuleGeometry(.10,.3,8,16),skin,sign*.19,.08,.13);m.rotation.z=sign*.45;add(new T.SphereGeometry(.065,16,12),new T.MeshPhysicalMaterial({color:0xf2d0be,roughness:.3}),sign*.19,.19,.215).scale.set(1,1.5,.15)}
 if(kind===2){add(new T.TorusGeometry(.09,.014,12,32),steel);shaft()}
 if(kind===3)for(const sign of [-1,1]){const m=add(new T.BoxGeometry(.025,.65,.035),steel,sign*.06,.27,.12);m.rotation.z=sign*-.15}
 if(kind===5)add(new T.PlaneGeometry(.9,.42,36,18),white);
 if(kind===6){add(new T.BoxGeometry(.24,.26,.025),steel,0,.08,.02);add(new T.CapsuleGeometry(.085,.43,6,12),new T.MeshStandardMaterial({color:0xd7dfd5}),0,.46,.08)}
 if(kind===7){const glass=new T.MeshPhysicalMaterial({color:0xd9ede8,transparent:true,opacity:.35,roughness:.08,side:T.DoubleSide,depthWrite:false});add(new T.CylinderGeometry(.10,.16,.3,24,1,true),glass,0,.05,.08).rotation.x=Math.PI/2;add(new T.CapsuleGeometry(.105,.5,8,16),white,0,.4,.15)}
 if(kind===8){shaft();add(new T.ConeGeometry(.018,.25,12),steel,0,-.08,.12).rotation.z=Math.PI}
 return g;
}
