package fl.ik.physics.pff
{
   import flash.geom.Point;
   
   internal class PffSpring extends PffObj
   {
      
      private var m_ptA:Point = new Point();
      
      private var m_ptB:Point = new Point();
      
      private var m_bodyA:RigidBody = null;
      
      private var m_bodyB:RigidBody = null;
      
      private var m_defaultLen:Number = 0;
      
      private var m_strength:Number = 1;
      
      private var m_damping:Number = 0;
      
      public function PffSpring(param1:RigidBody, param2:Point, param3:RigidBody, param4:Point, param5:Number, param6:Number, param7:Number)
      {
         super();
         this.m_ptA = param2.clone();
         this.m_ptB = param4.clone();
         this.m_bodyA = param1;
         this.m_bodyB = param3;
         this.m_defaultLen = param5;
         this.m_strength = param6;
         this.m_damping = param7;
      }
      
      override public function getType() : uint
      {
         return kTypeSpring;
      }
      
      public function getPointA() : Point
      {
         return this.m_ptA;
      }
      
      public function setPointA(param1:Point) : void
      {
         this.m_ptA = param1;
      }
      
      public function getPointB() : Point
      {
         return this.m_ptB;
      }
      
      public function setPointB(param1:Point) : void
      {
         this.m_ptB = param1;
      }
      
      public function setBodyA(param1:RigidBody) : *
      {
         this.m_bodyA = param1;
      }
      
      public function getBodyA() : RigidBody
      {
         return this.m_bodyA;
      }
      
      public function setBodyB(param1:RigidBody) : void
      {
         this.m_bodyB = param1;
      }
      
      public function getBodyB() : RigidBody
      {
         return this.m_bodyB;
      }
      
      public function getDefaultLength() : Number
      {
         return this.m_defaultLen;
      }
      
      public function setDefaultLength(param1:Number) : void
      {
         this.m_defaultLen = param1;
      }
      
      public function getStrength() : Number
      {
         return this.m_strength;
      }
      
      public function setStrength(param1:Number) : void
      {
         this.m_strength = param1;
      }
      
      public function getDamping() : Number
      {
         return this.m_damping;
      }
      
      public function setDamping(param1:Number) : void
      {
         this.m_damping = param1;
      }
      
      public function removeFromBodies() : void
      {
         if(this.m_bodyA != null)
         {
            this.m_bodyA.removeSpring(this);
            this.m_bodyA = null;
         }
         if(this.m_bodyB != null)
         {
            this.m_bodyB.removeSpring(this);
            this.m_bodyB = null;
         }
      }
      
      public function getWorldPointA() : Point
      {
         var _loc1_:Point = this.m_ptA.clone();
         if(this.m_bodyA != null)
         {
            _loc1_ = this.m_bodyA.getMatrix().transformPoint(_loc1_);
         }
         return _loc1_;
      }
      
      public function getWorldPointB() : Point
      {
         var _loc1_:Point = this.m_ptB.clone();
         if(this.m_bodyB != null)
         {
            _loc1_ = this.m_bodyB.getMatrix().transformPoint(_loc1_);
         }
         return _loc1_;
      }
      
      public function getForceA() : Point
      {
         var _loc1_:Point = this.getWorldPointA();
         var _loc2_:Point = this.getWorldPointB();
         var _loc3_:Point = _loc2_.subtract(_loc1_);
         var _loc4_:Number = _loc3_.length;
         if(PffUtils.FPSign(_loc4_) == 0)
         {
            if(PffUtils.FPSign(this.m_defaultLen) == 0)
            {
               return new Point(0,0);
            }
            _loc3_.x = 0.0001;
            _loc4_ = 0.0001;
         }
         _loc3_ = PffUtils.scaleVec(_loc3_,1 / _loc4_);
         var _loc5_:Number;
         var _loc6_:Number = _loc5_ = _loc4_ - this.m_defaultLen;
         var _loc7_:Number = 0;
         if(this.m_bodyA != null)
         {
            _loc7_ += PffUtils.dot(this.m_bodyA.getVelocityAtPoint(_loc1_),_loc3_);
         }
         if(this.m_bodyB != null)
         {
            _loc7_ -= PffUtils.dot(this.m_bodyB.getVelocityAtPoint(_loc2_),_loc3_);
         }
         var _loc8_:Number = this.m_damping * _loc7_;
         _loc6_ -= _loc8_;
         _loc6_ = _loc6_ * this.m_strength;
         if(this.m_bodyA != null && this.m_bodyB != null)
         {
            _loc6_ *= 0.5;
         }
         return PffUtils.scaleVec(_loc3_,_loc6_);
      }
      
      public function getForceB() : Point
      {
         return PffUtils.negate(this.getForceA());
      }
   }
}

