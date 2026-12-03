package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.net.*;
   
   public class IKUtils
   {
      
      private static var EPSILON:Number = 1e-8;
      
      private static var traceTabs:* = "";
      
      private static var m_allowOutput:Boolean = false;
      
      public function IKUtils()
      {
         super();
      }
      
      public static function print(param1:String) : *
      {
         var _loc2_:String = null;
         if(m_allowOutput)
         {
            _loc2_ = traceTabs + param1;
            trace(_loc2_);
         }
      }
      
      public static function incTraceIndent() : *
      {
         traceTabs += "\t";
      }
      
      public static function decTraceIndent() : *
      {
         traceTabs = traceTabs.substring(1);
      }
      
      public static function error(param1:String) : *
      {
         trace("*** ERROR ***\n" + param1);
      }
      
      public static function ASSERT(param1:Boolean, param2:String) : *
      {
         if(!param1)
         {
            trace("*** ASSERT failed ***\n" + param2);
         }
      }
      
      public static function dotProduct(param1:Point, param2:Point) : Number
      {
         return param1.x * param2.x + param1.y * param2.y;
      }
      
      public static function crossProduct(param1:Point, param2:Point) : Number
      {
         return param1.x * param2.y - param1.y * param2.x;
      }
      
      public static function FPSign(param1:Number) : int
      {
         var _loc2_:int = 0;
         if(param1 < -EPSILON)
         {
            _loc2_ = -1;
         }
         else if(param1 > EPSILON)
         {
            _loc2_ = 1;
         }
         return _loc2_;
      }
      
      public static function FPCmp(param1:Number, param2:Number) : int
      {
         return FPSign(param2 - param1);
      }
      
      public static function angleToVector(param1:Number) : Point
      {
         return new Point(Math.cos(param1),Math.sin(param1));
      }
      
      public static function vectorAngle(param1:Point, param2:Point) : Number
      {
         var _loc3_:Number = param1.length;
         var _loc4_:Number = param2.length;
         if(FPSign(_loc3_) == 0 || FPSign(_loc4_) == 0)
         {
            return 0;
         }
         var _loc5_:Number = dotProduct(param1,param2);
         var _loc6_:Number = _loc5_ / (_loc3_ * _loc4_);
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
      
      public static function angleContained(param1:Number, param2:Number, param3:*) : Boolean
      {
         var _loc9_:Number = NaN;
         var _loc10_:Number = NaN;
         var _loc4_:Boolean = false;
         var _loc5_:Point = angleToVector(param1);
         var _loc6_:Point = angleToVector(param2);
         var _loc7_:Point = angleToVector(param3);
         var _loc8_:Number = crossProduct(_loc5_,_loc6_);
         if(_loc8_ > 0)
         {
            _loc4_ = crossProduct(_loc5_,_loc7_) >= 0 && crossProduct(_loc7_,_loc6_) >= 0;
         }
         else
         {
            _loc9_ = crossProduct(_loc7_,_loc5_);
            _loc10_ = crossProduct(_loc6_,_loc7_);
            _loc4_ = !(_loc9_ > 0 && _loc10_ > 0);
         }
         return _loc4_;
      }
      
      public static function pointsEqual(param1:Point, param2:Point) : Boolean
      {
         return FPCmp(param1.x,param2.x) == 0 && FPCmp(param1.y,param2.y) == 0;
      }
      
      public static function interpolatePoints(param1:Point, param2:Point, param3:Number) : Point
      {
         var _loc4_:* = new Point();
         _loc4_.x = param1.x + param3 * (param2.x - param1.x);
         _loc4_.y = param1.y + param3 * (param2.y - param1.y);
         return _loc4_;
      }
      
      public static function nearPointOnLine(param1:Point, param2:Point, param3:Point, param4:Point) : Number
      {
         var _loc11_:Point = null;
         var _loc5_:Point = param3.clone();
         _loc5_.subtract(param2);
         var _loc6_:Number = _loc5_.length;
         if(FPSign(_loc6_) == 0)
         {
            if(param4 != null)
            {
               param4.x = param1.x;
               param4.y = param1.y;
            }
            return 0;
         }
         var _loc7_:Point = param1.clone();
         _loc7_.subtract(param2);
         var _loc8_:Number = _loc7_.x * _loc5_.x + _loc7_.y * _loc5_.y;
         var _loc9_:Number = _loc8_ / _loc6_;
         var _loc10_:Number = _loc9_ / _loc6_;
         if(param4 != null)
         {
            _loc11_ = interpolatePoints(param2,param3,_loc10_);
            param4.x = _loc11_.x;
            param4.y = _loc11_.y;
         }
         return _loc10_;
      }
      
      public static function drawCubic(param1:GraphicsPath, param2:Point, param3:Point, param4:Point, param5:Point) : *
      {
         var _loc9_:Number = NaN;
         var _loc10_:Point = null;
         var _loc11_:Point = null;
         var _loc12_:Point = null;
         var _loc13_:Point = null;
         var _loc14_:Point = null;
         var _loc15_:Point = null;
         var _loc16_:Point = null;
         var _loc6_:Point = new Point();
         IKUtils.nearPointOnLine(param3,param2,param5,_loc6_);
         var _loc7_:Boolean = false;
         var _loc8_:Number = _loc6_.subtract(param3).length;
         if(_loc8_ < 6)
         {
            IKUtils.nearPointOnLine(param4,param2,param5,_loc6_);
            _loc9_ = _loc6_.subtract(param4).length;
            if(_loc9_ < 6)
            {
               _loc7_ = true;
               _loc10_ = Point.interpolate(param3,param4,0.4);
               param1.curveTo(_loc10_.x,_loc10_.y,param5.x,param5.y);
            }
         }
         if(!_loc7_)
         {
            _loc11_ = Point.interpolate(param2,param3,0.5);
            _loc12_ = Point.interpolate(param3,param4,0.5);
            _loc13_ = Point.interpolate(param4,param5,0.5);
            _loc14_ = Point.interpolate(_loc11_,_loc12_,0.5);
            _loc15_ = Point.interpolate(_loc12_,_loc13_,0.5);
            _loc16_ = Point.interpolate(_loc14_,_loc15_,0.5);
            IKUtils.drawCubic(param1,param2,_loc11_,_loc14_,_loc16_);
            IKUtils.drawCubic(param1,_loc16_,_loc15_,_loc13_,param5);
         }
      }
      
      public static function fillXMLToObj(param1:XML) : Object
      {
         var _loc4_:Matrix = null;
         var _loc5_:XMLList = null;
         var _loc6_:XML = null;
         var _loc7_:String = null;
         var _loc2_:* = new Object();
         var _loc3_:String = param1.attribute("style");
         _loc2_.style = _loc3_;
         if(_loc3_ == "bitmap")
         {
            _loc4_ = new Matrix();
            _loc2_.mat = _loc4_;
            _loc5_ = param1.elements("Matrix");
            if(_loc5_ != null && _loc5_.length() > 0)
            {
               _loc6_ = _loc5_[0];
               _loc4_.a = Number(_loc6_.attribute("a")) / 20;
               _loc4_.b = Number(_loc6_.attribute("b")) / 20;
               _loc4_.c = Number(_loc6_.attribute("c")) / 20;
               _loc4_.d = Number(_loc6_.attribute("d")) / 20;
               _loc4_.tx = Number(_loc6_.attribute("tx"));
               _loc4_.ty = Number(_loc6_.attribute("ty"));
            }
         }
         else
         {
            _loc7_ = param1.attribute("color");
            _loc2_.color = colorStringToValue(_loc7_);
         }
         return _loc2_;
      }
      
      public static function strokeXMLToObj(param1:XML) : Object
      {
         var _loc2_:* = new Object();
         _loc2_.style = "solid";
         var _loc3_:String = param1.attribute("style");
         if(_loc3_.length > 0)
         {
            _loc2_.style = _loc3_;
         }
         if(_loc3_ == "noStroke")
         {
            return _loc2_;
         }
         _loc2_.thickness = 1;
         _loc3_ = param1.attribute("thickness");
         if(_loc3_.length > 0)
         {
            _loc2_.thickness = Number(_loc3_);
         }
         _loc2_.color = 3355443;
         _loc3_ = param1.attribute("color");
         if(_loc3_.length > 0)
         {
            _loc2_.color = colorStringToValue(_loc3_);
         }
         _loc2_.alpha = 1;
         _loc3_ = param1.attribute("alpha");
         if(_loc3_.length > 0)
         {
            _loc2_.alpha = Number(_loc3_);
         }
         if(_loc2_.thickness <= 0)
         {
            _loc2_.alpha = 0;
         }
         _loc2_.pixelHinting = false;
         _loc3_ = param1.attribute("strokeHinting");
         _loc2_.pixelHinting = _loc3_ == "true" ? true : false;
         _loc2_.scaleMode = "normal";
         _loc3_ = param1.attribute("scaleType");
         _loc2_.scaleMode = _loc3_;
         _loc2_.caps = null;
         _loc3_ = param1.attribute("capType");
         _loc2_.caps = _loc3_;
         _loc2_.joints = null;
         _loc3_ = param1.attribute("joinType");
         _loc2_.joints = _loc3_;
         _loc2_.miterLimit = 3;
         _loc3_ = param1.attribute("miterLimit");
         _loc2_.miterLimit = Number(_loc3_);
         return _loc2_;
      }
      
      public static function colorStringToValue(param1:String) : uint
      {
         var _loc2_:uint = 0;
         var _loc3_:String = "0x" + param1.substr(1);
         return uint(Number(_loc3_));
      }
      
      public static function setFill(param1:Object, param2:Graphics) : void
      {
         if(param1.style == "solid")
         {
            param2.beginFill(param1.color);
         }
         else
         {
            param2.beginFill(16711680);
         }
      }
      
      public static function setStroke(param1:Object, param2:Graphics) : void
      {
         param2.lineStyle(param1.thickness,param1.color,param1.alpha,param1.pixelHinting,param1.scaleMode,param1.caps,param1.joints,param1.miterLimit);
      }
      
      public static function findAllElementsWithName(param1:DisplayObjectContainer, param2:String, param3:Array) : void
      {
         var nChildren:int;
         var iChild:int;
         var child:DisplayObject = null;
         var dispObj:DisplayObjectContainer = param1;
         var name:String = param2;
         var objArray:Array = param3;
         if(dispObj.name == name)
         {
            objArray.push(dispObj);
         }
         nChildren = dispObj.numChildren;
         iChild = 0;
         while(iChild < nChildren)
         {
            child = dispObj.getChildAt(iChild);
            try
            {
               if(child is DisplayObjectContainer)
               {
                  findAllElementsWithName(DisplayObjectContainer(child),name,objArray);
               }
               else if(child.name == name)
               {
                  objArray.push(child);
               }
            }
            catch(e2:Error)
            {
            }
            iChild++;
         }
      }
   }
}

