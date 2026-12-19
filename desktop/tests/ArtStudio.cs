using System;
using System.IO;
using System.Drawing;
using System.Drawing.Imaging;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using TwoPups;

// Can be compiled on its own. Produces the icon from the same outlines as
// the layered window. No screen, real game profile or image assets required.
class ArtStudio {
    static void Main(string[] args){
        using(var pen=new Ink()){
            if(args[0]=="icon"){IconFile(pen,args[1]);return;}
            if(args[0]=="reel"){Reel(pen,args[1],args[2]);return;}
            Directory.CreateDirectory(args[1]);
            var list=new JavaScriptSerializer().Deserialize<Moment[]>(File.ReadAllText(args[0]));
            int scale=int.Parse(args[2]),n=0;
            using(var b=new Bitmap(Ink.Width*scale,Ink.Height*scale,PixelFormat.Format32bppPArgb))
            using(var g=Graphics.FromImage(b)){
                foreach(var m in list){
                    g.Clear(Color.Transparent);
                    pen.Draw(g,b.Width,b.Height,m,m.age,true,"");
                    b.Save(Path.Combine(args[1],(n++).ToString("0000")+".png"),ImageFormat.Png);
                }
            }
        }
    }
    public sealed class Samples {
        public Moment[] board{get;set;}
        public Moment[][] movie{get;set;}
        public Moment clay{get;set;}
        public Moment bath{get;set;}
    }
    static int Backdrop(string act){
        switch(act){
            case "cook":return 0xFFE4AD;
            case "book":return 0xCCE5C9;
            case "crayon":return 0xF6CDAF;
            case "dance":return 0xFFDEA0;
            case "hug":return 0xFFDDD4;
            case "plants":return 0xD5E6AF;
            case "concert":return 0x7DB6AD;
            case "sleep":return 0x435877;
            default:return 0xA8D6D4;
        }
    }
    static void Multi(Ink pen,Moment[] samples,int cols,string path){
        const int W=528,H=380,w=492,h=336;
        using(var surface=new Bitmap(W*cols,H*cols,PixelFormat.Format32bppPArgb))
        using(var g=Graphics.FromImage(surface))
        using(var b=new Bitmap(w,h,PixelFormat.Format32bppPArgb))
        using(var frame=Graphics.FromImage(b)){
            g.Clear(Color.FromArgb(255,250,238));
            for(int j=0;j<samples.Length;j++){
                Moment m=samples[j];
                int x=j%cols*W,y=j/cols*H;
                using(var brush=new SolidBrush(Color.FromArgb(Backdrop(m.act)|unchecked((int)0xff000000))))
                    g.FillRectangle(brush,x+2,y+2,W-4,H-4);
                frame.Clear(Color.Transparent);
                pen.Draw(frame,w,h,m,m.age,true,"");frame.Flush();
                g.DrawImageUnscaled(b,x+(W-w)/2,y+13);
            }
            surface.Save(path,ImageFormat.Png);
        }
    }
    static void Reel(Ink pen,string json,string target){
        var data=new JavaScriptSerializer{MaxJsonLength=16000000}.Deserialize<Samples>(File.ReadAllText(json));
        Directory.CreateDirectory(target);
        Multi(pen,data.board,3,"previews/desktop-scenes.png");
        int n=0;
        foreach(Moment[] frame in data.movie)Multi(pen,frame,2,Path.Combine(target,(n++).ToString("0000")+".png"));
        for(int i=0;i<2;i++){
            Moment m=i==0?data.clay:data.bath;
            using(var b=new Bitmap(656,448,PixelFormat.Format32bppPArgb))
            using(var g=Graphics.FromImage(b)){
                g.Clear(Color.Transparent);pen.Draw(g,656,448,m,m.age,true,"");
                b.Save(i==0?"previews/desktop-clay.png":"previews/desktop-bath.png",ImageFormat.Png);
            }
        }
    }
    static void IconFile(Ink pen,string path){
        int[] layers={16,20,24,32,40,48,64,96,128,256};
        var files=new List<byte[]>();
        using(var b=new Bitmap(768,768,PixelFormat.Format32bppPArgb))
        using(var g=Graphics.FromImage(b)){
            g.Clear(Color.Transparent);pen.Badge(g,b.Width);
            foreach(int s in layers){
                using(var stream=new MemoryStream())
                using(var scaled=new Bitmap(s,s,PixelFormat.Format32bppPArgb))
                using(var dt=Graphics.FromImage(scaled)){
                    dt.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                    dt.DrawImage(b,0,0,s,s);scaled.Save(stream,ImageFormat.Png);files.Add(stream.ToArray());
                }
            }
        }
        using(var stream=new MemoryStream())
        using(var bw=new BinaryWriter(stream)){
            bw.Write((short)0);bw.Write((short)1);bw.Write((short)layers.Length);
            int offset=6+16*layers.Length;
            for(int k=0;k<layers.Length;k++){
                bw.Write((byte)layers[k]);bw.Write((byte)layers[k]);bw.Write((short)0);
                bw.Write((short)1);bw.Write((short)32);bw.Write(files[k].Length);bw.Write(offset);
                offset+=files[k].Length;
            }
            foreach(byte[] f in files)bw.Write(f);
            if(!File.Exists(path)||!System.Linq.Enumerable.SequenceEqual(stream.ToArray(),File.ReadAllBytes(path)))File.WriteAllBytes(path,stream.ToArray());
        }
    }
}
