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

vec3 colA = vec3(1.,0.,.5);
vec3 colB = vec3(0.,.8,1.);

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

vec3 colorise(float map, vec3 colA, vec3 colB) {
    return (colA * map) + (colB * (1.-map));
}

void main() {
    vec2 st = gl_FragCoord.xy/u_resolution;
    // vec2 st = gl_FragCoord.xy/vec2(u_resolution.x);
    vec3 col = vec3(0.);

    vec3 rs = colorise(rect(st, vec2(0.,.8), vec2(.2,.2)), vec3(1.,0.,0.), vec3(1.));
    vec3 bs = colorise(rect(st, vec2(.7,0.), vec2(.3,.2)), vec3(0.,0.,1.), vec3(1.));
    vec3 ys = colorise(rect(st, vec2(.9,.8), vec2(.1,.2)), vec3(1.,1.,0.), vec3(1.));
    float l1 = 1.-line(st, vec2(1.,0.), vec2(0., .9), .02);
    float l2 = 1.-line(st, vec2(1.,0.), vec2(0., .8), .02);
    float l3 = 1.-line(st, vec2(0.,1.), vec2(.2, 0.), .02);
    float l4 = 1.-line(st, vec2(0.,1.), vec2(.9, 0.), .02);
    float l5 = 1.-line(st, vec2(0.,1.), vec2(.7, 0.), .02);
    float l6 = 1.-line(st, vec2(1.,0.), vec2(0., .2), .02);
    float l7 = 1.-line(st, vec2(0.,1.), vec2(.1, 0.), .02);
    float ws = rect(st, vec2(0.,0.), vec2(.19, .79));

    col = rs * bs * ys * l1 * l2 * l3 * l4 * l5 * l6 * l7 + ws;

    gl_FragColor = vec4(col, 1.);
}