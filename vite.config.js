import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import content from "./src/content.js"

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

// Điền title/description/favicon/og:* vào index.html từ content.meta (một nguồn duy nhất).
function metaFromContent() {
  const m = content.meta
  const abs = (p) => (m.siteUrl ? new URL(p, m.siteUrl).href : p)
  const vars = {
    TITLE: m.title,
    DESCRIPTION: m.description,
    FAVICON: m.favicon,
    THEME_COLOR: m.themeColor,
    SHARE_IMAGE: abs(m.shareImage),
  }
  return {
    name: "meta-from-content",
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/%([A-Z_]+)%/g, (all, k) => (k in vars ? esc(vars[k]) : all)) }, // 'pre': điền trước khi Vite xử lý đường dẫn
  }
}

// base "./" => đường dẫn tương đối, chạy được cả ở user.github.io/repo/
export default defineConfig({
  base: "./",
  plugins: [react(), metaFromContent()],
})
