using System;
using System.ComponentModel;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace TwoPups {
    internal static class Native {
        [StructLayout(LayoutKind.Sequential)] internal struct Pt {
            public int X,Y;public Pt(int x,int y){X=x;Y=y;}
        }
        [StructLayout(LayoutKind.Sequential, Pack=1)] internal struct Blend {
            public byte Operation,Flags,Opacity,Format;
        }
        [StructLayout(LayoutKind.Sequential)] internal struct Dib {
            public int size,width,height;
            public ushort planes,bits;
            public int compression,bytes,hres,vres,colors,important;
        }
        [DllImport("user32.dll",SetLastError=true)] internal static extern bool UpdateLayeredWindow(IntPtr handle,IntPtr screen,ref Pt dest,ref Pt size,IntPtr source,ref Pt src,int key,ref Blend opacity,int flags);
        [DllImport("gdi32.dll",SetLastError=true)] internal static extern IntPtr CreateDIBSection(IntPtr hdc,ref Dib dib,int usage,out IntPtr pixels,IntPtr section,int offset);
        [DllImport("gdi32.dll",SetLastError=true)] internal static extern IntPtr CreateCompatibleDC(IntPtr screen);
        [DllImport("gdi32.dll")] internal static extern bool DeleteDC(IntPtr dc);
        [DllImport("gdi32.dll")] internal static extern IntPtr SelectObject(IntPtr dc,IntPtr obj);
        [DllImport("gdi32.dll")] internal static extern bool DeleteObject(IntPtr obj);
        [DllImport("user32.dll")] internal static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int w,int h,uint flags);
        [DllImport("user32.dll")] internal static extern bool SetForegroundWindow(IntPtr h);
        [DllImport("user32.dll")] internal static extern bool ShowWindow(IntPtr h,int command);
        [DllImport("user32.dll")] internal static extern bool IsIconic(IntPtr h);
        [DllImport("user32.dll")] internal static extern bool AllowSetForegroundWindow(int id);
        [DllImport("user32.dll")] internal static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] internal static extern IntPtr MonitorFromPoint(Pt p,int flags);
        [DllImport("user32.dll")] internal static extern uint GetDpiForWindow(IntPtr h);
        [DllImport("shcore.dll")] static extern int GetDpiForMonitor(IntPtr mon,int type,out uint x,out uint y);
        [DllImport("user32.dll",SetLastError=true)] static extern bool SystemParametersInfo(int action,int param,out int value,int flags);
        [DllImport("shell32.dll",CharSet=CharSet.Unicode)] internal static extern int SetCurrentProcessExplicitAppUserModelID(string id);
        internal static double Dpi(Screen screen){
            Rectangle r=screen.WorkingArea;
            uint x,y;
            IntPtr mon=MonitorFromPoint(new Pt(r.Left+r.Width/2,r.Top+r.Height/2),2);
            try{if(GetDpiForMonitor(mon,0,out x,out y)==0&&x>=48&&x<=960)return x/96.0;}catch{}
            return 1;
        }
        internal static bool ReduceMotion(){
            int enable;return SystemParametersInfo(0x1042,0,out enable,0)&&enable==0;
        }
        internal static readonly IntPtr Topmost=new IntPtr(-1);
    }

    // One top-down premultiplied 32-bit DIB is reused until size or DPI changes.
    // Alpha-zero pixels have no mouse hit region in a layered window.
    internal sealed class Layer : IDisposable {
        IntPtr dc,image,original,memory;
        Bitmap bitmap;
        internal Graphics Canvas;
        internal readonly int Width,Height;
        public Layer(int w,int h){
            Width=w;Height=h;
            dc=Native.CreateCompatibleDC(IntPtr.Zero);
            var fmt=new Native.Dib{size=40,width=w,height=-h,planes=1,bits=32,bytes=w*h*4};
            image=Native.CreateDIBSection(dc,ref fmt,0,out memory,IntPtr.Zero,0);
            if(dc==IntPtr.Zero||image==IntPtr.Zero||memory==IntPtr.Zero){
                var ex=new Win32Exception();Dispose();throw ex;
            }
            original=Native.SelectObject(dc,image);
            bitmap=new Bitmap(w,h,4*w,PixelFormat.Format32bppPArgb,memory);
            Canvas=Graphics.FromImage(bitmap);
        }
        public bool Solid(int x,int y){
            return x>=0&&x<Width&&y>=0&&y<Height&&Marshal.ReadByte(memory,(y*Width+x)*4+3)>15;
        }
        public void Present(IntPtr hwnd,int x,int y){
            Canvas.Flush();
            var blend=new Native.Blend{Opacity=255,Format=1};
            var zero=new Native.Pt(0,0);var dest=new Native.Pt(x,y);var size=new Native.Pt(Width,Height);
            if(!Native.UpdateLayeredWindow(hwnd,IntPtr.Zero,ref dest,ref size,dc,ref zero,0,ref blend,2))throw new Win32Exception();
        }
        public void Dispose(){
            if(Canvas!=null){Canvas.Dispose();Canvas=null;}
            if(bitmap!=null){bitmap.Dispose();bitmap=null;}
            if(original!=IntPtr.Zero){Native.SelectObject(dc,original);original=IntPtr.Zero;}
            if(image!=IntPtr.Zero){Native.DeleteObject(image);image=IntPtr.Zero;}
            if(dc!=IntPtr.Zero){Native.DeleteDC(dc);dc=IntPtr.Zero;}
        }
    }
}
