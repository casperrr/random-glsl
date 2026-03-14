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

float check(vec2 st, float width) {
    vec2 fst = fract(st*width);
    return mod(step(fst.x, .5) + step(fst.y, .5),2.);
}

vec3 colorise(float map, vec3 colA, vec3 colB) {
    return (colA * map) + (colB * (1.-map));
}

void main() {
    vec2 st = gl_FragCoord.xy/u_resolution;
    // vec2 st = gl_FragCoord.xy/vec2(u_resolution.x);
    vec3 col = vec3(0.);

    float w = 10.;
    vec2 sst = st*w;
    vec2 fst = fract(sst);

    // float che = mod(step(fst.x, .5) + step(fst.y, .5), 2.);
    float che = check(st, w);

    // col = vec3(step(st.x, .5),0.,0.);
    // col = vec3(che*5.);
    // col = colorise(che, colA, colB);
    col = colorise(check(st, 10.), colA, colB);

    gl_FragColor = vec4(col, 1.);
}