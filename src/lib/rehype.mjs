/**
 * Small, dependency-free rehype plugins used by the Markdown pipeline.
 */

function walk(node, visit) {
  visit(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child, visit);
  }
}

/**
 * Blog post titles are rendered by the page template, so demote any `#`
 * heading inside the Markdown body to `h2` to keep one h1 per document.
 */
export function rehypeDemoteH1() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type === "element" && node.tagName === "h1") {
        node.tagName = "h2";
      }
    });
  };
}

/** Open external links in a new tab without leaking the referrer. */
export function rehypeExternalLinks() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type !== "element" || node.tagName !== "a") return;
      const href = node.properties?.href;
      if (typeof href !== "string" || !/^https?:\/\//i.test(href)) return;
      node.properties.target = "_blank";
      node.properties.rel = ["noopener", "noreferrer"];
    });
  };
}

/** Lazy-load and asynchronously decode images in post bodies. */
export function rehypeImageAttrs() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type !== "element" || node.tagName !== "img") return;
      node.properties ??= {};
      node.properties.loading ??= "lazy";
      node.properties.decoding ??= "async";
    });
  };
}

/** Wrap wide Markdown tables so they can scroll horizontally on mobile. */
export function rehypeTableWrap() {
  return (tree) => {
    const transform = (node) => {
      if (!Array.isArray(node.children)) return;
      node.children = node.children.map((child) => {
        if (child.type === "element" && child.tagName === "table") {
          return {
            type: "element",
            tagName: "div",
            properties: { className: ["table-wrap"] },
            children: [child],
          };
        }
        transform(child);
        return child;
      });
    };
    transform(tree);
  };
}
