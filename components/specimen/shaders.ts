import * as THREE from "three";

export function studioUniforms(threadCount: number, height: number) {
  const root = getComputedStyle(document.documentElement);
  function token(name: string) {
    const css = root.getPropertyValue("--" + name).trim();
    if (!css) throw new Error("Missing specimen palette token: " + name);
    const { r, g, b } = new THREE.Color().setStyle(css, THREE.SRGBColorSpace);
    return new THREE.Uniform(new THREE.Vector3(r, g, b));
  }
  return {
    uGround: token("ground"), uGround2: token("ground-2"), uSand: token("sand"), uSandDim: token("sand-dim"),
    uGlass: token("glass"), uHeat: token("heat"), uStrike: token("strike"), uBead: token("bead"), uInk: token("ink"),
    uTime: new THREE.Uniform(0), uStrikeAge: new THREE.Uniform(10), uHeight: new THREE.Uniform(height),
    uFocus: new THREE.Uniform(0), uWeights: new THREE.Uniform(new Float32Array(threadCount)),
    uPixels: new THREE.Uniform(1), uDpr: new THREE.Uniform(1),
  };
}

const palette = `
  uniform vec3 uGround, uGround2, uSand, uSandDim, uGlass, uHeat, uStrike, uBead, uInk;
  uniform float uTime, uStrikeAge, uFocus;
`;
const weights = `
  uniform float uWeights[THREAD_COUNT];
  float threadWeight(float id) { return uWeights[int(id + 0.5)]; }
`;
const discharge = `
  float sinceFront(float arrival) { return uStrikeAge - arrival * 0.85; }
  float ignition(float t) { return smoothstep(0.0, 0.026, t) * exp(-max(t, 0.0) * 7.8); }
  float cooling(float t) {
    return smoothstep(0.0, 0.07, t) * exp(-max(t, 0.0) * 1.16) * (1.0 - smoothstep(2.5, 3.2, t));
  }
`;
const noise = `
  float hash3(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float stone(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    vec2 s = vec2(0.0, 1.0);
    return mix(mix(mix(hash3(i), hash3(i + s.yxx), f.x), mix(hash3(i + s.xyx), hash3(i + s.yyx), f.x), f.y),
               mix(mix(hash3(i + s.xxy), hash3(i + s.yxy), f.x), mix(hash3(i + s.xyy), hash3(i + s.yyy), f.x), f.y), f.z);
  }
`;
const finish = `
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
`;

// An extended strip reflected by the polished hollows, and two GGX lobes for the hard and ground glass.
const optics = `
  const vec3 KEY = vec3(-0.524, 0.675, 0.518);
  const vec3 RIM = vec3(0.784, 0.367, -0.500);
  float fifth(float x) { float x2 = x * x; return x2 * x2 * x; }
  float ggx(float nh, float nv, float nl, float rough) {
    float a = rough * rough, a2 = a * a;
    float d = nh * nh * (a2 - 1.0) + 1.0;
    float vis = 0.5 / max(nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2), 0.001);
    return min(36.0, a2 * vis / max(3.14159 * d * d, 0.000001)) * nl;
  }
  vec3 lamp(vec3 n, vec3 v, vec3 l, vec3 radiance, vec3 albedo, float rough) {
    vec3 h = normalize(v + l);
    float nl = max(dot(n, l), 0.0), nv = max(0.005, dot(n, v)), nh = max(0.0, dot(n, h));
    float f = 0.047 + 0.953 * fifth(1.0 - max(dot(v, h), 0.0));
    float spec = 0.72 * ggx(nh, nv, nl, rough) + 0.28 * ggx(nh, nv, nl, min(0.91, rough + 0.28));
    return radiance * (albedo * nl + f * spec);
  }
  float strip(vec3 reflected, vec3 direction, vec3 across, float rough) {
    float lateral = abs(dot(reflected, across));
    return smoothstep(0.62, 0.93, dot(reflected, direction)) *
           (1.0 - smoothstep(0.035, 0.095 + rough * 0.36, lateral));
  }
`;

