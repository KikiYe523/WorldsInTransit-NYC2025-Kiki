import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import gsap from "gsap";

import tunnelVideo from "./assets/tunnel.mp4";
import bgMusic from "./assets/train.MP3";
import Model from "./model";


import { HDRI } from "./environment";
import { postprocessing } from "./postprocessing";
import {
  addTopLight,
  addRightLight,
  addBackLight,
  addLeftLight,
  addCeilingLight,
} from "./addLight";

const app = document.querySelector("#app");


const videoContainer = document.createElement("div");
videoContainer.className = "video-container";
app.appendChild(videoContainer);


const video = document.createElement("video");
video.src = tunnelVideo;
video.className = "intro-video";
video.muted = false;
video.playsInline = true;
video.preload = "auto";
video.loop = false;
videoContainer.appendChild(video);


const textOverlay = document.createElement("div");
textOverlay.className = "text-overlay";
textOverlay.innerHTML = `
  <div class="text-content">
    <div class="text-line-1">Worlds in Transit:</div>
    <div class="text-line">The NYC Line</div>
  </div>
`;
videoContainer.appendChild(textOverlay);

const textOverlay2 = document.createElement("div");
textOverlay2.className = "text-overlay2";
textOverlay2.innerHTML = `
  <div class="text-content2">
    <a href="https:
  </div>
`;
videoContainer.appendChild(textOverlay2);

const darkOverlay = document.createElement("div");
darkOverlay.className = "dark-overlay";
videoContainer.appendChild(darkOverlay);


const clickHint = document.createElement("div");
clickHint.className = "click-hint";
clickHint.textContent = "Click around!";
app.appendChild(clickHint);


const backButton = document.createElement("button");
backButton.className = "back-button";
backButton.textContent = "← Back";
app.appendChild(backButton);


const backgroundMusic = document.createElement("audio");
backgroundMusic.src = bgMusic;
backgroundMusic.loop = true;
backgroundMusic.volume = 0.3; 


const musicToggle = document.createElement("button");
musicToggle.className = "music-toggle";
app.appendChild(musicToggle);


const scene = new THREE.Scene();








const camera = new THREE.PerspectiveCamera(
  45, 
  window.innerWidth / window.innerHeight, 
  1, 
  1000 
);





const originalCameraPosition = {
  x: -8.05026401650122,
  y: 0.9654609201973157,
  z: 45.40329366852605,
};





const originalControlsTarget = {
  x: -1.6749705952156946,
  y: 0.4272720408585716,
  z: -0.3239999328506802,
};
camera.position.set(
  originalCameraPosition.x,
  originalCameraPosition.y,
  originalCameraPosition.z
);


const meshes = {};
const lights = {};
const mixers = [];


const clock = new THREE.Clock();


let composer = null;


const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);



renderer.toneMapping = THREE.ACESFilmicToneMapping;

renderer.domElement.className = "threejs-canvas";
renderer.domElement.style.opacity = "0";
app.appendChild(renderer.domElement);

scene.background = HDRI();
scene.backgroundIntensity = 0.45;


const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;



controls.dampingFactor = 0.05;
controls.target.set(
  originalControlsTarget.x,
  originalControlsTarget.y,
  originalControlsTarget.z
);

init();
function init() {
  
  
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);

  
  
  
  
  
  
  lights.top = addTopLight();
  scene.add(lights.top);
  const helper = new THREE.DirectionalLightHelper(lights.top, 5);
  
  
  
  
  
  lights.right = addRightLight();
  scene.add(lights.right);
  const helper3 = new THREE.DirectionalLightHelper(lights.right, 5);
  
  lights.left = addLeftLight();
  scene.add(lights.left);
  const helper4 = new THREE.DirectionalLightHelper(lights.left, 5);
  
  const box = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
  const cube = new THREE.Mesh(box, material);
  scene.add(cube);
  cube.visible = false;
  cube.position.set(0, 25, 0);
  lights.bottom = addCeilingLight();
  lights.bottom.target = cube;
  scene.add(lights.bottom);
  const helper5 = new THREE.DirectionalLightHelper(lights.bottom, 5);
  
  
  
  composer = postprocessing(scene, camera, renderer);

  
  instances();
  
  
  
  
  
  
  
  
  
  resize();
  animate();
}
let train = null;
let shoes = null;
function instances() {
  const Bagel = new Model({
    name: "car1",
    url: "test6.glb",
    meshes: meshes,
    scene: scene,
    scale: new THREE.Vector3(0.1, 0.1, 0.1),
    position: new THREE.Vector3(0, -8, 50),
    
  });
  Bagel.init();
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
}






































let isTransitioning = false;

let darkOverlayTimer = null;
let transitionTimer = null;
let hideVideoTimer = null;


function showClickHintAndBackButton() {
  
  clickHint.classList.add("visible");
  clickHint.classList.add("blinking");

  
  setTimeout(() => {
    clickHint.classList.remove("visible", "blinking");
  }, 2000);

  
  setTimeout(() => {
    backButton.classList.add("visible");
    musicToggle.classList.add("visible");
  }, 200);

  
  backgroundMusic.play().catch((err) => {
    console.error("背景音乐播放失败:", err);
  });
}


