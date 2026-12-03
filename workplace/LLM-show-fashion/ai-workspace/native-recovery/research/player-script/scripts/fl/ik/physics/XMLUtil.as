package fl.ik.physics
{
   public class XMLUtil
   {
      
      public static var kTagGravity:String = "gravity";
      
      public static var kTagCollideSpace:String = "cspace";
      
      public static var kTagRigidBody:String = "rigidBody";
      
      public static var kTagRect:String = "Rect";
      
      public static var kTagJoint:String = "joint";
      
      public static var kTagSpring:String = "spring";
      
      public static var kTagFrames:String = "frames";
      
      public static var kTagFrame:String = "frame";
      
      public static var kTagFluid:String = "fluid";
      
      public static var kTagEmitter:String = "emitter";
      
      public static var kTagOrigin:String = "origin";
      
      public static var kTagKeyframes:String = "keyframes";
      
      public static var kTagKey:String = "key";
      
      public static var kTagView:String = "view";
      
      public static var kTagGeom:String = "geom";
      
      public static const kAttrCollideType:String = "ctype";
      
      public static const kAttrCollideSpace:String = "cspace";
      
      public static const kAttrDensity:String = "density";
      
      public static const kAttrPosX:String = "posx";
      
      public static const kAttrPosY:String = "posy";
      
      public static const kAttrAngle:String = "angle";
      
      public static const kAttrVelX:String = "velx";
      
      public static const kAttrVelY:String = "vely";
      
      public static const kAttrVelA:String = "vela";
      
      public static const kAttrCOR:String = "cor";
      
      public static const kAttrCOF:String = "cof";
      
      public static const kAttrFixed:String = "fixedpos";
      
      public static const kAttrID:String = "id";
      
      public static const kAttrDBlend:String = "dblend";
      
      public static const kAttrPoseStrength:String = "posestrength";
      
      public static const kAttrPoseDamping:String = "posedmaping";
      
      public static const kAttrBodyDamping:String = "bodydmaping";
      
      public static const kAttrX:String = "x";
      
      public static const kAttrY:String = "y";
      
      public static const kAttrXMin:String = "xMin";
      
      public static const kAttrYMin:String = "yMin";
      
      public static const kAttrXMax:String = "xMax";
      
      public static const kAttrYMax:String = "yMax";
      
      public static const kAttrObj0:String = "obj0";
      
      public static const kAttrObj1:String = "obj1";
      
      public static const kAttrX0:String = "x0";
      
      public static const kAttrY0:String = "y0";
      
      public static const kAttrX1:String = "x1";
      
      public static const kAttrY1:String = "y1";
      
      public static const kAttrType:String = "type";
      
      public static const kAttrPin:String = "pin";
      
      public static const kAttrSlider:String = "slider";
      
      public static const kAttrLength:String = "len";
      
      public static const kAttrStrength:String = "str";
      
      public static const kAttrDamping:String = "damping";
      
      public static const kAttrSimSpeed:String = "simspeed";
      
      public static const kAttrAxis:String = "axis";
      
      public static const kAttrAsset:String = "asset";
      
      public static const kAttrSpring:String = "spring";
      
      public static const kAttrSpringStrength:String = "springstrength";
      
      public static const kAttrSpringDamping:String = "springdamping";
      
      public static const kAttrSpringValue:String = "springvalue";
      
      public static const kAttrIndex:String = "index";
      
      public static const kAttrCellSize:String = "cellsize";
      
      public static const kAttrRowDimen:String = "nrows";
      
      public static const kAttrColDimen:String = "ncols";
      
      public static const kAttrTimeStep:String = "timestep";
      
      public static const kAttrTime:String = "time";
      
      public static const kAttrColor:String = "color";
      
      public static const kAttrStrokeColor:String = "strokecolor";
      
      public static const kAttrAlpha:String = "alpha";
      
      public static const kAttrFPS:String = "fps";
      
      public static const kAttrSprings:String = "springs";
      
      public static const kAttrLimits:String = "limits";
      
      public static const kAttrMinAngle:String = "minangle";
      
      public function XMLUtil()
      {
         super();
      }
      
      public static function nodeHasAttribute(param1:XML, param2:String) : Boolean
      {
         var _loc3_:XMLList = param1.attribute(param2);
         return _loc3_.length() == 1;
      }
      
      public static function getIntAttribute(param1:XML, param2:String, param3:int = 0) : int
      {
         var _loc4_:int = param3;
         if(nodeHasAttribute(param1,param2))
         {
            _loc4_ = int(param1.attribute(param2));
         }
         return _loc4_;
      }
      
      public static function getNumberAttribute(param1:XML, param2:String, param3:Number = 0) : Number
      {
         var _loc4_:Number = param3;
         if(nodeHasAttribute(param1,param2))
         {
            _loc4_ = Number(param1.attribute(param2));
         }
         return _loc4_;
      }
      
      public static function getBoolAttribute(param1:XML, param2:String, param3:Boolean = false) : Boolean
      {
         var _loc5_:String = null;
         var _loc4_:Boolean = param3;
         if(nodeHasAttribute(param1,param2))
         {
            _loc5_ = param1.attribute(param2);
            _loc5_ = _loc5_.toLowerCase();
            _loc4_ = _loc5_ == "true" ? true : false;
         }
         return _loc4_;
      }
      
      public static function getStringAttribute(param1:XML, param2:String, param3:String = "") : String
      {
         var _loc4_:String = param3;
         if(nodeHasAttribute(param1,param2))
         {
            _loc4_ = param1.attribute(param2);
         }
         return _loc4_;
      }
   }
}

