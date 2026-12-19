using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

namespace TwoPups {
    // Keep a real Windows context menu, including keyboard navigation and
    // placement at screen edges. Only the small paper-and-ink finish is custom.
    internal sealed class HomeMenu : ToolStripProfessionalRenderer {
        static readonly Color paper=Color.FromArgb(255,252,245);
        static readonly Color leaf=Color.FromArgb(36,100,86);
        static readonly Color cocoa=Color.FromArgb(67,47,41);
        static readonly Color rule=Color.FromArgb(224,207,181);
        public HomeMenu(){RoundedEdges=false;}
        protected override void OnRenderToolStripBackground(ToolStripRenderEventArgs e){e.Graphics.Clear(paper);}
        protected override void OnRenderImageMargin(ToolStripRenderEventArgs e){}
        protected override void OnRenderToolStripBorder(ToolStripRenderEventArgs e){
            using(var p=new Pen(Color.FromArgb(157,124,99)))
                e.Graphics.DrawRectangle(p,0,0,e.ToolStrip.Width-1,e.ToolStrip.Height-1);
        }
        protected override void OnRenderMenuItemBackground(ToolStripItemRenderEventArgs e){
            if(e.Item.Enabled&&!e.Item.Selected)return;
            using(var brush=new SolidBrush(!e.Item.Enabled?Color.FromArgb(229,240,223):Color.FromArgb(250,225,193)))
                e.Graphics.FillRectangle(brush,1,0,e.Item.Width-2,e.Item.Height);
        }
        protected override void OnRenderSeparator(ToolStripSeparatorRenderEventArgs e){
            using(var p=new Pen(rule))e.Graphics.DrawLine(p,11,e.Item.Height/2,e.Item.Width-10,e.Item.Height/2);
        }
        protected override void OnRenderItemCheck(ToolStripItemImageRenderEventArgs e){
            var g=e.Graphics;var s=g.Save();g.SmoothingMode=SmoothingMode.AntiAlias;
            float x=e.ImageRectangle.X+e.ImageRectangle.Width*.5f,y=e.Item.Height*.5f,r=e.ImageRectangle.Width*.32f;
            using(var p=new Pen(leaf,2.5f){StartCap=LineCap.Round,EndCap=LineCap.Round,LineJoin=LineJoin.Round})
                g.DrawLines(p,new[]{new PointF(x-r,y),new PointF(x-r*.29f,y+r*.64f),new PointF(x+r,y-r*.81f)});
            g.Restore(s);
        }
        protected override void OnRenderItemText(ToolStripItemTextRenderEventArgs e){
            e.TextColor=!e.Item.Enabled?leaf:object.Equals(e.Item.Tag,Commands.Quit)?Color.FromArgb(157,56,39):object.Equals(e.Item.Tag,Commands.Open)?leaf:cocoa;
            TextRenderer.DrawText(e.Graphics,e.Text,e.TextFont,e.TextRectangle,e.TextColor,e.TextFormat);
        }
        protected override void OnRenderArrow(ToolStripArrowRenderEventArgs e){e.ArrowColor=cocoa;base.OnRenderArrow(e);}
    }
}

namespace TwoPups {
    // One real keyboard-selectable menu item. Paint all four targets in
    // place instead of a flying submenu that can cover the dogs. No popup
    // or focus-stealing windows are created for this row.
    internal sealed class WidgetSizes : ToolStripMenuItem {
        static readonly string[] names={"迷你","适中","较大","大号"};
        internal System.Action<int> Choose;
        int value=1,hot=-1,pressed=-1;
        int Unit {get{return System.Math.Max(16,Font.Height);}}
        internal int Value{
            get{return value;}
            set{this.value=value;hot=pressed=-1;
                AccessibleName="挂件大小，当前"+names[value]+"，数字键一至四选择，回车切换下一档";Invalidate();}
        }
        public WidgetSizes(){
            Text="挂件大小";AutoSize=true;
            Margin=new Padding(0);Padding=new Padding(0);
        }
        public override Size GetPreferredSize(Size proposed){
            return new Size((int)(Unit*15.9),Unit*2+7);
        }
        Rectangle Cell(int n){
            int start=(int)(Unit*3.1);
            int span=(Width-start-Unit/2)/4;
            return new Rectangle(start+n*span+1,3,System.Math.Max(1,span-3),System.Math.Max(1,Height-6));
        }
        int Which(int x){
            for(int n=0;n<4;n++){var r=Cell(n);if(x>=r.Left-1&&x<r.Right+2)return n;}
            return -1;
        }
        protected override void OnMouseMove(MouseEventArgs e){
            base.OnMouseMove(e);int n=Which(e.X);
            if(hot!=n){hot=n;Invalidate();}
        }
        protected override void OnMouseLeave(System.EventArgs e){
            hot=-1;Invalidate();base.OnMouseLeave(e);
        }
        protected override void OnMouseDown(MouseEventArgs e){
            pressed=e.Button==MouseButtons.Left?Which(e.X):-1;
            base.OnMouseDown(e);
        }
        protected override void OnClick(System.EventArgs e){
            int n=pressed;pressed=-1;
            base.OnClick(e);
            if(Choose!=null)Choose(n<0?(value+1)%4:n);
        }
        protected override void OnPaint(PaintEventArgs e){
            var g=e.Graphics;
            var format=TextFormatFlags.HorizontalCenter|TextFormatFlags.VerticalCenter|TextFormatFlags.NoPadding;
            var leaf=Color.FromArgb(36,100,86);var ink=Color.FromArgb(67,47,41);
            TextRenderer.DrawText(g,"大小",Font,new Rectangle(1,0,Cell(0).Left-1,Height),ink,format);
            for(int n=0;n<4;n++){
                var area=Cell(n);
                using(var brush=new SolidBrush(n==value?leaf:n==hot?Color.FromArgb(255,223,188):Color.FromArgb(242,234,217)))
                    g.FillRectangle(brush,area);
                TextRenderer.DrawText(g,names[n],Font,area,n==value?Color.White:ink,format);
            }
            if(Selected&&hot<0)ControlPaint.DrawFocusRectangle(g,new Rectangle(2,1,Width-5,Height-3),leaf,Color.White);
        }
    }
}

