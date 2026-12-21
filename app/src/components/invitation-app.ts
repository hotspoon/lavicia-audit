import { LitElement } from 'lit';
import { sections } from './sections';
import { shell } from './shell';
import './guest-name';

export class InvitationApp extends LitElement {
  protected createRenderRoot() {
    // Keep the existing global styles and selectors working during the migration.
    return this;
  }

  protected render() {
    return shell(sections());
  }
}

customElements.define('invitation-app', InvitationApp);
