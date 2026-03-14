#ifdef GL_ES
precision mediump float;
#endif

#define PI 3.14159265359

// uniform vec2 u_resolution;
// uniform float u_time;
varying vec4 v_normal;

ivec2 findPos(float n, float w) {
    return ivec2(mod(n,w), w-1.-floor(float(n)/w));
}
vec3 dcell(vec3 val, vec2 cell, ivec2 pos) {
    return all(equal(ivec2(cell), pos)) ? val : vec3(0.);
}

vec3 m1() {
    vec3 col = vec3(0.);

    vec3  norm = normalize(v_normal.xyz);
    // vec3  lCol = vec3(1.0, 1.0, 1.0);
    vec3  lCol = norm*.5;
    vec3  lPos = vec3(0.,.5,1.);
    float dPow = max(0., dot(lPos, norm));
    vec3  diff = 1.-dPow * lCol;

    vec3  cPos = vec3(0.,0.,1.);
    vec3  vPos = normalize(cPos);
    vec3  refl = normalize(reflect(-lPos, norm));
    float spec = max(0., dot(vPos, refl));
    spec = pow(1.-spec, 10.);

    vec3 light = vec3(0.);
    vec3 mCol  = vec3(0.5451, 0.5451, 0.5451);

    vec3 amb = vec3(.5);

    light = amb;
    light = amb * 0. + diff;
    // light = amb * 0. + diff * 0. + spec;
    // light = amb * .0 + diff * .5 + spec *.5;
    col   = mCol * light;

    return col;
}


void main() {
    vec3 col = m1();
    gl_FragColor = vec4(col, 1.);
    // gl_FragColor = v_normal;
}