const tubeVertex = `
  attribute float aTube, aThread, aStatus, aHeat, aT, aCut, aSeed, aArc, aRidge, aArrival, aShelter, aTip;
  varying vec3 vLocal, vEye, vNormal;
  varying vec4 vSurface, vPath;
  varying float vWeight, vShelter, vTip;
  ${weights}
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vEye = -mv.xyz;
    vLocal = position;
    vNormal = normalize(normalMatrix * normal);
    vSurface = vec4(aRidge, aStatus, aCut, aHeat);
    vPath = vec4(aArc, aArrival, aSeed, aT);
    vWeight = threadWeight(aThread);
    vShelter = aShelter;
    vTip = aTip;
    gl_Position = projectionMatrix * mv;
  }
`;

const tubeFragment = `
  varying vec3 vLocal, vEye, vNormal;
  varying vec4 vSurface, vPath;
  varying float vWeight, vShelter, vTip;
  ${palette}
  ${noise}
  ${optics}
  ${discharge}
  void main() {
    float ridge = vSurface.x, status = vSurface.y, cut = vSurface.z;
    vec3 p = vLocal + vPath.z * 17.0;
    float footprint = max(length(dFdx(p)), length(dFdy(p)));
    float pit = stone(p * 23.0);
    float detail = 1.0 - smoothstep(0.004, 0.023, footprint);
    float fine = mix(0.5, stone(p * 102.0), detail);
    float quartz = mix(0.5, hash3(floor(p * 148.0)), 1.0 - smoothstep(0.003, 0.012, footprint));
    float crust = smoothstep(0.24, 0.76, ridge + (pit - 0.5) * 0.64);
    float clear = mix(0.29, 0.66, step(0.5, status)) + 0.31 * step(1.5, status);
    clear = mix(clear, 0.97, vTip * 0.82);
    float grit = clamp(crust + (1.0 - clear) * 0.6 - clear * 0.54, 0.0, 1.0) * (1.0 - cut) * (1.0 - 0.76 * vTip);
    float rough = mix(0.16, 0.82, grit);
    #ifdef FROSTED
      grit = 0.52;
      rough = 0.57;
    #endif
    vec3 n = normalize(vNormal), v = normalize(vEye);
    vec3 dpdx = -dFdx(vEye), dpdy = -dFdy(vEye);
    vec3 ex = cross(dpdy, n), ey = cross(n, dpdx);
    float det = dot(dpdx, ex);
    float relief = (0.0038 * pit + 0.0030 * fine) * (0.22 + 0.78 * grit) * (1.0 - cut);
    vec3 slope = sign(det) * (ex * dFdx(relief) + ey * dFdy(relief)) / max(abs(det), 0.0000001);
    n = normalize(n - slope / max(1.0, length(slope) * 1.5));

    float nv = clamp(dot(n, v), 0.0, 1.0), edge = fifth(1.0 - nv);
    vec3 emerald = pow(uGlass, vec3(9.0));
    float gritTone = clamp(0.25 + 0.55 * pit + 0.65 * (fine - 0.5) + 0.47 * (quartz - 0.5), 0.0, 1.0);
    vec3 sand = mix(uSandDim * 0.46, uSand * 0.82, gritTone * gritTone);
    vec3 body = mix(uGround2 * 0.62, sand, grit);
    #ifdef FROSTED
      body = mix(uSandDim, uGlass, 0.44 + 0.21 * fine) * 0.49;
    #endif
    vec3 reflected = reflect(-v, n);
    vec3 keyColor = mix(uInk, uHeat, 0.18);
    float ambient = 1.0 - vShelter * 0.67;
    vec3 color = body * (0.12 + 0.16 * max(-n.y, 0.0)) + uSandDim * max(-n.y, 0.0) * 0.038;
    color += lamp(n, v, KEY, keyColor * 2.10, body, rough);
    color += lamp(n, v, RIM, uStrike * 1.58, body, rough);
    float window = strip(reflected, normalize(vec3(-0.54, 0.36, 0.76)), normalize(vec3(0.82, 0.0, 0.58)), rough);
    float seam = strip(reflected, normalize(vec3(0.74, 0.12, -0.66)), normalize(vec3(0.67, 0.0, 0.74)), rough);
    float back = pow(max(dot(-n, RIM), 0.0), 2.0);
    float shimmer = 0.5 + 0.5 * sin(vPath.x * 7.4 + pit * 2.0 - uTime * 0.9);

    // A second, refracted image of the studio strips, attenuated by the optical path through the wall.
    vec3 inside = refract(-v, n, 1.0 / 1.48);
    vec3 rearNormal = normalize(-v * 1.65 + n + 0.11 * (fine - 0.5));
    vec3 exiting = reflect(inside, rearNormal);
    float rearStrip = strip(exiting, normalize(vec3(0.61, 0.18, 0.77)), normalize(vec3(0.78, 0.0, -0.62)), 0.31);
    float wall = 0.48 + 0.52 * nv;
    vec3 transmit = pow(uGlass, vec3(wall * mix(9.5, 3.5, clear)));
    float fibre = pow(1.0 - abs(2.0 * pit - 1.0), 12.0) * (0.3 + 0.7 * shimmer);
    #ifdef FROSTED
      color += uGlass * (0.16 * back + 0.24 * edge) + uStrike * seam * 0.07;
    #else
    color += (1.0 - grit) * (transmit * (0.055 + back * 0.27 + rearStrip * 1.20 + fibre * 0.12)
                            + emerald * shimmer * 0.14 + uGlass * edge * 0.71);
    #endif
    color += (keyColor * window + uStrike * seam * 1.3) * (0.37 + 0.81 * edge) * (1.0 - 0.88 * grit);
    color += uBead * smoothstep(0.74, 0.94, quartz) * grit * (0.11 + pow(max(dot(reflected, KEY), 0.0), 6.0));
    color *= ambient;
    color += cut * (uStrike * (0.17 + 0.48 * edge) + uBead * window);

    float breath = 0.96 + 0.04 * sin(1.55 * uTime + vPath.z * 6.28);
    float age = sinceFront(vPath.y), flash = ignition(age), hot = cooling(age);
    float thermal = clamp(vSurface.w * breath + hot * (0.20 + vSurface.w * 0.77), 0.0, 1.0);
    vec3 ember = pow(uHeat, vec3(3.0));
    vec3 molten = mix(ember, uHeat, smoothstep(0.55, 0.92, thermal));
    molten = mix(molten, uBead, smoothstep(0.84, 1.0, thermal));
    color = mix(color, uGround2 + molten * (0.1 + 3.2 * thermal * thermal), smoothstep(0.04, 0.63, thermal));
    color = mix(color, uGround2 + color * 0.22, 0.88 * max(0.0, uFocus - vWeight));
    float pulse = pow(0.5 + 0.5 * cos(vPath.x * 3.8 + vPath.w * 4.0 - uTime * 2.6), 5.0);
    color += vWeight * (emerald * 1.6 + uGlass * (0.17 + 0.65 * pulse + 0.34 * edge));
    color += flash * (uStrike * (0.27 + edge * 0.81) + uBead * cut) + ember * hot * 0.38;
    gl_FragColor = vec4(color, 1.0);
    ${finish}
  }
`;

