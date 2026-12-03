package com.tencent.qqshow.controls
{
   import com.tencent.qqshow.bone.IFaceItemFinder;
   import face.MakeUpColorFace;
   import flash.display.DisplayObjectContainer;
   
   public class MakeUpColorFaceString extends MakeUpColorFace
   {
      
      public function MakeUpColorFaceString(param1:IFaceItemFinder)
      {
         super(param1);
      }
      
      override protected function getColorLayer(param1:DisplayObjectContainer, param2:int) : DisplayObjectContainer
      {
         if(param1 != null && param1.numChildren > 0)
         {
            param1 = param1.getChildAt(0) as DisplayObjectContainer;
         }
         if(param1 != null && param1.numChildren > 0)
         {
            param1 = param1.getChildAt(0) as DisplayObjectContainer;
         }
         if(param1 == null)
         {
            return null;
         }
         if(param2 == 451)
         {
            param1 = param1.getChildByName("blusher_mc") as DisplayObjectContainer;
         }
         else if(param1.numChildren > 0)
         {
            param1 = param1.getChildAt(0) as DisplayObjectContainer;
         }
         return param1;
      }
      
      override public function initFaceColors(param1:Array) : void
      {
         var _loc2_:String = null;
         var _loc3_:Array = null;
         for each(_loc2_ in param1)
         {
            _loc3_ = _loc2_.split("_");
            if(Boolean(_loc3_[1]) && Boolean(_loc3_[2]))
            {
               if(_loc3_[1] == HAIR || _loc3_[1] == EYE || _loc3_[1] == EYEBROWS || _loc3_[1] == EYE + 1 || _loc3_[1] == EYEBROWS + 1 || _loc3_[1] == BACK_HAIR || _loc3_[1] == BLUSHER || _loc3_[1] == MOUTH)
               {
                  _colors[parseInt(_loc3_[1])] = parseInt(_loc3_[2]);
               }
            }
         }
      }
   }
}

