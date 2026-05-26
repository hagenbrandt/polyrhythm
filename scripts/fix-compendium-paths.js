#!/usr/bin/env node

/**
 * Post-build script for compendium that rewrites asset paths from /assets/ to /compendium/assets/
 * This allows compendium to be served at /compendium/ through nginx while assets are correctly referenced.
 */

const fs = require("fs")
const path = require("path")

const htmlPath = path.join(__dirname, "..", "apps", "compendium", "dist", "index.html")

if (!fs.existsSync(htmlPath)) {
  console.log("✓ compendium dist/index.html not found, skipping path rewrite")
  process.exit(0)
}

let html = fs.readFileSync(htmlPath, "utf-8")
const originalHtml = html

// Replace /assets/ with /compendium/assets/ in href and src attributes
html = html.replace(/(?<=["\'])\/assets\//g, "/compendium/assets/")

if (html !== originalHtml) {
  fs.writeFileSync(htmlPath, html, "utf-8")
  console.log("✓ Fixed compendium asset paths: /assets/ → /compendium/assets/")
} else {
  console.log("✓ compendium asset paths already correct or not found")
}
