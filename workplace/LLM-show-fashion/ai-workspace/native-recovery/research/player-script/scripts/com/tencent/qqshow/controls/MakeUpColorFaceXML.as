package com.tencent.qqshow.controls
{
   import com.tencent.qqshow.bone.IFaceItemFinder;
   import face.MakeUpColorFace;
   import flash.display.DisplayObjectContainer;
   
   public class MakeUpColorFaceXML extends MakeUpColorFace
   {
      
      public function MakeUpColorFaceXML(param1:IFaceItemFinder)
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
         var _loc2_:XML = null;
         for each(_loc2_ in param1)
         {
            if(Boolean(_loc2_.@lyr) && Boolean(_loc2_.file) && Boolean(_loc2_.file.@clr))
            {
               if(_loc2_.@lyr == HAIR || _loc2_.@lyr == EYE || _loc2_.@lyr == EYEBROWS || _loc2_.@lyr == EYE + 1 || _loc2_.@lyr == EYEBROWS + 1 || _loc2_.@lyr == BACK_HAIR || _loc2_.@lyr == BLUSHER || _loc2_.@lyr == MOUTH)
               {
                  _colors[parseInt(_loc2_.@lyr)] = parseInt(_loc2_.file.@clr);
               }
            }
         }
      }
   }
}

