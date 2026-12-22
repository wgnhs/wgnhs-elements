import { LitElement, html, css } from 'lit-element';
import { styles } from 'wgnhs-common';

export class GalleryView extends LitElement {
  
  static get properties() {
    return {
      images: {
        type: Array
      },
      selectedImage: {
        type: Object,
        state: true
      },
      bothImages: {
        type: Boolean
      }
    };
  }

  static get styles() {
    return [
    ...styles,
          css`
    :host {
      display: block;
      font-family: system-ui, sans-serif;
    }

    /* Responsive Thumbnail Grid */
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 12px;
    }

    .thumb-btn {
      padding: 0;
      border: 2px solid transparent;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      background: #f0f0f0;
      aspect-ratio: 1 / 1;
      transition: transform 0.15s ease, border-color 0.15s ease;
    }

    .thumb-btn:hover,
    .thumb-btn:focus-visible {
      transform: scale(1.03);
      border-color: #0066cc;
      outline: none;
    }

    .thumb-btn img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    /* Lightbox Overlay */
    .lightbox {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.85);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }

    .lightbox img {
      max-width: 90vw;
      max-height: 80vh;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
    }

    .caption {
      color: #fff;
      margin-top: 12px;
      font-size: 1rem;
    }

    .close-btn {
      position: absolute;
      top: 20px;
      right: 24px;
      background: none;
      border: none;
      color: #fff;
      font-size: 2rem;
      cursor: pointer;
    }

    .wrapper {
      display: grid;
    }
    .wrapper > * {
      grid-area: 1 / 1;
    }
    .wrapper img {
      width: 100%;
      aspect-ratio: 16/9;
      object-fit: cover;
    
    }
    .wrapper .before {
      mask: linear-gradient(to right, black 0, var(--pos, 50%), transparent 0);
    }
      
    .wrapper .after {
      mask: linear-gradient(to right, transparent 0, var(--pos, 50%), black 0);
    }

    input[type='range'] {
      width: 100%;
      z-index: 1;
      appearance: none;
      background: transparent;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

      /* styling for webkit (safari) and / blink (chrome) */
     input[type='range']::-webkit-slider-thumb {
      appearance: none;
      height: 40px;
      width: 40px;
      background: oklch(0.8653 0.1781 96.43);
      cursor: pointer;
      background-repeat: no-repeat;
      background-position: center;
      background-size: 80%;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'%3E%3Cpath fill='currentColor' d='M603.4 331.3L614.7 320L603.4 308.7L491.4 196.7L480.1 185.4L457.5 208L468.8 219.3L553.5 304L86.8 304L171.5 219.3L182.8 208L160.2 185.4L148.9 196.7L36.9 308.7L25.6 320L36.9 331.3L148.9 443.3L160.2 454.6L182.8 432L171.5 420.7L86.8 336L553.5 336L468.8 420.7L457.5 432L480.1 454.6L491.4 443.3L603.4 331.3z'/%3E%3C/svg%3E");
      }
    
      /* all the same stuff for firefox */
    input[type='range']::-moz-range-thumb {
      appearance: none;
      height: 40px;
      width: 40px;
      background: oklch(0.8653 0.1781 96.43);
      cursor: pointer;
      
      background-repeat: no-repeat;
      background-position: center;
      background-size: 80%;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'%3E%3Cpath fill='currentColor' d='M603.4 331.3L614.7 320L603.4 308.7L491.4 196.7L480.1 185.4L457.5 208L468.8 219.3L553.5 304L86.8 304L171.5 219.3L182.8 208L160.2 185.4L148.9 196.7L36.9 308.7L25.6 320L36.9 331.3L148.9 443.3L160.2 454.6L182.8 432L171.5 420.7L86.8 336L553.5 336L468.8 420.7L457.5 432L480.1 454.6L491.4 443.3L603.4 331.3z'/%3E%3C/svg%3E");
      }

    `];
  }

  constructor() {
    console.log("hello from gallery view");
    super();
    //this.images = [];
    this.selectedImage = null;
    this.bothImages = null;
  }

  _openLightbox(img) {
    if(img.ppl && img.xpl) {
      console.log("both images")
      this.bothImages = true;
      this.selectedImage = img;
    } else {
      console.log("not both images")
      this.bothImages = false;
      this.selectedImage = img;
    }
  }

  _closeLightbox() {
    this.selectedImage = null;
    this.bothImages = null;
  }

handleSliderInput(e){
  this.style.setProperty('--pos', e.target.value + "%");
}

async _checkExists(url){
  try {
      const response = await fetch(url, { method: 'HEAD' });
      // If status is 200-299, the file exists
      if (response.ok) {
        return true
      } else {
        return false
      }
    } catch (error) {
      return false;
    }
}

async _removeMissingImages(images){
  let cleanedImages = []
  Object.values(images).map( async(img) => {
      const ppl_exists = await this._checkExists(img.ppl);
      const xpl_exists = await this._checkExists(img.xpl);
      if(!ppl_exists){
        delete img.ppl;
        delete img.ppl_thumb;

      }
      if(!xpl_exists) {
        console.log("xpl does not exist") 
        delete img.xpl;
        delete img.xpl_thumb;
      }
    cleanedImages.push(img)
  });
  return cleanedImages;
}

render() {
  console.log("render gallery")
  console.log(this.images);
    return html`
      <div class="grid">
        ${Object.values(this.images).map(
          (img) => html`
            <button
              class="thumb-btn"
              @click=${() => this._openLightbox(img)}
              aria-label="View slide ID ${img.alt || 'image'}"
            >
              <img
                src=${img.ppl_thumb}
                alt=${img.alt || ''}
                loading="lazy"
              />
            </button>
          `
        )}
      </div>
      ${this.selectedImage
        ? html`
            <div class="lightbox">
              <button
                class="close-btn"
                @click=${this._closeLightbox}
                aria-label="Close preview"
              >
                &times;
              </button>
              <div class="wrapper">
                ${this.bothImages
                ? html`<div class="before">
                  <img src=${this.selectedImage.ppl} />
                </div>
                <div class="after">
                  <img src=${this.selectedImage.xpl} />
                </div>
                <input type="range" step="1" @input=${this.handleSliderInput}/>`
                : html`<img src=${this.selectedImage.ppl || this.selectedImage.xpl} />`}
              </div>
              ${this.selectedImage.alt
                ? html`<p class="caption">Slide ID ${this.selectedImage.alt}</p>`
                : ''}
            </div>
          `
        : ''}
      `;
  }

 /* connectedCallback() {
    console.log("connected callback fired");
    console.log(this.images);
    super.connectedCallback()
    this._removeMissingImages(this.images).then((result) => {
      this.images = result;

    });
    this.requestUpdate();
    console.log("Updated images");
    console.log(this.images);
  }*/
}

customElements.define('gallery-view', GalleryView);