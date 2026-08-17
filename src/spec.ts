import type {AdSpec} from "./types";

export const adSpec: AdSpec = {
  elements: [
    {
      id: "headline",
      type: "text",
      role: "primary",
      priority: 1,
      content: "Smart Coffee. Smarter Mornings.",
    },

    {
      id: "product-image",
      type: "image",
      role: "hero",
      priority: 1,
    },

    {
      id: "cta",
      type: "button",
      role: "action",
      priority: 2,
      content: "Buy Now",
    },

    {
      id: "price",
      type: "text",
      role: "secondary",
      priority: 2,
      content: "₹2,999",
    },

    {
      id: "logo",
      type: "text",
      role: "branding",
      priority: 3,
      content: "BREWPRO",
    },
  ],
};