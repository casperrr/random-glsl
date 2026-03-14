#ifdef GL_ES
precision mediump float;
#endif

#define PI 3.14159265359

uniform vec2 u_resolution;

float plot(vec2 st, float pct, float w) {
    return step(pct-w/2., st.y) - step(pct+w/2., st.y);
}

float easeInSine(float x) {
    return 1. - cos((x * PI)/2.);
}
float easeOutSine(float x) {
    return sin(x*PI/2.);
}
float easeInOutSine(float x) {
    return -(cos(PI * x) - 1.) / 2.;
}
float easeInQuad(float x, float q) {
    return pow(x, q);
}
float easeOutQuad(float x, float q) {
    return 1.-pow(1.-x, q);
}

vec3 colA = vec3(1., 0., .5);
vec3 colB = vec3(0., .7, 1.);

void main() {
    vec2 st = gl_FragCoord.xy/u_resolution;
    vec3 pink = vec3(1., 0., .5);

    float y = st.x;

    // y = pow(y, 4.);

    // y = easeInSine(y);
    // y = easeOutSine(y);
    // y = easeInOutSine(y);
    y = easeInQuad(y, 8.);
    // y = easeOutQuad(y, 8.);

    float line = plot(st, y, .005); // create plot x = y
    vec3 lineCol = line * pink; // make it pink

    vec3 color = vec3(y); // bg = x
    // vec3 color = mix(colA, colB, y);
    color = color * vec3(1.-line); // subtract line
    color = color + lineCol; // add line color

    gl_FragColor = vec4(color, 1.);
}