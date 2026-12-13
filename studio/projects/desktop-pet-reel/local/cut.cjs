const path=require('path');const {createCanvas,loadImage}=require('/home/claude/tools/node_modules/@napi-rs/canvas');
const C=require('/home/claude/desktop-pet-maker/public/js/core.js');
(async()=>{const [src,out]=process.argv.slice(2);const im=await loadImage(src);const cv=createCanvas(im.width,im.height);const g=cv.getContext('2d');g.drawImage(im,0,0);
const d=g.getImageData(0,0,im.width,im.height);const res=C.processSheet({width:d.width,height:d.height,data:d.data},30);console.log('mode',res.mode,'cuts',res.cuts.length);
const fs=require('fs');fs.mkdirSync(out,{recursive:true});res.cuts.forEach((c,i)=>{const k=createCanvas(c.width,c.height);const kg=k.getContext('2d');const id=kg.createImageData(c.width,c.height);id.data.set(c.data);kg.putImageData(id,0,0);fs.writeFileSync(path.join(out,String(i).padStart(2,'0')+'.png'),k.toBuffer('image/png'));console.log(i,c.width,c.height)});})();
