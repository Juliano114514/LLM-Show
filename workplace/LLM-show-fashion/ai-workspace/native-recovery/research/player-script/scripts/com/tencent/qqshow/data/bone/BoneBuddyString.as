package com.tencent.qqshow.data.bone
{
   import com.tencent.qqshow.core.BuddyView;
   import com.tencent.qqshow.core.GroupView;
   import com.tencent.qqshow.core.View;
   import com.tencent.qqshow.data.GroupString;
   import com.tencent.qqshow.data.ItemString;
   import data.PoseData;
   import dressUp.DressUpModel;
   import flash.display.BlendMode;
   import flash.geom.Rectangle;
   
   public class BoneBuddyString extends BoneGroupString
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
      
      public function BoneBuddyString()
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
         var _loc8_:Array = null;
         var _loc15_:BoneImageData = null;
         var _loc16_:BuddyView = null;
         var _loc17_:GroupView = null;
         var _loc18_:GroupView = null;
         var _loc19_:GroupView = null;
         var _loc23_:String = null;
         var _loc25_:View = null;
         var _loc26_:uint = 0;
         var _loc27_:Number = NaN;
         var _loc28_:Array = null;
         var _loc29_:Array = null;
         var _loc30_:Array = null;
         var _loc31_:Array = null;
         var _loc32_:int = 0;
         var _loc33_:int = 0;
         if(param1.indexOf(SEPARATOR_CHAR) == -1)
         {
            return null;
         }
         _loc16_ = new BuddyView();
         var _loc4_:String = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
         var _loc5_:Array = _loc4_.split(SEPARATOR_CHAR);
         var _loc6_:String = _loc5_[0];
         var _loc7_:Array = _loc5_[1].split(ItemString.SEPARATOR_CHAR);
         var _loc9_:int = 0;
         var _loc10_:int = parseInt(DressUpModel.HAND_LEFT);
         var _loc11_:int = parseInt(DressUpModel.HAND_RIGHT);
         var _loc12_:Array = [];
         var _loc13_:Array = [];
         var _loc14_:Array = [];
         if(_loc5_[2] != "")
         {
            _loc8_ = _loc5_[2].split(GroupString.SEPARATOR_CHAR);
         }
         _loc16_.style = View.STYLE_BONESHOW;
         _loc15_ = new BoneImageData();
         _loc15_.clothesItems = [];
         _loc15_.faceItems = [];
         _loc15_.otherItems = [];
         _loc15_.sex = _loc7_[0] == "0" ? true : false;
         var _loc20_:Array = _loc5_[3].split(GroupString.SEPARATOR_CHAR);
         var _loc21_:PoseData = new PoseData("");
         _loc21_.bits = parseInt(_loc20_[0].substring(1,_loc20_[0].length),16) as uint;
         _loc21_.sexType = _loc15_.sex;
         _loc21_.parseBoneStr(_loc20_[1]);
         _loc15_.poseData = _loc21_;
         var _loc22_:Array = _loc20_[2].split(ItemString.SEPARATOR_CHAR);
         if(_loc22_.length > 1)
         {
            _loc26_ = 0;
            while(_loc26_ < _loc22_.length)
            {
               _loc23_ = _loc22_[_loc26_] + "_" + _loc22_[_loc26_ + 1];
               if(_loc22_[_loc26_ + 1] == DressUpModel.HAND_LEFT)
               {
                  _loc9_ += _loc10_;
               }
               else if(_loc22_[_loc26_ + 1] == DressUpModel.HAND_RIGHT)
               {
                  _loc9_ += _loc11_;
               }
               _loc15_.clothesItems.push(_loc23_);
               _loc26_ += 2;
            }
         }
         if(_loc9_ != _loc11_ + _loc10_ && _loc15_ != null)
         {
            if(_loc9_ == _loc10_)
            {
               _loc15_.clothesItems.push(this.addDefaultHand(_loc15_.sex ? "20001377" : "20001374",DressUpModel.HAND_LEFT));
            }
            else if(_loc9_ == _loc11_)
            {
               _loc15_.clothesItems.push(this.addDefaultHand(_loc15_.sex ? "20001376" : "20001375",DressUpModel.HAND_RIGHT));
            }
            else
            {
               _loc15_.clothesItems.push(this.addDefaultHand(_loc15_.sex ? "20001377" : "20001374",DressUpModel.HAND_LEFT));
               _loc15_.clothesItems.push(this.addDefaultHand(_loc15_.sex ? "20001376" : "20001375",DressUpModel.HAND_RIGHT));
            }
         }
         var _loc24_:Array = _loc5_[4].substring(1,_loc5_[4].length).split(GroupString.SEPARATOR_CHAR);
         _loc15_.faceItems = _loc24_;
         if(_loc5_.length > 5)
         {
            if(_loc5_[5] != null && _loc5_[5] != "")
            {
               _loc15_.poses = _loc5_[5] as String;
            }
         }
         if(_loc8_)
         {
            _loc26_ = 0;
            while(_loc26_ < _loc8_.length)
            {
               _loc28_ = _loc8_[_loc26_].split(ItemString.SEPARATOR_CHAR);
               _loc8_[_loc26_] = _loc28_[0] + "_" + _loc28_[2] + "_0_0_1_1_1_0_" + _loc28_[1] + "_" + _loc28_[4] + "_" + _loc28_[5] + "_" + _loc28_[6] + "_" + _loc28_[7] + "_0_" + _loc28_[8] + "_" + _loc28_[8];
               _loc27_ = parseInt(_loc8_[_loc26_].split(ItemString.SEPARATOR_CHAR)[9],10);
               if(_loc27_ < 250)
               {
                  _loc12_.push(_loc8_[_loc26_]);
               }
               else if(_loc27_ > 650)
               {
                  _loc14_.push(_loc8_[_loc26_]);
               }
               else
               {
                  _loc15_.otherItems.push(_loc8_[_loc26_]);
               }
               _loc26_++;
            }
         }
         _loc18_ = super.deserialize(_loc12_.join(GroupString.SEPARATOR_CHAR),GroupView,this.buddyFilter) as GroupView;
         _loc19_ = super.deserialize(_loc15_,GroupView,this.buddyFilter) as GroupView;
         _loc17_ = super.deserialize(_loc14_.join(GroupString.SEPARATOR_CHAR),GroupView,this.buddyFilter) as GroupView;
         _loc16_.background = _loc18_;
         _loc16_.body = _loc19_;
         _loc16_.forceground = _loc17_;
         _loc16_.sex = _loc7_[0];
         _loc16_.style = parseInt(_loc7_[1],10);
         _loc16_.rawInfo = _loc5_[1];
         _loc16_.raw = param1;
         _loc26_ = 0;
         while(_loc26_ < _loc19_.numChildren)
         {
            _loc25_ = _loc19_.getChildAt(_loc26_) as View;
            if(!(!(_loc25_ is View) || _loc25_ is GroupView))
            {
               if(_loc25_.id.indexOf(".") > -1)
               {
                  _loc29_ = _loc25_.id.split(".");
                  if(_loc29_[2] == "7")
                  {
                     _loc16_.isCustom = true;
                     break;
                  }
               }
               if(this._realfacialBlendMode && _loc25_.layer == 454)
               {
                  _loc25_.blendMode = BlendMode.DARKEN;
               }
            }
            _loc26_++;
         }
         if(LEVEL_INFORMATION[this._buddyLevel].scale)
         {
            if(_loc6_ == "B1")
            {
               _loc19_.scaleX = _loc19_.scaleY = Number(_loc7_[1]) / 100;
               _loc19_.x = Number(_loc7_[2]);
               _loc19_.y = Number(_loc7_[3]);
            }
            else
            {
               _loc19_.scaleY = _loc19_.scaleX = Number(_loc7_[4]) / 100;
               _loc19_.x = Number(_loc7_[6]);
               _loc19_.y = Number(_loc7_[7]);
            }
         }
         else if(_loc16_.isCustom && _loc16_.style == View.STYLE_FASHION)
         {
            _loc19_.scaleY = _loc19_.scaleX = 0.75;
            _loc19_.x = 17;
            _loc19_.y = 41;
         }
         if(_loc7_.length >= 9 && this._openEffect)
         {
            _loc30_ = _loc7_[8].split(EFFECT_SEPARATOR_CHAR);
            _loc31_ = [];
            _loc32_ = int(_loc30_.length);
            _loc33_ = 2;
            while(_loc33_ < _loc32_)
            {
               _loc31_.push(_loc30_[_loc33_]);
               _loc33_++;
            }
            _loc16_.setEffect(parseInt(_loc30_[0],10),parseInt(_loc30_[1],10),_loc31_);
         }
         if(!this.needBGTransparent(this._buddyLevel) && _loc16_.onEffect)
         {
            _loc18_.graphics.beginFill(16777215,1);
            _loc18_.graphics.drawRect(0,0,BuddyView.STANDARD_WIDTH,BuddyView.STANDARD_HEIGHT);
            _loc18_.graphics.endFill();
            _loc16_.scrollRect = new Rectangle(0,0,BuddyView.STANDARD_WIDTH,BuddyView.STANDARD_HEIGHT);
         }
         else
         {
            _loc18_.graphics.clear();
         }
         return _loc16_;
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
      
      private function addDefaultHand(param1:String, param2:String) : String
      {
         return param1 + "_" + param2;
      }
      
      public function set buddyLevel(param1:uint) : void
      {
         this._buddyLevel = param1;
      }
   }
}

