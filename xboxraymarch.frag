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

#define NUM_OF_STEPS 128.
#define MIN_DIST_TO_SDF .001
#define MAX_DIST_TO_TRAVEL 64.
#define K .5

float opSmoothUnion(float d1, float d2, float k) {
    float h = clamp(.5+.5*(d2-d1)/k,0.,1.);
    return mix(d2,d1,h)-k*h*(1.-h);
}

float sdfPlane(vec3 p, vec3 n, float h) {
    return dot(p,n)+h;
}

float sdfSphere(vec3 p, vec3 c, float r) {
    return length(p-c)-r;
}

// float map(vec3 p) {
//     float radius = .75;
//     vec3 center = vec3(0.);

//     center = vec3(0., -.25+sin(u_time)*1.9, 0.);

//     float sphere = sdfSphere(p, center, radius);
//     float m = sphere;

//     float s2 = sdfSphere(p, vec3(0.,.5,0.), .5);
//     m = opSmoothUnion(sphere, s2, .3);

//     // float h = 1.;
//     // vec3 normal = vec3(0.,1.,0.);
//     // float plane = sdfPlane(p, normal, h);
//     // m = min(sphere, plane);

//     // m = opSmoothUnion(m, plane, .7);

//     return m;
// }

float hash(float n) {
    return fract(sin(n) * 43758.5453123);
}

vec3 hash3(float n) {
    return vec3(
        hash(n),
        hash(n + 1.0),
        hash(n + 2.0)
    );
}

// float map(vec3 p) {
//     vec3  pos = vec3(0.);
//     float rad = abs(sin(u_time*4.+(u_time*.3)+.3)*.15+.5);
//     float f1 = sdfSphere(p, pos, rad);
//     float m = f1;

//     rad = .1;
//     pos = vec3(sin(u_time)*.3, cos(u_time*3.)*.8, 0.);
//     float f2 = sdfSphere(p, pos, rad);
//     m = opSmoothUnion(m, f2, .9);

//     rad = .1;
//     pos = vec3(sin(u_time*2.)*.5, cos(u_time*3.)*.8, sin(u_time*.5)*.3);
//     float f3 = sdfSphere(p, pos, rad);
//     m = opSmoothUnion(m, f3, .9);

//     rad = .1;
//     pos = vec3(sin(u_time*6.)*.3, cos(u_time*8.)*.9, sin(u_time*.2)*.1);
//     float f4 = sdfSphere(p, pos, rad);
//     m = opSmoothUnion(m, f4, .9);

//     return m;
// }

float map(vec3 p) {
    vec3 pos = vec3(0.);
    float rad = abs(sin(u_time*4.+(u_time*.3)+.3)*.15+.5);
    float m = sdfSphere(p, pos, rad); // main sphere
    const int BALLS = 8;
    for (int i = 0; i < BALLS; i++) {
        float fi = float(i);
        vec3 r = hash3(fi * 10.0);
        float rad = 0.05 + r.x * 0.1;
        vec3 pos = vec3(
            sin(u_time * (1.0 + r.x * 9.0) + r.y * 9.28) * (0.2 + r.z * 0.9),
            cos(u_time * (1.0 + r.y * 9.0) + r.x * 9.28) * (0.3 + r.x * 0.9),
            sin(u_time * (1.0 + r.z * 9.0) + r.y * 9.28) * (0.2 + r.y * 0.5)
        );
        float f = sdfSphere(p, pos, rad);
        m = opSmoothUnion(m, f, 0.65);
    }
    return m;
}

vec3 getNormal(vec3 p) {
    vec2 d = vec2(.01, 0.);
    float gx = map(p+d.xyy)-map(p-d.xyy);
    float gy = map(p+d.yxy)-map(p-d.yxy);
    float gz = map(p+d.yyx)-map(p-d.yyx);
    vec3 normal = vec3(gx,gy,gz);
    return normalize(normal);
}

float rayMarch(vec3 ro, vec3 rd, float maxDistToTravel) {
    float dist = 0.;
    for (float i = 0.; i < NUM_OF_STEPS; i++) {
        vec3 currentPos = ro + rd * dist;
        float distToSdf = map(currentPos);
        if (distToSdf < MIN_DIST_TO_SDF) break;
        dist += distToSdf;
        if (dist > maxDistToTravel) break;
    }
    return dist;
}

vec3 render(vec2 uv) {
    vec3 col = vec3(0.);

    // ro -> ray origin
    // rd -> ray direction
    vec3 ro = vec3(0.,0.,-2.);
    vec3 rd = vec3(uv, 1.);

    float dist = rayMarch(ro, rd, MAX_DIST_TO_TRAVEL);

    if (dist < MAX_DIST_TO_TRAVEL) {
        col = vec3(1.);

        // calc normals
        vec3 p = ro + rd * dist;
        vec3 normal = getNormal(p);
        col = normal;

        // add lighting using normals (phong)
        vec3 lightColor = vec3(0.0, 1.0, 0.1333);
        // vec3 lightSource = vec3(2.5, 2.5, -1.);
        vec3 lightSource = vec3(0.,0.,-2.);
        float diffuseStrength = max(0., dot(normalize(lightSource),normal));
        vec3 diffuse = lightColor * diffuseStrength;

        vec3 viewSource = normalize(ro);
        vec3 reflectSource = normalize(reflect(-lightSource, normal));
        float specularStrength = max(0., dot(viewSource, reflectSource));
        specularStrength = pow(specularStrength, 64.);
        vec3 specular = specularStrength * lightColor;

        vec3 lighting = diffuse * .75 + specular * .9;
        col = lighting;

        // add shadows
        vec3 lightDirection = normalize(lightSource);
        float distToLightSource = length(lightSource - p);
        ro = p + normal * .1;
        rd = lightDirection;
        float dist = rayMarch(ro, rd, distToLightSource);
        if (dist < distToLightSource) {
            col = col * vec3(.15);
        }

        // gamma correction
        col = pow(col, vec3(1./2.2));
    }

    return col;
}

vec3 m1() {
    // vec2 uv = gl_FragCoord.xy/u_resolution.xy;
    vec2 uv = 2. * gl_FragCoord.xy / u_resolution.xy - 1.;
    vec3 col = vec3(0.);


    col = render(uv);
    // col = vec3(uv, 0.);
    return col;
}


void main() {
    vec3 col = m1();
    gl_FragColor = vec4(col, 1.);
}