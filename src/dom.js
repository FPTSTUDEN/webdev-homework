export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("aria-")) {
      node.setAttribute(key, String(value));
    } else {
      node[key] = value;
    }
  }
  node.append(...children);
  return node;
}