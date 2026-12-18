import { createCn } from "cn/config";

export const cn = createCn({
  extend: {
    theme: {
      color: [
        "paper",
        "paper-2",
        "ink",
        "ink-2",
        "steel",
        "line",
        "accent",
        "accent-deep",
      ],
      font: ["display", "sans", "mono", "hand"],
    },
  },
});
