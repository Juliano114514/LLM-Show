package com.tencent.qqshow.core
{
   import com.tencent.utils.*;
   import flash.display.*;
   import flash.events.Event;
   import flash.events.IOErrorEvent;
   import flash.events.TimerEvent;
   import flash.filters.BlurFilter;
   import flash.filters.GlowFilter;
   import flash.net.URLLoader;
   import flash.net.URLLoaderDataFormat;
   import flash.net.URLRequest;
   import flash.system.Capabilities;
   import flash.system.LoaderContext;
   import flash.utils.Timer;
   
   public class View extends Sprite implements IEditable
   {
      
      public static var STYLE_CLASSIC:uint = 0;
      
      public static var STYLE_FASHION:uint = 1;
      
      public static var STYLE_CUSTOM:uint = 2;
      
      public static var STYLE_UNKNOWN:uint = 3;
      
      public static var STYLE_BONESHOW:uint = 4;
      
      public static var TYPE_NORMAL:uint = 0;
      
      public static var TYPE_BACKGROUND:uint = 1;
      
      public static var TYPE_FORCEGROUND:uint = 2;
      
      private static var MAX_TRY:uint = 5;
      
      private static var FocusFilters:Array = [new GlowFilter(16777164,10,12,12,1.5)];
      
      private static var NormalFilters:Array = [new BlurFilter(0,0,0)];
      
      private var _ldr:Loader = new Loader();
      
      private var _id:String;
      
      private var _depths:int;
      
      private var _url:String;
      
      private var _style:uint;
      
      private var _type:uint;
      
      private var _order:int;
      
      private var _focus:Boolean;
      
      private var _timer:Timer;
      
      private var _layer:int;
      
      private var _trytimes:uint = 0;
      
      private var _raw:String;
      
      public function View()
      {
         super();
         this._type = TYPE_NORMAL;
         this._style = STYLE_UNKNOWN;
         this._order = -1;
         this.filters = NormalFilters;
      }
      
      public function set url(param1:String) : void
      {
         this._url = param1;
      }
      
      public function get url() : String
      {
         return this._url;
      }
      
      public function set depths(param1:int) : void
      {
         this._depths = param1;
      }
      
      public function get depths() : int
      {
         return this._depths;
      }
      
      public function set id(param1:String) : void
      {
         this._id = param1;
      }
      
      public function get id() : String
      {
         return this._id;
      }
      
      public function set style(param1:uint) : void
      {
         this._style = param1;
      }
      
      public function get style() : uint
      {
         return this._style;
      }
      
      public function set type(param1:uint) : void
      {
         this._type = param1;
      }
      
      public function get type() : uint
      {
         return this._type;
      }
      
      public function set order(param1:int) : void
      {
         this._order = param1;
      }
      
      public function get order() : int
      {
         return this._order;
      }
      
      public function set layer(param1:int) : void
      {
         this._layer = param1;
      }
      
      public function get layer() : int
      {
         return this._layer;
      }
      
      public function launch() : void
      {
         addChild(this._ldr);
         if(this._url)
         {
            if(this._url.indexOf("/proxy/?") > -1)
            {
               this.loadWithLoader();
            }
            else
            {
               this.loadWithURLLoader();
            }
         }
         else
         {
            this.dispatchEvent(new Event(Event.COMPLETE));
         }
      }
      
      private function loadWithLoader() : void
      {
         this._ldr.contentLoaderInfo.addEventListener(Event.COMPLETE,this.completeHandler);
         this._ldr.contentLoaderInfo.addEventListener(IOErrorEvent.IO_ERROR,this.errorHandler);
         this._ldr.load(new URLRequest(this._url));
      }
      
      private function loadWithURLLoader() : void
      {
         var urlLoader:URLLoader = null;
         var onURLLoaderComplete:Function = null;
         var onURLLoaderError:Function = null;
         onURLLoaderComplete = function(param1:Event):void
         {
            var _loc2_:LoaderContext = null;
            if(Capabilities.playerType == "Desktop")
            {
               _loc2_ = new LoaderContext();
               _loc2_["allowCodeImport"] = true;
            }
            urlLoader.removeEventListener(Event.COMPLETE,onURLLoaderComplete);
            urlLoader.removeEventListener(IOErrorEvent.IO_ERROR,onURLLoaderError);
            _ldr.contentLoaderInfo.addEventListener(Event.COMPLETE,completeHandler);
            _ldr.contentLoaderInfo.addEventListener(IOErrorEvent.IO_ERROR,errorHandler);
            _ldr.loadBytes(urlLoader.data,_loc2_);
            addChild(_ldr);
         };
         onURLLoaderError = function(param1:IOErrorEvent):void
         {
            urlLoader.removeEventListener(Event.COMPLETE,onURLLoaderComplete);
            urlLoader.removeEventListener(IOErrorEvent.IO_ERROR,onURLLoaderError);
            errorHandler(param1);
         };
         urlLoader = new URLLoader();
         urlLoader.addEventListener(Event.COMPLETE,onURLLoaderComplete);
         urlLoader.addEventListener(IOErrorEvent.IO_ERROR,onURLLoaderError);
         urlLoader.dataFormat = URLLoaderDataFormat.BINARY;
         urlLoader.load(new URLRequest(this._url));
      }
      
      private function errorHandler(param1:IOErrorEvent) : void
      {
         this.dispatchEvent(param1);
         this.dispatchEvent(new Event(Event.COMPLETE));
      }
      
      private function completeHandler(param1:Event) : void
      {
         if(this._url.indexOf("/proxy/?") > -1 && Boolean(param1.target.content))
         {
            param1.target.content.addEventListener("CACHE_COMPLETE",this.cachedHandler);
            param1.target.content.addEventListener(IOErrorEvent.IO_ERROR,this.cachedHandler);
         }
         else
         {
            this.dispatchEvent(new Event(Event.COMPLETE));
         }
      }
      
      private function cachedHandler(param1:Event) : void
      {
         if(param1.type == "CACHE_COMPLETE")
         {
            this.dispatchEvent(new Event(Event.COMPLETE));
            return;
         }
      }
      
      public function focus() : void
      {
         if(this._timer != null)
         {
            this._timer.stop();
         }
         this.filters = FocusFilters;
         this._focus = true;
      }
      
      public function blur() : void
      {
         if(this._timer != null)
         {
            this._timer.stop();
         }
         this.filters = NormalFilters;
         this._focus = false;
      }
      
      public function flash() : void
      {
         if(this._timer == null)
         {
            this._timer = new Timer(100,5);
            this._timer.addEventListener(TimerEvent.TIMER,this.timerHandler);
            this._timer.addEventListener(TimerEvent.TIMER_COMPLETE,this.timecHandler);
         }
         this._timer.start();
      }
      
      private function timerHandler(param1:TimerEvent) : void
      {
         if(this.filters != null && this.filters[0] is BlurFilter)
         {
            this.filters = FocusFilters;
         }
         else
         {
            this.filters = NormalFilters;
         }
      }
      
      private function timecHandler(param1:TimerEvent) : void
      {
         this.filters = FocusFilters;
      }
      
      public function get isFocus() : Boolean
      {
         return this._focus;
      }
      
      public function get raw() : String
      {
         return this._raw;
      }
      
      public function set raw(param1:String) : void
      {
         this._raw = param1;
      }
      
      public function get ldr() : Loader
      {
         return this._ldr;
      }
   }
}

