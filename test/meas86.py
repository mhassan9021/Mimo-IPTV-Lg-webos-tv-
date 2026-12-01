from PIL import Image
for nm in ['fajr','sunrise','dhuhr','asr','maghrib','isha']:
    im=Image.open('/downloads/pd-%s.png'%nm).convert('RGB')
    w,h=im.size
    def band(y0,y1):
        return im.crop((0,y0,w,y1)).resize((1,1)).getpixel((0,0))
    print(nm,'top',band(120,240),'mid',band(500,620))
