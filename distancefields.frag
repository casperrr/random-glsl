#ifdef GL_ES
precision mediump float;
#endif

#define PI 3.14159265359

uniform vec2 u_resolution;
uniform float u_time;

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

vec3 dcell(vec3 val, ivec2 tar, vec2 cell) {
    return all(equal(ivec2(cell), tar)) ? val : vec3(0.);
}

ivec2 findPos(float n, float w) {
    return ivec2(mod(n,w), w-1.-floor(float(n)/w));
}
vec3 dcell2(vec3 val, int i, float w, vec2 cell) {
    return all(equal(ivec2(cell), findPos(float(i), w))) ? val : vec3(0.);
}

vec3 square1() {
    vec2 st = gl_FragCoord.xy/u_resolution;
    // vec2 st = gl_FragCoord.xy/vec2(u_resolution.x);
    vec3 col = vec3(0.);

    float w = 2.; // grid size
    vec2 sst = st * w;
    vec2 fst = fract(sst);
    vec2 cell = floor(sst);
    st = fst;

    vec2  uv = st*2.-1.;
    vec2  r  = abs(uv);
    // r  -= .3;
    // r  = max(r, 0.);
    // r  = vec2(length(r));
    // r  = vec2(length(max(abs(uv)-.3, 0.)));
    float s  = max(r.x, r.y);
    float k  = fract(s*10.);
    float sq = step(s, 0.2);

    int i = 0;
    col += dcell2(vec3(r, 0.), i++, w, cell);
    col += dcell2(vec3(s), i++, w, cell);
    col += dcell2(vec3(k), i++, w, cell);
    col += dcell2(vec3(sq), i++, w, cell);

    return col;
}

vec3 square2() {
    vec2 st = gl_FragCoord.xy/u_resolution.xy;
    vec3 col = vec3(0.);

    float w = 3.;
    vec2 cell = floor(st * w);
    st = fract(st * w);

    vec2 uv = st*2.-1.;
    vec2 c = st-vec2(.5);
    float a = atan(c.x, c.y);

    float b1 = a*.636+.5;
    float b2 = floor(b1);
    float b3 = b2 * 1.75-a;
    float b4 = cos(b3);
    float b5 = b4*length(c.xy);
    float b6 = step(.2, b5);


    int i = 0;
    col += dcell2(vec3(uv, 0.), i++, w, cell);
    col += dcell2(vec3(c, 0.), i++, w, cell);
    col += dcell2(vec3(a), i++, w, cell);
    col += dcell2(vec3(b1), i++, w, cell);
    col += dcell2(vec3(b2), i++, w, cell);
    col += dcell2(vec3(b3), i++, w, cell);
    col += dcell2(vec3(b4), i++, w, cell);
    col += dcell2(vec3(b5), i++, w, cell);
    col += dcell2(vec3(b6), i++, w, cell);

    return col;
}

vec3 square3() {
    vec2 st = gl_FragCoord.xy/u_resolution.xx;
    vec3 col = vec3(0.);

    int i = 0;
    float w = 4.;
    vec2 cell = floor(st * w);
    st = fract(st * w);

    vec2 uv = st*2.-1.; // remap space to -1 to 1
    col += dcell2(vec3(uv, 0.), i++, w, cell);
    // int N = 4; // n-sides
    int N = int(mod(u_time, 10.));

    float a = atan(uv.x,uv.y);
    col += dcell2(vec3(a), i++, w, cell);
    a = a + PI;
    col += dcell2(vec3(a), i++, w, cell);
    float r = (PI*2.)/float(N);
    float d = 0.;
    d = a/r;
    col += dcell2(vec3(d), i++, w, cell);
    d = d+.5;
    col += dcell2(vec3(d), i++, w, cell);
    d = floor(d);
    col += dcell2(vec3(d), i++, w, cell);
    d = d*r-a;
    col += dcell2(vec3(d), i++, w, cell);
    d = cos(d);
    col += dcell2(vec3(d), i++, w, cell);
    col += dcell2(vec3(length(uv)), i++, w, cell);
    d = d * length(uv);
    col += dcell2(vec3(d), i++, w, cell);
    float shape = step(d, .5);
    col += dcell2(vec3(shape), i++, w, cell);


    return col;
}


void main() {
    // vec3 col = square1();
    // vec3 col = square2();
    vec3 col = square3();

    gl_FragColor = vec4(col, 1.);
}