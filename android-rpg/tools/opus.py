"""Effects and voices as Opus inside .ogg (same names), to keep the APK small. Music and the ambience loops are left alone. usage: opus.py www/snd"""
import sys,glob,os,subprocess as sp
for f in sorted(glob.glob(sys.argv[1]+'/*.ogg')):
    b=os.path.basename(f)
    if b[:2]=='m_' or b[:4]=='amb_' or os.path.getsize(f)<9000:continue
    i=sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,channels','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip().split(',')
    if i[0]=='opus':continue
    t=f+'.t.ogg';sp.run(['ffmpeg','-v','error','-y','-i',f,'-ar','48000','-c:a','libopus','-b:a','28k' if b[:2]=='v_' else '40k' if i[1]=='1' else '56k',t],check=True)
    if os.path.getsize(t)<os.path.getsize(f)*.92:os.replace(t,f)
    else:os.remove(t)
