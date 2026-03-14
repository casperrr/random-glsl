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

void main() {
    vec2 st = gl_FragCoord.xy/u_resolution;
    // vec2 st = gl_FragCoord.xy/vec2(u_resolution.x);
    vec3 col = vec3(0.);

    float w = 1.;

    vec2 sst = st*w;
    vec2 fst = fract(sst);
    vec2 mst = ceil(sst)/(w);

    vec2  cen = vec2(.5)-fst;
    vec2 off = mod(mst * u_time*.3, w);
    float ang = (atan(cen.y, cen.x)/(PI*2.))+.5;
    ang = fract(ang + off.x + off.y);
    float line = smoothstep(ang-.05, ang, 0.);
    float rad = length(cen)*2.;
    float cmask = 1.-smoothstep(.99,1.,rad);
    vec3 cang = hsb2rgb(vec3(ang, 1., 1.));
    vec3 gang = mix(colA, colB, ang);


    col = vec3(st, 0.); // st
    col = vec3(sst, 0.); // sst
    // col = vec3(fst, 0.); // fst
    // col = vec3(mst, 0.); // mst
    col = vec3(cen, 0.); // center vectors
    col = vec3(ang); // angle
    // col = vec3(rad); // rad
    // col = vec3(cmask); // cmask
    // col = vec3(line); // line
    // col = vec3(ang * cmask); // masked angs
    // col = cang;
    // col = cang * cmask;
    // col = gang;
    // col = gang * cmask;
    // col = vec3(mst, 0.); // mst
    // col = vec3(off, 0.);


    

    gl_FragColor = vec4(col, 1.);
}