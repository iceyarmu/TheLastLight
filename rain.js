import * as T from 'three'
import {box,group,bake} from './art.js'

export function rainyStreet(scene,renderer){
  const kerbs=group(scene)
  for(const z of [5.91,17.04]){
    box(kerbs,0x575260,0,-.16,z,96,.078,.08)
    box(kerbs,0xaaa284,0,-.117,z+.13,96,.007,.057)
  }
  for(let x=-45;x<45;x+=3.5) box(kerbs,0x94827a,x,-.114,11.4,1.79,.01,.08)
  for(let x=-8;x<12;x+=1.18) box(kerbs,0x484a51,x,-.119,5,.012,.004,2)
  bake(kerbs)

  const time={value:0}
  const target=new T.WebGLRenderTarget(1024,600,{type:T.UnsignedByteType})
  const mirror=new T.PerspectiveCamera()
  const reflectedView={value:new T.Matrix4()}
  const reflected={value:1}
  const floor = new T.Mesh(new T.PlaneGeometry(130,75),new T.ShaderMaterial({
    uniforms:{time,reflectedView,reflected,road:{value:target.texture}},
    vertexShader:`
      uniform mat4 reflectedView;
      varying vec4 reflection;
      varying vec3 point;
      void main(){
        vec4 world = modelMatrix * vec4(position,1.);
        point = world.xyz;
        reflection=reflectedView*world;
        gl_Position = projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform float time;
      uniform float reflected;
      uniform sampler2D road;
      varying vec4 reflection;
      varying vec3 point;
      float rand(vec2 p) {
        vec3 v = fract(vec3(p.xyx)*.1031);
        v += dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float noise(vec2 p) {
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(rand(i),rand(i+vec2(1.,0.)),f.x),mix(rand(i+vec2(0.,1.)),rand(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=point.xz;
        vec2 uv=reflection.xy/reflection.w*.5+.5;
        float grain=rand(floor(p*171.));
        float wind=noise(p*vec2(13.,45.)+vec2(time*.6,time*.8));
        float pools=smoothstep(.26,.65,noise(p*vec2(1.1,1.6))*.75+.25*grain);
        vec2 cell=p*2.;
        float age=fract(time*1.7+rand(floor(cell)));
        float ripple=distance(fract(cell),vec2(.5))-.44*age;
        float ring=(1.-smoothstep(.006,.039,abs(ripple)))*(1.-age);
        float amount=.004+.021*pools;
        uv.y+=(wind-.5+ring+grain*.19)*amount*2.8;
        uv.x+=(grain-.5)*amount*.34;
        vec3 wet=vec3(.019,.033,.064);
        if(reflected>.5){
          vec3 r=texture2D(road,uv).rgb;
          r+=texture2D(road,uv+vec2(0.,amount)).rgb;
          r+=texture2D(road,uv-vec2(0.,amount)).rgb;
          wet+=r*(.093+.107*(1.-pools));
        }else{
          wet+=vec3(.018,.042,.065)*noise(p*.4);
        }
        if(point.z<6. || point.z>17.) wet=wet*.56+vec3(.054,.048,.049);
        wet+=(.02*grain+.004*wind+.047*ring)*vec3(.6,.75,1.);
        gl_FragColor=vec4(wet,1.);
        #include <colorspace_fragment>
      }`
  }))
  floor.rotation.x=-Math.PI/2
  floor.position.y=-.12
  scene.add(floor)
  const verts=[]
  for(let i=0;i<5800;i++){
    const x=Math.random()*41-23
    const z=Math.random()*13+4.68
    const y=Math.random()*12
    const l=.048+Math.random()*.21
    verts.push(x,y,z,0,x+.17*l,y,z,l)
  }
  const geometry=new T.BufferGeometry()
  const data=new T.InterleavedBuffer(new Float32Array(verts),4)
  geometry.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0))
  geometry.setAttribute('tip',new T.InterleavedBufferAttribute(data,1,3))
  const drops=new T.LineSegments(geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`
      uniform float time;
      attribute float tip;
      varying float fade;
      void main(){
        vec3 p=position;
        float cycle=mod(6.8*time,12.);
        p.y = mod(p.y-cycle,12.) + tip;
        p.x+=.17*(p.y-position.y);
        vec4 pos=modelViewMatrix*vec4(p,1.);
        fade=.24*smoothstep(.5,3.,-pos.z)*(1.-smoothstep(8.,21.,-pos.z));
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying float fade;
      void main(){gl_FragColor=vec4(.69,.83,1.,fade);}
    `
  }))
  scene.add(drops)

  // The title camera holds still, so the road only needs one reflected render.
  function capture(cam) {
    reflected.value=1
    mirror.copy(cam)
    mirror.position.y=-.24-cam.position.y
    const forward=cam.getWorldDirection(new T.Vector3())
    forward.y*=-1
    mirror.lookAt(forward.add(mirror.position))
    mirror.updateMatrixWorld()
    reflectedView.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    floor.visible=drops.visible=kerbs.visible=false
    renderer.setRenderTarget(target)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
    floor.visible=drops.visible=kerbs.visible=true
  }
  return {capture, time,reflected,drops}
}
