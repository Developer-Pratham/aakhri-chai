/* =========================================================
   AAKHRI CHAI - ASSET LOADER
   Characters are stored in assets/<name>.js as one compressed
   (gzip) block of numbers. We load each file only when it is
   needed (lazy loading), then unzip it in the browser with
   DecompressionStream. Using <script> files means the game also
   works when opened straight from disk, without a web server.
   ========================================================= */
"use strict";

const ASSETS = {
  packed: {},     // name -> { meta, b64 } as it arrives
  ready: {},      // name -> { meta, buffer } after unzipping
  photos: null,

  // called by each assets/<name>.js file
  add(name, meta, b64) { this.packed[name] = { meta, b64 }; },

  // load a script file and wait for it
  script(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
  },

  async unzip(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return await new Response(stream).arrayBuffer();
  },

  // load + unzip a list of characters, reporting progress (0..1)
  async loadCharacters(names, onProgress = () => {}) {
    let done = 0;
    for (const name of names) {
      if (!this.ready[name]) {
        if (!this.packed[name]) await this.script(`assets/${name}.js`);
        const p = this.packed[name];
        this.ready[name] = { meta: p.meta, buffer: await this.unzip(p.b64) };
        delete this.packed[name];             // free the text copy
      }
      onProgress(++done / names.length);
    }
  },

  async loadPhotos() {
    if (!this.photos) await this.script("assets/photos.js");
    return this.photos;
  },
};
