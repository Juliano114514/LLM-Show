package fl.ik
{
   import fl.ik.physics.*;
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   public class IKJoint
   {
      
      public static var DOF_ROTATION:int = 1;
      
      public static var DOF_XTRANS:int = 2;
      
      public static var DOF_YTRANS:int = 4;
      
      public static var DOF_STATIONARY:* = 0;
      
      public static var DOF_ALL:* = 7;
      
      private var m_subTree:IKSubTree = null;
      
      private var m_name:String = "";
      
      private var m_parent:IKJoint = null;
      
      private var m_childArray:Array = new Array();
      
      private var m_localMat:Matrix = new Matrix();
      
      protected var m_transformPt:Point = new Point(0,0);
      
      private var m_xTransEnabled:Boolean = false;
      
      private var m_yTransEnabled:Boolean = false;
      
      private var m_rotEnabled:Boolean = false;
      
      private var m_xTransConstrained:Boolean = false;
      
      private var m_yTransConstrained:Boolean = false;
      
      private var m_rotConstrained:Boolean = false;
      
      private var m_xTransMin:Number = 0;
      
      private var m_xTransMax:Number = 0;
      
      private var m_yTransMin:Number = 0;
      
      private var m_yTransMax:Number = 0;
      
      private var m_rotMin:Number = 0;
      
      private var m_rotMax:Number = 0;
      
      protected var m_strength:Number = 0;
      
      protected var m_damping:Number = 0;
      
      protected var m_physObj:PhysObj = null;
      
      protected var m_hasSpringAngle:Boolean = false;
      
      protected var m_springAngle:Number = 0;
      
      protected var m_hasSpringPt:Boolean = false;
      
      protected var m_springPt:Point = new Point();
      
      protected var m_speed:Number = 1;
      
      private var m_bone:IKBone = null;
      
      public function IKJoint()
      {
         super();
      }
      
      internal static function findElementWithName(param1:DisplayObjectContainer, param2:String) : DisplayObject
      {
         var nChildren:int;
         var iChild:int;
         var rtnElt:* = undefined;
         var child:DisplayObject = null;
         var dispObj:DisplayObjectContainer = param1;
         var name:String = param2;
         if(dispObj.name == name)
         {
            return dispObj;
         }
         nChildren = dispObj.numChildren;
         iChild = 0;
         while(iChild < nChildren)
         {
            rtnElt = null;
            child = dispObj.getChildAt(iChild);
            try
            {
               if(child is DisplayObjectContainer)
               {
                  rtnElt = findElementWithName(DisplayObjectContainer(child),name);
               }
               else if(child.name == name)
               {
                  rtnElt = child;
               }
            }
            catch(e2:Error)
            {
               if(child.name == name)
               {
                  rtnElt = child;
               }
            }
            if(rtnElt != null)
            {
               return rtnElt;
            }
            iChild++;
         }
         return null;
      }
      
      internal function getName() : String
      {
         return this.m_name;
      }
      
      public function get name() : String
      {
         return this.m_name;
      }
      
      internal function setName(param1:String) : void
      {
         this.m_name = param1;
      }
      
      public function set name(param1:String) : void
      {
         this.m_name = param1;
      }
      
      internal function getSpeed() : Number
      {
         return this.m_speed * 100;
      }
      
      public function get speed() : Number
      {
         return this.getSpeed();
      }
      
      internal function setSpeed(param1:Number) : void
      {
         this.m_speed = param1 / 100;
      }
      
      public function set speed(param1:Number) : void
      {
         this.setSpeed(param1);
      }
      
      internal function getParent() : IKJoint
      {
         return this.m_parent;
      }
      
      public function get parent() : IKJoint
      {
         return this.m_parent;
      }
      
      internal function setParent(param1:IKJoint) : void
      {
         this.m_parent = param1;
      }
      
      public function set parent(param1:IKJoint) : void
      {
         this.m_parent = param1;
      }
      
      internal function getBone() : IKBone
      {
         var _loc1_:IKJoint = null;
         if(this.m_bone == null)
         {
            _loc1_ = this.getParent();
            this.m_bone = new IKBone(_loc1_,this);
         }
         return this.m_bone;
      }
      
      public function get bone() : IKBone
      {
         return this.getBone();
      }
      
      internal function subLoadXML(param1:XML) : *
      {
         var dofStr:String = null;
         var isDefined:Boolean = false;
         var xtmp:Number = NaN;
         var ytmp:Number = NaN;
         var xmlNode:XML = param1;
         try
         {
            dofStr = xmlNode[0].attribute("xtrans");
            this.m_xTransEnabled = dofStr == "true";
            dofStr = xmlNode[0].attribute("ytrans");
            this.m_yTransEnabled = dofStr == "true";
            dofStr = xmlNode[0].attribute("rotation");
            this.m_rotEnabled = dofStr == "true";
            dofStr = xmlNode[0].attribute("xconstrained");
            this.m_xTransConstrained = dofStr == "true";
            dofStr = xmlNode[0].attribute("yconstrained");
            this.m_yTransConstrained = dofStr == "true";
            dofStr = xmlNode[0].attribute("rotationconstrained");
            this.m_rotConstrained = dofStr == "true";
            this.m_xTransMin = xmlNode[0].attribute("xminval");
            this.m_xTransMax = xmlNode[0].attribute("xmaxval");
            this.m_yTransMin = xmlNode[0].attribute("yminval");
            this.m_yTransMax = xmlNode[0].attribute("ymaxval");
            this.m_rotMin = xmlNode[0].attribute("rotminval");
            this.m_rotMax = xmlNode[0].attribute("rotmaxval");
            if(this.m_xTransMin > this.m_xTransMax)
            {
               xtmp = this.m_xTransMin;
               this.m_xTransMin = this.m_xTransMax;
               this.m_xTransMax = xtmp;
            }
            if(this.m_yTransMin > this.m_yTransMax)
            {
               ytmp = this.m_yTransMin;
               this.m_yTransMin = this.m_yTransMax;
               this.m_yTransMax = ytmp;
            }
            isDefined = xmlNode[0].attribute("speed").length() > 0;
            if(isDefined)
            {
               this.m_speed = xmlNode[0].attribute("speed");
            }
            isDefined = xmlNode[0].attribute("springStrength").length() > 0;
            if(isDefined)
            {
               this.m_strength = xmlNode[0].attribute("springStrength");
               IKUtils.print("spring strength: " + this.m_strength);
            }
            isDefined = xmlNode[0].attribute("springDamping").length() > 0;
            if(isDefined)
            {
               this.m_damping = xmlNode[0].attribute("springDamping");
               IKUtils.print("springDamping: " + this.m_damping);
            }
            isDefined = xmlNode[0].attribute("springAngle").length() > 0;
            if(isDefined)
            {
               this.m_springAngle = xmlNode[0].attribute("springAngle");
               this.m_hasSpringAngle = true;
               IKUtils.print("springAngle: " + this.m_springAngle);
            }
            isDefined = xmlNode[0].attribute("xSpringPoint").length() > 0 && xmlNode[0].attribute("ySpringPoint").length() > 0;
            if(isDefined)
            {
               this.m_springPt.x = xmlNode[0].attribute("xSprinPoint");
               this.m_springPt.y = xmlNode[0].attribute("ySprinPoint");
               this.m_hasSpringPt = true;
               IKUtils.print("springPoint: " + this.m_springPt);
            }
         }
         catch(e:Error)
         {
            IKUtils.error("error in IKJoint::loadXML, " + e.message);
         }
      }
      
      internal function computeLocalMatrices() : void
      {
         var _loc4_:Matrix = null;
         var _loc5_:Matrix = null;
         var _loc6_:IKJoint = null;
         var _loc1_:IKJoint = this.getParent();
         if(_loc1_ != null)
         {
            _loc4_ = _loc1_.getWorldMatrix();
            _loc4_.invert();
            this.m_localMat = this.getWorldMatrix();
            this.m_localMat.concat(_loc4_);
         }
         else
         {
            _loc5_ = this.getWorldMatrix();
            this.m_localMat = _loc5_.clone();
         }
         var _loc2_:* = this.childCount();
         var _loc3_:* = 0;
         while(_loc3_ < _loc2_)
         {
            _loc6_ = this.getChildAt(_loc3_);
            _loc6_.computeLocalMatrices();
            _loc3_++;
         }
      }
      
      internal function getLocalMatrix() : Matrix
      {
         return this.m_localMat.clone();
      }
      
      internal function setLocalMatrix(param1:Matrix) : void
      {
         this.m_localMat = param1.clone();
      }
      
      internal function getSubTree() : IKSubTree
      {
         return this.m_subTree;
      }
      
      internal function setSubTree(param1:IKSubTree) : void
      {
         this.m_subTree = param1;
      }
      
      internal function setNodeToTreePointers(param1:IKSubTree) : void
      {
         var _loc4_:IKJoint = null;
         this.setSubTree(param1);
         var _loc2_:int = this.childCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getChildAt(_loc3_);
            _loc4_.setNodeToTreePointers(param1);
            _loc3_++;
         }
      }
      
      internal function worldToObj(param1:Point) : Point
      {
         var _loc2_:Matrix = this.getWorldMatrix();
         _loc2_.invert();
         return _loc2_.transformPoint(param1);
      }
      
      internal function objToWorld(param1:Point) : Point
      {
         var _loc2_:Matrix = this.getWorldMatrix();
         return _loc2_.transformPoint(param1);
      }
      
      internal function updateWorldMatrices() : void
      {
         var _loc4_:Matrix = null;
         var _loc5_:Matrix = null;
         var _loc6_:* = undefined;
         var _loc1_:IKJoint = this.getParent();
         if(_loc1_ != null)
         {
            _loc4_ = _loc1_.getWorldMatrix();
            _loc5_ = this.m_localMat.clone();
            _loc5_.concat(_loc4_);
            this.setWorldMatrix(_loc5_);
         }
         else
         {
            this.setWorldMatrix(this.m_localMat);
         }
         var _loc2_:* = this.childCount();
         var _loc3_:* = 0;
         while(_loc3_ < _loc2_)
         {
            _loc6_ = this.getChildAt(_loc3_);
            _loc6_.updateWorldMatrices();
            _loc3_++;
         }
      }
      
      internal function enumNodes(param1:Object) : void
      {
         var _loc4_:* = undefined;
         param1(this);
         var _loc2_:* = this.childCount();
         var _loc3_:* = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getChildAt(_loc3_);
            _loc4_.enumNodes(param1);
            _loc3_++;
         }
      }
      
      public function getChildAt(param1:int) : IKJoint
      {
         if(param1 < 0 || param1 >= this.m_childArray.length)
         {
            return null;
         }
         return this.m_childArray[param1];
      }
      
      public function getChildIndex(param1:IKJoint) : int
      {
         var _loc2_:int = int(this.m_childArray.length);
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            if(this.m_childArray[_loc3_] == param1)
            {
               return _loc3_;
            }
            _loc3_++;
         }
         return -1;
      }
      
      internal function addChild(param1:IKJoint) : *
      {
         IKUtils.ASSERT(param1 != null,"null child to addChild");
         param1.setParent(this);
         this.m_childArray.push(param1);
         var _loc2_:IKBone = param1.getBone();
         if(_loc2_ != null)
         {
            _loc2_.setHeadJoint(this);
         }
      }
      
      internal function childCount() : int
      {
         return this.m_childArray.length;
      }
      
      public function get numChildren() : int
      {
         return this.childCount();
      }
      
      internal function getDOF() : int
      {
         var _loc1_:int = 0;
         if(this.m_xTransEnabled)
         {
            _loc1_ |= DOF_XTRANS;
         }
         if(this.m_yTransEnabled)
         {
            _loc1_ |= DOF_YTRANS;
         }
         if(this.m_rotEnabled)
         {
            _loc1_ |= DOF_ROTATION;
         }
         return _loc1_;
      }
      
      public function get xTranslationEnabled() : Boolean
      {
         return this.m_xTransEnabled;
      }
      
      public function get yTranslationEnabled() : Boolean
      {
         return this.m_yTransEnabled;
      }
      
      public function get rotationEnabled() : Boolean
      {
         return this.m_rotEnabled;
      }
      
      public function isEnabled(param1:int) : *
      {
         var _loc2_:Boolean = false;
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               _loc2_ = this.m_xTransEnabled;
               break;
            case IKJoint.DOF_YTRANS:
               _loc2_ = this.m_yTransEnabled;
               break;
            case IKJoint.DOF_ROTATION:
               _loc2_ = this.m_rotEnabled;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
         return _loc2_;
      }
      
      internal function setDOF(param1:int) : void
      {
         this.m_xTransEnabled = (param1 & IKJoint.DOF_XTRANS) != 0;
         this.m_yTransEnabled = (param1 & IKJoint.DOF_YTRANS) != 0;
         this.m_rotEnabled = (param1 & IKJoint.DOF_ROTATION) != 0;
      }
      
      public function setEnabled(param1:int, param2:Boolean) : *
      {
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               this.m_xTransEnabled = param2;
               break;
            case IKJoint.DOF_YTRANS:
               this.m_yTransEnabled = param2;
               break;
            case IKJoint.DOF_ROTATION:
               this.m_rotEnabled = param2;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
      }
      
      public function set xTranslationEnabled(param1:Boolean) : void
      {
         this.m_xTransEnabled = param1;
      }
      
      public function set yTranslationEnabled(param1:Boolean) : void
      {
         this.m_yTransEnabled = param1;
      }
      
      public function set rotationEnabled(param1:Boolean) : void
      {
         this.m_rotEnabled = param1;
      }
      
      public function isConstrained(param1:int) : Boolean
      {
         var _loc2_:Boolean = false;
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               _loc2_ = this.m_xTransConstrained;
               break;
            case IKJoint.DOF_YTRANS:
               _loc2_ = this.m_yTransConstrained;
               break;
            case IKJoint.DOF_ROTATION:
               _loc2_ = this.m_rotConstrained;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
         return _loc2_;
      }
      
      public function get xTranslationConstrained() : Boolean
      {
         return this.m_xTransConstrained;
      }
      
      public function get yTranslationConstrained() : Boolean
      {
         return this.m_yTransConstrained;
      }
      
      public function get rotationConstrained() : Boolean
      {
         return this.m_rotConstrained;
      }
      
      public function setConstrained(param1:int, param2:Boolean) : void
      {
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               this.m_xTransConstrained = param2;
               break;
            case IKJoint.DOF_YTRANS:
               this.m_yTransConstrained = param2;
               break;
            case IKJoint.DOF_ROTATION:
               this.m_rotConstrained = param2;
               break;
            case IKJoint.DOF_ALL:
               this.m_xTransConstrained = param2;
               this.m_yTransConstrained = param2;
               this.m_rotConstrained = param2;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
      }
      
      public function set xTranslationConstrained(param1:Boolean) : void
      {
         this.m_xTransConstrained = param1;
      }
      
      public function set yTranslationConstrained(param1:Boolean) : void
      {
         this.m_yTransConstrained = param1;
      }
      
      public function set rotationConstrained(param1:Boolean) : void
      {
         this.m_rotConstrained = param1;
      }
      
      internal function setLimits(param1:int, param2:Number, param3:Number) : void
      {
         if(param1 & IKJoint.DOF_XTRANS)
         {
            this.m_xTransMin = param2;
            this.m_xTransMax = param3;
         }
         if(param1 & IKJoint.DOF_YTRANS)
         {
            this.m_yTransMin = param2;
            this.m_yTransMax = param3;
         }
         if(param1 & IKJoint.DOF_ROTATION)
         {
            this.m_rotMin = param2 * Math.PI / 180;
            this.m_rotMax = param3 * Math.PI / 180;
         }
      }
      
      private function getRelativeJointMinValue(param1:int) : Number
      {
         var _loc4_:Point = null;
         var _loc5_:Point = null;
         var _loc6_:Matrix = null;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:Number = NaN;
         var _loc10_:Number = NaN;
         var _loc11_:* = undefined;
         var _loc12_:Matrix = null;
         var _loc13_:Point = null;
         var _loc14_:Matrix = null;
         var _loc15_:Matrix = null;
         var _loc2_:Number = this.getJointMinValue(param1);
         _loc2_ *= Math.PI / 180;
         var _loc3_:Number = 0;
         if(param1 == DOF_ROTATION)
         {
            _loc2_ = this.m_rotMin;
            _loc4_ = new Point(Math.cos(_loc2_),Math.sin(_loc2_));
            _loc5_ = new Point(1,0);
            _loc6_ = this.getWorldMatrix();
            if(this.m_parent != null)
            {
               _loc12_ = this.m_parent.getWorldMatrix();
               _loc12_.invert();
               _loc6_.concat(_loc12_);
            }
            _loc6_.tx = _loc6_.ty = 0;
            _loc5_ = _loc6_.transformPoint(_loc5_);
            _loc7_ = _loc4_.x * _loc5_.y - _loc4_.y * _loc5_.x;
            _loc8_ = _loc5_.length;
            if(IKUtils.FPSign(_loc8_) == 0)
            {
               _loc8_ = 1;
            }
            _loc9_ = _loc4_.x * _loc5_.x + _loc4_.y * _loc5_.y;
            _loc10_ = _loc9_ / _loc8_;
            if(_loc10_ < -1)
            {
               _loc10_ = -1;
            }
            else if(_loc10_ > 1)
            {
               _loc7_ = 1;
            }
            _loc11_ = Math.acos(_loc10_);
            if(IKUtils.FPSign(_loc7_) < 0)
            {
               _loc11_ = 2 * Math.PI - _loc11_;
            }
            _loc3_ = -_loc11_;
         }
         else
         {
            _loc13_ = new Point();
            _loc14_ = this.getWorldMatrix();
            _loc14_.invert();
            if(this.m_parent != null)
            {
               _loc13_ = this.m_parent.m_transformPt.clone();
               _loc15_ = this.m_parent.getWorldMatrix();
               _loc15_.concat(_loc14_);
               _loc14_ = _loc15_;
            }
            _loc13_ = _loc14_.transformPoint(_loc13_);
            if(param1 == DOF_XTRANS)
            {
               _loc13_.x += _loc2_;
               _loc3_ = _loc13_.x - this.m_transformPt.x;
            }
            else if(param1 == DOF_YTRANS)
            {
               _loc13_.y += _loc2_;
               _loc3_ = _loc13_.y - this.m_transformPt.y;
            }
            if(_loc3_ > 0)
            {
               _loc3_ = 0;
            }
         }
         return _loc3_;
      }
      
      internal function getJointMinValue(param1:int) : Number
      {
         var _loc2_:Number = 0;
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               _loc2_ = this.m_xTransMin;
               break;
            case IKJoint.DOF_YTRANS:
               _loc2_ = this.m_yTransMin;
               break;
            case IKJoint.DOF_ROTATION:
               _loc2_ = this.m_rotMin * 180 / Math.PI;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
         return _loc2_;
      }
      
      public function get xTranslationMin() : Number
      {
         return this.getRelativeJointMinValue(DOF_XTRANS);
      }
      
      public function get yTranslationMin() : Number
      {
         return this.getRelativeJointMinValue(DOF_YTRANS);
      }
      
      public function get rotationMin() : Number
      {
         return this.getRelativeJointMinValue(DOF_ROTATION);
      }
      
      public function getTransformationPoint() : Point
      {
         return this.m_transformPt.clone();
      }
      
      private function getRelativeJointMaxValue(param1:int) : Number
      {
         var _loc4_:Point = null;
         var _loc5_:Point = null;
         var _loc6_:Matrix = null;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:Number = NaN;
         var _loc10_:Number = NaN;
         var _loc11_:* = undefined;
         var _loc12_:Matrix = null;
         var _loc13_:Point = null;
         var _loc14_:Matrix = null;
         var _loc15_:Matrix = null;
         var _loc2_:Number = this.getJointMaxValue(param1);
         _loc2_ *= Math.PI / 180;
         var _loc3_:Number = 0;
         if(param1 == DOF_ROTATION)
         {
            _loc2_ = this.m_rotMax;
            _loc4_ = new Point(Math.cos(_loc2_),Math.sin(_loc2_));
            _loc5_ = new Point(1,0);
            _loc6_ = this.getWorldMatrix();
            if(this.m_parent != null)
            {
               _loc12_ = this.m_parent.getWorldMatrix();
               _loc12_.invert();
               _loc6_.concat(_loc12_);
            }
            _loc6_.tx = _loc6_.ty = 0;
            _loc5_ = _loc6_.transformPoint(_loc5_);
            _loc7_ = _loc5_.x * _loc4_.y - _loc5_.y * _loc4_.x;
            _loc8_ = _loc5_.length;
            if(IKUtils.FPSign(_loc8_) == 0)
            {
               _loc8_ = 1;
            }
            _loc9_ = _loc4_.x * _loc5_.x + _loc4_.y * _loc5_.y;
            _loc10_ = _loc9_ / _loc8_;
            if(_loc10_ < -1)
            {
               _loc10_ = -1;
            }
            else if(_loc10_ > 1)
            {
               _loc7_ = 1;
            }
            _loc11_ = Math.acos(_loc10_);
            if(IKUtils.FPSign(_loc7_) < 0)
            {
               _loc11_ = 2 * Math.PI - _loc11_;
            }
            _loc3_ = _loc11_;
         }
         else
         {
            _loc13_ = new Point();
            _loc14_ = this.getWorldMatrix();
            _loc14_.invert();
            if(this.m_parent != null)
            {
               _loc13_ = this.m_parent.m_transformPt.clone();
               _loc15_ = this.m_parent.getWorldMatrix();
               _loc15_.concat(_loc14_);
               _loc14_ = _loc15_;
            }
            _loc13_ = _loc14_.transformPoint(_loc13_);
            if(param1 == DOF_XTRANS)
            {
               _loc13_.x += _loc2_;
               _loc3_ = _loc13_.x - this.m_transformPt.x;
            }
            else
            {
               _loc13_.y += _loc2_;
               _loc3_ = _loc13_.y - this.m_transformPt.y;
            }
            if(_loc3_ < 0)
            {
               _loc3_ = 0;
            }
         }
         return _loc3_;
      }
      
      internal function getJointMaxValue(param1:int) : Number
      {
         var _loc2_:Number = 0;
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               _loc2_ = this.m_xTransMax;
               break;
            case IKJoint.DOF_YTRANS:
               _loc2_ = this.m_yTransMax;
               break;
            case IKJoint.DOF_ROTATION:
               _loc2_ = this.m_rotMax * 180 / Math.PI;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
         return _loc2_;
      }
      
      public function get xTranslationMax() : Number
      {
         return this.getRelativeJointMaxValue(DOF_XTRANS);
      }
      
      public function get yTranslationMax() : Number
      {
         return this.getRelativeJointMaxValue(DOF_YTRANS);
      }
      
      public function get rotationMax() : Number
      {
         return this.getRelativeJointMaxValue(DOF_ROTATION);
      }
      
      internal function setRelativeJointMinValue(param1:int, param2:Number) : void
      {
         var _loc4_:* = undefined;
         var _loc5_:Matrix = null;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:* = undefined;
         var _loc10_:Matrix = null;
         var _loc11_:Point = null;
         var _loc12_:Matrix = null;
         var _loc13_:Matrix = null;
         if(param2 > 0)
         {
            param2 = 0;
         }
         var _loc3_:Number = 0;
         if(param1 == DOF_ROTATION)
         {
            param2 *= Math.PI / 180;
            _loc4_ = new Point(1,0);
            _loc5_ = this.getWorldMatrix();
            if(this.m_parent != null)
            {
               _loc10_ = this.m_parent.getWorldMatrix();
               _loc10_.invert();
               _loc5_.concat(_loc10_);
            }
            _loc5_.tx = _loc5_.ty = 0;
            _loc4_ = _loc5_.transformPoint(_loc4_);
            _loc6_ = _loc4_.x / _loc4_.length;
            if(_loc6_ < -1)
            {
               _loc6_ = -1;
            }
            else if(_loc6_ > 1)
            {
               _loc6_ = 1;
            }
            _loc7_ = Math.acos(_loc6_);
            if(_loc4_.y < 0)
            {
               _loc7_ = -_loc7_;
            }
            _loc8_ = _loc7_ + param2;
            _loc9_ = Math.floor(_loc8_ / (2 * Math.PI));
            _loc8_ -= 2 * _loc9_ * Math.PI;
            if(_loc8_ < 0)
            {
               _loc8_ += 2 * Math.PI;
            }
            _loc3_ = _loc8_ * 180 / Math.PI;
         }
         else
         {
            _loc11_ = new Point();
            _loc12_ = this.getWorldMatrix();
            _loc12_.invert();
            if(this.m_parent != null)
            {
               _loc11_ = this.m_parent.m_transformPt.clone();
               _loc13_ = this.m_parent.getWorldMatrix();
               _loc13_.concat(_loc12_);
               _loc12_ = _loc13_;
            }
            _loc11_ = _loc12_.transformPoint(_loc11_);
            if(param1 == DOF_XTRANS)
            {
               _loc3_ = param2 + this.m_transformPt.x - _loc11_.x;
            }
            else
            {
               _loc3_ = param2 + this.m_transformPt.y - _loc11_.y;
            }
         }
         this.setJointMinValue(param1,_loc3_);
      }
      
      internal function setJointMinValue(param1:int, param2:Number) : void
      {
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               this.m_xTransMin = param2;
               break;
            case IKJoint.DOF_YTRANS:
               this.m_yTransMin = param2;
               break;
            case IKJoint.DOF_ROTATION:
               this.m_rotMin = param2 * Math.PI / 180;
               break;
            case IKJoint.DOF_ALL:
               this.m_xTransMin = param2;
               this.m_yTransMin = param2;
               this.m_rotMin = param2 * Math.PI / 180;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
      }
      
      public function set xTranslationMin(param1:Number) : void
      {
         this.setRelativeJointMinValue(DOF_XTRANS,param1);
      }
      
      public function set yTranslationMin(param1:Number) : void
      {
         this.setRelativeJointMinValue(DOF_XTRANS,param1);
      }
      
      public function set rotationMin(param1:Number) : void
      {
         this.setRelativeJointMinValue(DOF_ROTATION,param1);
      }
      
      internal function setRelativeJointMaxValue(param1:int, param2:Number) : void
      {
         var _loc4_:* = undefined;
         var _loc5_:Matrix = null;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:* = undefined;
         var _loc10_:Matrix = null;
         var _loc11_:Point = null;
         var _loc12_:Matrix = null;
         var _loc13_:Matrix = null;
         if(param2 < 0)
         {
            param2 = 0;
         }
         var _loc3_:Number = 0;
         if(param1 == DOF_ROTATION)
         {
            param2 *= Math.PI / 180;
            _loc4_ = new Point(1,0);
            _loc5_ = this.getWorldMatrix();
            if(this.m_parent != null)
            {
               _loc10_ = this.m_parent.getWorldMatrix();
               _loc10_.invert();
               _loc5_.concat(_loc10_);
            }
            _loc5_.tx = _loc5_.ty = 0;
            _loc4_ = _loc5_.transformPoint(_loc4_);
            _loc6_ = _loc4_.x / _loc4_.length;
            if(_loc6_ < -1)
            {
               _loc6_ = -1;
            }
            else if(_loc6_ > 1)
            {
               _loc6_ = 1;
            }
            _loc7_ = Math.acos(_loc6_);
            if(_loc4_.y < 0)
            {
               _loc7_ = -_loc7_;
            }
            _loc8_ = _loc7_ + param2;
            _loc9_ = Math.floor(_loc8_ / (2 * Math.PI));
            _loc8_ -= 2 * _loc9_ * Math.PI;
            if(_loc8_ < 0)
            {
               _loc8_ += 2 * Math.PI;
            }
            _loc3_ = _loc8_ * 180 / Math.PI;
         }
         else
         {
            _loc11_ = new Point();
            _loc12_ = this.getWorldMatrix();
            _loc12_.invert();
            if(this.m_parent != null)
            {
               _loc11_ = this.m_parent.m_transformPt.clone();
               _loc13_ = this.m_parent.getWorldMatrix();
               _loc13_.concat(_loc12_);
               _loc12_ = _loc13_;
            }
            _loc11_ = _loc12_.transformPoint(_loc11_);
            if(param1 == DOF_XTRANS)
            {
               _loc3_ = param2 + this.m_transformPt.x - _loc11_.x;
            }
            else
            {
               _loc3_ = param2 + this.m_transformPt.y - _loc11_.y;
            }
         }
         this.setJointMaxValue(param1,_loc3_);
      }
      
      internal function setJointMaxValue(param1:int, param2:Number) : void
      {
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               this.m_xTransMax = param2;
               break;
            case IKJoint.DOF_YTRANS:
               this.m_yTransMax = param2;
               break;
            case IKJoint.DOF_ROTATION:
               this.m_rotMax = param2 * Math.PI / 180;
               break;
            case IKJoint.DOF_ALL:
               this.m_xTransMax = param2;
               this.m_yTransMax = param2;
               this.m_rotMax = param2 * Math.PI / 180;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
      }
      
      public function set xTranslationMax(param1:Number) : void
      {
         this.setRelativeJointMaxValue(DOF_XTRANS,param1);
      }
      
      public function set yTranslationMax(param1:Number) : void
      {
         this.setRelativeJointMaxValue(DOF_YTRANS,param1);
      }
      
      public function set rotationMax(param1:Number) : void
      {
         this.setRelativeJointMaxValue(DOF_ROTATION,param1);
      }
      
      internal function setJointLimits(param1:int, param2:Number, param3:Number) : void
      {
         switch(param1)
         {
            case IKJoint.DOF_XTRANS:
               this.m_xTransMin = param2;
               this.m_xTransMax = param3;
               break;
            case IKJoint.DOF_YTRANS:
               this.m_yTransMin = param2;
               this.m_yTransMax = param3;
               break;
            case IKJoint.DOF_ROTATION:
               this.m_rotMin = param2 * Math.PI / 180;
               this.m_rotMax = param3 * Math.PI / 180;
               break;
            case IKJoint.DOF_ALL:
               this.m_xTransMin = param2;
               this.m_xTransMax = param3;
               this.m_yTransMin = param2;
               this.m_yTransMax = param3;
               this.m_rotMin = param2 * Math.PI / 180;
               this.m_rotMax = param3 * Math.PI / 180;
               break;
            default:
               IKUtils.ASSERT(false,"Unrecognized DOF: " + param1);
         }
      }
      
      internal function getJointPos(param1:int) : Number
      {
         var _loc3_:Point = null;
         var _loc4_:Point = null;
         var _loc5_:Point = null;
         var _loc2_:Number = 0;
         switch(param1)
         {
            case IKJoint.DOF_ROTATION:
               _loc3_ = this.m_localMat.transformPoint(new Point(1,0));
               _loc3_.x -= this.m_localMat.tx;
               _loc3_.y -= this.m_localMat.ty;
               _loc2_ = IKUtils.vectorAngle(_loc3_,new Point(1,0)) * 180 / Math.PI;
               if(_loc3_.y < 0)
               {
                  _loc2_ = -_loc2_;
               }
               break;
            case IKJoint.DOF_XTRANS:
               _loc4_ = new Point(0,0);
               _loc2_ = this.m_localMat.transformPoint(_loc4_).x;
               break;
            case IKJoint.DOF_YTRANS:
               _loc5_ = new Point(0,0);
               _loc2_ = this.m_localMat.transformPoint(_loc5_).y;
         }
         return _loc2_;
      }
      
      public function get xTranslation() : Number
      {
         return this.getJointPos(DOF_XTRANS);
      }
      
      public function get yTranslation() : Number
      {
         return this.getJointPos(DOF_YTRANS);
      }
      
      public function get rotation() : Number
      {
         return this.getJointPos(DOF_ROTATION);
      }
      
      public function getJointValue(param1:int) : Number
      {
         return this.getJointPos(param1);
      }
      
      public function get springStrength() : Number
      {
         return this.m_strength;
      }
      
      public function set springStrength(param1:Number) : *
      {
         this.m_strength = param1;
      }
      
      internal function getStrength() : Number
      {
         return this.m_strength;
      }
      
      public function getPhysObj() : PhysObj
      {
         return this.m_physObj;
      }
      
      public function setPhysObj(param1:PhysObj) : *
      {
         this.m_physObj = param1;
      }
      
      public function get springPosition() : *
      {
         return this.m_springAngle;
      }
      
      public function set springPosition(param1:Number) : *
      {
         this.m_springAngle = param1;
      }
      
      public function hasSpringAngle() : Boolean
      {
         return this.m_hasSpringAngle;
      }
      
      public function clearSpringAngle() : void
      {
         this.m_hasSpringAngle = false;
      }
      
      public function getSpringAngle() : Number
      {
         return this.m_springAngle;
      }
      
      public function setSpringAngle(param1:Number) : void
      {
         this.m_springAngle = param1;
         this.m_hasSpringAngle = true;
      }
      
      public function hasSpringPoint() : Boolean
      {
         return this.m_hasSpringPt;
      }
      
      public function clearSpringPoint() : void
      {
         this.m_hasSpringPt = false;
      }
      
      public function getSpringPt() : Point
      {
         return this.m_springPt.clone();
      }
      
      public function setSpringPt(param1:Point) : void
      {
         this.m_springPt = param1.clone();
         this.m_hasSpringPt = true;
      }
      
      public function get springDamping() : Number
      {
         return this.m_damping;
      }
      
      public function set springDamping(param1:Number) : *
      {
         this.m_damping = param1;
      }
      
      internal function getDamping() : Number
      {
         return this.m_damping;
      }
      
      public function hasPhysics(param1:Boolean = true) : Boolean
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:IKJoint = null;
         if(IKUtils.FPSign(this.m_strength) > 0)
         {
            return true;
         }
         if(param1)
         {
            _loc2_ = this.childCount();
            _loc3_ = 0;
            while(_loc3_ < _loc2_)
            {
               _loc4_ = this.getChildAt(_loc3_);
               if(_loc4_.hasPhysics())
               {
                  return true;
               }
               _loc3_++;
            }
         }
         return false;
      }
      
      internal function rotate(param1:Number) : void
      {
         var _loc2_:Number = NaN;
         var _loc3_:* = undefined;
         var _loc4_:* = undefined;
         var _loc5_:Point = null;
         var _loc6_:Matrix = null;
         var _loc7_:Matrix = null;
         var _loc8_:Matrix = null;
         var _loc9_:Boolean = false;
         var _loc10_:Point = null;
         var _loc11_:Point = null;
         var _loc12_:Point = null;
         var _loc13_:Number = NaN;
         var _loc14_:Number = NaN;
         var _loc15_:Number = NaN;
         var _loc16_:Number = NaN;
         if(this.m_rotEnabled)
         {
            _loc2_ = this.getJointPos(DOF_ROTATION) * Math.PI / 180;
            _loc3_ = _loc2_ + param1;
            if(this.isConstrained(DOF_ROTATION))
            {
               _loc9_ = IKUtils.angleContained(this.m_rotMin,this.m_rotMax,_loc3_);
               if(!_loc9_)
               {
                  _loc10_ = new Point(Math.cos(this.m_rotMin),Math.sin(this.m_rotMin));
                  _loc11_ = new Point(Math.cos(this.m_rotMax),Math.sin(this.m_rotMax));
                  _loc12_ = new Point(Math.cos(_loc2_),Math.sin(_loc2_));
                  _loc13_ = Math.abs(IKUtils.vectorAngle(_loc12_,_loc10_));
                  _loc14_ = Math.abs(IKUtils.vectorAngle(_loc12_,_loc11_));
                  if(_loc13_ < _loc14_)
                  {
                     _loc15_ = IKUtils.crossProduct(_loc12_,_loc10_);
                     param1 = _loc15_ > 0 ? _loc13_ : -_loc13_;
                  }
                  else
                  {
                     _loc16_ = IKUtils.crossProduct(_loc12_,_loc11_);
                     param1 = _loc16_ > 0 ? _loc14_ : -_loc14_;
                  }
               }
            }
            _loc4_ = _loc2_ + param1;
            _loc5_ = this.m_localMat.transformPoint(this.m_transformPt);
            _loc6_ = new Matrix();
            _loc6_.translate(-_loc5_.x,-_loc5_.y);
            _loc7_ = new Matrix();
            _loc7_.rotate(param1);
            _loc8_ = new Matrix();
            _loc8_.translate(_loc5_.x,_loc5_.y);
            _loc6_.concat(_loc7_);
            _loc6_.concat(_loc8_);
            this.m_localMat.concat(_loc6_);
         }
      }
      
      internal function translate(param1:Number, param2:Number) : void
      {
         var _loc6_:Point = null;
         var _loc7_:Matrix = null;
         var _loc8_:Number = NaN;
         var _loc9_:Number = NaN;
         var _loc10_:Point = null;
         var _loc11_:Matrix = null;
         var _loc12_:Number = NaN;
         var _loc13_:Number = NaN;
         var _loc3_:Matrix = new Matrix();
         _loc3_.identity();
         var _loc4_:Point = this.m_localMat.transformPoint(this.m_transformPt);
         if(this.m_xTransEnabled)
         {
            if(!this.m_yTransEnabled)
            {
               param2 = 0;
            }
            if(this.isConstrained(DOF_XTRANS))
            {
               _loc6_ = new Point();
               if(this.m_parent != null)
               {
                  _loc6_ = this.m_parent.m_transformPt.clone();
               }
               _loc7_ = this.m_localMat.clone();
               _loc7_.invert();
               _loc6_ = _loc7_.transformPoint(_loc6_);
               _loc8_ = _loc6_.x + this.m_xTransMin;
               _loc9_ = _loc6_.x + this.m_xTransMax;
               if(this.m_transformPt.x + param1 < _loc8_)
               {
                  param1 = _loc8_ - this.m_transformPt.x;
               }
               else if(this.m_transformPt.x + param1 > _loc9_)
               {
                  param1 = _loc9_ - this.m_transformPt.x;
               }
            }
         }
         if(this.m_yTransEnabled)
         {
            if(!this.m_xTransEnabled)
            {
               param1 = 0;
            }
            if(this.isConstrained(DOF_YTRANS))
            {
               _loc10_ = new Point();
               if(this.m_parent != null)
               {
                  _loc10_ = this.m_parent.m_transformPt.clone();
               }
               _loc11_ = this.m_localMat.clone();
               _loc11_.invert();
               _loc10_ = _loc11_.transformPoint(_loc10_);
               _loc12_ = _loc10_.y + this.m_yTransMin;
               _loc13_ = _loc10_.y + this.m_yTransMax;
               if(this.m_transformPt.y + param2 < _loc12_)
               {
                  param2 = _loc12_ - this.m_transformPt.y;
               }
               else if(this.m_transformPt.y + param2 > _loc13_)
               {
                  param2 = _loc13_ - this.m_transformPt.y;
               }
            }
         }
         var _loc5_:Matrix = new Matrix();
         _loc5_.translate(param1,param2);
         _loc5_.concat(this.m_localMat);
         this.m_localMat = _loc5_.clone();
      }
      
      internal function getWorldMatrix() : Matrix
      {
         this.throwAssert("getWorldMatrix");
         return null;
      }
      
      internal function setWorldMatrix(param1:Matrix) : void
      {
         this.throwAssert("setWorldMatrix");
      }
      
      internal function getPos() : Point
      {
         this.throwAssert("getPos");
         return null;
      }
      
      public function get position() : Point
      {
         return this.getPos();
      }
      
      internal function setPos(param1:Number, param2:Number) : void
      {
         this.throwAssert("setPos");
      }
      
      internal function findJointForInstance(param1:Object, param2:Point = null) : IKJoint
      {
         this.throwAssert("findJointForInstance");
         return null;
      }
      
      public function getInstance() : DisplayObject
      {
         this.throwAssert("getInstance");
         return null;
      }
      
      internal function setInstance(param1:DisplayObject) : void
      {
         this.throwAssert("setInstance");
      }
      
      internal function draw(param1:Graphics) : void
      {
         this.throwAssert("draw");
      }
      
      internal function getID() : int
      {
         this.throwAssert("getID");
         return -1;
      }
      
      private function throwAssert(param1:String) : *
      {
         IKUtils.ASSERT(false,"IKJoint::" + param1 + " must be overridden by sub class");
      }
   }
}

