// 피그마 메인 페이지(138) 배너에 적용된 "Liquid flow" 셰이더
// setup, render는 피그마에서 내보낸 코드를 그대로 옮긴 것이라 직접 고치지 않음
export function setup(device, frame) {
    var s = frame.state;
    s.shaderModule = device.createShaderModule({
        code: `
diagnostic(off,derivative_uniformity);
struct Uniforms {
  stroke: vec4f,
  brush: vec4f,
  dynamics: vec4f,
  ramp: vec4f,
  metric: vec4f,
  colors: array<vec4f,8>,
  stops: array<vec4f,2>,
  background: vec4f,
};
@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var lin: sampler;
@group(0) @binding(2) var field: texture_2d<f32>;
@group(0) @binding(3) var aux: texture_2d<f32>;

struct VsIn { @location(0) pos: vec2f, @location(1) uv: vec2f };
struct VsOut { @builtin(position) position: vec4f, @location(0) uv: vec2f };
@vertex fn vs_main(input: VsIn) -> VsOut {
  var out: VsOut;
  out.position = vec4f(input.pos, 0.0, 1.0);
  out.uv = input.uv;
  return out;
}

fn readF(p: vec2i) -> vec4f {
  return textureLoad(field, clamp(p, vec2i(0), vec2i(255)), 0);
}
fn readA(p: vec2i) -> vec4f {
  return textureLoad(aux, clamp(p, vec2i(0), vec2i(255)), 0);
}
fn footprint(uv: vec2f, metric: vec2f) -> f32 {
  let line = (u.stroke.zw - u.stroke.xy) * metric;
  let rel = (uv - u.stroke.xy) * metric;
  let h = clamp(dot(rel,line) / max(dot(line,line), 1e-10), 0.0, 1.0);
  let d = rel - line*h;
  return dot(d,d);
}

fn linearRgb(c: vec3f) -> vec3f {
  return select(pow((c+0.055)/1.055, vec3f(2.4)), c/12.92, c<=vec3f(0.04045));
}
fn encoded(c: vec3f) -> vec3f {
  let v = max(c,vec3f(0));
  return select(1.055*pow(v,vec3f(1.0/2.4))-0.055,12.92*v,v<=vec3f(0.0031308));
}
fn lab(c: vec3f) -> vec3f {
  let v = pow(vec3f(dot(c,vec3f(.412222,.536333,.051446)),
                    dot(c,vec3f(.211904,.680700,.107397)),
                    dot(c,vec3f(.088302,.281719,.629979))),vec3f(1.0/3.0));
  return vec3f(dot(v,vec3f(.210454,.793618,-.004072)),
               dot(v,vec3f(1.977998,-2.428592,.450594)),
               dot(v,vec3f(.025904,.782772,-.808676)));
}
fn unlab(c: vec3f) -> vec3f {
  let v = c.xxx + vec3f(.396338*c.y+.215804*c.z,
                         -.105561*c.y-.063854*c.z,
                         -.089484*c.y-1.291486*c.z);
  let k = v*v*v;
  return vec3f(dot(k,vec3f(4.076742,-3.307712,.230970)),
               dot(k,vec3f(-1.268438,2.609757,-.341319)),
               dot(k,vec3f(-.004196,-.703419,1.707615)));
}
fn spectrum(q: f32) -> vec4f {
  var a = u.colors[0];
  var lo = u.stops[0].x;
  if (q < lo) { return a; }
  for (var j=1u; j<8u; j++) {
    if (j >= u32(u.ramp.x)) { break; }
    let hi = u.stops[j/4u][j%4u];
    let b = u.colors[j];
    if (q < hi) {
      let t = clamp((q-lo)/max(hi-lo,1e-8),0.0,1.0);
      let rgb = encoded(unlab(mix(lab(linearRgb(a.rgb)),lab(linearRgb(b.rgb)),t)));
      return vec4f(clamp(rgb,vec3f(0),vec3f(1)),mix(a.a,b.a,t));
    }
    a = b;
    lo = hi;
  }
  return a;
}

@fragment fn kick(i: VsOut) -> @location(0) vec4f {
  var v = readF(vec2i(i.position.xy)).xy;
  if (u.brush.w > 0.5) {
    let weight = exp(-2.5*footprint(i.uv,u.metric.xy/u.brush.z))*u.brush.w;
    v += u.brush.xy*weight;
  }
  return vec4f(v * min(1.0, 480.0/max(length(v),0.001)),0,0);
}
@fragment fn paint(i: VsOut) -> @location(0) vec4f {
  let weight = exp(-2.5*footprint(i.uv,u.metric.xy/u.brush.z))*u.brush.w;
  let dye = mix(readF(vec2i(i.position.xy)).xy,vec2f(1.0),weight);
  return vec4f(dye,0,0);
}
@fragment fn spin(i: VsOut) -> @location(0) vec4f {
  let p = vec2i(i.position.xy);
  let l = readF(p-vec2i(1,0)).xy;
  let r = readF(p+vec2i(1,0)).xy;
  let t = readF(p-vec2i(0,1)).xy;
  let b = readF(p+vec2i(0,1)).xy;
  return vec4f(0.5*(r.y-l.y-b.x+t.x),0,0,0);
}
@fragment fn confine(i: VsOut) -> @location(0) vec4f {
  let p = vec2i(i.position.xy);
  let top = vec3f(readA(p+vec2i(-1,-1)).x, readA(p+vec2i(0,-1)).x, readA(p+vec2i(1,-1)).x);
  let mid = vec3f(readA(p+vec2i(-1,0)).x, readA(p).x, readA(p+vec2i(1,0)).x);
  let bot = vec3f(readA(p+vec2i(-1,1)).x, readA(p+vec2i(0,1)).x, readA(p+vec2i(1,1)).x);
  let a = abs(top);
  let b = abs(mid);
  let c = abs(bot);
  let weights = vec3f(1.0,2.0,1.0);

  // Average across neighboring rows and columns before taking the curl gradient.
  let g = 0.25 * vec2f(
    dot(vec3f(a.z-a.x,b.z-b.x,c.z-c.x),weights),
    dot(c-a,weights)
  );
  let curl = dot(top+2.0*mid+bot,weights)/16.0;
  let direction = vec2f(g.y,-g.x)*inverseSqrt(dot(g,g)+0.25);
  let delta = direction*curl*u.dynamics.x*u.dynamics.y;
  let limit = min(12.0,480.0*u.dynamics.x);
  let v = readF(p).xy + delta*min(1.0,limit/max(length(delta),0.001));
  return vec4f(v*min(1.0,480.0/max(length(v),0.001)),0,0);
}
@fragment fn divergence(i: VsOut) -> @location(0) vec4f {
  let p = vec2i(i.position.xy);
  let v = readF(p).xy;
  let l = select(readF(p-vec2i(1,0)).x,-v.x,p.x==0);
  let r = select(readF(p+vec2i(1,0)).x,-v.x,p.x==255);
  let t = select(readF(p-vec2i(0,1)).y,-v.y,p.y==0);
  let b = select(readF(p+vec2i(0,1)).y,-v.y,p.y==255);
  return vec4f(0.5*(r-l+b-t),0,0,0);
}
@fragment fn jacobi(i: VsOut) -> @location(0) vec4f {
  let p = vec2i(i.position.xy);
  let sum = readF(p-vec2i(1,0)).x+readF(p+vec2i(1,0)).x+
            readF(p-vec2i(0,1)).x+readF(p+vec2i(0,1)).x;
  return vec4f((sum-readA(p).x)*0.25,0.0,0.0,0.0);
}
@fragment fn projectFlow(i: VsOut) -> @location(0) vec4f {
  let p = vec2i(i.position.xy);
  let g = vec2f(readA(p+vec2i(1,0)).x-readA(p-vec2i(1,0)).x,
                readA(p+vec2i(0,1)).x-readA(p-vec2i(0,1)).x);
  return vec4f(readF(p).xy-0.5*g,0,0);
}
@fragment fn advectFlow(i: VsOut) -> @location(0) vec4f {
  let back = i.uv-readF(vec2i(i.position.xy)).xy*(u.dynamics.x/256.0);
  return textureSampleLevel(field,lin,back,0)*u.dynamics.z;
}
@fragment fn advectInk(i: VsOut) -> @location(0) vec4f {
  let back = i.uv-readA(vec2i(i.position.xy)).xy*(u.dynamics.x/256.0);
  if (any(back < vec2f(0.0)) || any(back > vec2f(1.0))) {
    return vec4f(0.0);
  }
  let prev = textureSampleLevel(field,lin,back,0).xy;
  let fade = u.dynamics.w;
  var dye = prev * vec2f(fade,fade*fade);
  if (u.metric.z > 0.5) {
    // Keep the smallest eraser wide enough to clear the texels under its center.
    let metric = min(u.metric.xy/u.brush.z,vec2f(128.0));
    let keep = smoothstep(0.5625,1.0,footprint(i.uv,metric));
    dye *= keep;
  }
  return vec4f(dye,0,0);
}

@fragment fn fs_main(i: VsOut) -> @location(0) vec4f {
  let dye = textureSampleLevel(field,lin,i.uv,0).xy;
  if (dye.x < 0.00024) { return u.background; }
  let freshness = clamp(dye.y/dye.x,0.0,1.0);
  let c = spectrum(clamp((1.0-freshness)/0.75,0.0,1.0));
  let opacity = clamp(c.a*dye.x,0.0,1.0);
  let remaining = u.background.a * (1.0 - opacity);
  let alpha = opacity + remaining;
  if (alpha <= 0.0) { return vec4f(0.0); }
  return vec4f((c.rgb * opacity + u.background.rgb * remaining) / alpha, alpha);
}
`,
    });
    s.quad = device.createBuffer({ size: 96, usage: GPUBufferUsage.VERTEX, mappedAtCreation: true });
    new Float32Array(s.quad.getMappedRange()).set([
        -1, -1, 0, 1, 1, -1, 1, 1, -1, 1, 0, 0,
        -1, 1, 0, 0, 1, -1, 1, 1, 1, 1, 1, 0,
    ]);
    s.quad.unmap();
    s.uniformBuf = device.createBuffer({ size: 256, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    s.uniformData = new Float32Array(64);
    s.sampler = device.createSampler({ minFilter: "linear", magFilter: "linear" });
    s.layout = device.createBindGroupLayout({ entries: [
            { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
            { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: "filtering" } },
            { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "float" } },
            { binding: 3, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "float" } },
        ] });
    s.pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [s.layout] });
    s.textures = [];
    for (var j = 0; j < 8; j++) {
        s.textures.push(device.createTexture({
            size: [256, 256], format: "rg16float",
            usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT,
        }));
    }
    s.views = s.textures.map(texture => texture.createView());
    s.groups = {};
    s.pipes = {};
    s.idle = 0;
    s.hasInk = false;
    s.dye = 2;
    s.inside = false;
}
export function render(device, frame) {
    var s = frame.state;
    var w = Math.max(1, frame.output.width);
    var h = Math.max(1, frame.output.height);
    var elapsed = frame.deltaTime ?? 16.67;
    var dt = Math.min(1 / 30, Math.max(0.001, elapsed * 0.001));
    var m = frame.mousePosition;
    var x = m ? m.x / w : -1;
    var y = m ? m.y / h : -1;
    var inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    var p = frame.params;
    var behavior = p.brushBehavior ?? 1;
    var down = behavior !== 0 && m != null && m.down === true;
    // Actions: 0 = none, 1 = paint, 2 = erase.
    var action = 1;
    if (behavior === 1) {
        action = down ? 1 : 0;
    }
    else if (behavior === 2) {
        action = down ? 2 : 1;
    }
    else if (behavior === 3) {
        action = down ? 1 : 2;
    }
    var adjacent = inside && s.inside && s.w === w && s.h === h && elapsed < 200;
    var dx = adjacent ? x - s.x : 0;
    var dy = adjacent ? y - s.y : 0;
    var mx = w / Math.min(w, h);
    var my = h / Math.min(w, h);
    var dist = Math.hypot(dx * mx, dy * my);
    var jumped = Math.hypot(dx, dy) >= 0.4;
    var moving = adjacent && dist > 0.00005 && !jumped;
    var joined = moving && action !== 0 && action === s.brushAction &&
        behavior === s.brushBehavior && down === s.down;
    // A changed gesture can mark the new point if it moved, but can't join to
    // the old stroke or use its sample to push the fluid.
    var ax = joined ? s.x : x;
    var ay = joined ? s.y : y;
    var painting = moving && action === 1;
    var erasing = moving && action === 2;
    s.down = down;
    s.brushAction = action;
    s.brushBehavior = behavior;
    s.x = x;
    s.y = y;
    s.inside = inside;
    s.w = w;
    s.h = h;
    var radius = Math.max(1 / 256, (p.brushSize / 100) * 0.2);
    var force = (p.force / 100) * 3;
    var swirl = p.swirl * 0.6;
    var momentum = p.momentum / 100;
    var stops = p.gradient.stops;
    var count = Math.min(8, stops.length);
    var impulse = joined && painting ? 256 * .16 * force / dt : 0;
    var decayRate = 0.05 * Math.pow(1000, Math.max(0, Math.min(100, p.decay)) / 100);
    s.uniformData.set([
        ax, ay, x, y,
        dx * impulse, dy * impulse, radius, painting ? 1 : 0,
        dt, swirl, Math.exp(-dt * 4 * Math.pow(.05 / 4, momentum)), Math.exp(-dt * decayRate),
        count, 0, 0, 0,
        mx, my, erasing ? 1 : 0, 0,
    ]);
    for (var n = 0; n < count; n++) {
        var c = stops[n].color;
        s.uniformData.set([c.r, c.g, c.b, c.a], 20 + 4 * n);
        s.uniformData[52 + n] = stops[n].position;
    }
    var background = p.background ?? { r: 0, g: 0, b: 0, a: 1 };
    s.uniformData.set([background.r, background.g, background.b, background.a], 60);
    device.queue.writeBuffer(s.uniformBuf, 0, s.uniformData);
    function pipeline(name, format) {
        var key = name + ":" + format;
        if (!s.pipes[key]) {
            s.pipes[key] = device.createRenderPipeline({
                layout: s.pipelineLayout,
                vertex: { module: s.shaderModule, entryPoint: "vs_main", buffers: [{
                            arrayStride: 16, attributes: [
                                { shaderLocation: 0, format: "float32x2", offset: 0 },
                                { shaderLocation: 1, format: "float32x2", offset: 8 },
                            ],
                        }] },
                fragment: { module: s.shaderModule, entryPoint: name, targets: [{ format: format }] },
                primitive: { topology: "triangle-list" },
            });
        }
        return s.pipes[key];
    }
    var enc = device.createCommandEncoder();
    function draw(name, src, aux, dst) {
        var key = src + ":" + aux;
        if (!s.groups[key]) {
            s.groups[key] = device.createBindGroup({ layout: s.layout, entries: [
                    { binding: 0, resource: { buffer: s.uniformBuf } },
                    { binding: 1, resource: s.sampler },
                    { binding: 2, resource: s.views[src] },
                    { binding: 3, resource: s.views[aux] },
                ] });
        }
        var pass = enc.beginRenderPass({ colorAttachments: [{
                    view: dst < 0 ? frame.output.createView() : s.views[dst],
                    loadOp: "clear", clearValue: { r: 0, g: 0, b: 0, a: 0 }, storeOp: "store",
                }] });
        pass.setPipeline(pipeline(name, dst < 0 ? frame.output.format : "rg16float"));
        pass.setBindGroup(0, s.groups[key]);
        pass.setVertexBuffer(0, s.quad);
        pass.draw(6);
        pass.end();
    }
    if (painting) {
        s.hasInk = true;
        s.idle = 0;
    }
    else {
        s.idle += dt * decayRate;
    }
    if (s.hasInk) {
        draw("kick", 0, 0, 1);
        var flow = 1;
        if (swirl > 0) {
            draw("spin", 1, 1, 4);
            draw("confine", 1, 4, 0);
            flow = 0;
        }
        draw("divergence", flow, flow, 4);
        for (var j = 0; j < 10; j++) {
            draw("jacobi", 5 + (j % 2), 4, 6 - (j % 2));
        }
        draw("projectFlow", flow, 5, 7);
        draw("advectFlow", 7, 7, 0);
        var nextDye = s.dye === 2 ? 3 : 2;
        draw("advectInk", s.dye, 0, nextDye);
        if (painting) {
            draw("paint", nextDye, nextDye, s.dye);
        }
        else {
            // With zero paint weight, the paint pass only copies the advected dye.
            s.dye = nextDye;
        }
        if (s.idle > 8) {
            for (var k = 0; k < 8; k++) {
                var clear = enc.beginRenderPass({ colorAttachments: [{
                            view: s.views[k], loadOp: "clear", clearValue: { r: 0, g: 0, b: 0, a: 0 }, storeOp: "store",
                        }] });
                clear.end();
            }
            s.hasInk = false;
        }
    }
    draw("fs_main", s.dye, s.dye, -1);
    device.queue.submit([enc.finish()]);
}

export const manifest = {
  isAnimated: true,
  name: "Liquid flow",
  renderScaleAware: true,
  usesMouse: true,
  version: 3,
};

// 피그마에서 설정한 값
export const params = {
  background: { r: 0, g: 0, b: 0, a: 1 },
  gradient: {
    stops: [
      { position: 0, color: { r: 1, g: 1, b: 1, a: 1 } },
      { position: 1, color: { r: 0.15, g: 0, b: 1, a: 1 } },
    ],
  },
  brushSize: 63, // 퍼지는 크기
  force: 20.34, // 밀어내는 힘
  decay: 41, // 사라지는 속도
  momentum: 100, // 계속 흘러가는 정도
  swirl: 0, // 소용돌이
  brushBehavior: 0, // 0: 클릭하지 않고 움직이기만 해도 칠해짐
};
