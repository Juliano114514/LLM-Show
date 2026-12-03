package com.tencent.qqshow.data
{
   import com.tencent.qqshow.core.BuddyView;
   import com.tencent.qqshow.core.GroupView;
   import com.tencent.qqshow.core.View;
   import flash.display.BlendMode;
   import flash.geom.Rectangle;
   
   public class BuddyString extends GroupString
   {
      
      private static const SEPARATOR_CHAR:String = "#";
      
      private static const EFFECT_SEPARATOR_CHAR:String = ",";
      
      public static const LEVEL_ALL:uint = 0;
      
      public static const LEVEL_BUDDY_ONLY:uint = 1;
      
      public static const LEVEL_BUDDY_ADDONS:uint = 2;
      
      public static const LEVEL_NO_BACKGROUND:uint = 3;
      
      public static const LEVEL_BUDDY_ONLY_NOHEADER:uint = 4;
      
      public static const LEVEL_ALL_WITHSCALE:uint = 5;
      
      public static const LEVEL_BUDDY_ONLY_WITHSCALE:uint = 6;
      
      public static const LEVEL_BUDDY_ADDONS_WITHSCALE:uint = 7;
      
      public static const LEVEL_BACKGROUND_ONLY:uint = 8;
      
      public static const LEVEL_HEADER_ONLY:uint = 9;
      
      public static const LEVEL_HEADER_ONLY_WITHSCALE:uint = 10;
      
      public static const LEVEL_NO_HEADER:uint = 11;
      
      public static const LEVEL_NO_HEADER_WITHSCALE:uint = 12;
      
      private static var LEVEL_INFORMATION:Array = [{
         "allow":null,
         "denied":null,
         "scale":false
      },{
         "allow":{
            "begin":393,
            "end":492
         },
         "denied":null,
         "scale":false
      },{
         "allow":{
            "begin":249,
            "end":651,
            "other":999
         },
         "denied":null,
         "scale":false
      },{
         "allow":null,
         "denied":{
            "begin":49,
            "end":57
         },
         "scale":false
      },{
         "allow":{
            "begin":393,
            "end":492
         },
         "denied":{
            "begin":449,
            "end":493,
            "other":402
         },
         "scale":false
      },{
         "allow":null,
         "denied":null,
         "scale":true
      },{
         "allow":{
            "begin":393,
            "end":492
         },
         "denied":null,
         "scale":true
      },{
         "allow":{
            "begin":249,
            "end":651,
            "other":999
         },
         "denied":null,
         "scale":true
      },{
         "allow":{
            "begin":49,
            "end":57
         },
         "denied":null,
         "scale":false
      },{
         "allow":{
            "begin":449,
            "end":493,
            "other":402
         },
         "denied":null,
         "scale":false
      },{
         "allow":{
            "begin":449,
            "end":493,
            "other":402
         },
         "denied":null,
         "scale":true
      },{
         "allow":null,
         "denied":{
            "begin":449,
            "end":493,
            "other":402
         },
         "scale":false
      },{
         "allow":null,
         "denied":{
            "begin":449,
            "end":493,
            "other":402
         },
         "scale":true
      }];
      
      private var _allowScale:Boolean = false;
      
      private var _buddyLevel:uint = 0;
      
      private var _openEffect:Boolean = false;
      
      private var _realfacialBlendMode:Boolean = false;
      
      public function BuddyString()
      {
         super();
      }
      
      override public function initialize(param1:*) : void
      {
         if(param1.buddyLevel != null)
         {
            this._buddyLevel = param1.buddyLevel;
         }
         if(param1.buddyAllowScale != null)
         {
            this._allowScale = param1.buddyAllowScale;
         }
         if(param1.openEffect != null)
         {
            this._openEffect = param1.openEffect;
         }
         if(param1.realfacialBlendMode != null)
         {
            this._realfacialBlendMode = param1.realfacialBlendMode;
         }
         super.initialize(param1);
      }
      
      override public function serialize(param1:View) : *
      {
         var _loc2_:BuddyView = param1 as BuddyView;
         var _loc3_:String = "V1";
         var _loc4_:Array = [];
         if(_loc2_.background != null)
         {
            _loc4_.push(super.serialize(_loc2_.background));
         }
         if(_loc2_.body != null)
         {
            _loc4_.push(super.serialize(_loc2_.body));
         }
         if(_loc2_.forceground != null)
         {
            _loc4_.push(super.serialize(_loc2_.forceground));
         }
         return _loc3_ + SEPARATOR_CHAR + _loc2_.rawInfo + SEPARATOR_CHAR + _loc4_.join(GroupString.SEPARATOR_CHAR) + SEPARATOR_CHAR;
      }
      
      override public function serializeWithoutHidden(param1:View) : *
      {
         var _loc2_:BuddyView = param1 as BuddyView;
         var _loc3_:Array = [];
         if(_loc2_.background != null)
         {
            _loc3_.push(super.serializeWithoutHidden(_loc2_.background));
         }
         if(_loc2_.body != null)
         {
            _loc3_.push(super.serializeWithoutHidden(_loc2_.body));
         }
         if(_loc2_.forceground != null)
         {
            _loc3_.push(super.serializeWithoutHidden(_loc2_.forceground));
         }
         return _loc3_.join(GroupString.SEPARATOR_CHAR);
      }
      
      override public function deserialize(param1:*, param2:Class = null, param3:Function = null) : View
      {
         var _loc12_:BuddyView = null;
         var _loc13_:GroupView = null;
         var _loc14_:GroupView = null;
         var _loc15_:GroupView = null;
         var _loc16_:View = null;
         var _loc17_:uint = 0;
         var _loc18_:Number = NaN;
         var _loc19_:Array = null;
         var _loc20_:Array = null;
         var _loc21_:Array = null;
         var _loc22_:int = 0;
         var _loc23_:int = 0;
         if(param1.indexOf(SEPARATOR_CHAR) == -1)
         {
            return null;
         }
         var _loc4_:String = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
         var _loc5_:Array = _loc4_.split(SEPARATOR_CHAR);
         var _loc6_:String = _loc5_[0];
         var _loc7_:Array = _loc5_[1].split(ItemString.SEPARATOR_CHAR);
         var _loc8_:Array = _loc5_[2].split(GroupString.SEPARATOR_CHAR);
         var _loc9_:Array = [];
         var _loc10_:Array = [];
         var _loc11_:Array = [];
         _loc17_ = 0;
         while(_loc17_ < _loc8_.length)
         {
            _loc18_ = parseInt(_loc8_[_loc17_].split(ItemString.SEPARATOR_CHAR)[9],10);
            if(_loc18_ < 250)
            {
               _loc9_.push(_loc8_[_loc17_]);
            }
            else if(_loc18_ > 650)
            {
               _loc11_.push(_loc8_[_loc17_]);
            }
            else
            {
               _loc10_.push(_loc8_[_loc17_]);
            }
            _loc17_++;
         }
         _loc12_ = new BuddyView();
         _loc14_ = super.deserialize(_loc9_.join(GroupString.SEPARATOR_CHAR),GroupView,this.buddyFilter) as GroupView;
         _loc15_ = super.deserialize(_loc10_.join(GroupString.SEPARATOR_CHAR),GroupView,this.buddyFilter) as GroupView;
         _loc13_ = super.deserialize(_loc11_.join(GroupString.SEPARATOR_CHAR),GroupView,this.buddyFilter) as GroupView;
         _loc12_.background = _loc14_;
         _loc12_.body = _loc15_;
         _loc12_.forceground = _loc13_;
         _loc12_.sex = _loc7_[0];
         _loc12_.style = parseInt(_loc7_[1],10);
         _loc12_.rawInfo = _loc5_[1];
         _loc12_.raw = param1;
         _loc17_ = 0;
         while(_loc17_ < _loc15_.numChildren)
         {
            _loc16_ = _loc15_.getChildAt(_loc17_) as View;
            if(!(!(_loc16_ is View) || _loc16_ is GroupView))
            {
               if(_loc16_.id.indexOf(".") > -1)
               {
                  _loc19_ = _loc16_.id.split(".");
                  if(_loc19_[2] == "7")
                  {
                     _loc12_.isCustom = true;
                     break;
                  }
               }
               if(this._realfacialBlendMode && _loc16_.layer == 454)
               {
                  _loc16_.blendMode = BlendMode.DARKEN;
               }
            }
            _loc17_++;
         }
         if(LEVEL_INFORMATION[this._buddyLevel].scale)
         {
            _loc15_.scaleY = _loc15_.scaleX = Number(_loc7_[4]) / 100;
            _loc15_.x = Number(_loc7_[6]);
            _loc15_.y = Number(_loc7_[7]);
         }
         else if(_loc12_.isCustom && _loc12_.style == View.STYLE_FASHION)
         {
            _loc15_.scaleY = _loc15_.scaleX = 0.75;
            _loc15_.x = 17;
            _loc15_.y = 41;
         }
         if(_loc7_.length >= 9 && this._openEffect)
         {
            _loc20_ = _loc7_[8].split(EFFECT_SEPARATOR_CHAR);
            _loc21_ = [];
            _loc22_ = int(_loc20_.length);
            _loc23_ = 2;
            while(_loc23_ < _loc22_)
            {
               _loc21_.push(_loc20_[_loc23_]);
               _loc23_++;
            }
            _loc12_.setEffect(parseInt(_loc20_[0],10),parseInt(_loc20_[1],10),_loc21_);
         }
         if(!this.needBGTransparent(this._buddyLevel) && _loc12_.onEffect)
         {
            _loc14_.graphics.beginFill(16777215,1);
            _loc14_.graphics.drawRect(0,0,BuddyView.STANDARD_WIDTH,BuddyView.STANDARD_HEIGHT);
            _loc14_.graphics.endFill();
            _loc12_.scrollRect = new Rectangle(0,0,BuddyView.STANDARD_WIDTH,BuddyView.STANDARD_HEIGHT);
         }
         else
         {
            _loc14_.graphics.clear();
         }
         return _loc12_;
      }
      
      private function buddyFilter(param1:String) : Boolean
      {
         var _loc2_:Array = param1.split("_");
         var _loc3_:int = parseInt(_loc2_[1],10);
         var _loc4_:Object = LEVEL_INFORMATION[this._buddyLevel];
         if(_loc4_.denied != null)
         {
            if(_loc3_ > _loc4_.denied.begin && _loc3_ < _loc4_.denied.end || _loc4_.denied.other != null && _loc3_ == _loc4_.denied.other)
            {
               return false;
            }
         }
         if(_loc4_.allow != null)
         {
            if(_loc3_ > _loc4_.allow.begin && _loc3_ < _loc4_.allow.end || _loc4_.allow.other != null && _loc3_ == _loc4_.allow.other)
            {
               return true;
            }
            return false;
         }
         return true;
      }
      
      private function needBGTransparent(param1:uint) : Boolean
      {
         switch(param1)
         {
            case LEVEL_ALL:
            case LEVEL_ALL_WITHSCALE:
            case LEVEL_BACKGROUND_ONLY:
            case LEVEL_NO_HEADER:
            case LEVEL_NO_HEADER_WITHSCALE:
               return false;
            case LEVEL_BUDDY_ONLY:
            case LEVEL_BUDDY_ADDONS:
            case LEVEL_NO_BACKGROUND:
            case LEVEL_BUDDY_ONLY_NOHEADER:
            case LEVEL_BUDDY_ONLY_WITHSCALE:
            case LEVEL_BUDDY_ADDONS_WITHSCALE:
            case LEVEL_HEADER_ONLY:
            case LEVEL_HEADER_ONLY_WITHSCALE:
               return true;
            default:
               return true;
         }
      }
      
      public function set buddyLevel(param1:uint) : void
      {
         this._buddyLevel = param1;
      }
   }
}

