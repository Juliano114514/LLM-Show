package com.tencent.qqshow.controls
{
   import com.tencent.qqshow.bone.IEditorEngineAPI;
   import com.tencent.qqshow.core.View;
   import dressUp.DressUpManager;
   import face.MakeUpColorFace;
   import flash.display.DisplayObjectContainer;
   import nudeModel.SkinManager;
   
   public class DressUpManager extends dressUp.DressUpManager
   {
      
      public function DressUpManager(param1:IEditorEngineAPI, param2:SkinManager)
      {
         super(param1,param2);
      }
      
      override public function getFaceItemByType(param1:int) : Array
      {
         var _loc2_:Array = new Array();
         var _loc3_:DisplayObjectContainer = faceContainer.getChildAt(0) as DisplayObjectContainer;
         if(_loc3_ == null)
         {
            return _loc2_;
         }
         var _loc4_:View = null;
         var _loc5_:int = 0;
         while(_loc5_ < _loc3_.numChildren)
         {
            _loc4_ = _loc3_.getChildAt(_loc5_) as View;
            if(_loc4_ != null)
            {
               if(_loc4_.layer == param1)
               {
                  _loc2_.push(_loc4_);
               }
               if(param1 == MakeUpColorFace.EYE || param1 == MakeUpColorFace.EYEBROWS)
               {
                  if(_loc4_.layer == param1 + 1)
                  {
                     _loc2_.push(_loc4_);
                  }
               }
            }
            _loc5_++;
         }
         if(param1 == MakeUpColorFace.HAIR)
         {
            _loc3_ = backHairContainer as DisplayObjectContainer;
            if(_loc3_ == null)
            {
               return _loc2_;
            }
            _loc5_ = 0;
            while(_loc5_ < _loc3_.numChildren)
            {
               _loc4_ = _loc3_.getChildAt(_loc5_) as View;
               if(_loc4_ != null)
               {
                  if(_loc4_.layer == MakeUpColorFace.BACK_HAIR)
                  {
                     _loc2_.push(_loc4_);
                  }
               }
               _loc5_++;
            }
         }
         return _loc2_;
      }
   }
}

