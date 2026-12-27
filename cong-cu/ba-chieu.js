// Nguồn của ba-chieu.min.js: gom phần cần dùng của three.js và three-vrm vào biến B3.
// npm i three@0.186 @pixiv/three-vrm@3.7.0 esbuild && npx esbuild ba-chieu.js --bundle --minify --format=iife --global-name=B3 --legal-comments=eof --outfile=../ba-chieu.min.js
export { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Object3D, Vector3, Quaternion, Matrix4, DirectionalLight, HemisphereLight, AmbientLight,
  BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial,
  CanvasTexture, Texture, SRGBColorSpace, PCFShadowMap } from 'three';
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
