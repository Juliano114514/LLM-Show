package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   internal class PffWorld extends PffObj
   {
      
      public static var kMaxCollisionSpaces:int = 6;
      
      private static var kFirstOrderFreq:int = 20;
      
      private var m_collisionsEnabled:Boolean = false;
      
      private var m_gravity:Point = new Point(0,0);
      
      private var m_stepSize:Number = 0.05;
      
      private var m_stepCount:int = 0;
      
      private var m_damping:* = 0.02;
      
      private var m_collideSpaces:Vector.<uint> = new Vector.<uint>();
      
      private var m_rigidBodies:Array = new Array();
      
      private var m_joints:* = null;
      
      private var m_jointCount:* = 0;
      
      private var m_constraints:Constraint = null;
      
      private var m_constraintCount:int = 0;
      
      private var m_springs:Array = new Array();
      
      private var m_angularSprings:Array = new Array();
      
      private var m_solver:ConstraintSolver = new ConstraintSolver();
      
      private var m_saveDamping:Number;
      
      private var m_saveGravity:Point = new Point();
      
      private var m_saveStep:Number = 0;
      
      private var m_saveApplyFriction:Boolean = false;
      
      private var m_hasPenalties:Boolean = false;
      
      private var m_inFirstOrder:Boolean = false;
      
      private var m_stepCountSinceFirstOrder:int = 0;
      
      private var m_doFriction:Boolean = true;
      
      private var m_collisionCallbackFunc:Object = null;
      
      public function PffWorld()
      {
         super();
         this.m_solver.setWorld(this);
         var _loc1_:uint = 1;
         var _loc2_:int = 0;
         while(_loc2_ < kMaxCollisionSpaces)
         {
            this.m_collideSpaces[_loc2_] = _loc1_;
            _loc1_ <<= 1;
            _loc2_++;
         }
      }
      
      public function setCollisionCallback(param1:Object) : void
      {
         this.m_collisionCallbackFunc = param1;
      }
      
      public function enableCollisions(param1:Boolean) : void
      {
         this.m_collisionsEnabled = param1;
      }
      
      public function collisionsEnabled() : Boolean
      {
         return this.m_collisionsEnabled;
      }
      
      public function step() : Number
      {
         ++this.m_stepCount;
         if(this.m_collisionsEnabled)
         {
            if(this.m_stepCountSinceFirstOrder >= kFirstOrderFreq)
            {
               if(this.hasPenalties())
               {
                  this.m_stepCountSinceFirstOrder = 0;
                  this.takeFirstOrderSteps(1);
                  this.setHasPenalties(false);
               }
            }
            else
            {
               ++this.m_stepCountSinceFirstOrder;
            }
         }
         if(this.rigidBodyCount() == 0)
         {
            return 0;
         }
         this.updateAppliedForces();
         this.processCollisions();
         this.updateBodyPositions();
         this.updateUncollidedBodyVelocities();
         this.clearConstraints();
         return this.m_stepSize;
      }
      
      public function getStepCount() : int
      {
         return this.m_stepCount;
      }
      
      override public function getType() : uint
      {
         return kTypeWorld;
      }
      
      public function getDamping() : Number
      {
         return this.m_damping;
      }
      
      public function setDamping(param1:Number) : void
      {
         this.m_damping = param1;
      }
      
      public function getGravity() : Point
      {
         return this.m_gravity;
      }
      
      public function setGravity(param1:Point) : *
      {
         this.m_gravity = param1.clone();
      }
      
      public function setStepSize(param1:Number) : *
      {
         this.m_stepSize = param1;
      }
      
      public function getStepSize() : Number
      {
         return this.m_stepSize;
      }
      
      public function hasPenalties() : Boolean
      {
         return this.m_hasPenalties;
      }
      
      public function setHasPenalties(param1:Boolean = true) : void
      {
         this.m_hasPenalties = param1;
      }
      
      public function setApplyFriction(param1:Boolean) : *
      {
         this.m_doFriction = param1;
      }
      
      public function applyFriction() : Boolean
      {
         return this.m_doFriction;
      }
      
      public function firstOrderStepSetup() : void
      {
         this.m_inFirstOrder = true;
         this.m_saveDamping = this.getDamping();
         this.m_saveGravity = this.getGravity();
         this.m_saveStep = this.getStepSize();
         this.m_saveApplyFriction = this.applyFriction();
         this.setApplyFriction(false);
         this.setDamping(2);
         this.setGravity(new Point(0,0));
         this.setStepSize(0.01);
         this.saveCurrentVelocities();
         this.clearVelocities();
      }
      
      public function firstOrderStepTeardown() : void
      {
         this.restoreVelocities();
         this.setDamping(this.m_saveDamping);
         this.setGravity(this.m_saveGravity);
         this.setStepSize(this.m_saveStep);
         this.setApplyFriction(this.m_saveApplyFriction);
         this.m_inFirstOrder = false;
      }
      
      public function takeFirstOrderSteps(param1:int) : void
      {
         var _loc3_:int = 0;
         this.firstOrderStepSetup();
         var _loc2_:int = 0;
         while(_loc2_ < param1)
         {
            this.updateAppliedForces();
            this.processCollisions(false);
            this.updateBodyPositions();
            this.clearVelocities();
            _loc3_ = this.countPenalties();
            if(_loc3_ == 0)
            {
               break;
            }
            _loc2_++;
         }
         this.firstOrderStepTeardown();
      }
      
      public function saveCurrentVelocities() : void
      {
         var _loc3_:RigidBody = null;
         var _loc1_:int = this.rigidBodyCount();
         var _loc2_:int = 0;
         while(_loc2_ < _loc1_)
         {
            _loc3_ = this.getRigidBody(_loc2_);
            _loc3_.saveVelocity();
            _loc2_++;
         }
      }
      
      public function clearVelocities() : void
      {
         var _loc4_:RigidBody = null;
         var _loc1_:Point = new Point(0,0);
         var _loc2_:int = this.rigidBodyCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getRigidBody(_loc3_);
            _loc4_.setVelocity(_loc1_);
            _loc4_.setAngularVelocity(0);
            _loc3_++;
         }
      }
      
      public function restoreVelocities() : void
      {
         var _loc3_:RigidBody = null;
         var _loc1_:int = this.rigidBodyCount();
         var _loc2_:int = 0;
         while(_loc2_ < _loc1_)
         {
            _loc3_ = this.getRigidBody(_loc2_);
            _loc3_.restoreVelocity();
            _loc2_++;
         }
      }
      
      public function countPenalties() : int
      {
         var _loc4_:Constraint = null;
         var _loc1_:int = this.constraintCount();
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         while(_loc3_ < _loc1_)
         {
            _loc4_ = this.getConstraint(_loc3_);
            if(_loc4_.isPenalty())
            {
               _loc2_++;
            }
            _loc3_++;
         }
         return _loc2_;
      }
      
      public function rigidBodyCount() : int
      {
         return this.m_rigidBodies.length;
      }
      
      public function addRigidBody(param1:RigidBody) : void
      {
         param1.setID(this.rigidBodyCount());
         this.m_rigidBodies.push(param1);
         param1.setWorld(this);
      }
      
      public function removeRigidBody(param1:RigidBody) : void
      {
         var _loc3_:int = 0;
         var _loc4_:RigidBody = null;
         var _loc2_:int = this.findBodyIndex(param1);
         if(_loc2_ >= 0)
         {
            _loc3_ = int(this.m_rigidBodies.length);
            if(_loc3_ > 1)
            {
               _loc4_ = this.m_rigidBodies[_loc3_ - 1];
               this.m_rigidBodies[_loc2_] = _loc4_;
               _loc4_.setID(_loc2_);
               this.m_rigidBodies.pop();
            }
         }
      }
      
      public function findBodyIndex(param1:RigidBody) : int
      {
         var _loc5_:RigidBody = null;
         var _loc2_:int = -1;
         var _loc3_:int = this.rigidBodyCount();
         var _loc4_:int = 0;
         while(_loc4_ < _loc3_)
         {
            _loc5_ = this.m_rigidBodies[_loc4_];
            if(_loc5_ == param1)
            {
               _loc2_ = _loc4_;
               break;
            }
            _loc4_++;
         }
         return _loc2_;
      }
      
      public function getRigidBody(param1:int) : RigidBody
      {
         if(param1 < 0 || param1 >= this.m_rigidBodies.length)
         {
            return null;
         }
         return this.m_rigidBodies[param1];
      }
      
      public function processCollisions(param1:Boolean = true) : Boolean
      {
         var _loc5_:int = 0;
         param1 = false;
         var _loc2_:Boolean = true;
         var _loc3_:int = 1;
         var _loc4_:int = 0;
         while(_loc4_ < _loc3_)
         {
            this.clearConstraints();
            if(this.m_collisionsEnabled)
            {
               this.findCollisions();
            }
            this.addJointConstraints();
            _loc5_ = this.constraintCount();
            this.m_solver.initializeConstraints();
            this.m_solver.buildConstraintMatrix();
            this.m_solver.solveSystem();
            this.m_solver.applyForcesToObjects();
            this.m_solver.updateBodyVelocities();
            this.m_solver.updateAppliedForces();
            if(_loc5_ == 0)
            {
               break;
            }
            _loc4_++;
         }
         return _loc2_;
      }
      
      public function findCollisions() : *
      {
         var _loc6_:RigidBody = null;
         var _loc7_:RigidBody = null;
         var _loc8_:int = 0;
         var _loc9_:Constraint = null;
         var _loc10_:Constraint = null;
         var _loc11_:Boolean = false;
         var _loc12_:int = 0;
         var _loc1_:Constraint = null;
         var _loc2_:Vector.<RigidBody> = new Vector.<RigidBody>();
         this.enumerateNearObjects(this.nearObjFunc,_loc2_);
         var _loc3_:int = _loc2_.length / 2;
         var _loc4_:* = 0;
         var _loc5_:int = 0;
         for(; _loc5_ < _loc3_; _loc5_++)
         {
            _loc6_ = _loc2_[_loc4_++];
            _loc7_ = _loc2_[_loc4_++];
            if(this.spacesCollide(_loc6_.getCollisionSpace(),_loc7_.getCollisionSpace()))
            {
               if(_loc6_.isSleeper())
               {
                  if(_loc7_ == null)
                  {
                     continue;
                  }
                  if(_loc7_.isSleeper())
                  {
                     if(_loc6_.getGeometryType() == RigidBody.kGeomCircle)
                     {
                        if(_loc6_.hasConstraintWith(_loc7_))
                        {
                           continue;
                        }
                     }
                     else if(_loc6_.hasConstraintWith(_loc7_,2))
                     {
                        continue;
                     }
                  }
               }
               _loc8_ = 0;
               _loc9_ = null;
               _loc10_ = null;
               if(_loc6_.getGeometryType() == RigidBody.kGeomCircle)
               {
                  _loc1_ = null;
                  if(_loc7_.getGeometryType() == RigidBody.kGeomCircle)
                  {
                     _loc1_ = _loc6_.circleCollideCircle(_loc7_);
                  }
                  else
                  {
                     _loc1_ = _loc6_.circleCollideBody(_loc7_);
                  }
                  while(_loc1_ != null)
                  {
                     _loc10_ = _loc1_.getNext();
                     _loc1_.setNext(_loc9_);
                     _loc9_ = _loc1_;
                     _loc1_ = _loc10_;
                  }
               }
               else if(_loc7_.getGeometryType() == RigidBody.kGeomCircle)
               {
                  _loc1_ = _loc7_.circleCollideBody(_loc6_);
                  while(_loc1_ != null)
                  {
                     _loc10_ = _loc1_.getNext();
                     _loc1_.setNext(_loc9_);
                     _loc9_ = _loc1_;
                     _loc1_ = _loc10_;
                  }
               }
               else
               {
                  _loc11_ = _loc6_.getGeometryType() == RigidBody.kGeomBox && _loc7_.getGeometryType() == RigidBody.kGeomBox;
                  _loc12_ = 0;
                  while(_loc12_ < 2)
                  {
                     _loc1_ = null;
                     if(_loc12_ == 0)
                     {
                        _loc1_ = _loc11_ ? _loc6_.boxCollideBox(_loc7_) : _loc6_.collideWithBody(_loc7_);
                     }
                     else
                     {
                        _loc1_ = _loc11_ ? _loc7_.boxCollideBox(_loc6_) : _loc7_.collideWithBody(_loc6_);
                     }
                     while(_loc1_ != null)
                     {
                        _loc10_ = _loc1_.getNext();
                        _loc1_.setNext(_loc9_);
                        _loc9_ = _loc1_;
                        _loc1_ = _loc10_;
                     }
                     _loc12_++;
                  }
               }
               this.removeDuplicateCollisions(_loc9_);
               while(_loc9_ != null)
               {
                  _loc10_ = _loc9_.getNext();
                  _loc9_.setNext(null);
                  if(!_loc9_.isJoint() && !_loc9_.isPenalty() && _loc9_.getTargetVelocity() <= PffUtils.kContactThreshholdVelocity)
                  {
                     _loc9_.setTargetVelocity(0);
                     _loc9_.setContact(true);
                  }
                  this.addConstraint(_loc9_);
                  _loc9_ = _loc10_;
               }
            }
         }
      }
      
      public function removeDuplicateCollisions(param1:Constraint) : void
      {
         var _loc3_:Constraint = null;
         var _loc4_:Constraint = null;
         var _loc5_:Constraint = null;
         var _loc2_:Constraint = param1;
         while(_loc2_ != null)
         {
            _loc3_ = _loc2_;
            _loc4_ = _loc2_.getNext();
            while(_loc4_ != null)
            {
               _loc5_ = _loc4_.getNext();
               if((_loc2_.getBodyA() == _loc4_.getBodyA() && _loc2_.getBodyB() == _loc4_.getBodyB() || _loc2_.getBodyB() == _loc4_.getBodyA() && _loc2_.getBodyA() == _loc4_.getBodyB()) && Point.distance(_loc2_.getCollisionPoint(),_loc4_.getCollisionPoint()) < 0.1)
               {
                  _loc3_.setNext(_loc4_.getNext());
                  _loc4_.setNext(null);
                  if(_loc4_.getBodyA() != null)
                  {
                     _loc4_.getBodyA().removeConstraint(_loc4_);
                  }
                  if(_loc4_.getBodyB() != null)
                  {
                     _loc4_.getBodyB().removeConstraint(_loc4_);
                  }
               }
               else
               {
                  _loc3_ = _loc4_;
               }
               _loc4_ = _loc5_;
            }
            _loc2_ = _loc2_.getNext();
         }
      }
      
      public function collisionSpaceCount() : int
      {
         return kMaxCollisionSpaces;
      }
      
      public function getCollidingSpaces(param1:int) : uint
      {
         return this.m_collideSpaces[param1];
      }
      
      public function spacesCollide(param1:int, param2:int) : Boolean
      {
         return (1 << param1 & this.m_collideSpaces[param2]) != 0;
      }
      
      public function setSpacesCollide(param1:int, param2:int, param3:Boolean) : *
      {
         var _loc4_:uint = uint(1 << param1);
         var _loc5_:uint = uint(1 << param2);
         if(param3)
         {
            this.m_collideSpaces[param1] |= _loc5_;
            this.m_collideSpaces[param2] |= _loc4_;
         }
         else
         {
            this.m_collideSpaces[param1] &= ~_loc5_;
            this.m_collideSpaces[param2] &= ~_loc4_;
         }
      }
      
      public function addJoint(param1:PffJoint) : *
      {
         param1.setNext(this.m_joints);
         this.m_joints = param1;
         ++this.m_jointCount;
         param1.getBodyA().addJoint(param1);
         if(param1.getBodyB() != null)
         {
            param1.getBodyB().addJoint(param1);
         }
      }
      
      public function jointCount() : int
      {
         return this.m_jointCount;
      }
      
      public function removeJoint(param1:PffJoint) : void
      {
         param1.getBodyA().removeJoint(param1);
         if(param1.getBodyB() != null)
         {
            param1.getBodyB().removeJoint(param1);
         }
         var _loc2_:PffJoint = this.m_joints;
         var _loc3_:PffJoint = null;
         while(_loc2_ != null && _loc2_ != param1)
         {
            _loc3_ = _loc2_;
            _loc2_ = _loc2_.getNext();
         }
         if(_loc2_ != null)
         {
            if(_loc3_ != null)
            {
               _loc3_.setNext(_loc2_.getNext());
               _loc2_.setNext(null);
            }
            else
            {
               this.m_joints = _loc2_.getNext();
               _loc2_.setNext(null);
            }
            --this.m_jointCount;
         }
      }
      
      public function clearJoints() : void
      {
         this.m_joints = null;
         this.m_jointCount = 0;
      }
      
      public function getJoint(param1:int) : PffJoint
      {
         if(param1 < 0 || param1 >= this.jointCount())
         {
            return null;
         }
         var _loc2_:PffJoint = this.m_joints;
         var _loc3_:int = 0;
         while(_loc3_ < param1)
         {
            _loc2_ = _loc2_.getNext();
            _loc3_++;
         }
         return _loc2_;
      }
      
      public function countJointConstraints() : int
      {
         var _loc4_:Constraint = null;
         var _loc1_:int = this.constraintCount();
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         while(_loc3_ < _loc1_)
         {
            _loc4_ = this.getConstraint(_loc3_);
            if(_loc4_.isJoint())
            {
               _loc2_++;
            }
            _loc3_++;
         }
         return _loc2_;
      }
      
      public function addJointConstraints() : void
      {
         var _loc2_:Boolean = false;
         var _loc3_:Boolean = false;
         var _loc4_:Constraint = null;
         var _loc5_:Constraint = null;
         var _loc1_:PffJoint = this.m_joints;
         while(_loc1_ != null)
         {
            _loc2_ = _loc1_.getBodyA().isNonMoving() ? false : true;
            _loc3_ = _loc1_.getBodyB() == null ? false : (_loc1_.getBodyB().isNonMoving() ? false : true);
            if(_loc2_ || _loc3_)
            {
               _loc4_ = _loc1_.createConstraints();
               while(_loc4_ != null)
               {
                  _loc5_ = _loc4_.getNext();
                  this.addConstraint(_loc4_);
                  _loc4_ = _loc5_;
               }
            }
            _loc1_ = _loc1_.getNext();
         }
      }
      
      public function addConstraint(param1:Constraint) : void
      {
         param1.setNext(this.m_constraints);
         this.m_constraints = param1;
         ++this.m_constraintCount;
         var _loc2_:RigidBody = param1.getBodyA();
         var _loc3_:RigidBody = param1.getBodyB();
         var _loc4_:Boolean = this.m_collisionCallbackFunc != null;
         if((_loc4_) && (_loc2_.collisionCallbackEnabled() || _loc3_ != null && _loc3_.collisionCallbackEnabled()))
         {
            this.m_collisionCallbackFunc(_loc2_.getID(),_loc3_.getID());
         }
         _loc2_.addConstraint(param1);
         if(_loc3_ != null)
         {
            _loc3_.addConstraint(param1);
         }
         if(this.applyFriction())
         {
            param1.addFrictionConstraint();
         }
         if(!this.m_inFirstOrder && param1.isPenalty())
         {
            param1.setPenalty(false);
            param1.setContact(true);
            this.setHasPenalties(true);
         }
      }
      
      public function constraintCount() : int
      {
         return this.m_constraintCount;
      }
      
      public function removeConstraint(param1:Constraint) : Boolean
      {
         var _loc2_:Constraint = this.m_constraints;
         var _loc3_:Constraint = null;
         while(_loc2_ != null && _loc2_ != param1)
         {
            _loc3_ = _loc2_;
            _loc2_ = _loc2_.getNext();
         }
         if(_loc2_ == null)
         {
            return false;
         }
         if(_loc3_ == null)
         {
            this.m_constraints = _loc2_.getNext();
         }
         else
         {
            _loc3_.setNext(_loc2_.getNext());
         }
         _loc2_.setNext(null);
         --this.m_constraintCount;
         return true;
      }
      
      public function hasConstraint(param1:Constraint) : Boolean
      {
         var _loc3_:Constraint = null;
         var _loc2_:int = 0;
         loop0:
         while(_loc2_ < 2)
         {
            _loc3_ = this.m_constraints;
            while(true)
            {
               if(_loc3_ == null)
               {
                  _loc2_++;
                  continue loop0;
               }
               if(_loc3_ == param1)
               {
                  break;
               }
               _loc3_ = _loc3_.getNext();
            }
            return true;
         }
         return false;
      }
      
      public function getConstraint(param1:int) : Constraint
      {
         if(param1 < 0 || param1 >= this.m_constraintCount)
         {
            return null;
         }
         var _loc2_:int = 0;
         var _loc3_:Constraint = this.m_constraints;
         while(_loc2_ < param1)
         {
            if(_loc3_ == null)
            {
               break;
            }
            _loc3_ = _loc3_.getNext();
            _loc2_++;
         }
         return _loc3_;
      }
      
      private function checkConstraintCount() : *
      {
         var _loc1_:int = 0;
         var _loc2_:Constraint = this.m_constraints;
         while(_loc2_ != null)
         {
            _loc1_++;
            _loc2_ = _loc2_.getNext();
         }
      }
      
      public function clearConstraints(param1:Boolean = false) : void
      {
         var _loc5_:RigidBody = null;
         var _loc6_:RigidBody = null;
         var _loc7_:Boolean = false;
         var _loc8_:Constraint = null;
         this.checkConstraintCount();
         var _loc2_:Constraint = this.m_constraints;
         var _loc3_:Constraint = null;
         this.m_constraints = null;
         var _loc4_:int = 0;
         while(_loc2_ != null)
         {
            _loc5_ = _loc2_.getBodyA();
            _loc6_ = _loc2_.getBodyB();
            _loc7_ = _loc5_.isSleeper() && (_loc6_ == null || _loc6_.isSleeper()) && _loc2_.updateSpatialCoherence();
            if(_loc2_.isJoint())
            {
               _loc7_ = false;
            }
            _loc8_ = _loc2_.getNext();
            if(!_loc7_ || param1)
            {
               _loc5_.removeConstraint(_loc2_);
               if(_loc6_ != null)
               {
                  _loc6_.removeConstraint(_loc2_);
               }
               --this.m_constraintCount;
               if(_loc3_ != null)
               {
                  _loc3_.setNext(_loc8_);
               }
            }
            else
            {
               _loc2_.setHasSolution(true);
               _loc3_ = _loc2_;
               if(this.m_constraints == null)
               {
                  this.m_constraints = _loc2_;
               }
               _loc4_++;
            }
            _loc2_ = _loc8_;
         }
         this.checkConstraintCount();
      }
      
      public function addSpring(param1:PffSpring) : void
      {
         this.m_springs.push(param1);
         if(param1.getBodyA() != null)
         {
            param1.getBodyA().addSpring(param1);
         }
         if(param1.getBodyB() != null)
         {
            param1.getBodyB().addSpring(param1);
         }
      }
      
      public function springCount() : int
      {
         return this.m_springs.length;
      }
      
      public function getSpring(param1:int) : PffSpring
      {
         if(this.m_springs == null)
         {
            return null;
         }
         if(param1 < 0 || param1 >= this.m_springs.length)
         {
            return null;
         }
         return this.m_springs[param1];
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
               _loc5_.removeFromBodies();
               break;
            }
            _loc4_++;
         }
      }
      
      public function clearSprings() : void
      {
         var _loc3_:PffSpring = null;
         var _loc1_:int = int(this.m_springs.length);
         var _loc2_:int = 0;
         while(_loc2_ < _loc1_)
         {
            _loc3_ = this.getSpring(_loc2_);
            _loc3_.removeFromBodies();
            _loc2_++;
         }
         this.m_springs = new Array();
      }
      
      public function addAngularSpring(param1:PffAngularSpring) : void
      {
         this.m_angularSprings.push(param1);
         if(param1.getBodyA() != null)
         {
            param1.getBodyA().addAngularSpring(param1);
         }
         if(param1.getBodyB() != null)
         {
            param1.getBodyB().addAngularSpring(param1);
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
               _loc5_.removeFromBodies();
               break;
            }
            _loc4_++;
         }
      }
      
      public function clearAngularSprings() : void
      {
         var _loc3_:PffAngularSpring = null;
         var _loc1_:int = int(this.m_angularSprings.length);
         var _loc2_:int = 0;
         while(_loc2_ < _loc1_)
         {
            _loc3_ = this.getAngularSpring(_loc2_);
            _loc3_.removeFromBodies();
            _loc2_++;
         }
         this.m_angularSprings = new Array();
      }
      
      public function getSceneBounds() : Rectangle
      {
         var _loc1_:Rectangle = null;
         var _loc4_:RigidBody = null;
         var _loc5_:Rectangle = null;
         _loc1_.setEmpty();
         var _loc2_:int = this.rigidBodyCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getRigidBody(_loc3_);
            _loc5_ = PffUtils.transformRectangle(_loc4_.getObjectBounds(),_loc4_.getMatrix());
            _loc1_ = _loc1_.union(_loc5_);
            _loc3_++;
         }
         return _loc1_;
      }
      
      public function updateBodyVelocities() : void
      {
         var _loc3_:RigidBody = null;
         var _loc1_:int = this.rigidBodyCount();
         var _loc2_:int = 0;
         while(_loc2_ < _loc1_)
         {
            _loc3_ = this.getRigidBody(_loc2_);
            _loc3_.stepVelocity();
            _loc2_++;
         }
      }
      
      public function updateUncollidedBodyVelocities() : void
      {
         var _loc4_:RigidBody = null;
         var _loc1_:int = this.getStepCount();
         var _loc2_:int = this.rigidBodyCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getRigidBody(_loc3_);
            if(_loc4_.getStep() < _loc1_)
            {
               _loc4_.setStep(_loc1_);
               _loc4_.stepVelocity();
            }
            _loc3_++;
         }
      }
      
      public function updateBodyPositions() : void
      {
         var _loc3_:RigidBody = null;
         var _loc1_:int = this.rigidBodyCount();
         var _loc2_:int = 0;
         while(_loc2_ < _loc1_)
         {
            _loc3_ = this.getRigidBody(_loc2_);
            _loc3_.stepPosition();
            _loc2_++;
         }
      }
      
      public function updateAppliedForces() : void
      {
         var _loc4_:RigidBody = null;
         var _loc1_:Number = this.getDamping();
         var _loc2_:int = this.rigidBodyCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getRigidBody(_loc3_);
            _loc4_.setTorque(0);
            _loc4_.setForce(PffUtils.scaleVec(this.getGravity(),_loc4_.getMass()));
            _loc4_.applyDamping(_loc1_);
            _loc4_.addAllAppliedSpringForces();
            _loc3_++;
         }
      }
      
      public function enumerateNearObjects(param1:Object, param2:Vector.<RigidBody>) : void
      {
         var _loc7_:Rectangle = null;
         var _loc8_:RigidBody = null;
         var _loc9_:Rectangle = null;
         var _loc10_:int = 0;
         var _loc11_:Rectangle = null;
         var _loc3_:int = this.rigidBodyCount();
         var _loc4_:int = 0;
         var _loc5_:Number = this.getStepSize();
         var _loc6_:Vector.<Rectangle> = new Vector.<Rectangle>();
         _loc4_ = 0;
         while(_loc4_ < _loc3_)
         {
            _loc7_ = this.getRigidBody(_loc4_).getWorldMovingBounds(_loc5_);
            _loc6_.push(_loc7_);
            _loc4_++;
         }
         _loc4_ = 0;
         while(_loc4_ < _loc3_)
         {
            _loc8_ = this.getRigidBody(_loc4_);
            _loc9_ = _loc6_[_loc4_];
            _loc10_ = _loc4_ + 1;
            while(_loc10_ < _loc3_)
            {
               _loc11_ = _loc6_[_loc10_];
               if(_loc9_.intersects(_loc11_))
               {
                  param1(_loc8_,this.getRigidBody(_loc10_),param2);
               }
               _loc10_++;
            }
            _loc4_++;
         }
      }
      
      public function nearObjFunc(param1:RigidBody, param2:RigidBody, param3:Vector.<RigidBody>) : void
      {
         if(param1.isLinkedToBody(param2))
         {
            return;
         }
         if(param1.isNonMoving() && param2.isNonMoving())
         {
            return;
         }
         param3.push(param1);
         param3.push(param2);
      }
   }
}

