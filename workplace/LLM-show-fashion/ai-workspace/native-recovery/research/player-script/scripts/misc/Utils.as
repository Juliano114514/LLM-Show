package misc
{
   import flash.display.DisplayObject;
   import flash.display.DisplayObjectContainer;
   import flash.geom.Point;
   import flash.utils.Dictionary;
   
   public final class Utils
   {
      
      public function Utils()
      {
         super();
      }
      
      public static function clearMap(param1:Dictionary) : void
      {
         if(param1 == null)
         {
            return;
         }
         var _loc2_:Array = [];
         var _loc3_:* = null;
         for(_loc3_ in param1)
         {
            _loc2_.push(_loc3_);
         }
         for each(_loc3_ in _loc2_)
         {
            delete param1[_loc3_];
         }
      }
      
      public static function transformCoordinates(param1:DisplayObject, param2:DisplayObjectContainer) : Point
      {
         if(param1 == null || param2 == null)
         {
            return null;
         }
         var _loc3_:Point = new Point(0,0);
         _loc3_ = param1.localToGlobal(_loc3_);
         return param2.globalToLocal(_loc3_);
      }
   }
}

