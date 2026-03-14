#ifdef GL_ES
precision mediump float;
#endif

#define PI 3.14159265359

uniform vec2 u_resolution;
uniform float u_time;

float plot(vec2 st, float pct, float w) {
    return step(pct-w/2., st.y) - step(pct+w/2., st.y);
}

vec3 hsb2rgb( in vec3 c ){
    vec3 rgb = clamp(abs(mod(c.x*6.0+vec3(0.0,4.0,2.0), 6.0)-3.0)-1.0, 0.0, 1.0); // h
    rgb = rgb*rgb*(3.0-2.0*rgb); // s
    return c.z * mix(vec3(1.0), rgb, c.y); // b
}

vec3 colorise(float map, vec3 colA, vec3 colB) {
    return (colA * map) + (colB * (1.-map));
}

float map(float x, float a, float b, float c, float d) {
    return x/(b-a) * (d-c) + c;
}

ivec2 findPos(float n, float w) {
    return ivec2(mod(n,w), w-1.-floor(float(n)/w));
}
vec3 dcell(vec3 val, vec2 cell, ivec2 pos) {
    return all(equal(ivec2(cell), pos)) ? val : vec3(0.);
}
// usage
// float w = n.;
// int i = 0;
// cell = floor(st * w);
// dcell(vec3(0.), cell, findPos(i++, w));

// colors
vec3 blk = vec3(0.);
vec3 wht = vec3(1.);
vec3 red = vec3(1.,0.,0.);
vec3 blu = vec3(0.1804, 0.6039, 1.0);
vec3 org = vec3(.9,.6,.3);
vec3 pnk = vec3(1.,0.,.35);

float sdfCirc(vec2 p, float r) {
    // pythagoreous
    // sqrt(pow(p.x, 2.) + pow(p.y, 2.)) - r;
    return length(p) - r;
}

vec3 viewSDF(vec2 uv, float sdf) {
    vec3 col = vec3(0.);
    col  = sdf > 0. ? org : blu;                        // orange and blue
    col *= 1.-exp(-2.*abs(sdf));                        // black ring
    col *= .8 + col * .2 * sin(50.*sdf - 4.*u_time);    // waves
    col  = mix(wht, col, smoothstep(0., .1, abs(sdf))); // white ring
    return col;
}

vec3 m1() {
    vec2 uv = gl_FragCoord.xy/u_resolution.xy;
    vec3 col = vec3(0.);

    uv = uv-.5;
    uv = uv*u_resolution/100.;

    // draw circle sdf
    float r    = 2.5;
    vec2  pos  = vec2(0.);
    float csdf = sdfCirc(pos-uv, r);

    // manual visualisation
    // col = vec3(uv, 0.); 
    // col = vec3(csdf); 
    // col = csdf > 0. ? org : blu; // orange and blue
    // // col *= exp(csdf);
    // col *= 1. - exp(-2. * abs(csdf)); // black ring
    // col *= .8 + col * .2 * sin(50. * csdf - 4.*u_time); // wave
    // col = mix(wht, col, smoothstep(0., .1, abs(csdf))); // white ring

    col = viewSDF(uv, csdf);

    return col;
}

vec3 m2() {
    vec2 uv = gl_FragCoord.xy/u_resolution.xy;
    vec3 col = vec3(0.);

    vec2 st = uv-.5;
    st *= u_resolution/70.;
    float r    = 3.;
    vec2  pos  = vec2(0.);
    float csdf = sdfCirc(pos-st, r);

    col = viewSDF(st, csdf);

    return col;
}

vec3 m3() {
    vec2 uv = gl_FragCoord.xy/u_resolution.xy;
    vec3 col = vec3(0.);

    float w = 3.;
    vec2 cell = floor(uv * w);
    uv = fract(uv * w);
    float i = 0.;
    
    uv = uv-.5;
    uv = uv*u_resolution/100.;

    // draw circle sdf
    float r    = 2.;
    vec2  pos  = vec2(0.);
    float csdf = sdfCirc(pos-uv, r);
    col += dcell(vec3(csdf), cell, findPos(i++, w));

    vec3 ob = csdf > 0. ? pnk : blu;
    col += dcell(ob, cell, findPos(i++, w));

    col += dcell(vec3(exp(csdf)), cell, findPos(i++, w));
    vec3 a = ob * exp(csdf);
    col += dcell(a, cell, findPos(i++, w));
    col += dcell(1.-vec3(exp(-2. * abs(csdf))), cell, findPos(i++, w));
    a = ob * (1. - exp(-2. * abs(csdf)));
    col += dcell(a, cell, findPos(i++, w));
    vec3 wav = vec3(.2*sin(50.*csdf - 4.*u_time));
    col += dcell(wav, cell, findPos(i++, w));
    col += dcell(a*.8+a*wav, cell, findPos(i++, w));
    a = mix(wht, a, smoothstep(0., .1, abs(csdf)));
    col += dcell(a*.8+a*wav, cell, findPos(i++, w));

    // manual visualisation
    // col = vec3(uv, 0.); 
    // col = vec3(csdf); 
    // col = csdf > 0. ? org : blu; // orange and blue
    // // col *= exp(csdf);
    // col *= 1. - exp(-2. * abs(csdf)); // black ring
    // col *= .8 + col * .2 * sin(50. * csdf - 4.*u_time); // wave
    // col = mix(wht, col, smoothstep(0., .1, abs(csdf))); // white ring

    // col = viewSDF(uv, csdf);
    // col = vec3(uv, 0.);

    return col;
}


void main() {
    // vec3 col = m1();
    // vec3 col = m2();
    vec3 col = m3();

    gl_FragColor = vec4(col, 1.);
}