const beadVertex = `
  attribute float aBeadThread, aBeadKind, aBeadSeed, aBeadPhase;
  varying vec3 vEye;
  varying vec4 vBead;
  varying float vDepth;
  uniform float uHeight;
  ${weights}
  void main() {
    vec3 p = position;
    float neck = 1.0 - smoothstep(-0.30, 1.0, p.y) * 0.62 * (1.0 - aBeadKind);
    p.xz *= neck;
    vec4 local = instanceMatrix * vec4(p, 1.0);
    vec4 mv = modelViewMatrix * local;
    vEye = -mv.xyz;
    vBead = vec4(aBeadKind, aBeadSeed, aBeadPhase, threadWeight(aBeadThread));
    vDepth = clamp(-local.y / uHeight, 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;
const beadFragment = `
  varying vec3 vEye;
  varying vec4 vBead;
  varying float vDepth;
  ${palette}
  ${optics}
  ${discharge}
  void main() {
    vec3 n = normalize(cross(dFdx(vEye), dFdy(vEye))), v = normalize(vEye);
    float edge = fifth(1.0 - max(0.0, dot(n, v)));
    float face = max(dot(n, KEY), 0.0);
    vec3 body = mix(pow(uGlass, vec3(4.0)), mix(pow(uHeat, vec3(2.5)) * 0.55, uGlass * 0.54, face), vBead.x);
    vec3 color = body * (0.23 + 0.35 * face) + uGlass * edge;
    color += lamp(n, v, KEY, uInk * 2.6, body, 0.20) + lamp(n, v, RIM, uStrike, body, 0.24);
    float glint = 0.5 + 0.5 * sin(uTime * 1.65 + vBead.z);
    vec3 reflected = reflect(-v, n);
    float facet = strip(reflected, normalize(vec3(-0.47, 0.40, 0.78)), normalize(vec3(0.85, 0.0, 0.52)), 0.23);
    float inner = pow(max(dot(n, normalize(vec3(0.25 + vBead.y * 0.45, -0.60, 0.58))), 0.0), 4.0);
    color += uBead * (facet + vBead.x * (0.10 + 0.26 * glint * face + 0.72 * edge));
    color += mix(uGlass, uHeat, vBead.x) * inner * (0.45 + vBead.x * 0.85);
    color *= 1.0 - 0.65 * max(0.0, uFocus - vBead.w);
    color += uGlass * vBead.w * (0.3 + glint) + uHeat * cooling(sinceFront(vDepth));
    gl_FragColor = vec4(color, 1.0);
    ${finish}
  }
