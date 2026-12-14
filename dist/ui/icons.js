const sprite = new URL('./icons.svg', import.meta.url).href;

// Call with a hard-coded icon name, never a user-entered label.
export function icon(name) {
  return `<svg class="ss-icon ss-icon-${name}" aria-hidden="true" focusable="false"><use href="${sprite}#${name}"/></svg>`;
}
