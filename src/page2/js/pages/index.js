import "../../styles/index.scss";
import "../../styles/pages/index.scss";
import InfiniteGrid from "../components/infinite-grid";

export default class Index {
  constructor() {
    window.addEventListener("resize", this.resize.bind(this));
    this.resize();

    this.sources = [
      {
        type: "model",
        src: `${import.meta.env.VITE_MODEL_PATH_PREFIX}/model/cat2.glb`,
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        caption:
          "Production Fun Fact (Eggs) <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2024",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-1.JPG",
        caption:
          "30 knots <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2021",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-2.JPG",
        caption:
          "Sad Mis-Step <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2024",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-3.JPG",
        caption:
          "Mini Orange <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2014",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-4.JPG",
        caption:
          "After Storm <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2022",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-5.JPG",
        caption:
          "Untitled <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2016",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-6.jpg",
        caption:
          "Toilet Paper <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2022",
      },
      {
        type: "video",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/video-1.mp4",
        caption:
          "Cocoa Eggplant Tomato <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2025",
      },
      {
        type: "video",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/video-2.mp4",
        caption:
          "Toilet Paper <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2022",
      },
      {
        type: "video",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/video-3.mp4",
        caption:
          "Production Fun Fact (Eggs) <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2024",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-7.JPG",
        caption:
          "Toilet Paper <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2022",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-8.JPG",
        caption:
          "Toilet Paper <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2022",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-9.PNG",
        caption:
          "Toilet Paper <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2022",
      },
      {
        type: "image",
        detail:
          "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, voluptates.",
        src: "/static/img/page2/image-10.JPG",
        caption:
          "Toilet Paper <br>12 x 16 inch C type hand print <br>Edition of 1 Plus an additional artist Proof <br>2022",
      },
    ];
    this.data = [
      { x: 40, y: -50, w: 420, h: 320 },
      { x: 530, y: 255, w: 350, h: 460 },
      { x: 831, y: 158, w: 200, h: 300 },
      { x: 2121, y: 200, w: 300, h: 400 },
      { x: 1974, y: 687, w: 260, h: 290 },
      { x: 2323, y: 824, w: 205, h: 300 },
      { x: 911, y: 540, w: 260, h: 280 },
      { x: 1251, y: 803, w: 500, h: 300 },
      { x: 1371, y: 422, w: 350, h: 260 },
      { x: -67, y: 444, w: 350, h: 260 },
      { x: 511, y: 922, w: 205, h: 400 },
      { x: 911, y: 1130, w: 205, h: 400 },
      { x: 1311, y: 23, w: 350, h: 260 },
      { x: 1711, y: 922, w: 280, h: 360 },
    ];
    
    
    
    
    
    
    
    
    
    
    
    new InfiniteGrid({
      el: document.querySelector("#images"),
      sources: this.sources,
      data: this.data,
      originalSize: { w: 2560, h: 1440 },
    });

    
    this.setupBackButton();
  }

  setupBackButton() {
    const backButton = document.querySelector("#backButton");
    if (!backButton) return;

    backButton.addEventListener("click", () => {
      
      const mainPageUrl = window.location.origin + "/src/main.js";
      const mainPageHtmlUrl = window.location.origin + "/index.html";

      
      if (window.opener && !window.opener.closed) {
        try {
          window.opener.focus();
          window.close();
          return;
        } catch (e) {
          console.log("Could not access opener:", e);
        }
      }

      
      
      sessionStorage.setItem("returnedFromSubPage", "true");

      
      window.location.href = mainPageHtmlUrl;
    });
  }

  resize() {
    document.documentElement.style.setProperty(
      "--rvw",
      `${document.documentElement.clientWidth / 100}px`
    );
  }
}
window.addEventListener("load", () => {
  new Index();
});
