#ifdef GL_ES
precision mediump float;
#endif

#define PI 3.14159265359

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;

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

float sdfCirc(vec2 p, float r) {
    // sqrt(pow(p.x, 2.) + pow(p.y, 2.)) - r;
    return length(p) - r;
}

// vec3 viewSDF(vec2 uv, float sdf) {
//     vec3 col = vec3(0.);
//     col  = sdf > 0. ? org : blu;                        // orange and blue
//     col *= 1.-exp(-2.*abs(sdf));                        // black ring
//     col *= .8 + col * .2 * sin(50.*sdf - 4.*u_time);    // waves
//     col  = mix(wht, col, smoothstep(0., .1, abs(sdf))); // white ring
//     return col;
// }

#define thick .04
#define smooth (16. / u_resolution.x)
#define S(x) smoothstep(-smooth, smooth, x)
#define SR(x, y) smoothstep(-smooth * y, smooth * y, x)
#define scalex 5.
#define scaley 5.
#define scx (scalex * PI * 2.)

//Palettes by Inigo Quilez https://iquilezles.org/articles/palettes
vec3 pal( in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d ) {
    return a + b*cos( 6.28318*(c*t+d) );
}
vec3 pal1(in float t) {
    return pal(t, vec3(0.5,0.5,0.5),vec3(0.5,0.5,0.5),vec3(1.0,1.0,1.0),vec3(0.0,0.33,0.67)) ;
}
float rand(vec2 v) {
    return fract(sin(dot(v,vec2(5.11543,71.3177)))*43758.5453);
}
vec2 rand2(vec2 v){
    return vec2(
        fract(sin(dot(v,vec2(5.11543,71.3132)))*43758.5453),
        fract(sin(dot(v,vec2(7.3113,21.5723)))*31222.1234)
        );
}

vec3 eye(vec2 fst, vec2 cst, vec2 mouse) {
    vec3 col = vec3(0.);

    float noise = rand(cst);

    float nt = u_time*2. * (noise+.8) + noise*100.;

    col = vec3(noise);
    // col = vec3(nt);

    return col;
}