`;

const boltVertex = `
  attribute vec3 aAxis;
  attribute float aSide, aRadius, aArrival, aPower;
  uniform float uPixels;
  varying float vSide, vArrival, vPower;
  void main() {
    vec3 v = normalize(cameraPosition - position);
    vec3 across = normalize(cross(aAxis, v) + vec3(0.00001));
    vec3 front = normalize(cross(across, aAxis));
    vec4 mv = modelViewMatrix * vec4(position + front * aRadius * 1.14, 1.0);
    float pixel = -2.0 * mv.z / (projectionMatrix[1][1] * uPixels);
    mv.xyz += mat3(viewMatrix) * across * aSide * max(4.1 * pixel, aRadius * 1.57);
    vSide = aSide;
    vArrival = aArrival;
    vPower = aPower;
    gl_Position = projectionMatrix * mv;
  }
`;
const boltFragment = `
  varying float vSide, vArrival, vPower;
  ${palette}
  ${discharge}
  void main() {
    float age = sinceFront(vArrival);
    float light = ignition(age) + 0.36 * cooling(age);
    float core = exp(-vSide * vSide * 36.0);
    float corona = pow(1.0 - abs(vSide), 2.0);
    vec3 color = mix(pow(uHeat, vec3(2.5)), mix(pow(uStrike, vec3(4.0)), uStrike, core), exp(-max(age, 0.0) * 4.8)) * (1.1 + 3.5 * core);
    gl_FragColor = vec4(color, (core + 0.34 * corona) * light * vPower);
    ${finish}
  }
