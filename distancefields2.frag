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

vec3 m1() {
    vec2 st = gl_FragCoord.xy/u_resolution.xy;
    vec3 col = vec3(0.);

    // setup grid
    float w = 3.;
    vec2 cell = floor(st * w);
    st = fract(st * w);
    float i = 0.;

    // Different ways of combining distance fields
    float c = distance(st, vec2(.5));
    col += dcell(vec3(c), cell, findPos(i++, w));
    col += dcell(vec3((distance(st,vec2(0.4)) + distance(st,vec2(0.6)))*.5), cell, findPos(i++, w));
    col += dcell(vec3(distance(st,vec2(0.4)) * distance(st,vec2(0.6))), cell, findPos(i++, w));
    col += dcell(vec3(min(distance(st,vec2(0.4)),distance(st,vec2(0.6)))), cell, findPos(i++, w));
    col += dcell(vec3(max(distance(st,vec2(0.4)),distance(st,vec2(0.6)))), cell, findPos(i++, w));
    col += dcell(vec3(pow(distance(st,vec2(0.4)),distance(st,vec2(0.6)))), cell, findPos(i++, w));

    return col;
}

vec3 m2() {
    vec2 st = gl_FragCoord.xy/u_resolution.xx;
    vec3 col = vec3(0.);

    // setup grid
    float w = 4.;
    vec2 cell = floor(st * w);
    st = fract(st * w);
    float i = 0.;

    // remap to -1. to 1.
    st = st*2.-1.;
    col += dcell(vec3(st, 0.), cell, findPos(i++, w));
    col += dcell(vec3(abs(st), 0.), cell, findPos(i++, w));
    col += dcell(vec3((st)-.3, 0.), cell, findPos(i++, w));
    col += dcell(vec3(abs(st)-.3, 0.), cell, findPos(i++, w));

    float samt = -.3;
    float d = 0.;
    d = length((st)+samt);
    col += dcell(vec3(d), cell, findPos(i++, w));
    d = length(abs(st)+samt);
    col += dcell(vec3(d), cell, findPos(i++, w));
    float d2 = length(min(abs(st)+samt, 0.));
    col += dcell(vec3(d2), cell, findPos(i++, w));
    float d3 = length(max(abs(st)+samt, 0.));
    col += dcell(vec3(d3), cell, findPos(i++, w));

    float famt = 10.;
    col += dcell(vec3(fract(length(st+samt)*famt)), cell, findPos(i++, w));
    float f = fract(d*famt);
    col += dcell(vec3(f), cell, findPos(i++, w));
    float f2 = fract(d2*famt);
    col += dcell(vec3(f2), cell, findPos(i++, w));
    float f3 = fract(d3*famt);
    col += dcell(vec3(f3), cell, findPos(i++, w));

    float stamt = .3;
    float s = step(d, stamt);
    col += dcell(vec3(step(length(st+stamt)*famt, .4)), cell, findPos(i++, w));
    s = smoothstep(d-.03, d, stamt);
    col += dcell(vec3(s), cell, findPos(i++, w));
    s = smoothstep(stamt-.03, stamt, d2);
    col += dcell(vec3(s), cell, findPos(i++, w));
    s = smoothstep(d3-.03, d3, stamt);
    col += dcell(vec3(s), cell, findPos(i++, w));

    return col;
}

void main() {
    // vec3 col = m1();
    vec3 col = m2();

    gl_FragColor = vec4(col, 1.);
}