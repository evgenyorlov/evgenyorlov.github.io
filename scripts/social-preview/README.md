# Regenerate the social preview

`portrait.png` is a crop of the previous social preview card. Edit `index.html` to change the card text or layout.

Run from the repository root on macOS with Chrome installed.

```sh
render_dir=$(mktemp -d)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --hide-scrollbars --force-device-scale-factor=1 \
  --user-data-dir="$render_dir/chrome" --window-size=1200,630 \
  --screenshot="$render_dir/card.png" "file://$PWD/scripts/social-preview/index.html"
sips -s format jpeg -s formatOptions 92 "$render_dir/card.png" --out static/social-preview.jpg
```
