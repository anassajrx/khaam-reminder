Fast local path (no Chromium): @napi-rs/canvas renders film.js directly (~1.5 min for 55 s).
  npm i @napi-rs/canvas @fontsource/cairo @fontsource/readex-pro @fontsource/inter  (in a tools folder; paths inside the scripts point at it)
  ffmpeg -i rec/site.mp4 -vf scale=1080:675 -q:v 3 rec/frames/%05d.jpg
  node local/render-local.mjs $PWD out/video.mp4 && bash mix.sh out/video.mp4 out/video-events.json out/desktop-pet-reel.mp4
