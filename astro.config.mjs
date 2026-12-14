import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import expressiveCode from "astro-expressive-code";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import remarkAlert from "remark-github-blockquote-alert";
import rehypeKatex from "rehype-katex";
import {
  rehypeDemoteH1,
  rehypeExternalLinks,
  rehypeImageAttrs,
  rehypeTableWrap,
} from "./src/lib/rehype.mjs";

export default defineConfig({
  site: "https://akgun.codes",
  trailingSlash: "always",
  compressHTML: true,
  build: {
    format: "directory",
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkAlert],
      rehypePlugins: [
        rehypeKatex,
        rehypeDemoteH1,
        rehypeExternalLinks,
        rehypeImageAttrs,
        rehypeTableWrap,
      ],
    }),
  },
  integrations: [
    expressiveCode({
      emitExternalStylesheet: false,
      themes: ["everforest-dark", "everforest-light"],
      useDarkModeMediaQuery: false,
      customizeTheme: (theme) => {
        if (theme.name === "everforest-dark") theme.name = "dark";
        if (theme.name === "everforest-light") theme.name = "light";
      },
      styleOverrides: {
        borderRadius: "12px",
        borderWidth: "1px",
        borderColor: "var(--line)",
        codeBackground: "var(--panel-2)",
        codeForeground: "var(--text)",
        codeFontFamily: "var(--font-mono)",
        codeFontSize: "0.84rem",
        codeLineHeight: "1.72",
        codePaddingBlock: "1.05rem",
        codePaddingInline: "1.2rem",
        uiFontFamily: "var(--font-mono)",
        uiFontSize: "0.72rem",
        frames: {
          shadowColor: "transparent",
          editorTabBarBackground: "var(--panel-2)",
          editorActiveTabBackground: "var(--panel)",
          terminalTitlebarBackground: "var(--panel-2)",
          terminalTitlebarBorderBottomColor: "var(--line)",
          editorTabBarBorderColor: "var(--line)",
          editorActiveTabIndicatorTopColor: "var(--green)",
          editorActiveTabIndicatorBottomColor: "transparent",
          inlineButtonForeground: "var(--muted)",
          tooltipSuccessBackground: "var(--green)",
          tooltipSuccessForeground: "#04120b",
        },
      },
    }),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
