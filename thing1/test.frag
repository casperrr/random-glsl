#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;

float plot(vec2 uv, float l){
    float width = 0.01;
    return step(l-width/2., uv.y) - step(l+width/2., uv.y);
}

float plot2(vec2 uv, float l){
    float width = 0.02;
    return smoothstep(l-width, l, uv.y) - smoothstep(l, l+width, uv.y);
}


void main() {
    vec2 uv = gl_FragCoord.xy/u_resolution;


    // float y = uv.x; // y = x;
    // float y = pow(uv.x, 2.0); // y = x^2;
    // float y = step((sin(u_time)+1.)/2.,uv.x);
    // float t = sin(u_time)/2.;
    // float y = smoothstep(0.2+t, 0.8+t, uv.x);
    // float y = sin(uv.x*u_time*10.)*0.5+0.5;
    float y = sin(uv.x*3.14*4.+u_time)*0.5+0.5;
    // float y = abs(sin(uv.x*3.14*4.+u_time))*0.5+0.25;
    // float y = ceil(sin(uv.x*3.14*4.+u_time))*0.5+0.25;

    vec3 color = vec3(y);
    float line = plot2(uv, y);

    color = (1.-line)*color+line*vec3(0.,1.,0.);

    gl_FragColor = vec4(color, 1.0);
    // gl_FragColor = vec4(uv, 0.0, 1.0);
}