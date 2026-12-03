package fl.ik
{
   import fl.ik.physics.*;
   import fl.ik.physics.pff.*;
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.net.*;
   
   public class IKMover extends EventDispatcher
   {
      
      private var m_endEffector:IKJoint = null;
      
      private var m_usePhantom:Boolean = false;
      
      private var m_endPt:Point = null;
      
      private var m_stepCount:int = 0;
      
      private var m_limitIterations:Boolean = false;
      
      private var m_limitTime:Boolean = false;
      
      private var m_limitDistance:Boolean = false;
      
      private var m_maxIterations:int = 0;
      
      private var m_maxMilliSecs:int = 0;
      
      private var m_maxDistance:Number = 0;
      
      private var m_physicsManager:PhysicsManager = null;
      
      private var m_rootObj:PhysObj = null;
      
      private var m_isShapePhysics:Boolean = false;
      
      public function IKMover(param1:IKJoint, param2:Point)
      {
         var _loc5_:Point = null;
         var _loc6_:Point = null;
         var _loc7_:Point = null;
         var _loc8_:Point = null;
         var _loc9_:Number = NaN;
         var _loc10_:Number = NaN;
         var _loc11_:IKSubTree = null;
         var _loc12_:String = null;
         var _loc13_:Point = null;
         var _loc14_:Point = null;
         var _loc15_:Point = null;
         super();
         this.m_usePhantom = false;
         this.m_endEffector = param1;
         if(param1 == null)
         {
            return;
         }
         var _loc3_:IKJoint = param1.getParent();
         if(_loc3_ != null)
         {
            _loc5_ = param2;
            _loc6_ = _loc3_.getPos();
            _loc7_ = param1.getPos();
            _loc8_ = new Point();
            _loc9_ = IKUtils.nearPointOnLine(_loc5_,_loc6_,_loc7_,_loc8_);
            _loc10_ = Point.distance(_loc8_,_loc5_);
            if(_loc9_ < 0)
            {
               _loc10_ = Point.distance(_loc5_,_loc6_);
            }
            else if(_loc9_ > 1)
            {
               _loc10_ = Point.distance(_loc5_,_loc7_);
            }
            _loc11_ = param1.getSubTree();
            _loc12_ = _loc11_ == null ? "" : _loc11_.getType();
            if(_loc10_ < 4 && (_loc11_ != null && _loc12_ == "shape"))
            {
               this.m_usePhantom = false;
               this.m_endPt = _loc8_.clone();
               this.m_endPt = _loc3_.worldToObj(this.m_endPt);
            }
            else
            {
               this.m_usePhantom = true;
               _loc13_ = param1.worldToObj(_loc5_);
               this.m_endPt = _loc13_.clone();
            }
         }
         else
         {
            this.m_usePhantom = true;
            _loc14_ = param2;
            _loc15_ = param1.worldToObj(_loc14_);
            this.m_endPt = _loc15_.clone();
         }
         var _loc4_:IKSubTree = param1.getSubTree();
         if(_loc4_ != null && _loc4_.getSpringsEnabled())
         {
            if(param1.hasPhysics())
            {
               if(param1 is IKSymbolNode)
               {
                  this.buildSymbolPhysics(IKSymbolNode(param1));
               }
               else
               {
                  this.buildShapePhysics(IKShapeNode(param1));
               }
            }
         }
      }
      
      private static function addPhysObjToWorldFromIKNode(param1:World, param2:IKSymbolNode, param3:int = 0) : PhysObj
      {
         return param1.addPhysObjFromIKNode(param2.getInstance(),param2.getTransformationPoint(),param2.springStrength,param2.springDamping,param3);
      }
      
      public function getPhysicsManager() : PhysicsManager
      {
         return this.m_physicsManager;
      }
      
      public function getPhysicsRoot() : PhysObj
      {
         return this.m_rootObj;
      }
      
      public function buildShapePhysics(param1:IKShapeNode) : void
      {
         this.m_isShapePhysics = true;
         this.m_physicsManager = new PhysicsManager(param1.getInstance().parent);
         var _loc2_:World = this.m_physicsManager.createWorld();
         _loc2_.setGravity(new Point(0,0));
         var _loc3_:PhysObj = this.hBuildShapePhysics(param1);
         if(_loc3_ != null)
         {
            _loc3_.setNonMoving(true);
            _loc3_.setPoseStrength(0);
            this.m_rootObj = _loc3_;
            _loc3_.saveParentRelativePosition(true);
         }
      }
      
      private function hBuildShapePhysics(param1:IKShapeNode) : PhysObj
      {
         var _loc4_:World = null;
         var _loc5_:Matrix = null;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:Number = NaN;
         var _loc10_:Number = NaN;
         var _loc11_:Number = NaN;
         var _loc12_:Number = NaN;
         var _loc13_:Number = NaN;
         var _loc14_:Number = NaN;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:IKShapeNode = null;
         var _loc18_:PhysObj = null;
         var _loc19_:Matrix = null;
         var _loc20_:Point = null;
         var _loc21_:Matrix = null;
         var _loc22_:Point = null;
         var _loc23_:int = 0;
         var _loc24_:Joint = null;
         var _loc25_:Number = NaN;
         var _loc26_:* = undefined;
         var _loc27_:Number = NaN;
         var _loc28_:Number = NaN;
         var _loc29_:Number = NaN;
         var _loc30_:Number = NaN;
         var _loc2_:PhysObj = null;
         var _loc3_:PhysicsManager = this.getPhysicsManager();
         if(_loc3_ != null)
         {
            _loc4_ = _loc3_.getWorld();
            _loc5_ = param1.getWorldMatrix();
            _loc6_ = _loc5_.a;
            if(_loc6_ > 1)
            {
               _loc6_ = 1;
            }
            else if(_loc6_ < -1)
            {
               _loc6_ = -1;
            }
            _loc7_ = Math.acos(_loc6_);
            if(_loc5_.b < 0)
            {
               _loc7_ = -_loc7_;
            }
            _loc2_ = _loc4_.addPhysObjFromScratch(50,50,param1.getPos(),_loc7_);
            param1.setPhysObj(_loc2_);
            _loc8_ = param1.getStrength();
            _loc9_ = 0.01 * 1 * _loc8_;
            _loc10_ = 0.01 * 4 * param1.getDamping();
            _loc11_ = _loc9_ * 10000;
            _loc12_ = 1;
            _loc13_ = 1;
            _loc14_ = _loc10_ * 1;
            if(PffUtils.FPSign(_loc9_) == 0)
            {
               _loc12_ = 0;
            }
            _loc2_.setPoseStrength(_loc11_);
            _loc2_.setDynamicBlend(_loc12_);
            _loc2_.setDensity(_loc13_);
            _loc2_.setBodyDamping(_loc14_);
            _loc15_ = param1.childCount();
            _loc16_ = 0;
            while(_loc16_ < _loc15_)
            {
               _loc17_ = IKShapeNode(param1.getChildAt(_loc16_));
               _loc18_ = this.hBuildShapePhysics(_loc17_);
               _loc2_.addChild(_loc18_);
               _loc18_.setParent(_loc2_);
               _loc19_ = _loc2_.getMatrix();
               _loc20_ = new Point(_loc19_.tx,_loc19_.ty);
               _loc21_ = _loc18_.getMatrix();
               _loc21_.invert();
               _loc22_ = _loc21_.transformPoint(_loc20_);
               _loc23_ = 0;
               _loc24_ = _loc4_.addJoint(_loc23_,_loc18_,_loc22_,_loc2_,new Point(0,0));
               _loc24_.enableSpring(true);
               _loc25_ = _loc17_.getStrength();
               _loc26_ = _loc18_.getMass();
               _loc24_.setSpringStrength(_loc25_ * _loc26_);
               _loc18_.setBodyDamping(0.01 * _loc17_.getDamping());
               _loc27_ = _loc2_.getOrientation();
               _loc28_ = _loc18_.getOrientation();
               _loc29_ = -PffUtils.getShortestSignedAngle(_loc28_,_loc27_);
               _loc24_.setSpringDefaultValue(_loc29_);
               _loc30_ = _loc29_ * 180 / Math.PI;
               IKUtils.print("spring angle: " + _loc30_);
               _loc16_++;
            }
         }
         return _loc2_;
      }
      
      public function buildSymbolPhysics(param1:IKSymbolNode) : void
      {
         this.m_isShapePhysics = false;
         this.m_physicsManager = new PhysicsManager(param1.getInstance().parent);
         var _loc2_:World = this.m_physicsManager.createWorld();
         _loc2_.setGravity(new Point(0,0));
         var _loc3_:PhysObj = addPhysObjToWorldFromIKNode(_loc2_,param1);
         _loc3_.offset(_loc3_.getTransformationPoint());
         this.hBuildSymbolPhysics(param1,_loc3_);
         if(_loc3_ != null)
         {
            _loc3_.setNonMoving(true);
            _loc3_.setPoseStrength(0);
            _loc3_.saveParentRelativePosition(true);
            this.m_rootObj = _loc3_;
            this.hMakeTopNonMoving(_loc3_);
            this.removeNonPhysicsMass(_loc3_);
            this.normalizeMasses(_loc3_);
         }
      }
      
      private function hBuildSymbolPhysics(param1:IKSymbolNode, param2:PhysObj) : void
      {
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:IKSymbolNode = null;
         var _loc9_:World = null;
         var _loc10_:Number = NaN;
         var _loc11_:PhysObj = null;
         var _loc12_:Point = null;
         var _loc13_:Point = null;
         var _loc14_:Matrix = null;
         var _loc15_:Matrix = null;
         var _loc16_:Point = null;
         var _loc17_:PhysObj = null;
         var _loc18_:Number = NaN;
         var _loc19_:Point = null;
         var _loc20_:Point = null;
         var _loc21_:Point = null;
         var _loc22_:Point = null;
         var _loc23_:int = 0;
         var _loc24_:Boolean = false;
         var _loc25_:Number = NaN;
         var _loc26_:Number = NaN;
         var _loc27_:Number = NaN;
         var _loc28_:Number = NaN;
         var _loc29_:Joint = null;
         var _loc30_:Number = NaN;
         var _loc31_:PhysObj = null;
         var _loc32_:Number = NaN;
         var _loc33_:Number = NaN;
         var _loc34_:Number = NaN;
         var _loc35_:Number = NaN;
         var _loc36_:Number = NaN;
         var _loc37_:Point = null;
         var _loc38_:Point = null;
         var _loc39_:Point = null;
         var _loc40_:Joint = null;
         var _loc41_:Point = null;
         var _loc3_:PhysObj = null;
         var _loc4_:PhysicsManager = this.getPhysicsManager();
         if(_loc4_ == null)
         {
            return;
         }
         var _loc5_:DisplayObject = param1.getInstance();
         if(_loc5_ != null)
         {
            _loc6_ = param1.childCount();
            _loc7_ = 0;
            while(_loc7_ < _loc6_)
            {
               _loc8_ = IKSymbolNode(param1.getChildAt(_loc7_));
               _loc9_ = _loc4_.getWorld();
               _loc3_ = addPhysObjToWorldFromIKNode(_loc9_,_loc8_);
               _loc3_.offset(_loc3_.getTransformationPoint());
               param2.addChild(_loc3_);
               _loc3_.setParent(param2);
               _loc10_ = _loc3_.getOrientation();
               _loc3_.setPositionFromParentRelative();
               _loc3_.setDisplayObject(null);
               _loc11_ = param2.getDisplayPhysObj();
               if(_loc6_ == 1)
               {
                  this.reparentDowntree(_loc3_);
               }
               _loc12_ = new Point(0,0);
               _loc13_ = param2.getTransformationPoint();
               _loc14_ = null;
               _loc15_ = null;
               _loc16_ = null;
               _loc17_ = param2.getParent();
               _loc18_ = 0;
               _loc19_ = null;
               _loc20_ = null;
               _loc21_ = null;
               _loc22_ = null;
               _loc23_ = 0;
               _loc24_ = false;
               _loc25_ = 0;
               _loc26_ = 0;
               _loc27_ = 0;
               _loc28_ = 0;
               if(param1.rotationEnabled)
               {
                  _loc14_ = param2.getMatrix();
                  _loc15_ = _loc3_.getInvMatrix();
                  _loc12_ = _loc14_.transformPoint(_loc13_);
                  _loc12_ = _loc15_.transformPoint(_loc12_);
                  _loc32_ = param2.getOrientation();
                  _loc33_ = 0;
                  _loc34_ = 0;
                  if(_loc11_ != null)
                  {
                     _loc33_ = _loc11_.getOrientation();
                     _loc34_ = -PffUtils.getShortestSignedAngle(_loc33_,_loc32_);
                  }
                  if(_loc8_.hasSpringAngle())
                  {
                     _loc28_ = _loc8_.getSpringAngle();
                     _loc28_ = _loc28_ + _loc34_;
                  }
                  else
                  {
                     _loc35_ = _loc3_.getOrientation();
                     _loc28_ = -PffUtils.getShortestSignedAngle(_loc35_,_loc33_);
                     _loc8_.setSpringAngle(_loc28_);
                     _loc28_ += _loc34_;
                  }
                  _loc24_ = param1.rotationConstrained;
                  if(_loc24_)
                  {
                     _loc25_ = param1.rotationMin;
                     _loc26_ = param1.rotationMax;
                     _loc27_ = PffUtils.getShortestSignedAngle(_loc25_,_loc26_);
                  }
               }
               else if(param1.xTranslationEnabled)
               {
                  _loc23_ = 1;
                  _loc14_ = param2.getInvMatrix();
                  _loc15_ = _loc3_.getMatrix();
                  _loc13_ = _loc15_.transformPoint(_loc12_);
                  _loc13_ = _loc14_.transformPoint(_loc13_);
                  if(_loc8_.hasSpringAngle())
                  {
                     _loc13_.x = _loc8_.getSpringAngle();
                  }
                  else
                  {
                     _loc8_.setSpringAngle(_loc13_.x);
                  }
                  _loc24_ = param1.xTranslationConstrained;
                  if(_loc24_)
                  {
                     _loc25_ = param1.xTranslationMin;
                     _loc26_ = param1.xTranslationMax;
                     _loc27_ = _loc26_ - _loc25_;
                     _loc18_ = param2.getOrientation();
                     _loc16_ = new Point(Math.cos(_loc18_),Math.sin(_loc18_));
                     _loc21_ = param2.objToParent(param2.getTransformationPoint());
                     if(_loc17_ != null)
                     {
                        _loc21_ = _loc17_.objToWorld(_loc17_.getTransformationPoint());
                     }
                     _loc20_ = new Point(_loc25_ * _loc16_.x,_loc25_ * _loc16_.y);
                     _loc19_ = _loc3_.objToWorld(_loc3_.getTransformationPoint());
                     _loc22_ = new Point();
                     PffUtils.nearPointOnLine(_loc20_,_loc21_,_loc21_.add(_loc16_),_loc22_);
                     _loc25_ = -Point.distance(_loc22_,_loc21_);
                  }
               }
               else if(param1.yTranslationEnabled)
               {
                  _loc23_ = 1;
                  _loc14_ = param2.getInvMatrix();
                  _loc15_ = _loc3_.getMatrix();
                  _loc13_ = _loc15_.transformPoint(_loc12_);
                  _loc13_ = _loc14_.transformPoint(_loc13_);
                  if(_loc8_.hasSpringAngle())
                  {
                     _loc13_.y = _loc8_.getSpringAngle();
                  }
                  else
                  {
                     _loc8_.setSpringAngle(_loc13_.y);
                  }
                  _loc24_ = param1.yTranslationConstrained;
                  if(_loc24_)
                  {
                     _loc25_ = param1.yTranslationMin;
                     _loc26_ = param1.yTranslationMax;
                     _loc27_ = _loc26_ - _loc25_;
                     _loc18_ = param2.getOrientation() + 0.5 * Math.PI;
                     _loc16_ = new Point(Math.cos(_loc18_),Math.sin(_loc18_));
                     _loc21_ = param2.objToParent(param2.getTransformationPoint());
                     if(_loc17_ != null)
                     {
                        _loc21_ = _loc17_.objToWorld(_loc17_.getTransformationPoint());
                     }
                     _loc20_ = new Point(_loc25_ * _loc16_.x,_loc25_ * _loc16_.y);
                     _loc19_ = _loc3_.objToWorld(_loc3_.getTransformationPoint());
                     _loc22_ = new Point();
                     PffUtils.nearPointOnLine(_loc20_,_loc21_,_loc21_.add(_loc16_),_loc22_);
                     _loc25_ = -Point.distance(_loc22_,_loc21_);
                  }
               }
               else
               {
                  _loc14_ = param2.getMatrix();
                  _loc15_ = _loc3_.getInvMatrix();
                  _loc12_ = _loc14_.transformPoint(_loc13_);
                  _loc12_ = _loc15_.transformPoint(_loc12_);
                  _loc3_.setDynamicBlend(0);
               }
               _loc29_ = _loc9_.addJoint(_loc23_,_loc3_,_loc12_,param2,_loc13_);
               _loc3_.setParentJoint(_loc29_);
               if(param1.yTranslationEnabled && !param1.rotationEnabled && !param1.xTranslationEnabled)
               {
                  _loc29_.setAxis("y");
               }
               if((param1.xTranslationEnabled || param1.yTranslationEnabled) && !param1.rotationEnabled)
               {
                  _loc36_ = param2.getOrientation();
                  if(param1.yTranslationEnabled)
                  {
                     _loc36_ += Math.PI / 2;
                  }
                  _loc37_ = new Point(200 * Math.cos(_loc36_),200 * Math.sin(_loc36_));
                  _loc38_ = _loc3_.worldToObj(_loc3_.objToWorld(_loc12_).add(_loc37_));
                  _loc39_ = param2.worldToObj(param2.objToWorld(_loc13_).add(_loc37_));
                  _loc40_ = _loc9_.addJoint(_loc23_,_loc3_,_loc38_,param2,_loc39_);
                  _loc40_.enableSpring(true);
                  _loc40_.setSpringStrength(_loc3_.getPoseStrength());
                  _loc40_.setSpringDefaultValue(_loc28_);
                  if(param1.yTranslationEnabled)
                  {
                     _loc40_.setAxis("y");
                  }
               }
               _loc29_.enableSpring(true);
               _loc30_ = _loc3_.getPoseStrength();
               _loc29_.setSpringStrength(_loc30_);
               _loc29_.setSpringDefaultValue(_loc28_);
               _loc24_ = false;
               _loc29_.enableLimits(_loc24_);
               if(_loc24_)
               {
                  _loc29_.setLimits(_loc25_,_loc27_);
               }
               _loc31_ = addPhysObjToWorldFromIKNode(_loc9_,_loc8_);
               _loc3_.addChild(_loc31_);
               _loc31_.setParent(_loc3_);
               if(_loc3_.childCount() > 0)
               {
                  _loc31_.setDynamicBlend(0);
                  _loc31_.setNonMoving(true);
               }
               else
               {
                  _loc41_ = _loc31_.getTransformationPoint();
                  _loc9_.addJoint(_loc23_,_loc31_,_loc41_,param2,new Point(0,0));
               }
               this.hBuildSymbolPhysics(_loc8_,_loc3_);
               _loc7_++;
            }
         }
      }
      
      private function reparentDowntree(param1:PhysObj) : void
      {
         var _loc7_:PhysObj = null;
         var _loc2_:Point = param1.getPosition();
         var _loc3_:PhysObj = param1.getParent();
         if(_loc3_ == null)
         {
            return;
         }
         var _loc4_:Point = _loc3_.getPosition();
         var _loc5_:int = _loc3_.childCount();
         if(_loc5_ != 2)
         {
            return;
         }
         var _loc6_:int = 0;
         while(_loc6_ < _loc5_)
         {
            _loc7_ = _loc3_.getChildAt(_loc6_);
            if(_loc7_ != param1)
            {
               _loc3_.removeChild(_loc7_);
               param1.addChild(_loc7_);
               _loc7_.setParent(_loc3_);
               break;
            }
            _loc6_++;
         }
      }
      
      public function applyPhysics() : void
      {
         var _loc2_:World = null;
         var _loc3_:Matrix = null;
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:Point = null;
         var _loc1_:PhysicsManager = this.getPhysicsManager();
         if(_loc1_ != null)
         {
            if(this.m_isShapePhysics)
            {
               if(this.m_endEffector != null)
               {
                  _loc3_ = this.m_endEffector.getWorldMatrix();
                  _loc4_ = _loc3_.a;
                  if(_loc4_ > 1)
                  {
                     _loc4_ = 1;
                  }
                  else if(_loc4_ < -1)
                  {
                     _loc4_ = -1;
                  }
                  _loc5_ = Math.acos(_loc4_);
                  if(_loc3_.b < 0)
                  {
                     _loc5_ = -_loc5_;
                  }
                  _loc6_ = new Point(_loc3_.tx,_loc3_.ty);
                  this.m_rootObj.setPosition(_loc6_);
                  this.m_rootObj.setOrientation(_loc5_);
               }
            }
            else
            {
               this.m_rootObj.updateFromElement();
               this.m_rootObj.saveParentRelativePosition(false);
            }
            _loc2_ = _loc1_.getWorld();
            _loc2_.step();
            this.m_rootObj.applyDynamicBlend();
            if(this.m_isShapePhysics)
            {
               this.updateShapeTreeFromPhysics(IKShapeNode(this.m_endEffector));
            }
            else
            {
               _loc2_.updateAllObjects(true);
            }
         }
      }
      
      private function updateShapeTreeFromPhysics(param1:IKShapeNode) : void
      {
         var _loc3_:Point = null;
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc7_:Matrix = null;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:IKShapeNode = null;
         var _loc2_:PhysObj = param1.getPhysObj();
         if(_loc2_ != null)
         {
            _loc3_ = _loc2_.getBlendPosition();
            _loc4_ = _loc2_.getBlendOrientation();
            _loc5_ = Math.cos(_loc4_);
            _loc6_ = Math.sin(_loc4_);
            _loc7_ = new Matrix();
            _loc7_.a = _loc5_;
            _loc7_.b = _loc6_;
            _loc7_.c = -_loc6_;
            _loc7_.d = _loc5_;
            _loc7_.tx = _loc3_.x;
            _loc7_.ty = _loc3_.y;
            param1.setWorldMatrix(_loc7_);
            _loc8_ = param1.childCount();
            _loc9_ = 0;
            while(_loc9_ < _loc8_)
            {
               _loc10_ = IKShapeNode(param1.getChildAt(_loc9_));
               this.updateShapeTreeFromPhysics(_loc10_);
               _loc9_++;
            }
         }
      }
      
      public function get limitByTime() : Boolean
      {
         return this.m_limitTime;
      }
      
      public function set limitByTime(param1:Boolean) : void
      {
         this.m_limitTime = param1;
      }
      
      public function get timeLimit() : int
      {
         return this.m_maxMilliSecs;
      }
      
      public function set timeLimit(param1:int) : void
      {
         this.m_maxMilliSecs = param1;
      }
      
      public function get limitByIteration() : Boolean
      {
         return this.m_limitIterations;
      }
      
      public function set limitByIteration(param1:Boolean) : *
      {
         this.m_limitIterations = param1;
      }
      
      public function get iterationLimit() : int
      {
         return this.m_maxIterations;
      }
      
      public function set iterationLimit(param1:int) : *
      {
         this.m_maxIterations = param1;
      }
      
      public function get limitByDistance() : Boolean
      {
         return this.m_limitDistance;
      }
      
      public function set limitByDistance(param1:Boolean) : *
      {
         this.m_limitDistance = param1;
      }
      
      public function get distanceLimit() : Number
      {
         return this.m_maxDistance;
      }
      
      public function set distanceLimit(param1:Number) : *
      {
         this.m_maxDistance = param1;
      }
      
      public function get stepCount() : int
      {
         return this.m_stepCount;
      }
      
      public function moveTo(param1:Point) : *
      {
         var _loc10_:IKEvent = null;
         var _loc11_:Date = null;
         var _loc12_:Date = null;
         var _loc13_:int = 0;
         var _loc14_:Point = null;
         var _loc15_:Point = null;
         var _loc2_:Point = param1;
         var _loc3_:Boolean = false;
         this.m_stepCount = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:Number = 0;
         if(this.m_endEffector == null)
         {
            return;
         }
         var _loc7_:Point = this.m_endEffector.getPos();
         if(!this.m_limitTime && !this.m_limitIterations && !this.m_limitDistance)
         {
            this.m_stepCount = 1;
            this.moveSingleStep(_loc2_);
            _loc10_ = new IKEvent(IKEvent.SINGLE_STEP);
            _loc10_.setJoint(this.m_endEffector);
            dispatchEvent(_loc10_);
            return;
         }
         if(this.m_limitTime)
         {
            _loc11_ = new Date();
            _loc4_ = _loc11_.time;
         }
         var _loc8_:String = "";
         while(!_loc3_)
         {
            this.moveSingleStep(_loc2_);
            if(this.m_limitTime)
            {
               _loc12_ = new Date();
               _loc13_ = _loc12_.time;
               _loc5_ = _loc13_ - _loc4_;
               if(_loc5_ >= this.m_maxMilliSecs)
               {
                  _loc3_ = true;
                  _loc8_ = IKEvent.TIME_LIMIT;
               }
            }
            ++this.m_stepCount;
            if(this.m_limitIterations)
            {
               if(this.m_stepCount >= this.m_maxIterations)
               {
                  _loc3_ = true;
                  _loc8_ = IKEvent.ITERATION_LIMIT;
               }
            }
            if(!_loc3_)
            {
               _loc14_ = this.m_endEffector.getPos();
               _loc15_ = _loc14_.subtract(_loc7_);
               _loc6_ = _loc15_.length;
               if(this.m_limitDistance && _loc6_ <= this.m_maxDistance)
               {
                  _loc8_ = IKEvent.DISTANCE_LIMIT;
                  _loc3_ = true;
               }
               if(IKUtils.FPSign(_loc6_) == 0)
               {
                  _loc3_ = true;
                  _loc8_ = IKEvent.DISTANCE_LIMIT;
               }
               _loc7_ = _loc14_.clone();
            }
         }
         var _loc9_:IKEvent = new IKEvent(_loc8_);
         _loc9_.setTime(_loc5_);
         _loc9_.setDistance(_loc6_);
         _loc9_.setIterationCount(this.m_stepCount);
         _loc9_.setJoint(this.m_endEffector);
         dispatchEvent(_loc9_);
      }
      
      internal function moveSingleStep(param1:Point) : *
      {
         var _loc10_:Point = null;
         var _loc11_:IKJoint = null;
         var _loc12_:Boolean = false;
         var _loc13_:Boolean = false;
         var _loc14_:Boolean = false;
         var _loc15_:Matrix = null;
         var _loc16_:Matrix = null;
         var _loc17_:Matrix = null;
         var _loc18_:Matrix = null;
         var _loc19_:Matrix = null;
         var _loc2_:IKJoint = this.m_endEffector;
         if(_loc2_ == null)
         {
            return;
         }
         var _loc3_:* = 0;
         var _loc4_:IKJoint = _loc2_;
         var _loc5_:IKJoint = _loc2_.getParent();
         var _loc6_:Point = this.m_endPt.clone();
         var _loc7_:* = _loc2_.getDOF();
         if(this.m_usePhantom)
         {
            _loc10_ = _loc2_.objToWorld(_loc6_);
            _loc6_ = _loc10_.clone();
            _loc11_ = _loc2_;
            if(_loc7_ != IKJoint.DOF_ROTATION)
            {
               if(_loc11_.getParent() == null)
               {
                  _loc11_ = null;
                  if(_loc2_.childCount() > 0)
                  {
                     _loc11_ = _loc2_.getChildAt(0);
                  }
               }
            }
            if(_loc11_ != null)
            {
               if(_loc7_ == IKJoint.DOF_ROTATION)
               {
                  _loc6_ = this.rotateEndEffector(_loc11_,_loc6_,param1);
               }
               else if((_loc7_ & IKJoint.DOF_XTRANS) != 0 || (_loc7_ & IKJoint.DOF_YTRANS) != 0)
               {
                  _loc6_ = this.translateLink(_loc11_,_loc6_,param1,_loc3_++);
               }
            }
         }
         else if(_loc5_ != null)
         {
            _loc6_ = _loc5_.objToWorld(_loc6_);
         }
         while(_loc5_ != null)
         {
            _loc12_ = _loc5_.childCount() > 1;
            _loc13_ = false;
            _loc14_ = false;
            _loc15_ = null;
            if(_loc12_)
            {
               _loc13_ = _loc5_.isConstrained(IKJoint.DOF_ROTATION);
               _loc15_ = _loc5_.getLocalMatrix().clone();
            }
            _loc7_ = _loc5_.getDOF();
            if(_loc7_ == IKJoint.DOF_ROTATION)
            {
               _loc6_ = this.adjustLink(_loc4_,_loc6_,param1,_loc3_++);
            }
            if((_loc7_ & IKJoint.DOF_XTRANS) != 0 || (_loc7_ & IKJoint.DOF_YTRANS) != 0)
            {
               _loc14_ = true;
               _loc6_ = this.translateLink(_loc4_,_loc6_,param1,_loc3_++);
            }
            if(_loc12_ && !_loc14_ && !_loc13_)
            {
               _loc16_ = _loc5_.getLocalMatrix();
               _loc17_ = _loc15_.clone();
               _loc17_.invert();
               _loc18_ = _loc16_.clone();
               _loc18_.concat(_loc17_);
               _loc5_.setLocalMatrix(_loc15_);
               _loc19_ = _loc4_.getLocalMatrix();
               _loc19_.concat(_loc18_);
               _loc4_.setLocalMatrix(_loc19_);
               break;
            }
            if(_loc12_)
            {
               break;
            }
            _loc4_ = _loc5_;
            _loc5_ = _loc5_.getParent();
         }
         var _loc8_:IKSubTree = _loc2_.getSubTree();
         var _loc9_:IKJoint = _loc8_.getRootJoint();
         _loc9_.updateWorldMatrices();
         this.applyPhysics();
         _loc8_.draw();
      }
      
      private function adjustLink(param1:IKJoint, param2:Point, param3:Point, param4:int) : Point
      {
         var _loc5_:IKJoint = param1.getParent();
         if(_loc5_ == null)
         {
            return param2;
         }
         var _loc6_:Point = _loc5_.getPos();
         var _loc7_:Point = new Point(param2.x - _loc6_.x,param2.y - _loc6_.y);
         var _loc8_:Point = new Point(param3.x - _loc6_.x,param3.y - _loc6_.y);
         var _loc9_:* = _loc7_.length;
         var _loc10_:* = _loc8_.length;
         if(IKUtils.FPSign(_loc9_) == 0 || IKUtils.FPSign(_loc10_) == 0)
         {
            return param2;
         }
         var _loc11_:Number = IKUtils.dotProduct(_loc7_,_loc8_) / (_loc9_ * _loc10_);
         if(_loc11_ < -1)
         {
            _loc11_ = -1;
         }
         else if(_loc11_ > 1)
         {
            _loc11_ = 1;
         }
         var _loc12_:Number = Math.acos(_loc11_);
         if(IKUtils.crossProduct(_loc7_,_loc8_) < 0)
         {
            _loc12_ = -_loc12_;
         }
         _loc5_.rotate(_loc12_ * _loc5_.speed / 100);
         var _loc13_:Matrix = new Matrix();
         _loc13_.translate(-_loc6_.x,-_loc6_.y);
         var _loc14_:Matrix = new Matrix();
         _loc14_.rotate(_loc12_);
         var _loc15_:Matrix = new Matrix();
         _loc15_.translate(_loc6_.x,_loc6_.y);
         _loc13_.concat(_loc14_);
         _loc13_.concat(_loc15_);
         return _loc13_.transformPoint(param2);
      }
      
      private function rotateEndEffector(param1:IKJoint, param2:Point, param3:Point) : Point
      {
         var _loc4_:Point = param1.getPos();
         var _loc5_:Point = param2.subtract(_loc4_);
         var _loc6_:Point = param3.subtract(_loc4_);
         var _loc7_:Number = IKUtils.vectorAngle(_loc5_,_loc6_);
         if(IKUtils.FPSign(IKUtils.crossProduct(_loc5_,_loc6_)) < 0)
         {
            _loc7_ = -_loc7_;
         }
         param1.rotate(_loc7_ * param1.speed / 100);
         var _loc8_:Matrix = new Matrix();
         _loc8_.translate(-_loc4_.x,-_loc4_.y);
         var _loc9_:Matrix = new Matrix();
         _loc9_.rotate(_loc7_);
         var _loc10_:Matrix = new Matrix();
         _loc10_.translate(_loc4_.x,_loc4_.y);
         _loc8_.concat(_loc9_);
         _loc8_.concat(_loc10_);
         return _loc8_.transformPoint(param2);
      }
      
      private function translateLink(param1:IKJoint, param2:Point, param3:Point, param4:int) : Point
      {
         var _loc8_:Point = null;
         var _loc5_:IKJoint = param1.getParent();
         if(_loc5_ == null)
         {
            return _loc8_;
         }
         var _loc6_:Number = _loc5_.speed / 100;
         var _loc7_:Matrix = _loc5_.getWorldMatrix();
         _loc7_.invert();
         _loc8_ = _loc7_.transformPoint(param2);
         var _loc9_:Point = _loc7_.transformPoint(param3);
         var _loc10_:Number = 0;
         var _loc11_:Number = 0;
         var _loc12_:int = _loc5_.getDOF();
         if((_loc12_ & IKJoint.DOF_XTRANS) != 0)
         {
            _loc10_ = 0.2 * (_loc9_.x - _loc8_.x) * _loc6_;
         }
         if((_loc12_ & IKJoint.DOF_YTRANS) != 0)
         {
            _loc11_ = 0.2 * (_loc9_.y - _loc8_.y) * _loc6_;
         }
         _loc5_.translate(_loc10_,_loc11_);
         var _loc13_:* = _loc8_.clone();
         _loc13_.x += _loc10_;
         var _loc14_:Matrix = _loc5_.getWorldMatrix();
         return _loc14_.transformPoint(_loc13_);
      }
      
      private function worldToTreeSpace(param1:Point) : Point
      {
         if(this.m_endEffector == null)
         {
            return param1;
         }
         var _loc2_:DisplayObject = this.m_endEffector.getInstance();
         if(_loc2_ == null)
         {
            return param1;
         }
         _loc2_ = _loc2_.parent;
         if(_loc2_ == null)
         {
            return param1;
         }
         var _loc3_:Matrix = _loc2_.transform.concatenatedMatrix.clone();
         _loc3_.invert();
         return _loc3_.transformPoint(param1);
      }
      
      private function hMakeTopNonMoving(param1:PhysObj) : void
      {
         var _loc4_:PhysObj = null;
         if(PffUtils.FPSign(param1.getPoseStrength()) != 0)
         {
            return;
         }
         param1.setNonMoving(true);
         param1.setDynamicBlend(0);
         var _loc2_:int = param1.childCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = param1.getChildAt(_loc3_);
            this.hMakeTopNonMoving(_loc4_);
            _loc3_++;
         }
      }
      
      private function normalizeMasses(param1:PhysObj) : void
      {
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:PhysObj = null;
         if(!param1.isNonMoving())
         {
            _loc4_ = param1.getArea();
            _loc5_ = 250 / _loc4_;
            param1.setDensity(_loc5_);
         }
         var _loc2_:int = param1.childCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc6_ = param1.getChildAt(_loc3_);
            this.normalizeMasses(_loc6_);
            _loc3_++;
         }
      }
      
      private function removeNonPhysicsMass(param1:PhysObj) : void
      {
         var _loc4_:Joint = null;
         var _loc5_:World = null;
         var _loc6_:PhysObj = null;
         if(!this.treeHasPhysics(param1))
         {
            param1.setDynamicBlend(0);
            _loc4_ = param1.getParentJoint();
            if(_loc4_ != null)
            {
               _loc5_ = param1.getWorld();
               _loc5_.removeJoint(_loc4_);
               param1.setParentJoint(null);
            }
            return;
         }
         var _loc2_:int = param1.childCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc6_ = param1.getChildAt(_loc3_);
            this.removeNonPhysicsMass(_loc6_);
            _loc3_++;
         }
      }
      
      private function treeHasPhysics(param1:PhysObj) : Boolean
      {
         var _loc5_:PhysObj = null;
         var _loc2_:Number = param1.getDynamicBlend();
         if(PffUtils.FPSign(_loc2_) != 0)
         {
            return true;
         }
         var _loc3_:int = param1.childCount();
         var _loc4_:int = 0;
         while(_loc4_ < _loc3_)
         {
            _loc5_ = param1.getChildAt(_loc4_);
            if(this.treeHasPhysics(_loc5_))
            {
               return true;
            }
            _loc4_++;
         }
         return false;
      }
   }
}

