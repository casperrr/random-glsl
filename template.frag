#ifdef GL_ES
precision mediump float;
#endif

#define PI 3.14159265359

uniform vec2 u_resolution;
uniform float u_time;

ivec2 findPos(float n, float w) {
    return ivec2(mod(n,w), w-1.-floor(float(n)/w));
}
vec3 dcell(vec3 val, vec2 cell, ivec2 pos) {
    return all(equal(ivec2(cell), pos)) ? val : vec3(0.);
}

vec3 m1() {
    vec2 uv = gl_FragCoord.xy/u_resolution.xy;
    vec3 col = vec3(0.);
    col = vec3(uv, 0.);
    return col;
}


void main() {
    vec3 col = m1();
    gl_FragColor = vec4(col, 1.);
}