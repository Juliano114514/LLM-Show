package com.tencent.qqshow.core
{
   import flash.display.BitmapData;
   import flash.display.DisplayObjectContainer;
   import flash.display.Sprite;
   import flash.errors.IllegalOperationError;
   import flash.events.Event;
   
   public class BuddyView extends GroupView
   {
      
      public static const STANDARD_WIDTH:Number = 140;
      
      public static const STANDARD_HEIGHT:Number = 226;
      
      private var _sex:String;
      
      private var _uin:String;
      
      private var _rawInfo:String;
      
      private var _isCustom:Boolean;
      
      private var _background:GroupView;
      
      private var _body:GroupView;
      
      private var _forceground:GroupView;
      
      private var _onEffect:Boolean = false;
      
      private var _effectID:int = 0;
      
      private var _effectTarget:int = 0;
      
      private var _effectParams:Array;
      
      private var isComplete:Boolean = false;
      
      public function BuddyView()
      {
         super();
         addEventListener(Event.COMPLETE,this.onComplete);
      }
      
      public function set sex(param1:String) : void
      {
         this._sex = param1;
      }
      
      public function get sex() : String
      {
         return this._sex;
      }
      
      public function set uin(param1:String) : void
      {
         this._uin = param1;
      }
      
      public function get uin() : String
      {
         return this._uin;
      }
      
      public function set rawInfo(param1:String) : void
      {
         this._rawInfo = param1;
      }
      
      public function get rawInfo() : String
      {
         return this._rawInfo;
      }
      
      public function set isCustom(param1:Boolean) : void
      {
         this._isCustom = param1;
      }
      
      public function get isCustom() : Boolean
      {
         return this._isCustom;
      }
      
      public function set background(param1:GroupView) : void
      {
         this._background = param1;
         this.insertView(param1,0);
      }
      
      public function get background() : GroupView
      {
         return this._background;
      }
      
      public function set body(param1:GroupView) : void
      {
         this._body = param1;
         if(this._forceground != null)
         {
            this.insertView(param1,this.getChildIndex(this._forceground));
         }
         else
         {
            this.addView(param1);
         }
      }
      
      public function get body() : GroupView
      {
         return this._body;
      }
      
      public function set forceground(param1:GroupView) : void
      {
         this._forceground = param1;
         this.addView(param1);
      }
      
      public function get forceground() : GroupView
      {
         return this._forceground;
      }
      
      public function get onEffect() : Boolean
      {
         return this._onEffect;
      }
      
      public function get effectID() : int
      {
         return this._effectID;
      }
      
      public function get effectTarget() : int
      {
         return this._effectTarget;
      }
      
      public function get effectParams() : Array
      {
         return this._effectParams.slice();
      }
      
      override public function set width(param1:Number) : void
      {
         throw new IllegalOperationError("The property \'height\' cannot be performed on the BuddyView class.");
      }
      
      override public function get width() : Number
      {
         return super.width;
      }
      
      override public function set height(param1:Number) : void
      {
         throw new IllegalOperationError("The property \'height\' cannot be performed on the BuddyView class.");
      }
      
      override public function get height() : Number
      {
         return super.height;
      }
      
      public function setEffect(param1:int, param2:int, ... rest) : void
      {
         var targetFilters:Array = null;
         var id:int = param1;
         var target:int = param2;
         var params:Array = rest;
         var tempID:int = id;
         var isSuccess:Boolean = true;
         if(this._background != null)
         {
            this._background.filters = [];
         }
         filters = [];
         if(target != 1 && target != 2)
         {
            graphics.clear();
            this._onEffect = false;
            return;
         }
         try
         {
            targetFilters = EffectFactory.create(tempID,target,params);
         }
         catch(error:ArgumentError)
         {
            _onEffect = false;
            return;
         }
         switch(target)
         {
            case 1:
               if(this._background != null)
               {
                  this._background.filters = targetFilters;
               }
               this._onEffect = true;
               break;
            case 2:
               filters = targetFilters;
               this._onEffect = true;
         }
      }
      
      public function vectorCache(param1:Number = 140, param2:Number = 226) : BitmapData
      {
         var _loc4_:Sprite = null;
         if(this.isComplete == false)
         {
            throw new IllegalOperationError("This view has not loaded completly. " + "You could not use this method.");
         }
         var _loc3_:DisplayObjectContainer = parent;
         var _loc5_:Sprite = new Sprite();
         if(_loc3_ != null)
         {
            _loc4_ = new Sprite();
            _loc3_.addChildAt(_loc4_,_loc3_.getChildIndex(this));
            _loc3_.removeChild(this);
         }
         _loc5_.addChild(this);
         var _loc6_:Number = this.scaleX;
         var _loc7_:Number = this.scaleY;
         this.scaleX = param1 / BuddyView.STANDARD_WIDTH;
         this.scaleY = param2 / BuddyView.STANDARD_HEIGHT;
         var _loc8_:BitmapData = new BitmapData(param1,param2,true,16777215);
         _loc8_.draw(_loc5_);
         _loc5_.removeChild(this);
         if(_loc3_ != null)
         {
            _loc3_.addChildAt(this,_loc3_.getChildIndex(_loc4_));
            _loc3_.removeChild(_loc4_);
         }
         this.scaleX = _loc6_;
         this.scaleY = _loc7_;
         return _loc8_;
      }
      
      override public function getItemByLayer(param1:int) : View
      {
         if(param1 < 250)
         {
            if(this._background)
            {
               return this._background.getItemByLayer(param1);
            }
         }
         else if(param1 > 650)
         {
            if(this._forceground)
            {
               return this._forceground.getItemByLayer(param1);
            }
         }
         else if(this._body)
         {
            return this._body.getItemByLayer(param1);
         }
         return null;
      }
      
      override public function getItemByLayerList(param1:int) : Array
      {
         var _loc2_:* = undefined;
         if(param1 < 250)
         {
            if(this._background)
            {
               return this._background.getItemByLayerList(param1);
            }
         }
         if(param1 > 650)
         {
            if(this._forceground)
            {
               if(!this._forceground.getItemByLayer(param1))
               {
                  _loc2_ = this._body.getItemByLayerList(param1);
               }
               else
               {
                  _loc2_ = this._forceground.getItemByLayerList(param1);
               }
               return _loc2_;
            }
         }
         else if(this._body)
         {
            return this._body.getItemByLayerList(param1);
         }
         return null;
      }
      
      private function onComplete(param1:Event) : void
      {
         removeEventListener(Event.COMPLETE,this.onComplete);
         this.isComplete = true;
      }
   }
}