`;
const emberVertex = `
  attribute vec3 aOrigin;
  attribute float aSeed, aArrival, aIdle, aGlow;
  uniform float uTime, uStrikeAge, uPixels, uDpr;
  varying float vLife, vBright, vGlow;
  void main() {
    vGlow = aGlow;
    float age = uStrikeAge - aArrival * 0.85 - aSeed * 0.24;
    float duration = 0.95 + 1.9 * aSeed;
    bool flare = age >= 0.0 && age < duration;
    float life = flare ? age / duration : fract(0.14 * uTime + aSeed * 17.0);
    vLife = sin(3.14159 * life) * (flare ? 1.0 : aIdle * 0.45);
    vBright = 1.0 - life;
    float angle = aSeed * 153.0;
    vec3 drift = vec3(cos(angle), 0.0, sin(angle)) * (0.1 + 0.31 * life);
    drift.x += 0.17 * sin(life * 5.0 + angle);
    drift.y = (0.36 + aSeed * 1.3) * (flare ? 1.0 : 0.56);
    vec4 mv = modelViewMatrix * vec4(aOrigin + drift * life, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uPixels * projectionMatrix[1][1] * 0.044 / -mv.z, 2.0 * uDpr, 12.0 * uDpr);
    if (aGlow > 0.0) {
      mv = modelViewMatrix * vec4(aOrigin, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = clamp(0.5 * uPixels * projectionMatrix[1][1] * aGlow / -mv.z, 4.0 * uDpr, 100.0 * uDpr);
      vLife = aIdle * (0.90 + 0.10 * sin(uTime * 1.55 + aSeed)) + (flare ? 0.35 : 0.0);
    }
  }
`;
const emberFragment = `
  varying float vLife, vBright, vGlow;
  ${palette}
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = dot(p, p);
    if (r >= 1.0 || vLife <= 0.001) discard;
    float core = exp(-9.0 * r);
    gl_FragColor = vec4(mix(uHeat, uBead, vBright * core) * 2.1, vLife * (core + 0.32 * (1.0 - r)));
    if (vGlow > 0.0) {
      float halo = (exp(-5.0 * sqrt(r)) - exp(-5.0)) * 0.72;
      gl_FragColor = vec4(mix(pow(uHeat, vec3(3.0)), uHeat, core * 0.74), vLife * halo);
    }
    ${finish}
  }
`;
const haloVertex = `
  varying vec2 vScreen;
  void main() {
    vScreen = position.xy;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;
const haloFragment = `
  varying vec2 vScreen;
  ${palette}
  void main() {
    vec2 p = (vScreen - vec2(-0.06, 0.04)) * vec2(1.6, 0.93);
    float haze = exp(-4.1 * dot(p, p));
    float flare = exp(-max(0.0, uStrikeAge) * 2.7);
    gl_FragColor = vec4(mix(uGround2, uSandDim, 0.13) + uHeat * 0.10 * flare, haze * 0.38);
    ${finish}
  }
`;

export function sculptureMaterials(uniforms: ReturnType<typeof studioUniforms>) {
  const defines = { THREAD_COUNT: uniforms.uWeights.value.length };
  const tube = { uniforms, defines, vertexShader: tubeVertex, fragmentShader: tubeFragment };
  const additive = { uniforms, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false };
  return {
    glass: new THREE.ShaderMaterial(tube),
    frost: new THREE.ShaderMaterial({ ...tube, defines: { ...defines, FROSTED: 1 } }),
    beads: new THREE.ShaderMaterial({ uniforms, defines, vertexShader: beadVertex, fragmentShader: beadFragment }),
    bolt: new THREE.ShaderMaterial({ ...additive, vertexShader: boltVertex, fragmentShader: boltFragment, side: THREE.DoubleSide, forceSinglePass: true }),
    embers: new THREE.ShaderMaterial({ ...additive, vertexShader: emberVertex, fragmentShader: emberFragment }),
    halo: new THREE.ShaderMaterial({ uniforms, vertexShader: haloVertex, fragmentShader: haloFragment, transparent: true, depthWrite: false }),
  };
}
