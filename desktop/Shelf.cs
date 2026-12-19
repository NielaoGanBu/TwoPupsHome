using System;
using System.IO;
using System.Text;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Security.Cryptography;
using System.Diagnostics;
using System.Linq;
using System.Reflection;

namespace TwoPups {
    public sealed class Settings {
        public int size=1;
        public double x=-1,y=-1;
        public string screen="";
        public bool quiet=false,tuck=true,caption=true,taught=false;
    }
    internal sealed class Shelf {
        public readonly string Root,Slots,Loader,Profile,Token;
        public readonly bool Testing;
        public readonly JavaScriptSerializer Json=new JavaScriptSerializer{MaxJsonLength=24*1024*1024,RecursionLimit=48};
        public Settings Options;
        public string Slot,Seed;
        public bool Recovered;
        string lastRecord;
        static readonly UTF8Encoding Utf8=new UTF8Encoding(false,true);
        const string Name="TwoPupsHome";
        public Shelf(string test){
            Testing=test!=null;
            Token=Testing?test:"regular";
            Root=Testing?Path.Combine(Path.GetTempPath(),"TwoPups-Test",test):
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),Name);
            Slots=Path.Combine(Root,"Houses");
            Profile=Path.Combine(Root,"WebView2");
            Loader=Path.Combine(Root,"Runtime","1.0.3405.78-x64");
        }
        public string FileAt(string name){return Path.Combine(Root,name);}
        public static byte[] Asset(string id){
            using(Stream s=Assembly.GetExecutingAssembly().GetManifestResourceStream(id)){
                if(s==null)throw new FileNotFoundException("缺少内置文件 "+id);
                using(var m=new MemoryStream()){s.CopyTo(m);return m.ToArray();}
            }
        }
        public static string Digest(byte[] data){
            using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(data)).Replace("-","").ToLowerInvariant();
        }
        public static void Atomic(string path,string text,bool backup){
            byte[] bytes=Utf8.GetBytes(text);
            string part=path+"."+Guid.NewGuid().ToString("N")+".part";
            try{
                using(var stream=new FileStream(part,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                    stream.Write(bytes,0,bytes.Length);
                    if(backup)stream.Flush(true);else stream.Flush();
                }
                if(File.Exists(path))File.Replace(part,path,backup?path+".bak":null,true);
                else File.Move(part,path);
            }finally{if(File.Exists(part))File.Delete(part);}
        }
        public void Start(){
            Directory.CreateDirectory(Slots);
            Directory.CreateDirectory(Loader);
            Directory.CreateDirectory(Profile);
            Atomic(FileAt("instance.pid"),Process.GetCurrentProcess().Id.ToString(),false);
            string file=Path.Combine(Loader,"WebView2Loader.dll");
            var native=Asset("WebView2Loader.dll");
            var hash=Digest(native);
            if(!File.Exists(file)||Digest(File.ReadAllBytes(file))!=hash){
                string part=file+"."+Guid.NewGuid().ToString("N")+".part";
                try{
                    File.WriteAllBytes(part,native);
                    if(File.Exists(file))File.Replace(part,file,null);else File.Move(part,file);
                }finally{if(File.Exists(part))File.Delete(part);}
            }
            if(Digest(File.ReadAllBytes(file))!=hash)throw new IOException("内置 WebView2 加载器校验失败。");
            try{Options=Json.Deserialize<Settings>(File.ReadAllText(FileAt("widget.json"),Utf8));}catch{}
            if(Options==null)Options=new Settings();
            Options.size=Math.Min(3,Math.Max(0,Options.size));
            string active="home";
            if(File.Exists(FileAt("active.txt"))){
                active=File.ReadAllText(FileAt("active.txt"),Utf8).Trim();
                if(!Valid(active)||!File.Exists(RecordPath(active)))active="home";
            }
            Mount(active);
        }
        public void OptionsChanged(){Atomic(FileAt("widget.json"),Json.Serialize(Options),false);}
        // Slot names and the origin are owned by this program. A game message
        // cannot choose a directory, an output extension or an external URL.
        static bool Valid(string id){return id=="home"||(id!=null&&Regex.IsMatch(id,@"\As[a-f0-9]{32}\z"));}
        string RecordPath(string id){
            if(!Valid(id))throw new InvalidDataException("存档位无效。");
            return Path.Combine(Slots,id+".json");
        }
        public string LastRecord{get{return lastRecord;}}
        public string Label(string slot){
            if(slot=="home")return "第一间小屋";
            string path=RecordPath(slot);
            return "迁入 "+File.GetCreationTime(path).ToString("MM-dd HH:mm")+" · "+slot.Substring(1,4);
        }
        public string Boot(){
            var slots=new List<object>();
            slots.Add(new{id="home",name=Label("home")});
            foreach(string path in Directory.GetFiles(Slots,"s*.json").OrderByDescending(q=>File.GetCreationTime(q))){
                var id=Path.GetFileNameWithoutExtension(path);
                if(Valid(id))slots.Add(new{id=id,name=Label(id)});
            }
            return Convert.ToBase64String(Utf8.GetBytes(Json.Serialize(new{slot=Slot,nonce=Seed,record=lastRecord,slots=slots})));
        }
        void Validate(string record){
            if(String.IsNullOrEmpty(record)||record.Length>8*1024*1024)throw new InvalidDataException("进度格式或容量不符合要求。");
            var obj=Json.DeserializeObject(record) as Dictionary<string,object>;
            object state=null;
            if(obj==null||!obj.TryGetValue("state",out state))throw new InvalidDataException("存档中没有小屋。");
            var s=state as Dictionary<string,object>;
            if(s==null||!s.ContainsKey("day")||!s.ContainsKey("minute")||!s.ContainsKey("schema")||
                !s.ContainsKey("collection")||!s.ContainsKey("workroom")||!s.ContainsKey("post"))
                throw new InvalidDataException("进度文件不完整。");
        }
        string Check(string path){
            if(new FileInfo(path).Length>24*1024*1024)throw new InvalidDataException("进度过大。");
            string record=File.ReadAllText(path,Utf8);Validate(record);return record;
        }
        void Mount(string id){
            string file=RecordPath(id),record="";
            if(File.Exists(file)||File.Exists(file+".bak")){
                try{record=Check(file);}
                catch{
                    try{record=Check(file+".bak");}
                    catch{throw new InvalidDataException("此存档和上一次备份无法读取，原文件已保留。");}
                    if(File.Exists(file))File.Copy(file,file+".unreadable-"+DateTime.UtcNow.Ticks,false);
                    Atomic(file,record,false);Recovered=true;
                }
            }else if(id!="home")throw new FileNotFoundException("没有这间小屋。");
            lastRecord=record;Slot=id;Seed=Guid.NewGuid().ToString("N");
        }
        public void Commit(){
            if(!File.Exists(FileAt("active.txt"))||File.ReadAllText(FileAt("active.txt"),Utf8)!=Slot)
                Atomic(FileAt("active.txt"),Slot,true);
        }
        public void Store(string text){
            if(lastRecord==text)return;
            Validate(text);Atomic(RecordPath(Slot),text,true);lastRecord=text;
        }
        public void Change(string id,string fresh){
            string path=RecordPath(id);
            if(!String.IsNullOrEmpty(fresh)){
                if(id=="home"||File.Exists(path)||File.Exists(path+".bak"))throw new IOException("该存档位已存在。");
                Validate(fresh);
                using(var stream=new FileStream(path,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                    var b=Utf8.GetBytes(fresh);stream.Write(b,0,b.Length);stream.Flush(true);
                }
            }
            Mount(id);
            // Commit the active pointer only after this game has sent "ready".
        }
        public void Log(string what){
            try{
                string path=FileAt("client.log");
                if(File.Exists(path)&&new FileInfo(path).Length>1024*512)File.Move(path,path+"."+DateTime.UtcNow.Ticks);
                File.AppendAllText(path,DateTime.Now.ToString("s")+"  "+what+Environment.NewLine,Utf8);
            }catch{}
        }
    }
}
