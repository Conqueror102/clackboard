import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type SwitchModel = { group: T.Group; animate: (travel: number, reveal: number) => void; dispose: () => void };

// Visual studies of the mechanisms, not manufacturing CAD. MX housings follow
// their stem/housing families; Model M and Topre use their own constructions.
export function createSwitchModel(id: string): SwitchModel {
  const group = new T.Group();
  const resources: { dispose(): void }[] = [];
  const material = (color: string, metalness = 0, roughness = 0.3) => {
    const mat = new T.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: metalness ? 0.15 : 0.2, clearcoatRoughness: 0.3, envMapIntensity: 0.26 }); resources.push(mat); return mat;
  };
  const silver = material("#bcc4ce", 0.9, 0.22);
  const gold = material("#c5a05b", 0.85, 0.25);
  const dark = material("#26272a", 0.05, 0.28);
  const rubber = material("#363638", 0, 0.82);
  const add = (geometry: T.BufferGeometry, mat: T.Material, parent: T.Group, x=0, y=0, z=0) => {
    resources.push(geometry); const mesh = new T.Mesh(geometry, mat); mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  };
  const box = (w:number,h:number,d:number,mat:T.Material,parent:T.Group,x=0,y=0,z=0,r=0.025) => add(new RoundedBoxGeometry(w,h,d,2,r),mat,parent,x,y,z);
  const cylinder = (top:number,bottom:number,height:number,mat:T.Material,parent:T.Group,x=0,y=0,z=0) => add(new T.CylinderGeometry(top,bottom,height,24),mat,parent,x,y,z);
  const coil = (radius:number,height:number,turns:number,wire:number,mat:T.Material,parent:T.Group,y:number,cone=false) => {
    class Helix extends T.Curve<T.Vector3> {
      constructor(){ super(); }
      getPoint(t:number) { const angle=t*Math.PI*2*turns; const r=cone ? radius*(1-t*0.78) : radius; return new T.Vector3(Math.cos(angle)*r,t*height,Math.sin(angle)*r); }
    }
    return add(new T.TubeGeometry(new Helix(),Math.ceil(turns*18),wire,6,false),mat,parent,0,y,0);
  };
  const stamp = (label:string,w:number,d:number,parent:T.Group,x:number,y:number,z:number,color="#b1b3b2") => {
    const canvas=document.createElement("canvas"); canvas.width=512;canvas.height=128;
    const context=canvas.getContext("2d")!; context.font="500 58px Arial";context.textAlign="center";context.textBaseline="middle";context.fillStyle=color;context.fillText(label,256,64);
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});resources.push(texture,mat);
    const mesh=add(new T.PlaneGeometry(w,d),mat,parent,x,y,z);mesh.rotation.x=-Math.PI/2;
  };
  const moving = new T.Group(); group.add(moving);
  const housing = new T.Group(); group.add(housing);
  let spring:T.Mesh|undefined;
  let restingSpringY=0;
  let hammer:T.Group|undefined;

  if (id === "ibm-model-m") {
    box(1.30,0.16,1.35,dark,group,0,-0.58,0);
    const barrel=new T.CylinderGeometry(0.46,0.49,1.14,32,1,true,0.2,Math.PI*1.45);
    add(barrel,dark,housing,0,0.05,0).rotation.y=0.6;
    const ring=add(new T.TorusGeometry(0.46,0.055,8,32),dark,housing,0,0.64,0);ring.rotation.x=Math.PI/2;
    spring=coil(0.20,1.1,9,0.022,silver,group,-0.42);restingSpringY=-0.42;
    const plunger=material("#d7d3c9",0,0.3);
    cylinder(0.26,0.29,0.24,plunger,moving,0,0.93,0);
    box(0.88,0.15,0.88,plunger,moving,0,1.1,0,0.05);
    cylinder(0.12,0.12,0.18,dark,moving,0,1.22,0);
    hammer=new T.Group();hammer.position.set(0,-0.43,0.15);group.add(hammer);
    box(0.58,0.12,0.53,dark,hammer,0,0,0.08);
    box(1.15,0.025,1.15,material("#548071",0.1),group,0,-0.7,0);
    stamp("MODEL M",0.75,0.14,group,0,-0.682,0.42,"#dfdbc9");
  } else if (id === "typewriter") {
    const steel=material("#585b5c",0.9,0.25);
    box(1.4,0.12,1.30,steel,group,0,-0.55,0);
    box(0.1,0.85,0.95,steel,housing,-0.55,-0.08,0);
    box(0.1,0.85,0.95,steel,housing,0.55,-0.08,0);
    cylinder(0.075,0.075,1.2,silver,moving,0,0.18,0);
    spring=coil(0.20,0.8,7,0.024,gold,group,-0.4);restingSpringY=-0.4;
    cylinder(0.62,0.58,0.16,silver,moving,0,0.95,0);
    cylinder(0.53,0.53,0.08,material("#ded5bd",0,0.34),moving,0,1.07,0);
    stamp("Aa",0.66,0.4,moving,0,1.116,0,"#282621");
    hammer=new T.Group();hammer.position.set(0,-0.31,-0.42);group.add(hammer);
    box(0.13,0.12,1.32,steel,hammer,0,0,-0.40);
    box(0.45,0.24,0.15,silver,hammer,0,0.1,-1.0);
    const axle=cylinder(0.1,0.1,1.24,gold,housing,0,-0.24,-0.35);axle.rotation.z=Math.PI/2;
  } else if (id === "topre-purple-hybrid-pbt") {
    box(1.45,0.11,1.4,material("#334f48",0.1),group,0,-0.60,0);
    const domeProfile=[new T.Vector2(0.65,-0.50),new T.Vector2(0.66,-0.40),new T.Vector2(0.52,-0.32),new T.Vector2(0.41,-0.05),new T.Vector2(0.28,0.19),new T.Vector2(0.20,0.23)];
    const dome=add(new T.LatheGeometry(domeProfile,36,0.15,Math.PI*1.48),rubber,housing);dome.rotation.y=0.45;
    spring=coil(0.46,0.55,5.5,0.017,silver,group,-0.49,true);restingSpringY=-0.49;
    const slider=material("#302e36",0,0.28);
    cylinder(0.31,0.31,0.45,slider,moving,0,0.49,0);
    box(0.75,0.27,0.72,slider,moving,0,0.81,0,0.06);
    box(0.23,0.18,0.48,material("#b2a0c8",0,0.36),moving,0,1.02,0);
    box(0.44,0.045,0.70,dark,housing,-0.5,0.2,0);
    box(0.44,0.045,0.70,dark,housing,0.5,0.2,0);
    stamp("TOPRE",0.73,0.13,group,0,-0.535,0.53,"#b2c7c1");
  } else {
    const style=id==="holy-panda" ? {stem:"#e06b38",body:"#b6ad93",top:"#d5cbb3",brand:"INVYR",clear:false}
      : id==="eg-oreo" ? {stem:"#e1e1db",body:"#353130",top:"#70665e",brand:"EVERGLIDE",clear:true}
      : id==="nk-cream" ? {stem:"#d8c18e",body:"#b7a078",top:"#d8c9ab",brand:"KAILH",clear:false}
      : {stem:id==="cherrymx-red-abs"?"#df3548":"#3280db",body:"#222529",top:"#50565a",brand:"CHERRY",clear:true};
    const body=material(style.body,0,0.46);
    const top=material(style.top,0,0.35);
    const seam=material(new T.Color(style.body).multiplyScalar(0.57).getStyle(),0,0.55);
    if(style.clear){ top.transparent=true;top.opacity=0.66;top.depthWrite=false;top.side=T.DoubleSide; }
    const stem=material(style.stem,0,0.27);
    box(1.42,0.28,1.42,body,group,0,-0.48,0,0.045);
    box(1.57,0.10,1.13,body,group,0,-0.29,0,0.02);
    box(1.43,0.028,1.43,seam,group,0,-0.335,0,0.025);
    [-1,1].forEach(side => {
      // Recessed side channels and raised latch ribs define the injection-molded shell.
      box(0.015,0.20,0.34,seam,housing,side*0.658,0.015,0,0.006);
      [-0.25,0.25].forEach(z => box(0.035,0.23,0.06,top,housing,side*0.671,0.04,z,0.008));
    });
    // The recess and shoulder around the cross are molded parts of the housing.
    box(1.30,0.44,0.16,top,housing,0,0.0,-0.56);
    box(1.30,0.44,0.16,top,housing,0,0.0,0.56);
    box(0.16,0.44,0.96,top,housing,-0.57,0.0,0);
    box(0.16,0.44,0.96,top,housing,0.57,0.0,0);
    box(1.10,0.26,0.15,top,housing,0,0.34,-0.44);
    box(1.10,0.26,0.15,top,housing,0,0.34,0.44);
    box(0.18,0.26,0.72,top,housing,-0.46,0.34,0);
    box(0.18,0.26,0.72,top,housing,0.46,0.34,0);
    [-1,1].forEach(side=>{
      box(0.21,0.48,0.48,body,group,side*0.68,-0.05,0,0.012);
      box(0.25,0.10,0.37,top,housing,side*0.67,0.24,0,0.01);
      cylinder(0.065,0.065,0.23,body,group,side*0.49,-0.71,0.37);
    });
    // Recessed spring seat, working plunger, contact leaves and PCB pins.
    box(1.02,0.035,1.02,dark,group,0,-0.322,0,0.035);
    cylinder(0.14,0.18,0.28,dark,group,0,-0.16,0);
    spring=coil(0.25,0.63,6,0.023,id==="eg-oreo"?gold:silver,group,-0.33);restingSpringY=-0.33;
    box(0.60,0.37,0.58,stem,moving,0,0.29,0,0.018);
    box(0.20,0.38,0.64,stem,moving,0,0.64,0,0.012);
    box(0.64,0.38,0.20,stem,moving,0,0.64,0,0.012);
    if(id==="cherrymx-blue-abs") box(0.65,0.13,0.65,material("#d9e3ec"),moving,0,0.12,0,0.015);
    const contacts=new T.Group();contacts.position.set(0,-0.15,-0.35);group.add(contacts);
    box(0.44,0.55,0.028,gold,contacts,-0.16,0.05,0,0.005);
    const leaf=box(0.27,0.48,0.025,gold,contacts,0.17,0.01,0.12,0.005);leaf.rotation.x=-0.20;
    cylinder(0.09,0.09,0.30,body,group,0,-0.73,0);
    box(0.045,0.37,0.12,gold,group,-0.35,-0.78,-0.27,0.005);
    box(0.045,0.37,0.12,gold,group,0.30,-0.78,-0.42,0.005);
    stamp(style.brand,0.83,0.15,housing,0,0.475,-0.43,style.clear?"#d0d6d9":"#49391d");
    // Molded screw recesses, seam and LED aperture distinguish the lower case.
    [-0.51,0.51].forEach(x => {
      const recess = cylinder(0.055,0.055,0.012,dark,group,x,-0.333,0.46);
      recess.rotation.y = Math.PI / 4;
      box(0.13,0.025,0.20,gold,group,x,-0.30,-0.38,0.005);
    });
    box(0.33,0.09,0.06,dark,group,0,-0.37,0.726,0.01);
    [-0.36,0.36].forEach(x=>box(0.045,0.16,0.018,dark,group,x,-0.48,0.726,0.003));
  }
  group.rotation.y=-0.45;
  return {
    group,
    animate(travel,reveal){
      moving.position.y=-travel*0.27;
      housing.position.y=reveal*0.23;
      if(spring){spring.scale.y=1-travel*0.24;spring.position.y=restingSpringY; if(id==="ibm-model-m")spring.rotation.z=travel*0.20;}
      if(hammer)hammer.rotation.x=travel*(id==="typewriter"?-0.3:0.2);
    },
    dispose(){resources.forEach(r=>r.dispose());},
  };
}
