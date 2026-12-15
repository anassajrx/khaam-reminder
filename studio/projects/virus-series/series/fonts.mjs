import { createRequire } from 'node:module';
const require = createRequire('/home/claude/tools/package.json');
export const NC = require('@napi-rs/canvas');
const { GlobalFonts } = NC; const F = '/home/claude/tools/node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'cairo/files/cairo-arabic-800-normal.woff2', 'Cairo'); GlobalFonts.registerFromPath(F + 'cairo/files/cairo-latin-800-normal.woff2', 'Cairo');
GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-latin-700-normal.woff2', 'Readex Pro'); GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-arabic-700-normal.woff2', 'Readex Pro');
for (const w of [500, 600, 700]) GlobalFonts.registerFromPath(F + `inter/files/inter-latin-${w}-normal.woff2`, 'Inter');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 'DejaVu Sans Mono');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'DejaVu Sans');
