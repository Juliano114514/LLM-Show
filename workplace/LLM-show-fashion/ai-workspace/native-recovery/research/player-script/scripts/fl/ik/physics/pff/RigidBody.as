package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   internal class RigidBody extends PffObj
   {
      
      public static var kGeomBox:int = 0;
      
      public static var kGeomCircle:int = 1;
      
      public static var kGeomGeometry:int = 2;
      
      public static var m_debugIDGenerator:int = 0;
      
      private static var s_currentCounterValue:int = 0;
      
      public var m_debugID:int = -1;
      
      private var m_world:PffWorld = null;
      
      private var m_geomType:int = kGeomBox;
      
      private var m_boundaryArray:Array = null;
      
      private var m_pos:Point = null;
      
      private var m_angle:Number = 0;
      
      private var m_radius:Number = 0;
      
      private var m_vel:Point = new Point(0,0);
      
      private var m_angleVel:Number = 0;
      
      private var m_force:Point = new Point();
      
      private var m_torque:Number = 0;
      
      private var m_com:Point = new Point();
      
      private var m_moi:Number = 0;
      
      private var m_area:Number = 0;
      
      private var m_density:Number = 1;
      
      private var m_mass:Number = 0;
      
      private var m_objDamping:Number = 0;
      
      private var m_appliedTorque:Number = 0;
      
      private var m_appliedForce:Point = new Point();
      
      private var m_cor:Number = 0.4;
      
      private var m_cof:Number = 0.4;
      
      private var m_objBounds:Rectangle = new Rectangle();
      
      private var m_isSleeper:Boolean = false;
      
      private var m_collisionSpace:int = 0;
      
      private var m_collisionCallbackEnabled:Boolean = false;
      
      private var m_Step:int = 0;
      
      private var m_counter:int = 0;
      
      private var m_constraints:Array = new Array();
      
      private var m_joints:Array = new Array();
      
      private var m_mat:Matrix = new Matrix();
      
      private var m_invMat:Matrix = new Matrix();
      
      private var m_matValid:Boolean = false;
      
      private var m_invMatValid:Boolean = false;
      
      private var m_springs:Array = new Array();
      
      private var m_angularSprings:Array = new Array();
      
      private var m_nonMoving:Boolean = false;
      
      private var m_saveVel:Point = new Point();
      
      private var m_saveAngleVel:Number = 0;
      
      public function RigidBody(param1:PffWorld, param2:Point, param3:Point, param4:Number)
      {
         super();
         this.m_world = param1;
         this.m_debugID = m_debugIDGenerator++;
         this.m_pos = new Point(param3.x,param3.y);
         this.m_angle = param4;
         var _loc5_:Number = param2.x;
         var _loc6_:Number = param2.y;
         this.m_area = _loc5_ * _loc6_;
         this.m_moi = _loc5_ * _loc6_ / 12 * (_loc5_ * _loc5_ + _loc6_ * _loc6_);
         this.m_objBounds = new Rectangle(-0.5 * _loc5_,-0.5 * _loc6_,_loc5_,_loc6_);
      }
      
      public static function getCurrentCounterValue() : int
      {
         return s_currentCounterValue;
      }
      
      public static function incCurrentCounterValue() : int
      {
         return ++s_currentCounterValue;
      }
      
      public function updateBounds() : void
      {
         var _loc1_:Point = null;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         if(this.m_geomType == kGeomGeometry)
         {
            _loc1_ = this.getBoundaryPoint(0,0);
            this.m_objBounds.left = this.m_objBounds.right = _loc1_.x;
            this.m_objBounds.top = this.m_objBounds.bottom = _loc1_.y;
            _loc2_ = this.boundaryCount();
            _loc3_ = 0;
            while(_loc3_ < _loc2_)
            {
               _loc4_ = this.boundaryPointCount(_loc3_);
               _loc5_ = 0;
               while(_loc5_ < _loc4_)
               {
                  _loc1_ = this.getBoundaryPoint(_loc3_,_loc5_);
                  PffUtils.addPointToRectangle(this.m_objBounds,_loc1_);
                  _loc5_++;
               }
               _loc3_++;
            }
         }
      }
      
      public function getDebugID() : int
      {
         return this.m_debugID;
      }
      
      public function getGeomType() : int
      {
         return this.m_geomType;
      }
      
      public function getGeometryType() : int
      {
         return this.m_geomType;
      }
      
      public function setGeomType(param1:int) : *
      {
         this.m_geomType = param1;
      }
      
      public function getRadius() : Number
      {
         return this.m_radius;
      }
      
      public function setRadius(param1:Number) : void
      {
         this.m_radius = param1;
      }
      
      public function saveVelocity() : void
      {
         this.m_saveVel = this.m_vel.clone();
         this.m_saveAngleVel = this.m_angleVel;
      }
      
      public function restoreVelocity() : void
      {
         this.m_vel = this.m_saveVel.clone();
         this.m_angleVel = this.m_saveAngleVel;
      }
      
      public function getMatrix() : Matrix
      {
         var _loc1_:Number = NaN;
         if(!this.matrixValid())
         {
            _loc1_ = this.getAngle();
            this.m_mat.identity();
            this.m_mat.rotate(_loc1_);
            this.m_mat.translate(this.m_pos.x,this.m_pos.y);
            this.setMatrixValid(true);
         }
         return this.m_mat.clone();
      }
      
      public function getInvMatrix() : Matrix
      {
         var _loc1_:Number = NaN;
         if(!this.invMatrixValid())
         {
            _loc1_ = this.getAngle();
            this.m_invMat.identity();
            this.m_invMat.translate(-this.m_pos.x,-this.m_pos.y);
            this.m_invMat.rotate(-_loc1_);
            this.setInvMatrixValid(true);
         }
         return this.m_invMat.clone();
      }
      
      public function enableCollisionCallback(param1:Boolean) : void
      {
         this.m_collisionCallbackEnabled = param1;
      }
      
      public function collisionCallbackEnabled() : Boolean
      {
         return this.m_collisionCallbackEnabled;
      }
      
      public function getVelocityAtPoint(param1:Point) : Point
      {
         return this.getVelocity().add(PffUtils.scaleVec(PffUtils.zCross(param1.subtract(this.getPosition())),this.getAngularVelocity()));
      }
      
      public function addCentralForce(param1:Point) : void
      {
         if(!this.m_nonMoving)
         {
            this.m_force = this.m_force.add(param1);
         }
      }
      
      public function addForce(param1:Point, param2:Point = null) : void
      {
         var _loc3_:Number = NaN;
         if(!this.m_nonMoving)
         {
            if(param2 != null)
            {
               _loc3_ = PffUtils.cross(param2.subtract(this.m_pos),param1);
               this.addTorque(_loc3_);
            }
            this.addCentralForce(param1);
         }
      }
      
      public function addAllAppliedSpringForces() : void
      {
         var _loc2_:Point = null;
         var _loc4_:PffSpring = null;
         var _loc5_:Point = null;
         var _loc6_:PffAngularSpring = null;
         var _loc7_:Number = NaN;
         var _loc8_:PffJoint = null;
         var _loc9_:Point = null;
         var _loc1_:int = 0;
         var _loc3_:int = this.springCount();
         _loc1_ = 0;
         while(_loc1_ < _loc3_)
         {
            _loc4_ = this.getSpring(_loc1_);
            _loc2_ = _loc4_.getForceA();
            _loc5_ = new Point();
            if(_loc4_.getBodyA() == this)
            {
               _loc5_ = _loc4_.getWorldPointA();
            }
            else
            {
               _loc2_ = PffUtils.negate(_loc2_);
               _loc5_ = _loc4_.getWorldPointB();
            }
            this.addForce(_loc2_,_loc5_);
            _loc1_++;
         }
         _loc3_ = this.angularSpringCount();
         _loc1_ = 0;
         while(_loc1_ < _loc3_)
         {
            _loc6_ = this.getAngularSpring(_loc1_);
            _loc7_ = 0;
            if(_loc6_.getBodyA() == this)
            {
               _loc7_ = _loc6_.getTorqueA();
            }
            else
            {
               _loc7_ = _loc6_.getTorqueB();
            }
            this.addTorque(_loc7_);
            _loc1_++;
         }
         _loc3_ = this.jointCount();
         _loc2_ = new Point();
         _loc9_ = new Point();
         _loc1_ = 0;
         while(_loc1_ < _loc3_)
         {
            _loc8_ = this.getJoint(_loc1_);
            if(_loc8_.hasSpring())
            {
               _loc8_.getSpringForce(_loc2_,_loc9_);
               if(_loc8_.getBodyA() == this)
               {
                  this.addForce(_loc2_,_loc9_);
               }
               else
               {
                  this.addForce(PffUtils.negate(_loc2_),_loc9_);
               }
            }
            _loc1_++;
         }
         this.addTorque(this.m_appliedTorque);
         this.addCentralForce(this.m_appliedForce);
      }
      
      public function applyDamping(param1:Number) : void
      {
         this.addForce(PffUtils.scaleVec(this.getVelocity(),-(param1 + this.m_objDamping) * this.getMass()));
         this.addTorque(-(param1 + this.m_objDamping) * this.getAngularVelocity() * this.getMomentOfInertia());
      }
      
      public function initialize() : void
      {
         this.computeMassProperties();
      }
      
      public function computeMassProperties() : void
      {
         var _loc1_:Number = this.m_objBounds.width;
         var _loc2_:Number = this.m_objBounds.height;
         this.m_area = _loc1_ * _loc2_;
         this.m_mass = this.m_area * this.m_density;
         this.m_com = new Point(0,0);
         this.m_moi = _loc1_ * _loc2_ / 12 * (_loc1_ * _loc1_ + _loc2_ * _loc2_);
      }
      
      public function setNonMoving(param1:Boolean) : void
      {
         this.m_nonMoving = param1;
         if(param1)
         {
            this.m_mass = 1e+32;
            this.m_moi = 1e+32;
            this.m_force = new Point(0,0);
            this.m_torque = 0;
         }
         else
         {
            this.computeMassProperties();
            this.m_com = new Point(0,0);
         }
      }
      
      public function updateIsSleeper() : void
      {
         var _loc1_:Boolean = Math.abs(this.m_vel.x) + Math.abs(this.m_vel.y) < 0.5 && Math.abs(this.getAngularVelocity()) < 0.05 ? true : false;
         this.setSleeper(_loc1_);
      }
      
      public function getStepSize() : Number
      {
         return this.m_world.getStepSize();
      }
      
      public function stepVelocity() : void
      {
         var _loc1_:Number = NaN;
         var _loc2_:Point = null;
         if(!this.m_nonMoving)
         {
            _loc1_ = this.getStepSize();
            _loc2_ = PffUtils.scaleVec(this.m_force,_loc1_);
            this.m_vel = this.m_vel.add(PffUtils.scaleVec(_loc2_,1 / this.m_mass));
            this.m_angleVel += _loc1_ * this.m_torque / this.m_moi;
         }
      }
      
      public function stepPosition() : void
      {
         var _loc1_:Number = this.getStepSize();
         this.m_pos = this.m_pos.add(PffUtils.scaleVec(this.m_vel,_loc1_));
         this.m_angle += _loc1_ * this.m_angleVel;
         this.setMatrixValid(false);
         this.setInvMatrixValid(false);
      }
      
      public function boundaryCount() : int
      {
         var _loc1_:* = 1;
         if(this.m_geomType == kGeomGeometry)
         {
            _loc1_ = this.m_boundaryArray.length;
         }
         return _loc1_;
      }
      
      public function boundaryPointCount(param1:int) : int
      {
         var _loc2_:int = 4;
         if(this.m_geomType == kGeomGeometry)
         {
            _loc2_ = this.m_boundaryArray != null ? int(this.m_boundaryArray[param1].length) : 0;
         }
         return _loc2_;
      }
      
      public function getBoundaryPoint(param1:int, param2:int) : Point
      {
         var _loc4_:Rectangle = null;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:Vector.<Point> = null;
         var _loc9_:int = 0;
         var _loc3_:Point = null;
         if(this.m_geomType == kGeomBox)
         {
            if(param2 < 0)
            {
               _loc5_ = -param2 / 4;
               _loc6_ = _loc5_ + 1;
               param2 += 4 * _loc6_;
            }
            if(param2 >= 4)
            {
               param2 %= 4;
            }
            _loc4_ = this.getObjectBounds();
            _loc3_ = PffUtils.getRectanglePoint(_loc4_,param2);
         }
         else if(this.m_geomType == kGeomGeometry)
         {
            if(this.m_boundaryArray != null)
            {
               _loc7_ = int(this.m_boundaryArray.length);
               if(_loc7_ > 0)
               {
                  param1 = PffUtils.normalizeArrayIndex(_loc7_,param1);
                  _loc8_ = this.m_boundaryArray[param1];
                  _loc9_ = int(_loc8_.length);
                  if(_loc9_ > 0)
                  {
                     _loc3_ = _loc8_[PffUtils.normalizeArrayIndex(_loc9_,param2)];
                  }
               }
            }
         }
         return _loc3_;
      }
      
      public function addBoundary(param1:Array) : void
      {
         var _loc2_:Vector.<Point> = null;
         if(this.m_boundaryArray == null)
         {
            this.m_boundaryArray = new Array();
         }
         var _loc3_:int = int(param1.length);
         var _loc4_:int = 0;
         while(_loc4_ < _loc3_)
         {
            _loc2_.push(param1[_loc4_].clone());
            _loc4_++;
         }
         this.m_boundaryArray.push(_loc2_);
         this.updateBounds();
      }
      
      public function addConstraint(param1:Constraint) : void
      {
         this.m_constraints.push(param1);
      }
      
      public function clearConstraints() : void
      {
         this.m_constraints = new Array();
      }
      
      public function removeConstraint(param1:Constraint) : void
      {
         var _loc2_:int = int(this.m_constraints.length);
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            if(param1 == this.m_constraints[_loc3_])
            {
               this.m_constraints[_loc3_] = this.m_constraints[_loc2_ - 1];
               this.m_constraints.pop();
               return;
            }
            _loc3_++;
         }
      }
      
      public function hasConstraint(param1:Constraint) : Boolean
      {
         var _loc2_:int = int(this.m_constraints.length);
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            if(param1 == this.m_constraints[_loc3_])
            {
               return true;
            }
            _loc3_++;
         }
         return false;
      }
      
      public function hasConstraintWith(param1:RigidBody, param2:int = 1) : Boolean
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:Constraint = null;
         if(this.m_constraints != null)
         {
            _loc3_ = 0;
            _loc4_ = int(this.m_constraints.length);
            _loc5_ = 0;
            while(_loc5_ < _loc4_)
            {
               _loc6_ = this.m_constraints[_loc5_];
               if(_loc6_.getBodyA() == this && _loc6_.getBodyB() == param1 || _loc6_.getBodyB() == this && _loc6_.getBodyA() == param1)
               {
                  if(++_loc3_ == param2)
                  {
                     return true;
                  }
               }
               _loc5_++;
            }
         }
         return false;
      }
      
      public function getConstraint(param1:int) : Constraint
      {
         if(param1 < 0 || param1 >= this.m_constraints.length)
         {
            return null;
         }
         return this.m_constraints[param1];
      }
      
      public function constraintCount() : int
      {
         return this.m_constraints.length;
      }
      
      public function addJoint(param1:PffJoint) : void
      {
         this.m_joints.push(param1);
      }
      
      public function removeJoint(param1:PffJoint) : void
      {
         var _loc2_:int = int(this.m_joints.length);
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            if(param1 == this.m_joints[_loc3_])
            {
               this.m_joints[_loc3_] = this.m_joints[_loc2_ - 1];
               this.m_joints.pop();
               return;
            }
            _loc3_++;
         }
      }
      
      public function getJoint(param1:int) : PffJoint
      {
         if(param1 < 0 || param1 >= this.m_joints.length)
         {
            return null;
         }
         return this.m_joints[param1];
      }
      
      public function jointCount() : int
      {
         return int(this.m_joints.length);
      }
      
      public function clearJoints() : void
      {
         this.m_joints = new Array();
      }
      
      public function isLinkedToBody(param1:RigidBody) : Boolean
      {
         var _loc4_:PffJoint = null;
         var _loc2_:int = this.jointCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getJoint(_loc3_);
            if(param1 == _loc4_.getBodyA() || param1 == _loc4_.getBodyB())
            {
               return true;
            }
            _loc3_++;
         }
         return false;
      }
      
      public function addSpring(param1:PffSpring) : void
      {
         this.m_springs.push(param1);
      }
      
      public function springCount() : int
      {
         return this.m_springs.length;
      }
      
      public function getSpring(param1:int) : PffSpring
      {
         if(param1 < 0 || param1 >= this.m_springs.length)
         {
            return null;
         }
         return this.m_springs[param1];
      }
      
      public function getSpringForces(param1:Point) : Number
      {
         var _loc6_:PffSpring = null;
         var _loc7_:Point = null;
         var _loc8_:Point = null;
         var _loc2_:Point = new Point(0,0);
         var _loc3_:Number = 0;
         var _loc4_:int = this.springCount();
         var _loc5_:int = 0;
         while(_loc5_ < _loc4_)
         {
            _loc6_ = this.getSpring(_loc5_);
            if(_loc6_.getBodyA() == this)
            {
               _loc7_ = _loc6_.getForceA();
               _loc8_ = _loc6_.getWorldPointA();
            }
            else
            {
               _loc7_ = _loc6_.getForceB();
               _loc8_ = _loc6_.getWorldPointB();
            }
            _loc2_ = _loc2_.add(_loc7_);
            _loc3_ += PffUtils.cross(_loc8_.subtract(this.m_pos),_loc7_);
            _loc5_++;
         }
         param1.x = _loc2_.x;
         param1.y = _loc2_.y;
         return _loc3_;
      }
      
      public function removeSpring(param1:PffSpring) : void
      {
         var _loc5_:PffSpring = null;
         var _loc2_:int = this.springCount();
         var _loc3_:Boolean = false;
         var _loc4_:int = 0;
         while(_loc4_ < _loc2_)
         {
            _loc5_ = this.getSpring(_loc4_);
            if(_loc5_ == param1)
            {
               _loc3_ = true;
               this.m_springs[_loc4_] = this.m_springs[_loc2_ - 1];
               this.m_springs.pop();
               if(_loc5_.getBodyA() == this)
               {
                  _loc5_.setBodyA(null);
               }
               else
               {
                  _loc5_.setBodyB(null);
               }
               break;
            }
            _loc4_++;
         }
      }
      
      public function removeAllSprings() : void
      {
         while(this.springCount() > 0)
         {
            this.removeSpring(this.getSpring(0));
         }
         this.m_springs = new Array();
      }
      
      public function addAngularSpring(param1:PffAngularSpring) : void
      {
         this.m_angularSprings.push(param1);
      }
      
      public function removeAngularSpring(param1:PffAngularSpring) : void
      {
         var _loc5_:PffAngularSpring = null;
         var _loc2_:int = this.angularSpringCount();
         var _loc3_:Boolean = false;
         var _loc4_:int = 0;
         while(_loc4_ < _loc2_)
         {
            _loc5_ = this.getAngularSpring(_loc4_);
            if(_loc5_ == param1)
            {
               _loc3_ = true;
               this.m_angularSprings[_loc4_] = this.m_angularSprings[_loc2_ - 1];
               this.m_angularSprings.pop();
               if(_loc5_.getBodyA() == this)
               {
                  _loc5_.setBodyA(null);
               }
               else
               {
                  _loc5_.setBodyB(null);
               }
               break;
            }
            _loc4_++;
         }
      }
      
      public function angularSpringCount() : int
      {
         return this.m_angularSprings.length;
      }
      
      public function getAngularSpring(param1:int) : PffAngularSpring
      {
         if(param1 < 0 || param1 >= this.m_angularSprings.length)
         {
            return null;
         }
         return this.m_angularSprings[param1];
      }
      
      public function removeAllAngularSprings() : void
      {
         while(this.angularSpringCount() > 0)
         {
            this.removeAngularSpring(this.getAngularSpring(0));
         }
         this.m_angularSprings = new Array();
      }
      
      public function getAngularSpringTorque() : Number
      {
         var _loc4_:PffAngularSpring = null;
         var _loc1_:Number = 0;
         var _loc2_:int = this.angularSpringCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getAngularSpring(_loc3_);
            if(_loc4_.getBodyA() == this)
            {
               _loc1_ += _loc4_.getTorqueA();
            }
            else
            {
               _loc1_ += _loc4_.getTorqueB();
            }
            _loc3_++;
         }
         return _loc1_;
      }
      
      override public function getType() : uint
      {
         return kTypeBody;
      }
      
      public function getWorld() : PffWorld
      {
         return this.m_world;
      }
      
      public function setWorld(param1:PffWorld) : void
      {
         this.m_world = param1;
      }
      
      public function setDensity(param1:Number) : void
      {
         this.m_moi = param1 / this.m_density * this.m_moi;
         this.m_density = param1;
         this.m_mass = this.m_density * this.m_area;
      }
      
      public function getCollisionSpace() : int
      {
         return this.m_collisionSpace;
      }
      
      public function setCollisionSpace(param1:int) : void
      {
         this.m_collisionSpace = param1;
      }
      
      public function getDensity() : Number
      {
         return this.m_density;
      }
      
      public function getCenterOfMass() : Point
      {
         return this.m_com.clone();
      }
      
      public function setCoefficientOfRestitution(param1:Number) : *
      {
         this.m_cor = param1;
      }
      
      public function getCoefficientOfRestitution() : Number
      {
         return this.m_cor;
      }
      
      public function setCoefficientOfFriction(param1:Number) : void
      {
         this.m_cof = param1;
      }
      
      public function getCoefficientOfFriction() : Number
      {
         return this.m_cof;
      }
      
      public function setPosition(param1:Point) : void
      {
         this.m_pos = param1;
         this.setMatrixValid(false);
         this.setInvMatrixValid(false);
      }
      
      public function getPosition() : Point
      {
         return this.m_pos.clone();
      }
      
      public function setVelocity(param1:Point) : *
      {
         this.m_vel = param1.clone();
         this.updateIsSleeper();
      }
      
      public function getVelocity() : Point
      {
         return this.m_vel.clone();
      }
      
      public function setAngle(param1:Number) : void
      {
         this.m_angle = param1;
         this.setMatrixValid(false);
         this.setInvMatrixValid(false);
      }
      
      public function getAngle() : Number
      {
         return this.m_angle;
      }
      
      public function setAngularVelocity(param1:Number) : void
      {
         this.m_angleVel = param1;
         this.updateIsSleeper();
      }
      
      public function getAngularVelocity() : Number
      {
         return this.m_angleVel;
      }
      
      public function getMomentOfInertia() : Number
      {
         return this.m_moi;
      }
      
      public function getArea() : Number
      {
         return this.m_area;
      }
      
      public function getMass() : Number
      {
         return this.m_mass;
      }
      
      public function setForce(param1:Point) : void
      {
         if(!this.m_nonMoving)
         {
            this.m_force = param1.clone();
         }
      }
      
      public function getForce() : Point
      {
         return this.m_force.clone();
      }
      
      public function setTorque(param1:Number) : void
      {
         if(!this.m_nonMoving)
         {
            this.m_torque = param1;
         }
      }
      
      public function getTorque() : Number
      {
         return this.m_torque;
      }
      
      public function addTorque(param1:Number) : void
      {
         if(!this.m_nonMoving)
         {
            this.m_torque += param1;
         }
      }
      
      public function setAppliedTorque(param1:Number) : void
      {
         this.m_appliedTorque = param1;
      }
      
      public function getAppliedTorque() : Number
      {
         return this.m_appliedTorque;
      }
      
      public function setAppliedForce(param1:Point) : void
      {
         this.m_appliedForce = param1.clone();
      }
      
      public function getAppliedForce() : Point
      {
         return this.m_appliedForce.clone();
      }
      
      public function setObjectDamping(param1:Number) : void
      {
         this.m_objDamping = param1;
      }
      
      public function getObjectDamping() : Number
      {
         return this.m_objDamping;
      }
      
      public function getObjectBounds() : Rectangle
      {
         return this.m_objBounds.clone();
      }
      
      public function getCounter() : int
      {
         return this.m_counter;
      }
      
      public function setCounter(param1:int) : void
      {
         this.m_counter = param1;
      }
      
      public function incCounter() : void
      {
         ++this.m_counter;
      }
      
      public function getStep() : int
      {
         return this.m_Step;
      }
      
      public function setStep(param1:int) : void
      {
         this.m_Step = param1;
      }
      
      public function isNonMoving() : Boolean
      {
         return this.m_nonMoving;
      }
      
      public function isSleeper() : Boolean
      {
         return this.m_isSleeper;
      }
      
      public function setSleeper(param1:Boolean = true) : void
      {
         this.m_isSleeper = param1;
      }
      
      public function objToWorld(param1:Point) : Point
      {
         return this.getMatrix().transformPoint(param1);
      }
      
      private function matrixValid() : Boolean
      {
         return this.m_matValid;
      }
      
      private function setMatrixValid(param1:Boolean) : void
      {
         this.m_matValid = param1;
      }
      
      private function invMatrixValid() : Boolean
      {
         return this.m_invMatValid;
      }
      
      private function setInvMatrixValid(param1:Boolean) : void
      {
         this.m_invMatValid = param1;
      }
      
      public function getWorldBounds() : Rectangle
      {
         var _loc1_:Rectangle = this.getObjectBounds();
         return PffUtils.transformRectangle(_loc1_,this.getMatrix());
      }
      
      public function getWorldMovingBounds(param1:Number) : Rectangle
      {
         var _loc5_:Point = null;
         var _loc6_:Point = null;
         var _loc7_:Point = null;
         var _loc2_:Rectangle = this.getWorldBounds();
         var _loc3_:Rectangle = _loc2_.clone();
         var _loc4_:int = 0;
         while(_loc4_ < 4)
         {
            _loc5_ = PffUtils.getRectanglePoint(_loc2_,_loc4_);
            _loc6_ = this.getVelocityAtPoint(_loc5_);
            _loc7_ = _loc5_.add(PffUtils.scaleVec(_loc6_,param1));
            PffUtils.addPointToRectangle(_loc3_,_loc7_);
            _loc4_++;
         }
         return _loc3_;
      }
      
      private function getVertexEdgeNormal(param1:int, param2:int, param3:RigidBody, param4:int, param5:int) : Point
      {
         var _loc6_:Point = new Point();
         var _loc7_:Matrix = this.getMatrix();
         _loc7_.concat(param3.getInvMatrix());
         var _loc8_:Point = _loc7_.transformPoint(this.getBoundaryPoint(param1,param2 - 1));
         var _loc9_:Point = _loc7_.transformPoint(this.getBoundaryPoint(param1,param2));
         var _loc10_:Point = _loc7_.transformPoint(this.getBoundaryPoint(param1,param2 + 1));
         var _loc11_:Point = param3.getBoundaryPoint(param4,param5);
         var _loc12_:Point = param3.getBoundaryPoint(param4,param5 + 1);
         var _loc13_:Point = _loc8_.subtract(_loc9_);
         var _loc14_:Point = _loc10_.subtract(_loc9_);
         var _loc15_:Point = _loc12_.subtract(_loc11_);
         var _loc16_:Point = PffUtils.zCross(_loc15_);
         var _loc17_:int = PffUtils.FPSign(PffUtils.dot(_loc13_,_loc16_),0.001);
         var _loc18_:int = PffUtils.FPSign(PffUtils.dot(_loc14_,_loc16_),0.001);
         if(_loc17_ > 0 && _loc18_ > 0)
         {
            _loc6_ = PffUtils.zCross(_loc13_).subtract(PffUtils.zCross(_loc14_));
         }
         else if(_loc17_ > 0)
         {
            _loc6_ = PffUtils.negate(PffUtils.zCross(_loc13_));
         }
         else if(_loc18_ > 0)
         {
            _loc6_ = PffUtils.zCross(_loc14_);
         }
         else
         {
            _loc6_ = PffUtils.negate(PffUtils.zCross(_loc15_));
         }
         PffUtils.normalize(_loc6_);
         return _loc6_;
      }
      
      public function getVertexVertexNormal(param1:int, param2:int, param3:RigidBody, param4:int, param5:int) : Point
      {
         var _loc22_:Point = null;
         var _loc23_:Point = null;
         var _loc24_:Point = null;
         var _loc25_:Boolean = false;
         var _loc6_:Point = new Point();
         var _loc7_:Number = 0;
         var _loc8_:Matrix = this.getMatrix();
         var _loc9_:Matrix = param3.getMatrix();
         var _loc10_:Point = _loc8_.transformPoint(this.getBoundaryPoint(param1,param2 - 1));
         var _loc11_:Point = _loc8_.transformPoint(this.getBoundaryPoint(param1,param2));
         var _loc12_:Point = _loc8_.transformPoint(this.getBoundaryPoint(param1,param2 + 1));
         var _loc13_:Point = _loc9_.transformPoint(param3.getBoundaryPoint(param4,param5 + 1));
         var _loc14_:Point = _loc9_.transformPoint(param3.getBoundaryPoint(param4,param5));
         var _loc15_:Point = _loc9_.transformPoint(param3.getBoundaryPoint(param4,param5 - 1));
         var _loc16_:Point = _loc10_.subtract(_loc11_);
         var _loc17_:Point = _loc12_.subtract(_loc11_);
         var _loc18_:Point = _loc13_.subtract(_loc14_);
         var _loc19_:Point = _loc15_.subtract(_loc14_);
         var _loc20_:Number = _loc16_.length;
         var _loc21_:Number = _loc17_.length;
         _loc16_ = PffUtils.scaleVec(_loc16_,1 / _loc20_);
         _loc17_ = PffUtils.scaleVec(_loc17_,1 / _loc21_);
         _loc20_ = _loc18_.length;
         _loc21_ = _loc19_.length;
         _loc18_ = PffUtils.scaleVec(_loc18_,1 / _loc20_);
         _loc19_ = PffUtils.scaleVec(_loc19_,1 / _loc21_);
         if(PffUtils.FPSign(PffUtils.cross(_loc16_,_loc18_)) == 0 && PffUtils.dot(_loc16_,_loc18_) > 0)
         {
            _loc6_ = PffUtils.negate(PffUtils.zCross(_loc16_));
         }
         else if(PffUtils.FPSign(PffUtils.cross(_loc17_,_loc19_)) == 0 && PffUtils.dot(_loc17_,_loc19_) > 0)
         {
            _loc6_ = PffUtils.zCross(_loc17_);
         }
         else
         {
            _loc22_ = _loc16_.add(_loc17_);
            _loc23_ = _loc18_.add(_loc19_);
            PffUtils.normalize(_loc22_);
            PffUtils.normalize(_loc23_);
            _loc24_ = _loc22_.add(_loc23_);
            _loc7_ = _loc24_.length;
            if(PffUtils.FPSign(_loc7_) == 0)
            {
               _loc24_ = _loc22_.clone();
            }
            else
            {
               _loc24_ = PffUtils.zCross(_loc24_);
            }
            _loc25_ = PffUtils.cross(_loc16_,_loc17_) > 0 ? true : false;
            if(_loc25_)
            {
               _loc6_ = PffUtils.dot(_loc24_,_loc22_) > 0 ? _loc24_ : PffUtils.negate(_loc24_);
            }
            else
            {
               _loc6_ = PffUtils.dot(_loc24_,_loc22_) > 0 ? PffUtils.negate(_loc24_) : _loc24_;
            }
         }
         _loc7_ = _loc6_.length;
         return PffUtils.scaleVec(_loc6_,1 / _loc7_);
      }
      
      public function getPenaltyConstraint(param1:Point, param2:int, param3:int, param4:RigidBody, param5:Array) : Constraint
      {
         var _loc14_:int = 0;
         var _loc15_:Point = null;
         var _loc16_:int = 0;
         var _loc17_:Point = null;
         var _loc18_:Point = null;
         var _loc19_:Number = NaN;
         var _loc20_:Number = NaN;
         var _loc21_:Number = NaN;
         var _loc22_:Number = NaN;
         var _loc23_:Boolean = false;
         var _loc6_:Constraint = null;
         param5[0] = false;
         var _loc7_:Matrix = param4.getInvMatrix();
         var _loc8_:Point = _loc7_.transformPoint(param1);
         var _loc9_:Rectangle = param4.getObjectBounds();
         if(PffUtils.FPCmp(_loc8_.x,_loc9_.left) < 0)
         {
            return null;
         }
         if(PffUtils.FPCmp(_loc8_.x,_loc9_.right) > 0)
         {
            return null;
         }
         if(PffUtils.FPCmp(_loc8_.y,_loc9_.top) < 0)
         {
            return null;
         }
         if(PffUtils.FPCmp(_loc8_.y,_loc9_.bottom) > 0)
         {
            return null;
         }
         var _loc10_:Point = new Point();
         var _loc11_:Number = PffUtils.FLT_MAX;
         var _loc12_:int = -1;
         var _loc13_:int = -1;
         switch(param4.getGeometryType())
         {
            case kGeomBox:
               param5[0] = true;
               _loc12_ = 0;
               _loc14_ = param4.boundaryPointCount(0);
               _loc15_ = param4.getBoundaryPoint(0,-1);
               _loc16_ = 0;
               while(_loc16_ < _loc14_)
               {
                  _loc17_ = _loc15_;
                  _loc15_ = param4.getBoundaryPoint(0,_loc16_);
                  _loc18_ = _loc15_.subtract(_loc17_);
                  _loc19_ = PffUtils.distanceToLine(_loc8_,_loc17_,_loc18_);
                  if(_loc19_ < _loc11_)
                  {
                     _loc11_ = _loc19_;
                     _loc13_ = _loc16_;
                     if(_loc8_ == _loc17_)
                     {
                        _loc10_ = this.getVertexVertexNormal(param2,param3,param4,0,_loc16_);
                     }
                     else if(_loc8_ == _loc15_)
                     {
                        _loc10_ = this.getVertexVertexNormal(param2,param3,param4,0,(_loc16_ + 1) % _loc14_);
                     }
                     else
                     {
                        _loc10_ = this.getVertexEdgeNormal(param2,param3,param4,0,_loc16_ - 1);
                     }
                  }
                  _loc16_++;
               }
               PffUtils.normalize(_loc10_);
               break;
            case kGeomGeometry:
         }
         if(param5[0])
         {
            _loc10_ = PffUtils.transformVec(param4.getMatrix(),_loc10_);
            _loc20_ = PffUtils.dot(this.getVelocityAtPoint(param1).subtract(param4.getVelocityAtPoint(param1)),_loc10_);
            _loc21_ = _loc11_ / this.getWorld().getStepSize();
            if(PffUtils.FPSign(_loc11_) == 0)
            {
               _loc22_ = this.getCoefficientOfRestitution();
               if(param4.getCoefficientOfRestitution() < _loc22_)
               {
                  _loc22_ = param4.getCoefficientOfRestitution();
               }
               _loc23_ = false;
               _loc21_ = -_loc22_ * _loc20_;
               if(-_loc20_ < PffUtils.kContactThreshholdVelocity)
               {
                  _loc23_ = true;
                  _loc21_ = 0;
               }
               _loc6_ = new Constraint(this,param4,0,param1,_loc10_);
               _loc6_.setTargetVelocity(_loc21_);
               _loc6_.setCurrentVelocity(_loc20_);
               _loc6_.setContact(_loc23_);
            }
            else
            {
               _loc6_ = new Constraint(this,param4,0,param1,_loc10_);
               _loc6_.setTargetVelocity(_loc21_);
               _loc6_.setCurrentVelocity(_loc20_);
               _loc6_.setPenalty(true);
            }
         }
         return _loc6_;
      }
      
      public function boxCollideBox(param1:RigidBody) : Constraint
      {
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc22_:Constraint = null;
         var _loc23_:Point = null;
         var _loc24_:Point = null;
         var _loc25_:Number = NaN;
         var _loc26_:Number = NaN;
         var _loc27_:Number = NaN;
         var _loc28_:Number = NaN;
         var _loc29_:int = 0;
         var _loc30_:int = 0;
         var _loc31_:Number = NaN;
         var _loc32_:Number = NaN;
         var _loc33_:Number = NaN;
         var _loc34_:Number = NaN;
         var _loc35_:Number = NaN;
         var _loc36_:Point = null;
         var _loc37_:Point = null;
         var _loc38_:Point = null;
         var _loc39_:Point = null;
         var _loc40_:Point = null;
         var _loc41_:Number = NaN;
         var _loc42_:Number = NaN;
         var _loc43_:Number = NaN;
         var _loc44_:Number = NaN;
         var _loc45_:Number = NaN;
         var _loc46_:Number = NaN;
         var _loc47_:Number = NaN;
         var _loc48_:Matrix = null;
         var _loc49_:Constraint = null;
         var _loc2_:Point = null;
         var _loc3_:Point = null;
         var _loc9_:Point = null;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:Constraint = null;
         if(this.isNonMoving() && param1.isNonMoving())
         {
            return null;
         }
         var _loc13_:Constraint = null;
         var _loc14_:Matrix = param1.getMatrix();
         _loc14_.concat(this.getInvMatrix());
         var _loc15_:Point = PffUtils.transformVec(this.getInvMatrix(),this.getVelocity());
         var _loc16_:Point = PffUtils.transformVec(this.getInvMatrix(),param1.getVelocity());
         var _loc17_:Point = this.getInvMatrix().transformPoint(param1.getPosition());
         var _loc18_:Rectangle = param1.getObjectBounds();
         var _loc19_:* = this.getObjectBounds();
         var _loc20_:Number = this.getWorld().getStepSize();
         var _loc21_:int = 0;
         while(_loc21_ < 4)
         {
            _loc22_ = null;
            _loc23_ = _loc14_.transformPoint(PffUtils.getRectanglePoint(_loc18_,_loc21_));
            _loc2_ = _loc16_.add(PffUtils.scaleVec(PffUtils.zCross(_loc23_.subtract(_loc17_)),param1.getAngularVelocity())).subtract(_loc15_.add(PffUtils.scaleVec(PffUtils.zCross(_loc23_),this.getAngularVelocity())));
            _loc24_ = _loc23_.add(PffUtils.scaleVec(_loc2_,_loc20_));
            if(_loc23_.x < _loc24_.x)
            {
               _loc25_ = _loc23_.x;
               _loc26_ = _loc24_.x;
            }
            else
            {
               _loc25_ = _loc24_.x;
               _loc26_ = _loc23_.x;
            }
            if(PffUtils.FPCmp(_loc26_,_loc19_.left) >= 0)
            {
               if(PffUtils.FPCmp(_loc25_,_loc19_.right) <= 0)
               {
                  if(_loc23_.y < _loc24_.y)
                  {
                     _loc27_ = _loc23_.y;
                     _loc28_ = _loc24_.y;
                  }
                  else
                  {
                     _loc27_ = _loc24_.y;
                     _loc28_ = _loc23_.y;
                  }
                  if(PffUtils.FPCmp(_loc28_,_loc19_.top) >= 0)
                  {
                     if(PffUtils.FPCmp(_loc27_,_loc19_.bottom) <= 0)
                     {
                        _loc29_ = PffUtils.FPCmp(_loc23_.x,_loc19_.right);
                        _loc30_ = PffUtils.FPCmp(_loc23_.x,_loc19_.left);
                        if(_loc29_ >= 0 || _loc30_ <= 0)
                        {
                           if(_loc29_ >= 0)
                           {
                              _loc7_ = _loc23_.x - _loc19_.right;
                              _loc8_ = _loc19_.right - _loc24_.x;
                           }
                           else
                           {
                              _loc7_ = _loc19_.left - _loc23_.x;
                              _loc8_ = _loc24_.x - _loc19_.left;
                           }
                           if(PffUtils.FPSign(_loc8_) >= 0)
                           {
                              _loc6_ = 0;
                              if(PffUtils.FPSign(_loc7_ + _loc8_) != 0)
                              {
                                 _loc6_ = _loc7_ / (_loc7_ + _loc8_);
                              }
                              _loc9_ = _loc23_.add(PffUtils.scaleVec(_loc24_.subtract(_loc23_),_loc6_));
                              _loc10_ = PffUtils.FPCmp(_loc9_.y,_loc19_.top);
                              _loc11_ = PffUtils.FPCmp(_loc9_.y,_loc19_.bottom);
                              if(_loc10_ >= 0 && _loc11_ <= 0)
                              {
                                 _loc3_ = param1.getVertexEdgeNormal(0,_loc21_,this,0,_loc29_ >= 0 ? 2 : 0);
                                 _loc22_ = new Constraint(param1,this,_loc6_,_loc9_,_loc3_);
                                 _loc22_.updateVelocities();
                              }
                           }
                        }
                        else
                        {
                           _loc31_ = _loc23_.y - _loc19_.top;
                           _loc32_ = _loc19_.bottom - _loc23_.y;
                           if(PffUtils.FPSign(_loc31_) > 0 && PffUtils.FPSign(_loc32_) > 0)
                           {
                              _loc33_ = 0;
                              _loc34_ = _loc23_.x - _loc19_.left;
                              _loc35_ = _loc19_.right - _loc23_.x;
                              if(_loc34_ < _loc35_)
                              {
                                 _loc4_ = _loc34_;
                                 _loc33_ = _loc34_ / _loc20_;
                                 _loc3_ = new Point(1,0);
                              }
                              else
                              {
                                 _loc4_ = _loc35_;
                                 _loc33_ = _loc35_ / _loc20_;
                                 _loc3_ = new Point(-1,0);
                              }
                              if(_loc31_ < _loc32_)
                              {
                                 if(_loc31_ < _loc4_)
                                 {
                                    _loc33_ = _loc31_ / _loc20_;
                                    _loc3_ = new Point(0,1);
                                 }
                              }
                              else if(_loc32_ < _loc4_)
                              {
                                 _loc33_ = _loc32_ / _loc20_;
                                 _loc3_ = new Point(0,-1);
                              }
                              _loc36_ = _loc14_.transformPoint(PffUtils.getRectanglePoint(_loc18_,_loc21_ - 1));
                              _loc37_ = _loc14_.transformPoint(PffUtils.getRectanglePoint(_loc18_,_loc21_ + 1));
                              _loc38_ = _loc36_.subtract(_loc23_);
                              _loc39_ = _loc37_.subtract(_loc23_);
                              PffUtils.normalize(_loc38_);
                              PffUtils.normalize(_loc39_);
                              _loc40_ = _loc38_.add(_loc39_);
                              PffUtils.normalize(_loc40_);
                              if(PffUtils.FPSign(PffUtils.dot(_loc40_,_loc3_)) > 0)
                              {
                                 _loc4_ = PffUtils.FLT_MAX;
                                 _loc5_ = PffUtils.FLT_MAX;
                                 if(PffUtils.FPSign(_loc40_.x) != 0)
                                 {
                                    _loc43_ = _loc40_.x > 0 ? Number(_loc19_.right) : Number(_loc19_.left);
                                    _loc6_ = (_loc43_ - _loc23_.x) / _loc40_.x;
                                    _loc44_ = _loc23_.y + _loc6_ * _loc40_.y;
                                    _loc41_ = Point.distance(_loc23_,new Point(_loc43_,_loc44_)) / _loc20_;
                                 }
                                 if(PffUtils.FPSign(_loc40_.y) != 0)
                                 {
                                    _loc45_ = _loc40_.y > 0 ? Number(_loc19_.bottom) : Number(_loc19_.top);
                                    _loc6_ = (_loc45_ - _loc23_.y) / _loc40_.y;
                                    _loc46_ = _loc23_.x + _loc6_ * _loc40_.x;
                                    _loc47_ = Point.distance(_loc23_,new Point(_loc46_,_loc45_));
                                    _loc42_ = _loc47_ / _loc20_;
                                 }
                                 _loc3_ = PffUtils.negate(_loc40_);
                                 _loc33_ = _loc41_ < _loc42_ ? _loc41_ : _loc42_;
                              }
                              _loc22_ = new Constraint(this,param1,0,_loc23_,_loc3_);
                              _loc22_.setPenalty(true);
                              _loc22_.setTargetVelocity(_loc33_);
                           }
                        }
                        _loc29_ = PffUtils.FPCmp(_loc23_.y,_loc19_.bottom);
                        _loc30_ = PffUtils.FPCmp(_loc23_.y,_loc19_.top);
                        if(_loc29_ >= 0 || _loc30_ <= 0)
                        {
                           if(_loc29_ >= 0)
                           {
                              _loc7_ = _loc23_.y - _loc19_.bottom;
                              _loc8_ = _loc19_.bottom - _loc24_.y;
                           }
                           else
                           {
                              _loc7_ = _loc19_.top - _loc23_.y;
                              _loc8_ = _loc24_.y - _loc19_.top;
                           }
                           if(PffUtils.FPSign(_loc8_) >= 0)
                           {
                              _loc6_ = 0;
                              if(PffUtils.FPSign(_loc7_ + _loc8_) != 0)
                              {
                                 _loc6_ = _loc7_ / (_loc7_ + _loc8_);
                              }
                              _loc9_ = _loc23_.add(PffUtils.scaleVec(_loc24_.subtract(_loc23_),_loc6_));
                              _loc10_ = PffUtils.FPCmp(_loc9_.x,_loc19_.left);
                              _loc11_ = PffUtils.FPCmp(_loc9_.x,_loc19_.right);
                              if(_loc10_ >= 0 && _loc11_ <= 0)
                              {
                                 _loc3_ = param1.getVertexEdgeNormal(0,_loc21_,this,0,_loc29_ >= 0 ? 3 : 1);
                                 _loc12_ = new Constraint(param1,this,_loc6_,_loc9_,_loc3_);
                                 _loc12_.updateVelocities();
                                 _loc12_.setNext(_loc22_);
                                 _loc22_ = _loc12_;
                              }
                           }
                        }
                        if(_loc22_ != null)
                        {
                           _loc48_ = this.getMatrix();
                           _loc12_ = _loc22_;
                           while(_loc22_ != null)
                           {
                              _loc49_ = _loc22_.getNext();
                              _loc22_.setCollisionPoint(_loc48_.transformPoint(_loc22_.getCollisionPoint()));
                              _loc22_.setNormal(PffUtils.transformVec(_loc48_,_loc22_.getNormal()));
                              _loc22_.setNext(_loc13_);
                              _loc13_ = _loc22_;
                              _loc22_ = _loc49_;
                           }
                        }
                     }
                  }
               }
            }
            _loc21_++;
         }
         return _loc13_;
      }
      
      public function circleCollideCircle(param1:RigidBody) : Constraint
      {
         var _loc13_:Point = null;
         var _loc14_:Number = NaN;
         var _loc15_:Point = null;
         var _loc16_:Point = null;
         var _loc17_:Number = NaN;
         var _loc18_:* = undefined;
         var _loc19_:Number = NaN;
         var _loc20_:Number = NaN;
         var _loc21_:Number = NaN;
         var _loc22_:Array = null;
         var _loc23_:int = 0;
         var _loc24_:int = 0;
         var _loc25_:Point = null;
         var _loc2_:Constraint = null;
         var _loc3_:Point = null;
         var _loc4_:Constraint = null;
         var _loc5_:Point = null;
         var _loc6_:Point = this.getPosition();
         var _loc7_:Point = this.getVelocity();
         var _loc8_:Point = param1.getPosition();
         var _loc9_:* = param1.getVelocity();
         var _loc10_:Number = this.getWorld().getStepSize();
         var _loc11_:Number = Point.distance(_loc6_,_loc8_);
         var _loc12_:Number = this.getRadius() + param1.getRadius();
         if(PffUtils.FPCmp(_loc11_,_loc12_) < 0)
         {
            _loc13_ = _loc8_.subtract(_loc6_);
            PffUtils.normalize(_loc13_,this.getRadius());
            _loc3_ = _loc6_.add(_loc13_);
            _loc5_ = PffUtils.scaleVec(_loc13_,-(1 / this.getRadius()));
            _loc4_ = new Constraint(this,param1,0,_loc3_,_loc5_);
            _loc4_.setPenalty(true);
            _loc14_ = (_loc12_ - _loc11_) / _loc10_;
            _loc4_.setTargetVelocity(_loc14_);
            _loc4_.setNext(_loc2_);
            _loc2_ = _loc4_;
         }
         else
         {
            _loc8_ = PffUtils.negate(_loc6_);
            _loc9_ = PffUtils.negate(_loc7_);
            _loc15_ = _loc8_.clone();
            _loc16_ = _loc8_.add(PffUtils.scaleVec(_loc9_,_loc10_));
            _loc17_ = _loc16_.x - _loc15_.x;
            _loc18_ = _loc16_.y - _loc15_.y;
            _loc19_ = _loc17_ * _loc17_ + _loc18_ * _loc18_;
            _loc20_ = 2 * (_loc15_.x * _loc17_ + _loc15_.y * _loc18_);
            _loc21_ = _loc15_.x * _loc15_.x + _loc15_.y * _loc15_.y - _loc12_ * _loc12_;
            _loc22_ = new Array();
            _loc23_ = PffUtils.quadraticRoots(_loc19_,_loc20_,_loc21_,_loc22_);
            _loc24_ = 0;
            while(_loc24_ < _loc23_)
            {
               if(PffUtils.FPSign(_loc22_[_loc24_]) >= 0 && PffUtils.FPCmp(_loc22_[_loc24_],1) <= 0)
               {
                  _loc25_ = _loc15_.add(PffUtils.scaleVec(_loc16_.subtract(_loc15_),_loc22_[_loc24_]));
                  _loc3_ = _loc25_.clone();
                  PffUtils.normalize(_loc3_,this.getRadius());
                  _loc3_ = _loc3_.add(_loc6_);
                  _loc5_ = PffUtils.negate(_loc8_);
                  PffUtils.normalize(_loc5_);
                  _loc4_ = new Constraint(this,param1,_loc22_[_loc24_],_loc3_,_loc5_);
                  _loc4_.setNext(_loc2_);
                  _loc2_ = _loc4_;
               }
               _loc24_++;
            }
         }
         return _loc2_;
      }
      
      public function createConstraintFromCollision(param1:RigidBody, param2:Point, param3:Point, param4:Number) : Constraint
      {
         var _loc7_:Number = NaN;
         var _loc8_:Boolean = false;
         var _loc9_:Number = NaN;
         var _loc5_:Constraint = null;
         var _loc6_:Number = PffUtils.dot(this.getVelocityAtPoint(param2).subtract(param1.getVelocityAtPoint(param2)),param3);
         if(PffUtils.FPSign(_loc6_) <= 0)
         {
            _loc7_ = 0;
            _loc8_ = true;
            if(-_loc6_ > PffUtils.kContactThreshholdVelocity)
            {
               _loc8_ = false;
               _loc7_ = this.getCoefficientOfRestitution();
               if(param1.getCoefficientOfRestitution() < _loc7_)
               {
                  _loc7_ = param1.getCoefficientOfRestitution();
               }
            }
            _loc9_ = -_loc7_ * _loc6_;
            _loc5_ = new Constraint(this,param1,param4,param2,param3);
            _loc5_.setTargetVelocity(_loc9_);
            _loc5_.setContact(_loc8_);
         }
         return _loc5_;
      }
      
      public function circleCollideBody(param1:RigidBody) : Constraint
      {
         var _loc6_:Point = null;
         var _loc7_:Point = null;
         var _loc8_:Point = null;
         var _loc9_:Point = null;
         var _loc10_:Number = NaN;
         var _loc11_:Constraint = null;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:Point = null;
         var _loc16_:Point = null;
         var _loc17_:Point = null;
         var _loc18_:Point = null;
         var _loc19_:Number = NaN;
         var _loc20_:Number = NaN;
         var _loc21_:Number = NaN;
         var _loc22_:Point = null;
         var _loc30_:Rectangle = null;
         var _loc31_:int = 0;
         var _loc32_:int = 0;
         var _loc2_:Constraint = null;
         var _loc3_:Point = null;
         var _loc4_:Number = 0;
         var _loc5_:Point = null;
         var _loc23_:Number = 0;
         var _loc24_:Number = this.getWorld().getStepSize();
         var _loc25_:Point = this.getPosition();
         var _loc26_:Point = PffUtils.scaleVec(this.getVelocity(),_loc24_);
         var _loc27_:Rectangle = this.getObjectBounds();
         _loc27_.offsetPoint(_loc25_);
         var _loc28_:int = param1.boundaryCount();
         var _loc29_:Matrix = param1.getMatrix();
         _loc12_ = 0;
         while(_loc12_ < _loc28_)
         {
            _loc13_ = param1.boundaryPointCount(_loc12_);
            _loc14_ = 0;
            while(_loc14_ < _loc13_)
            {
               _loc15_ = _loc29_.transformPoint(param1.getBoundaryPoint(_loc12_,_loc14_));
               _loc16_ = PffUtils.scaleVec(param1.getVelocityAtPoint(_loc15_),_loc24_).subtract(_loc26_);
               _loc17_ = _loc29_.transformPoint(param1.getBoundaryPoint(_loc12_,_loc14_ + 1));
               _loc18_ = PffUtils.scaleVec(param1.getVelocityAtPoint(_loc17_),_loc24_).subtract(_loc26_);
               _loc30_ = new Rectangle(_loc15_.x,_loc15_.y);
               PffUtils.addPointToRectangle(_loc30_,_loc17_);
               PffUtils.addPointToRectangle(_loc30_,_loc15_.add(_loc16_));
               PffUtils.addPointToRectangle(_loc30_,_loc17_.add(_loc18_));
               PffUtils.insetRectangle(_loc30_,-this.getRadius());
               if(PffUtils.rectangleContainsPoint(_loc30_,_loc25_))
               {
                  _loc19_ = PffUtils.signedDistanceToLine(_loc25_,_loc15_,_loc17_.subtract(_loc15_)) - this.getRadius();
                  _loc20_ = PffUtils.signedDistanceToLine(_loc25_,_loc15_.add(_loc16_),_loc17_.add(_loc18_).subtract(_loc15_.add(_loc16_))) - this.getRadius();
                  _loc31_ = PffUtils.FPSign(_loc19_);
                  _loc32_ = PffUtils.FPSign(_loc20_);
                  if(_loc31_ == 0 || _loc32_ == 0)
                  {
                     if(_loc32_ == 0)
                     {
                        _loc15_ = _loc15_.add(_loc16_);
                        _loc17_ = _loc17_.add(_loc18_);
                     }
                     _loc3_ = new Point();
                     _loc4_ = PffUtils.nearPointOnLine(_loc25_,_loc15_,_loc17_,_loc3_);
                     _loc5_ = new Point();
                     if(PffUtils.FPSign(_loc4_) == 0)
                     {
                        _loc6_ = _loc29_.transformPoint(param1.getBoundaryPoint(_loc12_,_loc14_ - 1));
                        if(_loc32_ == 0)
                        {
                           _loc7_ = PffUtils.scaleVec(param1.getVelocityAtPoint(_loc6_).subtract(_loc26_),_loc24_);
                           _loc6_ = _loc6_.add(_loc7_);
                        }
                        _loc8_ = PffUtils.negate(PffUtils.zCross(_loc15_.subtract(_loc6_)));
                        _loc9_ = PffUtils.negate(PffUtils.zCross(_loc17_.subtract(_loc15_)));
                        _loc5_ = _loc8_.add(_loc9_);
                        _loc10_ = _loc5_.length;
                        if(PffUtils.FPSign(_loc10_) == 0)
                        {
                           _loc5_ = _loc17_.subtract(_loc15_);
                           PffUtils.normalize(_loc5_);
                        }
                        else
                        {
                           _loc5_ = PffUtils.scaleVec(_loc5_,1 / _loc10_);
                        }
                     }
                     else if(PffUtils.FPSign(_loc4_) > 0 && PffUtils.FPCmp(_loc4_,1) < 0)
                     {
                        _loc5_ = PffUtils.negate(PffUtils.zCross(_loc17_.subtract(_loc15_)));
                        PffUtils.normalize(_loc5_);
                     }
                     _loc23_ = _loc31_ == 0 ? 0 : 1;
                     _loc11_ = this.createConstraintFromCollision(param1,_loc3_,_loc5_,_loc23_);
                     if(_loc11_ != null)
                     {
                        _loc11_.setNext(_loc2_);
                        _loc2_ = _loc11_;
                     }
                  }
                  else if(_loc31_ != _loc32_)
                  {
                     _loc23_ = Math.abs(_loc19_) / (Math.abs(_loc19_) + Math.abs(_loc20_));
                     _loc15_ = _loc15_.add(PffUtils.scaleVec(_loc16_,_loc23_));
                     _loc17_ = _loc17_.add(PffUtils.scaleVec(_loc18_,_loc23_));
                     _loc3_ = new Point();
                     _loc4_ = PffUtils.nearPointOnLine(_loc25_,_loc15_,_loc17_,_loc3_);
                     if(PffUtils.FPSign(_loc4_) == 0)
                     {
                        _loc6_ = _loc29_.transformPoint(param1.getBoundaryPoint(_loc12_,_loc14_ - 1));
                        if(_loc32_ == 0)
                        {
                           _loc7_ = PffUtils.scaleVec(PffUtils.scaleVec(param1.getVelocityAtPoint(_loc6_),_loc24_).subtract(_loc26_),_loc23_);
                           _loc6_ = _loc6_.add(_loc7_);
                        }
                        _loc8_ = PffUtils.negate(PffUtils.zCross(_loc15_.subtract(_loc6_)));
                        _loc9_ = PffUtils.negate(PffUtils.zCross(_loc17_.subtract(_loc15_)));
                        _loc5_ = _loc8_.add(_loc9_);
                        _loc10_ = _loc5_.length;
                        if(PffUtils.FPSign(_loc10_) == 0)
                        {
                           _loc5_ = _loc17_.subtract(_loc15_);
                           PffUtils.normalize(_loc5_);
                        }
                        else
                        {
                           _loc5_ = PffUtils.scaleVec(_loc5_,1 / _loc10_);
                        }
                     }
                     else if(PffUtils.FPSign(_loc4_) > 0 && PffUtils.FPCmp(_loc4_,1) < 0)
                     {
                        _loc5_ = PffUtils.negate(PffUtils.zCross(_loc17_.subtract(_loc15_)));
                        PffUtils.normalize(_loc5_);
                     }
                     if(PffUtils.FPSign(_loc4_) >= 0 && PffUtils.FPCmp(_loc4_,1) < 0)
                     {
                        _loc11_ = this.createConstraintFromCollision(param1,_loc3_,_loc5_,_loc23_);
                        if(_loc11_ != null)
                        {
                           _loc11_.setNext(_loc2_);
                           _loc2_ = _loc11_;
                        }
                     }
                  }
                  else if(_loc31_ < 0)
                  {
                     if(PffUtils.FPSign(_loc19_ + this.getRadius()) > 0)
                     {
                        _loc3_ = new Point();
                        _loc4_ = PffUtils.nearPointOnLine(_loc25_,_loc15_,_loc17_,_loc3_);
                        if(PffUtils.FPSign(_loc4_) > 0 && PffUtils.FPCmp(_loc4_,1) < 0)
                        {
                           _loc5_ = PffUtils.negate(PffUtils.zCross(_loc17_.subtract(_loc15_)));
                           PffUtils.normalize(_loc5_);
                           _loc23_ = 0;
                           _loc22_ = _loc25_.subtract(PffUtils.scaleVec(_loc5_,this.getRadius()));
                           _loc11_ = new Constraint(this,param1,_loc23_,_loc22_,_loc5_);
                           _loc11_.setPenalty(true);
                           _loc21_ = -_loc19_ / _loc24_;
                           _loc11_.setTargetVelocity(_loc21_);
                           _loc11_.setNext(_loc2_);
                           _loc2_ = _loc11_;
                        }
                     }
                  }
               }
               _loc14_++;
            }
            _loc12_++;
         }
         if(_loc2_ == null)
         {
            _loc12_ = 0;
            while(_loc12_ < _loc28_)
            {
               _loc13_ = param1.boundaryPointCount(_loc12_);
               _loc14_ = 0;
               while(_loc14_ < _loc13_)
               {
                  _loc15_ = _loc29_.transformPoint(param1.getBoundaryPoint(_loc12_,_loc14_));
                  _loc16_ = PffUtils.scaleVec(param1.getVelocityAtPoint(_loc15_).subtract(_loc26_),_loc24_);
                  if(PffUtils.rectangleContainsPoint(_loc27_,_loc15_.add(_loc16_)))
                  {
                     _loc19_ = Point.distance(_loc25_,_loc15_) - this.getRadius();
                     if(PffUtils.FPSign(_loc19_) < 0)
                     {
                        _loc23_ = 0;
                        _loc5_ = _loc25_.subtract(_loc15_);
                        PffUtils.normalize(_loc5_);
                        _loc21_ = -_loc19_ / _loc24_;
                        _loc11_ = new Constraint(this,param1,_loc23_,_loc15_,_loc5_);
                        _loc11_.setPenalty(true);
                        _loc11_.setTargetVelocity(_loc21_);
                        _loc11_.setNext(_loc2_);
                        _loc2_ = _loc11_;
                     }
                     else
                     {
                        _loc20_ = Point.distance(_loc25_,_loc15_.add(_loc16_)) - this.getRadius();
                        if(PffUtils.FPSign(_loc20_) < 0)
                        {
                           _loc5_ = _loc25_.subtract(_loc15_);
                           PffUtils.normalize(_loc5_);
                           _loc23_ = _loc19_ / (_loc19_ - _loc20_);
                           _loc22_ = _loc15_.add(PffUtils.scaleVec(_loc16_,_loc23_));
                           _loc11_ = this.createConstraintFromCollision(param1,_loc22_,_loc5_,_loc23_);
                           if(_loc11_ != null)
                           {
                              _loc11_.setNext(_loc2_);
                              _loc2_ = _loc11_;
                           }
                        }
                     }
                  }
                  _loc14_++;
               }
               _loc12_++;
            }
         }
         return _loc2_;
      }
      
      public function collideWithBody(param1:RigidBody) : Constraint
      {
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:Point = null;
         var _loc12_:Point = null;
         var _loc13_:Rectangle = null;
         var _loc14_:Array = null;
         var _loc15_:Boolean = false;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         var _loc18_:int = 0;
         var _loc19_:Point = null;
         var _loc20_:Point = null;
         var _loc21_:Point = null;
         var _loc22_:Point = null;
         var _loc23_:Point = null;
         var _loc24_:Point = null;
         var _loc25_:int = 0;
         var _loc26_:Rectangle = null;
         var _loc27_:Number = NaN;
         var _loc28_:Point = null;
         var _loc29_:Array = null;
         var _loc30_:Boolean = false;
         var _loc31_:Point = null;
         var _loc32_:Point = null;
         var _loc33_:Point = null;
         var _loc34_:Number = NaN;
         var _loc35_:Number = NaN;
         var _loc36_:Point = null;
         var _loc37_:Number = NaN;
         var _loc38_:Number = NaN;
         var _loc39_:int = 0;
         var _loc40_:Number = NaN;
         var _loc41_:Number = NaN;
         if(this.isNonMoving() && param1.isNonMoving())
         {
            return null;
         }
         var _loc2_:Constraint = null;
         var _loc3_:Constraint = null;
         var _loc4_:Matrix = this.getMatrix();
         var _loc5_:Matrix = param1.getMatrix();
         var _loc6_:Number = this.getWorld().getStepSize();
         var _loc7_:int = this.boundaryCount();
         var _loc8_:int = 0;
         while(_loc8_ < _loc7_)
         {
            _loc9_ = this.boundaryPointCount(_loc8_);
            _loc10_ = 0;
            while(_loc10_ < _loc9_)
            {
               _loc11_ = _loc4_.transformPoint(this.getBoundaryPoint(_loc8_,_loc10_));
               _loc12_ = PffUtils.scaleVec(this.getVelocityAtPoint(_loc11_),_loc6_);
               _loc13_ = new Rectangle(_loc11_.x,_loc11_.y);
               PffUtils.addPointToRectangle(_loc13_,_loc11_.add(_loc12_));
               _loc14_ = [false];
               _loc3_ = this.getPenaltyConstraint(_loc11_,_loc8_,_loc10_,param1,_loc14_);
               _loc15_ = Boolean(_loc14_[0]);
               if(_loc15_)
               {
                  if(_loc3_ != null)
                  {
                     _loc3_.setNext(_loc2_);
                     _loc2_ = _loc3_;
                  }
               }
               else
               {
                  _loc16_ = param1.boundaryCount();
                  _loc17_ = 0;
                  while(_loc17_ < _loc16_)
                  {
                     _loc18_ = param1.boundaryPointCount(_loc17_);
                     _loc22_ = _loc5_.transformPoint(param1.getBoundaryPoint(_loc17_,_loc18_ - 1));
                     _loc23_ = PffUtils.scaleVec(param1.getVelocityAtPoint(_loc22_),_loc6_);
                     _loc24_ = _loc22_.add(_loc23_);
                     _loc25_ = 0;
                     while(_loc25_ < _loc18_)
                     {
                        _loc19_ = _loc22_;
                        _loc20_ = _loc23_;
                        _loc21_ = _loc24_;
                        _loc22_ = _loc5_.transformPoint(param1.getBoundaryPoint(_loc17_,_loc25_));
                        _loc23_ = PffUtils.scaleVec(param1.getVelocityAtPoint(_loc22_),_loc6_);
                        _loc24_ = _loc22_.add(_loc23_);
                        _loc26_ = new Rectangle(_loc19_.x,_loc19_.y);
                        PffUtils.addPointToRectangle(_loc26_,_loc21_);
                        PffUtils.addPointToRectangle(_loc26_,_loc22_);
                        PffUtils.addPointToRectangle(_loc26_,_loc24_);
                        if(!PffUtils.rectanglesDisjoint(_loc13_,_loc26_))
                        {
                           _loc27_ = -1;
                           _loc29_ = [false,new Point(0,0)];
                           _loc30_ = PffUtils.intersectMovingLines(_loc11_,_loc12_,_loc19_,_loc20_,_loc22_,_loc23_,_loc29_);
                           if(_loc30_)
                           {
                              _loc27_ = Number(_loc29_[0]);
                              _loc28_ = _loc29_[1];
                              if(PffUtils.FPSign(_loc27_) >= 0)
                              {
                                 if(PffUtils.FPCmp(_loc27_,1) <= 0)
                                 {
                                    _loc31_ = _loc19_.add(PffUtils.scaleVec(_loc20_,_loc27_));
                                    _loc32_ = _loc22_.add(PffUtils.scaleVec(_loc23_,_loc27_));
                                    _loc33_ = _loc32_.subtract(_loc31_);
                                    _loc34_ = PffUtils.dot(_loc28_.subtract(_loc31_),_loc33_);
                                    _loc35_ = PffUtils.dot(_loc28_.subtract(_loc32_),_loc33_);
                                    if(PffUtils.FPSign(_loc34_) >= 0 && PffUtils.FPSign(_loc35_) < 0)
                                    {
                                       if(PffUtils.FPSign(_loc34_) > 0)
                                       {
                                          _loc36_ = PffUtils.zCross(_loc31_.subtract(_loc32_));
                                       }
                                       else
                                       {
                                          _loc36_ = this.getVertexVertexNormal(_loc8_,_loc10_,param1,_loc17_,_loc25_ - 1);
                                       }
                                       _loc37_ = _loc36_.length;
                                       if(PffUtils.FPSign(_loc37_) > 0)
                                       {
                                          _loc36_ = PffUtils.scaleVec(_loc36_,1 / _loc37_);
                                          _loc38_ = PffUtils.dot(this.getVelocityAtPoint(_loc28_).subtract(param1.getVelocityAtPoint(_loc28_)),_loc36_);
                                          _loc39_ = PffUtils.FPSign(_loc38_);
                                          if(_loc39_ <= 0)
                                          {
                                             _loc3_ = new Constraint(this,param1,_loc27_,_loc28_,_loc36_);
                                             if(_loc39_ == 0)
                                             {
                                                _loc3_.setContact(true);
                                             }
                                             _loc40_ = 0;
                                             if(-_loc38_ > PffUtils.kContactThreshholdVelocity)
                                             {
                                                _loc40_ = this.getCoefficientOfRestitution();
                                                if(param1.getCoefficientOfRestitution() < _loc40_)
                                                {
                                                   _loc40_ = param1.getCoefficientOfRestitution();
                                                }
                                             }
                                             _loc41_ = -_loc40_ * _loc38_;
                                             _loc3_.setTargetVelocity(_loc41_);
                                             _loc3_.setCurrentVelocity(_loc38_);
                                             _loc3_.setNext(_loc2_);
                                             _loc2_ = _loc3_;
                                          }
                                       }
                                    }
                                 }
                              }
                           }
                        }
                        _loc25_++;
                     }
                     _loc17_++;
                  }
               }
               _loc10_++;
            }
            _loc8_++;
         }
         return _loc2_;
      }
   }
}

