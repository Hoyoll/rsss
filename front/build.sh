#!/bin/bash

npm run build

# Ensure assets folder exists
#mkdir -p ./assets

cd ..

# Remove everything inside assets (files and directories)
#rm -rf ./assets/assets/*

# Copy all files from webview/dist to assets
if [ -d "./webview/dist/assets" ]; then
  cp -r ./webview/dist/assets/* ./assets/assets
else
  echo "Warning: ./webview/dist does not exist!"
fi
