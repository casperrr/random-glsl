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

void main() {
    vec2 st = gl_FragCoord.xy/u_resolution;
    // st = fract(st*4.);
    vec3 color = vec3(st, 0.);

    // float lfo = ((sin(u_time))*.2)-0.5;

    vec2 toCenter = vec2(0.5)-st; // vector to center
    float angle = atan(toCenter.y, toCenter.x);
    float nang = (angle)/(PI*2.) + 0.5;
    nang = pow(nang, 2.);
    float rad = length(toCenter)*2.;

    // float mask = step(1., rad);
    float mask = 1.-smoothstep(.994, 1., rad);
    // float mask = 1.-smoothstep(.5-lfo-.04, .5-lfo, rad);

    // color = vec3(toCenter,0.);
    // color = vec3(nang);
    // color = vec3(mask);
    // color = hsb2rgb(vec3(st.x, 1., st.y));
    color = hsb2rgb(vec3(nang, rad, 1.));
    color = color * mask + 1.-mask; 

    gl_FragColor = vec4(color, 1.);
}