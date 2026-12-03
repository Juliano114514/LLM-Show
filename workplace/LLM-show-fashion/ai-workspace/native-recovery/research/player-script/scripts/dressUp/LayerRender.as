package dressUp
{
   import flash.display.Sprite;
   import flash.utils.Dictionary;
   import misc.Utils;
   import nudeModel.SkinManager;
   
   public class LayerRender extends Sprite
   {
      
      private var _clothesDic:Dictionary;
      
      private var _skinManager:SkinManager;
      
      public function LayerRender(param1:SkinManager)
      {
         super();
         this._clothesDic = new Dictionary();
         this._skinManager = param1;
         this.mouseEnabled = this.mouseChildren = false;
      }
      
      public function destroy() : void
      {
         var _loc1_:ClothePart = null;
         for each(_loc1_ in this._clothesDic)
         {
            if(_loc1_.texture != null)
            {
               removeChild(_loc1_.texture);
            }
         }
         Utils.clearMap(this._clothesDic);
         this._clothesDic = null;
      }
      
      public function addClothes(param1:String, param2:Sprite) : Boolean
      {
         var _loc7_:ClothePart = null;
         var _loc8_:String = null;
         var _loc9_:Sprite = null;
         if(param2 == null)
         {
            return false;
         }
         var _loc3_:Object = DressUpModel.getConfigByPart(param1);
         if(_loc3_ == null)
         {
            return false;
         }
         var _loc4_:int = int(_loc3_["depth"]);
         var _loc5_:int = this.numChildren;
         var _loc6_:int = 0;
         for each(_loc7_ in this._clothesDic)
         {
            _loc6_ = getChildIndex(_loc7_.texture);
            if(_loc7_.z > _loc4_ && _loc6_ < _loc5_)
            {
               _loc5_ = _loc6_;
            }
         }
         addChildAt(param2,_loc5_);
         _loc8_ = _loc3_["skin"];
         _loc9_ = this._skinManager.getSkin(_loc8_);
         if(this._clothesDic[param1] != null)
         {
            this.removeClothes(param1);
         }
         this._clothesDic[param1] = new ClothePart(param1,param2,_loc8_,_loc9_,_loc4_);
         this.doUpdate(param2,_loc9_);
         return true;
      }
      
      public function removeClothes(param1:String) : void
      {
         var _loc3_:Sprite = null;
         var _loc2_:ClothePart = this._clothesDic[param1];
         if(_loc2_)
         {
            _loc3_ = _loc2_.texture;
            if(_loc3_ != null && contains(_loc3_) == true)
            {
               removeChild(_loc3_);
            }
            delete this._clothesDic[param1];
         }
      }
      
      public function updatePosition() : void
      {
         var _loc1_:ClothePart = null;
         for each(_loc1_ in this._clothesDic)
         {
            this.doUpdate(_loc1_.texture,_loc1_.boundSkin);
         }
      }
      
      public function hilight(param1:Object) : void
      {
         if(param1 is Array)
         {
            this.filters = param1 as Array;
         }
         else if(param1 != null)
         {
            this.filters = [param1];
         }
         else
         {
            this.filters = null;
         }
      }
      
      public function hilightPart(param1:String, param2:Object) : void
      {
         var _loc3_:ClothePart = null;
         for each(_loc3_ in this._clothesDic)
         {
            if(_loc3_.name == param1)
            {
               if(param2 is Array)
               {
                  _loc3_.texture.filters = param2 as Array;
               }
               else if(param2 != null)
               {
                  _loc3_.texture.filters = [param2];
               }
               else
               {
                  _loc3_.texture.filters = null;
               }
               break;
            }
         }
      }
      
      private function doUpdate(param1:Sprite, param2:Sprite) : void
      {
         param1.x = param2.x;
         param1.y = param2.y;
         param1.rotation = param2.rotation;
      }
      
      public function get coveredSkins() : Array
      {
         var _loc2_:ClothePart = null;
         var _loc1_:Array = [];
         for each(_loc2_ in this._clothesDic)
         {
            _loc1_.push(_loc2_.skinName);
         }
         return _loc1_;
      }
   }
}

import flash.display.Sprite;

final class ClothePart
{
   
   public var name:String;
   
   public var texture:Sprite;
   
   public var skinName:String;
   
   public var boundSkin:Sprite;
   
   public var z:int;
   
   public function ClothePart(param1:String, param2:Sprite, param3:String, param4:Sprite, param5:int)
   {
      super();
      this.name = param1;
      this.texture = param2;
      this.skinName = param3;
      this.boundSkin = param4;
      this.z = param5;
   }
}
