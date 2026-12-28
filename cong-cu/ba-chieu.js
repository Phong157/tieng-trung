// Nguồn của ba-chieu.min.js: gom phần cần dùng của three.js vào biến B3.
// npm i three@0.186 esbuild && npx esbuild ba-chieu.js --bundle --minify --format=iife --global-name=B3 --legal-comments=eof --outfile=../ba-chieu.min.js
export { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Object3D, Vector3, Quaternion, Matrix4, DirectionalLight, HemisphereLight, AmbientLight,
  BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial,
  Box3, PMREMGenerator, ShaderChunk, ACESFilmicToneMapping, NoToneMapping, RepeatWrapping, DoubleSide, CanvasTexture, Texture, SRGBColorSpace, PCFShadowMap } from 'three';
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
