#!/usr/bin/env python3
"""pptx_pdf.py <in.pptx> <out.pdf | out.mp4>: PowerPoint makes the PDF, or its own film with every animation played,
in the background (31 Dec 2026). A film skips hidden slides.
Both files must sit inside Claude Work, so that Word and PowerPoint never ask for access.
Run it through word_turn.sh, so that windows take turns. It removes nothing: it stops if the PDF is already there."""
import os, subprocess, sys, time

SCRIPT = '''
on run argv
  set base to item 1 of argv
  with timeout of 900 seconds
    tell application "Microsoft PowerPoint"
      set n to 0
      repeat
        try
          set p to presentation base
          exit repeat
        end try
        delay 0.5
        set n to n + 1
        if n > 120 then error "PowerPoint did not open " & base
      end repeat
      if item 2 of argv ends with ".mp4" then
        save presentation base in POSIX file (item 2 of argv) as save as movie
      else
        save presentation base in POSIX file (item 2 of argv) as save as PDF
        close presentation base saving no
      end if
    end tell
  end timeout
end run
'''

src, out = map(os.path.abspath, sys.argv[1:3])
assert '/Claude Work/' in src and '/Claude Work/' in out, 'both files must sit inside Claude Work'
tmp = os.path.join(os.path.dirname(out), f'~${int(time.time())}-{os.path.basename(out)}')
assert not os.path.exists(out), f'already there: {out}'
subprocess.run(['open', '-g', '-a', 'Microsoft PowerPoint', src], check=True)
subprocess.run(['osascript', '-', os.path.basename(src), tmp], input=SCRIPT, text=True, check=True)
if out.endswith('.mp4'):  # PowerPoint goes on writing the film after the command returns; it is whole when it can be read
    end = time.time() + 1800; whole = False
    while not whole and time.time() < end:
        time.sleep(2); whole = os.path.exists(tmp) and subprocess.run(['ffprobe', '-v', 'error', tmp], capture_output=True).returncode == 0
    subprocess.run(['osascript', '-e', f'tell application "Microsoft PowerPoint" to close presentation "{os.path.basename(src)}" saving no'], check=True)
    assert whole, 'PowerPoint did not finish the film'
assert os.path.getsize(tmp) > 0, 'PowerPoint made nothing'
os.rename(tmp, out)
print('ready:', out)
