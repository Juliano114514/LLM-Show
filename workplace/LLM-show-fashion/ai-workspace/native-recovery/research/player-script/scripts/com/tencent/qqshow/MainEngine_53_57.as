package com.tencent.qqshow
{
   import com.adobe.crypto.MD5;
   import com.tencent.qqshow.core.BuddyView;
   import com.tencent.qqshow.data.BuddyConfig;
   import com.tencent.qqshow.data.BuddyString;
   import com.tencent.qqshow.data.CompoundBuddyString;
   import flash.display.Bitmap;
   import flash.display.BitmapData;
   import flash.display.Sprite;
   import flash.display.StageAlign;
   import flash.display.StageScaleMode;
   import flash.events.ErrorEvent;
   import flash.events.Event;
   import flash.events.IOErrorEvent;
   import flash.events.SecurityErrorEvent;
   import flash.net.URLLoader;
   import flash.net.URLRequest;
   import flash.net.URLRequestMethod;
   import flash.net.URLVariables;
   import flash.system.Security;
   import flash.ui.ContextMenu;
   import flash.ui.ContextMenuItem;
   import flash.utils.Dictionary;
   
   [SWF(width="500", height="375", backgroundColor="#ffffff", frameRate="24")]
   public class MainEngine_53_57 extends Sprite
   {
      
      private static const CGI:String = "//show.qq.com/cgi-bin/qqshow_flashav_info";
      
      private static const IS_TEST:Boolean = false;
      
      private static const BEFORE_POSTURE:String = "_100_0_0_0_0#20000015_0_53_0_53_0_0_0_100#";
      
      private static const CLOTH_POSTURE_MALE:String = "|20000066_1_20000067_2_20000068_6_20000069_7_";
      
      private static const HAND_MALE:String = "20001377_5_20001376_8";
      
      private static const AFTER_POSTURE_MALE:String = "#&20000357_472_0_0_0_100_100_0|20000357_473_0_0_0_100_100_0|20000356_468_0_0_0_100_100_0|20000356_469_0_0_0_100_100_0|20000355_461_0_0_0_100_100_0|20000354_465_0_0_0_100_100_0|20000353_402_0_0_0_100_100_0|20000353_482_0_0_0_100_100_0|20000352_451_0_0_0_100_100_0";
      
      private static const CLOTH_POSTURE_FEMALE:String = "|20000070_1_20000071_2_20000072_6_20000073_7_";
      
      private static const HAND_FEMALE:String = "20001374_5_20001375_8";
      
      private static const AFTER_POSTURE_FEMALE:String = "#&20000361_472_0_0_0_100_100_0|20000361_473_0_0_0_100_100_0|20000358_451_0_0_0_100_100_0|20000360_465_0_0_0_100_100_0|20000359_482_0_0_0_100_100_0|20000363_461_0_0_0_100_100_0|20000362_468_0_0_0_100_100_0|20000362_469_0_0_0_100_100_0";
      
      private var _engineLayer:int = 0;
      
      private var _uin:String;
      
      private var _show:String;
      
      private var _posture:String;
      
      private var _sex:String;
      
      private var _useCache:Boolean = false;
      
      private var _view:BuddyView;
      
      private var _cache:Bitmap;
      
      private var _hasAddedToStage:Boolean = false;
      
      private var _hasValidSize:Boolean = false;
      
      private var _isRendering:Boolean = true;
      
      private var _bitmapDict:Dictionary;
      
      private var _started:Boolean = false;
      
      public function MainEngine_53_57()
      {
         super();
         this.systemConfig();
         this.checkLayer();
         addEventListener(Event.ADDED_TO_STAGE,this.onAddedToStage);
         this.checkSize();
         this.checkShow();
      }
      
      private function systemConfig() : void
      {
         var _loc1_:ContextMenu = new ContextMenu();
         _loc1_.hideBuiltInItems();
         var _loc2_:ContextMenuItem = new ContextMenuItem("v2013081602",true,false);
         _loc1_.customItems = [_loc2_];
         contextMenu = _loc1_;
         stage.align = StageAlign.TOP_LEFT;
         stage.scaleMode = StageScaleMode.NO_SCALE;
         Security.allowDomain("show.qq.com");
         Security.allowDomain("*.qq.com");
         Security.allowDomain("qq.com");
         Security.allowDomain("qqshow2-item.qq.com");
         Security.allowDomain("imgcache.qq.com");
         this._bitmapDict = new Dictionary();
      }
      
      private function applyShowStringHandler(... rest) : void
      {
         if(Boolean(rest[0]) && rest[0] != "")
         {
            this._show = unescape(rest[0]);
            this._started = false;
            addEventListener(Event.ADDED_TO_STAGE,this.onAddedToStage);
            this.checkSize();
            this.checkShow();
            return;
         }
      }
      
      private function checkLayer() : void
      {
         var _loc3_:Array = null;
         if(Boolean(root.loaderInfo.parameters.sItems) && root.loaderInfo.parameters.sItems != "")
         {
            this._show = unescape(root.loaderInfo.parameters.sItems);
         }
         this._uin = root.loaderInfo.parameters.uin;
         this._posture = IS_TEST ? "" : root.loaderInfo.parameters.posture;
         this._sex = IS_TEST ? "F" : root.loaderInfo.parameters.sex;
         if((Boolean(!this._show || this._show == "" || this._show == "null")) && Boolean(this._posture) && this._posture != "")
         {
            _loc3_ = this._posture.split("|");
            if(_loc3_.length == 3)
            {
               this._show = (this._sex == "M" ? "B1#0" : "B1#1") + BEFORE_POSTURE + _loc3_[0] + "|" + _loc3_[1] + (this._sex == "M" ? CLOTH_POSTURE_MALE : CLOTH_POSTURE_FEMALE) + _loc3_[2] + (this._sex == "M" ? AFTER_POSTURE_MALE : AFTER_POSTURE_FEMALE);
            }
            else
            {
               if(_loc3_.length != 2)
               {
                  return;
               }
               this._show = (this._sex == "M" ? "B1#0" : "B1#1") + BEFORE_POSTURE + this._posture + (this._sex == "M" ? CLOTH_POSTURE_MALE + HAND_MALE + AFTER_POSTURE_MALE : CLOTH_POSTURE_FEMALE + HAND_FEMALE + AFTER_POSTURE_FEMALE);
            }
         }
         var _loc1_:Boolean = this._show != null && this._show != "";
         var _loc2_:Boolean = this._uin != null && this._uin != "" && !isNaN(Number(this._uin));
         if(!_loc1_ && !_loc2_)
         {
            return;
         }
         this._engineLayer = _loc1_ ? 53 : 57;
      }
      
      private function checkSize() : void
      {
         var onEnterFrame:Function = null;
         onEnterFrame = function(param1:Event):void
         {
            if(stage.stageWidth != 0 && stage.stageHeight != 0)
            {
               removeEventListener(Event.ENTER_FRAME,onEnterFrame);
               _hasValidSize = true;
               if(_hasAddedToStage == true && _show != null && _show != "")
               {
                  start();
               }
            }
         };
         addEventListener(Event.ENTER_FRAME,onEnterFrame);
      }
      
      private function checkShow() : void
      {
         var ur:URLRequest;
         var uv:URLVariables;
         var ul:URLLoader = null;
         var onComplete:Function = null;
         var onError:Function = null;
         onComplete = function(param1:Event):void
         {
            ul.removeEventListener(Event.COMPLETE,onComplete);
            ul.removeEventListener(IOErrorEvent.IO_ERROR,onError);
            ul.removeEventListener(SecurityErrorEvent.SECURITY_ERROR,onError);
            var _loc2_:XML = new XML(param1.currentTarget.data);
            var _loc3_:int = parseInt(_loc2_.@code);
            var _loc4_:String = _loc2_.@message;
            var _loc5_:String = _loc2_.@uin;
            _show = _loc2_.@show;
            if(_loc3_ != 0)
            {
               errorShow(_loc3_,_loc4_);
               return;
            }
            if(_hasValidSize && _hasAddedToStage)
            {
               start();
            }
         };
         onError = function(param1:ErrorEvent):void
         {
            ul.removeEventListener(Event.COMPLETE,onComplete);
            ul.removeEventListener(IOErrorEvent.IO_ERROR,onError);
            ul.removeEventListener(SecurityErrorEvent.SECURITY_ERROR,onError);
            errorShow(-1001,param1.text);
         };
         if(this._show != null && this._show != "")
         {
            if(this._hasAddedToStage && this._hasValidSize)
            {
               this.start();
            }
            return;
         }
         ul = new URLLoader();
         ur = new URLRequest(CGI);
         uv = new URLVariables();
         uv.uin = this._uin;
         uv.info = "1";
         ur.method = URLRequestMethod.POST;
         ur.data = uv;
         ul.addEventListener(Event.COMPLETE,onComplete);
         ul.addEventListener(IOErrorEvent.IO_ERROR,onError);
         ul.addEventListener(SecurityErrorEvent.SECURITY_ERROR,onError);
         ul.load(ur);
      }
      
      private function start() : void
      {
         stage.addEventListener(Event.RESIZE,this.onStageResize);
         this.renderView(this._show);
      }
      
      private function renderView(param1:String) : void
      {
         var showMD5:String;
         var conf:BuddyConfig;
         var buddyStr:CompoundBuddyString;
         var onViewComplete:Function = null;
         var showInfo:String = param1;
         onViewComplete = function(param1:Event):void
         {
            _view.removeEventListener(Event.COMPLETE,onViewComplete);
            _useCache = _view.onEffect || _engineLayer == 53;
            if(_useCache)
            {
               _cache = new Bitmap();
               addChild(_cache);
            }
            else
            {
               addChild(_view);
            }
            adjustSize();
         };
         if(this._started)
         {
            return;
         }
         this._started = true;
         if(showInfo == null || showInfo == "")
         {
            this.errorShow(-1000,"Parse show info erro.");
            return;
         }
         if(Boolean(this._view) && Boolean(this._view.stage))
         {
            this._view.parent.removeChild(this._view);
            this._view = null;
         }
         if(Boolean(this._cache) && Boolean(this._cache.stage))
         {
            this._cache.parent.removeChild(this._cache);
            this._cache.bitmapData = null;
         }
         showMD5 = MD5.hash(this._show);
         if(this._bitmapDict[showMD5])
         {
            addChild(this._cache);
            this._cache.bitmapData = this._bitmapDict[showMD5];
            return;
         }
         conf = new BuddyConfig(this.buildItemURL,BuddyString.LEVEL_ALL_WITHSCALE,true,true,true);
         buddyStr = new CompoundBuddyString();
         buddyStr.initialize(conf);
         this._view = buddyStr.deserialize(showInfo) as BuddyView;
         this._view.addEventListener(Event.COMPLETE,onViewComplete);
         this._view.addEventListener(IOErrorEvent.IO_ERROR,this.doNothing);
         this._view.launch();
      }
      
      private function adjustSize() : void
      {
         var bd:BitmapData = null;
         var _showMD5:String = null;
         if(this._useCache)
         {
            try
            {
               bd = BuddyView(this._view).vectorCache(stage.stageWidth,stage.stageHeight);
               this._cache.bitmapData = bd;
               _showMD5 = MD5.hash(this._show);
               if(!this._bitmapDict[_showMD5])
               {
                  this._bitmapDict[_showMD5] = this._cache.bitmapData;
               }
            }
            catch(error:Error)
            {
               errorShow(-1000,"Parse show info erro.");
            }
         }
         else
         {
            this._view.scaleX = stage.stageWidth / BuddyView.STANDARD_WIDTH;
            this._view.scaleY = stage.stageHeight / BuddyView.STANDARD_HEIGHT;
         }
      }
      
      private function clear() : void
      {
      }
      
      private function buildItemURL(param1:String, param2:int) : String
      {
         var _loc5_:Array = null;
         var _loc6_:String = null;
         var _loc3_:String = "//qqshow2-udv.qq.com/";
         var _loc4_:String = "//qqshow2-item.qq.com/";
         if(param1.indexOf(".") > -1)
         {
            _loc5_ = param1.split(".");
            _loc6_ = _loc3_ + _loc5_[0] + "_" + _loc5_[1] + "_" + _loc5_[2] + "_" + param2;
         }
         else
         {
            _loc6_ = _loc4_ + param1 + "/" + param2.toString() + "/02/";
         }
         return _loc6_;
      }
      
      private function onAddedToStage(param1:Event) : void
      {
         removeEventListener(Event.ADDED_TO_STAGE,this.onAddedToStage);
         this._hasAddedToStage = true;
         if(this._hasValidSize && this._show != null && this._show != "")
         {
            this.start();
         }
      }
      
      private function onStageResize(param1:Event) : void
      {
         if(this._view == null)
         {
            return;
         }
         this.adjustSize();
      }
      
      private function errorShow(param1:int, param2:String) : void
      {
         switch(param1)
         {
            case -1000:
            case -1001:
         }
      }
      
      private function doNothing(... rest) : void
      {
      }
   }
}

