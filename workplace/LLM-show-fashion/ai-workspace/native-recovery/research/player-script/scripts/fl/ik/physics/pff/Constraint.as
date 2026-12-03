package fl.ik.physics.pff
{
   import flash.geom.Point;
   
   internal class Constraint
   {
      
      protected var m_toc:Number;
      
      protected var m_pt:Point = new Point();
      
      protected var m_normal:Point = new Point();
      
      protected var m_targetVel:Number;
      
      protected var m_currentVel:Number;
      
      protected var m_isContact:Boolean = false;
      
      protected var m_isPenalty:Boolean = false;
      
      protected var m_isJoint:Boolean = false;
      
      protected var m_isFriction:Boolean = false;
      
      protected var m_friction:Constraint = null;
      
      protected var m_cof:Number = 0.4;
      
      protected var m_solution:Number = 0;
      
      protected var m_hasSolution:Boolean = false;
      
      protected var m_bodyA:RigidBody;
      
      protected var m_bodyB:RigidBody;
      
      protected var m_objPosA:Point = new Point();
      
      protected var m_objPosB:Point = new Point();
      
      protected var m_angleDelta:Number = 0;
      
      protected var m_next:Constraint;
      
      public function Constraint(param1:RigidBody = null, param2:RigidBody = null, param3:Number = 0, param4:Point = null, param5:Point = null)
      {
         super();
         if(param4 == null)
         {
            param4 = new Point();
         }
         if(param5 == null)
         {
            param5 = new Point(1,0);
         }
         this.m_bodyA = param1;
         this.m_bodyB = param2;
         this.m_targetVel = 0;
         this.m_currentVel = 0;
         this.m_toc = param3;
         this.m_pt = param4.clone();
         this.m_normal = param5.clone();
      }
      
      public function getTOC() : Number
      {
         return this.m_toc;
      }
      
      public function setTOC(param1:Number) : void
      {
         this.m_toc = param1;
      }
      
      public function getNormal() : Point
      {
         return this.m_normal.clone();
      }
      
      public function setNormal(param1:Point) : void
      {
         this.m_normal = param1.clone();
      }
      
      public function getCollisionPoint() : Point
      {
         return this.m_pt.clone();
      }
      
      public function setCollisionPoint(param1:Point) : void
      {
         this.m_pt = param1.clone();
      }
      
      public function getBodyA() : RigidBody
      {
         return this.m_bodyA;
      }
      
      public function setBodyA(param1:RigidBody) : void
      {
         this.m_bodyA = param1;
      }
      
      public function getBodyB() : RigidBody
      {
         return this.m_bodyB;
      }
      
      public function setBodyB(param1:RigidBody) : void
      {
         this.m_bodyB = param1;
      }
      
      public function getNext() : Constraint
      {
         return this.m_next;
      }
      
      public function setNext(param1:Constraint) : *
      {
         this.m_next = param1;
      }
      
      public function isContact() : Boolean
      {
         return this.m_isContact;
      }
      
      public function setContact(param1:Boolean) : *
      {
         this.m_isContact = param1;
      }
      
      public function isPenalty() : Boolean
      {
         return this.m_isPenalty;
      }
      
      public function setPenalty(param1:Boolean) : *
      {
         this.m_isPenalty = param1;
      }
      
      public function isJoint() : Boolean
      {
         return this.m_isJoint;
      }
      
      public function setIsJoint(param1:Boolean) : void
      {
         this.m_isJoint = param1;
      }
      
      public function isFriction() : Boolean
      {
         return this.m_isFriction;
      }
      
      public function hasFriction() : Boolean
      {
         return this.m_friction != null ? true : false;
      }
      
      public function getFrictionConstraint() : Constraint
      {
         return this.m_friction;
      }
      
      public function getCoefficientOfFriction() : Number
      {
         return this.m_cof;
      }
      
      public function setCoefficientOfFriction(param1:Number) : void
      {
         this.m_cof = param1;
      }
      
      public function setFriction(param1:Boolean) : void
      {
         this.m_friction = null;
         this.m_isFriction = param1;
      }
      
      public function addFrictionConstraint() : void
      {
         var _loc3_:Number = NaN;
         var _loc1_:Constraint = new Constraint(this.m_bodyA,this.m_bodyB,this.m_toc,this.m_pt,PffUtils.zCross(this.m_normal));
         _loc1_.setFriction(true);
         var _loc2_:Number = this.m_bodyA.getCoefficientOfFriction();
         if(this.m_bodyB != null)
         {
            _loc3_ = this.m_bodyB.getCoefficientOfFriction();
            if(_loc3_ > _loc2_)
            {
               _loc2_ = _loc3_;
            }
         }
         _loc1_.setCoefficientOfFriction(_loc2_);
         this.m_friction = _loc1_;
      }
      
      public function hasSolution() : Boolean
      {
         return this.m_hasSolution;
      }
      
      public function setHasSolution(param1:Boolean) : void
      {
         this.m_hasSolution = param1;
      }
      
      public function getSolution() : Number
      {
         return this.m_solution;
      }
      
      public function setSolution(param1:Number) : void
      {
         this.m_solution = param1;
      }
      
      public function getTargetVelocity() : Number
      {
         return this.m_targetVel;
      }
      
      public function setTargetVelocity(param1:Number) : void
      {
         this.m_targetVel = param1;
      }
      
      public function getCurrentVelocity() : Number
      {
         return this.m_currentVel;
      }
      
      public function setCurrentVelocity(param1:Number) : void
      {
         this.m_currentVel = param1;
      }
      
      public function getDeltaAngle() : Number
      {
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc1_:Point = new Point(1,0);
         var _loc2_:Point = new Point(1,0);
         if(this.m_bodyA)
         {
            _loc4_ = this.m_bodyA.getAngle();
            _loc1_.x = Math.cos(_loc4_);
            _loc1_.y = Math.sin(_loc4_);
         }
         if(this.m_bodyB)
         {
            _loc5_ = this.m_bodyB.getAngle();
            _loc2_.x = Math.cos(_loc5_);
            _loc2_.y = Math.sin(_loc5_);
         }
         return Math.acos(PffUtils.dot(_loc1_,_loc2_));
      }
      
      public function getCoefficientOfRestitution() : Number
      {
         var _loc2_:Number = NaN;
         var _loc1_:Number = this.m_bodyA.getCoefficientOfRestitution();
         if(this.m_bodyB != null)
         {
            _loc2_ = this.m_bodyB.getCoefficientOfRestitution();
            if(_loc2_ < _loc1_)
            {
               _loc1_ = _loc2_;
            }
         }
         return _loc1_;
      }
      
      public function updateVelocities() : void
      {
         var _loc2_:Number = NaN;
         var _loc1_:Point = this.m_bodyA.getVelocityAtPoint(this.m_pt);
         if(this.m_bodyB != null)
         {
            _loc1_ = _loc1_.subtract(this.m_bodyB.getVelocityAtPoint(this.m_pt));
         }
         this.m_currentVel = PffUtils.dot(_loc1_,this.m_normal);
         if(!this.isPenalty() && !this.isFriction())
         {
            _loc2_ = this.getCoefficientOfRestitution();
            this.m_targetVel = -_loc2_ * this.m_currentVel;
         }
         if(this.isFriction())
         {
            this.m_targetVel = 0;
            if(PffUtils.FPSign(this.m_currentVel) > 0)
            {
               this.m_currentVel = -this.m_currentVel;
               this.m_normal = PffUtils.negate(this.m_normal);
            }
         }
         else if(!this.isPenalty() && Math.abs(this.m_targetVel) < PffUtils.kContactThreshholdVelocity)
         {
            this.setContact(true);
            this.m_targetVel = 0;
         }
         else
         {
            this.setContact(false);
         }
         if(this.hasFriction())
         {
            this.getFrictionConstraint().updateVelocities();
         }
      }
      
      public function computeCurrentVelocity() : Number
      {
         var _loc1_:Point = this.m_bodyA.getVelocityAtPoint(this.m_pt);
         if(this.m_bodyB != null)
         {
            _loc1_ = _loc1_.subtract(this.m_bodyB.getVelocityAtPoint(this.m_pt));
         }
         return PffUtils.dot(_loc1_,this.m_normal);
      }
      
      public function clearRelativeVelocity() : void
      {
         var _loc1_:RigidBody = this.m_bodyA;
         if(_loc1_.isNonMoving())
         {
            _loc1_ = null;
         }
         var _loc2_:RigidBody = this.m_bodyB;
         if(_loc2_ != null && _loc2_.isNonMoving())
         {
            _loc2_ = null;
         }
         var _loc3_:* = 2;
         if(_loc1_ == null)
         {
            _loc3_--;
         }
         if(_loc2_ == null)
         {
            _loc3_--;
         }
         if(_loc3_ == 0)
         {
            return;
         }
         if(_loc1_ != null)
         {
            _loc1_.setAngularVelocity(0);
         }
         if(_loc2_ != null)
         {
            _loc2_.setAngularVelocity(0);
         }
         var _loc4_:Number = this.computeCurrentVelocity();
         var _loc5_:Number = -_loc4_ / Number(_loc3_);
         if(_loc1_ != null)
         {
            _loc1_.setVelocity(_loc1_.getVelocity().add(PffUtils.scaleVec(this.m_normal,_loc5_)));
         }
         if(_loc2_ != null)
         {
            _loc2_.setVelocity(_loc2_.getVelocity().subtract(PffUtils.scaleVec(this.m_normal,_loc5_)));
         }
      }
      
      public function updateSpatialCoherence() : Boolean
      {
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc1_:Point = this.m_bodyA.getMatrix().transformPoint(this.m_objPosA);
         var _loc2_:Point = this.m_bodyB != null ? this.m_bodyB.getMatrix().transformPoint(this.m_objPosB) : _loc1_.clone();
         this.m_pt = _loc1_;
         var _loc3_:Number = Point.distance(_loc1_,_loc2_);
         var _loc4_:Boolean = _loc3_ <= PffUtils.kConstraintCoherenceDistance ? true : false;
         if(_loc4_)
         {
            _loc5_ = this.getDeltaAngle();
            _loc6_ = Math.abs(this.m_angleDelta - _loc5_);
            _loc4_ = _loc6_ < 0.002 ? true : false;
         }
         return _loc4_;
      }
   }
}