backButton.addEventListener("click", () => {
  
  if (darkOverlayTimer) clearTimeout(darkOverlayTimer);
  if (transitionTimer) clearTimeout(transitionTimer);
  if (hideVideoTimer) clearTimeout(hideVideoTimer);
  darkOverlayTimer = null;
  transitionTimer = null;
  hideVideoTimer = null;

  
  backButton.classList.remove("visible");
  musicToggle.classList.remove("visible");

  
  backgroundMusic.pause();
  backgroundMusic.currentTime = 0;
  musicToggle.classList.remove("muted");

  
  renderer.domElement.style.transition = "opacity 1s ease-in-out";
  renderer.domElement.style.opacity = "0";

  
  darkOverlay.classList.remove("active");
  
  void darkOverlay.offsetWidth;

  
  videoContainer.style.display = "block";
  videoContainer.classList.remove("fade-out");
  videoContainer.style.opacity = "1";

  
  video.currentTime = 0;
  video.pause();

  
  textOverlay.classList.remove("zooming", "blinking");
  void textOverlay.offsetWidth; 
  textOverlay.classList.add("blinking");

  
  isTransitioning = false;
});


musicToggle.addEventListener("click", () => {
  if (backgroundMusic.paused) {
    backgroundMusic.play().catch((err) => {
      console.error("背景音乐播放失败:", err);
    });
    musicToggle.classList.remove("muted");
  } else {
    backgroundMusic.pause();
    musicToggle.classList.add("muted");
  }
});


function startTextBlink() {
  textOverlay.classList.add("blinking");
}


textOverlay.addEventListener("click", () => {
  if (isTransitioning) return;
  isTransitioning = true;

  
  textOverlay.classList.remove("blinking");
  textOverlay.classList.add("zooming");

  
  video.play().catch((err) => {
    console.error("视频播放失败:", err);
  });

  
  setTimeout(() => {
    darkOverlay.classList.add("active");
  }, 4000); 

  
  setTimeout(() => {
    videoContainer.classList.add("fade-out");
    renderer.domElement.style.transition = "opacity 2s ease-in-out";
    renderer.domElement.style.opacity = "1";

    
    setTimeout(() => {
      videoContainer.style.display = "none";
      video.pause();

      
      showClickHintAndBackButton();
    }, 2000);
  }, 5000);
});


video.addEventListener("loadedmetadata", () => {
  
  video.currentTime = 0;
});

video.addEventListener("loadeddata", () => {
  
  startTextBlink();
});


video.addEventListener("seeked", () => {
  
  if (video.currentTime === 0 && video.paused) {
    startTextBlink();
  }
});







function openCustomPage(parentName) {
  
  const pageNumber = parentName.replace("glb", "");
  
  
  const pageUrl = `${import.meta.env.VITE_PAGE_URL_PREFIX}/page${pageNumber}/index.html`;
  window.open(pageUrl, "_blank");
  
  backgroundMusic.pause();
}


const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();


const allowedNames = ["1glb", "2glb", "3glb", "4glb", "5glb", "6glb", "7glb"];


let cameraAnimating = false;
let currentHoveredModel = null;
let cameraAnimation = null;
let controlsAnimation = null;
let hoverStayTimer = null; 
let timerStarted = false; 
const HOVER_STAY_DURATION = 2000; 


function findAllowedParent(object) {
  let currentObject = object;
  while (currentObject) {
    console.log("Checking object name:", currentObject.name, "| Type:", currentObject.type); 
    if (allowedNames.includes(currentObject.name)) {
      console.log("Found allowed parent:", currentObject.name); 
      return currentObject;
    }
    currentObject = currentObject.parent;
  }
  console.log("No allowed parent found"); 
  return null;
}


function moveCameraToModel(modelObject) {
  if (cameraAnimating) {
   
    return;
  }
  cameraAnimating = true;
  currentHoveredModel = modelObject;

  const modelIndex = allowedNames.indexOf(modelObject.name);
  if (modelIndex === -1 || modelIndex >= aimPointList.length) {
    console.warn(`Model ${modelObject.name} not found in allowed names or no corresponding aim point`);
    cameraAnimating = false;
    return;
  }
  const targetAimPoint = aimPointList[modelIndex];
  const targetCameraPosition = targetAimPoint.cameraPos;
  const targetControlsPosition = targetAimPoint.controlsTar;

  cameraAnimation = gsap.to(camera.position, {
    x: targetCameraPosition.x,
    y: targetCameraPosition.y,
    z: targetCameraPosition.z,
    duration: 1.5,
    ease: "power2.inOut",
  });

  controlsAnimation = gsap.to(controls.target, {
    x: targetControlsPosition.x,
    y: targetControlsPosition.y,
    z: targetControlsPosition.z,
    duration: 1.5,
    ease: "power2.inOut",
    onUpdate: () => {
      controls.update();
    },
    onComplete: () => {
      cameraAnimating = false;
      console.log("Camera animation completed, model:", currentHoveredModel?.name);
    },
  });
}


