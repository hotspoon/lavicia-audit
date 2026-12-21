import { LitElement, html } from 'lit';
import { getGuestName } from '../utils/guest';

export class GuestName extends LitElement {
  protected createRenderRoot() {
    return this;
  }

  protected render() {
    return html`${getGuestName(location.search)}`;
  }
}

customElements.define('guest-name', GuestName);
