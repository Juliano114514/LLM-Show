package com.tencent.qqshow.core
{
   import flash.events.Event;
   import flash.events.IOErrorEvent;
   
   public class GroupView extends View
   {
      
      public static var TYPE_BUDDY:uint = 1;
      
      public static var TYPE_ADDON:uint = 2;
      
      public static var TYPE_BACKGROUND:uint = 3;
      
      public static var TYPE_FORCEGROUND:uint = 4;
      
      public static var STYLE_CLASSIC:uint = 0;
      
      public static var STYLE_FASHION:uint = 1;
      
      private var _rawHidden:String;
      
      protected var _counter:uint = 0;
      
      private var _hasError:Boolean = false;
      
      public function GroupView()
      {
         super();
      }
      
      public function addView(param1:View) : uint
      {
         this.addChild(param1);
         return this.numChildren - 1;
      }
      
      public function insertView(param1:View, param2:uint) : void
      {
         this.addChildAt(param1,param2);
      }
      
      public function getViewById(param1:String) : View
      {
         return this.getChildByName(param1) as View;
      }
      
      public function removeView(param1:View) : void
      {
         if(param1 == null || !this.contains(param1))
         {
            return;
         }
         this.removeChild(param1);
      }
      
      public function removeViewById(param1:String) : void
      {
         this.removeView(this.getViewById(param1));
      }
      
      override public function launch() : void
      {
         var _loc1_:View = null;
         this._counter = this.numChildren;
         if(this._counter == 0)
         {
            this.dispatchEvent(new Event(Event.COMPLETE));
            return;
         }
         var _loc2_:uint = 0;
         while(_loc2_ < this.numChildren)
         {
            _loc1_ = this.getChildAt(_loc2_) as View;
            if(!(_loc1_ is View))
            {
               --this._counter;
            }
            else
            {
               _loc1_.addEventListener(Event.COMPLETE,this.completeHandler);
               _loc1_.addEventListener(IOErrorEvent.IO_ERROR,this.errorHandler);
               _loc1_.launch();
            }
            _loc2_++;
         }
      }
      
      private function errorHandler(param1:IOErrorEvent) : void
      {
         this.dispatchEvent(param1);
      }
      
      protected function completeHandler(param1:Event) : void
      {
         if(--this._counter == 0)
         {
            this.dispatchEvent(new Event(Event.COMPLETE));
         }
      }
      
      public function set rawHidden(param1:String) : void
      {
         this._rawHidden = param1;
      }
      
      public function get rawHidden() : String
      {
         return this._rawHidden;
      }
      
      public function getCount(param1:Class) : uint
      {
         var _loc2_:uint = 0;
         var _loc3_:uint = 0;
         while(_loc3_ < this.numChildren)
         {
            if(this.getChildAt(_loc3_) is param1)
            {
               _loc2_++;
            }
            _loc3_++;
         }
         return _loc2_;
      }
      
      public function removeAll() : void
      {
         var _loc1_:* = int(this.numChildren - 1);
         while(_loc1_ >= 0)
         {
            this.removeChildAt(_loc1_);
            _loc1_--;
         }
      }
      
      public function getItemByLayer(param1:int) : View
      {
         var _loc2_:View = null;
         var _loc3_:int = 0;
         while(_loc3_ < numChildren)
         {
            _loc2_ = getChildAt(_loc3_) as View;
            if(Boolean(_loc2_) && _loc2_.layer == param1)
            {
               return _loc2_;
            }
            _loc3_++;
         }
         return null;
      }
      
      public function getItemByLayerList(param1:int) : Array
      {
         var _loc2_:Array = null;
         var _loc3_:View = null;
         var _loc4_:int = 0;
         while(_loc4_ < numChildren)
         {
            _loc3_ = getChildAt(_loc4_) as View;
            if(Boolean(_loc3_) && _loc3_.layer == param1)
            {
               if(!_loc2_)
               {
                  _loc2_ = [];
               }
               _loc2_.push(_loc3_);
            }
            else if(_loc2_)
            {
               return _loc2_;
            }
            _loc4_++;
         }
         return _loc2_;
      }
   }
}

