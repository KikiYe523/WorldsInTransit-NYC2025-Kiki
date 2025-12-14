import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
gsap.registerPlugin(SplitText);

export default class InfiniteGrid {
  constructor({ el, sources, data, originalSize }) {
    this.$container = el;
    this.sources = sources;
    this.data = data;
    this.originalSize = originalSize;

    this.scroll = {
      ease: 0.06,
      current: { x: 0, y: 0 },
      target: { x: 0, y: 0 },
      last: { x: 0, y: 0 },
      delta: { x: { c: 0, t: 0 }, y: { c: 0, t: 0 } },
    };

    this.isDragging = false;
    this.drag = { startX: 0, startY: 0, scrollX: 0, scrollY: 0 };

    this.mouse = {
      x: { t: 0.5, c: 0.5 },
      y: { t: 0.5, c: 0.5 },
      press: { t: 0, c: 0 },
    };

    this.items = [];
    this.modelItems = [];

    
    this.detailPanel = null;
    this.closeButton = null;
    this.isDetailOpen = false;
    this.activeItem = null;
    this.activeItemOriginalState = null;
    this.isAnimating = false; 
    this.textAnimations = null; 

    this.onResize = this.onResize.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
    this.render = this.render.bind(this);
    this.onItemClick = this.onItemClick.bind(this);
    this.onPanelMouseLeave = this.onPanelMouseLeave.bind(this);
    this.onCloseButtonClick = this.onCloseButtonClick.bind(this);

    window.addEventListener("resize", this.onResize);
    window.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("mousemove", this.onMouseMove);
    this.$container.addEventListener("mousedown", this.onMouseDown);
    window.addEventListener("mouseup", this.onMouseUp);

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("visible", entry.isIntersecting);
      });
    });

    
    this.createVideoBackground();

    this.onResize();
    this.render();
    this.initIntro();
    this.intro();
    this.createDetailPanel();
  }

  /**
   * 为某个容器创建 3D 模型渲染（model 类型元素）
   * src 建议使用 public 下的路径，例如：/model/cat.glb
   */
  createModelInItem(container, src) {
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 0, 3);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true, 
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    

    container.appendChild(renderer.domElement);

    
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.minDistance = 1;
    controls.maxDistance = 10;

    
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5);
    scene.add(hemiLight);

    
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(2, 5, 5);
    dirLight.castShadow = false;
    scene.add(dirLight);

    
    const backLight = new THREE.DirectionalLight(0xffffff, 0.4);
    backLight.position.set(-3, -2, -3);
    scene.add(backLight);

    
    
    

    const modelInfo = {
      scene,
      camera,
      renderer,
      controls,
      axesHelper: null,
      model: null,
    };

    console.log("[InfiniteGrid] start loading model:", src);

    const loader = new GLTFLoader();
    loader.load(
      src,
      (gltf) => {
        console.log("[InfiniteGrid] model loaded:", src);
        const model = gltf.scene;

        
        const pivot = new THREE.Group();
        scene.add(pivot);
        pivot.add(model);

        
        const box = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        box.getCenter(center);
        model.position.sub(center); 

        
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxSize = Math.max(size.x, size.y, size.z);
        const dist = camera.position.length();
        const fov = (camera.fov * Math.PI) / 180;
        const targetSize = Math.tan(fov / 2) * dist * 2;
        const scale = (targetSize * 0.6) / maxSize; 
        pivot.scale.setScalar(scale);

        
        pivot.position.set(0, 0, 0);

        modelInfo.model = pivot;
      },
      undefined,
      (error) => {
        console.error("[InfiniteGrid] Error loading model:", src, error);
      }
    );

    return modelInfo;
  }

  createVideoBackground() {
    
    this.videoBg = document.createElement("video");
    this.videoBg.src = `${import.meta.env.VITE_MODEL_PATH_PREFIX}/bg/bg3.mov`;
    this.videoBg.className = "hero-background-video";
    this.videoBg.autoplay = true;
    this.videoBg.loop = true;
    this.videoBg.muted = false;
    this.videoBg.playsInline = true;
    this.videoBg.preload = "auto";
    this.videoBg.volume = 0.3; 

    
    this.$container.insertBefore(this.videoBg, this.$container.firstChild);
  }

  initIntro() {
    this.introItems = [
      ...this.$container.querySelectorAll(".item-wrapper"),
    ].filter((item) => {
      const rect = item.getBoundingClientRect();
      return (
        rect.x > -rect.width &&
        rect.x < window.innerWidth + rect.width &&
        rect.y > -rect.height &&
        rect.y < window.innerHeight + rect.height
      );
    });
    this.introItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const x = -rect.x + window.innerWidth * 0.5 - rect.width * 0.5;
      const y = -rect.y + window.innerHeight * 0.5 - rect.height * 0.5;
      gsap.set(item, { x, y });
    });
  }

  intro() {
    gsap.to(this.introItems.reverse(), {
      duration: 2,
      ease: "expo.inOut",
      x: 0,
      y: 0,
      stagger: 0.05,
    });
  }

  onResize() {
    this.winW = window.innerWidth;
    this.winH = window.innerHeight;

    
    this.tileSize = {
      w: this.originalSize.w,
      h: this.originalSize.h,
    };

    this.scroll.current = { x: 0, y: 0 };
    this.scroll.target = { x: 0, y: 0 };
    this.scroll.last = { x: 0, y: 0 };

    
    const videoBg = this.$container.querySelector(".hero-background-video");
    this.$container.innerHTML = "";

    
    if (videoBg) {
      this.$container.insertBefore(videoBg, this.$container.firstChild);
    } else if (this.videoBg) {
      this.$container.insertBefore(this.videoBg, this.$container.firstChild);
    }

    
    const resolveAssetSrc = (src) => {
      if (typeof src !== "string") return src;
      
      
      if (src.startsWith("../../static/")) {
        return src.replace("../../", "/src/");
      }
      return src;
    };

    const baseItems = this.data.map((d, i) => {
      
      const source = this.sources[i % this.sources.length];

      
      let inferredType = "image";
      if (!source.type && typeof source.src === "string") {
        const lower = source.src.toLowerCase();
        if (
          lower.endsWith(".mp4") ||
          lower.endsWith(".webm") ||
          lower.endsWith(".mov")
        ) {
          inferredType = "video";
        }
      }

      return {
        type: source.type || inferredType, 
        src: resolveAssetSrc(source.src),
        caption: source.caption,
        x: d.x,
        y: d.y,
        w: d.w,
        h: d.h,
      };
    });

    this.items = [];
    this.modelItems = [];
    const repsX = [0, this.tileSize.w];
    const repsY = [0, this.tileSize.h];

    baseItems.forEach((base) => {
      repsX.forEach((offsetX) => {
        repsY.forEach((offsetY) => {
          const el = document.createElement("div");
          el.classList.add("item");
          el.style.width = `${base.w}px`;

          const wrapper = document.createElement("div");
          wrapper.classList.add("item-wrapper");
          el.appendChild(wrapper);

          const itemImage = document.createElement("div");
          itemImage.classList.add("item-image");
          itemImage.style.width = `${base.w}px`;
          itemImage.style.height = `${base.h}px`;
          wrapper.appendChild(itemImage);

          let img = null;
          let videoEl = null;
          let modelInfo = null;

          if (base.type === "model") {
            
            modelInfo = this.createModelInItem(itemImage, base.src);
            this.modelItems.push(modelInfo);
          } else if (base.type === "video") {
            
            videoEl = document.createElement("video");
            videoEl.src = base.src; 
            videoEl.autoplay = false;
            videoEl.loop = true;
            videoEl.muted = true; 
            videoEl.playsInline = true;
            videoEl.preload = "auto"; 
            videoEl.classList.add("item-video");

            console.log(
              "[InfiniteGrid] Creating video element with src:",
              base.src
            );

            itemImage.appendChild(videoEl);

            
            const showFirstFrame = () => {
              console.log(
                "[InfiniteGrid] showFirstFrame called, readyState:",
                videoEl.readyState
              );

              
              if (videoEl.readyState >= 2) {
                
                console.log(
                  "[InfiniteGrid] Video ready, attempting to show first frame"
                );

                
                const playPromise = videoEl.play();
                if (playPromise && typeof playPromise.then === "function") {
                  playPromise
                    .then(() => {
                      console.log(
                        "[InfiniteGrid] Video played successfully, pausing now"
                      );
                      
                      setTimeout(() => {
                        videoEl.pause();
                        try {
                          videoEl.currentTime = 0.1;
                        } catch (_) {}
                      }, 50);
                    })
                    .catch((err) => {
                      console.error("[InfiniteGrid] Video play failed:", err);
                      
                      try {
                        videoEl.currentTime = 0.1;
                      } catch (_) {}
                    });
                } else {
                  console.log(
                    "[InfiniteGrid] No promise returned, pausing directly"
                  );
                  videoEl.pause();
                }
              } else {
                console.log(
                  "[InfiniteGrid] Video not ready yet, readyState:",
                  videoEl.readyState
                );
              }
            };

            
            videoEl.addEventListener("error", (e) => {
              console.error("[InfiniteGrid] Video loading error:", {
                src: base.src,
                error: e,
                videoError: videoEl.error,
              });
            });

            
            videoEl.addEventListener(
              "loadedmetadata",
              () => {
                console.log(
                  "[InfiniteGrid] loadedmetadata event fired for:",
                  base.src
                );
              },
              { once: true }
            );

            videoEl.addEventListener(
              "loadeddata",
              () => {
                console.log(
                  "[InfiniteGrid] loadeddata event fired for:",
                  base.src
                );
                showFirstFrame();
              },
              { once: true }
            );

            videoEl.addEventListener(
              "canplay",
              () => {
                console.log(
                  "[InfiniteGrid] canplay event fired for:",
                  base.src
                );
              },
              { once: true }
            );

            
            setTimeout(() => {
              if (videoEl.readyState >= 2) {
                console.log(
                  "[InfiniteGrid] Video already loaded, showing first frame immediately"
                );
                showFirstFrame();
              }
            }, 100);

            
            const playBtn = document.createElement("button");
            playBtn.className = "item-video-play";
            playBtn.type = "button";
            playBtn.innerHTML = "▶";
            itemImage.appendChild(playBtn);

            
            
            
            
            
            
            
            
            
            
            
            
            
            
            
            
            
          } else {
            
            img = new Image();
            img.src = base.src; 
            itemImage.appendChild(img);
          }

          
          
          
          
          
          
          
          
          
          
          
          
          this.$container.appendChild(el);
          

          
          const itemData = {
            el,
            container: itemImage,
            wrapper,
            img,
            video: videoEl,
            modelInfo,
            x: base.x + offsetX,
            y: base.y + offsetY,
            w: base.w,
            h: base.h,
            extraX: 0,
            extraY: 0,
            rect: el.getBoundingClientRect(),
            ease: Math.random() * 0.5 + 0.5,
            detail:
              this.sources[
                this.data.findIndex((d) => d.x === base.x && d.y === base.y)
              ].detail,
            caption: base.caption,
            type: base.type,
          };

          
          itemImage.addEventListener("click", (e) => {
            e.stopPropagation();
            this.onItemClick(itemData);
          });

          this.items.push(itemData);
        });
      });
    });

    this.tileSize.w *= 2;
    this.tileSize.h *= 2;

    this.scroll.current.x =
      this.scroll.target.x =
      this.scroll.last.x =
        -this.winW * 0.1;
    this.scroll.current.y =
      this.scroll.target.y =
      this.scroll.last.y =
        -this.winH * 0.1;
  }

  onWheel(e) {
    
    if (this.isAnimating) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    const factor = 0.4;
    this.scroll.target.x -= e.deltaX * factor;
    this.scroll.target.y -= e.deltaY * factor;
  }

  onMouseDown(e) {
    
    if (this.isAnimating) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    this.isDragging = true;
    document.documentElement.classList.add("dragging");
    this.mouse.press.t = 1;
    this.drag.startX = e.clientX;
    this.drag.startY = e.clientY;
    this.drag.scrollX = this.scroll.target.x;
    this.drag.scrollY = this.scroll.target.y;
  }

  onMouseUp() {
    this.isDragging = false;
    document.documentElement.classList.remove("dragging");
    this.mouse.press.t = 0;
  }

  onMouseMove(e) {
    
    

    if (this.isDragging) {
      const dx = e.clientX - this.drag.startX;
      const dy = e.clientY - this.drag.startY;
      this.scroll.target.x = this.drag.scrollX + dx;
      this.scroll.target.y = this.drag.scrollY + dy;
    }
  }

  render() {
    this.scroll.current.x +=
      (this.scroll.target.x - this.scroll.current.x) * this.scroll.ease;
    this.scroll.current.y +=
      (this.scroll.target.y - this.scroll.current.y) * this.scroll.ease;

    this.scroll.delta.x.t = this.scroll.current.x - this.scroll.last.x;
    this.scroll.delta.y.t = this.scroll.current.y - this.scroll.last.y;
    this.scroll.delta.x.c +=
      (this.scroll.delta.x.t - this.scroll.delta.x.c) * 0.04;
    this.scroll.delta.y.c +=
      (this.scroll.delta.y.t - this.scroll.delta.y.c) * 0.04;
    this.mouse.x.c += (this.mouse.x.t - this.mouse.x.c) * 0.04;
    this.mouse.y.c += (this.mouse.y.t - this.mouse.y.c) * 0.04;
    this.mouse.press.c += (this.mouse.press.t - this.mouse.press.c) * 0.04;

    const dirX = this.scroll.current.x > this.scroll.last.x ? "right" : "left";
    const dirY = this.scroll.current.y > this.scroll.last.y ? "down" : "up";

    this.items.forEach((item) => {
      const newX =
        5 * this.scroll.delta.x.c * item.ease +
        (this.mouse.x.c - 0.5) * item.rect.width * 0.6;
      const newY =
        5 * this.scroll.delta.y.c * item.ease +
        (this.mouse.y.c - 0.5) * item.rect.height * 0.6;
      const scrollX = this.scroll.current.x;
      const scrollY = this.scroll.current.y;
      const posX = item.x + scrollX + item.extraX + newX;
      const posY = item.y + scrollY + item.extraY + newY;

      const beforeX = posX > this.winW;
      const afterX = posX + item.rect.width < 0;
      if (dirX === "right" && beforeX) item.extraX -= this.tileSize.w;
      if (dirX === "left" && afterX) item.extraX += this.tileSize.w;

      const beforeY = posY > this.winH;
      const afterY = posY + item.rect.height < 0;
      if (dirY === "down" && beforeY) item.extraY -= this.tileSize.h;
      if (dirY === "up" && afterY) item.extraY += this.tileSize.h;

      const fx = item.x + scrollX + item.extraX + newX;
      const fy = item.y + scrollY + item.extraY + newY;
      item.el.style.transform = `translate(${fx}px, ${fy}px)`;
      
      
      
      
      
      
      
      
    });

    
    this.modelItems.forEach((m) => {
      if (m.controls) {
        m.controls.update();
      }
      if (m.model) {
        m.model.rotation.y += 0.01;
      }
      m.renderer.render(m.scene, m.camera);
    });

    this.scroll.last.x = this.scroll.current.x;
    this.scroll.last.y = this.scroll.current.y;

    requestAnimationFrame(this.render);
  }

  createDetailPanel() {
    
    this.heroSection = document.querySelector("#hero");

    
    this.detailPanel = document.createElement("div");
    this.detailPanel.className = "detail-panel";
    this.detailPanel.style.cssText = `
      position: fixed;
      top: 0;
      right: -50vw;
      width: 50vw;
      height: 100vh;
      background: #f1f1f1;
      z-index: 1000;
      padding: 40px;
      box-sizing: border-box;
      overflow: auto;
    `;

    
    this.detailText = document.createElement("p");
    this.detailText.className = "detail-text";
    this.detailText.style.cssText = `
      position: absolute;
      top: 40px;
      left: 40px;
      right: 40px;
      font-size: 16px;
      line-height: 1.6;
      color: #000000;
      margin: 0;
      opacity: 0;
    `;

    
    this.detailCenterContent = document.createElement("div");
    this.detailCenterContent.className = "detail-center-content";
    this.detailCenterContent.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: flex-end;
      gap: 80px;
      width: 90%;
    `;

    
    this.detailItemContainer = document.createElement("div");
    this.detailItemContainer.className = "detail-item-container";
    this.detailItemContainer.style.cssText = `
      flex: 0 0 400px;
      width: 400px;
      height: 400px;
      display: flex;
      justify-content: center;
      align-items: center;
    `;

    
    this.captionText = document.createElement("div");
    this.captionText.className = "caption-text";
    this.captionText.style.cssText = `
      font-size: 18px;
      line-height: 1.8;
      color: #000000;
      text-align: center;
      opacity: 0;
    `;

    this.detailCenterContent.appendChild(this.detailItemContainer);
    this.detailCenterContent.appendChild(this.captionText);

    this.detailPanel.appendChild(this.detailText);
    this.detailPanel.appendChild(this.detailCenterContent);

    
    this.closeButton = document.createElement("button");
    this.closeButton.className = "detail-close-button";
    this.closeButton.innerHTML = "✕";
    this.closeButton.style.cssText = `
      position: fixed;
      width: 80px;
      height: 80px;
      color: black;
      border: none;
      font-size: 48px;
      cursor: pointer;
      z-index: 1001;
      display: none;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      transition: background 0.3s ease;
    `;

    this.closeButton.addEventListener("mouseenter", () => {
      this.closeButton.style.background = "transparent";
    });

    this.closeButton.addEventListener("mouseleave", () => {
      this.closeButton.style.background = "transparent";
    });

    this.closeButton.addEventListener("click", this.onCloseButtonClick);

    
    this.detailPanel.addEventListener("mouseenter", () => {
      if (this.isDetailOpen) {
        this.closeButton.style.display = "none";
        this.closeButton.style.pointerEvents = "none";
      }
    });

    this.detailPanel.addEventListener("mouseleave", this.onPanelMouseLeave);

    document.body.appendChild(this.detailPanel);
    document.body.appendChild(this.closeButton);
  }

  onItemClick(itemData) {
    
    if (this.isDetailOpen || this.isAnimating) return;

    this.isAnimating = true;

    this.isDetailOpen = true;
    this.activeItem = itemData;

    
    if (this.videoBg) {
      this.videoBg.volume = 0;
    }

    
    const itemRect = itemData.wrapper.getBoundingClientRect();
    this.activeItemOriginalState = {
      x: itemRect.left,
      y: itemRect.top,
      width: itemRect.width,
      height: itemRect.height,
      parent: itemData.el,
      scrollX: this.scroll.target.x,
      scrollY: this.scroll.target.y,
    };

    
    this.isDragging = false;

    
    let elementToAnimate = null;
    let elementRect = null;
    let shouldClone = true;
    let isModelType = false;
    let isVideoType = false;

    if (itemData.img) {
      elementToAnimate = itemData.img;
      elementRect = itemData.img.getBoundingClientRect();
    } else if (itemData.video) {
      elementToAnimate = itemData.video;
      elementRect = itemData.video.getBoundingClientRect();
      isVideoType = true;
    } else if (itemData.modelInfo && itemData.modelInfo.renderer) {
      
      elementToAnimate = itemData.modelInfo.renderer.domElement;
      elementRect = elementToAnimate.getBoundingClientRect();
      isModelType = true;
      shouldClone = false; 
    }

    if (!elementToAnimate || !elementRect) {
      console.error("No element to animate found");
      return;
    }

    
    let animatedElement;
    if (shouldClone) {
      animatedElement = elementToAnimate.cloneNode(true);
      animatedElement.style.position = "fixed";
      animatedElement.style.left = `${elementRect.left}px`;
      animatedElement.style.top = `${elementRect.top}px`;
      animatedElement.style.width = `${elementRect.width}px`;
      animatedElement.style.height = `${elementRect.height}px`;
      animatedElement.style.zIndex = "1002";
      animatedElement.style.objectFit = "contain";
      document.body.appendChild(animatedElement);
    } else {
      
      animatedElement = elementToAnimate;

      
      this.originalCanvasStyles = {
        position: animatedElement.style.position,
        left: animatedElement.style.left,
        top: animatedElement.style.top,
        width: animatedElement.style.width,
        height: animatedElement.style.height,
        zIndex: animatedElement.style.zIndex,
        parent: animatedElement.parentElement,
      };

      animatedElement.style.position = "fixed";
      animatedElement.style.left = `${elementRect.left}px`;
      animatedElement.style.top = `${elementRect.top}px`;
      animatedElement.style.width = `${elementRect.width}px`;
      animatedElement.style.height = `${elementRect.height}px`;
      animatedElement.style.zIndex = "1002";
      document.body.appendChild(animatedElement);
    }

    
    this.activeItemClone = animatedElement;
    this.activeItemIsCloned = shouldClone;

    
    itemData.wrapper.style.opacity = "0";

    
    this.detailText.textContent = itemData.detail;
    this.captionText.innerHTML = itemData.caption;

    
    if (this.detailTextSplit) {
      this.detailTextSplit.revert();
    }
    if (this.captionTextSplit) {
      this.captionTextSplit.revert();
    }

    this.detailTextSplit = new SplitText(this.detailText, {
      type: "words,chars",
      wordsClass: "word",
      charsClass: "char",
    });

    this.captionTextSplit = new SplitText(this.captionText, {
      type: "lines,words",
      linesClass: "line",
      wordsClass: "word",
    });

    
    
    const currentPanelRight = this.detailPanel.style.right;

    
    this.detailPanel.style.transition = "none";
    this.detailPanel.style.right = "0";

    
    const containerRect = this.detailItemContainer.getBoundingClientRect();
    const targetX =
      containerRect.left + containerRect.width / 2 - elementRect.width / 2;
    const targetY =
      containerRect.top + containerRect.height / 2 - elementRect.height / 2;

    
    this.detailPanel.style.right = currentPanelRight;
    
    this.detailPanel.offsetHeight;
    this.detailPanel.style.transition = "";

    
    const tl = gsap.timeline();

    
    tl.to(
      this.heroSection,
      {
        x: "-50vw",
        duration: 2,
        ease: "power2.inOut",
      },
      0
    );

    
    tl.to(
      this.detailPanel,
      {
        right: 0,
        duration: 2,
        ease: "power2.inOut",
      },
      0
    );

    
    tl.to(
      animatedElement,
      {
        left: targetX,
        top: targetY,
        scale: 1.5,
        duration: 2,
        ease: "power2.inOut",
        onComplete: () => {
          
          animatedElement.style.position = "relative";
          animatedElement.style.left = "auto";
          animatedElement.style.top = "auto";
          this.detailItemContainer.appendChild(animatedElement);

          
          if (isVideoType && animatedElement.tagName === "VIDEO") {
            animatedElement.play().catch((err) => {
              console.log("Video autoplay failed:", err);
            });
          }

          
          this.textAnimations = gsap.timeline({
            onComplete: () => {
              
              this.isAnimating = false;
            },
          });

          
          gsap.set(this.detailText, { opacity: 1 });
          this.textAnimations.fromTo(
            this.detailTextSplit.chars,
            {
              opacity: 0,
              y: 20,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.05,
              stagger: 0.02,
              ease: "power2.out",
            },
            0
          );

          
          gsap.set(this.captionText, { opacity: 1 });
          this.textAnimations.fromTo(
            this.captionTextSplit.lines,
            {
              opacity: 0,
              y: 30,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.15,
              ease: "power2.out",
            },
            0
          );

          
          
          const checkAndShowCloseButton = (mouseX, mouseY) => {
            const panelRect = this.detailPanel.getBoundingClientRect();

            const isOutsidePanel =
              mouseX < panelRect.left ||
              mouseX > panelRect.right ||
              mouseY < panelRect.top ||
              mouseY > panelRect.bottom;

            if (isOutsidePanel) {
              this.closeButton.style.display = "flex";
              this.closeButton.style.pointerEvents = "auto";
              this.closeButton.style.left = `${mouseX - 40}px`;
              this.closeButton.style.top = `${mouseY - 40}px`;

              
              if (!this.mouseMoveHandler) {
                this.mouseMoveHandler = (event) => {
                  this.closeButton.style.left = `${event.clientX - 40}px`;
                  this.closeButton.style.top = `${event.clientY - 40}px`;
                };
                document.addEventListener("mousemove", this.mouseMoveHandler);
              }
            }
          };

          
          const getMousePosition = new Promise((resolve) => {
            const handler = (e) => {
              document.removeEventListener("mousemove", handler);
              resolve({ x: e.clientX, y: e.clientY });
            };
            document.addEventListener("mousemove", handler);

            
            setTimeout(() => {
              document.removeEventListener("mousemove", handler);
              resolve({ x: this.winW / 2, y: this.winH / 2 });
            }, 100);
          });

          getMousePosition.then(({ x, y }) => {
            checkAndShowCloseButton(x, y);
          });
        },
      },
      0
    );
  }

  onPanelMouseLeave(e) {
    if (!this.isDetailOpen) return;

    
    this.closeButton.style.display = "flex";
    this.closeButton.style.pointerEvents = "auto";
    this.closeButton.style.left = `${e.clientX - 40}px`;
    this.closeButton.style.top = `${e.clientY - 40}px`;

    
    if (!this.mouseMoveHandler) {
      this.mouseMoveHandler = (event) => {
        this.closeButton.style.left = `${event.clientX - 40}px`;
        this.closeButton.style.top = `${event.clientY - 40}px`;
      };
      document.addEventListener("mousemove", this.mouseMoveHandler);
    }
  }

  onCloseButtonClick() {
    
    if (!this.isDetailOpen || !this.activeItem || this.isAnimating) return;

    this.isAnimating = true;
    this.isDetailOpen = false;

    
    if (this.videoBg) {
      this.videoBg.volume = 0.3;
    }

    
    if (this.textAnimations) {
      this.textAnimations.kill();
      this.textAnimations = null;
    }

    
    if (this.mouseMoveHandler) {
      document.removeEventListener("mousemove", this.mouseMoveHandler);
      this.mouseMoveHandler = null;
    }

    
    this.closeButton.style.display = "none";
    this.closeButton.style.pointerEvents = "none";

    
    const textExitTl = gsap.timeline({
      onComplete: () => {
        
        if (this.activeItemClone.parentElement === this.detailItemContainer) {
          
          gsap.set(this.activeItemClone, { clearProps: "transform" });

          const cloneRect = this.activeItemClone.getBoundingClientRect();
          this.activeItemClone.style.position = "fixed";
          this.activeItemClone.style.left = `${cloneRect.left}px`;
          this.activeItemClone.style.top = `${cloneRect.top}px`;
          
          document.body.appendChild(this.activeItemClone);

          
          gsap.set(this.activeItemClone, { scale: 1.5 });
        }

        
        const tl = gsap.timeline({
          onComplete: () => {
            
            this.activeItem.wrapper.style.opacity = "1";

            
            if (this.activeItemIsCloned) {
              
              if (this.activeItemClone && this.activeItemClone.parentElement) {
                this.activeItemClone.remove();
              }
            } else {
              
              if (this.originalCanvasStyles && this.activeItemClone) {
                this.activeItemClone.style.position =
                  this.originalCanvasStyles.position;
                this.activeItemClone.style.left =
                  this.originalCanvasStyles.left;
                this.activeItemClone.style.top = this.originalCanvasStyles.top;
                this.activeItemClone.style.width =
                  this.originalCanvasStyles.width;
                this.activeItemClone.style.height =
                  this.originalCanvasStyles.height;
                this.activeItemClone.style.zIndex =
                  this.originalCanvasStyles.zIndex;

                
                if (this.originalCanvasStyles.parent) {
                  this.originalCanvasStyles.parent.appendChild(
                    this.activeItemClone
                  );
                }

                this.originalCanvasStyles = null;
              }
            }

            
            this.detailText.style.opacity = "0";
            this.captionText.style.opacity = "0";

            
            if (this.detailTextSplit) {
              this.detailTextSplit.revert();
              this.detailTextSplit = null;
            }
            if (this.captionTextSplit) {
              this.captionTextSplit.revert();
              this.captionTextSplit = null;
            }

            
            this.activeItem = null;
            this.activeItemClone = null;
            this.activeItemOriginalState = null;
            this.activeItemIsCloned = null;

            
            this.isAnimating = false;
          },
        });

        
        tl.to(
          this.activeItemClone,
          {
            left: this.activeItemOriginalState.x,
            top: this.activeItemOriginalState.y,
            scale: 1,
            duration: 2,
            ease: "power2.inOut",
          },
          0
        );

        
        tl.to(
          this.heroSection,
          {
            x: 0,
            duration: 2,
            ease: "power2.inOut",
          },
          0
        );

        
        tl.to(
          this.detailPanel,
          {
            right: "-50vw",
            duration: 2,
            ease: "power2.inOut",
          },
          0
        );
      },
    });

    
    if (this.detailTextSplit && this.detailTextSplit.chars) {
      textExitTl.to(
        this.detailTextSplit.chars,
        {
          opacity: 0,
          y: -20,
          duration: 0.03,
          stagger: 0.01,
          ease: "power2.in",
        },
        0
      );
    }

    
    if (this.captionTextSplit && this.captionTextSplit.lines) {
      textExitTl.to(
        this.captionTextSplit.lines,
        {
          opacity: 0,
          y: -30,
          duration: 0.4,
          stagger: 0.08,
          ease: "power2.in",
        },
        0
      );
    }
  }

  destroy() {
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("mousemove", this.onMouseMove);
    this.$container.removeEventListener("mousedown", this.onMouseDown);
    window.removeEventListener("mouseup", this.onMouseUp);
    this.observer.disconnect();
  }
}
