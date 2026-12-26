// Depth-aware depth of field for three's BokehPass (L43).
// The stock shader blurs a far, out-of-focus pixel with whatever is around it, including a sharp object in front: the object's colour leaks onto the
// background as a soft band with ghost lines (seen above the sleeve in shot 48). Here a sample that is NEARER than the pixel only counts as far as its own blur reaches.
export function depthAwareDof(pass, W, H) {
  const m = pass.materialBokeh; m.uniforms.px = { value: { x: 1 / W, y: 1 / H } }; m.fragmentShader = /* glsl */`
    #include <common>
    varying vec2 vUv; uniform sampler2D tColor; uniform sampler2D tDepth;
    uniform float maxblur; uniform float aperture; uniform float nearClip; uniform float farClip; uniform float focus; uniform float aspect;
    #include <packing>
    float vz( const in vec2 p ) { return - perspectiveDepthToViewZ( unpackRGBAToDepth( texture2D( tDepth, p ) ), nearClip, farClip ); }
    uniform vec2 px; bool okc( const in vec3 c ) { return dot( c, vec3( 1.0 ) ) >= 0.0 && dot( c, vec3( 1.0 ) ) < 90.0; }
    /* a broken pixel (NaN / infinity from the lighting or AO pass) would spread into a white speck; painted dark it was a black dot on white marble (L115). It takes the colour of the nearest healthy neighbour */
    vec3 safe( const in vec2 p ) { vec3 c = texture2D( tColor, p ).rgb; if ( okc( c ) ) return c; for ( int k = 1; k < 5; k ++ ) { float f = float( k ) * 1.5; vec2 d = px * f; c = texture2D( tColor, p + vec2( 0., d.y ) ).rgb; if ( okc( c ) ) return c; c = texture2D( tColor, p - vec2( 0., d.y ) ).rgb; if ( okc( c ) ) return c; c = texture2D( tColor, p + vec2( d.x, 0. ) ).rgb; if ( okc( c ) ) return c; } return vec3( 0.05 ); }
    float near( const in vec2 p ) { return min( vz( p ), min( min( vz( p + vec2( px.x, 0. ) ), vz( p - vec2( px.x, 0. ) ) ), min( vz( p + vec2( 0., px.y ) ), vz( p - vec2( 0., px.y ) ) ) ) ); } /* edge pixels hold a mix of both colours: treat them as the nearer object */
    float coc( const in float z ) { return min( abs( focus - z ) * aperture, maxblur ) * 0.4; }
    void main() {
      float z0 = vz( vUv ), c0 = coc( z0 ); vec3 sum = safe( vUv ); float w = 1.0; vec2 asp = vec2( 1.0, aspect );
      if ( c0 > 0.00025 ) for ( int i = 0; i < 72; i ++ ) {
        float f = float( i ) + 0.5, r = sqrt( f / 72.0 ), a = f * 2.39996323; vec2 p = vUv + vec2( cos( a ), sin( a ) ) * r * c0 * asp;
        float z = near( p ), k = 1.0; if ( z < z0 - 0.02 * z0 ) k = smoothstep( 0.6, 1.1, coc( z ) / max( r * c0, 1e-6 ) );
        sum += safe( p ) * k; w += k; }
      gl_FragColor = vec4( sum / w, 1.0 ); }`; m.needsUpdate = true; return pass; }
