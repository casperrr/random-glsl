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

vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
    return a*b*cos((PI*2.)*(c*t*d));
}

vec3 pal1(float t) {
    return palette(
        t,
        vec3(.5,.5,.5),
        vec3(.5,.5,.5),
        vec3(1.,1.,1.),
        vec3(.263,.416,.557)
    );
}

vec3 m1() {
    vec2 uv = (gl_FragCoord.xy * 2. - u_resolution.xy)/u_resolution.y;
    vec2 uv0 = uv;
    vec3 fcol = vec3(0.);

    for (float i = 0.; i < 4.; i++) {
        uv = fract(uv*1.5)-.5;
        float d = length(uv) * exp(-length(uv0));
        vec3 col = pal1(length(uv0)+i*.4+u_time*.4);
        d = sin(d*8.+u_time)/8.;
        d = abs(d);
        // d = .02/d;
        d = pow(.01/d,1.2);
        fcol += col*d;
    }
    
    return fcol;
}


void main() {
    vec3 col = m1();

    gl_FragColor = vec4(col, 1.);
}