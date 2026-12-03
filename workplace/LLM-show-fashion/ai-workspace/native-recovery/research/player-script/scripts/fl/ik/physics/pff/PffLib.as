package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   public class PffLib extends EventDispatcher
   {
      
      private var m_objMap:ObjMap = new ObjMap();
      
      private var m_objCounter:int = 0;
      
      public function PffLib()
      {
         super();
      }
      
      public function createWorld() : uint
      {
         var _loc1_:PffWorld = new PffWorld();
         return this.m_objMap.createIDForObject(_loc1_);
      }
      
      public function destroyWorld(param1:uint) : void
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return;
         }
         this.m_objMap.clearID(param1);
      }
      
      public function setCollisionCallback(param1:uint, param2:Object) : *
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setCollisionCallback(param2);
      }
      
      public function setStepSize(param1:uint, param2:Number) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setStepSize(param2);
      }
      
      public function enableCollisions(param1:uint, param2:Boolean) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.enableCollisions(param2);
      }
      
      public function collisionsEnabled(param1:uint) : Boolean
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return false;
         }
         return _loc2_.collisionsEnabled();
      }
      
      public function getStepSize(param1:uint) : Number
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.getStepSize();
      }
      
      public function setGravity(param1:uint, param2:Number, param3:Number) : void
      {
         var _loc4_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc4_ == null)
         {
            return;
         }
         _loc4_.setGravity(new Point(param2,param3));
      }
      
      public function getGravity(param1:uint) : Array
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Point = _loc2_.getGravity();
         return [_loc3_.x,_loc3_.y];
      }
      
      public function step(param1:uint) : Number
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.step();
      }
      
      public function getRigidBodyCount(param1:uint) : int
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.rigidBodyCount();
      }
      
      public function getRigidBody(param1:uint, param2:int) : uint
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc3_ == null)
         {
            return 4294967295;
         }
         var _loc4_:RigidBody = _loc3_.getRigidBody(param2);
         return _loc4_ != null ? uint(_loc4_.getID()) : uint(-1);
      }
      
      public function removeRigidBody(param1:uint, param2:uint) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         var _loc4_:RigidBody = this.m_objMap.getBodyFromID(param2);
         _loc3_.removeRigidBody(_loc4_);
         this.m_objMap.clearID(param2);
      }
      
      public function getWorldBounds(param1:uint) : Array
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Rectangle = _loc2_.getSceneBounds();
         return [_loc3_.left,_loc3_.top,_loc3_.right,_loc3_.bottom];
      }
      
      public function getDamping(param1:uint) : Number
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.getDamping();
      }
      
      public function setDamping(param1:uint, param2:Number) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setDamping(param2);
      }
      
      public function collisionSpaceCount(param1:uint) : int
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.collisionSpaceCount();
      }
      
      public function setSpacesCollide(param1:uint, param2:int, param3:int, param4:Boolean) : void
      {
         var _loc5_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc5_ == null)
         {
            return;
         }
         _loc5_.setSpacesCollide(param2,param3,param4);
      }
      
      public function spacesCollide(param1:uint, param2:int, param3:int) : Boolean
      {
         var _loc4_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc4_ == null)
         {
            return false;
         }
         return _loc4_.spacesCollide(param2,param3);
      }
      
      public function enableFriction(param1:uint, param2:Boolean) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setApplyFriction(param2);
      }
      
      public function frictionEnabled(param1:uint) : Boolean
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc2_ == null)
         {
            return false;
         }
         return _loc2_.applyFriction();
      }
      
      public function enableCollisionCallback(param1:uint, param2:Boolean) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.enableCollisionCallback(param2);
      }
      
      public function collisionCallbackEnabled(param1:uint) : Boolean
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return false;
         }
         return _loc2_.collisionCallbackEnabled();
      }
      
      public function createBoxBody(param1:uint, param2:Number, param3:Number, param4:Number, param5:Number, param6:Number) : uint
      {
         var _loc7_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc7_ == null)
         {
            return 4294967295;
         }
         var _loc8_:RigidBody = new RigidBody(_loc7_,new Point(param2,param3),new Point(param4,param5),param6);
         _loc8_.setPosition(new Point(param4,param5));
         _loc8_.setAngle(param6);
         _loc8_.initialize();
         _loc7_.addRigidBody(_loc8_);
         return this.m_objMap.createIDForObject(_loc8_);
      }
      
      public function createCircleBody(param1:uint, param2:Number, param3:Number, param4:Number) : uint
      {
         var _loc5_:PffWorld = this.m_objMap.getWorldFromID(param1);
         var _loc6_:int = RigidBody.kGeomCircle;
         var _loc7_:RigidBody = new RigidBody(_loc5_,new Point(2 * param2,2 * param2),new Point(param3,param4),0);
         _loc7_.setPosition(new Point(param3,param4));
         _loc7_.setAngle(0);
         _loc7_.setGeomType(RigidBody.kGeomCircle);
         _loc7_.setRadius(param2);
         _loc7_.initialize();
         _loc5_.addRigidBody(_loc7_);
         return this.m_objMap.createIDForObject(_loc7_);
      }
      
      public function createBody(param1:uint, param2:Number, param3:Number, param4:Number) : uint
      {
         return 4294967295;
      }
      
      public function getWorldFromBody(param1:uint) : uint
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 4294967295;
         }
         return _loc2_.getWorld().getID();
      }
      
      public function getBodyGeometryType(param1:uint) : uint
      {
         return RigidBody.kGeomBox;
      }
      
      public function getBodyCollisionSpace(param1:uint) : uint
      {
         return 0;
      }
      
      public function setBodyCollisionSpace(param1:uint, param2:uint) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setCollisionSpace(param2);
      }
      
      public function getBodyDensity(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.getDensity();
      }
      
      public function setBodyDensity(param1:uint, param2:Number) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setDensity(param2);
      }
      
      public function getBodyArea(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.getArea();
      }
      
      public function getBodyMass(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.getMass();
      }
      
      public function getBodyMomentOfInertia(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return -1;
         }
         return _loc2_.getMomentOfInertia();
      }
      
      public function getBodyMassCenter(param1:uint) : Array
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Point = _loc2_.getCenterOfMass();
         return [_loc3_.x,_loc3_.y];
      }
      
      public function getBodyPosition(param1:uint) : Array
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Point = _loc2_.getPosition();
         return [_loc3_.x,_loc3_.y];
      }
      
      public function setBodyPosition(param1:uint, param2:Number, param3:Number) : void
      {
         var _loc4_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc4_ == null)
         {
            return;
         }
         _loc4_.setPosition(new Point(param2,param3));
      }
      
      public function getBodyOrientation(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.getAngle();
      }
      
      public function setBodyOrientation(param1:uint, param2:Number) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setAngle(param2);
      }
      
      public function getBodyLinearVelocity(param1:uint) : Array
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Point = _loc2_.getVelocity();
         return [_loc3_.x,_loc3_.y];
      }
      
      public function setBodyLinearVelocity(param1:uint, param2:Number, param3:Number) : void
      {
         var _loc4_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc4_ == null)
         {
            return;
         }
         _loc4_.setVelocity(new Point(param2,param3));
      }
      
      public function getBodyAngularVelocity(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.getAngularVelocity();
      }
      
      public function setBodyAngularVelocity(param1:uint, param2:Number) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setAngularVelocity(param2);
      }
      
      public function getBodyBounds(param1:uint) : Array
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Rectangle = _loc2_.getObjectBounds();
         return [_loc3_.left,_loc3_.top,_loc3_.right,_loc3_.bottom];
      }
      
      public function getBodyWorldBounds(param1:uint) : Array
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Rectangle = _loc2_.getObjectBounds();
         _loc3_ = PffUtils.transformRectangle(_loc3_,_loc2_.getMatrix());
         return [_loc3_.left,_loc3_.top,_loc3_.right,_loc3_.bottom];
      }
      
      public function getBodyCoefficientOfRestitution(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.getCoefficientOfRestitution();
      }
      
      public function setBodyCoefficientOfRestitution(param1:uint, param2:Number) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setCoefficientOfRestitution(param2);
      }
      
      public function getBodyCoefficientOfFriction(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.getCoefficientOfFriction();
      }
      
      public function setBodyCoefficientOfFriction(param1:uint, param2:Number) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setCoefficientOfFriction(param2);
      }
      
      public function getBodyProfileCount(param1:uint) : int
      {
         return 1;
      }
      
      public function getBodyVertexCount(param1:uint, param2:int = 0) : int
      {
         return 4;
      }
      
      public function getBodyVertex(param1:uint, param2:Boolean, param3:int, param4:int) : Array
      {
         var _loc5_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc5_ == null)
         {
            return null;
         }
         var _loc6_:Point = _loc5_.getBoundaryPoint(param3,param4);
         return [_loc6_.x,_loc6_.y];
      }
      
      public function bodyIsNonMoving(param1:uint) : Boolean
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return false;
         }
         return _loc2_.isNonMoving();
      }
      
      public function setBodyNonMoving(param1:uint, param2:Boolean) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setNonMoving(param2);
      }
      
      public function getBodyGeometry(param1:uint) : uint
      {
         return null;
      }
      
      public function getBodyID(param1:uint) : uint
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 4294967295;
         }
         return _loc2_.getID();
      }
      
      public function setBodyDamping(param1:uint, param2:Number) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setObjectDamping(param2);
      }
      
      public function getBodyDamping(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.getObjectDamping();
      }
      
      public function getBodyJointCount(param1:uint) : int
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.jointCount();
      }
      
      public function getBodyJoint(param1:uint, param2:int) : uint
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return null;
         }
         return _loc3_.getJoint(param2).getID();
      }
      
      public function getBodyAppliedTorque(param1:uint) : Number
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return 0;
         }
         return _loc2_.getAppliedTorque();
      }
      
      public function setBodyAppliedTorque(param1:uint, param2:Number) : void
      {
         var _loc3_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc3_ == null)
         {
            return;
         }
         _loc3_.setAppliedTorque(param2);
      }
      
      public function getBodyAppliedForce(param1:uint) : Array
      {
         var _loc2_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc2_ == null)
         {
            return null;
         }
         var _loc3_:Point = _loc2_.getAppliedForce();
         return [_loc3_.x,_loc3_.y];
      }
      
      public function setBodyAppliedForce(param1:uint, param2:Number, param3:Number) : void
      {
         var _loc4_:RigidBody = this.m_objMap.getBodyFromID(param1);
         if(_loc4_ == null)
         {
            return;
         }
         _loc4_.setAppliedForce(new Point(param2,param3));
      }
      
      public function addSpring(param1:uint, param2:uint, param3:Number, param4:Number, param5:uint, param6:Number, param7:Number, param8:Number, param9:Number, param10:Number) : uint
      {
         var _loc11_:PffWorld = this.m_objMap.getWorldFromID(param1);
         var _loc12_:RigidBody = null;
         var _loc13_:RigidBody = null;
         if(param2 != 0)
         {
            _loc12_ = this.m_objMap.getBodyFromID(param2);
         }
         if(param5 != 0)
         {
            _loc13_ = this.m_objMap.getBodyFromID(param5);
         }
         var _loc14_:PffSpring = new PffSpring(_loc12_,new Point(param3,param4),_loc13_,new Point(param6,param7),param8,param9,param10);
         _loc11_.addSpring(_loc14_);
         return this.m_objMap.createIDForObject(_loc14_);
      }
      
      public function springCount(param1:uint) : int
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         return _loc2_.springCount();
      }
      
      public function getSpring(param1:uint, param2:int) : uint
      {
         var _loc5_:PffSpring = null;
         var _loc3_:uint = 4294967295;
         var _loc4_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc4_ != null)
         {
            _loc5_ = _loc4_.getSpring(param2);
            if(_loc5_ != null)
            {
               _loc3_ = uint(_loc5_.getID());
            }
         }
         return _loc3_;
      }
      
      public function removeSpring(param1:uint, param2:uint) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         var _loc4_:PffSpring = this.m_objMap.getSpringFromID(param2);
         _loc3_.removeSpring(_loc4_);
      }
      
      public function setSpringData(param1:uint, param2:uint, param3:Number, param4:Number, param5:uint, param6:Number, param7:Number, param8:Number, param9:Number, param10:Number) : void
      {
         var _loc11_:PffSpring = this.m_objMap.getSpringFromID(param1);
         var _loc12_:RigidBody = null;
         var _loc13_:RigidBody = null;
         if(param2 != 0)
         {
            _loc12_ = this.m_objMap.getBodyFromID(param2);
         }
         if(param5 != 0)
         {
            _loc13_ = this.m_objMap.getBodyFromID(param5);
         }
         _loc11_.setBodyA(_loc12_);
         _loc11_.setPointA(new Point(param3,param4));
         _loc11_.setBodyB(_loc13_);
         _loc11_.setPointB(new Point(param6,param7));
         _loc11_.setDefaultLength(param8);
         _loc11_.setStrength(param9);
         _loc11_.setDamping(param10);
      }
      
      public function getSpringData(param1:uint) : Array
      {
         var _loc2_:PffSpring = this.m_objMap.getSpringFromID(param1);
         var _loc3_:Array = [_loc2_.getBodyA().getID(),_loc2_.getPointA().x,_loc2_.getPointA().y,null,_loc2_.getPointB().x,_loc2_.getPointB().y,_loc2_.getDefaultLength(),_loc2_.getStrength(),_loc2_.getDamping()];
         if(_loc2_.getBodyB() != null)
         {
            _loc3_[3] = _loc2_.getBodyB().getID();
         }
         return _loc3_;
      }
      
      public function addAngularSpring(param1:uint, param2:uint, param3:uint, param4:Number, param5:Number, param6:Number) : uint
      {
         var _loc7_:PffWorld = this.m_objMap.getWorldFromID(param1);
         var _loc8_:RigidBody = this.m_objMap.getBodyFromID(param2);
         var _loc9_:RigidBody = this.m_objMap.getBodyFromID(param3);
         var _loc10_:PffAngularSpring = new PffAngularSpring(_loc8_,_loc9_,param4,param5,param6);
         _loc7_.addAngularSpring(_loc10_);
         return this.m_objMap.createIDForObject(_loc10_);
      }
      
      public function angularSpringCount(param1:uint) : int
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         return _loc2_.angularSpringCount();
      }
      
      public function getAngularSpring(param1:uint, param2:int) : uint
      {
         var _loc5_:PffAngularSpring = null;
         var _loc3_:uint = 4294967295;
         var _loc4_:PffWorld = this.m_objMap.getWorldFromID(param1);
         if(_loc4_ != null)
         {
            _loc5_ = _loc4_.getAngularSpring(param2);
            if(_loc5_ != null)
            {
               _loc3_ = uint(_loc5_.getID());
            }
         }
         return _loc3_;
      }
      
      public function removeAngularSpring(param1:uint, param2:uint) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         var _loc4_:PffAngularSpring = this.m_objMap.getAngularSpringFromID(param2);
         _loc3_.removeAngularSpring(_loc4_);
      }
      
      public function getAngularSpringData(param1:uint) : Array
      {
         var _loc2_:PffAngularSpring = this.m_objMap.getAngularSpringFromID(param1);
         return [_loc2_.getBodyA().getID(),_loc2_.getBodyB(),_loc2_.getAngle(),_loc2_.getStrength(),_loc2_.getDamping()];
      }
      
      public function addJoint(param1:int, param2:uint, param3:uint, param4:Number, param5:Number, param6:uint, param7:Number, param8:Number) : uint
      {
         var _loc14_:Pin = null;
         var _loc15_:Slider = null;
         var _loc9_:PffWorld = this.m_objMap.getWorldFromID(param2);
         var _loc10_:RigidBody = this.m_objMap.getBodyFromID(param3);
         var _loc11_:RigidBody = param6 != 0 ? this.m_objMap.getBodyFromID(param6) : null;
         var _loc12_:PffJoint = null;
         switch(param1)
         {
            case PffJoint.kJointPin:
               _loc14_ = new Pin(_loc10_,new Point(param4,param5),_loc11_,new Point(param7,param8));
               _loc12_ = PffJoint(_loc14_);
               break;
            case PffJoint.kJointSlider:
               _loc15_ = new Slider(_loc10_,new Point(param4,param5),_loc11_,new Point(param7,param8));
               _loc12_ = PffJoint(_loc15_);
         }
         var _loc13_:uint = 4294967295;
         if(_loc12_ != null)
         {
            _loc9_.addJoint(_loc12_);
            this.m_objMap.createIDForObject(_loc12_);
            _loc13_ = uint(_loc12_.getID());
         }
         return _loc13_;
      }
      
      public function jointCount(param1:uint) : int
      {
         var _loc2_:PffWorld = this.m_objMap.getWorldFromID(param1);
         return _loc2_.jointCount();
      }
      
      public function getJoint(param1:uint, param2:int) : uint
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         var _loc4_:PffJoint = _loc3_.getJoint(param2);
         return _loc4_.getID();
      }
      
      public function getJointType(param1:uint) : int
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         return _loc2_.getJointType();
      }
      
      public function getJointPos(param1:uint, param2:uint) : Array
      {
         var _loc5_:Point = null;
         var _loc3_:PffJoint = this.m_objMap.getJointFromID(param1);
         var _loc4_:RigidBody = this.m_objMap.getBodyFromID(param2);
         if(_loc4_ == _loc3_.getBodyA())
         {
            _loc5_ = _loc3_.getObjPointA();
         }
         else
         {
            _loc5_ = _loc3_.getObjPointB();
         }
         return [_loc5_.x,_loc5_.y];
      }
      
      public function setJointPos(param1:uint, param2:uint, param3:Number, param4:Number) : void
      {
         var _loc5_:PffJoint = this.m_objMap.getJointFromID(param1);
         var _loc6_:RigidBody = this.m_objMap.getBodyFromID(param2);
         var _loc7_:Point = new Point(param3,param4);
         if(_loc6_ == _loc5_.getBodyA())
         {
            _loc5_.setPointA(_loc7_);
         }
         else
         {
            _loc5_.setPointB(_loc7_);
         }
      }
      
      public function removeJoint(param1:uint, param2:uint) : void
      {
         var _loc3_:PffWorld = this.m_objMap.getWorldFromID(param1);
         var _loc4_:PffJoint = this.m_objMap.getJointFromID(param2);
         _loc3_.removeJoint(_loc4_);
      }
      
      public function getJointBodyA(param1:uint) : uint
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         var _loc3_:RigidBody = _loc2_.getBodyA();
         return _loc3_.getID();
      }
      
      public function getJointBodyB(param1:uint) : uint
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         var _loc3_:RigidBody = _loc2_.getBodyB();
         return _loc3_.getID();
      }
      
      public function getJointBodies(param1:uint) : Array
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         var _loc3_:RigidBody = _loc2_.getBodyA();
         var _loc4_:RigidBody = _loc2_.getBodyB();
         return [_loc3_.getID(),_loc4_.getID()];
      }
      
      public function jointHasLimits(param1:uint) : Boolean
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         return _loc2_.isConstrained();
      }
      
      public function enableJointLimits(param1:uint, param2:Boolean) : void
      {
         var _loc3_:PffJoint = this.m_objMap.getJointFromID(param1);
         _loc3_.setConstrained(param2);
      }
      
      public function getJointLimits(param1:uint) : Array
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         var _loc3_:Number = _loc2_.getMinValue();
         var _loc4_:Number = _loc2_.getRange();
         return [_loc3_,_loc4_];
      }
      
      public function setJointLimits(param1:uint, param2:Number, param3:Number) : void
      {
         var _loc4_:PffJoint = this.m_objMap.getJointFromID(param1);
         _loc4_.setMinValue(param2);
         _loc4_.setRange(param3);
      }
      
      public function setSliderAxis(param1:uint, param2:int) : void
      {
         var _loc3_:Slider = Slider(this.m_objMap.getJointFromID(param1));
         _loc3_.setDirection(param2);
      }
      
      public function getSliderAxis(param1:uint) : int
      {
         var _loc2_:Slider = Slider(this.m_objMap.getJointFromID(param1));
         return _loc2_.getDirection();
      }
      
      public function jointHasSpring(param1:uint) : Boolean
      {
         var _loc2_:Slider = Slider(this.m_objMap.getJointFromID(param1));
         return _loc2_.hasSpring();
      }
      
      public function enableJointSpring(param1:uint, param2:Boolean) : void
      {
         var _loc3_:PffJoint = this.m_objMap.getJointFromID(param1);
         _loc3_.setHasSpring(param2);
      }
      
      public function getJointSpringStrength(param1:uint) : Number
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         return _loc2_.getSpringStrength();
      }
      
      public function setJointSpringStrength(param1:uint, param2:Number) : void
      {
         var _loc3_:PffJoint = this.m_objMap.getJointFromID(param1);
         _loc3_.setSpringStrength(param2);
      }
      
      public function getJointSpringDamping(param1:uint) : Number
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         return _loc2_.getSpringDamping();
      }
      
      public function setJointSpringDamping(param1:uint, param2:Number) : void
      {
         var _loc3_:PffJoint = this.m_objMap.getJointFromID(param1);
         _loc3_.setSpringDamping(param2);
      }
      
      public function getJointSpringDefaultValue(param1:uint) : Number
      {
         var _loc2_:PffJoint = this.m_objMap.getJointFromID(param1);
         return _loc2_.getSpringDefaultValue();
      }
      
      public function setJointSpringDefaultValue(param1:uint, param2:Number) : void
      {
         var _loc3_:PffJoint = this.m_objMap.getJointFromID(param1);
         _loc3_.setSpringDefaultValue(param2);
      }
   }
}