vec3 m1() {
    vec2 st = gl_FragCoord.xy/u_resolution.xy;
    vec2 mouse = u_mouse.xy/u_resolution.xy;
    vec3 col = vec3(0.);

    float w = 5.;
    vec2 cell = floor(st * w);
    st = fract(st * w);
    float i = 0.;

    float fsty  = fract(st.y * scaley) - .5;
    float fsty2 = fract(st.y * scaley + .5) - .5;
    float csty  = floor(st.y * scaley);
    float csty2 = floor(st.y * scaley + .5);
    float cstx  = floor(st.x * scalex);
    float cstx2 = floor(st.x * scalex + .5);
    vec2  cst   = vec2(cstx, csty);
    vec2  cst2  = vec2(cstx2, csty2 + 1234.);
    vec2  fst   = vec2(st.x * scx - .5 * PI, fsty);
    vec2  fst2  = vec2(st.x * scx + .5 * PI, fsty2);

    vec2 m1 = mouse - vec2((cstx  + .5)/scalex, (csty  + .5)/scaley);
    vec2 m2 = mouse - vec2((cstx2 + .5)/scalex, (csty2 + .5)/scaley);

    // vec3 col2 = eye(fst, cst, m1);

    // col += dcell(vec3(fsty),     cell, findPos(i++, w));
    // col += dcell(vec3(fsty2),    cell, findPos(i++, w));
    // col += dcell(vec3(csty),     cell, findPos(i++, w));
    // col += dcell(vec3(csty2),    cell, findPos(i++, w));
    // col += dcell(vec3(cstx),     cell, findPos(i++, w));
    // col += dcell(vec3(cstx2),    cell, findPos(i++, w));
    // col += dcell(vec3(cst, 0.),  cell, findPos(i++, w));
    // col += dcell(vec3(cst2, 0.), cell, findPos(i++, w));
    // col += dcell(vec3(fst, 0.),  cell, findPos(i++, w));
    // col += dcell(vec3(fst2, 0.), cell, findPos(i++, w));
    col += dcell(vec3(m1, 0.),   cell, findPos(i++, w));
    col += dcell(vec3(m2, 0.),   cell, findPos(i++, w));
    // col += dcell(col2,           cell, findPos(i++, w));

    // eye function
    // float mouseDown = clamp(u_mouse.z, 0., 1.);
    float noise = rand(cst);

    float nt       = u_time*2.*(noise+.8)+noise*100.;
    float fnt      = floor(nt);
    vec2  noise2   = rand2(cst + vec2(fnt));
    vec2  noise22  = rand2(cst + vec2(fnt+1.));
    float pinoise  = noise2.x  * PI * 2.;
    float pinoise2 = noise22.x * PI * 2.;
    float move     = 1. - (cos(fract(nt)*PI)+1.)/2.;
    move = pow(move, 4.);
    float eyeOpen  = (sin(u_time*2.+noise*100.)+1.)/2.;
    // eyeOpen = mix(eyeOpen, 0., mouseDown);
    eyeOpen = 1.-pow(eyeOpen,3.);

    float cl  = (sin(fst.x)+1.)/2.;
    float cl2 = cl*eyeOpen+fst.y*2.1-.1;
    cl = cl * eyeOpen-fst.y*2.1-.1;
    float cs1 = min(cl-.1, cl2-.1);
    float cs2 = S(cs1);
    cl = S(min(cl, cl2));

    float grad = min(eyeOpen*1.2, 1.);
    vec2 loc = vec2(fract(fst.x/PI/2.+PI*2.)-.53,fst.y*u_resolution.y/u_resolution.x);
    vec2 pin2 = mix(vec2(cos(pinoise),sin(pinoise))*((noise2.y+1.)/2.),
                    vec2(cos(pinoise2),sin(pinoise2))*((noise22.y+1.)/2.),move);
    pin2 *= .25;
    pin2 = mix(pin2, mouse, max(0.-.05, 0.));

    float lloc  = length(loc);
    float irisn = mix(1.,mix(noise2.x,noise22.x,move),.25);
    float iris  = length(loc-pin2*(.5-lloc));
    float irisWhite = length(loc-pin2*(.2-lloc));
    float irisDark = SR(length(loc-pin2*(.4-lloc))-.05*irisn,.5);
    float irisShadow = SR(-irisWhite+.07,15.);
    irisWhite = SR(-irisWhite+.03,1.4);

    vec3 irisColor = irisDark*pal1(irisShadow+nt/10.);
    irisColor = max(irisColor, irisWhite*.9);
    vec3 baseCol = vec3(SR(-lloc+.25,15.));
    baseCol = baseCol+.25*pal1(baseCol.x+nt/10.);
    vec3 finCol = mix(baseCol, irisColor, S(-iris+.15));
    finCol = mix(pal1(noise+nt/10.)*grad,finCol,cs2);
    finCol = min(finCol, cl);


    // col += dcell(vec3(mouseDown), cell, findPos(i++, w));
    col += dcell(vec3(noise), cell, findPos(i++, w));
    // col += dcell(vec3(nt), cell, findPos(i++, w));
    // col += dcell(vec3(fnt), cell, findPos(i++, w));
    col += dcell(vec3(noise2, 0.), cell, findPos(i++, w));
    col += dcell(vec3(noise22, 0.), cell, findPos(i++, w));
    col += dcell(vec3(pinoise), cell, findPos(i++, w));
    col += dcell(vec3(pinoise2), cell, findPos(i++, w));
    col += dcell(vec3(move), cell, findPos(i++, w));
    col += dcell(vec3(eyeOpen), cell, findPos(i++, w));
    col += dcell(vec3(cl), cell, findPos(i++, w));
    col += dcell(vec3(cl2), cell, findPos(i++, w));
    col += dcell(vec3(cs1), cell, findPos(i++, w));
    col += dcell(vec3(cs2), cell, findPos(i++, w));
    col += dcell(vec3(grad), cell, findPos(i++, w));
    col += dcell(vec3(loc, 0.), cell, findPos(i++, w));
    col += dcell(vec3(pin2, 0.), cell, findPos(i++, w));
    col += dcell(vec3(lloc), cell, findPos(i++, w));
    col += dcell(vec3(irisn), cell, findPos(i++, w));
    col += dcell(vec3(iris), cell, findPos(i++, w));
    col += dcell(vec3(irisWhite), cell, findPos(i++, w));
    col += dcell(vec3(irisDark), cell, findPos(i++, w));
    col += dcell(vec3(irisShadow), cell, findPos(i++, w));
    col += dcell(irisColor, cell, findPos(i++, w));
    col += dcell(baseCol, cell, findPos(i++, w));
    col += dcell(finCol, cell, findPos(i++, w));


    return col;
}


void main() {
    vec3 col = m1();

    gl_FragColor = vec4(col, 1.);
}