function resetCamera() {
  if (cameraAnimating) {
    return;
  }

  cameraAnimating = true;
  currentHoveredModel = null;

  cameraAnimation = gsap.to(camera.position, {
    x: originalCameraPosition.x,
    y: originalCameraPosition.y,
    z: originalCameraPosition.z,
    duration: 1.5,
    ease: "power2.inOut",
  });

  controlsAnimation = gsap.to(controls.target, {
    x: originalControlsTarget.x,
    y: originalControlsTarget.y,
    z: originalControlsTarget.z,
    duration: 1.5,
    ease: "power2.inOut",
    onUpdate: () => {
      controls.update();
    },
    onComplete: () => {
      cameraAnimating = false;
    },
  });
}
const aimPointList = [
  {
    cameraPos: {
      x: -8.84133050940818,
      y: -0.15085584631046345,
      z: 28.726136842222772,
    },
    controlsTar: {
      x: -21.474445594177123,
      y: -6.938334837880749,
      z: 8.309682794190072,
    },
  },
  {
    cameraPos: {
      x: 2.174742671100911,
      y: 14.491229620239004,
      z: -51.155613738792,
    },
    controlsTar: {
      x: -1.8380931482796188,
      y: 14.724437053057889,
      z: -58.47778699252439,
    },
  },
  {
    cameraPos: {
      x: 7.304506645734044,
      y: 7.095849899629107,
      z: 8.487616363992055,
    },
    controlsTar: {
      x: 50.06145816474451,
      y: 9.602224811316013,
      z: -8.760008840275338,
    },
  },
  {
    cameraPos: {
      x: 2.235985083604393,
      y: -1.5117328445648395,
      z: -22.116750312709247,
    },
    controlsTar: {
      x: 3.5897410731741757,
      y: -1.8822068498811049,
      z: -23.91067877996713,
    },
  },
  {
    cameraPos: {
      x: 2.8723636800499612,
      y: 0.06395910682135053,
      z: -46.661116140696556,
    },
    controlsTar: {
      x: -5.1244524209959685,
      y: -5.076432020957328,
      z: -64.62231269817825,
    },
  },
  {
    cameraPos: {
      x: 13.27290968255592,
      y: 8.202578049968306,
      z: -20.50398689078158,
    },
    controlsTar: {
      x: 49.468901705029545,
      y: 6.936469589421419,
      z: -38.10854139678713,
    },
  },
  {
    cameraPos: {
      x: 8.864522730320381,
      y: -0.33729229087212964,
      z: 28.209153408294775,
    },
    controlsTar: {
      x: 62.94904398993956,
      y: -15.358766086878651,
      z: -20.812311434720975,
    },
  },
];

renderer.domElement.addEventListener("mousemove", (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(scene.children, true);

  if (intersects.length > 0) {
    const hoveredObject = intersects[0].object;
    const allowedParent = findAllowedParent(hoveredObject);

    if (allowedParent) {
      
      if (hoverStayTimer) {
        console.log("Mouse back on model, clearing timer"); 
        clearTimeout(hoverStayTimer);
        hoverStayTimer = null;
        timerStarted = false;
      }

      
      if (currentHoveredModel !== allowedParent && !cameraAnimating) {
        moveCameraToModel(allowedParent);
      } else if (!cameraAnimating) {
        
        currentHoveredModel = allowedParent;
      }
      return;
    }
  }

  
  if (currentHoveredModel !== null && !cameraAnimating && !timerStarted) {
    console.log("Mouse left model, starting timer..."); 
    timerStarted = true;

    
    hoverStayTimer = setTimeout(() => {
      console.log("Timer triggered, resetting camera..."); 
      currentHoveredModel = null;
      resetCamera();
      hoverStayTimer = null;
      timerStarted = false;
    }, HOVER_STAY_DURATION);
  } else if (cameraAnimating) {
    
    
    if (hoverStayTimer) {
      clearTimeout(hoverStayTimer);
      hoverStayTimer = null;
      timerStarted = false;
    }
  }
});


renderer.domElement.addEventListener("click", (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  
  const intersects = raycaster.intersectObjects(scene.children, true);
  console.log("触发了", intersects.length);
  if (intersects.length > 0) {
    
    const clickedObject = intersects[0].object;
    const allowedParent = findAllowedParent(clickedObject);

    
    if (allowedParent) {
      
      openCustomPage(allowedParent.name);
      console.log("Clicked position:", intersects[0]);
      console.log("Clicked model:", allowedParent.name);
    } else {
      console.log("Clicked object parent not in allowed list");
    }
  }
});


function animate() {
  requestAnimationFrame(animate);

  
  controls.update();

  
  

  
  composer.composer.render();

  
  
}








function resize() {
  window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    if (composer) {
      composer.composer.setSize(window.innerWidth, window.innerHeight);
      if (composer.smaa) {
        composer.smaa.setSize(window.innerWidth, window.innerHeight);
      }
    }
  });
}

animate();

window.addEventListener("dblclick", (event) => {
  console.log(camera.position);
  console.log(controls.target);
});

