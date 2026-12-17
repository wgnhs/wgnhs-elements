import { LitElement, html, css } from 'lit-element';
import { styles } from 'wgnhs-common';
export { AppCollapsible } from 'wgnhs-layout';
export { ButtonLink } from 'wgnhs-layout';
export { AppSpinner } from 'wgnhs-layout';


const TOGGLE_EVENT = 'toggle-pdf-panel';

export class PdfViewMultipage extends LitElement {
  static get properties() {
    return {
      pdfsrc: {
        type: String,
        attribute: false
      },
      rotate: {
        type: Number
      },
      preserveRotate: {
        type: Boolean,
        attribute: 'preserve-rotate'
      },
      zoom: {
        type: Number
      },
      preserveZoom: {
        type: Boolean,
        attribute: 'preserve-zoom'
      },
      previewImgSrc: {
        type: String
      }
    };
  }

  constructor() {
    console.log("hello from pdf multipage view");
    super();
    this.rotate = PdfViewMultipage.INITIAL_ROTATE;
    console.log("initial rotate is")
    console.log(this.rotate);
    console.log(typeof this.rotate);
    this.zoom = PdfViewMultipage.INITIAL_ZOOM;
  }

  static get styles() {
    return [
      ...styles,
      css`
    .container {
      min-height: 10em;
      width: 100%;
      justify-content: center;
    }
    .content {
      max-width: 100%;
      padding: var(--border-radius);
      box-sizing: border-box;
    }
    .controls {
      display: grid;
      grid-column-template: 1fr;
      grid-gap: var(--border-radius);
      position: absolute;
      top: 0;
      right: var(--border-radius);
      margin: var(--border-radius);
      z-index: 10;
    }
    .control {
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: var(--icon-size-large);
      color: var(--palette-accent);
      text-align: center;
      cursor: pointer;
      padding: var(--border-radius);
      background-color: var(--palette-light);
      border: none;
      border-radius: 50%;
    }
    .control:hover {
      color: var(--el-color-hover, var(--palette-900));
    }
    #toolbarViewerRight {
      display: none;
    }
    .banner {
      background-color: var(--palette-light);
      padding: .5rem 1rem;
      font-size: .8rem;
      display: block;
      float: left;
      width: 100%;
    }
    .banner p {
      margin: 0;
      font-size: inherit;
      font-style: italic;
      max-width: 80%;
      display: block;
      float: left;
    }
    .uw-button {
      display: block;
      float: left;
      text-align: center;
      font-family: var(--uwButtonFont);
      font-weight: 500;
      line-height: 1.2;
      padding: .5rem .75rem;
      margin: 0 .5rem;
      background: #036796;
      color: #fff;
      box-shadow: 2px 2px 6px 0 rgba(0, 0, 0, .25);
      position: relative;
      cursor: pointer;
      -webkit-appearance: none;
      transition: all .25s ease-out;
      vertical-align: middle;
      border: 2px solid #036796;
      border-radius: .5rem;
      text-decoration: none !important;
      }
      .preview-image {
        position: relative;
        display: block;
        float: left;
        width: 100%;
      }
      app-spinner {
          background: rgba(255, 255, 255, 0.8);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          padding-top: 25%;
      }
    [data-closed], .banner [data-closed] {
      display: none;
    }
      .img-wrapper {
        display: flex;
        justify-content: center; /* Horizontally centers the image */
        align-items: center;  
      }
    `];
  }


  render() {
    console.log("render pdf multipage viewer")
    return html`
    <div class="container" ?data-closed=${!this.previewImgSrc}>
      <div class="banner" ?data-closed=${this.pdfViewerOpen}>
        <p>This is a preview showing the first image in the set. Click the "View all images" button to load all images in high-resolution. Large image sets may take a moment to load.</p>
        <button class="uw-button" @click=${this.togglePdfViewer}>View all images</button> 
      </div>
      <div class="preview-image">
        <div class="controls" ?data-closed=${this.pdfViewerOpen} >
          <button class="control" @click=${this.hide}><i class="material-icons" title="Hide">close</i></button>
          <button class="control" @click=${this.zoomIn} ?disabled=${this.isMaxZoom}><i class="material-icons" title="Zoom In">zoom_in</i></button>
          <button class="control" @click=${this.zoomOut} ?disabled=${this.isMinZoom}><i class="material-icons" title="Zoom Out">zoom_out</i></button>
          <button class="control" @click=${this.rotateLeft}><i class="material-icons" title="Rotate Left">rotate_left</i></button>
          <button class="control" @click=${this.rotateRight}><i class="material-icons" title="Rotate Right">rotate_right</i></button>
        </div>
        ${this.imageTag}
      </div>
      <slot></slot>
      <app-spinner ?data-closed=${!this.pdfViewerLoading}></app-spinner>
      ${this.pdfViewerElement}
    </div>
    `;
  }

