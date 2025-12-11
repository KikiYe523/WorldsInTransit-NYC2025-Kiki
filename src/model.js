
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler";
import {
  Color,
  AnimationMixer,
  PointsMaterial,
  Points,
  MeshMatcapMaterial,
  TextureLoader,
  Vector3,
  BufferGeometry,
  Float32BufferAttribute,
  AdditiveBlending,
  MeshBasicMaterial,
  Group,
  Mesh,
} from "three";
import * as THREE from "three";

export default class Model {

  constructor(obj) {
   
    this.name = obj.name;
    this.meshes = obj.meshes;
    this.file = obj.url;
    this.scene = obj.scene;

    this.loader = new GLTFLoader();
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath("./draco/");
    this.loader.setDRACOLoader(this.dracoLoader);
    this.textureLoader = new TextureLoader();
    
    this.animations = obj.animationState || false;
    this.replaceMaterials = obj.replace || false;
    
    this.mixer = null;
    this.mixers = obj.mixers;
    
    this.scale = obj.scale || new Vector3(1, 1, 1);
    this.position = obj.position || new Vector3(0, 0, 0);
    this.rotation = obj.rotation || new Vector3(0, 0, 0);
    this.palette = [
      new Color("#FAAD80"),
      new Color("#FF6767"),
      new Color("#FF3D68"),
      new Color("#A73489"),
    ];
    this.callback = obj.callback;
  }
  init() {
    
    this.loader.load(this.file, (gltf) => {
      this.mesh = gltf.scene.children[0];
      
      
      if (this.animations) {
        this.mixer = new AnimationMixer(gltf.scene);
        gltf.animations.forEach((clip) => {
          this.mixer.clipAction(clip).play();
        });
        this.mixers.push(this.mixer);
      }
      gltf.scene.traverse((child) => {
        if (child.isMesh && child.name === "Lights_lights_0") {
          child.material.emissive = new THREE.Color(0xffffff);
          child.material.emissiveIntensity = 2;
          console.log("2323");
        }
      });
      
      this.meshes[`${this.name}`] = gltf.scene;
      this.meshes[`${this.name}`].position.set(
        this.position.x,
        this.position.y,
        this.position.z
      );
      this.meshes[`${this.name}`].scale.set(
        this.scale.x,
        this.scale.y,
        this.scale.z
      );
      this.meshes[`${this.name}`].rotation.set(
        this.rotation.x,
        this.rotation.y,
        this.rotation.z
      );
      this.meshes[`${this.name}`].userData.groupName = this.name;
      if (this.callback) {
        this.callback(this.meshes[`${this.name}`]);
      }
      this.scene.add(this.meshes[`${this.name}`]);
    });
  }
 
}
