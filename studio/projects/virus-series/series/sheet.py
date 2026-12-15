# contact sheet: python3 sheet.py out.jpg cols img...
import sys, subprocess
out, cols, imgs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
rows = (len(imgs) + cols - 1) // cols
args = []; [args.extend(['-i', i]) for i in imgs]
fl = ''.join(f'[{i}:v]scale=270:480[s{i}];' for i in range(len(imgs)))
pad = len(imgs) % cols
lay = '|'.join(f'{(i%cols)*270}_{(i//cols)*480}' for i in range(len(imgs)))
fl += ''.join(f'[s{i}]' for i in range(len(imgs))) + f'xstack=inputs={len(imgs)}:layout={lay}:fill=black'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', fl, '-frames:v', '1', out], check=True)
