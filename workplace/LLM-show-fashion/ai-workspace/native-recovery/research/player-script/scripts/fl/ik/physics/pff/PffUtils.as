package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   public class PffUtils
   {
      
      public static var kEpsilon:Number = 1e-8;
      
      public static var kContactThreshholdVelocity:Number = 10;
      
      public static var kConstraintCoherenceDistance:Number = 0.5;
      
      public static var FLT_MAX:Number = 1e+32;
      
      public function PffUtils()
      {
         super();
      }
      
      public static function transformRectangle(param1:Rectangle, param2:Matrix) : Rectangle
      {
         var _loc3_:Point = param2.transformPoint(getRectanglePoint(param1,0));
         var _loc4_:Rectangle = new Rectangle(_loc3_.x,_loc3_.y);
         var _loc5_:int = 1;
         while(_loc5_ < 4)
         {
            _loc3_ = param2.transformPoint(getRectanglePoint(param1,_loc5_));
            addPointToRectangle(_loc4_,_loc3_);
            _loc5_++;
         }
         return _loc4_;
      }
      
      public static function normalizeArrayIndex(param1:int, param2:int) : int
      {
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc3_:* = param2;
         if(_loc3_ < 0)
         {
            _loc4_ = -_loc3_ / param1;
            _loc5_ = _loc4_ + 1;
            _loc3_ += param1 * _loc5_;
         }
         if(_loc3_ >= param1)
         {
            _loc3_ %= param1;
         }
         return _loc3_;
      }
      
      public static function getRectanglePoint(param1:Rectangle, param2:int) : Point
      {
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc3_:Point = null;
         if(param2 < 0)
         {
            _loc4_ = -param2 / 4;
            _loc5_ = _loc4_ + 1;
            param2 += 4 * _loc5_;
         }
         param2 %= 4;
         switch(param2)
         {
            case 0:
               _loc3_ = new Point(param1.left,param1.bottom);
               break;
            case 1:
               _loc3_ = new Point(param1.left,param1.top);
               break;
            case 2:
               _loc3_ = new Point(param1.right,param1.top);
               break;
            case 3:
               _loc3_ = new Point(param1.right,param1.bottom);
         }
         return _loc3_;
      }
      
      public static function addPointToRectangle(param1:Rectangle, param2:Point) : void
      {
         if(param2.x < param1.left)
         {
            param1.left = param2.x;
         }
         else if(param2.x > param1.right)
         {
            param1.right = param2.x;
         }
         if(param2.y < param1.top)
         {
            param1.top = param2.y;
         }
         else if(param2.y > param1.bottom)
         {
            param1.bottom = param2.y;
         }
      }
      
      public static function rectangleContainsPoint(param1:Rectangle, param2:Point) : Boolean
      {
         if(param2.x < param1.left)
         {
            return false;
         }
         if(param2.x > param1.right)
         {
            return false;
         }
         if(param2.y < param1.top)
         {
            return false;
         }
         if(param2.y > param1.bottom)
         {
            return false;
         }
         return true;
      }
      
      public static function insetRectangle(param1:Rectangle, param2:Number) : void
      {
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc3_:Number = param1.left;
         var _loc4_:Number = param1.right;
         var _loc5_:Number = param1.top;
         var _loc6_:Number = param1.bottom;
         _loc3_ += param2;
         _loc4_ -= param2;
         _loc5_ += param2;
         _loc6_ -= param2;
         if(_loc3_ > _loc4_)
         {
            _loc7_ = _loc3_;
            _loc3_ = _loc4_;
            _loc4_ = _loc7_;
         }
         if(_loc5_ > _loc6_)
         {
            _loc8_ = _loc5_;
            _loc5_ = _loc6_;
            _loc6_ = _loc8_;
         }
         param1.left = _loc3_;
         param1.top = _loc5_;
         param1.right = _loc4_;
         param1.bottom = _loc6_;
      }
      
      public static function rectanglesDisjoint(param1:Rectangle, param2:Rectangle) : Boolean
      {
         if(param1.right < param2.left)
         {
            return true;
         }
         if(param1.left > param2.right)
         {
            return true;
         }
         if(param1.bottom < param2.top)
         {
            return true;
         }
         if(param1.top > param2.bottom)
         {
            return true;
         }
         return false;
      }
      
      public static function distanceToLine(param1:Point, param2:Point, param3:Point) : Number
      {
         var _loc4_:Number = param3.length;
         if(FPSign(_loc4_) == 0)
         {
            return Point.distance(param1,param2);
         }
         var _loc5_:Number = PffUtils.cross(param1.subtract(param2),param3) / _loc4_;
         return Math.abs(_loc5_);
      }
      
      public static function signedDistanceToLine(param1:Point, param2:Point, param3:Point) : Number
      {
         var _loc4_:Number = param3.length;
         if(FPSign(_loc4_) == 0)
         {
            return Point.distance(param1,param2);
         }
         return PffUtils.cross(param1.subtract(param2),param3) / _loc4_;
      }
      
      public static function nearPointOnLine(param1:Point, param2:Point, param3:Point, param4:Point = null) : Number
      {
         var _loc10_:Point = null;
         var _loc5_:Point = param3.subtract(param2);
         var _loc6_:Number = _loc5_.length;
         if(FPSign(_loc6_) == 0)
         {
            return 0;
         }
         var _loc7_:Point = param1.subtract(param2);
         var _loc8_:Number = PffUtils.dot(_loc7_,_loc5_) / _loc6_;
         var _loc9_:Number = _loc8_ / _loc6_;
         if(param4 != null)
         {
            _loc10_ = param2.add(PffUtils.scaleVec(_loc5_,_loc9_));
            param4.x = _loc10_.x;
            param4.y = _loc10_.y;
         }
         return _loc9_;
      }
      
      public static function zCross(param1:Point) : Point
      {
         return new Point(-param1.y,param1.x);
      }
      
      public static function cross(param1:Point, param2:Point) : Number
      {
         return param1.x * param2.y - param1.y * param2.x;
      }
      
      public static function scaleVec(param1:Point, param2:Number) : Point
      {
         return new Point(param2 * param1.x,param2 * param1.y);
      }
      
      public static function dot(param1:Point, param2:Point) : Number
      {
         return param1.x * param2.x + param1.y * param2.y;
      }
      
      public static function transformVec(param1:Matrix, param2:Point) : Point
      {
         var _loc3_:Number = param1.a * param2.x + param1.c * param2.y;
         var _loc4_:Number = param1.b * param2.x + param1.d * param2.y;
         return new Point(_loc3_,_loc4_);
      }
      
      public static function negate(param1:Point) : Point
      {
         return new Point(-param1.x,-param1.y);
      }
      
      public static function vectorAngle(param1:Point, param2:Point) : Number
      {
         var _loc3_:Number = NaN;
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         _loc4_ = param1.length;
         _loc5_ = param2.length;
         if(FPSign(_loc4_) == 0 || FPSign(_loc5_) == 0)
         {
            return 0;
         }
         _loc3_ = PffUtils.dot(param1,param2);
         _loc6_ = _loc3_ / (_loc4_ * _loc5_);
         if(_loc6_ < -1)
         {
            _loc6_ = -1;
         }
         else if(_loc6_ > 1)
         {
            _loc6_ = 1;
         }
         return Math.acos(_loc6_);
      }
      
      public static function normalize(param1:Point, param2:Number = 1) : void
      {
         var _loc3_:Number = param1.length;
         if(FPSign(_loc3_) == 0)
         {
            return;
         }
         param1.x *= param2 / _loc3_;
         param1.y *= param2 / _loc3_;
      }
      
      public static function getShortestSignedAngle(param1:Number, param2:Number) : Number
      {
         var _loc3_:Point = new Point(Math.cos(param1),Math.sin(param1));
         var _loc4_:Point = new Point(Math.cos(param2),Math.sin(param2));
         var _loc5_:Number = dot(_loc3_,_loc4_);
         var _loc6_:Number = cross(_loc3_,_loc4_);
         if(_loc5_ > 1)
         {
            _loc5_ = 1;
         }
         else if(_loc5_ < -1)
         {
            _loc5_ = -1;
         }
         var _loc7_:Number = Math.acos(_loc5_);
         if(_loc6_ < 0)
         {
            _loc7_ = -_loc7_;
         }
         return _loc7_;
      }
      
      public static function interpolateShortestAngle(param1:Number, param2:Number, param3:Number) : Number
      {
         var _loc4_:Number = getShortestSignedAngle(param1,param2);
         return param1 + param3 * _loc4_;
      }
      
      public static function getMatFromAngleAndPos(param1:Number, param2:Point) : Matrix
      {
         var _loc3_:Matrix = new Matrix();
         _loc3_.rotate(param1);
         _loc3_.translate(param2.x,param2.y);
         return _loc3_;
      }
      
      public static function getInvMatFromAngleAndPos(param1:Number, param2:Point) : Matrix
      {
         var _loc3_:Matrix = new Matrix();
         _loc3_.translate(-param2.x,-param2.y);
         _loc3_.rotate(-param1);
         return _loc3_;
      }
      
      public static function FPSign(param1:Number, param2:Number = 1e-8) : int
      {
         if(param1 < -param2)
         {
            return -1;
         }
         if(param1 > param2)
         {
            return 1;
         }
         return 0;
      }
      
      public static function FPCmp(param1:Number, param2:Number, param3:Number = 1e-8) : int
      {
         var _loc4_:Number = param1 - param2;
         return FPSign(_loc4_,param3);
      }
      
      public static function intersectMovingLines(param1:Point, param2:Point, param3:Point, param4:Point, param5:Point, param6:Point, param7:Array) : Boolean
      {
         var _loc20_:Number = NaN;
         var _loc8_:Point = param5.subtract(param3);
         var _loc9_:Point = param6.subtract(param4);
         var _loc10_:Number = -_loc9_.y * param2.x + _loc9_.x * param2.y - param4.y * _loc9_.x + param4.x * _loc9_.y;
         var _loc11_:Number = -_loc8_.y * param2.x - param1.x * _loc9_.y + _loc8_.x * param2.y + param1.y * _loc9_.x - param3.y * _loc9_.x - _loc8_.x * param4.y + param3.x * _loc9_.y + _loc8_.y * param4.x;
         var _loc12_:Number = -param1.x * _loc8_.y + param1.y * _loc8_.x - param3.y * _loc8_.x + param3.x * _loc8_.y;
         var _loc13_:Number = 0;
         var _loc14_:Point = null;
         var _loc15_:Array = new Array();
         var _loc16_:int = quadraticRoots(_loc10_,_loc11_,_loc12_,_loc15_);
         var _loc17_:int = 0;
         var _loc18_:int = 0;
         while(_loc18_ < _loc16_)
         {
            _loc20_ = Number(_loc15_[_loc18_]);
            if(FPSign(_loc20_) >= 0 && FPCmp(_loc20_,1) <= 0)
            {
               if(_loc17_ == 0 || _loc17_ > 0 && _loc20_ < _loc13_)
               {
                  _loc17_++;
                  _loc14_ = param1.add(PffUtils.scaleVec(param2,_loc20_));
                  _loc13_ = _loc20_;
               }
            }
            _loc18_++;
         }
         var _loc19_:Boolean = false;
         if(_loc17_ > 0)
         {
            _loc19_ = true;
            param7[0] = _loc13_;
            param7[1] = _loc14_;
         }
         return _loc19_;
      }
      
      public static function quadraticRoots(param1:Number, param2:Number, param3:Number, param4:Array) : int
      {
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         _loc7_ = param2 * param2 - 4 * param1 * param3;
         _loc5_ = FPSign(_loc7_);
         if(_loc5_ < 0)
         {
            _loc6_ = 0;
         }
         else if(_loc5_ == 0)
         {
            _loc6_ = 1;
            if(FPSign(param1) != 0)
            {
               param4[0] = -param2 / (2 * param1);
            }
            else if(FPSign(param2) != 0)
            {
               param4[0] = 0;
            }
            else
            {
               _loc6_ = 0;
            }
         }
         else if(FPSign(param1) != 0)
         {
            _loc6_ = 2;
            param4[0] = param4[1] = -param2 / (2 * param1);
            _loc8_ = Math.sqrt(_loc7_) / (2 * param1);
            param4[0] += _loc8_;
            param4[1] -= _loc8_;
         }
         else if(FPSign(param2) != 0)
         {
            _loc6_ = 1;
            param4[0] = -param3 / param2;
         }
         else
         {
            _loc6_ = 0;
         }
         return _loc6_;
      }
      
      public static function vectClear(param1:int, param2:Vector.<Number>) : void
      {
         var _loc3_:int = 0;
         while(_loc3_ < param1)
         {
            param2[_loc3_] = 0;
            _loc3_++;
         }
      }
   }
}

