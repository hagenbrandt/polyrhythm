#!/usr/bin/env node

const fs = require("fs")
const path = require("path")

const apps = ["mfe-artists", "mfe-releases", "mfe-recordings"]

apps.forEach((app) => {
  const remoteEntryPath = path.join(__dirname, `../apps/${app}/dist/assets/remoteEntry.js`)

  if (!fs.existsSync(remoteEntryPath)) {
    console.log(`⚠️  ${remoteEntryPath} not found, skipping...`)
    return
  }

  let content = fs.readFileSync(remoteEntryPath, "utf-8")

  // The bug: e.forEach is called on a string instead of array
  // We need to ensure e is always an array before calling forEach
  // Original pattern: e.forEach(e=>{...})
  // Fix: convert string to array first

  // Replace the problematic forEach call with a safer version
  content = content.replace(/e\.forEach\(e=>/g, "(Array.isArray(e)?e:[e]).forEach(e=>")

  fs.writeFileSync(remoteEntryPath, content, "utf-8")
  console.log(`✅ Fixed ${app}/dist/assets/remoteEntry.js`)
})

console.log("Done!")
