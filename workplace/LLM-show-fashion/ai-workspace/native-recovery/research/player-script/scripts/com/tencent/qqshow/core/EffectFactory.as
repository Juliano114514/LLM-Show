package com.tencent.qqshow.core
{
   import fl.motion.AdjustColor;
   import flash.filters.BlurFilter;
   import flash.filters.ColorMatrixFilter;
   import flash.filters.GlowFilter;
   
   public class EffectFactory
   {
      
      public function EffectFactory()
      {
         super();
      }
      
      public static function create(param1:int, param2:int, ... rest) : Array
      {
         var _loc13_:Number = NaN;
         if(isNaN(rest[0]))
         {
            throw new ArgumentError("Argument error.");
         }
         var _loc4_:int = parseInt(rest[0],10);
         if(param1 <= 0 || param1 > 3)
         {
            throw new ArgumentError("Argument error.");
         }
         if(param1 == 1 && (_loc4_ <= 0 || _loc4_ > 5))
         {
            throw new ArgumentError("Argument error.");
         }
         if(param1 == 2 && (_loc4_ <= 0 || _loc4_ > 30))
         {
            throw new ArgumentError("Argument error.");
         }
         if(param1 == 3 && (_loc4_ <= 0 || _loc4_ > 5))
         {
            throw new ArgumentError("Argument error.");
         }
         if(param2 != 1 && param2 != 2)
         {
            throw new ArgumentError("Argument error.");
         }
         var _loc5_:Array = [[],[[0,0,0,0],[-23,0,-94,-24],[-29,16,-17,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[61,-14,-15,0]],[],[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]];
         var _loc6_:Array = [[],[[1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,0,0,0,0,0,1,0,-24,0,0,0,1,0],[1,0,0,0,0,0,0.9,0,0,0,0,0,0.87,0,-24,0,0,0,1,0],[0.9,0,0,0,0,0,0.87,0,0,0,0,0,0.72,0,-24,0,0,0,1,0],[1,0,0,0,0,0,1,0,0,0,0,0,0.72,0,-24,0,0,0,1,0],[0.92,0,0,0,0,0,0.8,0,0,0,0,0,0.69,0,-24,0,0,0,1,0]],[],[[1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0],[0.78,0,0,0,0,0,0.94,0,0,27,0,0,0.58,0,4,0,0,0,1,0],[0.98,0,0,0,0,0,0.58,0,0,27,0,0,0.94,0,4,0,0,0,1,0],[0.69,0,0,0,0,0,0.87,0,0,27,0,0,1,0,4,0,0,0,1,0],[0.5,0,0,0,143,0,0.98,0,0,-28,0,0,1,0,-65,0,0,0,1,0],[1,0,0,0,0,0,0.92,0,0,27,0,0,-0.86,0,4,0,0,0,1,0],[0.67,0,0,0,0,0,0.72,0,0,0,0,0,1,0,0,0,0,0,1,0]]];
         var _loc7_:Array = [[],[[0,0],[0.65,0],[1.37,16777215],[0.45,9839909],[0.85,8540960],[0.85,8540960],[0.58,0]],[],[[0,0],[0.76,0],[0.76,0],[0.89,0],[0.67,0],[0.63,0],[0.74,0]]];
         var _loc8_:Array = [];
         if(param1 == 0)
         {
            return [];
         }
         if(param1 == 2)
         {
            _loc13_ = _loc4_ / 30 * (param2 == 1 ? 15 : 10);
            return [new BlurFilter(_loc4_,_loc4_,1)];
         }
         var _loc9_:AdjustColor = new AdjustColor();
         _loc9_.brightness = _loc5_[param1][_loc4_][0];
         _loc9_.contrast = _loc5_[param1][_loc4_][1];
         _loc9_.saturation = _loc5_[param1][_loc4_][2];
         _loc9_.hue = _loc5_[param1][_loc4_][3];
         var _loc10_:ColorMatrixFilter = new ColorMatrixFilter(_loc6_[param1][_loc4_]);
         var _loc11_:GlowFilter = new GlowFilter(_loc7_[param1][_loc4_][1],1,92,92,_loc7_[param1][_loc4_][0],1,true,false);
         var _loc12_:ColorMatrixFilter = new ColorMatrixFilter(_loc9_.CalculateFinalFlatArray());
         return [_loc10_,_loc11_,_loc12_];
      }
   }
}

