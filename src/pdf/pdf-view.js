import { LitElement, html, css } from 'lit-element';
import { styles } from 'wgnhs-common';
export { AppCollapsible } from 'wgnhs-layout';
export { ButtonLink } from 'wgnhs-layout';
export { AppSpinner } from 'wgnhs-layout';


const TOGGLE_EVENT = 'toggle-pdf-panel';

export class PDFViewPanel extends LitElement {
  static get properties() {
    return {
      displayType: {
        type: String
      },
      sourceData: {
        type: String
      }
    };
  }

  constructor() {
    console.log("panel constructor fired");
    super();
    this.viewerContent = null
    //this.renderer = new PDFRenderer();
    
  }

  static get styles() {
    return [
      ...styles,
      css`
   
    .content {
      max-width: 100%;
      padding: var(--border-radius);
      box-sizing: border-box;
    }
    [data-closed] {
      display: none;
    }
    #viewer {
      overflow: auto;
      width: 100%;
    }
    `];
  }

  render() {
    console.log("render viewer")
    return html`
    ${this.viewerContent}
    `;
  }

  show(src, displayType) {
    console.log("viewer content is");
    console.log(this.viewerContent);
    console.log('show', src);
    this.dispatchEvent(new CustomEvent(TOGGLE_EVENT,
      {bubbles: true, composed: true, detail: {src, displayType, closed: false}}));
    this.sourceData = src;
    this.displayType = displayType;
    console.log("show function vars");
    console.log(this.sourceData);
    console.log(this.displayType);
    console.log(this.panel);
    if (this.sourceData && this.displayType) {
        console.log("updating viewer content");
        this.request();
        console.log(this.viewerContent);
      }
    /*if (!this.preserveRotate) {
      this.rotate = PDFViewPanel.INITIAL_ROTATE;
    }
    if (!this.preserveZoom) {
      this.zoom = PDFViewPanel.INITIAL_ZOOM;
    }*/
  }

  hide() {
    // console.log('hide');
    //this.sourceData = null;
    //this.displayType = null;
    const viewerEl = this.shadowRoot.getElementById('viewer');
    //const viewerEl = "blah";
    console.log("viewer el");
    console.log(viewerEl);
    this.viewerContent = null;
    this.dispatchEvent(new CustomEvent(TOGGLE_EVENT,
      {bubbles: true, composed: true, detail: {closed: true}}));
    this.requestUpdate();
  }

  request() {
    console.log("request source data:");
    console.log(this.sourceData);
    console.log("request display type:");
    console.log(this.displayType);
    if(this.displayType == "gallery"){
      this.sourceData = [
        {
          src: "https://data.wgnhs.wisc.edu/thin-section-photos/1xpl.jpg",
          thumb: "https://data.wgnhs.wisc.edu/thin-section-photos/1ppl.jpg",
          alt: "thin section thumbnail"
        },
        {
          src: "https://data.wgnhs.wisc.edu/thin-section-photos/1xpl.jpg",
          thumb: "https://data.wgnhs.wisc.edu/thin-section-photos/1ppl.jpg",
          alt: "thin section thumbnail"
        },
        {
          src: "https://data.wgnhs.wisc.edu/thin-section-photos/1xpl.jpg",
          thumb: "https://data.wgnhs.wisc.edu/thin-section-photos/1ppl.jpg",
          alt: "thin section thumbnail"
        }
      ];

      console.log(imageList);

      this.viewerContent = html`<div class="container">
      <gallery-view id="viewer" .images="${this.sourceData}"></gallery-view></div>`;
    }
    if(this.displayType == "pdf"){
      this.viewerContent = html`<pdf-view id="viewer" pdfsrc=${this.sourceData}></pdf-view>`;

    }
    if(this.displayType == "pdf-multipage"){
      console.log("pdf multipage view");
      console.log("pdfsrc");
      console.log(sourceData);
      this.viewerContent = html`<pdf-view-multipage id="viewer" .pdfsrc=${this.sourceData}></pdf-view>`;

    }
    console.log(this.viewerContent);
    
    this.requestUpdate();
  }
}
customElements.define('pdf-view-panel', PDFViewPanel);

export class PDFViewButton extends LitElement {
  static get properties() {
    return {
      src: {
        type: String
      },
      displayType: {
        type: String
      },
      panel: {
        type: Object,
        attribute: false
      },
      missing: {
        type: Boolean,
        attribute: false
      }
    };
  }

  constructor() {
    super();
    this.missing = true;
    this.alt = false;
  }

  static get styles() {
    return [
      ...styles,
      css`
    .container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-gap: var(--border-radius);
    }
    [data-closed] {
      visibility: hidden;
    }
    `];
  }

  render() {
    console.log("render pdf buttons")
    return html`
    <div class="container" ?data-closed=${this.missing}>
      <button-link href="${this.src}" target="_blank" download>
        <i slot="content-before" class="material-icons" title="Download">save_alt</i>
        <span slot="content"><slot name="download-text">Download</slot></span>
      </button-link>
      <app-collapsible @open="${this.toggle}" button>
        <span slot="header"><slot name="view-text">View</slot></span>
        <i slot="header-after" class="material-icons" title="View">${
          (this.alt)?'chevron_left':'chevron_right'
        }</i>
      </app-collapsible>
    </div>
    `;
  }

  async checkImageExistence() {
    console.log("checking for missing image")
    try {
      const response = await fetch(this.src, { method: 'HEAD' });
      // If status is 200-299, the file exists
      if (response.ok) {
        this.missing = false;
      }
      this.imageExists = response.ok; 
      this.requestUpdate();
    } catch (error) {
      // Network error or CORS issue
      this.missing = true;
    }
    console.log(this.missing);
  }

  resetMissingImageCheck() {
    if (!this.missing) {
      this.missing = true;
    }
  }

  handleLoadedPDF() {
    if (this.missing) {
      this.missing = false;
    }
  }

  updated(prev) {
    console.log("updated");
    console.log(prev);
    if ((prev.has('panel') || prev.has('src'))) {
      //this.handleMissingPDF();
      // add check for missing image
      // this.checkImageExistence(this);
      
    }
  }
  
  updateComplete(prev) {
    console.log("Update complete");
    if ((prev.has('panel') || prev.has('src'))) {
    if (this.viewerContent){
          this.handleLoadedPDF.bind(this);
      } else {
        this.handleMissingPDF.bind(this);
      }
    } 
  }

  toggle(e) {
    console.log("panel toggle");
    console.log(e);
    console.log("current source is");
    console.log(this.src);
    console.log("display type is");
    console.log(this.displayType);
    console.log(this.alt);
    if (this.alt) {
      this.panel.hide();
    } else {
      this.panel.show(this.src, this.displayType);
    }
  }

  handleMissingPDF() {
    if (!this.missing) {
      this.missing = true;
    }
  }

  handleLoadedPDF() {
    if (this.missing) {
      this.missing = false;
    }
  }

  handleAlt(e) {
    console.log("handle alt")
    console.log(e)
    if (e.detail.src === this.src) {
      this.alt = true;
    } else {
      this.alt = false;
    }
    this.requestUpdate();
  }

  connectedCallback() {
    super.connectedCallback();
    this.checkImageExistence();
    this.__altHandler = this.handleAlt.bind(this);
    document.addEventListener(TOGGLE_EVENT, this.__altHandler);
  }

  disconnectedCallback() {
    document.removeEventListener(TOGGLE_EVENT, this.__altHandler);
    super.disconnectedCallback();
  }
}
customElements.define('pdf-view-button', PDFViewButton);