  togglePdfViewer(){
    console.log("pdf viewer button clicked")
    this.pdfViewerOpen = !this.pdfViewerOpen
    this.requestUpdate();
    if(this.pdfViewerOpen && !this.pdfViewerLoaded) {
      console.log("PDF URL");
      console.log(this.pdfsrc);
      this.pdfViewerLoading = true;
      this.pdfViewerElement = html`<div class="container">
      <pdfjs-viewer-element id="viewer"
        src="${this.pdfsrc}"
        class="right-panel positioned"
        style="height: 100dvh;"
      >
        </pdfjs-viewer-element>
      </div>`;
      this.requestUpdate().then(() => {
        console.log("request updating");
        const viewerElement = this.shadowRoot.querySelector('pdfjs-viewer-element');
        console.log(viewerElement);
        viewerElement.initPromise.then(({ viewerApp }) => {
          // Optional: listen to document loaded event via viewerApp if needed
          console.log("init promise");
          viewerApp.eventBus.on('pagesloaded', (evt) => {
            this.pdfViewerLoading = false;
            this.requestUpdate('pdfViewerLoading');
            console.log(this.pdfViewerLoading);
          });
        }).catch((error) => {
          console.error('Failed to load PDF viewer:', error);
          // Handle error state
        });
        this.pdfViewerLoaded = true;
      });
    } else if (this.pdfViewerOpen && this.pdfViewerLoaded) {
      this.requestFullscreen.update();
    } else {
      this.pdfViewerElement = html``;
    }
  }

  get previewImgSrc() {
    console.log(this.pdfsrc);
    const pdfFileName = this.pdfsrc.split(/[\\/]/).pop(); 
    let previewFileName = pdfFileName.replace(".pdf", ".jpg");
    return this.pdfsrc.replace(pdfFileName, "preview/"+ previewFileName);
  }

  static get MOD_ROTATE() {
    return 4;
  }

  static get INITIAL_ROTATE() {
    return 0;
  }

  get rotate() {
    return this._rotate;
  }
  set rotate(val) {
    const old = this.rotate;
    let rot = Math.round(val) + PdfViewMultipage.MOD_ROTATE;
    this._rotate = (rot % PdfViewMultipage.MOD_ROTATE);
    this.requestUpdate('rotate', old);
  }

  rotateLeft() {
    this.rotate -= 1;
  }
  rotateRight() {
    this.rotate += 1;
  }

  static get MAX_ZOOM() {
    return 3;
  }
  get isMaxZoom() {
    return this.zoom >= PdfViewMultipage.MAX_ZOOM;
  }

  static get MIN_ZOOM() {
    return 0.5;
  }
  get isMinZoom() {
    return this.zoom <= PdfViewMultipage.MIN_ZOOM;
  }

  static get INITIAL_ZOOM() {
    return 1;
  }

  get zoom() {
    return 
    this._zoom;
  }


  set zoom(val) {
    const old = this.zoom;
    this._zoom = Math.min(Math.max(val, PdfViewMultipage.MIN_ZOOM), PdfViewMultipage.MAX_ZOOM);
    this.requestUpdate('zoom', old);
    console.log(this.zoom);
  }

  zoomIn() {
    this.zoom += 0.25;
  }
  zoomOut() {
    this.zoom -= 0.25;
  }

  get translate() {
    let result = {
      x: 0,
      y: 0
    };
    if (this.rotate) {
      result.x = (this.rotate === 1)? 0 : (100 * this.zoom);
      result.y = (this.rotate === 3)? 0 : (100 * this.zoom);
    }
    return result;
  }

  get imageTag() {
    if (!this.previewImgSrc) {
      return '';
    } else {
        return html`<div class="img-wrapper" ?data-closed=${this.pdfViewerOpen} style="${this.contentTransform}"><img class="content" ?data-closed=${this.pdfViewerOpen} src="${this.previewImgSrc}"/></div>`;
      }
  }

  get contentTransform() {
    let rot = this.rotate / PdfViewMultipage.MOD_ROTATE;
    let zoom = this.zoom;
    let fix = this.translate;
    let result = `
      transform-origin: top left;
      transform: rotate(${rot}turn) translate(-${fix.x}%, -${fix.y}%) scale(${zoom})
      `;

    return result;
  }

  show(previewUrl, pdfUrl) {
    console.log('show', previewUrl);
    this.dispatchEvent(new CustomEvent(TOGGLE_EVENT,
      {bubbles: true, composed: true, detail: {previewUrl, closed: false}}));
    this.previewImgSrc = previewUrl;
    this.pdfsrc = pdfUrl;
    if (!this.preserveRotate) {
      this.rotate = PdfViewMultipage.INITIAL_ROTATE;
    }
    if (!this.preserveZoom) {
      this.zoom = PdfViewMultipage.INITIAL_ZOOM;
    }
    this.requestUpdate();
  }

  hide() {
    console.log('hide panel');
    this.pdfViewerOpen = false;
    this.pdfViewerLoaded = false;
    this.pdfViewerLoading = false;
    //this.pdfViewerLoaded = false;
    //this.togglePdfViewer();
    //this.previewImgSrc = null;
    //this.pdfSrc = null;
    this.sourceData = null;
    this.displayType = null;
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent(TOGGLE_EVENT,
      {bubbles: true, composed: true, detail: {closed: true}}));
  }

 /*attributeChangedCallback(name, oldval, newval) {
    console.log('attribute change: ', name, oldval, newval);
    console.log(this.pdfsrc);
    super.attributeChangedCallback(name, oldval, newval);
    if (name == "pdfsrc" && oldval && (newval != oldval)){
      this.imgsrc = null;
      this.pdfsrc = newval;
      this._renderPdfToImage(this.pdfsrc)
      .then((result) => {
        this.imgsrc = result;
        this.requestUpdate();
      });
    }
  }*/
}
customElements.define('pdf-view-multipage', PdfViewMultipage);
