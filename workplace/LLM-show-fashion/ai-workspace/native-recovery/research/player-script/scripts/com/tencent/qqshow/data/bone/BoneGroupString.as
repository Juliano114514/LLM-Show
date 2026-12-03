package com.tencent.qqshow.data.bone
{
   import com.tencent.qqshow.core.BoneView;
   import com.tencent.qqshow.core.GroupView;
   import com.tencent.qqshow.core.View;
   import com.tencent.qqshow.data.IModel;
   import com.tencent.qqshow.data.ItemString;
   import flash.display.Sprite;
   
   public class BoneGroupString implements IModel
   {
      
      public static var SEPARATOR_CHAR:String = "|";
      
      private var itemString:ItemString;
      
      public function BoneGroupString()
      {
         super();
      }
      
      public function initialize(param1:*) : void
      {
         this.itemString = new ItemString();
         if(param1 != null)
         {
            this.itemString.initialize(param1);
         }
      }
      
      public function serialize(param1:View) : *
      {
         var _loc2_:GroupView = param1 as GroupView;
         var _loc3_:Array = new Array();
         var _loc4_:uint = 0;
         while(_loc4_ < _loc2_.numChildren)
         {
            param1 = _loc2_.getChildAt(_loc4_) as View;
            _loc3_.push(this.itemString.serialize(param1));
            _loc4_++;
         }
         if(_loc2_.rawHidden.length > 0)
         {
            _loc3_.push(_loc2_.rawHidden);
         }
         return _loc3_.join(SEPARATOR_CHAR);
      }
      
      public function serializeWithoutHidden(param1:View) : *
      {
         var _loc2_:GroupView = param1 as GroupView;
         var _loc3_:Array = new Array();
         var _loc4_:uint = 0;
         while(_loc4_ < _loc2_.numChildren)
         {
            param1 = _loc2_.getChildAt(_loc4_) as View;
            if(param1 != null)
            {
               _loc3_.push(this.itemString.serialize(param1));
            }
            _loc4_++;
         }
         return _loc3_.join(SEPARATOR_CHAR);
      }
      
      public function deserialize(param1:*, param2:Class = null, param3:Function = null) : View
      {
         var _loc4_:View = null;
         var _loc5_:int = 0;
         var _loc6_:GroupView = null;
         var _loc7_:View = null;
         var _loc8_:BoneImageData = null;
         var _loc9_:Class = null;
         var _loc10_:Sprite = null;
         var _loc11_:GroupView = null;
         var _loc12_:Array = null;
         var _loc13_:Array = null;
         var _loc14_:String = null;
         var _loc15_:Array = null;
         if(param1 is BoneImageData)
         {
            _loc6_ = new BoneView(BoneView.STRING_FORMAT);
            _loc7_ = new View();
            _loc8_ = param1 as BoneImageData;
            (_loc6_ as BoneView).boneImageData = _loc8_;
            _loc9_ = _loc8_.sex ? MaleBoneModel : FemaleBoneModel;
            _loc10_ = new _loc9_() as Sprite;
            (_loc6_ as BoneView).initSkin(_loc10_,_loc8_.sex);
            (_loc6_ as BoneView).setPose(_loc8_.poseData);
            _loc11_ = new GroupView();
            _loc8_.faceItems.sort(this.sortFaceOnHandler);
            _loc5_ = 0;
            while(_loc5_ < _loc8_.faceItems.length)
            {
               _loc4_ = this.itemString.deserializeBoneFace(_loc8_.faceItems[_loc5_]);
               if(_loc4_.layer == 402)
               {
                  (_loc6_ as BoneView).backHair = _loc4_;
               }
               else
               {
                  _loc11_.addView(_loc4_);
               }
               _loc5_++;
            }
            (_loc6_ as BoneView).headGroup = _loc11_;
            _loc12_ = new Array();
            _loc5_ = 0;
            while(_loc5_ < _loc8_.clothesItems.length)
            {
               _loc4_ = this.itemString.deserializeBoneClothes(_loc8_.clothesItems[_loc5_]);
               _loc12_.push(_loc4_);
               _loc6_.addChild(_loc4_);
               _loc5_++;
            }
            (_loc6_ as BoneView).clothesArray = _loc12_;
            if(_loc8_.otherItems)
            {
               _loc8_.otherItems.sort(this.sortOnHandler);
               _loc5_ = 0;
               while(_loc5_ < _loc8_.otherItems.length)
               {
                  _loc4_ = this.itemString.deserialize(_loc8_.otherItems[_loc5_]);
                  if(_loc4_.layer > 500)
                  {
                     (_loc6_ as BoneView).frontItemsView.addView(_loc4_);
                  }
                  else
                  {
                     (_loc6_ as BoneView).backItemsView.addView(_loc4_);
                  }
                  _loc5_++;
               }
            }
         }
         else
         {
            _loc13_ = new Array();
            _loc6_ = param2 == null ? new GroupView() : new param2();
            _loc14_ = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
            _loc6_.raw = _loc14_;
            _loc15_ = _loc14_.split(SEPARATOR_CHAR);
            _loc15_.sort(this.sortOnHandler);
            _loc5_ = 0;
            while(_loc5_ < _loc15_.length)
            {
               if(_loc15_[_loc5_].length >= 5)
               {
                  if(param3 == null || Boolean(param3(_loc15_[_loc5_])))
                  {
                     _loc4_ = this.itemString.deserialize(_loc15_[_loc5_]);
                     _loc6_.addView(_loc4_);
                  }
                  else
                  {
                     _loc13_.push(_loc15_[_loc5_]);
                  }
               }
               _loc5_++;
            }
            _loc6_.rawHidden = _loc13_.join(SEPARATOR_CHAR);
         }
         return _loc6_;
      }
      
      private function sortOnHandler(param1:String, param2:String) : Number
      {
         var _loc3_:Number = parseInt(param1.split("_")[9],10);
         var _loc4_:Number = parseInt(param2.split("_")[9],10);
         if(_loc3_ > _loc4_)
         {
            return 1;
         }
         if(_loc3_ < _loc4_)
         {
            return -1;
         }
         return 0;
      }
      
      private function sortFaceOnHandler(param1:String, param2:String) : Number
      {
         var _loc3_:Number = parseInt(param1.split("_")[1],10);
         var _loc4_:Number = parseInt(param2.split("_")[1],10);
         if(_loc3_ > _loc4_)
         {
            return 1;
         }
         if(_loc3_ < _loc4_)
         {
            return -1;
         }
         return 0;
      }
   }
}

