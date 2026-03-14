#ifdef GL_ES
precision mediump float;
#endif

#define PI 3.14159265359

uniform vec2 u_resolution;
uniform float u_time;

float plot(vec2 st, float pct, float w) {
    return step(pct-w/2., st.y) - step(pct+w/2., st.y);
}

vec3 rgb2hsb( in vec3 c ){
    vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
    vec4 p = mix(vec4(c.bg, K.wz),
                 vec4(c.gb, K.xy),
                 step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r),
                 vec4(c.r, p.yzx),
                 step(p.x, c.r));
    float d = q.x - min(q.w, q.y);
    float e = 1.0e-10;
    return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)),
                d / (q.x + e),
                q.x);
}

//  Function from Iñigo Quiles
//  https://www.shadertoy.com/view/MsS3Wc
vec3 hsb2rgb( in vec3 c ){
    vec3 rgb = clamp(abs(mod(c.x*6.0+vec3(0.0,4.0,2.0), 6.0)-3.0)-1.0, 0.0, 1.0); // h
    rgb = rgb*rgb*(3.0-2.0*rgb); // s
    return c.z * mix(vec3(1.0), rgb, c.y); // b
}

float line(vec2 st, vec2 dir, vec2 pos, float weight) {
    float xl = step((st.y*dir.x+pos.x)-weight*.5, (st.x*dir.y+pos.y));
    float xr = 1.-step((st.y*dir.x+pos.x)+weight*.5, (st.x*dir.y+pos.y));
    return xl * xr;
}

float rect(vec2 st, vec2 pos, vec2 dim) {
    float lb = step(pos.x, st.x) * step(pos.y, st.y);
    float rt = (1.-step(pos.x+dim.x, st.x)) * (1.-step(pos.y+dim.y, st.y));
    return lb * rt;
}

float circ(vec2 st, vec2 pos, float r) {
    float df = distance(pos, st);
    // return step(df, r);
    return smoothstep(df-(r*.02), df, r);
}

vec3 colorise(float map, vec3 colA, vec3 colB) {
    return (colA * map) + (colB * (1.-map));
}

float map(float x, float a, float b, float c, float d) {
    return x/(b-a) * (d-c) + c;
}

void main() {
    // vec2 st = gl_FragCoord.xy/u_resolution;
    // st.x *= u_resolution.x/u_resolution.y;
    // st.y *= u_resolution.y/u_resolution.x;
    vec2 st = gl_FragCoord.xy/vec2(u_resolution.x);
    vec3 col = vec3(0.);

    vec2 bpos = vec2(.5, map(abs(sin(u_time)), 0., 1., .1, .8));
    
    float c = circ(st, bpos, .1);
    // float c = step(pow(distance(st,vec2(cos(u_time)*.3)),distance(st,vec2(sin(u_time)))), .5);

    col = vec3(c);

    // n-gons

    vec2 stt = st*2.-1.;

    int N = 3;

    float a = atan(stt.x, stt.y)+PI;
    float r = (PI*2.)/float(N);
    // float d = cos(floor(.5+a/r)*r-a)*length(stt);
    float d = cos(floor(.5+a/r)*r-a)*length(stt);

    float ngon = smoothstep(.51, .5, d);

    col = vec3(stt, 0.);
    col = vec3(a);
    col = vec3(r);
    col = vec3(d);
    col = vec3(ngon);

    gl_FragColor = vec4(col, 1.);
}